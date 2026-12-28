import argparse
import pathlib
import subprocess
import tempfile
import wave

import numpy as np

SR = 48000


def band(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(spec * (1 / (1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / hi) ** 4)), len(x))


def env(n: int, attack: float, decay: float) -> np.ndarray:
    t = np.arange(n) / SR
    return np.minimum(1, t / attack) * np.exp(-t / decay)


def main() -> None:
    parser = argparse.ArgumentParser(description="Synthesise the machine that plays under a motion-raw reel: motor hum, room hiss and a duplicator drum at 120 BPM that is never quite even")
    parser.add_argument("--seconds", type=float, required=True)
    parser.add_argument("--stop", type=float, help="second at which the drum stops and only the room is left")
    parser.add_argument("--seed", type=int, default=5)
    parser.add_argument("--out", type=pathlib.Path, required=True)
    args = parser.parse_args()
    rng = np.random.default_rng(args.seed)
    n = int(args.seconds * SR)
    t = np.arange(n) / SR
    noise = lambda k: rng.standard_normal(k)

    out = band(noise(n), 90, 5200) * 0.012
    drift = 1 + 0.004 * np.sin(2 * np.pi * 0.31 * t)
    phase = 2 * np.pi * np.cumsum(50 * drift) / SR
    motor = sum(a * np.sin(k * phase + k) for k, a in ((1, 0.05), (2, 0.035), (3, 0.014), (5, 0.006)))
    stop = args.stop if args.stop is not None else args.seconds
    out += motor * np.clip((stop - t) / 0.5, 0, 1)

    def add(at: float, sound: np.ndarray, gain: float) -> None:
        i = int(at * SR)
        if 0 <= i < n:
            seg = sound[: n - i]
            out[i : i + len(seg)] += seg * gain

    beat = 0
    while beat * 0.5 < stop - 0.05:
        at = max(0.0, beat * 0.5 + rng.normal(0, 0.007))
        k = int(0.3 * SR)
        tt = np.arange(k) / SR
        if beat % 2 == 0:
            drum = np.sin(2 * np.pi * (74 * tt - 40 * tt**2)) * env(k, 0.002, 0.07) + band(noise(k), 200, 1100) * env(k, 0.001, 0.025) * 0.8
            add(at, drum, 0.42 * rng.uniform(0.82, 1.1))
        else:
            add(at, band(noise(k), 1500, 6500) * np.sin(np.pi * np.clip(tt / 0.17, 0, 1)) ** 2, 0.16 * rng.uniform(0.7, 1.15))
            add(at + 0.17, band(noise(k), 900, 4200) * env(k, 0.0008, 0.012), 0.34 * rng.uniform(0.7, 1.1))
        if beat % 4 == 3:
            add(at + 0.25, band(noise(k), 500, 2600) * env(k, 0.0008, 0.016), 0.22 * rng.uniform(0.7, 1.1))
        beat += 1

    pcm = (np.clip(out / np.abs(out).max() * 0.7, -1, 1) * 32767).astype("<i2")
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        with wave.open(tmp.name, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(pcm.tobytes())
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp.name, "-b:a", "160k", str(args.out)], check=True)
    print(f"wrote {args.out} ({args.seconds:.1f} s)")


if __name__ == "__main__":
    main()
