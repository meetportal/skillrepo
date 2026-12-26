"""The sound of an x-ray film: a scanner, its belt, steel, paper and a room, all synthesised from out/xray/<id>/events.json.
No samples, no music. The developer step writes the events, so sound and picture cannot drift apart. `--kinds` lists the sounds."""
import os
for _k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS"):
    os.environ.setdefault(_k, "1")
import argparse  # noqa: E402
import json  # noqa: E402
import math  # noqa: E402
import pathlib  # noqa: E402
import subprocess  # noqa: E402
import sys  # noqa: E402
import tempfile  # noqa: E402

import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
from scipy import signal  # noqa: E402

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import mix  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000
TAU = 2 * math.pi
db = lambda x: 10 ** (np.asarray(x) / 20)  # noqa: E731


def T(secs):
    return np.arange(max(8, int(secs * SR))) / SR


def band(x, lo, hi, order=2):
    if lo and hi:
        s = signal.butter(order, [lo, min(hi, 23000)], "band", fs=SR, output="sos")
    else:
        s = signal.butter(order, lo or hi, "high" if lo else "low", fs=SR, output="sos")
    return signal.sosfilt(s, x)


def noise(rng, n, lo=None, hi=None):
    x = rng.standard_normal(n)
    x = band(x, lo, hi) if lo or hi else x
    return x / (x.std() + 1e-9)


def damped(f, tau, t, ph=0.0):
    return np.sin(TAU * f * t + ph) * np.exp(-t / tau)


def swell(t, up, down):
    """soft start and end of a long sound"""
    d = t[-1]
    return np.sin(np.clip(t / up, 0, 1) * math.pi / 2) ** 2 * np.sin(np.clip((d - t) / down, 0, 1) * math.pi / 2) ** 2


def add(x, y, at, g=1.0):
    i = int(at * SR)
    if 0 <= i < len(x):
        y = y[: len(x) - i]
        x[i:i + len(y)] += g * y


def bar(rng, f, t, ring=1.0):
    """a free steel piece: the uneven partials of a struck bar, with a contact tick"""
    x = sum(a * damped(f * r * rng.uniform(0.99, 1.01), tau * ring, t, rng.uniform(0, TAU))
            for r, a, tau in ((1, 0.8, 0.11), (2.76, 0.6, 0.07), (5.4, 0.35, 0.035), (8.9, 0.16, 0.018)))
    return x + 0.5 * noise(rng, len(t), 1800, 9000) * np.exp(-t / 0.0014)


def sweep(x, f0, f1, q=1.2, curve=1.0):
    """noise through a band that wanders from f0 to f1"""
    out, st = np.zeros(len(x)), None
    for i in range(0, len(x), 480):
        f = f0 * (f1 / f0) ** ((i / len(x)) ** curve)
        s = signal.butter(1, [f / 2 ** (0.5 / q), min(22000, f * 2 ** (0.5 / q))], "band", fs=SR, output="sos")
        st = np.zeros((len(s), 2)) if st is None else st
        out[i:i + 480], st = signal.sosfilt(s, x[i:i + 480], zi=st)
    return out


# --- one function per kind: (rng, secs) -> mono or stereo, about -1..1 --------------------------------------------------------------
def belt(rng, d):
    t = T(d)
    ramp = np.clip(t / 0.25, 0, 1) * np.clip((d - t) / 0.2, 0, 1)
    ph = TAU * np.cumsum(62 * (0.6 + 0.4 * ramp) * (1 + 0.006 * np.sin(TAU * 1.3 * t))) / SR
    x = 0.28 * np.sin(ph) + 0.3 * np.sin(2 * ph + 1) + 0.22 * np.sin(4 * ph) + 0.14 * np.sin(7 * ph) + 0.05 * np.sin(11 * ph)
    x += 0.22 * noise(rng, len(t), 180, 900) * (1 + 0.4 * np.sin(ph / 6))
    x += 0.05 * noise(rng, len(t), 1500, 4500)
    s, k = T(0.09), 0
    while (a := 0.08 + k * 0.137 + rng.uniform(-0.008, 0.008)) < d - 0.1:            # joints of the belt over the rollers
        add(x, (0.6 * damped(190, 0.016, s) + 0.35 * damped(520, 0.008, s)) * rng.uniform(0.3, 0.8), a)
        k += 1
    return x * swell(t, 0.12, 0.12)


