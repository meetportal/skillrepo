import pathlib
import subprocess
import sys

import numpy as np

SR = 48000
out = pathlib.Path(sys.argv[1])
rng = np.random.default_rng(9)


def write(name: str, x: np.ndarray) -> None:
    x = x / max(1e-9, np.abs(x).max()) * 0.89
    st = np.stack([x, x], 1).astype(np.float32)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", str(out / f"09-{name}.wav")], input=st.tobytes(), check=True)


def env(n: int, attack: float, decay: float) -> np.ndarray:
    t = np.arange(n) / SR
    return np.minimum(1, t / attack) * np.exp(-t / decay)


def lowpass(x: np.ndarray, a: float) -> np.ndarray:
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


n = int(0.55 * SR)
t = np.arange(n) / SR
saw = sum(np.sign(np.sin(2 * np.pi * f0 * t)) * w for f0, w in [(146, 1), (155, 0.8), (73, 0.6)])
buzz = lowpass(saw, 0.18) * np.minimum(1, t / 0.006) * np.where(t < 0.42, 1, np.exp(-(t - 0.42) / 0.03))
write("buzzer", buzz)

n = int(1.6 * SR)
t = np.arange(n) / SR
bell = sum(w * np.sin(2 * np.pi * f0 * t) * np.exp(-t / d) for f0, w, d in [(1318.5, 1, 0.7), (1975.5, 0.55, 0.45), (2637, 0.3, 0.25), (3951, 0.12, 0.12), (659.3, 0.25, 0.9)])
bell2 = np.zeros_like(bell)
off = int(0.09 * SR)
bell2[off:] = sum(w * np.sin(2 * np.pi * f0 * t[: n - off]) * np.exp(-t[: n - off] / d) for f0, w, d in [(1975.5, 0.9, 0.8), (2960, 0.4, 0.4), (3951, 0.2, 0.2)])
write("ding", (bell + bell2) * np.minimum(1, t / 0.002))

n = int(0.7 * SR)
t = np.arange(n) / SR
sweep = np.sin(2 * np.pi * np.cumsum(55 + 110 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.16)
crack = lowpass(rng.standard_normal(n), 0.35) * np.exp(-t / 0.018)
slap = rng.standard_normal(n) * np.exp(-t / 0.006) * 0.5
write("thud", sweep * 1.2 + crack * 0.9 + slap)

n = int(0.32 * SR)
t = np.arange(n) / SR
noise = rng.standard_normal(n)
shape = np.sin(np.pi * np.clip(t / 0.26, 0, 1)) ** 2
flip = (lowpass(noise, 0.25) - lowpass(noise, 0.03)) * shape
flutter = 1 + 0.5 * np.sin(2 * np.pi * 38 * t)
write("flip", flip * flutter)

n = int(0.08 * SR)
t = np.arange(n) / SR
tick = (np.sin(2 * np.pi * 2400 * t) * 0.6 + rng.standard_normal(n) * 0.4) * np.exp(-t / 0.008)
write("tick", tick)

n = int(0.9 * SR)
t = np.arange(n) / SR
sub = np.sin(2 * np.pi * np.cumsum(40 + 45 * np.exp(-t / 0.06)) / SR) * np.minimum(1, t / 0.005) * np.exp(-t / 0.32)
write("sub", sub)
