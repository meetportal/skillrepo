"""The sound of a tier list film: a tall steel machine that judges things. Doors bang, bolts slide home, plates drop, the ram crushes; a brick hall around it, the voice on top.
No samples, no music: struck steel is a bank of real plate modes, everything else is shaped noise and a few low tones.

build(film) writes film.out/"mix.wav" (48 kHz, stereo, 24 bit, exactly film.duration). The film gives duration, out, vo, vo_at, words, when(x), spec and events:
  {"t": s, "kind": one of KINDS, "mass": 0..1 (heavier = lower, longer), "hard": 0..1 (louder, brighter), "x": -1..1, "near": 0..1, "secs": for the long ones, "db": extra trim}
Blows have their transient exactly at t; what leads up to it (the scrape of a plate, the slide of a bolt) lies before t. Long sounds start at t; ram and whoosh end at t + secs.
spec["sound"]: gain dB, room dB, clear_db, space hall|dry|stone, hush [{at, secs}], hits [{at, kind: "low", db}]."""
import math
import pathlib
import subprocess
import sys
import tempfile
import zlib

import numpy as np
import soundfile as sf
from scipy import ndimage, signal

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import mix  # noqa: E402

SR = 48000
CEIL, CEIL_CRUSH = -7.2, -4.2       # dBFS: one huge sound would eat the headroom of the whole film
# the room: seconds to fade by 60 dB, how bright (Hz), how strong (dB), stretch of the first reflections
SPACE = {"hall": (1.7, 3600, -14, 2.6), "dry": (0.35, 5000, -20, 0.8), "stone": (1.1, 5600, -13, 1.6)}


class SoundError(ValueError):
    pass


def db(x):
    return 10 ** (np.asarray(x) / 20)


def lev(x):
    return 20 * math.log10(math.sqrt(float(np.mean(np.square(x))) if np.size(x) else 0) + 1e-9)


def peak(x):
    return 20 * math.log10(float(np.abs(x).max(initial=0)) + 1e-9)


# ---- the material

def clock(secs):
    return np.arange(max(8, int(secs * SR))) / SR


def noise(rng, n, band, kind="band", order=2):
    x = signal.sosfilt(signal.butter(order, band, kind, fs=SR, output="sos"), rng.standard_normal(n + 2000))[2000:]
    return x / x.std()


def burst(rng, t, lo, hi, tau, soft=0.00015):
    """a short touch: noise between lo and hi that dies with tau"""
    return noise(rng, len(t), [lo, hi]) * np.exp(-t / tau) * np.minimum(1, t / soft) * 0.4


def tones(rng, t, bank, spread=0.03):
    """decaying tones (Hz, decay s, share), struck at time zero"""
    return sum(a * rng.uniform(0.8, 1.2) * np.sin(2 * math.pi * f * rng.uniform(1 - spread, 1 + spread) * t) * np.exp(-t / tau) for f, tau, a in bank)


def thump(t, f, tau, drop=0.7, soft=0.0008):
    """weight: a low tone that falls to f, with its 2nd and 3rd partial, so a phone plays it as well"""
    p = 2 * math.pi * np.cumsum(f * (1 + drop * np.exp(-t / 0.018))) / SR
    return (np.sin(p) * np.exp(-t / tau) + 0.7 * np.sin(2.03 * p) * np.exp(-t / tau / 1.5) + 0.35 * np.sin(3.1 * p) * np.exp(-t / tau / 2.2)) * np.minimum(1, t / soft)


def sheet(rng, t, f0, tau, count=60, tilt=0.5, damp=0.55, top=9000, bend=0.015):
    """a struck steel sheet: the modes (i, k) of a rectangular plate, hit at one random spot. High modes die first; a hard blow bends the pitch for a moment"""
    r, u, v = rng.uniform(0.45, 0.8), rng.uniform(0.15, 0.45), rng.uniform(0.15, 0.45)
    i, k = (a.ravel() for a in np.meshgrid(np.arange(1, 19), np.arange(1, 19)))
    f = f0 * (i ** 2 + r * k ** 2) / (1 + r) * rng.uniform(0.98, 1.02, i.size)
    a = np.sin(math.pi * i * u) * np.sin(math.pi * k * v) * (f / f0) ** -tilt
    ok = np.flatnonzero(f < top)
    ok = ok[np.argsort(-np.abs(a[ok]) * rng.uniform(0.5, 1, ok.size))][:count]
    p = 2 * math.pi * (t + bend * 0.04 * (1 - np.exp(-t / 0.04)))
    x = np.zeros(len(t))
    for q in ok:
        d = tau * (f[q] / f0) ** -damp * rng.uniform(0.7, 1.3)
        m = min(len(t), int(9 * d * SR) + 8)
        x[:m] += a[q] * np.sin(f[q] * p[:m]) * np.exp(-t[:m] / d)
    return x / np.abs(x).max()


def touch(x, ms):
    """how long the two bodies touch: a longer touch takes the brightness away"""
    m = max(3, int(ms * SR / 1000))
    p = np.sin(math.pi * np.arange(1, m + 1) / (m + 1))
    return signal.fftconvolve(x, p / p.sum())[:len(x)]


def lay(x, y, at, g=1.0):
    i = int(at * SR)
    if 0 <= i < len(x):
        y = y[: len(x) - i]
        x[i:i + len(y)] += g * y
    return x


def press(x, drive=1.5):
    """squeezed a little, as steel is when it is overloaded: loud without a high peak -> peak 1"""
    x = np.tanh(x / np.abs(x).max() * drive)
    return x / np.abs(x).max()


