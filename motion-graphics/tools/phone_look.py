"""Turn desk frames into something a phone recorded: a hand that breathes, exposure that hunts, sensor noise, phone sharpening."""
import argparse
import json
import multiprocessing
import pathlib
import subprocess

import cv2
import numpy as np
from scipy.interpolate import PchipInterpolator

W, H, FPS = 1080, 1920, 30
_frame = None


def _one(i: int) -> bytes:
    return _frame(i)


def drift(n: int, rng: np.random.Generator, parts) -> np.ndarray:
    t = np.arange(n) / FPS
    return sum(a * np.sin(2 * np.pi * (hz * rng.uniform(0.85, 1.15) * t + rng.uniform())) for hz, a in parts)


def path(n: int, keys, cuts) -> np.ndarray:
    """The planned move, (frames, 3): scale, and the point of the picture that is in the middle. Every shot has its own keys [frame, scale, x, y]."""
    out = np.tile(np.array([1.045, 0.5, 0.5]), (n, 1))
    edges = [0, *cuts, n]
    for a, b in zip(edges, edges[1:]):
        k = np.array([q for q in keys if a <= q[0] < b or (q[0] == b == n)], float)
        if len(k):
            f = np.clip(np.arange(a, b), k[0, 0], k[-1, 0])
            out[a:b] = PchipInterpolator(k[:, 0], k[:, 1:])(f) if len(k) > 1 else k[0, 1:]
    return out


def whip(n: int, whips) -> np.ndarray:
    """Picture offset of a hand that swings to the next shot, (frames, 2) in widths. whips: [cut frame, x, y], the way the camera goes."""
    out = np.zeros((n, 2))
    for c, dx, dy in whips:
        for f in range(max(0, c - 6), min(n, c + 9)):
            u = -(((f - c + 7) / 7) ** 3) if f < c else (1 - (f - c + 1) / 10) ** 3
            out[f] += np.array((dx, dy)) * 1.25 * u
    return out


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("frames", type=pathlib.Path)
    p.add_argument("--cuts", type=pathlib.Path, required=True, help="JSON: {cuts: [frame], hits: [frame]}; the hand re-frames on cuts and flinches on hits")
    p.add_argument("--out", type=pathlib.Path, required=True)
    p.add_argument("--fire", type=pathlib.Path, help="folder from desk_fire.py; its frames replace the plain ones")
    p.add_argument("--bare", type=pathlib.Path, help="picture of the empty desk, for what a whip pan passes over")
    p.add_argument("--seed", type=int, default=4)
    p.add_argument("--jobs", type=int, default=5)
    p.add_argument("--only", help="first-last: just these frames, to look at a move")
    a = p.parse_args()
    cv2.setNumThreads(1)  # its thread pool does not survive a fork; the frames are shared out below instead
    files = sorted(a.frames.glob("[0-9]*.png"))
    if a.fire:
        files = [q if (q := a.fire / f.name).exists() else f for f in files]
    n = len(files)
    marks = json.loads(a.cuts.read_text())
    rng = np.random.default_rng(a.seed)
    slow, quick = ((0.23, 7.0), (0.61, 3.2)), ((1.9, 1.3), (4.3, 0.55), (8.7, 0.25))
    x, y = (drift(n, rng, slow) + drift(n, rng, quick) for _ in range(2))
    roll = drift(n, rng, ((0.19, 0.32), (0.7, 0.12), (3.1, 0.03)))
    plan, swing = path(n, marks.get("camera", []), marks["cuts"]), whip(n, marks.get("whips", [])) * W
    zoom = plan[:, 0] + drift(n, rng, ((0.13, 0.006), (0.4, 0.002)))
    gain = 1 + drift(n, rng, ((0.17, 0.012), (0.9, 0.004)))
    for c in marks["cuts"]:
        k = np.arange(n - c)
        fade = np.exp(-k / 9)
        x[c:] += rng.uniform(-9, 9) * fade
        y[c:] += rng.uniform(4, 11) * fade
        gain[c:] += rng.choice([-1, 1]) * 0.05 * np.exp(-k / 6)
    for c, much in [(c, 3.4) for c in marks["hits"]] + [(c, 13) for c in marks.get("slams", [])]:
        k = np.arange(n - c)
        y[c:] += much * np.exp(-k / 2.6) * np.cos(k * 1.5)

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
    bare = cv2.imread(str(a.bare)) if a.bare else None
    turns = {c for c, _, _ in marks.get("whips", [])}

    def frame(i: int) -> bytes:
        dice = np.random.default_rng((a.seed, i))
        src = cv2.imread(str(files[i].resolve()))
        big = src.shape[1] / W  # frames may be larger than the picture, so that a push in stays sharp
        s, (px, py) = zoom[i] / big, plan[i, 1:]
        spare = 0.5 - 0.5 / zoom[i]  # the middle can only go as far as the frame reaches, less a little for the shaking hand
        px = np.clip(px, 0.5 - spare + 0.016, 0.5 + spare - 0.016) if spare > 0.016 else 0.5
        py = np.clip(py, 0.5 - spare + 0.01, 0.5 + spare - 0.01) if spare > 0.01 else 0.5
        if s < 0.92:
            src = cv2.GaussianBlur(src, (0, 0), 0.42 / s)
        c, d = np.cos(np.radians(roll[i])) * s, np.sin(np.radians(roll[i])) * s
        cx, cy = px * src.shape[1], py * src.shape[0]
        m = np.array([[c, d, W / 2 - c * cx - d * cy + x[i] + swing[i, 0]], [-d, c, H / 2 + d * cx - c * cy + y[i] + swing[i, 1]]])
        fast = np.abs(swing[min(i + 1, n - 1)] - swing[i]) if i + 1 not in turns else np.abs(swing[i] - swing[i - 1])
        if bare is not None and np.abs(swing[i]).max() > 2:  # beyond the edge of the shot there is only desk
            wood = cv2.warpAffine(cv2.resize(bare, src.shape[1::-1]), m, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
            inside = cv2.warpAffine(np.full(src.shape[:2], 255, np.uint8), m, (W, H))
            inside = cv2.GaussianBlur(cv2.erode(inside, np.ones((25, 25), np.uint8)), (0, 0), 7).astype(np.float32)[..., None] / 255
            img = cv2.warpAffine(src, m, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE) * inside + wood * (1 - inside)
        else:
            img = cv2.warpAffine(src, m, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
        if fast.max() > 3:
            for _ in range(2):
                img = cv2.blur(img, (int(fast[0] * 0.5) | 1, int(fast[1] * 0.5) | 1))
        img += 0.35 * (img - cv2.GaussianBlur(img, (0, 0), 1.6))
        img *= gain[i] * shade
        light = np.clip(img.mean(2, keepdims=True) / 255, 0, 1)
        noise = grain[dice.integers(12)][:: dice.choice([-1, 1]), :: dice.choice([-1, 1])]
        img += np.roll(noise, dice.integers(H), 0) * (1.15 - 0.75 * light)
        return np.clip(img, 0, 255).astype(np.uint8).tobytes()

    global _frame
    _frame = frame
    lo, hi = map(int, a.only.split("-")) if a.only else (0, n - 1)
    todo = range(lo, min(hi, n - 1) + 1)
    with multiprocessing.get_context("fork").Pool(a.jobs) as pool:
        for data in pool.imap(_one, todo, chunksize=2):
            enc.stdin.write(data)
    enc.stdin.close()
    if enc.wait():
        raise SystemExit("encode failed")
    print(f"{len(todo)} frames to {a.out}")


if __name__ == "__main__":
    main()
