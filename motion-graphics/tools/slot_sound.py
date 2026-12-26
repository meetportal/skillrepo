"""The sound of a filmed slot machine: every sound is struck where the picture says something touches. Metal by its modes, one shared cabinet and one
shared room around it, the voice on top. No music. Paper, relay and door also take a layer from studio/public/sfx, all else is synthesis.

    python tools/slot_sound.py events.json out.wav
    render(events, duration, vo_path, vo_at, out_wav, fps=30, room=None, hush=None, words=None) -> report

`t` is always the moment of the contact (or the start of something that lasts), in seconds of the film. Lists of kinds and fields: KINDS below."""
import argparse
import json
import math
import pathlib
import subprocess
import sys
import tempfile
import zlib
from functools import lru_cache

import numpy as np
import soundfile as sf
from scipy import ndimage, signal

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import mix  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
SFX = ROOT / "studio/public/sfx"
SR = 48000
VOICE_LUFS = -16.0      # the voice before the master, so that the levels below mean the same in every film
CLEAR = 7.5             # dB the effects stay under the voice in every word
CAP, BUS = -8.0, -6.0   # dBFS peak of one sound; of all effects together
TICKS = 6               # ratchet teeth per tile

KINDS = {               # level (dBFS, loudest 20 ms, next to a voice at -16 LUFS) and the fields each kind reads besides t, gain, pan, drum
    "reel": (-30, "end speed ticks"), "stop": (-15, "mood"), "lever": (-16, "dur ret"), "coin": (-23, "speed on"), "slotcoin": (-21, "dur"),
    "verdict": (-13, "mood dur"), "buzz": (-27, "dur"), "relay": (-22, ""), "door": (-17, "open"), "whoosh": (-24, "dur dir"), "motor": (-35, "end"),
    "valve": (-35, "dur"), "gauge": (-30, "dur"), "clank": (-15, "mass"), "assemble": (-17, "dur mode parts"), "paper": (-25, "dur"), "spark": (-23, "dur"),
    "bell": (-18, ""), "sub": (-15, "dur")}
HERO = {"stop", "lever", "verdict", "clank", "door", "bell"}      # the running noises step back for them
ROOMS = {               # seconds to -60 dB, brightness Hz, level of the echo dB, hum, fan, tone level dBFS
    "parlour": (0.42, 4200, -3, 0.6, 1.0, -50), "workshop": (0.60, 5200, -2, 0.4, 0.7, -52), "hall": (1.30, 4200, 0, 0.3, 0.5, -53), "quiet": (0.30, 3000, -6, 0.1, 0.2, -58)}
DRUM = (0.0, -1.6, 1.1, -0.7, 1.9)                                # semitones, so that five drums are five things
MOOD = {"good": (0, 1, 2.2, 3.6, 5.2), "bad": (0, -1.1, -2.3, -3.8, -5.6), "neutral": (0, -0.5, 0.4, -0.3, -0.9)}
MOTOR = (0, 7, 12, 16, 19)                                        # root, fifth, octave, third, fifth


def db(x):
    return 10 ** (np.asarray(x, float) / 20)


def lev(x):
    return 20 * math.log10(math.sqrt(float(np.mean(np.square(x))) if np.size(x) else 0) + 1e-9)


def tt(n):
    return np.arange(n) / SR


def semi(s):
    return 2 ** (s / 12)


# ---- material

def noise(rng, n, lo=None, hi=None, order=2):
    x = rng.standard_normal(n + 2400)
    if lo and hi:
        s = signal.butter(order, [lo, min(hi, 23000)], "band", fs=SR, output="sos")
    else:
        s = signal.butter(order, lo or hi, "high" if lo else "low", fs=SR, output="sos")
    x = signal.sosfilt(s, x)[2400:]
    return x / (x.std() + 1e-12)


def strike(modes, secs, rng, touch=0.0002, rasp=0.25, band=(1800, 9000), split=0.0):
    """modes [(Hz, decay s, share)] hit at time zero. `touch`: how long the contact lasts (s): short is bright, long is dull"""
    n = int(secs * SR)
    t = tt(n)
    x = np.zeros(n)
    for f, tau, a in modes:
        a = a * rng.uniform(0.7, 1.25)
        x += a * np.sin(2 * math.pi * f * t) * np.exp(-t / tau)
        if split:                                                 # no coin and no bell is perfectly round: each mode is a close pair
            x += 0.6 * a * np.sin(2 * math.pi * f * (1 + split * rng.uniform(0.5, 1.5)) * t) * np.exp(-t / tau)
    m = max(3, int(touch * SR))
    p = np.sin(np.pi * np.arange(1, m + 1) / (m + 1))
    x = signal.fftconvolve(x, p / p.sum())[:n]
    x /= np.abs(x[: int(0.02 * SR)]).max() + 1e-12
    x += rasp * noise(rng, n, *band) * np.exp(-t / 0.0013) * 0.6
    return tail(x)


def tail(x, secs=0.02):
    m = min(len(x) // 3, int(secs * SR))
    x[-m:] *= np.linspace(1, 0, m)
    return x


def lay(parts, secs):
    """[(at s, sound, gain dB)] into one sound"""
    y = np.zeros(int(secs * SR))
    for at, x, g in parts:
        i = int(at * SR)
        x = x[: max(0, len(y) - i)]
        y[i:i + len(x)] += x * db(g)
    return y


def unit(x):
    """loudest 20 ms = 0 dB"""
    p = np.square(x) if x.ndim == 1 else np.square(x).mean(1)
    c = np.r_[0, np.cumsum(p)]
    w = min(960, len(p))
    return x / math.sqrt(float((c[w:] - c[:-w]).max()) / w + 1e-18)


def bend(x, k):
    """k times the pitch"""
    return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)


@lru_cache(None)
def sample(name):
    f = SFX / f"{name}.wav"
    if not f.exists():
        return None
    x, sr = sf.read(f, always_2d=True)
    x = x.mean(1)
    if sr != SR:
        x = signal.resample_poly(x, SR, sr)
    on = int(np.argmax(np.abs(x) > 0.05 * np.abs(x).max()))
    return unit(x[max(0, on - 24):])


def with_sample(x, name, g):
    """x with a layer from the pack, g dB against it"""
    s = sample(name)
    if s is None:
        return x
    y = np.zeros(max(len(x), len(s)))
    y[: len(x)] += unit(x)
    y[: len(s)] += s * db(g)
    return y


# ---- the one-shots. Each starts at its contact

PLATE = ((1, 1.0), (1.59, 0.8), (2.14, 0.7), (2.92, 0.65), (3.60, 0.5), (4.75, 0.42), (6.10, 0.3), (7.9, 0.2))
DISC = ((1, 1.0), (1.73, 0.75), (2.33, 0.8), (3.91, 0.45), (4.12, 0.35))


def plate(f, tau, slope=0.75, ratios=PLATE):
    return [(f * r, tau * r ** -slope, a) for r, a in ratios if f * r < 20000]


