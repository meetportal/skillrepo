"""Developer step: x-ray frames, the scan bar over real frames, graphics, grade. Writes out/xray/<id>/frames/f0000.jpg one by one, resumable."""
import argparse
import hashlib
import json
import math
import multiprocessing as mp
import os
import pathlib
import subprocess
import sys
import time

for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "NUMBA_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(k, "1")
import cv2  # noqa: E402
import numpy as np  # noqa: E402

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import xray_core as xc  # noqa: E402
import xray_props as xp  # noqa: E402
import xray_ray as xr  # noqa: E402

cv2.setNumThreads(1)
W, H, FPS = xc.W, xc.H, xc.FPS
CH = {m: i for i, m in enumerate(xc.MATTER)}


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.power(x, 1 / 2.4) - 0.055)


def lin(x):
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


_LUT = lin(np.arange(256) / 255).astype(np.float32)


def draws(f, scene, t, only=None, skip=()):
    """what the ray counter must add up at second t"""
    out = []
    for th in scene.things:
        if not th.xray or not th.visible(t) or th in skip or (only is not None and th not in only):
            continue
        m = th.world(t)
        name, amount, dens = th.tint(t)
        k = (th.prop, id(th.args))
        if k not in _MESH:                                             # reading the cache is slow, do it once
            _MESH[k] = xp.cached(th.prop, th.args, f)
        for p in _MESH[k]:
            solid = p["solid"] >= 0
            w = (p["solid"] if solid else 1.0) * dens
            a = amount if name else 0.0
            out.append(dict(v=p["v"], n=p["n"], t=p["t"], m=m, solid=solid, skin=p["skin"], ch=CH[p["matter"]], w=w * (1 - a), ch2=CH[name] if name else 0, w2=w * a * 0.9))
    return out


_MESH = {}
JIT = [((i * 0.754877666 + 0.13) % 1 - 0.5, (i * 0.569840291 + 0.37) % 1 - 0.5) for i in range(64)]


def through(f, s, frame, scene, subs=8, shutter=0.5, plane=None, keep=0, only=None, skip=(), size=(W, H), cam=None):
    """optical depth of the scene in this frame"""
    buf = np.zeros((size[1], size[0], 6), np.float32)
    for i in range(subs):
        off = ((i + 0.5) / subs - 0.5) * shutter
        t = (frame + off) / FPS
        c = cam or f.camera(frame, off)
        b = xc.basis(c)
        ds = draws(f, scene, t, only, skip)
        pl = plane(t) if plane else None
        xr.count(ds, b, c["eye"], size, size[0] / W, JIT[i], pl, keep, near=0.004, buf=buf)
    return np.maximum(buf / subs, 0)


def scan_x(s, t):
    return xc.track(s["scan"], t)


_GRAIN = {}


def grain(frame, w, h):
    """quantum noise: fewer rays, more noise. A few tiles that take turns, soft enough for the encoder"""
    if (w, h) not in _GRAIN:
        rng = np.random.default_rng(7)
        g = []
        for _ in range(6):
            n = cv2.GaussianBlur(rng.standard_normal((h, w)).astype(np.float32), (0, 0), 0.9 * w / W + 0.2)
            g.append(n / n.std())
        col = cv2.GaussianBlur(rng.standard_normal((1, w)).astype(np.float32), (0, 0), 0.8)
        _GRAIN[(w, h)] = (g, col / col.std())
    g, col = _GRAIN[(w, h)]
    return g[frame % 6], col


def lamp(w, h, cx=0.42, cy=0.36, r=0.95):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot((x / w - cx) * w / h, y / h - cy) / r
    return 1 / (1 + (1.15 * d) ** 2.6)


_LAMP = {}