def swell(t, up, down):
    return np.sin(np.minimum(1, t / up) * math.pi / 2) ** 2 * np.sin(np.minimum(1, (t[-1] - t) / down) * math.pi / 2) ** 2


def wander(rng, t, rate, depth):
    """1 + a slow random drift, `rate` new values a second"""
    k = max(4, int(t[-1] * rate) + 3)
    return 1 + depth * np.interp(t, np.linspace(0, t[-1], k), ndimage.gaussian_filter1d(rng.standard_normal(k), 0.6))


def ticks(rng, t, at, make, g):
    """many small ones: make(k) at the times `at` with strength g(k)"""
    x = np.zeros(len(t))
    for k, a in enumerate(at):
        lay(x, make(k), a, g(k))
    return x


# ---- the sounds: f(rng, mass, hard, secs) -> sound, seconds that lie before t. Mono, or (n, 2)

def latch(r, m, h, s):
    t = clock(0.16)
    one = tones(r, t, ((1750 - 500 * m, 0.012, 1), (2900 - 700 * m, 0.009, 0.8), (4600, 0.006, 0.5), (7100, 0.003, 0.3), (235, 0.016, 0.9))) + burst(r, t, 1500, 7500, 0.0025) * 2
    return lay(one.copy(), one, r.uniform(0.022, 0.032), 0.28), 0


def door(r, m, h, s):
    t = clock(1.3)
    f = 88 - 26 * m
    leaf = lambda q: touch(sheet(r, t, f * q, 0.42 + 0.2 * m, 90, -0.25, 0.45), 0.24 - 0.14 * h) + 0.8 * burst(r, t, 900, 6000, 0.006) + 0.30 * thump(t, 74 - 14 * m, 0.07)  # noqa: E731
    x = lay(leaf(1), leaf(r.uniform(1.06, 1.13)), r.uniform(0.014, 0.024), 0.75)
    loose = tones(r, t, ((1270, 0.02, 1), (2140, 0.016, 0.8), (3550, 0.010, 0.6), (410, 0.02, 0.7)), 0.08) + burst(r, t, 1500, 6000, 0.003)
    a, gap = r.uniform(0.065, 0.085), r.uniform(0.050, 0.065)
    for k in range(5):                                   # the leaves rattle out: closer and closer, weaker and weaker
        lay(x, loose, a, 0.26 * 0.66 ** k * r.uniform(0.7, 1.2))
        a, gap = a + gap, gap * r.uniform(0.68, 0.85)
    return press(x, 1.7), 0


def shut(r, m, h, s):
    t = clock(0.6)
    x = touch(sheet(r, t, 72 - 18 * m, 0.16, 60, 0.1), 0.5 - 0.25 * h) + 0.50 * thump(t, 66 - 12 * m, 0.075) + 0.5 * burst(r, t, 500, 3500, 0.006)
    return press(lay(x, x.copy(), 0.011, 0.35), 1.6), 0


def bolt(r, m, h, s):
    """ka, a short slide, CHUNK: the bolt is home at t"""
    lead = 0.085
    t = clock(0.62)
    ka = tones(r, t, ((1150 - 250 * m, 0.012, 1), (1980, 0.010, 0.8), (3300, 0.006, 0.6), (290, 0.014, 0.7))) + burst(r, t, 1200, 6000, 0.003)
    home = tones(r, t, ((196 - 40 * m, 0.060, 1.0), (415 - 60 * m, 0.045, 0.7), (873, 0.040, 0.45), (1490, 0.030, 0.35), (2630, 0.018, 0.25))) + 0.5 * thump(t, 78 - 16 * m, 0.06) + 1.2 * burst(r, t, 700, 4500, 0.006)
    x = lay(0.30 * ka, home, lead)
    u = clock(lead - 0.012)
    return press(lay(x, noise(r, len(u), [700, 3600]) * np.linspace(0.4, 1, len(u)) * swell(u, 0.01, 0.004) * 0.05, 0.010), 1.5), lead


def land_paper(r, m, h, s):
    t = clock(0.8)
    x = burst(r, t, 350, 3200, 0.011, 0.0004) * 1.6 + 0.8 * touch(sheet(r, t, 82 - 14 * m, 0.16, 30, 0.9), 1.6) + 0.55 * thump(t, 88 - 20 * m, 0.05)
    return press(lay(x, burst(r, t, 700, 4200, 0.014, 0.002), r.uniform(0.035, 0.05), 0.35), 1.3), 0      # the flap comes after


def land_box(r, m, h, s):
    t = clock(0.7)
    hollow = tones(r, t, ((128 - 30 * m, 0.050, 1), (207 - 40 * m, 0.040, 0.9), (335, 0.026, 0.6), (520, 0.017, 0.45), (890, 0.010, 0.35))) + 1.6 * burst(r, t, 300, 2600, 0.008)
    x = hollow + 0.45 * touch(sheet(r, t, 90, 0.13, 40, 0.2), 0.6) + 0.25 * thump(t, 64, 0.06)
    return press(lay(x, hollow, r.uniform(0.045, 0.075), 0.38), 1.4), 0


def land_metal(r, m, h, s):
    t = clock(1.7)
    x = touch(sheet(r, t, 104 - 34 * m, 0.60, 110, -0.4, 0.42, bend=0.05), 0.14) + 0.30 * thump(t, 66 - 14 * m, 0.09) + 0.9 * burst(r, t, 600, 7000, 0.009)
    for a, g in ((0.031, 0.55), (0.105, 0.45), (0.215, 0.28), (0.300, 0.15)):       # it tumbles: another corner, another sheet
        lay(x, touch(sheet(r, t, r.uniform(120, 210), 0.24, 50, -0.3, bend=0.12), 0.15) + 0.5 * burst(r, t, 900, 6000, 0.005), a * r.uniform(0.85, 1.15), g)
    return press(x, 2.0), 0


