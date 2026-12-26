"""Pictures of a verdict stage film: stills, looks, drafts, the whole film.
  python tools/stage_film.py <id> --frames 0,30,45-60 [--passes 24] [--scale 1] [--out dir]
  python tools/stage_film.py <id> --part 0/4 [--passes 20]      one share of the film as png files, goes on where it stopped"""
import argparse
import os
import pathlib
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import cv2  # noqa: E402
import numpy as np  # noqa: E402

import stage_core as sc  # noqa: E402

OUT = sc.ROOT / "out/stage"


def grain(h, w, n):
    r = np.random.default_rng(1000 + n)
    g = r.normal(size=(h, w)).astype("f4")
    return cv2.GaussianBlur(g, (0, 0), 0.75) * 1.7


def develop(img, fog, film, n, expo=1.0):
    """light to picture: haze, glow of bright lamps, film curve, grade, vignette, grain"""
    h, w = img.shape[:2]
    g = film.spec.get("grade", {})
    x = np.nan_to_num(img[..., :3]) + cv2.GaussianBlur(cv2.resize(fog, (w, h), interpolation=cv2.INTER_CUBIC), (0, 0), 9 * w / 1080)
    x = x * float(g.get("exposure", 1.0)) * expo
    s = cv2.resize(np.minimum(x, 40), (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    hot = np.maximum(s - 0.9, 0)
    k = w / 1080
    gl = 0.050 * cv2.GaussianBlur(hot, (0, 0), 2.2 * k) + 0.030 * cv2.GaussianBlur(hot, (0, 0), 9 * k) + 0.018 * cv2.GaussianBlur(hot, (0, 0), 34 * k) * np.array([1.0, 0.72, 0.55], "f4")
    x = x + cv2.resize(gl, (w, h), interpolation=cv2.INTER_LINEAR) * float(g.get("glow", 1.0))
    # film curve on brightness-kept colours: highlights lose colour slowly, shadows stay deep
    M = np.array([[0.86, 0.10, 0.04], [0.07, 0.86, 0.07], [0.04, 0.10, 0.86]], "f4")
    x = np.maximum(x @ M.T, 0)
    a = np.log2(x + 2 ** -9)
    lo, hi = float(g.get("black", -7.2)), float(g.get("white", 4.0))
    u = np.clip((a - lo) / (hi - lo), 0, 1)
    c = float(g.get("contrast", 1.0))
    p = 0.62                                              # where middle grey sits on the scale
    s1 = 3.0 * c
    y = np.where(u < p, 0.47 * (np.maximum(u, 0) / p) ** (s1 * p / 0.47 * 0.62), 1 - 0.53 * ((1 - u) / (1 - p)) ** (s1 * (1 - p) / 0.53 * 0.80))
    m = y.mean(-1, keepdims=True)
    y = m + (y - m) * float(g.get("colour", 1.28))
    sh, hl = np.array(g.get("shadows", [-0.006, 0.0, 0.010]), "f4"), np.array(g.get("lights", [0.012, 0.0, -0.014]), "f4")
    y = y + sh * (1 - m) ** 2 * np.minimum(m * 12, 1) + hl * m
    yy, xx = np.mgrid[-1:1:h * 1j, -1:1:w * 1j].astype("f4")
    y = y * (1 - float(g.get("vignette", 0.22)) * np.clip(xx ** 2 * 0.45 + yy ** 2 * 0.75 - 0.25, 0, 1)[..., None])
    gr = grain(h, w, n)[..., None] * float(g.get("grain", 0.011)) * (0.35 + 1.0 * np.clip(1 - np.abs(m * 2 - 0.9), 0, 1))
    return (np.clip(y + gr, 0, 1) * 255 + 0.5).astype("u1")[..., ::-1]


def frames(s):
    r = []
    for p in s.split(","):
        a, _, b = p.partition("-")
        r += range(int(a), int(b or a) + 1)
    return r


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--frames")
    ap.add_argument("--part")
    ap.add_argument("--passes", type=int, default=20)
    ap.add_argument("--scale", type=float, default=1.0)
    ap.add_argument("--step", type=int, default=1)
    ap.add_argument("--out")
    ap.add_argument("--jpg", action="store_true")
    a = ap.parse_args()
    import stage_gl as gl
    t0 = time.time()
    film = sc.Film(a.id).load()
    w, h = int(round(gl.W * a.scale / 4) * 4), int(round(gl.H * a.scale / 4) * 4)
    R = gl.Renderer(film.pack, w, h, 1024 if a.scale > 0.6 else 640)
    out = pathlib.Path(a.out) if a.out else OUT / a.id / ("stills" if a.frames else "frames")
    out.mkdir(parents=True, exist_ok=True)
    total = round(film.duration * sc.FPS)
    todo = frames(a.frames) if a.frames else list(range(0, total, a.step))
    if a.part:
        i, n = map(int, a.part.split("/"))
        todo = todo[i::n]
        todo = [f for f in todo if not (out / f"{f:04d}.{'jpg' if a.jpg else 'png'}").exists()]
    print(f"ready in {time.time() - t0:.1f} s, {len(film.pack['draws'])} shapes, {film.pack['count']} objects, {len(todo)} pictures", flush=True)
    for f in todo:
        t = time.time()
        q = film.frame(f)
        img, fog = R.frame(q, q["passes"] or a.passes if a.scale == 1 else a.passes)
        p = develop(img, fog, film, f, q["exposure"])
        name = out / f"{f:04d}.{'jpg' if a.jpg else 'png'}"
        tmp = name.with_suffix(f".tmp{os.getpid()}{name.suffix}")
        cv2.imwrite(str(tmp), p, [cv2.IMWRITE_JPEG_QUALITY, 94] if a.jpg else [cv2.IMWRITE_PNG_COMPRESSION, 2])
        tmp.replace(name)
        print(f"{f} {time.time() - t:.2f} s", flush=True)


if __name__ == "__main__":
    main()