def belt_stop(rng, d):
    t = T(0.55)
    f = 940 - 240 * np.clip(t / 0.16, 0, 1) + 14 * np.sin(TAU * 37 * t)
    x = 0.16 * np.sin(TAU * np.cumsum(f) / SR) * np.exp(-(((t - 0.07) / 0.055) ** 2)) * (1 + 0.4 * noise(rng, len(t), None, 200))
    for a, g in ((0.0, 0.5), (0.13, 1.0), (0.21, 0.35)):
        s = T(0.3)
        add(x, damped(78, 0.07, s) + 0.5 * damped(205, 0.03, s) + 0.25 * noise(rng, len(s), 300, 2400) * np.exp(-s / 0.012), a, g)
    return x


def curtain(rng, d):
    d = max(d, 0.6)
    x = np.zeros(len(T(d + 0.3)))
    for a in np.sort(rng.uniform(0, d, int(8 + 10 * d))):
        s = T(0.16)
        e = np.minimum(1, s / 0.004) * np.exp(-s / rng.uniform(0.018, 0.04))
        add(x, (0.7 * noise(rng, len(s), 220, 1500) + 0.8 * damped(rng.uniform(85, 140), 0.035, s)) * e, a, rng.uniform(0.25, 0.8) * (0.5 + 0.5 * math.sin(math.pi * a / d)))
    n = len(x)
    return x + 0.12 * noise(rng, n, 400, 2600) * np.sin(math.pi * np.arange(n) / n) ** 2


def scan(rng, d):
    t = T(d)
    f = 176 * 2 ** (0.5 * t / d)
    ph = TAU * np.cumsum(f) / SR
    trem = 0.75 + 0.25 * np.sin(TAU * 21 * t)
    x = (0.5 * np.sin(ph) + 0.4 * np.sin(1.5 * ph) + 0.18 * np.sin(3.01 * ph)) * trem
    x += 0.16 * sweep(noise(rng, len(t)), 1400, 5200, 3) + 0.035 * np.sin(14 * ph)
    l = 0.5 - 0.35 * np.cos(math.pi * t / d)
    return np.stack([x * (1 - 0.6 * l), x * (0.4 + 0.6 * l)], 1) * swell(t, d * 0.25, d * 0.3)[:, None]


def reveal(rng, d):
    d = max(d, 0.5)
    t = T(d)
    p = t / d
    x = 0.3 * noise(rng, len(t), 90, 420) * p ** 1.5
    for f in (523, 785, 1180, 1573):
        x += 0.05 * np.sin(TAU * f * t * (1 + 0.0015 * rng.standard_normal()) + rng.uniform(0, 6)) * p ** 2
    for a in d * rng.beta(2.2, 1.4, int(60 * d)):                                    # grains of matter lighting up
        s = T(0.02)
        add(x, damped(rng.uniform(1600, 5200), 0.0022, s), a, rng.uniform(0.05, 0.28))
    return x * swell(t, d * 0.3, min(0.18, d * 0.25))


def tick(rng, d):
    t = T(0.22)
    return (0.8 * damped(1320, 0.035, t) + 0.25 * damped(2640, 0.018, t)) * np.minimum(1, t / 0.002)


def alarm(rng, d):
    d = max(d, 0.7)
    t = T(d)
    f = np.where((t % 0.44) < 0.22, 392, 311)
    ph = TAU * np.cumsum(f) / SR
    x = band(np.tanh(2.2 * np.sin(ph) + 0.8 * np.sin(2 * ph)), 160, 1900)
    return (x + 0.35 * np.sin(ph / 2)) * swell(t, 0.01, 0.12) * (0.85 + 0.15 * np.sin(TAU * 50 * t))