def thud(r, m, h, s):
    t = clock(0.6)
    return press(thump(t, 64 - 16 * m, 0.10) + 0.35 * tones(r, t, ((131, 0.06, 1), (187, 0.045, 0.8), (246, 0.03, 0.5))) + 0.35 * burst(r, t, 120, 900, 0.014), 1.5), 0


def _slip(r, t, rate, bodies, rough):
    """stick and slip: each slip is a small shock, the steel around it answers with its own tones"""
    p = np.cumsum(rate * wander(r, t, 14, 0.10)) / SR
    x = np.zeros(len(t))
    k = np.flatnonzero(np.diff(np.floor(p)) > 0)
    x[k] = r.uniform(1 - rough, 1 + rough, len(k))
    out = 0.02 * signal.lfilter([1], [1, -0.7], x)
    for f, q, a in bodies:
        b, c = signal.iirpeak(f * r.uniform(0.95, 1.05), q, fs=SR)
        out += a * signal.lfilter(b, c, x) * q
    return out / np.abs(out).max()


def creak(r, m, h, s):
    t = clock(s)
    u = t / t[-1]
    rate = (62 - 26 * m) * (1 + 0.9 * np.sin(math.pi * u) ** 2) * wander(r, t, 5, 0.22)
    x = _slip(r, t, rate, ((176, 9, 0.8), (312, 16, 1), (521, 20, 0.9), (870, 24, 0.7), (1430, 28, 0.45), (2380, 28, 0.2)), 0.5)
    return press(x * swell(t, 0.25 * s, 0.35 * s) * np.clip(wander(r, t, 7, 0.4), 0.15, 2), 3), 0


def strain(r, m, h, s):
    """the same steel close to giving way: slower, deeper, tighter and tighter, with single pings"""
    t = clock(s)
    u = t / t[-1]
    x = _slip(r, t, (17 + 26 * u ** 1.6) * wander(r, t, 5, 0.15), ((122, 8, 1), (187, 11, 1), (268, 14, 0.8), (455, 18, 0.5), (790, 22, 0.25)), 0.4)
    q = clock(0.25)
    at = np.sort(r.uniform(0.3, 0.97, int(2 + 3 * s))) * s
    x = x * (0.25 + 0.75 * u) + ticks(r, t, at, lambda k: tones(r, q, ((r.uniform(600, 1500), 0.05, 1), (r.uniform(1700, 3200), 0.03, 0.5))), lambda k: 0.18)
    return press(x * swell(t, 0.2 * s, min(0.12, 0.2 * s)), 3), 0


def ram(r, m, h, s):
    """oil under pressure: a valve opens, hiss, the pump whines upwards; it stops dead when the ram arrives"""
    t = clock(s)
    u = t / t[-1]
    f = (92 - 18 * m) * (1 + 0.75 * u ** 1.3) * wander(r, t, 9, 0.006)
    p = 2 * math.pi * np.cumsum(f) / SR
    whine = sum(a * np.sin(k * p + k) for k, a in ((1, 0.8), (2, 1), (3, 0.5), (4, 0.3), (7, 0.22), (14, 0.07))) * (1 + 0.15 * np.sin(2 * math.pi * 13 * t))
    hiss = noise(r, len(t), [2200, 7500], order=1) * (0.16 + 0.5 * np.exp(-t / 0.09)) + noise(r, len(t), [260, 1100], order=1) * 0.16
    return press((whine * 0.35 * (0.35 + 0.65 * u) + hiss * (0.6 + 0.4 * u)) * swell(t, 0.03, 0.02), 1.3), 0


def crush(r, m, h, s):
    """the biggest one: the blow, half a second of folding sheet metal, a tail"""
    t = clock(2.6)
    n = len(t)
    blow = 0.80 * thump(t, 47 - 7 * m, 0.22, 1.1) + 0.45 * tones(r, t, ((124, 0.16, 1), (171, 0.13, 0.9), (238, 0.10, 0.7))) + 1.0 * burst(r, t, 200, 5000, 0.020)
    blow += 1.0 * touch(sheet(r, t, 58, 0.75, 120, -0.2, 0.45, bend=0.06), 0.25)
    st = np.stack([blow, blow], 1)
    q = clock(0.16)
    grit = [burst(r, q, lo, lo * r.uniform(2.5, 5), r.uniform(0.0015, 0.008)) for lo in np.geomspace(350, 3000, 14)]
    dent = [touch(sheet(r, q, r.uniform(170, 520), 0.05, 22, 0.2, bend=0.25), 0.2) for _ in range(10)]
    for a in np.sort(np.minimum(0.62, r.exponential(0.20, 170) + 0.004)):
        g = 1.1 * math.exp(-a / 0.30) * r.uniform(0.15, 1) ** 1.6
        y = grit[r.integers(14)] * 1.3 if r.random() < 0.65 else dent[r.integers(10)]
        w = (r.uniform(-0.7, 0.7) + 1) * math.pi / 4
        for c, z in enumerate((math.cos(w), math.sin(w))):
            lay(st[:, c], y, a, g * z * 1.41)
    fold = _slip(r, t[: int(0.7 * SR)], 130 * np.exp(-t[: int(0.7 * SR)] / 0.35) + 25, ((210, 7, 1), (390, 9, 0.9), (720, 10, 0.7), (1350, 12, 0.5)), 0.7)
    st[: len(fold)] += (fold * np.exp(-t[: len(fold)] / 0.22) * np.minimum(1, t[: len(fold)] / 0.02) * 0.6)[:, None]
    st += (noise(r, n, [70, 420]) * np.exp(-t / 0.45) * np.minimum(1, t / 0.01) * 0.07)[:, None]
    return press(st, 2.4), 0


