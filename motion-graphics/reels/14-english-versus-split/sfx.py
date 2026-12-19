import pathlib

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(14)
out = pathlib.Path(__file__).resolve().parent / "../../studio/public/sfx"


def band(x, lo, hi):
    return sosfilt(butter(4, [lo, hi], btype="band", fs=SR, output="sos"), x)


def low(x, hz):
    return sosfilt(butter(4, hz, btype="low", fs=SR, output="sos"), x)


def high(x, hz):
    return sosfilt(butter(2, hz, btype="high", fs=SR, output="sos"), x)


def env(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


def tt(sec):
    return np.arange(int(sec * SR)) / SR


def stereo(left, right=None, width=0.0):
    right = left if right is None else right
    mid = (left + right) / 2
    side = (left - right) / 2 * (1 + width)
    return np.stack([mid + side, mid - side], axis=1)


def whoosh():
    sec = 0.62
    n = int(sec * SR)
    t = np.arange(n) / SR
    shape = np.sin(np.pi * np.clip(t / sec, 0, 1)) ** 2.2
    centre = 400 + 2600 * np.sin(np.pi * np.clip(t / sec, 0, 1))
    chunks = []
    noise_l, noise_r = rng.standard_normal(n), rng.standard_normal(n)
    for side in (noise_l, noise_r):
        y = np.zeros(n)
        step = 2400
        for i in range(0, n, step):
            c = centre[i]
            seg = band(side[max(0, i - 4800): i + step], c * 0.6, min(c * 1.8, 20000))[-(min(step, n - i)):]
            y[i: i + len(seg)] = seg
        chunks.append(y * shape)
    sub = np.sin(2 * np.pi * (70 - 25 * t / sec) * t) * env(n, 0.12, 0.25) * 0.6
    return stereo(chunks[0] + sub, chunks[1] + sub, 0.4)


def hit():
    t = tt(0.7)
    f = 95 * np.exp(-t * 4) + 42
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.22)
    click = band(rng.standard_normal(len(t)), 1500, 8000) * env(len(t), 0.0005, 0.012) * 0.5
    return stereo(body + click)


def buzz():
    t = tt(0.34)
    saw = ((t * 92) % 1) * 2 - 1 + 0.5 * (((t * 138) % 1) * 2 - 1)
    y = low(saw, 2400) * env(len(t), 0.004, 0.18) * (t < 0.3)
    y += np.sin(2 * np.pi * 60 * t) * env(len(t), 0.003, 0.12) * 0.7
    return stereo(y)


def fail():
    t = tt(0.9)
    saw = ((t * 70) % 1) * 2 - 1 + 0.6 * (((t * 74) % 1) * 2 - 1)
    y = low(saw, 1800) * env(len(t), 0.004, 0.35)
    thud = np.sin(2 * np.pi * np.cumsum(80 * np.exp(-t * 6) + 38) / SR) * env(len(t), 0.002, 0.3) * 1.2
    crunch = band(rng.standard_normal(len(t)), 300, 3000) * env(len(t), 0.001, 0.06) * 0.6
    return stereo(y + thud + crunch)


def chime(notes=(1046.5, 1568.0), gap=0.07):
    t = tt(1.3)
    y = np.zeros(len(t))
    for k, fr in enumerate(notes):
        d = int(k * gap * SR)
        tk = t[: len(t) - d]
        tone = sum(a * np.sin(2 * np.pi * fr * m * tk) for m, a in ((1, 1), (2.0, 0.35), (3.01, 0.12)))
        y[d:] += tone * env(len(tk), 0.003, 0.35)
    left = y
    right = np.roll(y, 240)
    return stereo(left, right, 0.3)


def tick():
    t = tt(0.16)
    y = np.sin(2 * np.pi * 1760 * t) * env(len(t), 0.001, 0.03) + band(rng.standard_normal(len(t)), 3000, 9000) * env(len(t), 0.0005, 0.006) * 0.6
    return stereo(y)


def sting():
    t = tt(2.2)
    y = np.zeros(len(t))
    for k, fr in enumerate((523.25, 659.25, 783.99, 1046.5)):
        d = int(k * 0.06 * SR)
        tk = t[: len(t) - d]
        y[d:] += np.sin(2 * np.pi * fr * tk) * env(len(tk), 0.005, 0.7) * (0.9 - k * 0.12)
    shimmer = high(rng.standard_normal(len(t)), 7000) * env(len(t), 0.2, 0.5) * 0.08
    boom = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-t * 5) + 40) / SR) * env(len(t), 0.002, 0.35) * 0.9
    return stereo(y + shimmer + boom, np.roll(y, 300) + shimmer + boom, 0.3)


def sub():
    t = tt(1.2)
    f = 62 * np.exp(-t * 2.2) + 34
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.003, 0.45)
    knock = low(rng.standard_normal(len(t)), 900) * env(len(t), 0.001, 0.02) * 0.6
    return stereo(body * 1.2 + knock)


def save(name, x):
    x = x / max(1e-9, np.abs(x).max()) * 0.89
    wavfile.write(out / f"14-{name}.wav", SR, (x * 32767).astype(np.int16))


save("whoosh", whoosh())
save("hit", hit())
save("buzz", buzz())
save("fail", fail())
save("chime", chime())
save("tick", tick())
save("sting", sting())
save("sub", sub())
w = whoosh()
save("suck", (w[::-1] * np.linspace(0.2, 1, len(w))[:, None])[-int(0.45 * SR):])
print("ok")
