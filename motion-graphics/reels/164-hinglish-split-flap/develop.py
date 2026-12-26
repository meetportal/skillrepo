"""Linear pictures to finished frames: dusty air, bloom of the bulbs, colour, grain. python develop.py <in> <out dir or .mp4> [frames]"""
import json
import pathlib
import subprocess
import sys
from multiprocessing import Pool

import cv2
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parents[1] / "tools"), str(HERE)]
import flap_core as fc  # noqa: E402
import plan  # noqa: E402

cv2.setNumThreads(1)
_g = None
_e = HERE / "even.json"
EVEN = {int(k): v for k, v in json.loads(_e.read_text()).items()} if _e.exists() else {}


def grain():
    global _g
    if _g is None:
        r = np.random.default_rng(3)
        _g = [cv2.GaussianBlur(r.standard_normal((2048, 1208)).astype(np.float32), (0, 0), .75) for _ in range(3)]
        _g = [x / x.std() for x in _g]
    return _g


def film(x):
    """a soft filmic curve that keeps strong colours strong"""
    return np.clip(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0, 1)


def develop(p, f):
    a = np.load(p).astype(np.float32)
    im, z = a[..., :3], a[..., 3]
    if im.shape[1] != 1080:
        im, z = (cv2.resize(q, (1080, 1920), interpolation=cv2.INTER_LANCZOS4 if im.shape[1] > 700 else cv2.INTER_CUBIC) for q in (im, z))
        im = im.clip(0)
    t = f / plan.FPS
    L = plan.lamps(t)
    s = L["sour"]
    # air: smoke that takes the colour of the lamps that are on
    k = (1 - np.exp(-np.maximum(z - 2.2, 0) / 9.0))[..., None] * .55
    air = np.array([.050, .020, .034]) * (.25 + .9 * L["house"] + .4 * L["ceil"]) + np.array([.10, .006, .004]) * L["alarm"] * .8
    im = im * (1 - k * .6) + k * air.astype(np.float32)
    im = im * EVEN.get(f, 1.0) * (1 + .30 * plan.ease((t - 9.42) / .3) * (1 - plan.ease((t - 12.1) / .6)))      # the dark shot a little more open
    # bloom
    small = cv2.resize(im, (540, 960), interpolation=cv2.INTER_AREA)
    hot = np.minimum(np.maximum(small - 1.5, 0), 9)
    b = .55 * cv2.GaussianBlur(hot, (0, 0), 5) + .30 * cv2.GaussianBlur(hot, (0, 0), 18) + .16 * cv2.GaussianBlur(hot, (0, 0), 55)
    im = im + .55 * cv2.resize(b, (1080, 1920), interpolation=cv2.INTER_LINEAR)
    # sour: the colour goes off
    l = im @ np.array([.2126, .7152, .0722], np.float32)
    im = im * (1 + s * np.array([-.06, .04, -.38], np.float32))
    sat = 1.10 - .12 * s
    im = np.maximum(l[..., None] + (im - l[..., None]) * sat, 0) * 2 ** .10
    im = .18 * (im / .18) ** 1.10
    q = film(im) ** (1 / 2.2)
    y, x = np.mgrid[0:1920, 0:1080].astype(np.float32)
    q *= (1 - .20 * (np.hypot((x - 540) / 1100, (y - 900) / 1100)) ** 2.2)[..., None]
    g = grain()[f % 3]
    ox, oy = int(fc.h01("gx", f) * 127), int(fc.h01("gy", f) * 127)
    q += (g[oy:oy + 1920, ox:ox + 1080] * .011)[..., None] * (.35 + 1.3 * q * (1.15 - q))
    return (q.clip(0, 1) * 255 + .5).astype(np.uint8)


def one(a):
    p, f = a
    return develop(p, f)


if __name__ == "__main__":
    src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    fs = sorted(int(p.stem) for p in src.glob("*.npy"))
    jobs = [(src / f"{f:04d}.npy", f) for f in fs]
    if out.suffix == ".mp4":
        enc = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "5", "-pix_fmt", "yuv420p", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]
        p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", "30", "-i", "-", *enc, str(out)], stdin=subprocess.PIPE)
        with Pool(4) as pool:
            for x in pool.imap(one, jobs, 2):
                p.stdin.write(x.tobytes())
        p.stdin.close()
        raise SystemExit(p.wait())
    out.mkdir(parents=True, exist_ok=True)
    for j in jobs:
        if not (out / f"{j[1]:04d}.png").exists() or (out / f"{j[1]:04d}.png").stat().st_mtime < j[0].stat().st_mtime or "-f" in sys.argv:
            cv2.imwrite(str(out / f"{j[1]:04d}.png"), one(j)[..., ::-1])