def paper(r, m, h, s):
    t = clock(0.07)
    f = r.uniform(0.8, 1.3)
    x = burst(r, t, 1500 * f, 6500 * f, 0.0022) + 0.5 * burst(r, t, 500 * f, 1800 * f, 0.007)
    return lay(x, burst(r, t, 1800, 6000, 0.004, 0.002), r.uniform(0.012, 0.03), 0.3), 0


def lift(r, m, h, s):
    t = clock(s)
    u = t / t[-1]
    f = (104 - 20 * m) * (1 + 0.20 * np.clip((u - 0.45) / 0.55, 0, 1) ** 1.5) * np.minimum(1, 0.7 + 0.3 * t / 0.25) * wander(r, t, 6, 0.004)
    p = 2 * math.pi * np.cumsum(f) / SR
    x = sum(a * np.sin(k * p + k * k) for k, a in ((1, 1), (2, 0.8), (3, 0.3), (4, 0.22), (6, 0.10), (11, 0.045))) * (0.35 + 0.05 * np.sin(p / 6)) + noise(r, len(t), [200, 900], order=1) * 0.05
    z, at = p / (2 * math.pi) / 9.0, []                  # one chain link for every nine turns of the motor
    for k in range(1, int(z[-1]) + 1):
        at.append(float(np.interp(k, z, t)) + r.uniform(-0.004, 0.004))
    q = clock(0.09)
    link = lambda k: tones(r, q, ((880 if k % 2 else 760, 0.014, 1), (1930, 0.010, 0.6), (3200, 0.005, 0.3), (240, 0.012, 0.7)), 0.05) + 0.4 * burst(r, q, 1200, 5000, 0.002)  # noqa: E731
    return (x + ticks(r, t, at, link, lambda k: 0.13 * r.uniform(0.6, 1.2))) * swell(t, min(0.12, s / 4), min(0.18, s / 4)), 0


def settle(r, m, h, s):
    t = clock(0.4)
    return touch(tones(r, t, ((142 - 26 * m, 0.050, 1), (231, 0.036, 0.7), (418, 0.024, 0.4), (760, 0.014, 0.2))) + 0.35 * burst(r, t, 250, 1600, 0.006), 0.9), 0


def heat(r, m, h, s):
    """glow bars: steel ticks while it warms, first often, then seldom; a soft hum comes up under it"""
    t = clock(s)
    hum = sum(a * np.sin(2 * math.pi * f * t + f) for f, a in ((100, 0.7), (150, 0.35), (200, 1), (300, 0.4), (400, 0.16))) * swell(t, 0.55 * s, 0.3 * s) * 0.16
    at, a = [], 0.0
    while a < s - 0.1:
        at.append(a)
        a += r.uniform(0.35, 1.5) * (0.05 + 0.13 * a / s)
    q = clock(0.07)
    make = lambda k: (lambda f: tones(r, q, ((f, 0.007, 1), (f * 2.3, 0.004, 0.5), (f * 0.41, 0.006, 0.4))))(r.uniform(1500, 3300))  # noqa: E731
    st = np.stack([hum + ticks(r, t, at, make, lambda k: r.uniform(0.1, 0.6)) * 0.8] * 2, 1)
    st[:, 1] += ticks(r, t, np.array(at) + 0.013, make, lambda k: 0.10)
    return st * np.minimum(1, (t[-1] - t) / 0.05)[:, None], 0


def gauge(r, m, h, s):
    """the needle runs up a fine ratchet and slows down before it stands"""
    t = clock(s)
    k = max(3, int(24 * s))
    at = (1 - (1 - np.arange(k) / k) ** 0.62) * (s - 0.05)       # the gaps grow
    q = clock(0.045)
    return ticks(r, t, at, lambda i: tones(r, q, ((2150 + 500 * i / k, 0.004, 1), (4300, 0.0025, 0.5), (640, 0.005, 0.5))) + 0.3 * burst(r, q, 2000, 7000, 0.001), lambda i: r.uniform(0.6, 1)), 0


def chime(r, m, h, s):
    """a tuned steel bar with a felt hammer: each tone is a pair that beats slowly, as real bars do. Always the same bar (G5)"""
    t = clock(3.2)
    f, x = 783.99, np.zeros(len(t))
    for q, tau, a in ((0.5, 0.55, 0.22), (1, 0.75, 1), (2.0, 0.42, 0.16), (2.99, 0.24, 0.12), (4.01, 0.13, 0.13), (6.6, 0.05, 0.06)):
        x += a * (np.sin(2 * math.pi * f * q * t) + 0.35 * np.sin(2 * math.pi * (f * q + 0.7) * t + 0.4)) * np.exp(-t / tau)
    x = x * (1 - np.exp(-t / 0.0006)) + 0.35 * burst(r, t, 500, 3000, 0.004) + 0.15 * thump(t, 98, 0.03)
    return x, 0