def tick(rng, k, slow):
    """a pawl falling off one tooth. slow: the wheel hardly moves, so you hear the metal and what it is screwed to"""
    m = plate(2150 * k, 0.0065 if slow else 0.0035, 0.6, PLATE[:6])
    x = strike(m, 0.07, rng, 0.00012, 0.45, (2500, 10000))
    b = [(420 * k, 0.012, 0.5), (188 * k, 0.018, 0.45), (760 * k, 0.008, 0.4)] if slow else [(610 * k, 0.005, 0.35)]
    return x + strike(b, 0.07, rng, 0.0007, 0)


def clunk(rng, k=1.0, weight=1.0):
    """a brass block falls into its notch: contact, short brass, the mass behind it, one small rebound"""
    brass = strike(plate(690 * k, 0.034), 0.34, rng, 0.00025, 0.5)
    mass = strike([(92 * k ** 0.5, 0.060, 1.0), (151 * k ** 0.5, 0.050, 0.8), (246 * k ** 0.7, 0.036, 0.7), (398 * k, 0.026, 0.5)], 0.34, rng, 0.0011, 0)
    back = strike(plate(980 * k, 0.018), 0.12, rng, 0.0002, 0.4)
    return lay([(0, brass, 0), (0, mass, -6 + 4 * weight), (rng.uniform(0.050, 0.064), back, -15)], 0.36)


def clank(rng, mass=0.5):
    k = 1.7 * 0.32 ** mass
    f = plate(520 * k * rng.uniform(0.94, 1.06), 0.05 + 0.07 * mass)
    x = strike(f, 0.7, rng, 0.0002 + 0.0003 * mass, 0.5, split=0.006)
    low = strike([(66 + 60 * (1 - mass), 0.07 + 0.03 * mass, 1.0), (131 + 90 * (1 - mass), 0.055, 0.8), (222 + 90 * (1 - mass), 0.04, 0.5)], 0.7, rng, 0.0015, 0)
    return lay([(0, x, 0), (0, low, -9 + 8 * mass)], 0.7)


def relay(rng):
    a = strike([(1380, 0.006, 1), (2240, 0.0045, 0.8), (3650, 0.003, 0.6), (470, 0.012, 0.7), (205, 0.018, 0.6)], 0.10, rng, 0.00013, 0.5)
    b = strike([(2700, 0.004, 1), (4300, 0.003, 0.6), (880, 0.008, 0.5)], 0.06, rng, 0.0001, 0.4)
    return with_sample(lay([(0, a, 0), (rng.uniform(0.010, 0.014), b, -7)], 0.12), "click", -8)


def coin(rng, on, speed):
    """a coin rings very high; what it falls on decides how long and what answers"""
    f = rng.uniform(3700, 5300)
    ring = {"coin": 0.070, "metal": 0.045, "floor": 0.030}[on]
    touch = 0.00022 * (max(speed, 0.05) / 0.3) ** -0.35 * (1.7 if on == "floor" else 1)
    x = strike([(a, tau * (0.6 + 0.6 * speed), s) for a, tau, s in plate(f, ring, 0.55, DISC)], 0.32, rng, touch, 0.18, (4000, 14000), split=0.004)
    if on == "metal":                                             # the tray, thin sheet steel
        x += 0.75 * strike([(rng.uniform(0.96, 1.04) * a, tau, s) for a, tau, s in ((415, 0.030, 0.6), (690, 0.028, 0.7), (1130, 0.024, 0.8), (1720, 0.018, 0.6), (2550, 0.012, 0.5))], 0.32, rng, 0.0004, 0)
    elif on == "coin":
        x += 0.6 * strike(plate(f * rng.uniform(1.08, 1.31), ring * 0.7, 0.55, DISC), 0.32, rng, touch, 0, split=0.005)
    else:
        x += 0.8 * strike([(a * rng.uniform(0.78, 1.28), tau, s) for a, tau, s in ((205, 0.013, 0.7), (390, 0.010, 1.0), (760, 0.007, 0.7))], 0.32, rng, 0.0008, 0)
    return x


def lowdrop(f0, f1, tau, secs, glide=0.04):
    n = int(secs * SR)
    t = tt(n)
    f = f1 + (f0 - f1) * np.exp(-t / glide)
    ph = 2 * math.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * np.exp(-t / tau) * np.minimum(1, t / 0.0015)      # harmonics: a phone has no 50 Hz
    return tail(x, 0.05)


def bell(rng, f=1240.0, tau=0.55):
    """a gong of the kind on old alarm boxes, and the hammer that hits it"""
    x = strike([(f, tau, 1.0), (f * 2.71, tau * 0.55, 0.65), (f * 4.95, tau * 0.28, 0.4), (f * 7.6, tau * 0.12, 0.25), (f * 0.503, tau * 0.8, 0.22)], 2.0, rng, 0.0002, 0.25, split=0.0022)
    return lay([(0, x, 0), (0, strike([(310, 0.012, 1), (820, 0.007, 0.8)], 0.08, rng, 0.0006, 0.2), -9)], 2.0)


def chord(rng):
    """three heavy bars struck together: warm, over in a second"""
    n = 1.5
    parts = []
    for j, f in enumerate((220.0, 330.0, 554.4)):
        x = strike([(f, 0.34, 1.0), (f * 2.003, 0.24, 0.45), (f * 2.757, 0.16, 0.35), (f * 5.40, 0.05, 0.22)], n, rng, 0.0008, 0.05, split=0.0016)
        parts.append((j * 0.0025, x, (0, -1.5, -4)[j]))
    return lay(parts, n)


def mains(rng, n, f=100.0, harsh=0.5):
    """hum of iron on the mains; f may be a curve"""
    ph = 2 * math.pi * np.cumsum(np.broadcast_to(f, n)) / SR
    x = sum(a * np.sin(k * ph + p) for k, a, p in ((0.5, 0.35, 0), (1, 1, 1), (2, 0.55, 2), (3, 0.30 * harsh * 2, 0.5), (4, 0.22 * harsh * 2, 3), (6, 0.16 * harsh * 2, 1), (9, 0.10 * harsh * 2, 2), (13, 0.06 * harsh * 2, 0)))
    return x * (1 + 0.05 * noise(rng, n, hi=12))


def scrape(rng, n, rate, lo, hi):
    """rolling or sliding metal: noise cut into grains"""
    g = np.zeros(n)
    t = 0.0
    while t < n / SR:
        g[int(t * SR)] = rng.uniform(0.3, 1.0)
        t += rng.exponential(1 / rate) + 0.0008
    k = np.exp(-tt(480) / 0.0016) * noise(rng, 480, lo, hi)
    return signal.fftconvolve(g, k)[:n]


# ---- the desk

