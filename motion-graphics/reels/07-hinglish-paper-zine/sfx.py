import pathlib
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(7)


def band(x, lo, hi):
    return sosfilt(butter(4, [lo, hi], btype="band", fs=SR, output="sos"), x)


def low(x, hz):
    return sosfilt(butter(4, hz, btype="low", fs=SR, output="sos"), x)


def env(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def slap():
    n = noise(0.18)
    hit = band(n, 700, 7000) * env(len(n), 0.001, 0.022)
    t = np.arange(len(n)) / SR
    thump = np.sin(2 * np.pi * 115 * t) * env(len(n), 0.002, 0.03) * 0.8
    flutter = band(noise(0.18), 2000, 9000) * env(len(n), 0.01, 0.05) * 0.25
    return hit + thump + flutter


def tear():
    sec = 0.55
    n = int(sec * SR)
    x = np.zeros(n)
    t = np.arange(n) / SR
    density = np.interp(t, [0, 0.08, 0.4, sec], [200, 2600, 1800, 0])
    for i in range(n):
        if rng.random() < density[i] / SR:
            x[i] = rng.uniform(-1, 1)
    x = band(np.convolve(x, np.exp(-np.arange(90) / 18), "same"), 900, 8000)
    bed = band(noise(sec), 1500, 7000) * np.interp(t, [0, 0.1, 0.42, sec], [0, 0.35, 0.25, 0])
    return x + bed


def rustle():
    sec = 0.42
    t = np.arange(int(sec * SR)) / SR
    am = np.abs(low(noise(sec), 30)) * 6
    return low(band(noise(sec), 500, 9000), 6000) * am * np.interp(t, [0, 0.12, sec], [0, 1, 0])


def stamp():
    sec = 0.3
    t = np.arange(int(sec * SR)) / SR
    thump = np.sin(2 * np.pi * 78 * t + 3 * np.exp(-t / 0.02)) * env(len(t), 0.001, 0.07)
    knock = band(noise(sec), 300, 1800) * env(len(t), 0.0005, 0.018) * 1.4
    rattle = band(noise(sec), 2500, 6000) * env(len(t), 0.004, 0.03) * 0.2
    return thump + knock + rattle


def scribble():
    sec = 0.55
    t = np.arange(int(sec * SR)) / SR
    strokes = 0.5 + 0.5 * np.sin(2 * np.pi * 11 * t) ** 2
    squeak = band(noise(sec), 2200, 6500) * strokes
    return squeak * np.interp(t, [0, 0.04, 0.48, sec], [0, 1, 0.8, 0])


def sheet():
    sec = 0.4
    t = np.arange(int(sec * SR)) / SR
    x = noise(sec)
    lo = band(x, 200, 2500) * np.interp(t, [0, 0.25, sec], [0, 1, 0])
    hi = band(noise(sec), 3000, 10000) * np.interp(t, [0, 0.3, sec], [0, 0.5, 0])
    return lo + hi


def fire():
    sec = 1.4
    n = int(sec * SR)
    t = np.arange(n) / SR
    rumble = low(noise(sec), 350) * 1.6
    x = np.zeros(n)
    for i in range(n):
        if rng.random() < 90 / SR:
            x[i] = rng.uniform(-1, 1) * 3
    crack = band(np.convolve(x, np.exp(-np.arange(60) / 10), "same"), 1200, 9000)
    whoosh = band(noise(sec), 300, 3000) * 0.4
    return (rumble + crack + whoosh) * np.interp(t, [0, 0.12, 1.0, sec], [0, 1, 0.7, 0])


def sting():
    sec = 3.2
    t = np.arange(int(sec * SR)) / SR
    x = np.zeros_like(t)
    for k, hz in enumerate([523.25, 659.25, 783.99, 1174.66, 1567.98]):
        for p, a in [(1, 1.0), (2.76, 0.35), (5.4, 0.12)]:
            x += a * np.sin(2 * np.pi * hz * p * t + k) * np.exp(-t / (1.1 / p)) * (0.8 if k < 3 else 0.45)
    x *= np.minimum(1, t / 0.004)
    body = low(noise(sec), 900) * env(len(t), 0.002, 0.08) * 0.6
    return x / np.max(np.abs(x)) + body


def save(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.89
    k = sum(map(ord, name))
    delay = int(SR * (0.0003 + 0.0006 * ((k % 7) / 6)))
    pan = ((k % 5) - 2) * 0.08
    left = x * (1 - max(0, pan))
    right = np.concatenate([np.zeros(delay), x[: len(x) - delay]]) * (1 + min(0, pan))
    stereo = np.stack([left, right], axis=1).astype(np.float32)
    wavfile.write(out / f"07-{name}.wav", SR, stereo)


out = pathlib.Path(sys.argv[1])
for name, fn in [("slap", slap), ("tear", tear), ("rustle", rustle), ("stamp", stamp), ("scribble", scribble), ("sheet", sheet), ("fire", fire), ("sting", sting)]:
    save(name, fn())
print("ok")