def glow(r, m, h, s):
    """light that opens: whole multiples of one low G only, every tone breathing on its own"""
    t = clock(s)
    st = np.zeros((len(t), 2))
    for k, a in ((2, 0.55), (3, 0.6), (4, 1), (5, 0.5), (6, 0.6), (8, 0.55), (10, 0.25), (12, 0.25), (16, 0.12)):
        e, w = swell(t, s * (0.35 + 0.02 * k), s * 0.45), r.uniform(0, 6.28)
        for c in range(2):
            st[:, c] += a * np.sin(2 * math.pi * 49.0 * k * t + w + c * r.uniform(-0.9, 0.9)) * e * (1 + 0.2 * np.sin(2 * math.pi * r.uniform(0.2, 0.6) * t + r.uniform(0, 6)))
    return st, 0


def _relay(r, t):
    return tones(r, t, ((1450, 0.005, 1), (2700, 0.004, 0.7), (330, 0.009, 0.6))) + 0.6 * burst(r, t, 1500, 6500, 0.0015)


def lamp(r, m, h, s):
    t = clock(0.28)
    tink = tones(r, t, ((3150, 0.030, 1), (5240, 0.018, 0.6), (7900, 0.009, 0.3)), 0.05)
    return lay(_relay(r, t), tink, 0.014, 0.22), 0


def lamp_off(r, m, h, s):
    t = clock(0.5)
    p = 2 * math.pi * np.cumsum(55 + 65 * np.exp(-t / 0.16)) / SR
    return _relay(r, t) + 0.32 * (np.sin(2 * p) + 0.5 * np.sin(p) + 0.4 * np.sin(4 * p)) * np.exp(-t / 0.11) * np.minimum(1, t / 0.005), 0


def buzz(r, m, h, s):
    t = clock(s)
    x = sum(a * np.sin(2 * math.pi * 100 * k * t + k * k) for k, a in ((1, 0.8), (2, 1), (3, 0.5), (4, 0.35), (6, 0.2), (9, 0.1)))
    return x * wander(r, t, 12, 0.07) * swell(t, min(0.06, s / 4), min(0.12, s / 4)), 0


def plate(r, m, h, s):
    """an enamel plate in its rails: a scrape of 0.1 s, then steel on steel. Enamel damps, so the ring is short"""
    lead = 0.1
    t = clock(1.0)
    u = clock(lead)
    y = touch(sheet(r, t, 132 - 44 * m, 0.26, 80, -0.3), 0.22 - 0.12 * h) + 0.35 * thump(t, 76 - 16 * m, 0.075) + 0.8 * burst(r, t, 700, 5500, 0.006)
    x = lay(np.zeros(len(t)), y, lead)
    lay(x, touch(sheet(r, t, 240, 0.10, 30, 0), 0.2), lead + r.uniform(0.038, 0.055), 0.30)
    chat = 0.6 + 0.4 * signal.sawtooth(2 * math.pi * np.cumsum(np.linspace(55, 120, len(u))) / SR, 0.1)
    lay(x, noise(r, len(u), [900, 4800]) * chat * (u / lead) ** 0.8 * np.minimum(1, (u[-1] - u) / 0.003), 0, 0.07)
    return press(x, 1.7), lead


def flutter(r, m, h, s):
    t = clock(s)
    p = 2 * math.pi * np.cumsum(11 * wander(r, t, 5, 0.35)) / SR
    return (noise(r, len(t), [500, 4200], order=1) * (0.12 + np.maximum(0, np.sin(p)) ** 3 * np.clip(wander(r, t, 6, 0.5), 0.1, 2))) * swell(t, 0.25 * s, 0.35 * s), 0


def whoosh(r, m, h, s):
    """a big body falls past: the wind grows and darkens, and is cut off where it lands"""
    t = clock(s)
    u = t / t[-1]
    e = u ** 2.2 * np.minimum(1, (t[-1] - t) / 0.012) * np.minimum(1, t / 0.02)
    k = 1.25 - 0.5 * m
    return (noise(r, len(t), [130 * k, 520 * k]) + noise(r, len(t), [450 * k, 1700 * k]) * 0.6 * u + 0.12 * noise(r, len(t), [1700, 5000]) * u ** 2) * e, 0


def tick(r, m, h, s):
    t = clock(0.05)
    return tones(r, t, ((2300, 0.004, 1), (3900, 0.003, 0.5), (720, 0.006, 0.5))) + 0.4 * burst(r, t, 1800, 7000, 0.001), 0


def shutter(r, m, h, s):
    """a camera: the leaf opens, the leaf closes"""
    t = clock(0.2)
    a = burst(r, t, 1100, 6500, 0.004) * 1.4 + tones(r, t, ((980, 0.007, 0.7), (2250, 0.005, 0.5), (260, 0.012, 0.5)))
    return lay(a.copy(), a[::1] * np.exp(-t / 0.02), 0.052, 0.75), 0


# kind: (maker, peak in dBFS at medium strength, seconds of a long one or None, dB more room)
KINDS = {
    "latch": (latch, -20, None, 0), "door": (door, -11, None, 0), "shut": (shut, -13, None, 0), "bolt": (bolt, -12.5, None, 0),
    "land_paper": (land_paper, -14, None, 0), "land_box": (land_box, -12.5, None, 0), "land_metal": (land_metal, -10, None, 0), "thud": (thud, -12, None, 0),
    "creak": (creak, -21, 0.8, 2), "strain": (strain, -19, 1.0, 1), "ram": (ram, -16, 0.6, 0), "crush": (crush, CEIL_CRUSH, None, 1), "paper": (paper, -31, None, -2),
    "lift": (lift, -23, 1.2, -2), "settle": (settle, -19, None, 0), "heat": (heat, -25, 1.5, -2), "gauge": (gauge, -29, 0.8, -2), "chime": (chime, -16, None, 3), "glow": (glow, -15, 2.5, 3),
    "lamp": (lamp, -24, None, 0), "lamp_off": (lamp_off, -25, None, 0), "buzz": (buzz, -33, 1.0, -4), "plate": (plate, -11, None, 0),
    "flutter": (flutter, -29, 0.8, -2), "whoosh": (whoosh, -18, 0.5, 0), "tick": (tick, -29, None, -2), "shutter": (shutter, -22, None, 0)}