class Desk:
    def __init__(self, n):
        self.n = n
        self.hit, self.run, self.cab, self.wet = (np.zeros((n, 2)) for _ in range(4))
        self.peak, self.at, self.hero = {}, {}, []
        self.now = None

    def put(self, x, t, level, pan=0.0, cab=None, room=-14, run=False):
        """x is brought to `level` (dBFS in its loudest 20 ms); no single sound peaks over CAP. pan may be a curve"""
        x = unit(x) * db(level)
        c = float(db(min(CAP, level + 13.5)))                     # and none is only a needle: 13.5 dB of crest are enough for a hard contact
        if np.abs(x).max() > 0.7 * c:                             # rounded, not cut
            k, a = 0.7 * c, np.abs(x)
            x = np.where(a > k, np.sign(x) * (k + 0.3 * c * np.tanh((a - k) / (0.3 * c))), x)
        i = int(round(t * SR))
        if i < 0:
            x, i = x[-i:], 0
        x = x[: max(0, self.n - i)]
        if not len(x):
            return
        pan = np.clip(pan[: len(x)] if np.ndim(pan) else pan, -0.9, 0.9)
        a = (pan + 1) * math.pi / 4
        st = np.stack([x * np.cos(a), x * np.sin(a)], 1) * math.sqrt(2) * 0.92
        s = slice(i, i + len(x))
        (self.run if run else self.hit)[s] += st
        if cab is not None:
            self.cab[s] += st * db(cab)
        self.wet[s] += (0.75 * st + 0.35 * st[:, ::-1]) * db(room)
        p = np.abs(x)
        j = int(p.argmax())
        if p[j] > self.peak.get(self.now, 0):
            self.peak[self.now], self.at[self.now] = float(p[j]), (i + j) / SR


def cabinet(rng):
    """steel sheet on a wooden box, screwed to the floor: what answers every blow inside"""
    n = int(0.32 * SR)
    t = tt(n)
    out = []
    f = np.geomspace(88, 1900, 34) * rng.uniform(0.96, 1.04, 34)
    for _ in range(2):
        x = sum(rng.uniform(0.4, 1) * rng.choice((-1, 1)) * np.sin(2 * math.pi * q * t) * np.exp(-t / (0.055 * (120 / q) ** 0.45)) * (q / 200) ** 0.12 for q in f)
        out.append(x / math.sqrt(float((x ** 2).sum())))
    m = (out[0] + out[1]) / 2
    return np.stack([0.7 * m + 0.4 * o for o in out], 1)


def echo(secs, bright, rng):
    n = int(secs * 1.15 * SR)
    t = tt(n)
    out = []
    for _ in range(2):
        x = noise(rng, n, hi=bright, order=1) * np.exp(-6.9 * t / secs) + 0.7 * noise(rng, n, hi=bright * 1.9, order=1) * np.exp(-6.9 * t / (secs * 0.4))
        x = signal.sosfilt(signal.butter(2, 190, "high", fs=SR, output="sos"), x) * np.clip((t - 0.006) / 0.014, 0, 1)
        x /= math.sqrt(float((x ** 2).sum()))
        for d, a in ((0.0067, 0.34), (0.0113, 0.28), (0.0179, 0.22), (0.0262, 0.16)):
            x[int(d * rng.uniform(0.85, 1.18) * SR)] += a * rng.choice((-1, 1))
        out.append(x)
    return np.stack(out, 1)


def through(x, ir):
    return np.stack([signal.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], 1)


def curve(v, n, default=0.0):
    """a number, or a list of [t, level], as one value per sample"""
    if v is None:
        v = default
    if np.ndim(v) == 0:
        return np.full(n, float(v))
    p = np.array(sorted(map(tuple, v)), float)
    return np.interp(tt(n), p[:, 0], p[:, 1])


def room_tone(n, kind, room, rng):
    _, _, _, hum, fan, level = ROOMS[kind]
    t = tt(n)
    air = np.stack([noise(rng, n, hi=360, order=1) + 0.07 * noise(rng, n, 800, 5000, 1) for _ in range(2)], 1)
    air *= (1 + 0.10 * np.sin(2 * math.pi * 0.09 * t + 1))[:, None]
    blades = np.stack([noise(rng, n, 140, 900) for _ in range(2)], 1) * (0.7 + 0.3 * np.sin(2 * math.pi * 3.4 * t))[:, None]
    x = air + 0.55 * room.get("fan", fan) * blades + 0.7 * room.get("hum", hum) * mains(rng, n, 100, 0.35)[:, None]
    x = x / x.std() * db(level + room.get("db", 0))
    r = curve(room.get("rain"), n)
    if r.max() > 0:                                               # behind glass: a dull wash, and single drops on the sheet over the door
        wash = np.stack([noise(rng, n, 350, 3200, 1) + 0.35 * noise(rng, n, 3000, 9000, 1) for _ in range(2)], 1)
        x += wash / wash.std() * (db(-45) * np.sqrt(r.clip(0)))[:, None]
        for _ in range(6):
            g = np.zeros(n)
            i = rng.integers(0, n, max(1, int(n / SR * 2.2)))
            g[i] = rng.uniform(0.15, 1, len(i)) ** 2 * r[i]
            f = rng.uniform(900, 2600)
            d = strike([(f, 0.008, 1), (f * 1.7, 0.005, 0.5), (f * 0.4, 0.010, 0.5)], 0.06, rng, 0.0004, 0.15)
            p = rng.uniform(-0.8, 0.8)
            x += signal.fftconvolve(g, d)[:n, None] * db(-39) * np.array([math.sqrt((1 - p) / 2), math.sqrt((1 + p) / 2)])
    return x


# ---- events