def bloom(img, amount, px=26, over=0.75):
    if amount <= 0:
        return img
    small = cv2.resize(np.maximum(0, img - over), None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(small, (0, 0), px / 4) + 0.6 * cv2.GaussianBlur(small, (0, 0), px)
    return img + amount * cv2.resize(g, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_LINEAR)


def xray_picture(f, s, frame, buf, t):
    """the scanner picture in linear light, white or black mood"""
    h, w = buf.shape[:2]
    buf = xr.crisp(buf, 2.2 * w / W, s.get("crisp", 0.55))
    m = xc.mood(s, t)
    if (w, h) not in _LAMP:
        _LAMP[(w, h)] = lamp(w, h)
    L = _LAMP[(w, h)][..., None]
    tone = np.array(xc.track(s.get("paper", (0.93, 0.955, 0.97)), t), np.float32)
    g, col = grain(frame, w, h)
    out = 0
    if m < 1:
        p = xr.positive(buf, tone, s.get("power", 1.0)) * (0.60 + 0.42 * L)
        p = p * (1 + 0.012 * col[..., None]) + (0.003 + 0.009 * np.sqrt(np.clip(p, 0, 1))) * g[..., None] * s.get("noise", 1.0)
        out = out + (1 - m) * p
    if m > 0:
        n = xr.negative(buf, s.get("power", 1.0) * s.get("glow", 1.0), s.get("base", (0.004, 0.008, 0.014)))
        n = n * (0.72 + 0.45 * L) + 0.006 * L * np.array(s.get("haze", (0.25, 0.55, 1.0)), np.float32)
        n = bloom(n, s.get("bloom", 0.35), 24 * w / W, 0.45)
        n = n * (1 + 0.02 * col[..., None]) + (0.0004 + 0.010 * np.sqrt(np.clip(n, 0, 1))) * g[..., None] * s.get("noise", 1.0)
        out = out + m * n
    return np.maximum(out, 0).astype(np.float32)


def real(f, s, a, frame, layer, size):
    """a traced frame in linear light"""
    k = a if s.get("still") else frame
    p = xc.OUT / f.id / "trace" / s["name"] / f"{layer}{k - a:04d}.png"
    img = cv2.imread(str(p))
    if img is None:
        raise SystemExit(f"missing {p}: run trace")
    if (img.shape[1], img.shape[0]) != size:
        img = cv2.resize(img, size, interpolation=cv2.INTER_AREA if img.shape[1] > size[0] else cv2.INTER_CUBIC)
    return _LUT[img[:, :, ::-1]]


def bar(img, x, width=5.0, gain=1.0, colour=(0.75, 0.95, 1.0), lean=0.0, y0=0.0, y1=1.0):
    """the light of the scan bar: a thin core, a halo, a wide breath. x may differ from top to bottom (lean)"""
    h, w = img.shape[:2]
    k = w / W
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    xs = x + lean * (yy - 0.5)
    d = np.abs(np.arange(w, dtype=np.float32)[None] - xs)
    a = np.clip((yy - y0) / 0.02, 0, 1) * np.clip((y1 - yy) / 0.02, 0, 1)
    c = (1.5 * np.exp(-(d / (width * k)) ** 2) + 0.42 * np.exp(-d / (22 * k)) + 0.10 * np.exp(-d / (120 * k))) * a * gain
    return img + c[..., None] * np.array(colour, np.float32)


def grade(img, s, frame, t):
    img = img * xc.track(s.get("exposure", 1.0), t)
    img = img / (1 + np.maximum(0, img - 0.82) * 0.75) if s["kind"] != "xray" else np.minimum(img, 1.0 + 0 * img)
    return srgb(img)


def frame_image(f, frame, subs=8, size=(W, H)):
    s, a, b = f.shot_at(frame)
    t = frame / FPS
    kind, sc = s["kind"], s["scene"]
    if kind == "xray":
        pl = None
        keep = 0
        if s.get("scan"):
            keep = s.get("keep", -1)
            pl = lambda q: ((1, 0, 0), scan_x(s, q))  # noqa: E731
        buf = through(f, s, frame, sc, subs, s.get("shutter", 0.5), pl, keep, size=size)
        img = xray_picture(f, s, frame, buf, t)
    elif kind == "trace":
        img = real(f, s, a, frame, "full", size)
    else:                                                               # split: the real thing on one side of the bar, its inside on the other
        full, clean = real(f, s, a, frame, "full", size), real(f, s, a, frame, "clean", size)
        keep = s.get("keep", -1)
        c = f.camera(frame)
        who = [k for th in s["inside"] for k in sc.kids(th)]
        buf = through(f, s, frame, sc, subs, 0.0 if s.get("still") else 0.5, None, 0, only=who, size=size)
        buf = xr.crisp(buf, 2.2 * size[0] / W, 0.55)
        m = xc.mood(s, t)
        power = s.get("power", 1.0)
        dark = clean * xr.positive(buf, (1, 1, 1), power)
        glow = clean * np.exp(-0.75 * buf.sum(2, keepdims=True) * power) * 0.6 + bloom(xr.negative(buf, power, (0, 0, 0)), 0.3, 24 * size[0] / W, 0.45)
        ray = dark * (1 - m) + glow * m
        sx = scan_x(s, t)
        front = s.get("front", -0.14)
        p0, p1 = xc.project(c, (sx, front, s.get("z", (0.0, 0.8))[0])), xc.project(c, (sx, front, s.get("z", (0.0, 0.8))[1]))
        k = size[0] / W
        yy = np.arange(size[1], dtype=np.float32) / k
        xs = p0[0] + (p1[0] - p0[0]) * (yy - p0[1]) / (p1[1] - p0[1] + 1e-9)
        side = (np.arange(size[0], dtype=np.float32)[None] / k - xs[:, None]) * keep
        mask = np.clip(side / 3 + 0.5, 0, 1)[..., None]
        img = full * (1 - mask) + ray * mask
        g = xc.track(s.get("bar", 1.0), t)
        if g > 0:
            on = np.clip(full.mean(2, keepdims=True) * 3, 0.15, 1)      # the bar lights what it passes
            d = np.abs(side)[..., None]
            img = img + full * (np.exp(-d / 60) * 1.8 * g) * (1 - mask) * on
            lean = (xs[-1] - xs[0]) * k
            img = bar(img, float(xs[len(xs) // 2]) * k, 4.5, g, s.get("bar_colour", (0.75, 0.95, 1.0)), lean)
    if s["kind"] != "xray":
        gr = grain(frame, *size)[0]
        img = np.maximum(0, img + (0.0016 + 0.012 * np.sqrt(np.clip(img, 0, 1))) * gr[..., None])
    hook = getattr(f, "develop", None)                                  # a film may add its own last touch
    if hook:
        img = hook(f, s, frame, img)
    out = grade(img, s, frame, t)
    return (np.clip(out, 0, 1)[:, :, ::-1] * 255 + 0.5).astype(np.uint8)


_F = None


def _init(fid):
    global _F
    _F = xc.load(fid)


def _one(job):
    i, dst, subs, size, q = job
    t0 = time.time()
    img = frame_image(_F, i, subs, size)
    tmp = str(dst) + ".part.jpg"
    cv2.imwrite(tmp, img, [cv2.IMWRITE_JPEG_QUALITY, q, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
    os.replace(tmp, dst)
    return i, time.time() - t0


def warm(f):
    """build every prop once, in this process (Blender)"""
    for sc in f.scenes.values():
        for th in sc.things:
            if th.xray:
                xp.cached(th.prop, th.args, f)


def main():
    ap = argparse.ArgumentParser(description="Develop an x-ray film")
    ap.add_argument("id")
    ap.add_argument("--frames", help="0,45,90-99,120-200:10")
    ap.add_argument("--shot", help="only this shot")
    ap.add_argument("--out", help="folder for stills")
    ap.add_argument("--scale", type=float, default=1.0)
    ap.add_argument("--subs", type=int, default=8)
    ap.add_argument("--jobs", type=int, default=4)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--video", action="store_true", help="write raw.mp4 from all frames")
    a = ap.parse_args()
    f = xc.load(a.id)
    n = round(f.duration * FPS)
    fr = xc.frames_arg(a.frames, n)
    if a.shot:
        s0 = [(x, y) for s, x, y in f.spans() if s["name"] in a.shot.split(",")]
        fr = [i for i in fr if any(x <= i < y for x, y in s0)]
    dst = pathlib.Path(a.out) if a.out else xc.OUT / a.id / "frames"
    dst.mkdir(parents=True, exist_ok=True)
    warm(f)
    size = (int(W * a.scale) // 2 * 2, int(H * a.scale) // 2 * 2)
    jobs = [(i, dst / f"f{i:04d}.jpg", a.subs, size, 97) for i in fr if a.force or a.out or not (dst / f"f{i:04d}.jpg").exists()]
    t0 = time.time()
    if jobs:
        with mp.get_context("spawn").Pool(min(a.jobs, len(jobs)), _init, (a.id,)) as pool:
            tot = 0
            for k, (i, sec) in enumerate(pool.imap_unordered(_one, jobs)):
                tot += sec
                if k % 25 == 0 or a.out:
                    print(f"frame {i} {sec:.1f}s", flush=True)
        print(f"{len(jobs)} frames in {time.time() - t0:.0f} s, {tot / len(jobs):.1f} s each on one core")
    if a.video:
        raw = xc.OUT / a.id / "raw.mp4"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", "30", "-i", str(dst / "f%04d.jpg"), "-c:v", "libx264", "-preset", "fast", "-crf", "10", "-pix_fmt", "yuv444p",
                        "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709", str(raw)], check=True)
        print(raw)


if __name__ == "__main__":
    main()