def part(e, key, default, lo=0.0, hi=1.0):
    v = e.get(key)
    return float(np.clip(default if v is None else v, lo, hi))


def level(e):
    """peak in dBFS before the room"""
    d = KINDS[e["kind"]][1] + 12 * (part(e, "hard", 0.5) - 0.5) + 6 * (part(e, "near", 0.5) - 0.5) + 3 * (part(e, "mass", 0.5) - 0.5) + e.get("db", 0)
    return min(d, CEIL_CRUSH if e["kind"] == "crush" else CEIL)


def length(e):
    """seconds of a long sound, 0 for a blow"""
    s = KINDS[e["kind"]][2]
    return 0.0 if s is None else max(0.08, float(e.get("secs") or s))


def sound(e):
    """one event -> samples, seconds before t. Its chance depends on kind, time and place only: a changed event leaves the others as they were"""
    rng = np.random.default_rng(zlib.crc32(f"{e['kind']} {e['t']:.3f} {part(e, 'x', 0, -1):.2f}".encode()))
    x, lead = KINDS[e["kind"]][0](rng, part(e, "mass", 0.5), part(e, "hard", 0.5), length(e))
    near, hard = part(e, "near", 0.5), part(e, "hard", 0.5)
    top = 2600 * 7 ** min(1, near + 0.45 * hard + 0.1)   # far away and gentle is dull
    x = signal.sosfilt(signal.butter(1, top, fs=SR, output="sos"), x, axis=0)
    x = signal.sosfilt(signal.butter(2, 32, "high", fs=SR, output="sos"), x, axis=0)
    m = min(len(x) // 8, 960)
    f = np.ones(len(x))
    f[-m:] = np.linspace(1, 0, m) ** 2
    return x * (f if x.ndim == 1 else f[:, None]) * float(db(level(e))) / np.abs(x).max(), lead


def choose(events):
    """Forty letters in a second are not forty sounds: from loud to weak, one is kept if its neighbourhood has room. -> events in order"""
    kept = []
    for e in sorted(events, key=lambda e: (-level(e), e["t"])):
        same = [abs(k["t"] - e["t"]) for k in kept if k["kind"] == e["kind"] and (e["kind"] == "paper" or abs(part(k, "x", 0, -1) - part(e, "x", 0, -1)) < 0.25)]
        if e["kind"] == "paper":                         # uneven gaps, or the letters would buzz like a motor
            if any(d < 0.045 + 0.04 * (zlib.crc32(f"{e['t']:.4f}".encode()) % 97) / 97 for d in same):
                continue
        elif any(d < 0.015 for d in same):
            continue
        kept.append(e)
    return sorted(kept, key=lambda e: e["t"])


def low(rng):
    """an extra blow ordered by the plan: low, short, no tail of a film trailer"""
    t = clock(0.5)
    x = np.sin(2 * math.pi * np.cumsum(50 + 34 * np.exp(-t / 0.035)) / SR) * np.exp(-t / 0.11) + 0.5 * tones(rng, t, ((121, 0.05, 1), (182, 0.04, 0.8), (242, 0.03, 0.5)))
    x = (x + 0.12 * noise(rng, len(t), 900, "low") * np.exp(-t / 0.016)) * np.minimum(1, t / 0.0012) * np.minimum(1, (t[-1] - t) / 0.02)
    return x / np.abs(x).max() * db(-10)


# ---- the room, the voice, the levels

def echo(secs, bright, wide, rng):
    """the room: a few near walls, then a soft tail that loses its brightness first"""
    t = clock(secs * 1.1)
    n, out = len(t), []
    for _ in range(2):
        x = noise(rng, n, bright, "low", 1) * np.exp(-6.9 * t / secs) + 0.7 * noise(rng, n, bright * 1.8, "low", 1) * np.exp(-6.9 * t / (secs * 0.45))
        x = signal.sosfilt(signal.butter(2, 170, "high", fs=SR, output="sos"), x) * np.clip((t - 0.004 * wide) / (0.012 * wide), 0, 1)
        x /= math.sqrt(float((x ** 2).sum()))
        for d, a in ((0.0051, 0.30), (0.0087, 0.26), (0.0136, 0.20), (0.0192, 0.16)):
            x[int(d * wide * rng.uniform(0.85, 1.2) * SR)] += a * rng.choice((-1, 1))
        out.append(x)
    return np.stack(out, 1)


def room_tone(n, level, rng):
    """a big empty brick hall: slow air, very little of it bright, and far away a transformer"""
    t = np.arange(n) / SR
    x = np.stack([noise(rng, n, 300, "low", 1) + 0.10 * noise(rng, n, [600, 3600], "band", 1) for _ in range(2)], 1)
    x *= (1 + 0.2 * np.sin(2 * math.pi * 0.09 * t + 1) + 0.1 * np.sin(2 * math.pi * 0.23 * t))[:, None]
    x += 0.4 * sum(a * np.sin(2 * math.pi * f * t + p) for f, a, p in ((50, 0.4, 0), (100, 1.0, 1), (150, 0.2, 2), (200, 0.4, 0.4)))[:, None]
    return x / x.std() * db(level)


def voice(path, n, at):
    with tempfile.TemporaryDirectory() as td:
        f = pathlib.Path(td) / "v.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-af", f"aresample=48000,aformat=channel_layouts=stereo,{mix.VOICE_CHAIN}", "-c:a", "pcm_f32le", str(f)], check=True)
        x, _ = sf.read(f)
    o, i = np.zeros((n, 2)), int(round(at * SR))
    x = x[max(0, -i):][: max(0, n - max(0, i))]
    o[max(0, i):max(0, i) + len(x)] = x
    return o