def reel(D, e, rng, level, pan):
    k0, sp = int(e.get("drum", 2)) % 5, np.array(sorted(map(tuple, e.get("speed") or [[e["t"], 12.0]])), float)
    t0, t1 = float(e["t"]), min(float(e.get("end", sp[-1, 0])), D.n / SR)
    n = int((t1 - t0) * SR)
    if n < 200:
        return 0
    teeth = int(e.get("ticks", TICKS))
    k = semi(DRUM[k0])
    v = np.interp(t0 + tt(n), sp[:, 0], sp[:, 1])
    pos = np.cumsum(v) / SR
    pos -= pos[-1]                                                # it lands on a whole tile
    q = np.floor(pos * teeth + 1e-6)
    i = np.nonzero(np.diff(q))[0] + 1
    if len(i):
        rate = np.abs(v[i]) * teeth
        a = db(-10 * np.log10(np.maximum(rate, 9) / 9) + rng.normal(0, 1.2, len(i)))
        a = a * np.where(q[i] % teeth == 0, 1.45, 1.0)            # once a tile the heavier tooth
        slow = np.clip((26 - rate) / 14, 0, 1)
        dry, bodyy = np.zeros(n + 4000), np.zeros(n + 4000)
        which = rng.integers(0, 6, len(i))
        for w in range(6):
            for s in (0, 1):
                g = np.zeros(n)
                m = which == w
                np.add.at(g, i[m], a[m] * (np.sqrt(slow[m]) if s else np.sqrt(1 - slow[m])))
                if g.any():
                    y = signal.fftconvolve(g, unit(tick(rng, k * rng.uniform(0.975, 1.025), bool(s))))
                    dry[: len(y)] += y[: len(dry)]
                    if s:
                        bodyy[: len(y)] += y[: len(dry)]
        # put() levels by the loudest 20 ms; here every tick has its own level already
        c = 4.7 * db(-10 * math.log10(max(1.0, float(np.median(rate)) / 9)))
        dry = np.where(np.abs(dry) > 0, c * np.tanh(dry / c), 0)
        p = unit(dry)
        ref = 20 * math.log10(np.abs(dry).max() / np.abs(p).max())
        D.put(dry, t0, level + ref, pan, cab=-9, room=-15, run=True)
        if np.abs(bodyy).max() > 0:
            D.cab[int(t0 * SR):][: len(bodyy)] += (bodyy[: D.n - int(t0 * SR), None] * db(level - 7))
    s = np.abs(v)
    tooth = 2 * math.pi * np.cumsum(v) / SR * 23                  # the pinion: 23 teeth a tile
    whirr = 0.5 * np.sin(tooth) + 0.28 * np.sin(2 * tooth + 1) + 0.12 * np.sin(3 * tooth)
    b = np.clip(s / 14, 0, 1.4)
    whirr = whirr * 0.55 + noise(rng, n, 260 * k, 1300 * k) * 0.55 + noise(rng, n, 1300 * k, 4200 * k) * 0.30 * b
    whirr *= b ** 1.2 * np.minimum(1, tt(n) / 0.03) * np.minimum(1, tt(n)[::-1] / 0.012)
    if b.max() > 0.02:
        D.put(whirr, t0, level - 10 + 20 * math.log10(min(1.0, b.max())), pan, cab=-10, room=-12, run=True)
    return len(i)


def lever(D, e, rng, level, pan):
    t, d, r = e["t"], float(e.get("dur", 0.6)), float(e.get("ret", 0.55))
    m = max(5, int(d * 17))
    for j in range(m):                                            # slow, quicker, and tighter with every tooth
        u = j / m
        D.put(tick(rng, 0.62 * semi(5 * u), True), t + d * u ** 0.8, level - 11 + 4 * u, pan, cab=-5, room=-16)
    n = int((d + 0.02) * SR)
    ten = 2 * math.pi * np.cumsum(np.linspace(95, 172, n)) / SR
    creak = (np.sign(np.sin(ten)) * 0.4 + np.sin(ten * 3.01) * 0.4 + noise(rng, n, 500, 2400) * 0.6) * np.linspace(0.15, 1, n) ** 1.5 * np.minimum(1, tt(n)[::-1] / 0.02)
    D.put(creak, t, level - 20, pan, cab=-3, room=-16)
    iron = lay([(0, clunk(rng, 0.62, 1.5), 0), (0, lowdrop(110, 62, 0.07, 0.3, 0.02), -6)], 0.4)
    D.put(iron, t + d, level, pan, cab=-6, room=-12)
    n = int((r + 0.35) * SR)                                      # the spring: a coil rings from high to low and shivers
    x = tt(n)
    spring = sum(a * np.sin(2 * math.pi * f * (x + 0.0009 * np.sin(2 * math.pi * 13 * x))) * np.exp(-x / tau) for f, tau, a in
                 ((236, 0.20, 1), (391, 0.17, 0.8), (583, 0.13, 0.7), (871, 0.10, 0.5), (1290, 0.07, 0.4), (1930, 0.05, 0.3))) * (1 + 0.5 * np.sin(2 * math.pi * 26 * x) * np.exp(-x / 0.2))
    D.put(tail(spring * np.minimum(1, x / 0.004), 0.1), t + d + 0.045, level - 12, pan, cab=-6, room=-12)
    D.put(lay([(0, clunk(rng, 1.15, 0.6), 0), (0.07, relay(rng), -14)], 0.36), t + d + r, level - 8, pan, cab=-7, room=-13)


def coins(D, evs, rngs, level):
    """many coins are a texture: the hardest ones are drawn singly, the crowd gets quieter per coin, not louder without end"""
    ts = np.array([e["t"] for e in evs])
    v = np.array([float(np.clip(e.get("speed", 0.5), 0.02, 1)) for e in evs])
    g = np.array([float(e.get("gain", 0)) for e in evs])
    kept, room = [], {}
    for i in np.argsort(-(v * db(g))):
        b = int(ts[i] / 0.05)
        if sum(room.get(b + o, 0) for o in (-1, 0, 1)) >= 15 or any(abs(ts[i] - ts[j]) < 0.0025 for j in kept[-400:]):
            continue
        room[b] = room.get(b, 0) + 1
        kept.append(i)
    order = np.sort(ts[kept]) if kept else ts[:0]
    bank = {}
    for i in sorted(kept, key=lambda i: ts[i]):
        e, rng = evs[i], rngs[i]
        on = e.get("on", "metal")
        if on not in ("metal", "coin", "floor"):
            raise SystemExit(f"coin at {e['t']}: on '{on}' is not known: metal, coin, floor")
        q = 0 if v[i] < 0.25 else 1 if v[i] < 0.6 else 2
        key = (on, q, int(rng.integers(7)))
        if key not in bank:
            bank[key] = coin(np.random.default_rng([3, len(on), q, key[2]]), on, (0.14, 0.42, 0.85)[q])
        many = np.searchsorted(order, ts[i] + 0.05) - np.searchsorted(order, ts[i] - 0.05)
        lv = level + 15 * math.log10(v[i]) - 5.5 * math.log10(max(1, many / 2)) + g[i] + rng.normal(0, 0.8)
        D.now = e["_i"]
        D.put(bend(bank[key], rng.uniform(0.93, 1.07)), ts[i], lv, e.get("pan", rng.uniform(-0.35, 0.35)), cab=-10 if on == "metal" else None, room=-13)
    return len(kept)


