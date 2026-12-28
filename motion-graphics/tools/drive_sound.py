"""The sound of a drive film: rain, engines, tyres, wind, signs, paper, the bending city and the navigation voice on top.
Everything is synthesised here. No samples, no music, no network. The same spec always gives the same sound.

  python tools/drive_sound.py <spec.json> <vo.wav> <out.wav> [--words words.json]     (words.json next to vo.wav is found by itself)
  python tools/drive_sound.py --list
  python tools/drive_sound.py --demo [name ...]           each sound alone + spectrogram in out/drive/sound_demo/ and a report

Levels: `db` is the loudness (K weighted, dBFS) of the loudest moment of the sound, before ducking. The voice is set to -20 LUFS, so an event at -24 is
a little softer than the voice, a bed at -38 is a quiet place. `t` of an event is its anchor (see --list): the hit, the closest pass or the start.
Extra fields: every event and bed takes `seed` (another take of the same sound), pass_by takes `speed` (m/s), wipers take `period` (s)."""
import os
for _k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS"):
    os.environ.setdefault(_k, "2")
import argparse  # noqa: E402
import json  # noqa: E402
import math  # noqa: E402
import pathlib  # noqa: E402
import sys  # noqa: E402
import time  # noqa: E402
import zlib  # noqa: E402

import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
from scipy import fft as sfft, ndimage, signal  # noqa: E402

SR = 48000
ROOT = pathlib.Path(__file__).resolve().parent.parent
TAU = 2 * math.pi
VOICE_LUFS = -20.0
BEDS, EVENTS = {}, {}


# ---------------------------------------------------------------- small tools

def db(x):
    return 10 ** (np.asarray(x) / 20)


def to_db(x):
    return 20 * np.log10(np.maximum(x, 1e-9))


def rng_for(*key):
    return np.random.default_rng(zlib.crc32("|".join(map(str, key)).encode()))


def secs_t(secs):
    return np.arange(int(secs * SR)) / SR


def filt(x, f, kind="low", order=2):
    return signal.sosfilt(signal.butter(order, f, kind, fs=SR, output="sos"), x, axis=0)


def peq(x, f, gain, q=1.0, kind="peak"):
    """one band of an equaliser (peak, or high/low shelf)"""
    A, w = 10 ** (gain / 40), TAU * f / SR
    a, c = math.sin(w) / (2 * q), math.cos(w)
    if kind == "peak":
        b, d = [1 + a * A, -2 * c, 1 - a * A], [1 + a / A, -2 * c, 1 - a / A]
    else:
        s, r = (1 if kind == "high" else -1), 2 * math.sqrt(A) * a
        b = [A * ((A + 1) + s * (A - 1) * c + r), -2 * s * A * ((A - 1) + s * (A + 1) * c), A * ((A + 1) + s * (A - 1) * c - r)]
        d = [(A + 1) - s * (A - 1) * c + r, 2 * s * ((A - 1) - s * (A + 1) * c), (A + 1) - s * (A - 1) * c - r]
    return signal.lfilter(np.array(b) / d[0], np.array(d) / d[0], x, axis=0)


def kweight(x):
    x = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x, axis=0)
    return signal.lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], x, axis=0)


def levels(x, win=0.4, hop=0.1, k=True):
    """loudness of each window in dB, both channels added as power"""
    x = np.asarray(x, float)
    x = x[:, None] if x.ndim == 1 else x
    x = np.concatenate([x, np.zeros((int(win * SR), x.shape[1]))])
    p = (kweight(x) if k else x) ** 2
    c = np.concatenate([[0], np.cumsum(p.mean(1))])
    w, h = int(win * SR), int(hop * SR)
    i = np.arange(0, len(c) - w, h)
    return 10 * np.log10(np.maximum((c[i + w] - c[i]) / w, 1e-12))


def lufs(x):
    """gated loudness (BS.1770), a mono file counts as both speakers"""
    l = levels(x) + 3.01 - 0.69
    l = l[l > -70]
    if not len(l):
        return -99.0
    p = lambda v: 10 * np.log10(np.mean(10 ** (v / 10)))  # noqa: E731
    return float(p(l[l > p(l) - 10]))


def white(rng, n):
    return rng.standard_normal(n)


def shaped(rng, n, pts):
    """noise with a drawn spectrum: pts = [(hz, dB), ...], RMS 1"""
    m = sfft.next_fast_len(max(n, 4096), real=True)
    f = np.maximum(sfft.rfftfreq(m, 1 / SR), 1)
    c = db(np.interp(np.log(f), np.log([p[0] for p in pts]), [p[1] for p in pts]))
    x = sfft.irfft(sfft.rfft(rng.standard_normal(m)) * c, m)[:n]
    return x / (x.std() + 1e-12)


def wide(rng, n, pts, width=0.55):
    """stereo noise: a common middle and a side part without lows, so mono keeps everything"""
    m, s = shaped(rng, n, pts), filt(shaped(rng, n, pts), 160, "high")
    return np.stack([m + width * s, m - width * s], 1) / math.sqrt(1 + width ** 2)


def drift(rng, n, rate, lo=-1.0, hi=1.0):
    """a slow natural wander between lo and hi, `rate` new directions per second, never periodic"""
    k = max(4, int(n / SR * rate) + 5)
    y = rng.uniform(-1, 1, k)
    p = np.cumsum(rng.uniform(0.6, 1.4, k))
    p = (p - p[1]) / max(p[-2] - p[1], 1e-6) * n
    from scipy.interpolate import PchipInterpolator
    c = np.linspace(0, n, max(64, int(n / 480)))
    return np.interp(np.arange(n), c, PchipInterpolator(p, y)(c)) * (hi - lo) / 2 + (hi + lo) / 2


def tv_eq(x, gain, size=2048):
    """a filter that changes over time: gain(f, t) -> linear gain [bins, frames]"""
    hop, one = size // 4, x.ndim == 1
    x = x[:, None] if one else x
    f, t, Z = signal.stft(x.T.astype(np.float32), SR, "hann", size, size - hop)
    _, y = signal.istft(Z * gain(f[:, None], t[None, :]).astype(np.float32), SR, "hann", size, size - hop)
    y = y.T[:len(x)]
    if len(y) < len(x):
        y = np.pad(y, ((0, len(x) - len(y)), (0, 0)))
    return y[:, 0] if one else y


def alive(x, rng, depth=2.0):
    """breaks the flat hiss of noise: every region of the spectrum moves a little on its own"""
    def g(f, t):
        rows = np.stack([np.interp(t[0], np.arange(0, t[0, -1] + 1, 0.09), rng.standard_normal(len(np.arange(0, t[0, -1] + 1, 0.09)))) for _ in range(14)])
        pos = np.clip(np.log2(np.maximum(f[:, 0], 40) / 40) * 1.5, 0, 12.99)
        i = pos.astype(int)
        w = (pos - i)[:, None]
        return db(depth * (rows[i] * (1 - w) + rows[i + 1] * w))
    return tv_eq(x, g)


def pan(x, p):
    """mono -> stereo, equal power; p may be an array"""
    a = (np.clip(p, -1, 1) + 1) * math.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1) * math.sqrt(2) / 1.0


def ring(modes, n, rng=None, loose=0.0):
    """a struck body: modes = [(hz, decay s, gain), ...]"""
    t, x = np.arange(n) / SR, np.zeros(n)
    for f, tau, a in modes:
        m = min(n, int(tau * 9 * SR))
        r = 1 + (rng.uniform(-loose, loose) if rng else 0)
        x[:m] += a * np.sin(TAU * f * r * t[:m] + (rng.uniform(0, 0.8) if rng else 0)) * np.exp(-t[:m] / tau)
    return x