def thump(rng, d):
    t = T(0.6)
    x = np.sin(TAU * np.cumsum(46 + 36 * np.exp(-t / 0.035)) / SR) * np.exp(-t / 0.13) + 0.45 * damped(118, 0.055, t) + 0.35 * damped(243, 0.035, t)
    return (x + 0.35 * noise(rng, len(t), None, 900) * np.exp(-t / 0.018)) * np.minimum(1, t / 0.001)


def latch(rng, d):
    """`at` is the start of the strain, `secs` until the snap"""
    d = max(d, 0.25)
    x = np.zeros(len(T(d + 0.45)))
    a, step = 0.0, 0.075
    while a < d - 0.02:                                                              # stick and slip, faster and higher
        s = T(0.06)
        p = a / d
        add(x, damped(260 + 420 * p, 0.012, s) + 0.4 * noise(rng, len(s), 900, 3800) * np.exp(-s / 0.003), a, 0.12 + 0.25 * p)
        a += step * (1 - 0.65 * p) * rng.uniform(0.7, 1.3)
    s = T(0.4)
    f = 610 * (1 + 0.02 * np.sin(TAU * 27 * s) * np.exp(-s / 0.1))
    snap = 1.0 * noise(rng, len(s), 700, 9000) * np.exp(-s / 0.0025) + 0.7 * damped(165, 0.035, s) + 0.45 * np.sin(TAU * np.cumsum(f) / SR) * np.exp(-s / 0.07) + 0.3 * damped(1710, 0.04, s)
    add(x, snap, d)
    return x


def burst(rng, d):
    d = max(d, 0.6)
    x = np.zeros((len(T(d + 0.3)), 2))
    for a in np.minimum(d, rng.exponential(d * 0.35, int(55 * d + 15))):
        s = T(rng.uniform(0.04, 0.13))
        r = rng.uniform(28, 60)
        y = noise(rng, len(s), rng.uniform(700, 1500), rng.uniform(3500, 8000)) * np.abs(np.sin(math.pi * s / s[-1])) ** 1.5 * (0.55 + 0.45 * np.sin(TAU * r * s))
        p = rng.uniform(0.15, 0.85)
        g = rng.uniform(0.08, 0.3) * (1 - 0.5 * a / d)
        add(x[:, 0], y, a, g * (1 - p))
        add(x[:, 1], y, a, g * p)
    s = T(0.25)
    add(x[:, 0], 0.35 * noise(rng, len(s), 120, 900) * np.exp(-s / 0.05), 0)
    x[:, 1] += np.pad(x[:, 0][:len(s)] * 0.8, (0, len(x) - len(s)))
    return x


def steel(rng, d):
    d = max(d, 0.3)
    x = np.zeros(len(T(d + 0.35)))
    n = len(T(d))
    x[:n] += 0.10 * noise(rng, n, 900, 5200) * swell(T(d), 0.06, 0.15) * (0.6 + 0.4 * noise(rng, n, None, 14).clip(-1.5, 1.5) / 1.5)
    for a in np.sort(rng.uniform(0, d, int(3 + 6 * d))):
        add(x, bar(rng, rng.choice([430, 510, 640, 760, 905]), T(0.35), 0.7), a, rng.uniform(0.15, 0.5))
    return x


def align(rng, d):
    """`at` is the lock moment, `secs` the lead in: small steel pieces, ever denser, then one clunk"""
    d = max(d, 0.4)
    x = np.zeros(len(T(d + 0.9)))
    for a in d * (1 - rng.random(int(16 * d + 8)) ** 1.9):
        p = a / d
        add(x, bar(rng, rng.uniform(700, 1500) * (0.75 + 0.5 * p), T(0.2), 0.4), a, (0.05 + 0.22 * p) * rng.uniform(0.6, 1))
    n = len(T(d))
    x[:n] += 0.12 * sweep(noise(rng, n), 500, 3000, 1.5) * (T(d) / d) ** 2.5
    s = T(0.85)
    add(x, 1.0 * damped(74, 0.11, s) + 0.6 * damped(148, 0.07, s) + 0.45 * bar(rng, 330, s, 1.8) + 0.3 * bar(rng, 492, s, 1.4), d)
    return x


