"""From linear frames to a picture: exposure, a film curve, a little bloom, vignette, grain that lives. Never crushed, never clipped.
  python tools/tower_grade.py <id> [--stills] [--size 1080] [--frames ...]     raw.mp4, or png stills"""
import argparse
import pathlib
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

import cv2
import numpy as np
import OpenEXR

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import tower_core as tc  # noqa: E402

LOOK = {"exposure": 0.0, "contrast": 1.0, "saturation": 1.0, "white": [1.0, 1.0, 1.0], "bloom": 0.05, "vignette": 0.22, "grain": 0.016, "black": 0.012}


def read(p):
    return OpenEXR.File(str(p)).channels()["RGB"].pixels[..., :3].astype(np.float32)


def curve(x, contrast=1.0):
    """a filmic shoulder and a soft toe, middle grey stays middle grey"""
    a = 1.45 * contrast
    b, c = 0.18, 0.30                                  # 0.18 in, linear 0.30**... out below in display values
    g = 0.45
    x = np.maximum(x, 0)
    k = (x / b) ** a
    top = 1.0
    mid = g                                            # display value of middle grey
    s = (top / mid - 1)
    return top * k / (k + s)


def grade(rgb, L, f, small=False):
    h, w = rgb.shape[:2]
    x = np.nan_to_num(rgb, nan=0, posinf=50) * (2.0 ** L["exposure"]) * np.array(L["white"], np.float32)
    if L["bloom"]:
        s = cv2.resize(np.minimum(x, 12), (w // 4, h // 4), interpolation=cv2.INTER_AREA)
        glow = 0.6 * cv2.GaussianBlur(s, (0, 0), w / 4 * 0.012) + 0.4 * cv2.GaussianBlur(s, (0, 0), w / 4 * 0.05)
        x = x + (cv2.resize(glow, (w, h), interpolation=cv2.INTER_LINEAR) - x) * L["bloom"]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = ((xx / w - 0.5) / 0.75) ** 2 + ((yy / h - 0.46) / 0.72) ** 2
    x = x * (1 - L["vignette"] * np.clip(d, 0, 1.3) ** 1.3)[..., None]
    # bright colours go pale the way film does: a part of the curve is taken on the brightness, a part on each colour
    lum = np.maximum(x @ np.array([0.2126, 0.7152, 0.0722], np.float32), 1e-6)[..., None]
    per = curve(x, L["contrast"])
    yl = curve(lum, L["contrast"])
    lin = lambda v: v ** 2.2  # noqa: E731
    keep = np.clip(lin(yl) * x / lum, 0, 1) ** (1 / 2.2)
    y = 0.55 * per + 0.45 * keep
    g = y.mean(-1, keepdims=True)
    y = g + (y - g) * L["saturation"]
    y = L["black"] + (0.992 - L["black"]) * y
    if L["grain"]:
        r = np.random.default_rng(1000 + f)
        n = r.standard_normal((h, w), np.float32)
        n = cv2.GaussianBlur(n, (0, 0), 0.75) * 2.0 + 0.35 * r.standard_normal((h, w), np.float32)
        c = np.stack([cv2.GaussianBlur(r.standard_normal((h, w), np.float32), (0, 0), 1.0) for _ in range(3)], -1)
        y = y + (n[..., None] + 0.6 * c) * L["grain"] * (0.35 + 1.0 * np.sqrt(np.clip(4 * g * (1 - g), 0, 1)) * 0.65)
    return np.clip(y, 0, 1)


# ---------------------------------------------------------------- steady over time

class Steady:
    """Few samples leave faint patches that differ from frame to frame. The neighbours in the same shot are moved onto a frame along the motion seen
    in the picture and averaged in wherever they agree with it; where they do not (fast blocks, new parts), the frame stays as it is."""

    def __init__(self, film, files, reach=2):
        import threading
        self.film, self.files, self.reach, self.keep, self.lock = film, files, reach, {}, threading.Lock()

    def get(self, n):
        with self.lock:
            if n not in self.keep:
                x = read(self.files[n])
                y = np.log2(np.maximum(x, 0) * 8 + 0.06)
                g = ((y.mean(-1) + 4.1) / 10 * 255).clip(0, 255).astype(np.uint8)
                self.keep[n] = (x, y, cv2.createCLAHE(3.0, (8, 8)).apply(g))
                for k in [k for k in self.keep if k < n - 16]:
                    del self.keep[k]
            return self.keep[n]

    def frame(self, n):
        x, y, g = self.get(n)
        s = self.film.shot_at(n / tc.FPS)
        h, w = g.shape
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        acc, tot = y.copy(), np.ones((h, w), np.float32)
        dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
        for k in range(-self.reach, self.reach + 1):
            m = n + k
            if k == 0 or m not in self.files or not s["f0"] <= m < s["f1"] or self.film.run_at(m / tc.FPS) is not self.film.run_at(n / tc.FPS):
                continue
            _, y2, g2 = self.get(m)
            fl = dis.calc(g, g2, None)
            z = cv2.remap(y2, xx + fl[..., 0], yy + fl[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
            # agreement is judged on a small neighbourhood, so noise is averaged but a real change is not
            d = np.abs(cv2.blur(z - y, (5, 5))).max(-1) + 0.35 * np.abs(z - y).max(-1)
            inside = (xx + fl[..., 0] > 1) & (xx + fl[..., 0] < w - 2) & (yy + fl[..., 1] > 1) & (yy + fl[..., 1] < h - 2)
            q = np.exp(-(d / 0.11) ** 2) * inside
            acc += z * q[..., None]
            tot += q
        return (2 ** (acc / tot[..., None]) - 0.06) / 8


def look_of(film):
    """the look of the place, then of the film; `grade` may also be a list with times"""
    import json
    f = film.out / "look.json"
    L = {**LOOK, **(json.loads(f.read_text()) if f.exists() else {})}
    g = film.spec.get("grade", {})
    return L, g


def at(film, L, g, f):
    if isinstance(g, dict):
        return {**L, **g}
    out = dict(L)
    for e in g:
        t0, s = film.when(e["at"]), e.get("secs", 0)
        t = f / tc.FPS
        if t < t0 - 1e-6:
            break
        u = 1.0 if s <= 0 else tc.smooth((t - t0) / s, "inout")
        for k, v in e["set"].items():
            out[k] = [a + (b - a) * u for a, b in zip(out[k], v)] if isinstance(v, list) else out[k] + (v - out[k]) * u
    return out


def main():
    a = argparse.ArgumentParser()
    a.add_argument("id")
    a.add_argument("--stills", action="store_true")
    a.add_argument("--size", type=int, default=1080)
    a.add_argument("--folder")
    a.add_argument("--frames")
    a.add_argument("--out")
    a = a.parse_args()
    film = tc.Film(a.id)
    src = pathlib.Path(a.folder) if a.folder else film.out / ("frames" if a.size == tc.W else f"frames{a.size}")
    L, g = look_of(film)
    files = sorted(src.glob("[0-9]*.exr"))
    if a.frames:
        import tower_film
        want = set(tower_film.frames_of(a.frames, film.frames))
        files = [f for f in files if int(f.stem) in want]

    steady = Steady(film, {int(p.stem): p for p in sorted(src.glob("[0-9]*.exr"))}, 0 if a.stills and a.size != tc.W else 2)

    def one(p):
        n = int(p.stem)
        x = steady.frame(n)
        y = grade(x, at(film, L, g, n), n)
        return n, (y * 255 + np.random.default_rng(n).random(y.shape, np.float32)).clip(0, 255).astype(np.uint8)
    if a.stills:
        out = pathlib.Path(a.out) if a.out else film.out / "stills"
        out.mkdir(parents=True, exist_ok=True)
        for p in files:
            n, y = one(p)
            cv2.imwrite(str(out / f"{n:05}.png"), y[..., ::-1])
            print(out / f"{n:05}.png")
        return
    have = [int(p.stem) for p in files]
    step = have[1] - have[0] if len(have) > 1 else 1
    missing = [f for f in range(0, film.frames, step) if f not in set(have)]
    if missing:
        raise SystemExit(f"{len(missing)} frames are missing, the first is {missing[0]}: run tools/tower.sh film {a.id} again")
    h, w = read(files[0]).shape[:2]
    out = pathlib.Path(a.out) if a.out else film.out / ("raw.mp4" if a.size == tc.W else f"raw{a.size}.mp4")
    tmp = out.with_name("tmp-" + out.name)
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(tc.FPS / step), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-r", str(tc.FPS),
                           "-c:v", "libx264", "-preset", "fast", "-crf", "11", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", str(tmp)], stdin=subprocess.PIPE)
    with ThreadPoolExecutor(4) as ex:
        for i in range(0, len(files), 16):
            for _, y in ex.map(one, files[i:i + 16]):
                ff.stdin.write(y.tobytes())
    ff.stdin.close()
    if ff.wait():
        raise SystemExit("ffmpeg failed")
    tmp.rename(out)
    print(out)


if __name__ == "__main__":
    main()