def edge(x, a=0.001, b=0.02):
    """no clicks at the borders"""
    x = np.array(x, float)
    i, j = max(1, int(a * SR)), max(1, min(len(x) // 2, int(b * SR)))
    s = (slice(None),) + (None,) * (x.ndim - 1)
    x[:i] *= np.linspace(0, 1, i)[s]
    x[-j:] *= (0.5 + 0.5 * np.cos(np.linspace(0, math.pi, j)))[s]
    return x


def put(out, x, at, gain=1.0):
    i = int(round(at * SR))
    j = max(0, -i)
    m = min(len(x) - j, len(out) - i - j)
    if m > 0:
        out[i + j:i + j + m] += gain * x[j:j + m]


_IR = {}


def space(x, kind="street", wet=-14.0):
    """a place around a sound: car, room, street, hill, vast"""
    secs, lo, hi, walls, gap = {"car": (0.12, 200, 5000, (0.0031, 0.0052, 0.0079), 0.003), "room": (0.22, 220, 6500, (0.0047, 0.0083, 0.0127, 0.019), 0.006),
                                "street": (1.3, 170, 4200, (0.019, 0.031, 0.047, 0.083), 0.03), "hill": (1.5, 200, 3200, (0.09, 0.17), 0.06),
                                "vast": (3.6, 60, 2600, (0.043, 0.071, 0.13), 0.04)}[kind]
    if kind not in _IR:
        r, n = rng_for("ir", kind), int(secs * 1.1 * SR)
        t = np.arange(n) / SR
        e = np.exp(-6.9 * t / secs) * np.clip((t - gap * 0.5) / gap, 0, 1)
        mid, side = white(r, n), white(r, n)
        h = np.stack([mid + 0.6 * side, mid - 0.6 * side], 1) * e[:, None]
        h = filt(filt(h, hi, "low", 1), lo, "high")
        h = h * 0.6 + 0.4 * filt(h, hi * 0.35, "low", 1) * np.clip(t / secs * 3, 0, 1)[:, None]
        h /= np.sqrt((h ** 2).sum(0).mean())
        for k, d in enumerate(walls):
            for c in (0, 1):
                h[int((d * (1.0 + 0.09 * c * (-1) ** k)) * SR), c] += 0.42 * 0.8 ** k
        _IR[kind] = h
    h = _IR[kind]
    x = pan(x, 0) if x.ndim == 1 else x
    y = np.stack([signal.fftconvolve(x[:, c], h[:, c]) for c in (0, 1)], 1) * db(wet)
    y[:len(x)] += x
    return y


def limit(x, ceiling, secs=0.03):
    """look-ahead gain, no distortion: peaks come down, the rest stays"""
    p = np.abs(x).max(1) if x.ndim > 1 else np.abs(x)
    top = float(db(ceiling))
    if p.max() <= top:
        return x, 0.0
    w = int(secs * SR) | 1
    g = ndimage.minimum_filter1d(np.minimum(1, top / np.maximum(p, 1e-9)), w)
    h = np.hanning(w + 2)[1:-1]
    g = np.minimum(1, signal.fftconvolve(np.pad(g, w // 2, mode="edge"), h / h.sum(), "valid"))
    return x * (g[:, None] if x.ndim > 1 else g), float(-to_db(g.min()))


def curve(keys, t, default=0.0):
    if not keys:
        return np.full(len(t), float(default))
    if isinstance(keys, (int, float)):
        return np.full(len(t), float(keys))
    k = sorted(keys, key=lambda a: a[0])
    return np.interp(t, [a[0] for a in k], [a[1] for a in k])


def scatter(n, grains, rate, rng, sigma=0.7, spread=0.9, amount=None):
    """thousands of small sounds at free times. amount: array 0..1 that thins them out"""
    out = np.zeros((n, 2))
    for i in rng.integers(0, n, rng.poisson(rate * n / SR)):
        if amount is not None and rng.random() > amount[i]:
            continue
        g = grains[rng.integers(len(grains))]
        m = min(len(g), n - i)
        a, p = min(3.0, math.exp(sigma * rng.standard_normal() - sigma ** 2 / 2)), (rng.uniform(-spread, spread) + 1) * math.pi / 4
        out[i:i + m, 0] += a * math.cos(p) * g[:m]
        out[i:i + m, 1] += a * math.sin(p) * g[:m]
    return out


def bed(name, note):
    return lambda fn: BEDS.setdefault(name, (fn, note)) and fn


def event(name, anchor, secs, note):
    """fn(rng, secs, e) -> (stereo sound, seconds from its start to the anchor)"""
    return lambda fn: EVENTS.setdefault(name, (fn, anchor, secs, note)) and fn


# ---------------------------------------------------------------- beds: fn(t, v, rng, b) -> stereo

def bubble(rng, f=None):
    """a drop in water: a tick, then the ringing air bubble that rises in pitch"""
    f, tau = f or rng.uniform(1300, 5200), rng.uniform(0.002, 0.010)
    n = int(tau * 7 * SR)
    t = np.arange(n) / SR
    return np.sin(TAU * f * (t + 0.5 * rng.uniform(2, 14) * t ** 2)) * np.exp(-t / tau) * np.minimum(1, t / 0.0006)


def tap(rng, lo, hi, tau):
    n = int(0.012 * SR)
    t = np.arange(n) / SR
    return filt(white(rng, n), [lo, hi], "band") * np.exp(-t / tau)


@bed("rain_city", "rain on asphalt and puddles, outside")
def rain_city(t, v, rng, b):
    n = len(t)
    force = drift(rng, n, 0.35, 0.72, 1.0) * drift(rng, n, 1.7, 0.93, 1.05)
    wash = wide(rng, n, [(60, -34), (200, -20), (500, -9), (1200, -3), (3000, 0), (6500, -2), (11000, -8), (18000, -22)], 0.6)
    out = 0.55 * alive(wash, rng, 1.2) * force[:, None]
    fine = [tap(rng, rng.uniform(1500, 3500), rng.uniform(6000, 12000), rng.uniform(0.0008, 0.0025)) for _ in range(40)]
    out += 0.65 * scatter(n, fine, 420, rng, 0.9, 0.95, force)
    drops = [bubble(rng) for _ in range(60)] + [bubble(rng, rng.uniform(600, 1300)) for _ in range(14)]
    out += 0.50 * scatter(n, drops, 26, rng, 0.9, 0.9)
    gutter = tv_eq(shaped(rng, n, [(150, -30), (350, -4), (700, 0), (1600, -10), (5000, -30)]), lambda f, a: db(4 * np.interp(a, t - t[0], drift(rng, n, 5)[:n])))
    return out + 0.08 * pan(gutter, -0.55)


@bed("rain_roof", "rain on the roof and the windscreen, from inside")
def rain_roof(t, v, rng, b):
    n = len(t)
    force = drift(rng, n, 0.5, 0.6, 1.0) * drift(rng, n, 2.2, 0.9, 1.06)
    wash = wide(rng, n, [(50, -26), (130, -9), (260, 0), (600, -3), (1300, -9), (3000, -17), (8000, -30), (16000, -46)], 0.45)
    out = 0.42 * alive(wash, rng, 1.6) * force[:, None]

    def tin():
        m, k = int(0.09 * SR), rng.uniform(0.75, 1.35)
        x = ring([(f * k, tau * rng.uniform(0.7, 1.3), a * rng.uniform(0.3, 1)) for f, tau, a in
                  ((190, 0.016, 1), (315, 0.012, 0.8), (520, 0.009, 0.7), (870, 0.006, 0.5), (1450, 0.004, 0.35), (2300, 0.002, 0.2))], m, rng, 0.05)
        x[:576] += 0.5 * tap(rng, 700, 4500, 0.0012)
        return x

    def glass():
        x = np.zeros(int(0.03 * SR))
        x[:576] = 0.8 * tap(rng, 1400, 7000, 0.0011)
        return x + ring([(rng.uniform(1500, 2300), 0.003, 0.45), (rng.uniform(3000, 4300), 0.0018, 0.25)], len(x), rng)
    out += 0.42 * scatter(n, [tin() for _ in range(70)], 170, rng, 0.8, 0.7, force)
    out += 0.36 * scatter(n, [glass() for _ in range(40)], 60, rng, 0.8, 0.45, force)
    out += 0.95 * scatter(n, [tin() for _ in range(20)], 2.2, rng, 0.35, 0.8)              # heavy drops from a tree or a bridge
    return out


def gearbox(v, dt):
    """speed -> revolutions per minute and throttle 0..1, with gears, a slipping clutch and pauses of the foot"""
    ratios = [514, 286, 177, 120, 91]                       # rpm for each m/s
    a = np.gradient(ndimage.gaussian_filter1d(v, 0.18 / dt), dt)
    gear = 0
    while gear < 4 and v[0] * ratios[gear] > 2300:
        gear += 1
    rpm, thr, hold = np.zeros(len(v)), np.zeros(len(v)), 0.0
    r, q = max(800.0, v[0] * ratios[gear]), 0.3
    shifts = []
    for i in range(len(v)):
        want = v[i] * ratios[gear]
        if hold <= 0:
            if want > 2850 - 250 * (a[i] < 0.6) and gear < 4 and a[i] > -0.3:
                gear, hold = gear + 1, 0.42
            elif want < 1180 and gear > 0:
                gear, hold = gear - 1, 0.34
            if hold > 0:
                shifts.append(i)
        load = np.clip(0.30 + 0.42 * a[i] + (v[i] / 34) ** 2, 0.04, 1) if v[i] > 0.4 or a[i] > 0.15 else 0.08
        if hold > 0:
            load, hold = 0.05, hold - dt
        want = max(v[i] * ratios[gear], 800 + (650 * load if gear == 0 else 0))
        r += (want - r) * dt / (0.10 if hold <= 0 else 0.17)
        q += (load - q) * dt / 0.11
        rpm[i], thr[i] = r, q
    return rpm, thr, shifts


@bed("engine_van", "a tired, loaded diesel van; follows `speed` with gears")
def engine_van(t, v, rng, b):
    n, dt = len(t), 0.005
    c = np.arange(0, n / SR + dt, dt)
    rpm, thr, shifts = gearbox(np.interp(c, t - t[0], v), dt)
    at = np.arange(n) / SR
    thr = np.interp(at, c, thr)
    rpm = np.interp(at, c, ndimage.gaussian_filter1d(rpm, 4)) * (1 + 0.006 * drift(rng, n, 6) + 0.010 * drift(rng, n, 0.8))
    ph = np.cumsum(rpm / 120 / SR)                                                        # one unit = two turns = four ignitions
    s = np.arange(4096) / 4096
    fire = np.zeros(4096)
    for k, (gain, late) in enumerate(((1.0, 0), (0.80, 0.006), (1.06, -0.004), (0.66, 0.010))):       # tired: no cylinder is like the other
        d = (s - k / 4 - late) % 1.0
        fire += gain * (np.exp(-d / 0.030) * np.minimum(1, d / 0.004) - 0.42 * np.exp(-((d - 0.105) / 0.040) ** 2))
    fire -= fire.mean()
    uneven = 1 + 0.10 * drift(rng, n, 24)
    pulse = np.interp(ph % 1.0, s, fire, period=1.0) * uneven
    x = np.tanh(pulse * (0.7 + 1.5 * thr)) / (0.7 + 0.5 * thr)
    x = filt(peq(x, 420, 15, 0.6, "high"), 2600, "low", 1)                                 # what the thin sheet metal gives away
    body = 0.55 * filt(x, [38, 150], "band", 1)                                            # pipe, floor, dashboard
    for f, q, a in ((92, 2.5, 0.6), (168, 3.0, 0.8), (285, 3.0, 1.0), (460, 3.0, 1.0), (820, 2.5, 0.85), (1500, 2.0, 0.6)):
        w = f / q / 2
        body += a * filt(x, [f - w, f + w], "band", 1) * ((0.35 + 0.9 * thr) if f > 250 else 1)
    gate = np.interp(ph * 4 % 1.0, [0, 0.03, 0.12, 0.35, 1], [0.2, 1, 0.5, 0.08, 0.2])
    clatter = filt(white(rng, n), [1100, 3600], "band", 1) * gate * (0.05 + 0.05 * thr) * uneven
    clatter += 0.5 * filt(clatter, [1850, 2250], "band")
    breath = filt(white(rng, n), [120, 900], "band", 1) * (0.03 + 0.16 * thr) * (0.6 + 0.4 * gate) * (rpm / 2500)
    whine = 0.022 * np.sin(TAU * np.cumsum(rpm / 60 * 13.7 / SR) + 0.6 * drift(rng, n, 9)) * np.clip(v / 6, 0, 1) * (0.3 + thr)
    whine += 0.006 * np.sin(TAU * np.cumsum(rpm / 60 * 48 / SR)) * thr
    y = body * (0.62 + 0.42 * thr) * (rpm / 1800) ** 0.3 + clatter + breath + whine
    out = pan(y, 0) + 0.25 * np.stack([1, -1])[None, :] * filt(np.roll(y, 311), 200, "high")[:, None]
    loose = [ring([(f * rng.uniform(0.9, 1.1), rng.uniform(0.006, 0.02), rng.uniform(0.2, 1)) for f in (310, 540, 905, 1480, 2350)], 5000, rng) * 0.10 for _ in range(12)]
    out += scatter(n, loose, 7, rng, 0.7, 0.8, np.clip(v / 14, 0, 1) * drift(rng, n, 1.5, 0, 1))        # shelves and crates in the back
    for i in shifts:
        put(out, pan(ring([(74, 0.05, 0.7), (131, 0.035, 0.5), (420, 0.012, 0.16), (1130, 0.006, 0.08)], 12000, rng, 0.05), 0.05), i * dt + 0.10, 0.55)
    return filt(out, 30, "high")


@bed("engine_small", "small electric vans, a soft hum that follows `speed`")
def engine_small(t, v, rng, b):
    n = len(t)
    a = np.clip(np.gradient(ndimage.uniform_filter1d(v, SR // 4), 1 / SR) / 2.5, -0.5, 1)
    out = np.zeros((n, 2))
    for k, p in enumerate((0, -0.35, 0.4)):
        f = (58 + 13.2 * v) * (1, 0.957, 1.071)[k] * (1 + 0.012 * drift(rng, n, 0.7))
        ph = TAU * np.cumsum(f) / SR
        x = np.zeros(n)
        for h, g in ((1, 1.0), (2, 0.55), (3, 0.20), (4, 0.10), (6, 0.09), (9.02, 0.030)):
            x += g * np.sin(h * ph + rng.uniform(0, 6)) * (1 + 0.25 * drift(rng, n, 1.5)) * (0.6 + 0.5 * np.maximum(a, 0) if h > 3 else 1) / (1 + (f * h / 1500) ** 2)
        out += pan(x, p) * (0.9 if k == 0 else 0.30)
    air = wide(rng, n, [(60, -14), (180, 0), (500, -8), (1500, -22), (6000, -44)], 0.5)
    on = np.clip(v / 1.5, 0, 1)
    return (out * (0.35 + 0.65 * np.clip(v / 12, 0, 1.4) + 0.2 * np.maximum(a, 0))[:, None] + 0.28 * air * np.clip(v / 12, 0, 1.6)[:, None]) * (0.12 + 0.88 * on)[:, None]


def tyres(t, v, rng, wet):
    n = len(t)
    rel = np.clip(v / 14, 0, 3)
    road = alive(wide(rng, n, [(30, -16), (70, -4), (160, -3), (420, -7), (800, 0), (1100, -1), (2000, -11), (5000, -27), (14000, -48)], 0.45), rng, 1.3)
    grain = drift(rng, n, 14, 0.88, 1.08) * drift(rng, n, 1.1, 0.8, 1.1)
    out = road * (rel ** 1.6 * grain)[:, None]
    out = tv_eq(out, lambda f, a: 1 / np.sqrt(1 + (f / np.interp(a, t[::480] - t[0], 500 + 2600 * rel[::480])) ** 2))
    tread = np.sin(TAU * np.cumsum(v * 31) / SR + 1.5 * drift(rng, n, 20)) * rel ** 1.6                   # the blocks of the tread, 31 per metre
    out += 0.10 * pan(tread * (1 + 0.5 * drift(rng, n, 8)), 0)
    seams, i = np.zeros((n, 2)), 0.0
    s = np.cumsum(v) / SR
    while i < s[-1]:                                                                     # joints and patches in the road, front axle then back axle
        i += rng.uniform(14, 75)
        k = int(np.searchsorted(s, i))
        if k < n and v[k] > 2:
            for gap, g in ((0, 1), (3.3 / v[k], 0.75)):
                put(seams, pan(ring([(62, 0.035, 1), (118, 0.022, 0.6), (240, 0.012, 0.3)], 9000, rng, 0.1), rng.uniform(-0.3, 0.3)), k / SR + gap, g * rng.uniform(0.3, 1) * min(1.2, rel[k]))
    out += (0.55 if wet else 0.8) * seams
    if wet:
        spray = alive(wide(rng, n, [(300, -28), (900, -10), (2200, -1), (4500, 0), (8000, -3), (13000, -12), (19000, -26)], 0.65), rng, 2.0)
        swish = drift(rng, n, 7, 0.65, 1.1) * drift(rng, n, 0.8, 0.7, 1.15)
        out = 0.7 * out + 0.85 * spray * (rel ** 1.9 * swish)[:, None]
        slosh = [filt(white(rng, 14000), [rng.uniform(500, 900), rng.uniform(2500, 5000)], "band") * np.hanning(14000) ** 1.5 for _ in range(8)]
        out += 1.1 * scatter(n, slosh, 0.9, rng, 0.5, 0.8, np.clip(rel, 0, 1))              # puddles
    return out


@bed("tyres_wet", "tyres on a wet road; follows `speed`")
def tyres_wet(t, v, rng, b):
    return tyres(t, v, rng, True)


@bed("tyres_dry", "tyres on dry asphalt; follows `speed`")
def tyres_dry(t, v, rng, b):
    return tyres(t, v, rng, False)


@bed("wind", "open wind with gusts; `speed` adds driving wind")
def wind(t, v, rng, b):
    n = len(t)
    c = np.arange(0, n / SR + 0.1, 0.01)
    gust = lambda r: np.interp(c, np.arange(n) / SR, 0.55 * drift(rng, n, r, 0, 1) + 0.45 * drift(rng, n, r * 3.3, 0, 1))  # noqa: E731
    drive = np.interp(c, t - t[0], np.clip(v / 28, 0, 1.2)) if b.get("speed") else 0 * c
    sides = []
    g0 = gust(0.45)
    for ch in range(2):
        g = np.clip(0.65 * g0 + 0.35 * gust(0.6) + 0.5 * drive, 0, 1.4)
        x = shaped(rng, n, [(25, -12), (60, -2), (120, 0), (300, -5), (900, -13), (3000, -24), (10000, -38)])

        def eq(f, a, g=g):
            q = np.interp(a, c, g)
            fc, peak = 240 + 900 * q ** 1.5, 330 + 420 * q
            return (0.16 + q ** 1.5) * (1 / np.sqrt(1 + (f / fc) ** 3) + 0.35 * q * np.exp(-(np.log2(np.maximum(f, 1) / peak) / 0.28) ** 2))
        sides.append(tv_eq(x, eq))
    a, z = sides
    low = filt(a + z, 140, "low", 1)
    return filt(np.stack([0.75 * a + 0.35 * z, 0.35 * a + 0.75 * z], 1), 110, "high", 1) + 0.45 * low[:, None]


@bed("night_city", "very far traffic, the hum of a sleeping city")
def night_city(t, v, rng, b):
    n = len(t)
    far = wide(rng, n, [(30, -16), (60, -3), (110, 0), (230, -3), (450, -9), (900, -17), (2000, -30), (7000, -56)], 0.7)
    out = alive(far, rng, 1.6) * drift(rng, n, 0.3, 0.75, 1.05)[:, None]
    for _ in range(max(1, int(n / SR / 5))):                                             # a car somewhere, blocks away
        m = int(rng.uniform(4, 8) * SR)
        x = shaped(rng, m, [(50, -8), (140, 0), (400, -3), (900, -8), (2200, -24), (8000, -50)]) * np.hanning(m) ** 2
        p = rng.uniform(-0.8, 0.8)
        put(out, pan(x, np.linspace(p, -p, m)), rng.uniform(-2, n / SR), rng.uniform(0.35, 0.8))
    hum = sum(a * np.sin(TAU * f * np.arange(n) / SR + rng.uniform(0, 6)) for f, a in ((100, 0.10), (99.6, 0.07), (200, 0.04), (149, 0.05)))
    return out + pan(hum * drift(rng, n, 0.4, 0.5, 1), 0.2)


def note(f0, f1, secs, rng, bend=0.0, trill=0.0, rate=30):
    """one syllable of a bird"""
    t = secs_t(secs)
    u = t / secs
    f = f0 * (f1 / f0) ** u * 2 ** (bend * np.sin(math.pi * u)) * (1 + trill * np.sin(TAU * rate * t))
    ph = TAU * np.cumsum(f) / SR
    e = np.sin(math.pi * u ** 0.7) ** 0.8 * (1 + 0.12 * np.sin(TAU * rng.uniform(35, 60) * t))
    return (np.sin(ph) + 0.05 * np.sin(2 * ph) + 0.012 * np.sin(3 * ph)) * e


def bird(kind, rng):
    """one short song"""
    parts, at = [], 0.0
    if kind == "tit":                                                                    # two notes in turn
        hi, lo, g = rng.uniform(4600, 5400), rng.uniform(3500, 4000), rng.uniform(0.09, 0.12)
        for i in range(rng.integers(3, 6)):
            for f, d in ((hi, 0.075), (lo, 0.11)):
                parts.append((at, note(f, f * rng.uniform(0.95, 0.99), d, rng), rng.uniform(0.8, 1)))
                at += d + g * rng.uniform(0.35, 0.5)
            at += g * 0.5
    elif kind == "blackbird":                                                            # slow flute lines, a thin scribble at the end
        f = rng.uniform(1900, 2400)
        for i in range(rng.integers(3, 6)):
            d = rng.uniform(0.11, 0.26)
            g = f * rng.choice([0.84, 0.94, 1.0, 1.12, 1.26])
            parts.append((at, note(g, g * rng.uniform(0.86, 1.16), d, rng, rng.uniform(-0.12, 0.12)), rng.uniform(0.7, 1)))
            at += d + rng.uniform(0.01, 0.07)
        for i in range(rng.integers(3, 7)):
            g = rng.uniform(4200, 6400)
            parts.append((at, note(g, g * rng.uniform(0.7, 1.3), 0.045, rng), 0.22))
            at += rng.uniform(0.05, 0.08)
    elif kind == "robin":                                                                # a silver cascade
        f = rng.uniform(5600, 6800)
        for i in range(rng.integers(7, 13)):
            d = rng.uniform(0.035, 0.09)
            g = f * (1 - 0.035 * i) * rng.uniform(0.86, 1.1)
            parts.append((at, note(g, g * rng.uniform(0.75, 1.2), d, rng, rng.uniform(-0.15, 0.2)), rng.uniform(0.4, 1)))
            at += d + rng.uniform(0.005, 0.05)
    else:                                                                                # a sparrow, a few plain chirps
        for i in range(rng.integers(1, 4)):
            f = rng.uniform(3000, 3900)
            parts.append((at, note(f, f * 0.9, rng.uniform(0.06, 0.09), rng, rng.uniform(0.35, 0.6), 0.02, 70), rng.uniform(0.6, 1)))
            at += rng.uniform(0.22, 0.45)
    x = np.zeros(int((at + 0.3) * SR))
    for a, s, g in parts:
        put(x, s, a, g)
    return x


@bed("dawn_birds", "a few birds at first light, with room between them")
def dawn_birds(t, v, rng, b):
    n = len(t)
    out = np.zeros((n, 2))
    who = [("blackbird", -0.5, 1.0, 7.5), ("tit", 0.65, 0.55, 8.0), ("robin", 0.2, 0.40, 7.0), ("sparrow", -0.8, 0.40, 6.0), ("blackbird", 0.85, 0.22, 9.0), ("robin", -0.25, 0.16, 6.5)]
    for k, (kind, p, near, every) in enumerate(who):
        at = 0.25 + k * 1.5 + rng.uniform(0, 0.9)
        while at < n / SR:
            x = bird(kind, rng) * rng.uniform(0.6, 1)
            x = filt(x, 4200 + 9000 * near, "low", 1)
            put(out, pan(x, p + rng.uniform(-0.06, 0.06)), at, near)
            at += every * rng.uniform(0.55, 1.5)
    wet = space(out, "hill", -9)[:n]
    air = wide(rng, n, [(80, -20), (250, -8), (700, -4), (2000, -5), (5000, -10), (12000, -26)], 0.8) * drift(rng, n, 0.6, 0.5, 1)[:, None]
    return wet + 0.008 * air


@bed("red_hum", "a big sign that is not well: transformer, buzz, small failures")
def red_hum(t, v, rng, b):
    n = len(t)
    a = np.arange(n) / SR
    fail = np.ones(n)
    for i in rng.integers(0, n, rng.poisson(0.55 * n / SR) + 1):                        # it sputters
        for j in range(rng.integers(1, 5)):
            k = i + int(j * rng.uniform(0.04, 0.09) * SR)
            fail[k:k + int(rng.uniform(0.012, 0.045) * SR)] = rng.uniform(0.1, 0.5)
    fail = ndimage.uniform_filter1d(fail, 140)
    hum = sum(g * np.sin(TAU * 50 * h * a + p) * (1 + 0.15 * drift(rng, n, 0.9)) for h, g, p in ((1, 0.55, 0), (2, 1.0, 0.4), (3, 0.22, 1), (4, 0.42, 2.1), (6, 0.24, 0.3), (8, 0.13, 1.7), (10, 0.08, 0.2)))
    beat = 0.5 * np.sin(TAU * 105.9 * a) + 0.22 * np.sin(TAU * 211.3 * a) + 0.30 * np.sin(TAU * 52.7 * a)          # a second transformer, not in tune
    saw = np.interp(a * 100 % 1, [0, 0.04, 0.12, 0.5, 0.54, 0.62, 1], [0, 1, 0, 0, -0.8, 0, 0])
    buzz = filt(filt(saw, 380, "high"), 3400, "low", 1) * drift(rng, n, 3, 0.5, 1.1) * fail
    fizz = filt(white(rng, n), [2600, 8000], "band", 1) * (np.abs(np.sin(TAU * 50 * a)) ** 6) * fail * drift(rng, n, 2, 0.3, 1)
    mono = 0.75 * hum * (0.8 + 0.2 * fail) + 0.7 * beat * drift(rng, n, 0.5, 0.5, 1)
    out = pan(mono, 0) + pan(1.7 * buzz, -0.3) + pan(0.3 * fizz, 0.3)
    return space(out, "street", -16)[:n]


@bed("wipers", "wiper blades; `period` = seconds for there and back (1.35)")
def wipers(t, v, rng, b):
    n, period = len(t), float(b.get("period", 1.35))
    out = np.zeros((n, 2))
    at, way = -t[0] % period - period, 1
    half = period / 2
    while at < n / SR:
        d = half * 0.90 * rng.uniform(0.98, 1.02)
        a = secs_t(d)
        u = a / d
        speed = np.sin(math.pi * u) ** 0.7
        x = white(rng, len(a))
        centre = 1500 if way > 0 else 1150
        x = tv_eq(x, lambda f, q: np.exp(-(np.log2(np.maximum(f, 1) / (centre * (0.55 + 0.6 * np.interp(q, a, speed)))) / 0.85) ** 2), 1024)
        judder = 1 + 0.35 * np.sin(TAU * np.cumsum(38 + 26 * speed) / SR) * drift(rng, len(a), 9, 0, 1)
        rub = x / (x.std() + 1e-9) * speed * judder
        squeak = 0.05 * np.sin(TAU * np.cumsum(720 + 210 * speed + 14 * drift(rng, len(a), 30)) / SR) * np.clip((u - 0.62) * 5, 0, 1) * speed * rng.uniform(0, 1)
        motor = 0.10 * np.sin(TAU * np.cumsum(96 + 22 * speed) / SR) * speed + 0.05 * np.sin(TAU * np.cumsum(3 * (96 + 22 * speed)) / SR) * speed
        put(out, pan(edge(0.34 * rub + squeak + motor, 0.01, 0.03), way * np.linspace(-0.45, 0.45, len(a))), at)
        knock = ring([(88, 0.030, 1), (164, 0.022, 0.7), (390, 0.010, 0.35), (820, 0.005, 0.15)], 9600, rng, 0.04)
        put(out, pan(edge(knock), 0.35 * way), at + half * 0.93, 0.50 if way > 0 else 0.72)
        at, way = at + half, -way
    return space(out, "car", -8)[:n]


# ---------------------------------------------------------------- events: fn(rng, secs, e) -> (sound, anchor)

def hump(u, peak=0.5, a=2.0, z=2.0):
    """0 at both ends, 1 at `peak`"""
    return np.where(u < peak, (np.sin(np.clip(u / peak, 0, 1) * math.pi / 2)) ** a, (np.cos(np.clip((u - peak) / (1 - peak), 0, 1) * math.pi / 2)) ** z)


def band_air(rng, t, centre, octaves, width=0.4, size=1024):
    """a band of air that moves: centre(t) in Hz as an array"""
    x = wide(rng, len(t), [(30, 0), (200, 0), (1000, -5), (4000, -12), (16000, -24)], width)
    return tv_eq(x, lambda f, q: np.exp(-(np.log2(np.maximum(f, 1) / np.interp(q, t, centre)) / octaves) ** 2), size) * 2


@event("whoosh", "peak", 0.9, "air of a fast camera move")
def whoosh(rng, secs, e):
    t = secs_t(secs)
    u, at = t / secs, 0.56
    h = hump(u, at, 2.6, 2.2)
    x = band_air(rng, t, 260 + 1300 * h ** 1.5, 0.95) + 0.8 * band_air(rng, t, 110 + 160 * h, 0.8, 0.1) + 0.22 * band_air(rng, t, 2000 + 3200 * h, 0.7, 0.7)
    x = alive(x, rng, 1.5) * h[:, None]
    p = np.linspace(-0.5, 0.5, len(t)) * (1 if rng.random() < 0.5 else -1)
    return space(edge(x * np.stack([1 - np.maximum(p, 0), 1 + np.minimum(p, 0)], 1)), "street", -20), at * secs


@event("pass_by", "closest", 2.6, "a vehicle passes the camera on a wet road; pan>0 left to right, pan<0 right to left")
def pass_by(rng, secs, e):
    lead = 0.25
    t = secs_t(secs + lead)
    n, mid = len(t), 0.46 * secs
    v = float(e.get("speed", 17))
    way = -1 if e.get("pan", 0.8) < 0 else 1
    r = np.hypot(3.2, v * (t - mid))
    near = 3.2 / r
    heard = t + 0.42 - 1.7 * r / 343                                                     # the way through the air makes the Doppler shift by itself (a little more than real)
    ph = 58 * t * 1.0
    s = np.arange(4096) / 4096
    fire = sum(g * np.exp(-((s - k / 4) % 1) / 0.035) for k, g in enumerate((1, 0.8, 1.05, 0.7)))
    engine = np.interp(ph / 4 * 1.6 % 1, s, fire - fire.mean(), period=1.0)
    engine = 0.8 * filt(engine, [50, 420], "band", 1) + 0.5 * filt(engine, [500, 1500], "band", 1)
    road = shaped(rng, n, [(40, -12), (120, -4), (400, -5), (900, 0), (1500, -4), (4000, -18), (12000, -36)])
    spray = shaped(rng, n, [(400, -26), (1200, -8), (3000, 0), (7000, -2), (12000, -10), (18000, -24)])
    y = [np.interp(heard, t, a) for a in (engine, road, spray)]
    trail = np.maximum(near ** 1.3, 0.75 * np.where(t > mid, np.exp(-(t - mid) / 0.42), 0) * np.clip((t - mid) / 0.05 + 0.6, 0, 1))      # water keeps falling behind it
    x = 2.6 * y[0] * near ** 0.9 + 0.75 * y[1] * near ** 1.25 + 0.65 * y[2] * trail
    x = tv_eq(x, lambda f, q: 1 / np.sqrt(1 + (f / (900 + 14000 * np.interp(q, t, near) ** 1.0)) ** 2), 1024)
    push = filt(white(rng, n), [28, 110], "band") * np.exp(-((t - mid - 0.03) / 0.11) ** 2) * 2.2
    out = pan(x + push, way * 0.9 * (2 / math.pi) * np.arctan(v * (t - mid) / 4.5)) * np.minimum(1, np.minimum(t / (0.3 * mid), (t[-1] - t) / (0.35 * secs)))[:, None] ** 1.5
    return space(edge(out), "street", -21), mid + 0.01


@event("lamp_pass", "closest", 0.42, "the soft breath of a lamp post that goes by")
def lamp_pass(rng, secs, e):
    t = secs_t(secs)
    h = hump(t / secs, 0.5, 2.4, 2.0)
    x = band_air(rng, t, 240 + 420 * h, 0.9, 0.2) + 0.5 * band_air(rng, t, 95 + 0 * h, 0.6, 0.0) + 0.10 * band_air(rng, t, 2400 + 0 * h, 0.8, 0.3)
    return edge(x * h[:, None] * np.array([1.0, 1.0])), 0.5 * secs


@event("brake_skid", "start", 1.5, "locked wheels on wet asphalt, then the body rocks")
def brake_skid(rng, secs, e):
    t = secs_t(secs + 0.5)
    n = len(t)
    u = np.clip(t / secs, 0, 1)
    v = 1 - u ** 1.5
    on = np.clip(t / 0.05, 0, 1) * np.where(t < secs, 1, 0)
    on = ndimage.uniform_filter1d(on, 1200)
    grip = 0.6 + 0.4 * signal.sawtooth(TAU * np.cumsum(17 + 5 * drift(rng, n, 6)) / SR, 0.75) * np.clip(1.2 - u, 0, 1)
    grip = ndimage.uniform_filter1d(grip, 400)
    hiss = alive(wide(rng, n, [(300, -22), (900, -7), (2000, 0), (4500, -2), (9000, -9), (16000, -24)], 0.6), rng, 2.5)
    hiss = tv_eq(hiss, lambda f, q: 1 / np.sqrt(1 + (f / (700 + 9000 * np.interp(q, t, v) ** 1.6)) ** 4))
    rub = shaped(rng, n, [(60, -10), (160, 0), (420, -3), (900, -7), (2500, -22)])
    cry = np.zeros(n)
    for f, a in ((742, 1), (1015, 0.7), (1490, 0.30), (2230, 0.12)):                     # rubber sings, thin because the road is wet
        fm = f * (0.90 + 0.14 * v) * (1 + 0.012 * drift(rng, n, 45) + 0.02 * drift(rng, n, 7))
        cry += a * np.sin(TAU * np.cumsum(fm) / SR) * drift(rng, n, 13, 0.2, 1)
    m = 0.40 * rub * (0.3 + 0.7 * v) + 0.62 * cry * np.clip((v - 0.12) * 1.3, 0, 1) * np.clip(t / 0.12, 0, 1)
    x = (pan(m * grip, 0) + 0.85 * hiss * (v ** 1.2 * (0.6 + 0.4 * grip))[:, None]) * on[:, None]
    put(x, pan(ring([(41, 0.11, 1.0), (77, 0.06, 0.7), (190, 0.03, 0.3)], int(0.5 * SR), rng), 0), secs - 0.10, 1.2)
    return space(edge(x, 0.004, 0.1), "street", -17), 0.0


@event("brake_soft", "start", 1.1, "an easy stop: pads, a small sigh, the springs")
def brake_soft(rng, secs, e):
    t = secs_t(secs + 0.35)
    n, u = len(t), np.clip(t / secs, 0, 1)
    v = (1 - u) ** 0.8
    x = shaped(rng, n, [(80, -9), (200, 0), (600, -4), (1500, -9), (4000, -20), (12000, -40)]) * np.clip(t / 0.12, 0, 1) * v * (1 + 0.18 * np.sin(TAU * np.cumsum(9 + 26 * v) / SR))
    x += 0.22 * np.sin(TAU * np.cumsum(1180 + 160 * v + 9 * drift(rng, n, 30)) / SR) * np.exp(-((t - 0.78 * secs) / (0.13 * secs)) ** 2)
    creak = ring([(68, 0.07, 1), (133, 0.05, 0.5), (305, 0.02, 0.25)], int(0.35 * SR), rng)
    x = pan(x, 0)
    put(x, pan(edge(creak), 0), secs * 0.93, 0.9)
    return space(edge(x, 0.004, 0.08), "street", -22), 0.0


@event("thud", "hit", 0.6, "something heavy and dull lands")
def thud(rng, secs, e):
    t = secs_t(secs)
    x = np.sin(TAU * np.cumsum(56 + 46 * np.exp(-t / 0.022)) / SR) * np.exp(-t / 0.105) + ring([(121, 0.05, 0.5), (207, 0.034, 0.45), (342, 0.026, 0.36), (610, 0.014, 0.22)], len(t), rng, 0.05)
    x += 0.55 * filt(white(rng, len(t)), 1300, "low") * np.exp(-t / 0.011) + 0.05 * filt(white(rng, len(t)), [500, 3000], "band") * np.exp(-t / 0.07)
    return space(edge(x, 0.001, 0.05), "street", -20), 0.001


@event("sub_hit", "hit", 1.3, "a deep blow for a verdict, still there on a phone")
def sub_hit(rng, secs, e):
    t = secs_t(secs)
    ph = TAU * np.cumsum(41 + 44 * np.exp(-t / 0.05)) / SR
    x = np.tanh(1.5 * np.sin(ph) * np.exp(-t / (0.26 * secs))) + 0.30 * np.sin(2 * ph) * np.exp(-t / 0.18) + 0.20 * np.sin(3 * ph) * np.exp(-t / 0.12) + 0.12 * np.sin(5 * ph) * np.exp(-t / 0.07)
    x += 0.45 * filt(white(rng, len(t)), 700, "low") * np.exp(-t / 0.018)
    x += ring([(287, 0.055, 0.34), (431, 0.040, 0.26), (668, 0.022, 0.15)], len(t), rng, 0.03)                       # what small speakers can still play
    return space(edge(x, 0.0015, 0.2), "vast", -24), 0.002


@event("sign_on", "relay", 1.9, "relays fall, the neon strikes and stays, buzzing")
def sign_on(rng, secs, e):
    t = secs_t(secs)
    n = len(t)

    def relay(k):
        x = ring([(118 * k, 0.035, 0.8), (246 * k, 0.026, 0.7), (512 * k, 0.014, 0.6), (1340 * k, 0.007, 0.5), (2870 * k, 0.004, 0.35), (4600 * k, 0.002, 0.2)], 9600, rng, 0.03)
        put(x, 0.35 * ring([(1900 * k, 0.004, 1), (3500 * k, 0.002, 0.6)], 2400, rng), 0.012)
        return edge(x, 0.0003)
    out = np.zeros((n, 2))
    put(out, pan(relay(1.0), -0.35), 0, 1.2)
    put(out, pan(relay(1.13), 0.35), 0.085, 0.9)
    light, at = np.zeros(n), 0.13
    for d, gap, g in ((0.035, 0.07, 0.8), (0.022, 0.045, 0.6), (0.06, 0.09, 0.9)):       # tries, then burns
        light[int(at * SR):int((at + d) * SR)] = g
        put(out, pan(ring([(f * rng.uniform(0.98, 1.02), 0.010, 0.25) for f in (3150, 4720, 6400)], 4800, rng), rng.uniform(-0.6, 0.6)), at, 0.5)
        at += d + gap * rng.uniform(0.8, 1.2)
    k = t > at
    light[k] = 0.42 + 0.58 * np.exp(-(t[k] - at) / 0.16)
    light = ndimage.uniform_filter1d(light, 90) * np.clip((t[-1] - t) / (0.45 * secs), 0, 1)
    saw = np.interp(t * 100 % 1, [0, 0.03, 0.10, 0.5, 0.53, 0.60, 1], [0, 1, 0, 0, -0.85, 0, 0])
    buzz = filt(filt(saw, 240, "high", 1), 4200, "low", 1) * 1.1 + 0.30 * np.sin(TAU * 100 * t) + 0.16 * np.sin(TAU * 200 * t + 1)
    fizz = filt(white(rng, n), [3000, 9000], "band", 1) * np.abs(np.sin(TAU * 50 * t)) ** 5
    out += pan((buzz + 0.35 * fizz) * light, 0.0) * 0.85
    put(out, pan(ring([(52, 0.12, 1), (104, 0.08, 0.5)], int(0.6 * SR)), 0), at, 0.8)          # the load hits the transformer
    return space(edge(out, 0.0003, 0.05), "street", -15), 0.001


def sheet(rng, secs):
    """one envelope in the air: it flaps, each flap a small dry crackle"""
    t = secs_t(secs)
    n = len(t)
    rate = rng.uniform(11, 24) * (1 - 0.45 * t / secs)
    flap = np.abs(np.sin(math.pi * np.cumsum(rate) / SR + rng.uniform(0, 3))) ** 5
    x = filt(white(rng, n), [rng.uniform(700, 1500), rng.uniform(4500, 9000)], "band", 1)
    crackle = (rng.random(n) < 0.012) * rng.uniform(-1, 1, n) * 7
    x = x + filt(crackle, [1500, 9000], "band", 1)
    return x * (0.06 + flap) * hump(t / secs, 0.18, 1, 1.6)


@event("letters", "burst", 2.4, "a load of envelopes bursts into the air and flutters down")
def letters(rng, secs, e):
    n = int((secs + 0.2) * SR)
    out = np.zeros((n, 2))
    t = secs_t(0.5)
    puff = filt(white(rng, len(t)), [90, 700], "band", 1) * np.exp(-t / 0.07) * np.minimum(1, t / 0.012) * 1.6 + filt(white(rng, len(t)), [900, 6000], "band", 1) * np.exp(-t / 0.05) * np.minimum(1, t / 0.006) * 0.9
    put(out, pan(puff, 0), 0.03)
    for k in range(int(20 * secs)):
        at = 0.03 + rng.beta(1.1, 3.2) * secs * 0.75
        x = sheet(rng, min(rng.uniform(0.35, 1.0), secs + 0.15 - at))
        put(out, pan(x, rng.uniform(-0.95, 0.95)), at, 0.55 * rng.uniform(0.25, 1) * (1 - 0.5 * at / secs))
    for k in range(int(6 * secs)):                                                       # the first ones land
        at = rng.uniform(0.35, 0.95) * secs
        put(out, pan(edge(tap(rng, 300, 2200, 0.0035), 0.0008), rng.uniform(-0.8, 0.8)), at, rng.uniform(0.1, 0.3))
    return space(edge(out, 0.002, 0.2), "street", -19), 0.035


@event("paper_slide", "start", 0.5, "one envelope slides over a table")
def paper_slide(rng, secs, e):
    t = secs_t(secs + 0.12)
    n, u = len(t), np.clip(t / secs, 0, 1)
    h = hump(u, 0.35, 1.2, 1.4)
    x = band_air(rng, t, 1100 + 2600 * h, 1.1, 0.25) * (h * (1 + 0.5 * drift(rng, n, 60)))[:, None]
    x += 0.12 * pan(filt((rng.random(n) < 0.02) * rng.standard_normal(n) * 5, [1800, 9000], "band", 1) * h, 0)
    put(x, pan(ring([(240, 0.010, 0.5), (610, 0.006, 0.4), (1500, 0.003, 0.3)], 4000, rng, 0.05), 0), secs * 0.93, 0.35)
    return space(edge(x, 0.003), "room", -16), 0.0


def sheet_metal(rng, secs, size=1.0, damp=1.0):
    """a van door: many close modes, the high ones die first"""
    f = np.concatenate([[74, 113, 161], 200 * 1.155 ** np.arange(21)]) / size
    return ring([(q, damp * 0.16 * (150 / q) ** 0.55 * rng.uniform(0.6, 1.5) + 0.004, rng.uniform(0.35, 1) * (300 / max(q, 200)) ** 0.2) for q in f], int(secs * SR), rng, 0.05)


@event("doors_burst", "latch", 1.3, "two metal van doors are thrown open")
def doors_burst(rng, secs, e):
    out = np.zeros((int(secs * SR), 2))
    t = secs_t(0.3)
    latch = ring([(420, 0.012, 0.6), (980, 0.010, 0.7), (1730, 0.007, 0.6), (3100, 0.004, 0.45), (5200, 0.002, 0.3)], 9600, rng, 0.04)
    put(out, pan(edge(latch, 0.0003), 0), 0.0, 0.8)
    put(out, pan(edge(latch * 0.7, 0.0003), 0.1), 0.021, 0.7)
    air = band_air(rng, secs_t(0.34), np.linspace(180, 700, len(secs_t(0.34))), 0.9) * hump(secs_t(0.34) / 0.34, 0.45)[:, None]
    put(out, air, 0.01, 0.35)
    for at, p, size, g in ((0.135, -0.65, 1.0, 1.0), (0.205, 0.65, 0.93, 0.92)):          # each door hits its stop, comes back once
        boom = np.sin(TAU * np.cumsum(62 + 34 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.08)
        m = sheet_metal(rng, 0.9, size)
        m[:len(t)] += 2.2 * boom + 1.6 * filt(white(rng, len(t)), [250, 5000], "band", 1) * np.exp(-t / 0.007)
        put(out, pan(edge(np.tanh(m * 0.5), 0.0005, 0.1), p), at, g)
        put(out, pan(edge(sheet_metal(rng, 0.5, size * 0.97, 0.5), 0.001, 0.1), p * 0.9), at + rng.uniform(0.15, 0.2), 0.16 * g)
    for k in range(7):                                                                   # hinges, a chain
        put(out, pan(ring([(rng.uniform(1700, 4200), 0.012, 1), (rng.uniform(3000, 6000), 0.006, 0.6)], 4000, rng), rng.uniform(-0.7, 0.7)), 0.22 + rng.exponential(0.16), rng.uniform(0.05, 0.16))
    return space(edge(out, 0.0003, 0.1), "street", -13), 0.001


@event("curl", "start", 3.2, "the city bends: a huge groan that rises with air and steel under tension; `secs` is the rise, about 3 s of tail follow")
def curl(rng, secs, e):
    t = secs_t(secs + 1.0)
    n = len(t)
    u = np.clip(t / secs, 0, 1)
    up = u ** 1.35
    rel = np.where(t < secs, 1, np.exp(-(t - secs) / 0.22))
    env = (0.12 + 0.88 * up) * np.minimum(1, t / 0.18) * rel
    out = np.zeros((n, 2))
    # the mass: slow stick and slip of something as long as a street, heard through its own beams
    for k, (f0, p) in enumerate(((31, 0), (38.5, -0.45), (46.3, 0.45))):
        f = f0 * 2 ** (1.15 * up) * (1 + 0.045 * drift(rng, n, 5) + 0.03 * drift(rng, n, 17))
        ph = np.cumsum(f) / SR
        src = 1 - 2 * (ph % 1) + 0.35 * np.sin(TAU * ph)
        grip = drift(rng, n, 6.5, 0.35, 1.0) * drift(rng, n, 1.8, 0.7, 1.0)
        y = 0.55 * filt(src, 95, "low")
        for b0, g in ((118, 0.75), (187, 0.65), (311, 0.50), (497, 0.34), (783, 0.20), (1240, 0.10)):
            b1 = b0 * rng.uniform(0.94, 1.06)
            y += 4.0 * g * tv_eq(src, lambda f, q: np.exp(-(np.log2(np.maximum(f, 1) / (b1 * 2 ** (0.55 * np.interp(q, t, up)))) / 0.10) ** 2)) * (0.45 + 0.8 * drift(rng, n, 4, 0, 1))
        out += pan(y * grip * env, p) * (0.8 if k == 0 else 0.55)
    # steel: long cables sing and slide up, no scale, slowly beating
    for f0, g, p in ((233, 0.34, -0.6), (349, 0.32, 0.55), (561, 0.23, -0.25), (927, 0.13, 0.35), (1410, 0.07, 0.0)):
        f = f0 * 2 ** (0.95 * u ** 1.8) * (1 + 0.004 * drift(rng, n, 9))
        ph = TAU * np.cumsum(f) / SR
        s = np.sin(ph) + 0.8 * np.sin(ph * 1.0065 + 1) + 0.3 * np.sin(2.76 * ph)
        out += pan(s * g * env * u ** 0.8 * drift(rng, n, 5, 0.3, 1), p)
    # single cracks and creaks of the beams, more and more
    k = 0.10
    while k < secs * 0.98:
        q = k / secs
        m = ring([(f * rng.uniform(0.85, 1.2), tau, a) for f, tau, a in ((142, 0.10, 0.9), (263, 0.08, 0.8), (418, 0.055, 0.7), (733, 0.04, 0.45), (1290, 0.022, 0.28), (2140, 0.012, 0.16))], int(0.5 * SR), rng, 0.05)
        for j in range(rng.integers(1, 6)):
            put(out, pan(edge(m, 0.001, 0.05), rng.uniform(-0.8, 0.8)), k + j * rng.uniform(0.018, 0.045), rng.uniform(0.2, 0.6) * (0.35 + 0.65 * q) * 0.8 ** j)
        k += rng.uniform(0.6, 1.3) * (0.42 - 0.27 * q)
    # air pulled up between the houses, and the ground under it
    out += 1.15 * alive(band_air(rng, t, 170 + 1500 * up, 1.05, 0.6), rng, 1.5) * (env * up)[:, None]
    out += 0.30 * band_air(rng, t, 1800 + 3500 * up, 0.8, 0.7) * (env * up ** 1.5)[:, None]
    out += pan(0.6 * np.sin(TAU * np.cumsum(29 + 16 * up) / SR) * env + 0.8 * filt(white(rng, n), [25, 80], "band") * env, 0)
    return space(edge(out, 0.05, 0.1), "vast", -9), 0.0


@event("curl_land", "hit", 1.6, "the city lies flat again: soft, very heavy, dust and small stones after it")
def curl_land(rng, secs, e):
    lead = 0.30
    t = secs_t(secs + lead) - lead
    n = len(t)
    a = np.maximum(t, 0)
    on = (t >= 0) * np.minimum(1, a / 0.010)
    x = np.sin(TAU * np.cumsum(np.where(t >= 0, 35 + 34 * np.exp(-a / 0.07), 0)) / SR) * np.exp(-a / 0.30) * on
    x += (0.45 * np.sin(TAU * 88 * a) * np.exp(-a / 0.12) + 0.28 * np.sin(TAU * 139 * a) * np.exp(-a / 0.09) + 0.14 * np.sin(TAU * 231 * a) * np.exp(-a / 0.05)) * on
    x += 0.55 * filt(white(rng, n), 420, "low") * np.exp(-a / 0.075) * on
    out = pan(x, 0)
    out += 0.55 * band_air(rng, t + lead, np.where(t < 0, 300 + 500 * (t / lead + 1), 220 + 700 * np.exp(-a / 0.2)), 0.9, 0.7) * np.where(t < 0, 0.45 * (t / lead + 1) ** 3, np.exp(-a / 0.28))[:, None]
    grit = [tap(rng, rng.uniform(600, 1500), rng.uniform(2500, 6000), rng.uniform(0.001, 0.003)) for _ in range(20)]
    for _ in range(46):
        put(out, pan(grit[rng.integers(20)], rng.uniform(-0.9, 0.9)), lead + 0.05 + rng.exponential(0.30), 0.12 * math.exp(0.6 * rng.standard_normal()))
    return space(edge(out, 0.02, 0.2), "vast", -13), lead


NOTES = {n: 293.665 * 2 ** (s / 12) for n, s in {"D": 0, "E": 2, "F#": 4, "A": 7, "B": 9}.items()}               # everything with a pitch is in D


@event("search_tick", "start", 1.8, "tiny glass ticks, faster and faster: the search")
def search_tick(rng, secs, e):
    out = np.zeros((int((secs + 0.15) * SR), 2))
    scale = [NOTES[k] * o for o in (4, 8, 16) for k in ("D", "E", "F#", "A", "B")]
    at, i, side = 0.0, 1.0, 1
    while at < secs:
        q = at / secs
        f = scale[int(np.clip(round(i), 0, len(scale) - 2))]
        x = ring([(f, 0.013, 1.0), (f * 2.76, 0.005, 0.30), (f * 5.4 if f < 3500 else 18000, 0.002, 0.08)], 5000) + 0.0
        x[:576] += 0.10 * tap(rng, 3000, 9000, 0.0006)
        put(out, pan(edge(x, 0.0004), side * rng.uniform(0.15, 0.8)), at, rng.uniform(0.5, 1) * (0.75 + 0.25 * q))
        i, side = np.clip(i + rng.choice([-2, -1, 1, 1, 2, 3]), 5 * q, 5 + 8 * q), -side
        at += (0.125 * (1 - q) ** 1.2 + 0.030) * rng.uniform(0.85, 1.15)
    return space(edge(out, 0.0003), "room", -15), 0.0


def key(f, secs, warm=1.0):
    """a felt covered bar: sine, a soft octave, a short wooden start"""
    t = secs_t(secs)
    x = np.sin(TAU * f * t + 0.55 * np.exp(-t / 0.10) * np.sin(TAU * f * 2 * t)) * np.exp(-t / (0.34 * secs))
    x += 0.16 * np.sin(TAU * 2 * f * 1.001 * t) * np.exp(-t / (0.16 * secs)) + 0.07 * np.sin(TAU * 4.0 * f * t) * np.exp(-t / 0.045)
    x += 0.32 * warm * np.sin(TAU * f / 2 * t) * np.exp(-t / (0.30 * secs))
    return edge(x * np.minimum(1, t / 0.005), 0.002, 0.15)


@event("route_lock", "start", 1.3, "found: two warm notes, up to the home note (A, D)")
def route_lock(rng, secs, e):
    out = np.zeros((int((secs + 0.2) * SR), 2))
    put(out, pan(key(440, secs * 0.75), -0.12), 0, 0.72)
    put(out, pan(key(587.33, secs), 0.12), 0.15, 1.0)
    put(out, pan(key(293.66, secs, 0.6), 0), 0.15, 0.42)
    return space(edge(out), "room", -12), 0.0


@event("route_on", "start", 0.8, "a line of light shoots along the road")
def route_on(rng, secs, e):
    t = secs_t(secs + 0.3)
    n, u = len(t), np.clip(t / secs, 0, 1)
    env = np.minimum(1, t / 0.02) * np.where(t < secs, (1 - u) ** 0.9 * (0.55 + 1.2 * u), 0)
    x = 0.7 * band_air(rng, t, 420 * 2 ** (3.0 * u ** 0.7), 0.40, 0.4) * env[:, None]
    f = NOTES["D"] * 2 ** (2.0 * (1 - np.exp(-t / (0.20 * secs))))
    for h, g, p in ((1, 0.30, 0), (1.5, 0.17, -0.5), (2.005, 0.16, 0.5), (3, 0.06, 0)):
        x += pan(g * np.sin(TAU * np.cumsum(f * h) / SR) * env * np.exp(-t / (0.5 * secs)), p)
    put(x, pan(ring([(95, 0.045, 1.0), (190, 0.02, 0.3)], 12000), 0), 0.0, 0.18)
    return space(edge(x, 0.002, 0.1), "street", -17), 0.0


@event("nav_blip", "start", 0.22, "the navigation wants attention, politely")
def nav_blip(rng, secs, e):
    t = secs_t(secs)
    x = (np.sin(TAU * 880 * t) + 0.18 * np.sin(TAU * 1760 * t) * np.exp(-t / 0.03) + 0.25 * np.sin(TAU * 440 * t)) * np.exp(-t / (0.24 * secs)) * np.minimum(1, t / 0.004)
    return space(edge(x, 0.001, 0.04), "car", -14), 0.0


@event("warm_swell", "start", 3.0, "a warm chord opens like the first sun (D, A, F#, E)")
def warm_swell(rng, secs, e):
    t = secs_t(secs + 1.4)
    n = len(t)
    env = np.where(t < 0.62 * secs, np.sin(np.clip(t / (0.62 * secs), 0, 1) * math.pi / 2) ** 2, np.exp(-np.maximum(t - 0.62 * secs, 0) / (0.36 * secs)))
    out = np.zeros((n, 2))
    for f, g, late in ((73.416, 0.55, 0), (110, 0.45, 0), (146.83, 0.60, 0), (220, 0.5, 0.03), (293.66, 0.42, 0.06), (369.99, 0.36, 0.10), (440, 0.26, 0.13), (659.26, 0.16, 0.18), (880, 0.07, 0.22)):
        e1 = np.interp(t - late * secs, t, env, left=0)
        for d, p in ((-1, -0.6), (1, 0.6), (0.15, 0)):
            ph = TAU * np.cumsum(f * (1 + d * 0.0021) * (1 + 0.0012 * drift(rng, n, 0.9))) / SR + rng.uniform(0, 6)
            s = sum(np.sin(h * ph) / h ** 1.5 for h in range(1, 9) if h * f < 6000)
            out += pan(s * g * e1 * drift(rng, n, 1.2, 0.8, 1), p if f > 100 else 0) * 0.33
    out = tv_eq(out, lambda f, q: 1 / np.sqrt(1 + (f / (260 + 1900 * np.interp(q, t, env) ** 1.4)) ** 3))
    out += 0.055 * band_air(rng, t, 1600 + 2400 * env, 0.9, 0.7) * (env ** 1.6)[:, None]
    return space(edge(out, 0.03, 0.4), "vast", -13), 0.0


@event("gate_open", "latch", 1.7, "a latch lets go and a gate swings aside")
def gate_open(rng, secs, e):
    out = np.zeros((int((secs + 0.5) * SR), 2))
    latch = ring([(230, 0.03, 0.7), (520, 0.022, 0.7), (1120, 0.016, 0.5), (2050, 0.009, 0.3), (3700, 0.004, 0.18)], 14000, rng, 0.04)
    put(out, pan(edge(latch, 0.0005), -0.25), 0, 0.9)
    t = secs_t(secs)
    u = t / secs
    v = hump(u, 0.35, 1.3, 1.6)
    f = 78 + 60 * v
    slip = signal.sawtooth(TAU * np.cumsum(f * (1 + 0.05 * drift(rng, len(t), 12))) / SR)
    y = sum(g * filt(slip, [a * 0.95, a * 1.05], "band", 1) for a, g in ((310, 1.0), (545, 0.8), (930, 0.45), (1530, 0.2)))
    put(out, pan(1.8 * y * v * drift(rng, len(t), 7, 0.15, 1) ** 1.5, np.linspace(-0.4, 0.4, len(t))), 0.06)
    put(out, 0.22 * band_air(rng, t, 230 + 330 * v, 0.9) * v[:, None], 0.06)
    put(out, pan(edge(sheet_metal(rng, 0.6, 0.9, 0.7) + 2 * ring([(66, 0.07, 1)], int(0.6 * SR)), 0.002, 0.1), 0.4), secs * 0.92, 0.26)
    return space(edge(out, 0.0005, 0.1), "street", -17), 0.0


@event("arrive", "start", 2.6, "arrived: a soft warm chime chord in D")
def arrive(rng, secs, e):
    out = np.zeros((int((secs + 0.4) * SR), 2))
    for i, (f, g, p) in enumerate(((146.83, 0.50, 0), (293.66, 0.62, -0.2), (440, 0.50, 0.25), (587.33, 0.52, -0.35), (739.99, 0.40, 0.35), (1318.5, 0.13, 0.0))):
        x = key(f, secs * (1 - 0.05 * i), 0.4)
        t = np.arange(len(x)) / SR
        x += 0.10 * np.sin(TAU * f * 2.756 * t) * np.exp(-t / 0.16) * np.minimum(1, t / 0.004)
        put(out, pan(x, p), i * 0.055 * rng.uniform(0.92, 1.08), g)
    return space(edge(out, 0.002, 0.3), "hill", -13), 0.0


@event("sign_flip", "hit", 0.35, "a metal panel turns and snaps into place")
def sign_flip(rng, secs, e):
    lead = 0.11
    out = np.zeros((int((lead + secs) * SR), 2))
    t = secs_t(lead)
    put(out, band_air(rng, t, 500 + 1500 * t / lead, 0.9) * ((t / lead) ** 2 * np.clip((lead - t) / 0.01, 0, 1))[:, None], 0, 0.6)
    x = sheet_metal(rng, secs, 0.42, 0.42) + 1.2 * ring([(176, 0.02, 1)], int(secs * SR))
    x[:576] += 1.2 * tap(rng, 900, 6000, 0.0015)
    put(out, pan(edge(x, 0.0004, 0.05), 0), lead)
    put(out, pan(edge(x[:9600], 0.0004, 0.05), 0), lead + 0.047, 0.22)
    return space(edge(out), "street", -20), lead


@event("tick", "hit", 0.05, "one tiny dry tick")
def tick(rng, secs, e):
    n = int(max(secs, 0.03) * SR)
    x = ring([(1650, 0.005, 0.8), (2900, 0.003, 0.5), (4700, 0.0018, 0.25), (520, 0.007, 0.4)], n, rng, 0.03)
    x[:576] += 0.35 * tap(rng, 2000, 8000, 0.0006)
    return pan(edge(x, 0.0003, 0.005), 0), 0.0


# ---------------------------------------------------------------- building the mix

def balance(x, p):
    """move a finished stereo sound; a sound at the side keeps its loudness"""
    a = (float(np.clip(p, -1, 1)) + 1) * math.pi / 4
    l, r = math.cos(a) * math.sqrt(2), math.sin(a) * math.sqrt(2)
    if abs(p) < 1e-3:
        return x
    m = min(1.0, abs(p))                                   # the far side moves over instead of being lost
    y = x * np.array([min(l, 1.0), min(r, 1.0)])
    near = 0 if p < 0 else 1
    y[:, near] += 0.7 * m * (1 - min(l, r)) * x[:, 1 - near]
    return y


def make_event(e, index=0):
    """-> (sound at its level, seconds before e['t'] at which it starts)"""
    fn, _, secs, _ = EVENTS[e["name"]]
    x, lead = fn(rng_for(e["name"], index, e.get("seed", 0)), float(e.get("secs") or secs), e)
    if e.get("pitch"):
        k = 2 ** (e["pitch"] / 12)
        x, lead = signal.resample(x, int(len(x) / k)), lead / k
    x = filt(x, 24, "high")
    if e["name"] != "pass_by":
        x = balance(x, e.get("pan", 0))
    top = max(levels(x, 0.1, 0.02).max(), to_db(np.abs(x).max()) - 15)
    return x * db(e.get("db", -24) - top), lead


def make_bed(b, duration, index=0):
    """-> (sound at its level, start in s)"""
    keys = sorted(b.get("keys") or [[0, 1], [duration, 1]], key=lambda k: k[0])
    c = np.arange(0, duration + 0.05, 0.01)
    on = np.flatnonzero(curve(keys, c) > 1e-4)
    if not len(on):
        return np.zeros((1, 2)), 0.0
    a, z = max(0.0, c[on[0]] - 0.02), min(duration, c[on[-1]] + 0.02)
    t = a + np.arange(int((z - a) * SR)) / SR
    v = np.maximum(0, ndimage.uniform_filter1d(curve(b.get("speed"), t, 12.0), int(0.15 * SR)))
    x = BEDS[b["name"]][0](t, v, rng_for(b["name"], index, b.get("seed", 0)), b)
    l = levels(x)[:max(1, int((z - a) * 10) - 3)]
    x = x * db(b.get("db", -36) - np.percentile(l, 95))
    if b.get("cut"):
        q = curve(b["cut"], t[::480])
        x = tv_eq(x, lambda f, s: 1 / np.sqrt(1 + (f / np.exp(np.interp(s, t[::480] - a, np.log(np.maximum(q, 40))))) ** 4), 1024)
    if b.get("pan"):
        p = np.clip(curve(b["pan"], t), -1, 1)
        m = np.abs(p)
        near = np.stack([np.minimum(1, 1 - p), np.minimum(1, 1 + p)], 1)
        x = x * (0.15 + 0.85 * near) + 0.45 * (x[:, ::-1] * np.stack([np.maximum(-p, 0), np.maximum(p, 0)], 1)) * m[:, None]
    g = ndimage.uniform_filter1d(curve(keys, t), int(0.03 * SR), mode="nearest")
    return edge(x * g[:, None], 0.004, 0.008), a


def voice(vo_path):
    """the navigation voice: clean lows, a little closer, light compression, a tiny car around it -> stereo at VOICE_LUFS"""
    x, sr = sf.read(vo_path, dtype="float64", always_2d=True)
    x = x.mean(1)
    if sr != SR:
        g = math.gcd(sr, SR)
        x = signal.resample_poly(x, SR // g, sr // g)
    x = filt(x, 78, "high")
    x = peq(peq(peq(x, 270, -2.0, 0.9), 3200, 1.8, 0.8), 9500, 1.5, 0.7, "high")
    x *= db(-20 - lufs(x))
    c = to_db(np.sqrt(np.maximum(0, ndimage.uniform_filter1d(x ** 2, 480)[::48])))                       # 1 ms steps
    over = np.maximum(0, c + 22)
    red, r, a, z = np.zeros(len(c)), 0.0, 1 - math.exp(-1 / 7), 1 - math.exp(-1 / 130)
    for i, o in enumerate(over * (1 - 1 / 2.3)):
        r += (o - r) * (a if o > r else z)
        red[i] = r
    x *= db(-np.interp(np.arange(len(x)), np.arange(len(c)) * 48 - 100, red))
    y = space(x, "car", -21)
    y, _ = limit(y * db(VOICE_LUFS - lufs(y)), -7.0, 0.012)
    return y


def spoken(words, vo_at, vo, n_win, hop, win):
    """which windows hold speech: inside a word"""
    mid = np.arange(n_win) * hop + win / 2
    on = np.zeros(n_win, bool)
    if words:
        for w in words:
            a, z = w.get("start", w.get("t", 0)), w.get("end", w.get("start", w.get("t", 0)) + 0.3)
            on |= (mid >= a + vo_at) & (mid <= z + vo_at)
    else:
        l = levels(vo, win, hop, False)[:n_win]
        on[:len(l)] = l > l.max() - 25
    return on


def in_band(x):
    return signal.sosfiltfilt(signal.butter(4, [300, 4000], "band", fs=SR, output="sos"), x, axis=0)


def duck(x, red, hop):
    """red = dB to take away per window: all of it in 300-4000 Hz, a quarter of it in the rest, so rain and rumble stay around the voice"""
    centre = np.arange(len(red)) * hop + 0.05

    def g(f, t):
        lf = np.log2(np.maximum(f, 1))
        w = np.clip((lf - math.log2(170)) / (math.log2(290) - math.log2(170)), 0, 1) * np.clip((math.log2(6500) - lf) / (math.log2(6500) - math.log2(4150)), 0, 1)
        return db(-np.interp(t, centre, red) * (0.25 + 0.75 * w))
    return tv_eq(x, g)


def hold(red, hop, quick=False):
    """come down before the word, stay over short pauses, come back slowly. quick (events): give way only as long as needed"""
    a, z, s = (int(round(q / hop)) for q in ((0.05, 0.10, 0.10) if quick else (0.15, 0.40, 0.20)))
    s |= 1
    y = np.array([red[max(0, i - z):i + a + 1].max() for i in range(len(red))])
    h = np.hanning(s + 2)[1:-1]
    return np.maximum(np.convolve(np.pad(y, s // 2, mode="edge"), h / h.sum(), "valid"), 0)


def check_spec(spec):
    bad = ["event " + str(e.get("name")) for e in spec.get("events", []) if e.get("name") not in EVENTS] + ["bed " + str(b.get("name")) for b in spec.get("beds", []) if b.get("name") not in BEDS]
    if bad:
        raise SystemExit("drive_sound: unknown " + ", ".join(sorted(set(bad))) + "\nevents: " + " ".join(EVENTS) + "\nbeds: " + " ".join(BEDS))


def render(spec, vo_path, words, out_wav, quiet=False):
    """spec -> stereo 48 kHz float wav. words: list of {text, start, end} counted from the start of vo.wav (or None). Returns the report as a dict"""
    start = time.time()
    check_spec(spec)
    dur, at, clear = float(spec["duration"]), float(spec.get("vo_at", 0)), float(spec.get("clear_db", 8))
    n, notes = int(round(dur * SR)), []
    beds, evs = np.zeros((n, 2)), np.zeros((n, 2))
    seen = {}
    for b in spec.get("beds", []):
        k = seen[b["name"]] = seen.get(b["name"], 0) + 1
        x, a = make_bed(b, dur, k)
        put(beds, x, a)
    for e in spec.get("events", []):
        k = seen[e["name"]] = seen.get(e["name"], 0) + 1
        x, lead = make_event(e, k)
        x, cut = limit(x, -7.0)
        if cut > 3:
            notes.append(f"{e['name']} at {e['t']:.2f} s: {cut:.1f} dB peak limited, its db is too high")
        if e["t"] >= dur or e["t"] < 0:
            notes.append(f"{e['name']} at {e['t']:.2f} s lies outside the film")
        put(evs, x, e["t"] - lead)
    evs, g_ev = limit(evs, -6.0)
    beds, g_bed = limit(beds, -9.0)
    vo = np.zeros((n, 2))
    if vo_path:
        v = voice(vo_path)
        put(vo, v, at)
        lost = [w for w in words or [] if w.get("end", 0) + at > dur + 0.02]
        if lost:
            notes.append(f"the film ends before the voice: {len(lost)} words are cut")
    report = {"seconds": dur, "clear_db": clear}
    if vo_path:
        hop, win = 0.05, 0.1
        lv = lambda x: levels(in_band(x), win, hop, False)[:int(dur / hop)]  # noqa: E731
        V = lv(vo)
        talk = spoken(words, at, vo, len(V), hop, win)
        ok = talk & (V > np.median(V[talk]) - 12) if talk.any() else talk                # a closed mouth inside a word (t, p, k) has no level to compare
        report["before_db"] = round(float((V - lv(beds + evs))[ok].min()), 1) if ok.any() else None
        goal = clear + 1.5                                                               # each of the two groups alone; the turns below then look at both together
        r_bed, r_ev = (np.where(ok, np.maximum(least, lv(x) + goal - V), 0) for x, least in ((beds, 2.5), (evs, 0)))
        for turn in range(6):
            rest = [duck(beds, hold(r_bed, hop), hop), duck(evs, hold(r_ev, hop, True), hop)]
            L = [lv(x) for x in rest]
            need = np.where(ok, lv(rest[0] + rest[1]) + clear + 0.8 - V, 0)
            if not ok.any() or need.max() <= 0.3:
                break
            extra = np.maximum(need, 0) + np.where(need > 0, 0.7, 0)
            r_bed += np.where(L[0] > L[1] - 6, extra, 0)
            r_ev += np.where(L[1] > L[0] - 6, extra, 0)
        beds, evs = rest
        shown = hold(r_ev, hop, True)
        for e in spec.get("events", []):
            i = int(max(e["t"], 0) / hop)
            low = float(np.mean(shown[i:i + 7])) if i < len(shown) else 0
            if low > 14:
                notes.append(f"{e['name']} at {e['t']:.2f} s falls on a word: its middle is {low:.0f} dB down, put it into a pause or make it softer")
        c = (V - lv(beds + evs))[ok]
        if len(c):
            report.update(windows=int(ok.sum()), weak=int((talk & ~ok).sum()), min_db=round(float(c.min()), 1), p05_db=round(float(np.percentile(c, 5)), 1), median_db=round(float(np.median(c)), 1), below=int((c < clear).sum()), rounds=turn + 1,
                          duck_beds_db=round(float(np.median(hold(r_bed, hop)[ok])), 1), duck_events_max_db=round(float(r_ev.max()), 1))
    mixed, g_all = limit(vo + beds + evs, -1.5)
    fade = int(0.012 * SR)
    mixed[-fade:] *= np.linspace(1, 0, fade)[:, None]
    report.update(limiter_db=round(g_all, 1), events_limiter_db=round(g_ev, 1), beds_limiter_db=round(g_bed, 1), lufs=round(lufs(mixed), 1), peak_db=round(float(to_db(np.abs(mixed).max())), 1),
                  mono_loss_db=round(float(lufs(mixed) - lufs(np.repeat(mixed.mean(1)[:, None], 2, 1))), 1), notes=notes, took=round(time.time() - start, 1))
    pathlib.Path(out_wav).parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_wav), mixed.astype(np.float32), SR, subtype="FLOAT")
    if not quiet:
        print(f"{out_wav}: {dur:.2f} s, {report['lufs']} LUFS, peak {report['peak_db']} dBFS, made in {report['took']} s")
        if "min_db" in report:
            print(f"  voice over the rest, 300-4000 Hz, {report['windows']} windows of 100 ms ({report['weak']} weak ones inside words, 12 dB under the usual voice level, not counted): min {report['min_db']} dB (was {report['before_db']}), 5% {report['p05_db']}, median {report['median_db']}, "
                  f"below {clear:g} dB: {report['below']}; beds ducked {report['duck_beds_db']} dB, events up to {report['duck_events_max_db']} dB")
        print(f"  limiter: mix {report['limiter_db']} dB, events {report['events_limiter_db']}, beds {report['beds_limiter_db']}; mono loses {report['mono_loss_db']} dB")
        for s in notes:
            print("  note:", s)
    return report


# ---------------------------------------------------------------- looking at sounds

def picture(x, label="", w=620, h=300):
    """spectrogram 20 Hz - 20 kHz (log), 80 dB, with the waveform under it"""
    import cv2
    m = x.mean(1) if x.ndim > 1 else x
    m = np.pad(m, (0, max(0, 9600 - len(m))))
    hop = max(64, len(m) // (w * 2))
    f, _, Z = signal.stft(m, SR, "hann", 4096, 4096 - min(hop, 2048))
    S = to_db(np.abs(Z))
    rows = np.geomspace(20000, 20, h)
    S = np.stack([S[int(np.clip(r / f[1], 1, len(f) - 1))] for r in rows])
    S = cv2.resize(S.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)
    im = cv2.applyColorMap((np.clip((S - S.max() + 80) / 80, 0, 1) * 255).astype(np.uint8), cv2.COLORMAP_INFERNO)
    for q in (100, 300, 1000, 4000, 10000):
        y = int(h * math.log(20000 / q) / math.log(1000))
        im[y, ::6] = 150
        cv2.putText(im, str(q), (2, y - 2), 0, 0.33, (200, 200, 200), 1)
    cv2.putText(im, f"{label} {len(m) / SR:.2f} s", (50, 14), 0, 0.45, (255, 255, 255), 1)
    wave = np.zeros((50, w, 3), np.uint8)
    p = m / (np.abs(m).max() + 1e-9)
    for i, c in enumerate(np.array_split(p, w)):
        wave[int(25 - 24 * c.max()):int(25 - 24 * c.min()) + 1, i] = (170, 200, 120)
    return np.concatenate([im, wave, np.zeros((6, w, 3), np.uint8)])


def demo(names):
    out = ROOT / "out/drive/sound_demo"
    out.mkdir(parents=True, exist_ok=True)
    pics = []
    print(f"{'sound':14}{'s':>6}{'peak':>8}{'LUFS':>8}{'crest':>7}{'centroid':>10}{'low/mid/high %':>17}{'L-R corr':>10}{'mono':>7}{'made':>7}")
    for name in names or [*BEDS, *EVENTS]:
        a = time.time()
        if name in BEDS:
            b = {"name": name, "db": -26, "keys": [[0, 1], [12, 1]]}
            if name in ("engine_van", "engine_small", "tyres_wet", "tyres_dry"):
                b["speed"] = [[0, 0], [1, 0], [7, 15], [9, 15], [11.5, 2], [12, 0]]
            x, _ = make_bed(b, 12)
        else:
            x, _ = make_event({"name": name, "db": -20})
        a = time.time() - a
        sf.write(str(out / f"{name}.wav"), x.astype(np.float32), SR, subtype="FLOAT")
        m = x.mean(1)
        P = np.abs(np.fft.rfft(m)) ** 2
        f = np.fft.rfftfreq(len(m), 1 / SR)
        pk = to_db(np.abs(x).max())
        l = levels(x, 0.1, 0.02).max() if name in EVENTS else lufs(x)
        share = [100 * P[(f >= q) & (f < z)].sum() / P.sum() for q, z in ((0, 300), (300, 4000), (4000, 24001))]
        corr = np.corrcoef(x.T)[0, 1]
        mono = 10 * np.log10((m ** 2).mean() / (x ** 2).mean())
        print(f"{name:14}{len(x) / SR:6.2f}{pk:8.1f}{l:8.1f}{pk - to_db(x.std()):7.1f}{(P * f).sum() / P.sum():8.0f} Hz{share[0]:7.0f}{share[1]:5.0f}{share[2]:5.0f}{corr:10.2f}{mono:7.1f}{a:6.1f}s", flush=True)
        pics.append(picture(x, name))
    try:
        import cv2
        for k in range(0, len(pics), 9):
            row = pics[k:k + 9]
            row += [np.zeros_like(pics[0])] * (-len(row) % 3)
            cv2.imwrite(str(out / f"sheet_{k // 9}.png"), np.concatenate([np.concatenate(row[i:i + 3], 1) for i in range(0, len(row), 3)]))
    except ImportError:
        pass
    print("wavs and spectrogram sheets:", out)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("files", nargs="*")
    ap.add_argument("--words")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--demo", action="store_true")
    a = ap.parse_args()
    if a.list:
        print("beds")
        for k, (_, s) in BEDS.items():
            print(f"  {k:14}{s}")
        print("events" + " " * 11 + "t is the   secs")
        for k, (_, anchor, secs, s) in EVENTS.items():
            print(f"  {k:14} {anchor:9}{secs:5.2f}   {s}")
        return
    if a.demo:
        check_spec({"events": [{"name": k} for k in a.files if k not in BEDS]})
        return demo(a.files)
    if len(a.files) != 3:
        ap.error("need <spec.json> <vo.wav> <out.wav>")
    spec, vo, out = a.files
    w = pathlib.Path(a.words) if a.words else pathlib.Path(vo).with_name("words.json")
    r = render(json.loads(pathlib.Path(spec).read_text()), vo, json.loads(w.read_text()) if w.exists() else None, out)
    sys.exit(1 if r.get("below") else 0)


if __name__ == "__main__":
    main()