def play(D, e, rng, level, pan):
    kind, t = e["kind"], float(e["t"])
    long = lambda d: max(0.05, float(e.get("dur", d)))  # noqa: E731
    if kind == "stop":
        d = int(e.get("drum", 2)) % 5
        mood = e.get("mood", "neutral")
        if mood not in MOOD:
            raise SystemExit(f"stop at {t}: mood '{mood}' is not known: {', '.join(MOOD)}")
        D.put(clunk(rng, semi(MOOD[mood][d]) * rng.uniform(0.99, 1.01), 1 + 0.12 * d), t, level + 0.4 * d, pan, cab=-7, room=-11)
    elif kind == "lever":
        lever(D, e, rng, level, pan)
    elif kind == "slotcoin":
        d = long(0.9)
        D.put(lay([(0, coin(rng, "metal", 0.6), 0), (0.034, coin(rng, "metal", 0.3), -7)], 0.4), t, level, pan, cab=-10, room=-14)
        n = int(d * 0.75 * SR)                                    # rolls down the chute behind the plate, faster and faster
        x = tt(n) / (d * 0.75)
        roll = signal.sosfilt(signal.butter(2, 3800, "low", fs=SR, output="sos"), scrape(rng, n, 420, 700, 7000)) * (0.6 + 0.4 * np.sin(2 * math.pi * (3 * x + 5 * x ** 2))) * (0.35 + 0.65 * x) * np.minimum(1, (1 - x) / 0.05) * np.minimum(1, x / 0.05)
        D.put(roll, t + 0.07, level - 14, pan, cab=-3, room=-16)
        for u, g in ((0.30, -8), (0.52, -9), (0.70, -9)):
            D.put(coin(rng, "metal", 0.25), t + d * u, level + g, pan, cab=-4, room=-15)
        D.put(lay([(0, coin(rng, "coin", 0.4), 0), (0, clunk(rng, 1.3, 0.4), -3), (0.05, coin(rng, "coin", 0.15), -9)], 0.4), t + d, level - 4, pan, cab=-3, room=-14)
    elif kind == "verdict":
        if e.get("mood", "bad") == "good":
            D.put(relay(rng), t, level - 7, -0.15, cab=-6, room=-10)
            D.put(chord(rng), t + 0.028, level - 1, pan, cab=-16, room=-9)
        else:
            d = long(1.3)
            D.put(lay([(0, lowdrop(96, 47, 0.16, 0.6), 0), (0, strike([(118, 0.05, 1), (236, 0.03, 0.8), (410, 0.018, 0.5)], 0.3, rng, 0.0012, 0.12, (400, 2500)), -1)], 0.6), t, level, pan, cab=-10, room=-16)
            D.put(lay([(0, relay(rng), 0), (0.021, relay(rng), -9)], 0.2), t + 0.085, level - 9, -0.2, cab=-4, room=-10)
            n = int(d * SR)
            x = tt(n)
            die = mains(rng, n, 100 * (0.35 + 0.65 * np.exp(-x / (0.45 * d))), 0.7) * np.exp(-x / (0.30 * d)) * np.minimum(1, x / 0.02)
            D.put(tail(die, 0.1), t + 0.10, level - 14, pan, cab=-8, room=-10, run=True)
    elif kind == "buzz":
        n = int(long(0.8) * SR)
        x = tt(n)
        fl = (0.45 + 0.55 * (noise(rng, n, hi=9) > -0.35)) * (1 + 0.25 * noise(rng, n, hi=30))
        fl = ndimage.uniform_filter1d(fl, 240)
        y = np.tanh(2.2 * mains(rng, n, 100 * (1 + 0.004 * noise(rng, n, hi=5)), 1.0)) + 0.25 * scrape(rng, n, 100, 1500, 7000)
        y = signal.sosfilt(signal.butter(1, [110, 3400], "band", fs=SR, output="sos"), y) * fl
        D.put(y * np.minimum(1, x / 0.004) * np.minimum(1, x[::-1] / 0.03), t, level, pan, cab=-8, room=-12, run=True)
    elif kind == "relay":
        D.put(relay(rng), t, level, pan, cab=-8, room=-12)
    elif kind == "door":
        latch = clunk(rng, 1.35, 0.4)
        panel = strike([(74, 0.09, 1), (118, 0.07, 0.9), (187, 0.055, 0.8), (301, 0.04, 0.5), (522, 0.03, 0.4), (905, 0.02, 0.25)], 0.6, rng, 0.0016, 0.1, (300, 2500))
        if e.get("open", True):                                   # the latch gives, then the hinge, then the leaf swings free
            D.put(with_sample(latch, "11-click", -9), t, level - 3, pan, cab=-4, room=-12)
            n = int(0.5 * SR)
            x = tt(n)
            ph = 2 * math.pi * np.cumsum(300 + 130 * np.sin(math.pi * x / 0.5) + 9 * noise(rng, n, hi=25)) / SR
            hinge = (np.sin(ph) + 0.6 * np.sin(2.7 * ph) + 0.4 * np.sin(4.1 * ph)) * (0.5 + 0.5 * np.sin(2 * math.pi * 21 * x)) * np.sin(math.pi * x / 0.5) ** 2
            D.put(hinge, t + 0.09, level - 17, pan, cab=-5, room=-10)
            D.put(panel, t + 0.10, level - 10, pan, cab=-6, room=-12)
        else:
            D.put(lay([(0.003, panel, -3), (0, latch, 0), (0.06, strike(plate(1100, 0.015), 0.1, rng), -15)], 0.6), t, level, pan, cab=-5, room=-10)
    elif kind == "whoosh":
        d = long(0.5)
        n = int(d * SR)
        x = tt(n) / d
        e_ = np.where(x < 0.62, np.sin(math.pi / 2 * x / 0.62) ** 2.4, np.cos(math.pi / 2 * np.clip((x - 0.62) / 0.38, 0, 1)) ** 1.6)
        mv = e.get("dir", "right")
        s = {"left": -1, "right": 1, "in": 0, "out": 0, "up": 0, "down": 0}.get(mv, mv if isinstance(mv, (int, float)) else 0)
        f = {"in": x, "up": x, "out": 1 - x, "down": 1 - x}.get(mv, np.sin(math.pi * np.clip(x / 1.24, 0, 1)))
        bands = [(180, 520, 0.0), (420, 1250, 0.35), (1000, 3000, 0.65), (2400, 6800, 1.0)]
        y = sum(noise(rng, n, a, b, 1) * np.exp(-((f - c) / 0.33) ** 2) * (1 - 0.55 * c) for a, b, c in bands)
        D.put(y * e_, t, level, pan + s * 0.75 * (2 * x - 1), room=-10)
    elif kind == "motor":
        d = float(e.get("end", t + 1.5)) - t
        if d <= 0.05:
            raise SystemExit(f"motor at {t}: end must lie after t")
        out = min(0.35, d * 0.3)
        n = int((d + out) * SR)
        x = tt(n)
        up = min(0.4, d * 0.4)
        s = np.where(x < d, 1 - np.exp(-x / (up / 3)), 0.97 * np.exp(-(x - d) / (out / 2.2)))
        s = ndimage.uniform_filter1d(s, 480)
        i = int(e.get("drum", 0)) % 5
        ph = 2 * math.pi * np.cumsum(98.0 * semi(MOTOR[i]) * s * (1 + 0.002 * np.sin(2 * math.pi * (4.1 + 0.6 * i) * x + i))) / SR
        y = np.sin(ph) + 0.55 * np.sin(2 * ph + 1) + 0.30 * np.sin(3 * ph + 2) + 0.20 * np.sin(4 * ph) + 0.10 * np.sin(6 * ph + 1) + 0.05 * np.sin(8 * ph)
        y += 0.22 * noise(rng, n, 900, 3800, 1) * (1 + 0.6 * np.sin(ph / 2)) * s
        y *= s ** 1.3 * (1 + 0.35 * np.exp(-x / 0.12))
        D.put(tail(y, 0.03), t, level - 0.5 * i, pan, cab=-6, room=-12, run=True)
        D.put(relay(rng), t, level + 5, pan, cab=-6, room=-13)
    elif kind == "valve":
        d = long(1.8)
        n = int((d + 0.6) * SR)
        x = tt(n)
        glow = np.clip(x / d, 0, 1) ** 1.6 * np.clip((d + 0.6 - x) / 0.6, 0, 1)
        y = mains(rng, n, 100, 0.25) * glow + 0.18 * np.sin(2 * math.pi * 1210 * x) * glow ** 2 * (1 + 0.4 * np.sin(2 * math.pi * 5.1 * x)) + 0.12 * noise(rng, n, 2500, 7000) * glow
        D.put(y, t, level, pan, room=-10, run=True)
        at = 0.02
        while at < d:                                             # glass and pins stretch in the heat
            f = rng.uniform(3200, 5600)
            D.put(strike([(f, 0.010, 1), (f * 1.62, 0.006, 0.6)], 0.06, rng, 0.0001, 0.1), t + at, level - rng.uniform(1, 7), pan, room=-8)
            at += rng.uniform(0.15, 0.5) * (0.5 + at / d)
    elif kind == "gauge":
        d = long(0.8)
        m = max(4, int(d * 24))
        for j in range(m):
            u = j / m
            D.put(tick(rng, 1.7 + 0.25 * u, False), t + d * (1 - (1 - u) ** 1.7), level - 5 + 2 * u, pan, cab=-12, room=-15)
        D.put(lay([(0, strike(plate(1750, 0.022), 0.2, rng, 0.00015, 0.3), 0), (0.045, strike(plate(1900, 0.012), 0.1, rng), -10), (0.081, strike(plate(1900, 0.010), 0.1, rng), -16)], 0.25), t + d, level + 5, pan, cab=-9, room=-13)
    elif kind == "clank":
        m = float(np.clip(e.get("mass", 0.5), 0, 1))
        D.put(clank(rng, m), t, level + 5 * (m - 0.5), pan, cab=-9, room=-10)
    elif kind == "assemble":
        d, m = long(1.2), int(e.get("parts", 0)) or int(np.clip(long(1.2) * 26, 14, 60))
        mode = e.get("mode", "in")
        if mode not in ("in", "out"):
            raise SystemExit(f"assemble at {t}: mode '{mode}' is not known: in (parts lock together, the last at t+dur), out (fly apart at t)")
        u = np.sort(rng.uniform(0, 1, m))
        u = u ** 0.62 if mode == "in" else u ** 1.7
        for w in u:
            near = w if mode == "in" else 1 - w
            x = clank(rng, rng.uniform(0, 0.45)) if rng.random() < 0.45 else strike(plate(rng.uniform(900, 3000), rng.uniform(0.015, 0.05)), 0.3, rng, 0.00015, 0.4, split=0.004)
            D.put(x[: int(0.35 * SR)] if len(x) > 0.35 * SR else x, t + (0.95 * w if mode == "in" else 0.03 + 0.97 * w) * d, level - 15 + 6 * near + rng.normal(0, 1.5), pan + rng.uniform(-0.75, 0.75) * (1 - 0.7 * near), cab=-9, room=-10)
        n = int(d * SR)
        x = tt(n) / d
        y = noise(rng, n, 250, 1800, 1) * ((x ** 2.5) if mode == "in" else (1 - x) ** 2.5) * np.minimum(1, tt(n) / 0.02) * np.minimum(1, tt(n)[::-1] / 0.01)
        D.put(y, t, level - 13, pan, room=-10)
        D.put(clank(rng, 0.8) if mode == "in" else clank(rng, 0.6), t + d if mode == "in" else t, level, pan, cab=-6, room=-9)
    elif kind == "paper":
        d = long(0.35)
        n = int(d * SR)
        x = tt(n) / d
        y = (scrape(rng, n, 260, 1500, 9000) + 0.35 * noise(rng, n, 900, 6500, 1)) * np.sin(math.pi * np.clip(x + 0.12, 0, 1)) ** 1.2 * np.minimum(1, tt(n) / 0.002)
        D.put(with_sample(y, "07-rustle", -3)[: int((d + 0.1) * SR)], t, level, pan, room=-13)
    elif kind == "spark":
        d = long(0.25)
        n = int((d + 0.05) * SR)
        x = tt(n)
        g = scrape(rng, n, 130, 1800, 15000) * np.exp(-x / (d * 0.45))
        snap = strike([(1500, 0.002, 1), (3900, 0.0015, 1)], 0.05, rng, 0.00005, 1.4, (1500, 16000))
        D.put(tail(lay([(0, snap, 0), (0.002, unit(g), -9)], d + 0.05) + 0.05 * np.tanh(3 * mains(rng, n, 100, 1)) * np.exp(-x / (d * 0.4))), t, level, pan, room=-11)
    elif kind == "bell":
        D.put(bell(rng), t, level, pan, cab=-14, room=-8)
    elif kind == "sub":
        d = long(0.7)
        D.put(lowdrop(78, 44, d * 0.32, d, 0.05), t, level, 0, room=-24)


