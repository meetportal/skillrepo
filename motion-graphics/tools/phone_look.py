"""Turn desk frames into something a phone recorded: a hand that breathes, exposure that hunts, sensor noise, phone sharpening."""
import argparse
import json
import pathlib
import subprocess

import cv2
import numpy as np

W, H, FPS = 1080, 1920, 30


def drift(n: int, rng: np.random.Generator, parts) -> np.ndarray:
    t = np.arange(n) / FPS
    return sum(a * np.sin(2 * np.pi * (hz * rng.uniform(0.85, 1.15) * t + rng.uniform())) for hz, a in parts)


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("frames", type=pathlib.Path)
    p.add_argument("--cuts", type=pathlib.Path, required=True, help="JSON: {cuts: [frame], hits: [frame]}; the hand re-frames on cuts and flinches on hits")
    p.add_argument("--out", type=pathlib.Path, required=True)
    p.add_argument("--fire", type=pathlib.Path, help="folder from desk_fire.py; its frames replace the plain ones")
    p.add_argument("--seed", type=int, default=4)
    a = p.parse_args()
    files = sorted(a.frames.glob("[0-9]*.png"))
    if a.fire:
        files = [q if (q := a.fire / f.name).exists() else f for f in files]
    n = len(files)
    marks = json.loads(a.cuts.read_text())
    rng = np.random.default_rng(a.seed)
    slow, quick = ((0.23, 7.0), (0.61, 3.2)), ((1.9, 1.3), (4.3, 0.55), (8.7, 0.25))
    x, y = (drift(n, rng, slow) + drift(n, rng, quick) for _ in range(2))
    roll = drift(n, rng, ((0.19, 0.32), (0.7, 0.12), (3.1, 0.03)))
    zoom = 1.045 + drift(n, rng, ((0.13, 0.006), (0.4, 0.002)))
    gain = 1 + drift(n, rng, ((0.17, 0.012), (0.9, 0.004)))
    for c in marks["cuts"]:
        k = np.arange(n - c)
        fade = np.exp(-k / 9)
        x[c:] += rng.uniform(-9, 9) * fade
        y[c:] += rng.uniform(4, 11) * fade
        gain[c:] += rng.choice([-1, 1]) * 0.05 * np.exp(-k / 6)
    for c in marks["hits"]:
        k = np.arange(n - c)
        y[c:] += 3.4 * np.exp(-k / 2.6) * np.cos(k * 1.5)

    a.out.parent.mkdir(parents=True, exist_ok=True)
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", str(a.out)],
        stdin=subprocess.PIPE,
    )
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r2 = ((xx - W / 2) / (H / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2
    shade = (1 - 0.13 * r2)[..., None].astype(np.float32)
    grain = []
    for _ in range(12):  # a small pool, flipped and rolled for every frame
        fine = cv2.GaussianBlur(rng.standard_normal((H, W)).astype(np.float32), (0, 0), 0.7)[..., None] * 3.4
        grain.append(fine + cv2.resize(rng.standard_normal((H // 5, W // 5, 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR))
    for i, path in enumerate(files):
        src = cv2.imread(str(path.resolve()))
        up = src if src.shape[1] == W else cv2.resize(src, (W, H), interpolation=cv2.INTER_LANCZOS4)
        m = cv2.getRotationMatrix2D((W / 2, H / 2), roll[i], zoom[i])
        m[:, 2] += (x[i], y[i])
        img = cv2.warpAffine(up, m, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
        img += 0.35 * (img - cv2.GaussianBlur(img, (0, 0), 1.6))
        img *= gain[i] * shade
        light = np.clip(img.mean(2, keepdims=True) / 255, 0, 1)
        noise = grain[rng.integers(12)][:: rng.choice([-1, 1]), :: rng.choice([-1, 1])]
        img += np.roll(noise, rng.integers(H), 0) * (1.15 - 0.75 * light)
        enc.stdin.write(np.clip(img, 0, 255).astype(np.uint8).tobytes())
    enc.stdin.close()
    if enc.wait():
        raise SystemExit("encode failed")
    print(f"{n} frames to {a.out}")


if __name__ == "__main__":
    main()
