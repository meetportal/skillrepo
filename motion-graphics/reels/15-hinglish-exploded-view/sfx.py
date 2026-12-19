import pathlib

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(15)
out = pathlib.Path(__file__).resolve().parent / "../../studio/public/sfx"


def band(x, lo, hi):
    return sosfilt(butter(4, [lo, hi], btype="band", fs=SR, output="sos"), x)


def env(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


def tt(sec):
    return np.arange(int(sec * SR)) / SR


def save(name, left, right=None):
    right = left if right is None else right
    x = np.stack([left, right], axis=1)
    x = x / max(1e-9, np.abs(x).max()) * 0.89
    wavfile.write(out / f"15-{name}.wav", SR, (x * 32767).astype(np.int16))


def click():
    t = tt(0.16)
    n = len(t)
    a = band(rng.standard_normal(n), 2500, 9000) * env(n, 0.0003, 0.004)
    b = band(rng.standard_normal(n), 1200, 5000) * env(n, 0.0003, 0.006)
    b = np.roll(b, int(0.018 * SR))
    body = np.sin(2 * np.pi * 1900 * t) * env(n, 0.0005, 0.01) * 0.4 + np.sin(2 * np.pi * 180 * t) * env(n, 0.001, 0.02) * 0.5
    return a + 0.7 * b + body


def whir(sec=0.7):
    t = tt(sec)
    n = len(t)
    f0 = 220 + 160 * np.sin(np.pi * np.clip(t / sec, 0, 1))
    ph = 2 * np.pi * np.cumsum(f0) / SR
    tone = np.sign(np.sin(ph)) * 0.25 + np.sin(2 * ph) * 0.4 + np.sin(3.01 * ph) * 0.2
    tone = band(tone, 150, 3500)
    grit = band(rng.standard_normal(n), 800, 4000) * 0.12
    shape = np.sin(np.pi * np.clip(t / sec, 0, 1)) ** 0.8
    return (tone + grit) * shape


def clunk():
    t = tt(0.9)
    n = len(t)
    thud = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-t * 7) + 46) / SR) * env(n, 0.001, 0.22) * 1.2
    metal = sum(np.sin(2 * np.pi * fr * t) * env(n, 0.0005, d) * a for fr, d, a in ((620, 0.09, 0.3), (1480, 0.05, 0.2), (2710, 0.03, 0.15)))
    snap = band(rng.standard_normal(n), 2000, 9000) * env(n, 0.0002, 0.006)
    return thud + metal + snap


def tick():
    t = tt(0.5)
    n = len(t)
    ring = sum(np.sin(2 * np.pi * fr * t) * env(n, 0.001, d) * a for fr, d, a in ((1318.5, 0.25, 0.6), (2637, 0.12, 0.25), (3950, 0.06, 0.1)))
    return ring + click()[: n] * 0.6 if n <= len(click()) else ring + np.pad(click(), (0, n - len(click()))) * 0.6


def sweep():
    t = tt(1.0)
    n = len(t)
    shimmer = band(rng.standard_normal(n), 5000, 14000) * np.sin(np.pi * np.clip(t / 1.0, 0, 1)) ** 2 * 0.3
    bell = sum(np.sin(2 * np.pi * fr * t) * env(n, 0.05, 0.4) * a for fr, a in ((1568, 0.3), (2349, 0.2), (3136, 0.12)))
    return shimmer + bell


def sting():
    t = tt(2.2)
    y = np.zeros(len(t))
    for k, fr in enumerate((440.0, 554.37, 659.25, 880.0)):
        d = int(k * 0.06 * SR)
        tk = t[: len(t) - d]
        y[d:] += np.sin(2 * np.pi * fr * tk) * env(len(tk), 0.005, 0.7) * (0.9 - k * 0.1)
    boom = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-t * 5) + 40) / SR) * env(len(t), 0.002, 0.35) * 0.8
    return y + boom


def hit():
    t = tt(0.7)
    body = np.sin(2 * np.pi * np.cumsum(95 * np.exp(-t * 4) + 42) / SR) * env(len(t), 0.002, 0.22)
    return body + band(rng.standard_normal(len(t)), 1500, 8000) * env(len(t), 0.0005, 0.012) * 0.5


def whoosh():
    sec = 0.5
    t = tt(sec)
    n = len(t)
    shape = np.sin(np.pi * np.clip(t / sec, 0, 1)) ** 2
    lo = band(rng.standard_normal(n), 250, 1400) * shape
    hi = band(rng.standard_normal(n), 1400, 6000) * shape * np.clip(t / sec, 0, 1) * 0.6
    return lo + hi


def thunk():
    t = tt(1.1)
    n = len(t)
    body = np.sin(2 * np.pi * np.cumsum(52 * np.exp(-t * 3) + 30) / SR) * env(n, 0.002, 0.4) * 1.4
    knock = band(rng.standard_normal(n), 120, 900) * env(n, 0.001, 0.03)
    return body + knock


save("click", click())
w = whir()
save("whir", w, np.roll(w, 300))
save("whir-short", whir(0.35))
save("clunk", clunk())
save("tick", tick())
s = sweep()
save("sweep", s, np.roll(s, 500))
st = sting()
save("sting", st, np.roll(st, 280))
save("hit", hit())
wo = whoosh()
save("whoosh", wo, np.roll(wo, 600))
save("thunk", thunk())
print("ok")