# ---- voice, balance, meters

def lufs(x):
    """BS.1770, gated"""
    y = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x, axis=0)
    y = signal.lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], y, axis=0)
    c = np.r_[0, np.cumsum((y ** 2).sum(1))]
    i = np.arange(0, max(1, len(x) - 19200 + 1), 4800)
    p = (c[np.minimum(i + 19200, len(x))] - c[i]) / 19200 + 1e-15
    p = p[-0.691 + 10 * np.log10(p) > -70]
    if not len(p):
        return -99.0
    p = p[p > p.mean() * 0.1]
    return float(-0.691 + 10 * np.log10(p.mean()))


def true_peak(x):
    return 20 * math.log10(max(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max(), 1e-9))


def limit(x, top):
    """nothing over `top` dBFS: looks 2 ms ahead, holds 25 ms, no clipping"""
    c = float(db(top))
    a = np.abs(x).max(1)
    if a.max() <= c:
        return x, 0.0
    w = 97
    need = np.minimum(1, c / np.maximum(a, 1e-9))
    g = ndimage.minimum_filter1d(need, 1201, origin=552)          # 1152 samples back, 48 ahead
    g = np.minimum(g, ndimage.minimum_filter1d(need, w))
    g = ndimage.uniform_filter1d(g, w)
    return x * g[:, None], -20 * math.log10(float(g.min()))


def voice(path, n, at):
    with tempfile.TemporaryDirectory() as td:
        f = pathlib.Path(td) / "v.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-af", f"aresample=48000,aformat=channel_layouts=stereo,{mix.VOICE_CHAIN}", "-c:a", "pcm_f32le", str(f)], check=True)
        x, _ = sf.read(f, always_2d=True)
    x = np.repeat(x.mean(1, keepdims=True), 2, 1)                 # in the middle, always
    x *= db(VOICE_LUFS - lufs(x))
    x, _ = limit(x, -2.5)
    o, i = np.zeros((n, 2)), int(round(at * SR))
    x = x[max(0, -i):][: max(0, n - max(0, i))]
    o[max(0, i):max(0, i) + len(x)] = x
    return o


