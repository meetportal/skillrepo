import subprocess
import sys
from pathlib import Path

import numpy as np


def periodic_noise(h, w, scale, rng):
    white = rng.standard_normal((h, w))
    fy = np.fft.fftfreq(h)[:, None]
    fx = np.fft.fftfreq(w)[None, :]
    r = np.sqrt(fx * fx + fy * fy)
    spectrum = np.fft.fft2(white) * np.exp(-((r * scale) ** 2))
    out = np.real(np.fft.ifft2(spectrum))
    return (out - out.mean()) / (out.std() + 1e-9)


def blur(img, sigma):
    h, w = img.shape
    fy = np.fft.fftfreq(h)[:, None]
    fx = np.fft.fftfreq(w)[None, :]
    kernel = np.exp(-2 * (np.pi * sigma) ** 2 * (fx * fx + fy * fy))
    return np.real(np.fft.ifft2(np.fft.fft2(img) * kernel))


def fibres(h, w, count, rng, length=(8, 46), wrap=True):
    acc = np.zeros((h, w))
    for _ in range(count):
        x, y = rng.uniform(0, w), rng.uniform(0, h)
        ang = rng.uniform(0, np.pi)
        curve = rng.normal(0, 0.05)
        n = int(rng.uniform(*length))
        tone = rng.choice([-1.0, 1.0], p=[0.62, 0.38]) * rng.uniform(0.4, 1.0)
        for _k in range(n):
            ix, iy = int(x) % w, int(y) % h
            if wrap or (0 <= x < w and 0 <= y < h):
                acc[iy, ix] += tone
            ang += curve
            x += np.cos(ang)
            y += np.sin(ang)
    return blur(acc, 0.55)


def write(path, rgb):
    h, w, c = rgb.shape
    data = np.clip(rgb * 255, 0, 255).astype(np.uint8).tobytes()
    fmt = "rgba" if c == 4 else "rgb24"
    args = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", fmt, "-s", f"{w}x{h}", "-i", "-"]
    if str(path).endswith(".jpg"):
        args += ["-q:v", "3"]
    subprocess.run([*args, str(path)], input=data, check=True)


def kraft(out, w=1600, h=3200, seed=7):
    rng = np.random.default_rng(seed)
    base = np.array([0.74, 0.56, 0.37])
    mottle = 0.022 * periodic_noise(h, w, 120, rng) + 0.014 * periodic_noise(h, w, 26, rng) + 0.02 * periodic_noise(h, w, 2.5, rng)
    fib = fibres(h, w, 52000, rng, (6, 34))
    fib = fib / (np.abs(fib).max() + 1e-9)
    speck = (rng.random((h, w)) > 0.99997).astype(float)
    speck = blur(speck, 0.8) * -1.6
    light = np.linspace(0.05, -0.05, h)[:, None] + np.linspace(0.03, -0.03, w)[None, :]
    lum = 1 + mottle + 0.3 * fib + speck + light
    rgb = base[None, None, :] * lum[:, :, None]
    write(out, rgb)


def fibre_tile(out, size=512, seed=11):
    rng = np.random.default_rng(seed)
    mottle = 0.012 * periodic_noise(size, size, 40, rng) + 0.008 * periodic_noise(size, size, 9, rng)
    fib = fibres(size, size, 4200, rng, (6, 30))
    fib = fib / (np.abs(fib).max() + 1e-9)
    tooth = 0.02 * periodic_noise(size, size, 1.2, rng)
    lum = 0.95 + mottle + 0.16 * np.clip(fib, -1, 0.3) + tooth
    lum = np.clip(lum, 0, 1)
    write(out, np.repeat(lum[:, :, None], 3, axis=2))


if __name__ == "__main__":
    dest = Path(sys.argv[1])
    dest.mkdir(parents=True, exist_ok=True)
    kraft(dest / "kraft.jpg")
    fibre_tile(dest / "fibre.png")