def limit(x, ceil):
    """holds every peak under ceil (dBFS per sample): looks 2 ms ahead, lets go within 80 ms -> x, most dB taken"""
    b = 48
    k = -(-len(x) // b)
    need = np.minimum(1, db(ceil) / np.maximum(np.abs(x).max(1), 1e-9))
    need = np.pad(need, (0, k * b - len(x)), constant_values=1).reshape(k, b).min(1)
    g, now, back = ndimage.minimum_filter1d(need, 5), 1.0, 1 - math.exp(-b / SR / 0.08)
    for i, w in enumerate(g):
        now = g[i] = min(w, now + (1 - now) * back)
    g = ndimage.uniform_filter1d(g, 3)
    y = x * np.interp(np.arange(len(x)), (np.arange(k) + 0.5) * b, g)[:, None]
    c = db(ceil)[:, None]
    return np.clip(y, -c, c), -20 * math.log10(float(g.min()))


def quiet(hushes, sounds, n):
    """the hushes [(from, to)]: down within 80 ms, held, back with the next sound. sounds: [(first sample, last moment that matters)] -> gain, [(from, back)]"""
    g, spans = np.ones(n), []
    t = np.arange(n) / SR
    for a, b in hushes:
        c = min((max(s, b - 0.03) for s, e in sounds if e >= b - 0.03 and s < b + 2.0), default=b)
        spans.append((a, c))
        g *= 1 - (1 - db(-50)) * np.clip((t - a) / 0.08, 0, 1) ** 0.5 * np.clip((c - 0.0005 - t) / 0.004, 0, 1)
    return g, spans


def duck(fx, v, words, at, clear):
    """gain that keeps the effects `clear` dB under every single word, and lets them go in the gaps between words -> gain (n)"""
    n = len(fx)
    t = np.arange(n) / SR
    W = [(max(0.0, w["start"] + at), min(n / SR, w["end"] + at)) for w in words]
    W = [(a, b) for a, b in W if b - a > 0.02]
    if not W:
        return np.ones(n)
    cut = lambda x, a, b: x[int(a * SR):int(b * SR)]  # noqa: E731
    lv = [lev(cut(v, a, b)) for a, b in W]
    lv = np.maximum(lv, np.median(lv) - 12)              # a swallowed word must not silence the room
    need = np.full(len(W), -3.0)

    def curve():
        g = np.zeros(n)
        for (a, b), d in zip(W, need):
            i, j = max(0, int((a - 0.05) * SR)), min(n, int((b + 0.16) * SR))
            u = t[i:j]
            g[i:j] = np.minimum(g[i:j], d * np.minimum(np.clip((u - a + 0.05) / 0.045, 0, 1), np.clip((b + 0.16 - u) / 0.15, 0, 1)))
        return db(g)
    for _ in range(4):
        y = fx * curve()[:, None]
        for i, (a, b) in enumerate(W):
            z = cut(y, a, b)
            m = max(1, len(z) // 2880)                   # and no single blow (60 ms) more than 10 dB above that line
            over = max(lev(z) - (lv[i] - clear), max(lev(q) for q in np.array_split(z, m)) - (lv[i] - clear + 10))
            if over > -0.1:
                need[i] -= over + 0.3
    return curve()


def check(events):
    for i, e in enumerate(events):
        if e.get("kind") not in KINDS:
            raise SoundError(f"event {i}: kind '{e.get('kind')}' is not known; one of {', '.join(KINDS)}")
        if not isinstance(e.get("t"), (int, float, np.number)) or not math.isfinite(e["t"]):
            raise SoundError(f"event {i} ({e['kind']}): t must be a time in seconds, not {e.get('t')!r}")


def build(film, say=print):
    S = film.spec.get("sound", {})
    space = S.get("space", "hall")
    if space not in SPACE:
        raise SoundError(f"sound.space '{space}': one of {', '.join(SPACE)}")
    check(film.events)
    for h in S.get("hits", []):
        if h.get("kind", "low") != "low":
            raise SoundError(f"sound.hits: kind '{h['kind']}' is not known, only 'low'")
    secs, bright, wet_db, wide = SPACE[space]
    n = int(round(film.duration * SR))
    dry, wet, ceil = np.zeros((n, 2)), np.zeros((n, 2)), np.full(n, float(CEIL))
    hushes = [(film.when(h["at"]), film.when(h["at"]) + h.get("secs", 0.5)) for h in S.get("hush", [])]
    inside = [e for e in film.events if 0 <= e["t"] + length(e) and e["t"] < film.duration]
    heard = [e for e in inside if not any(a <= e["t"] and e["t"] + length(e) < b - 0.03 for a, b in hushes)]
    kept = choose(heard)

    def put(x, t, pan, send):
        i = int(round(t * SR))
        x, i = x[max(0, -i):], max(0, i)
        x = x[: max(0, n - i)]
        a = (float(np.clip(pan, -0.7, 0.7)) + 1) * math.pi / 4
        g = np.array([math.cos(a), math.sin(a)]) / max(math.cos(a), math.sin(a))       # the louder side keeps its peak
        st = (x[:, None] if x.ndim == 1 else x) * g
        dry[i:i + len(x)] += st
        wet[i:i + len(x)] += (st + 0.5 * st[:, ::-1]) * send
    spans = []
    for e in kept:
        x, lead = sound(e)
        put(x, e["t"] - lead, 0.8 * part(e, "x", 0, -1), db(wet_db + KINDS[e["kind"]][3] - 8 * (part(e, "near", 0.5) - 0.5)))
        spans.append((e["t"] - lead, e["t"] + length(e)))
        if e["kind"] == "crush":
            i = max(0, int((e["t"] - 0.001) * SR))
            ceil[i:i + int(0.35 * SR)] = CEIL_CRUSH
    extra = [(film.when(h["at"]), h) for h in S.get("hits", [])]
    for t, h in extra:
        put(low(np.random.default_rng(5)) * db(h.get("db", 0)), t, 0, db(-14))
        spans.append((t, t))
    ir = echo(secs, bright, wide, np.random.default_rng(11))
    fx = (dry + np.stack([signal.fftconvolve(wet[:, c], ir[:, c])[:n] for c in range(2)], 1)) * db(S.get("gain", 0))
    fx, taken = limit(fx, ceil)
    fx += room_tone(n, S.get("room", -54), np.random.default_rng(12))
    g, spans = quiet(hushes, spans, n)
    fx *= g[:, None]
    clear = S.get("clear_db", 8)
    spoken = pathlib.Path(film.vo).exists()
    words = film.words if spoken else []
    v = voice(film.vo, n, film.vo_at) if spoken else np.zeros((n, 2))
    held = duck(fx, v, words, film.vo_at, clear) if spoken else np.ones(n)
    fx *= held[:, None]
    ends = np.ones(n)                                    # no click where a player starts, stops or loops
    ends[:144], m = np.linspace(0, 1, 144), int(0.12 * SR)
    ends[-m:] *= np.linspace(1, 0, m)
    v, fx = v * ends[:, None], fx * ends[:, None]
    out = v + fx
    pk = float(np.abs(out).max())
    if pk > 0.97:
        out *= 0.97 / pk
    path = pathlib.Path(film.out) / "mix.wav"
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(path, out, SR, subtype="PCM_24")

    # ---- the report
    T = lambda t: f"{t:.2f} s"  # noqa: E731
    count = {}
    for e in kept:
        count[e["kind"]] = count.get(e["kind"], 0) + 1
    say(f"{path}: {film.duration:.2f} s, {space}; {len(kept)} of {len(film.events)} events sound ({len(film.events) - len(inside)} outside the film, {len(inside) - len(heard)} in a hush, {len(heard) - len(kept)} thinned out)")
    say("  " + ", ".join(f"{k} {c}" for k, c in sorted(count.items(), key=lambda q: -q[1])))
    at = lambda e: peak(fx[max(0, int((e["t"] - 0.002) * SR)):int((e["t"] + max(0.05, length(e))) * SR)])  # noqa: E731
    say("  loudest, as they stand in the mix: " + "; ".join(f"{T(e['t'])} {e['kind']} {p:.0f} dB" for p, e in sorted(((at(e), e) for e in kept if e["t"] >= 0), key=lambda k: -k[0])[:8]))
    say(f"  effects {lev(fx):.1f} dB rms, peak {peak(fx):.1f} (limiter took up to {taken:.1f} dB); mix peak {20 * math.log10(min(pk, 0.97) + 1e-9):.1f}" + (f" (turned down {20 * math.log10(pk / 0.97):.1f} dB)" if pk > 0.97 else ""))
    lost = [(20 * math.log10(float(held[min(n - 1, int(e["t"] * SR))])), e) for e in kept if 0 <= e["t"] and level(e) > -16]
    if any(d < -8 for d, _ in lost):
        say("  big sounds held down because a word stands on them: " + "; ".join(f"{T(e['t'])} {e['kind']} {d:.0f} dB" for d, e in lost if d < -8))
    for a, b in spans:
        say(f"  hush {T(a)} to {T(b)}: {lev(fx[int((a + 0.1) * SR):int((b - 0.006) * SR)]):.0f} dB")
        if any(a < w["end"] + film.vo_at and w["start"] + film.vo_at < b for w in words):
            say("    !! somebody speaks in this hush")
    if spoken:
        margins = []
        for w in words:
            i, j = max(0, int((w["start"] + film.vo_at) * SR)), int((w["end"] + film.vo_at) * SR)
            if j - i >= 100 and i < n:
                margins.append((lev(v[i:j]) - lev(fx[i:j]), w["text"], i / SR))
        if margins:
            q = [m[0] for m in margins]
            say(f"  voice {lev(v[np.abs(v).max(1) > 1e-3]):.1f} dB rms; over the effects per word: least {min(q):.1f}, middle {np.median(q):.1f} dB; asked for {clear}")
            say("    " + ", ".join(f"{w} {d:.0f}" for d, w, _ in margins))
        else:
            say("  !! there is a voice but no words: nothing was ducked")
        for d, w, t in margins:
            if d < clear:
                say(f"  !! {w} {T(t)} only {d:.1f} dB")
    return path