def heard_words(v):
    """no words.json: stretches in which somebody speaks"""
    e = np.sqrt(ndimage.uniform_filter1d((v ** 2).mean(1), 2400))
    on = ndimage.binary_closing(np.pad(e > max(1e-4, np.percentile(e[e > 1e-4], 90) * 0.09 if (e > 1e-4).any() else 1), 5000), np.ones(4801))[5000:-5000]
    d = np.flatnonzero(np.diff(np.r_[0, on.astype(int), 0]))
    return [(a / SR, b / SR) for a, b in zip(d[::2], d[1::2]) if b - a > 3000]


def spans_gain(n, W, pre, post, hold):
    """1 while someone speaks (gaps under `hold` are bridged), 0 else"""
    t, m, J = tt(n), np.zeros(n), []
    for a, b in W:
        if J and a - J[-1][1] < hold:
            J[-1][1] = max(b, J[-1][1])
        else:
            J.append([a, b])
    for a, b in J:
        i, j = max(0, int((a - pre) * SR)), min(n, int((b + post) * SR))
        m[i:j] = np.maximum(m[i:j], np.minimum(np.clip((t[i:j] - a + pre) / pre, 0, 1), np.clip((b + post - t[i:j]) / post, 0, 1)))
    return 0.5 - 0.5 * np.cos(math.pi * m)


def bands(x, edges=(180, 900, 4300)):
    out, rest = [], x
    for f in edges:
        lo = signal.sosfiltfilt(signal.butter(1, f, "low", fs=SR, output="sos"), rest, axis=0)
        out.append(lo)
        rest = rest - lo
    return out + [rest]