def slide(rng, d):
    d = max(d, 0.4)
    t = T(d)
    x = 0.4 * sweep(noise(rng, len(t)), 420, 900, 1.0) + 0.2 * noise(rng, len(t), 90, 260)
    for f in (212, 347, 521):                                                        # the sheet of the chute sings along
        x += 0.10 * np.sin(TAU * f * t + 2 * np.sin(TAU * 3 * t)) * (0.6 + 0.4 * noise(rng, len(t), None, 9).clip(-1.5, 1.5) / 1.5)
    return x * (0.35 + 0.65 * t / d) * swell(t, 0.08, 0.05)


def bin(rng, d):  # noqa: A001
    x = np.zeros(len(T(1.4)))
    for a, g in ((0, 1.0), (0.17, 0.35), (0.29, 0.16)):
        s = T(1.1)
        y = 0.9 * damped(64, 0.12, s) + 0.45 * damped(131, 0.10, s) + 0.4 * noise(rng, len(s), 200, 2800) * np.exp(-s / 0.014)
        for f, k, tau in ((187, 0.32, 0.30), (263, 0.26, 0.26), (402, 0.2, 0.2), (655, 0.12, 0.13), (1040, 0.07, 0.08)):
            y += k * damped(f * rng.uniform(0.99, 1.01), tau, s, rng.uniform(0, 6))
        add(x, y, a, g)
    return x


def lamp(rng, d):
    x = np.zeros(len(T(0.6)))
    for a, g in ((0, 1), (0.011, 0.5)):
        s = T(0.09)
        add(x, 0.6 * damped(2150, 0.004, s) + 0.6 * damped(870, 0.010, s) + 0.6 * damped(196, 0.022, s), a, g)
    s = T(0.5)
    add(x, 0.07 * band(signal.square(TAU * 100 * s, 0.2), 90, 1200) * np.exp(-s / 0.14), 0.02)
    return x


def clear(rng, d):
    x = np.zeros(len(T(1.7)))
    for a, f in ((0, 523.25), (0.17, 783.99)):
        s = T(1.4)
        add(x, (0.6 * damped(f, 0.38, s) + 0.18 * damped(2 * f, 0.20, s) + 0.07 * damped(3.01 * f, 0.09, s) + 0.15 * damped(f / 2, 0.3, s)) * np.minimum(1, s / 0.004), a)
    return x


def warm(rng, d):
    t = T(d)
    p = t / d
    x = sum(a * np.sin(TAU * f * t + ph) * p ** e for f, a, ph, e in ((100, 0.5, 0, .5), (150, 0.3, 1, .8), (200, 0.35, 2, 1), (300, 0.2, 3, 1.4), (400, 0.12, 1, 1.8)))
    x += 0.12 * noise(rng, len(t), 250, 1500) * p
    for a in d * rng.random(int(5 * d)):                                             # the metal of the heater stretches
        s = T(0.05)
        add(x, damped(rng.uniform(1300, 2600), 0.004, s), a, 0.15)
    return x * swell(t, d * 0.3, 0.25)


def roll(rng, d):
    t = T(d)
    x = 0.35 * noise(rng, len(t), 260, 1300) * (0.75 + 0.25 * np.sin(TAU * 17 * t)) + 0.2 * noise(rng, len(t), 80, 200)
    for a in np.arange(0.05, d, 0.19):
        s = T(0.05)
        add(x, damped(330, 0.008, s) + 0.5 * damped(920, 0.004, s), a + rng.uniform(-0.03, 0.03), rng.uniform(0.15, 0.45))
    return x * swell(t, 0.1, 0.15)


def whoosh(rng, d):
    d = max(d, 0.35)
    t = T(d)
    p = t / d
    e = np.where(p < 0.6, (p / 0.6) ** 2.2, np.clip((1 - p) / 0.4, 0, 1) ** 1.6)
    x = np.stack([sweep(noise(rng, len(t)), 180, 1500, 0.9) for _ in range(2)], 1)
    x /= x.std()
    return (0.4 * x + 0.25 * np.sin(TAU * np.cumsum(58 + 40 * p) / SR)[:, None]) * e[:, None]


