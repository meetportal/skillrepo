import pathlib
import subprocess
import sys

import numpy as np

SR = 48000
out = pathlib.Path(sys.argv[1])
rng = np.random.default_rng(11)


def write(name: str, x: np.ndarray) -> None:
    x = x / max(1e-9, np.abs(x).max()) * 0.89
    st = np.stack([x, x], 1).astype(np.float32)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", str(out / f"11-{name}.wav")], input=st.tobytes(), check=True)


def lowpass(x: np.ndarray, a: float) -> np.ndarray:
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


n = int(1.0 * SR)
t = np.arange(n) / SR
body = np.sin(2 * np.pi * np.cumsum(42 + 60 * np.exp(-t / 0.05)) / SR) * np.minimum(1, t / 0.004) * np.exp(-t / 0.3)
clod = lowpass(rng.standard_normal(n), 0.04) * np.exp(-t / 0.08) * 3
rattle = np.zeros(n)
for k, d in enumerate((0.09, 0.17, 0.26)):
    o = int(d * SR)
    m = n - o
    rattle[o:] += lowpass(rng.standard_normal(m), 0.08) * np.exp(-np.arange(m) / SR / 0.03) * (0.7 - k * 0.2)
write("thud", body * 1.3 + clod + rattle)

for k, f0 in enumerate((1450, 1750, 2100)):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    snap = np.sin(2 * np.pi * f0 * t) * np.exp(-t / 0.012)
    latch = np.zeros(n)
    o = int(0.035 * SR)
    latch[o:] = np.sin(2 * np.pi * f0 * 1.5 * t[: n - o]) * np.exp(-t[: n - o] / 0.02) * 0.8
    knock = lowpass(rng.standard_normal(n), 0.15) * np.exp(-t / 0.01) * 0.6
    write(f"lock{k + 1}", snap + latch + knock)