def make_room(fx, v, W, clear, blows=()):
    """first each band steps back only where it would cover the voice, evenly over a sentence; then every single word is checked"""
    n = len(fx)
    if not W:
        return fx
    said = spans_gain(n, W, 0.07, 0.22, 0.35)
    for h in blows:                                               # the first 35 ms of a blow come through, its ringing steps back
        i, j = max(0, int((h - 0.003) * SR)), min(n, int((h + 0.055) * SR))
        if j > i:
            u = np.arange(i, j) / SR - h
            said[i:j] *= 1 - 0.65 * np.minimum(np.clip((u + 0.003) / 0.003, 0, 1), np.clip((0.055 - u) / 0.02, 0, 1))
    idx = np.concatenate([np.arange(int(a * SR), int(b * SR)) for a, b in W])
    idx = idx[(idx >= 0) & (idx < n)]
    if not len(idx):
        return fx
    y = np.zeros_like(fx)
    for f, u, m in zip(bands(fx), bands(v), (0, clear - 2, clear + 1, clear - 3)):
        aim = lev(u[idx]) - m
        e = 10 * np.log10(np.maximum(signal.sosfiltfilt(signal.butter(1, 5, fs=SR, output="sos"), (f ** 2).mean(1)), 1e-12))
        y += f * db(np.clip(aim - e, -12, 0) * said)[:, None]
    W = [(max(0, a), min(n / SR, b)) for a, b in W if min(n / SR, b) - max(0, a) > 0.02]
    cut = lambda x, a, b: x[int(a * SR):int(b * SR)]  # noqa: E731
    lv = [lev(cut(v, a, b)) for a, b in W]
    aim = [q - clear for q in lv]
    need, t = np.zeros(len(W)), tt(n)
    z = y
    for _ in range(8):
        bad = False
        for i, (a, b) in enumerate(W):
            q = cut(z, a, b)
            over = max(lev(q) - aim[i], max(lev(p) for p in np.array_split(q, max(1, len(q) // 2880))) - max(aim[i], np.median(aim) - 3) - 7)
            if over > 0:
                need[i] -= over + 0.4
                bad = True
        if not bad:
            break
        g = np.zeros(n)
        for (a, b), d in zip(W, need):
            i, j = max(0, int((a - 0.05) * SR)), min(n, int((b + 0.16) * SR))
            u = t[i:j]
            g[i:j] = np.minimum(g[i:j], d * np.minimum(np.clip((u - a + 0.05) / 0.045, 0, 1), np.clip((b + 0.16 - u) / 0.15, 0, 1)))
        z = y * db(g)[:, None]
    return z


def check(events, n):
    out, notes = [], []
    for i, e in enumerate(events):
        if e.get("kind") not in KINDS:
            raise SystemExit(f"event {i}: kind '{e.get('kind')}' is not known. Known: {', '.join(KINDS)}")
        if not isinstance(e.get("t"), (int, float)):
            raise SystemExit(f"event {i} ({e['kind']}): t must be a number of seconds")
        odd = set(e) - {"t", "kind", "gain", "pan", "drum", "note"} - set(KINDS[e["kind"]][1].split())
        if odd:
            notes.append(f"event {i} ({e['kind']} at {e['t']}): not read: {', '.join(sorted(odd))}")
        if e["t"] >= n / SR or e["t"] < 0 and e["kind"] not in ("reel", "motor", "whoosh", "valve"):
            notes.append(f"event {i} ({e['kind']}) at {e['t']} s lies outside the film")
            continue
        out.append({**e, "_i": i})
    return sorted(out, key=lambda e: e["t"]), notes


def render(events, duration, vo_path, vo_at, out_wav, fps=30, room=None, hush=None, words=None, clear=CLEAR):
    n = int(round(float(duration) * SR))
    evs, notes = check(events, n)
    room = {"kind": "parlour", **(room or {})}
    if room["kind"] not in ROOMS:
        raise SystemExit(f"room '{room['kind']}' is not known: {', '.join(ROOMS)}")
    D = Desk(n)
    made = lambda e: np.random.default_rng([7, zlib.crc32(f"{e['kind']}{e['t']:.3f}{e.get('drum', '')}".encode())])  # noqa: E731
    teeth = 0
    for e in evs:
        kind = e["kind"]
        if kind == "coin":
            continue
        d = e.get("drum")
        pan = float(e.get("pan", (int(d) % 5 - 2) * 0.2 if d is not None else 0.45 if kind == "lever" else 0))
        D.now = e["_i"]
        level = KINDS[kind][0] + float(e.get("gain", 0))
        if kind == "reel":
            teeth += reel(D, e, made(e), level, pan)
        else:
            play(D, e, made(e), level, pan)
        if kind in HERO:
            t = e["t"] + (float(e.get("dur", 0.6)) if kind == "lever" else 0)
            D.hero.append(t)
    C = [e for e in evs if e["kind"] == "coin"]
    drawn = coins(D, C, [made(e) for e in C], KINDS["coin"][0]) if C else 0

    rng = np.random.default_rng(11)
    t = tt(n)
    step = np.zeros(n)
    for h in D.hero:                                              # one clear blow: what runs steps back 6 dB for a tenth of a second
        i, j = max(0, int((h - 0.006) * SR)), min(n, int((h + 0.30) * SR))
        if j > i:
            step[i:j] = np.minimum(step[i:j], -6 * np.minimum(np.clip((t[i:j] - h + 0.006) / 0.006, 0, 1), np.clip((h + 0.30 - t[i:j]) / 0.22, 0, 1)))
    secs, bright, wet, *_ = ROOMS[room["kind"]]
    back = through(D.cab, cabinet(rng)) * db(-9)
    fx = D.hit + D.run * db(step)[:, None] + back
    fx += through(D.wet + 0.18 * back, echo(room.get("echo", secs), bright, rng)) * db(wet)
    fx, squeezed = limit(fx, BUS)
    tone = room_tone(n, room["kind"], room, rng)

    hush = [(float(a), float(b)) for a, b in (hush or [])]
    g, gt = np.ones(n), np.ones(n)
    for a, b in hush:                                             # down in 60 ms, held, open again on the sample at the end
        k = np.clip((t - a) / 0.06, 0, 1) ** 0.5 * np.clip((b - 0.001 - t) / 0.004, 0, 1)
        g *= 1 - (1 - db(-50)) * k
        gt *= 1 - (1 - db(-14)) * k                               # a little air stays, or it sounds like a fault
        for e in evs:
            if a + 0.03 < e["t"] < b - 0.005:
                notes.append(f"{e['kind']} at {e['t']} s falls into the hush {a} to {b} and is not heard")
    before = fx
    fx = fx * g[:, None] + tone * gt[:, None]

    vo_path = pathlib.Path(vo_path) if vo_path else None
    if vo_path and not vo_path.is_absolute() and not vo_path.exists():
        vo_path = ROOT / vo_path
    v, W = np.zeros((n, 2)), []
    if vo_path:
        if not vo_path.exists():
            raise SystemExit(f"no voice at {vo_path}")
        v = voice(vo_path, n, vo_at)
        if words is None and (vo_path.parent / "words.json").exists():
            words = json.loads((vo_path.parent / "words.json").read_text())
        W = [(w["start"] + vo_at, w["end"] + vo_at) for w in words] if words else heard_words(v)
        W = [(max(0.0, a), min(n / SR, b)) for a, b in W if a < n / SR - 0.03 and b > 0.03]
        if not words:
            notes.append("no words.json beside the voice: speech was found by its level")
    raw = fx
    fx = make_room(fx, v, W, clear, D.hero)
    m = int(0.10 * SR)
    fx[-m:] *= np.linspace(1, 0, m)[:, None]
    out = v + fx
    out, top = limit(out, -1.2)
    out_wav = pathlib.Path(out_wav)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out_wav, out, SR, subtype="PCM_24")
    sf.write(out_wav.with_name(out_wav.stem + "-fx.wav"), fx, SR, subtype="PCM_24")

    # ---- what came out
    cut = lambda x, a, b: x[max(0, int(a * SR)):int(b * SR)]  # noqa: E731
    marg = [(lev(cut(v, a, b)) - lev(cut(fx, a, b)), a) for a, b in W if lev(cut(v, a, b)) > -60]
    speak = lambda q: any(a - 0.02 <= q <= b + 0.02 for a, b in W)  # noqa: E731
    top10, down = [], []
    for i, p in D.peak.items():
        q = D.at[i]
        gain = lev(cut(fx, q - 0.01, q + 0.02)) - lev(cut(before, q - 0.01, q + 0.02))
        e = events[i]
        down.append((e, gain))
        top10.append((20 * math.log10(p) + min(0.0, gain), q, e))
    top10.sort(key=lambda k: -k[0])
    held = [{"t": e["t"], "kind": e["kind"], **({"drum": e["drum"]} if "drum" in e else {}), "by_db": round(g, 1)} for e, g in down if e["kind"] in HERO | {"sub", "assemble", "slotcoin"} and g < -6]
    gone = np.concatenate([np.arange(int(a * SR), int(b * SR)) for a, b in W]) if W else np.zeros(0, int)
    quiet = np.setdiff1d(np.arange(n), gone)
    rep = {
        "wav": str(out_wav), "duration": round(n / SR, 3), "frames": round(n / SR * fps, 2), "events": len(evs), "reel_ticks": teeth, "coins": len(C), "coins_drawn": drawn,
        "lufs": round(lufs(out), 1), "true_peak_db": round(true_peak(out), 1), "fx_peak_db": round(20 * math.log10(np.abs(fx).max() + 1e-9), 1),
        "fx_limiter_max_db": round(squeezed, 1), "mix_limiter_max_db": round(top, 1),
        "voice_over_fx_db": {"least": round(min(marg)[0], 1), "at": round(min(marg)[1], 2), "median": round(float(np.median([q for q, _ in marg])), 1), "words": len(marg), "under_7": [round(a, 2) for q, a in marg if q < 7]} if marg else None,
        "voice_over_fx_by_band_db": dict(zip(("under_180", "180_900", "900_4300", "over_4300"), (round(lev(a[gone]) - lev(b[gone]), 1) for a, b in zip(bands(v), bands(fx))))) if marg else None,
        "fx_rms_db": {"in_words": round(lev(fx[gone]), 1), "in_pauses": round(lev(fx[quiet]), 1)} if marg else {"all": round(lev(fx), 1)},
        "ducked_in_words_db": round(lev(raw[gone]) - lev(fx[gone]), 1) if marg else 0,
        "loudest": [{"t": e["t"], "kind": e["kind"], **({"drum": e["drum"]} if "drum" in e else {}), "peak_db": round(p, 1), "peak_at": round(q, 3), "over": "voice" if speak(q) else "pause"} for p, q, e in top10[:10]],
        "held_back_by_voice": held,                               # a blow that should be felt belongs in a pause
        "hush_db": [round(lev(cut(fx, a + 0.08, b - 0.01)), 1) for a, b in hush], "notes": notes}
    return rep


def from_file(path, out_wav):
    J = json.loads(pathlib.Path(path).read_text())
    if "duration" not in J or "events" not in J:
        raise SystemExit(f"{path}: needs duration and events")
    vo = J.get("vo")
    if vo and not pathlib.Path(vo).is_absolute():                 # from the project folder, or next to the events
        vo = next((p for p in (ROOT / vo, pathlib.Path(path).resolve().parent / vo) if p.exists()), ROOT / vo)
    return render(J["events"], J["duration"], vo, float(J.get("vo_at", 0)), out_wav, J.get("fps", 30), J.get("room"), J.get("hush"), J.get("words"), J.get("clear_db", CLEAR))


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Sound of a slot machine film from its events")
    ap.add_argument("events")
    ap.add_argument("out")
    a = ap.parse_args()
    r = from_file(a.events, a.out)
    pathlib.Path(a.out).with_name(pathlib.Path(a.out).stem + "-report.json").write_text(json.dumps(r, indent=1))
    print(json.dumps(r, indent=1))
