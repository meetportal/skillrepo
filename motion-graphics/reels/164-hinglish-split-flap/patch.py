"""Take single tokens out of finished frames: render only the patch around them and lay it in with a soft edge.
python patch.py <tokens before> <finished frames> <out> <token,token> [--part k/n]"""
import pathlib
import sys

import cv2
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import plan as P  # noqa: E402
import render as R  # noqa: E402

old, src, out = np.load(sys.argv[1]), pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3])
gone = [int(x) for x in sys.argv[4].split(",")]
k, n = map(int, sys.argv[5].split("/")) if len(sys.argv) > 5 else (0, 1)
out.mkdir(exist_ok=True, parents=True)
L, t0, rate = old["loc"], float(old["t0"]), float(old["rate"])
HALF, FE = 84, 20
film = R.Film(2)
jobs = []
for f in range(P.N):
    t = f / P.FPS
    for i in gone:
        if t + .5 / 30 < old["born"][i]:
            continue
        q = []
        for tt in (t, t + .5 / 30):
            j = np.clip((tt - t0) * rate, 0, len(L) - 1)
            a = int(j)
            p = L[a, i] + (L[min(a + 1, len(L) - 1), i] - L[a, i]) * (j - a)
            q.append(P.project(P.camera(P.shot_of(f), t), p))
        q = np.array(q)
        c = q.mean(0)
        h = HALF + int(np.abs(q[1] - q[0]).max() / 2)
        x0, x1, y0, y1 = max(0, int(c[0]) - h), min(1080, int(c[0]) + h), max(0, int(c[1]) - h), min(1920, int(c[1]) + h)
        if x1 - x0 > 24 and y1 - y0 > 24:
            jobs.append((f, i, x0, x1, y0, y1))
print(len(jobs), "patches", flush=True)
r = film.sc.render
for f in sorted({j[0] for j in jobs})[k::n]:
    p = out / f"{f:04d}.npy"
    if p.exists():
        continue
    im = np.load(src / p.name).astype(np.float32)
    film.pose(f, 1.0)
    for (_, i, x0, x1, y0, y1) in [j for j in jobs if j[0] == f]:
        r.use_border = r.use_crop_to_border = True
        r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0 / 1080, x1 / 1080, 1 - y1 / 1920, 1 - y0 / 1920
        x = film.shoot(24, .02)
        h, w = x.shape[:2]
        if abs(h - (y1 - y0)) > 1 or abs(w - (x1 - x0)) > 1:
            raise SystemExit(f"patch size {x.shape} for {x0, x1, y0, y1}")
        x = x[: y1 - y0, : x1 - x0]
        h, w = x.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w]
        d = np.minimum.reduce([np.where(x0 > 0, xx, 999), np.where(x1 < 1080, w - 1 - xx, 999), np.where(y0 > 0, yy, 999), np.where(y1 < 1920, h - 1 - yy, 999)])
        m = np.clip(d / FE, 0, 1).astype(np.float32)[..., None]
        im[y0:y0 + h, x0:x0 + w] = im[y0:y0 + h, x0:x0 + w] * (1 - m) + x * m
    with open(p.with_suffix(".tmp"), "wb") as fh:
        np.save(fh, im.astype(np.float16))
    p.with_suffix(".tmp").rename(p)
    print("patched", f, flush=True)