def stamp(rng, d):
    t = T(0.35)
    return 0.8 * damped(105, 0.05, t) + 0.5 * damped(228, 0.022, t) + 0.6 * noise(rng, len(t), 250, 3200) * np.exp(-t / 0.009)


def tag(rng, d):
    x = np.zeros(len(T(0.3)))
    for a, g in ((0, 1), (0.055, 0.45), (0.12, 0.2)):
        s = T(0.08)
        add(x, noise(rng, len(s), 900, 6500) * np.exp(-s / 0.006) * 0.5 + 0.35 * damped(410, 0.012, s), a, g)
    return x


# kind: (function, level at gain 0 as short-term peak rms in dB, send to the room in dB, default secs, `at` is the end of secs)
KINDS = {
    "belt": (belt, -36, -16, 2.0, False), "belt_stop": (belt_stop, -25, -9, .5, False), "curtain": (curtain, -30, -14, .9, False),
    "scan": (scan, -33, -12, 1.5, False), "reveal": (reveal, -31, -10, 1.0, False), "tick": (tick, -33, -8, .2, False),
    "alarm": (alarm, -25, -8, .88, False), "thump": (thump, -21, -14, .5, False), "latch": (latch, -24, -9, .6, False),
    "burst": (burst, -27, -12, 1.0, False), "steel": (steel, -30, -9, .7, False), "align": (align, -21, -8, 1.2, True),
    "slide": (slide, -28, -11, .7, False), "bin": (bin, -20, -8, 1.0, False), "lamp": (lamp, -29, -6, .3, False),
    "clear": (clear, -25, -8, 1.2, False), "warm": (warm, -33, -16, 1.8, False), "roll": (roll, -35, -14, 1.2, False),
    "whoosh": (whoosh, -28, -14, .8, True), "stamp": (stamp, -24, -10, .3, False), "tag": (tag, -31, -10, .2, False)}
ROOMS = {"hall": (1.7, 3600, -2), "tunnel": (0.6, 1900, 2), "inside": (0.35, 5200, -7)}   # echo seconds, brightness, amount


def impulse(seconds, bright, rng):
    t = T(seconds * 1.15)
    out = []
    for _ in range(2):
        x = band(band(rng.standard_normal(len(t)) * np.exp(-6.9 * t / seconds), None, bright, 1), 180, None)
        x[: int(0.012 * SR)] = 0
        x /= np.sqrt((x ** 2).sum())
        for d, a in ((0.009, 0.30), (0.017, 0.24), (0.029, 0.20), (0.041, 0.15)):
            x[int((d + rng.uniform(0, 0.003)) * SR)] += a * (1 if rng.random() < 0.5 else -1)
        out.append(x)
    return np.stack(out, 1)


def loudest(x, win=0.05):
    m = x if x.ndim == 1 else np.sqrt((x ** 2).mean(1))
    k = max(1, int(win * SR))
    c = np.cumsum(np.r_[0, m ** 2])
    return math.sqrt((c[k:] - c[:-k]).max() / k) if len(m) > k else math.sqrt((m ** 2).sum() / k)


def voice(path, n, at):
    with tempfile.TemporaryDirectory() as td:
        out = pathlib.Path(td) / "v.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-af", f"aresample=48000,aformat=channel_layouts=stereo,{mix.VOICE_CHAIN}", "-c:a", "pcm_f32le", str(out)], check=True)
        x, _ = sf.read(out)
    o = np.zeros((n, 2))
    i = int(at * SR)
    x = x[: n - i]
    o[i:i + len(x)] = x
    return o


