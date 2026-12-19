import pathlib

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(6)
out = pathlib.Path(__file__).resolve().parent / "../../studio/public/sfx"


def env(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


def tt(sec):
    return np.arange(int(sec * SR)) / SR


def save(name, left, right):
    x = np.stack([left, right], axis=1)
    x = x / np.abs(x).max() * 0.89
    wavfile.write(out / f"06-{name}.wav", SR, (x * 32767).astype(np.int16))


t = tt(0.7)
body = np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t * 4) + 40) / SR) * env(len(t), 0.002, 0.24)
click = sosfilt(butter(4, [1500, 8000], btype="band", fs=SR, output="sos"), rng.standard_normal(len(t))) * env(len(t), 0.0005, 0.012) * 0.5
save("hit", body + click, body + click)

t = tt(2.2)
y = np.zeros(len(t))
for k, fr in enumerate((392.0, 493.88, 587.33, 783.99)):
    d = int(k * 0.07 * SR)
    tk = t[: len(t) - d]
    y[d:] += np.sin(2 * np.pi * fr * tk) * env(len(tk), 0.005, 0.75) * (0.9 - k * 0.1)
air = sosfilt(butter(2, 6500, btype="high", fs=SR, output="sos"), rng.standard_normal(len(t))) * env(len(t), 0.25, 0.5) * 0.07
boom = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-t * 5) + 40) / SR) * env(len(t), 0.002, 0.35) * 0.8
save("sting", y + air + boom, np.roll(y, 280) + air + boom)

t = tt(0.55)
n = rng.standard_normal(len(t))
shape = np.sin(np.pi * np.clip(t / 0.55, 0, 1)) ** 2
flap = sosfilt(butter(2, [300, 4000], btype="band", fs=SR, output="sos"), n) * shape * (0.7 + 0.3 * np.sin(2 * np.pi * 22 * t))
save("flip", flap, np.roll(flap, 400))
print("ok")
