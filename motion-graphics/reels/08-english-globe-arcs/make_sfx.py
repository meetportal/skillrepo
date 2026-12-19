import argparse
import pathlib

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(8)


def env(n, attack, release_pow=2.0):
    t = np.linspace(0, 1, n)
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * (1 - t) ** release_pow


def sweep_noise(dur, f0, f1, q=2.0):
    n = int(SR * dur)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    block = 512
    for i in range(0, n, block):
        k = i / n
        fc = f0 * (f1 / f0) ** k
        lo, hi = fc / (1 + 1 / q), min(fc * (1 + 1 / q), SR / 2 - 100)
        sos = butter(2, [lo, hi], btype="band", fs=SR, output="sos")
        seg = noise[max(0, i - 2048): i + block]
        out[i:i + block] = sosfilt(sos, seg)[-len(noise[i:i + block]):]
    return out


def glide(dur, f0, f1):
    n = int(SR * dur)
    freq = f0 * (f1 / f0) ** np.linspace(0, 1, n)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR)


def bell(dur, f, partials=((1, 1), (2.76, 0.35), (5.4, 0.12))):
    n = int(SR * dur)
    t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * (6 + m * 3)) for m, a in partials)
    return s * np.clip(t / 0.003, 0, 1)


def stereo(x, pan=0.0, width=0.0):
    l = x * np.sqrt(0.5 * (1 - pan))
    r = x * np.sqrt(0.5 * (1 + pan))
    if width:
        d = int(SR * 0.008 * width)
        r = np.concatenate([np.zeros(d), r[:-d]]) if d else r
    return np.stack([l, r], 1)


def norm(x, peak=0.9):
    return x / (np.max(np.abs(x)) + 1e-9) * peak


def main():
    parser = argparse.ArgumentParser(description="Synthesize reel 08 sound effects")
    parser.add_argument("--out", type=pathlib.Path, required=True)
    args = parser.parse_args()
    out = {}
    d = 0.55
    out["launch"] = stereo(norm(sweep_noise(d, 350, 2600, 3) * env(int(SR * d), 0.35, 1.5) + 0.25 * glide(d, 280, 900) * env(int(SR * d), 0.4, 2)), 0.2, 1)
    out["land"] = stereo(norm(bell(0.9, 1318.5) + 0.5 * bell(0.9, 1975.5)), -0.1, 1)
    d = 0.7
    fall = glide(d, 1100, 110) * env(int(SR * d), 0.02, 1.2)
    thud = np.zeros(int(SR * d))
    k = int(SR * 0.5)
    tt = np.arange(int(SR * 0.2)) / SR
    thud[k:k + len(tt)] = np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 18) + 0.4 * rng.standard_normal(len(tt)) * np.exp(-tt * 40)
    out["fail"] = stereo(norm(np.tanh(2.2 * (0.6 * fall + thud))), 0.0, 1)
    d = 0.5
    out["whip"] = stereo(norm(sweep_noise(d, 3000, 400, 1.5) * env(int(SR * d), 0.55, 1.4)), -0.2, 2)
    a = bell(0.35, 880, ((1, 1), (3, 0.2)))
    b = bell(0.35, 1318.5, ((1, 1), (3, 0.2)))
    lock = np.zeros(int(SR * 0.45))
    lock[: len(a)] += a
    lock[int(SR * 0.07): int(SR * 0.07) + len(b)] += b
    clk = np.zeros_like(lock)
    clk[:200] = rng.standard_normal(200) * np.exp(-np.arange(200) / 30)
    out["lock"] = stereo(norm(lock + 0.5 * clk), 0.1, 1)
    tick = np.zeros(int(SR * 0.12))
    tt = np.arange(len(tick)) / SR
    tick += np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 90) + 0.3 * np.sin(2 * np.pi * 660 * tt) * np.exp(-tt * 50)
    out["tick"] = stereo(norm(tick), 0.0, 0)
    args.out.mkdir(parents=True, exist_ok=True)
    for name, x in out.items():
        sf.write(args.out / f"08-{name}.wav", x.astype(np.float32), SR, subtype="PCM_24")
    print(", ".join(out))


if __name__ == "__main__":
    main()