def rooms(spec, n):
    """share of every room over time, and how loud its air is"""
    t = np.arange(0, n / SR + 0.02, 0.01)
    keys = sorted(spec.get("room") or [{"at": 0, "level": 0.6, "kind": "hall"}], key=lambda r: r["at"])
    share, level = {k: np.zeros(len(t)) for k in ROOMS}, np.zeros(len(t))
    idx = np.clip(np.searchsorted([r["at"] for r in keys], t, "right") - 1, 0, None)
    for i, r in enumerate(keys):
        share[r.get("kind", "hall")] += idx == i
        level += (idx == i) * float(r.get("level", 0.6))
    k = np.hanning(17) / np.hanning(17).sum()                                        # a cut changes the room in about a tenth of a second
    full = np.arange(n) / SR
    sm = lambda v: np.interp(full, t, np.convolve(np.pad(v, 8, "edge"), k, "valid"))  # noqa: E731
    return {k_: sm(v) for k_, v in share.items()}, sm(level)


def air(n, rng):
    t = np.arange(n) / SR
    st = lambda lo, hi: np.stack([noise(rng, n, lo, hi) for _ in range(2)], 1)  # noqa: E731
    hum = sum(a * np.sin(TAU * f * t + p) for f, a, p in ((50, .5, 0), (100, 1., 1), (150, .25, 2), (200, .35, .4)))
    cool = sum(a * np.sin(TAU * f * t + p) for f, a, p in ((118, .8, 0), (236, .5, 1), (354, .2, 2)))
    slow = (1 + 0.25 * np.sin(TAU * 0.11 * t + 1))[:, None]
    return {"hall": st(60, 420) * slow * db(-52) + st(900, 4500) * db(-68) + hum[:, None] * db(-61),
            "tunnel": st(70, 260) * db(-50) + cool[:, None] * db(-52),
            "inside": st(45, 150) * slow * db(-51) + cool[:, None] * db(-62)}


