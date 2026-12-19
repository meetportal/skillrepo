import pathlib
import subprocess
import sys

import numpy as np

SR = 48000
out = pathlib.Path(sys.argv[1])
rng = np.random.default_rng(12)


def write(name: str, left: np.ndarray, right: np.ndarray | None = None) -> None:
    right = left if right is None else right
    peak = max(np.abs(left).max(), np.abs(right).max(), 1e-9)
    st = (np.stack([left, right], 1) / peak * 0.89).astype(np.float32)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", str(out / f"12-{name}.wav")], input=st.tobytes(), check=True)


def lowpass(x: np.ndarray, a: float) -> np.ndarray:
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


def bandpass(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    return lowpass(x, hi) - lowpass(x, lo)


n = int(0.06 * SR)
t = np.arange(n) / SR
noise = rng.standard_normal(n)
click = bandpass(noise, 0.2, 0.85) * np.exp(-t / 0.0035) + np.sin(2 * np.pi * 3100 * t) * np.exp(-t / 0.004) * 0.5
write("click", click, np.roll(click, 12))

n = int(0.6 * SR)
t = np.arange(n) / SR
body = np.sin(2 * np.pi * np.cumsum(48 + 70 * np.exp(-t / 0.025)) / SR) * np.exp(-t / 0.14)
knock = lowpass(rng.standard_normal(n), 0.12) * np.exp(-t / 0.012)
write("thump", body * 1.3 + knock * 0.5)

n = int(0.22 * SR)
t = np.arange(n) / SR
noise = rng.standard_normal(n)
crack = bandpass(noise, 0.08, 0.7) * np.exp(-t / 0.012)
fold = bandpass(rng.standard_normal(n), 0.02, 0.2) * np.exp(-t / 0.05) * np.minimum(1, t / 0.004) * 0.6
snap = crack + fold
write("snap", snap, np.roll(snap, 30))

n = int(0.5 * SR)
t = np.arange(n) / SR
noise = rng.standard_normal(n)
env = np.sin(np.pi * np.clip(t / 0.34, 0, 1)) ** 1.5
swish = bandpass(noise, 0.04, 0.3) * env
pan = np.clip(t / 0.34, 0, 1)
write("wipe", swish * (1 - 0.6 * pan), swish * (0.4 + 0.6 * pan))

n = int(1.1 * SR)
t = np.arange(n) / SR
sub = np.sin(2 * np.pi * np.cumsum(38 + 34 * np.exp(-t / 0.08)) / SR) * np.minimum(1, t / 0.006) * np.exp(-t / 0.42)
write("sub", sub)
