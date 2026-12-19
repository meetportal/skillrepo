import pathlib
import subprocess
import sys

import numpy as np

SR = 48000
out = pathlib.Path(sys.argv[1])
rng = np.random.default_rng(13)


def write(name: str, left: np.ndarray, right: np.ndarray | None = None) -> None:
    right = left if right is None else right
    peak = max(np.abs(left).max(), np.abs(right).max(), 1e-9)
    st = (np.stack([left, right], 1) / peak * 0.89).astype(np.float32)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", str(out / f"13-{name}.wav")], input=st.tobytes(), check=True)


def lowpass(x: np.ndarray, a: float) -> np.ndarray:
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


def bandpass(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    return lowpass(x, hi) - lowpass(x, lo)


def marker(seconds: float, seed: int) -> np.ndarray:
    r = np.random.default_rng(seed)
    n = int(seconds * SR)
    t = np.arange(n) / SR
    hiss = bandpass(r.standard_normal(n), 0.05, 0.45)
    wob = 1 + 0.5 * np.sin(2 * np.pi * (5 + r.random() * 4) * t + r.random() * 6)
    pitch = 1700 + 500 * np.sin(2 * np.pi * 2.2 * t) + 300 * r.random()
    squeak = np.sin(2 * np.pi * np.cumsum(pitch) / SR) * 0.05 * (np.sin(2 * np.pi * 7 * t) > 0.6)
    env = np.minimum(1, t / 0.02) * np.minimum(1, (seconds - t) / 0.04)
    return lowpass(lowpass((hiss * wob * 0.9 + squeak) * env, 0.6), 0.6)


write("marker", marker(0.3, 1))
write("marker-short", marker(0.18, 3))

n = int(0.12 * SR)
t = np.arange(n) / SR
pop = np.sin(2 * np.pi * np.cumsum(900 - 500 * t / 0.12) / SR) * np.exp(-t / 0.012)
click = bandpass(rng.standard_normal(n), 0.25, 0.9) * np.exp(-t / 0.003)
write("cap", lowpass(pop * 0.8 + click, 0.45))

n = int(0.5 * SR)
t = np.arange(n) / SR
felt = bandpass(rng.standard_normal(n), 0.015, 0.18)
strokes = np.abs(np.sin(np.pi * t / 0.125)) ** 0.6
env = np.minimum(1, t / 0.01) * np.minimum(1, (0.5 - t) / 0.06)
sw = lowpass(felt * strokes * env, 0.5)
write("eraser", sw, np.roll(sw, 90))

n = int(0.6 * SR)
t = np.arange(n) / SR
air = lowpass(bandpass(rng.standard_normal(n), 0.01, 0.2), 0.5)
swoop = np.sin(np.pi * np.clip(t / 0.45, 0, 1)) ** 1.4
flap = bandpass(rng.standard_normal(n), 0.03, 0.4) * np.exp(-np.maximum(0, t - 0.4) / 0.03) * (t > 0.4)
paper = air * swoop + flap * 0.8
write("flip", paper, np.roll(paper, 60))

n = int(0.3 * SR)
t = np.arange(n) / SR
slap = bandpass(rng.standard_normal(n), 0.03, 0.5) * np.exp(-t / 0.018)
body = np.sin(2 * np.pi * np.cumsum(180 - 80 * np.minimum(1, t / 0.05)) / SR) * np.exp(-t / 0.05) * 0.6
write("slap", slap + body)