def main():
    ap = argparse.ArgumentParser(description="Sound of an x-ray film from out/xray/<id>/events.json")
    ap.add_argument("id", nargs="?")
    ap.add_argument("--kinds", action="store_true")
    ap.add_argument("--events", type=pathlib.Path)
    a = ap.parse_args()
    if a.kinds or not a.id:
        print("\n".join(f"{k:10s} level {v[1]} dB, secs {v[3]}{', ends at `at`' if v[4] else ''}" for k, v in KINDS.items()) + "\nhush       secs of near silence up to `at`")
        return
    d = ROOT / "out/xray" / a.id
    spec = json.loads((a.events or d / "events.json").read_text())
    n = int(round(spec["duration"] * SR))
    share, level = rooms(spec, n)
    dry, wet = np.zeros((n, 2)), np.zeros((n, 2))
    hush, bad = [], []
    for j, e in enumerate(spec["events"]):
        kind, at = e["kind"], float(e["at"])
        if kind == "hush":
            hush.append((at - float(e.get("secs", 0.4)), at))
            continue
        if kind not in KINDS:
            bad.append(kind)
            continue
        fn, lev, send, secs, ends = KINDS[kind]
        secs = float(e.get("secs") or secs)
        x = fn(np.random.default_rng([j, len(kind), 7]), secs)
        x = band(x.T, 32, None).T                                                    # nothing a phone cannot play eats headroom
        if not np.isfinite(x).all():
            raise SystemExit(f"broken sound {kind}")
        x = x / loudest(x) * db(lev + spec.get("effects_db", 4) + float(e.get("gain", 0)))
        if kind == "whoosh":
            at -= 0.6 * secs                                                         # its loudest point is the moment
        elif ends:
            at -= secs
        i = int(round(at * SR))
        if i < 0:
            x, i = x[-i:], 0
        if i >= n or not len(x):
            continue
        x = x[: n - i]
        p = (float(np.clip(e.get("pan", 0), -1, 1)) * 0.8 + 1) * math.pi / 4
        g = np.array([math.cos(p), math.sin(p)]) * 1.414
        s = (x[:, None] if x.ndim == 1 else x) * g
        dry[i:i + len(s)] += s
        wet[i:i + len(s)] += (s + 0.5 * s[:, ::-1]) * db(send)
    if bad:
        raise SystemExit(f"unknown sound {sorted(set(bad))}; known: {' '.join(KINDS)} hush")
    rng = np.random.default_rng(9)
    fx = dry
    base = air(n, rng)
    tone = np.zeros((n, 2))
    for k, (secs, bright, amount) in ROOMS.items():
        if share[k].max() < 1e-3:
            continue
        ir = impulse(secs, bright, rng)
        w = wet * share[k][:, None]
        fx = fx + np.stack([signal.fftconvolve(w[:, c], ir[:, c])[:n] for c in range(2)], 1) * db(amount)
        tone += base[k] * share[k][:, None]
    tone *= level[:, None] * 1.4
    t = np.arange(n) / SR
    g = np.ones(n)
    for a0, b0 in hush:
        g *= 1 - (1 - db(-22)) * np.clip((t - a0) / 0.07, 0, 1) * np.clip((b0 - t) / 0.02, 0, 1)
    bed = (fx + tone) * g[:, None]
    knee = 0.32                                                                      # one huge sound may not eat the loudness of the film
    bed = np.where(np.abs(bed) > knee, np.sign(bed) * (knee + 0.22 * np.tanh((np.abs(bed) - knee) / 0.22)), bed)
    vo = ROOT / "studio/public/vo" / spec.get("vo_id", a.id) / "vo.wav"
    v = voice(vo, n, spec.get("vo_at", 0.2)) if vo.exists() else np.zeros((n, 2))
    # the voice comes first: while someone speaks everything else stays `clear_db` below the words
    soft = lambda x, f: signal.sosfiltfilt(signal.butter(1, f, fs=SR, output="sos"), (x ** 2).mean(1)).clip(1e-12) ** 0.5  # noqa: E731
    vl, bl = soft(v, 2.5), soft(bed, 6)
    room = np.clip(vl * db(-spec.get("clear_db", 7.5)) / bl, 0.08, 1)
    speaking = np.clip((vl - 0.006) / 0.010, 0, 1)
    keep = signal.sosfiltfilt(signal.butter(1, 6, fs=SR, output="sos"), 1 - speaking * (1 - room)).clip(0.05, 1)[:, None]
    bed = bed * keep
    out = v + bed
    fade = int(0.3 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
    out[: int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))[:, None]
    pk = np.abs(out).max()
    out *= min(1, 0.97 / pk)
    d.mkdir(parents=True, exist_ok=True)
    sf.write(d / "mix.wav", out, SR, subtype="PCM_24")
    sf.write(d / "bed.wav", bed, SR, subtype="PCM_24")
    lev = lambda x: 20 * math.log10(math.sqrt((x ** 2).mean()) + 1e-9)  # noqa: E731
    gaps = {}
    wj = vo.with_name("words.json")
    if vo.exists() and wj.exists():
        words = json.loads(wj.read_text())
        for l in sorted({w["line"] for w in words}):
            ws = [w for w in words if w["line"] == l]
            i, j = (int((x + spec.get("vo_at", 0.2)) * SR) for x in (ws[0]["start"], ws[-1]["end"]))
            if j <= n:
                gaps[l] = round(lev(v[i:j]) - lev(bed[i:j]), 1)
    heard = []
    for e in spec["events"]:
        if e["kind"] == "hush":
            continue
        i = int(max(0, e["at"] - 0.05) * SR)
        x, y = bed[i:i + int(0.35 * SR)], v[i:i + int(0.35 * SR)]
        if len(x) > SR // 10:
            heard.append({"kind": e["kind"], "at": round(e["at"], 2), "db": round(20 * math.log10(loudest(x) + 1e-9), 1), "voice_db": round(20 * math.log10(loudest(y) + 1e-9), 1)})
    (d / "heard.json").write_text(json.dumps(heard, indent=1))
    print(json.dumps({"voice_over_effects_db_per_line": gaps, "voice_rms_db": round(lev(v), 1), "bed_rms_db": round(lev(bed), 1), "bed_peak_db": round(20 * math.log10(np.abs(bed).max()), 1), "mix_peak_before_db": round(20 * math.log10(pk), 1)}))
    print("events as heard:", " ".join(f"{h['kind']}@{h['at']}:{h['db']}" for h in heard))
    low = [k for k, g_ in gaps.items() if g_ < 7]
    if low:
        print("  !! effects too close to the voice in lines", low)


if __name__ == "__main__":
    main()
