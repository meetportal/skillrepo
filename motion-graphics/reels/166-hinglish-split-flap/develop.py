"""Put the pictures of reel 166 together: lamps mixed per frame, flaps, moving things, lens, hand, grain.
  develop.py <quality> frames 0,10,20-30 [out dir]  |  develop.py <quality> part k/n"""
import math
import pathlib
import subprocess
import sys

import cv2
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path[:0] = [str(HERE), str(ROOT / "tools")]
import plan  # noqa: E402
from grade import develop  # noqa: E402

OUT = ROOT / "out/flap/166-hinglish-split-flap"
W, H = 1080, 1920
cv2.setNumThreads(1)


def hand(t, seed, k):
    n = lambda q, *fr: sum(math.sin(2 * math.pi * (f * t + plan.h01(seed, q, i))) * a for i, (f, a) in enumerate(fr))  # noqa: E731
    lo = ((0.17, 1.0), (0.39, 0.5), (0.83, 0.2))
    return 4.5 * k * n("x", *lo), 4.0 * k * n("y", *lo), 0.10 * k * n("r", *lo)


def kick(s, f):
    """the case trembles when a flap that matters comes down"""
    y = 0.0
    for l in LANDS:
        d = (f / 30 - l)
        if 0 <= d < 0.4:
            y += s.get("kick", 0) * math.exp(-d * 13) * math.sin(d * 68)
    return y


SOL = plan.solve()
LANDS = [x["at"] - 1e-3 for x in SOL["lands"]]
LANDS += [plan.F["myth1"] / 30]


class Dev:
    def __init__(self, q):
        self.d = OUT / (q if q.startswith("d") and q != "draft" else f"cine_{q}")
        self.id = None

    def load(self, s):
        if self.id == s["id"]:
            return
        self.id = s["id"]
        self.plate = self.rest = None
        d = self.d / s["id"]
        if "view" in s:
            z = np.load(d / "plate.npz")
            self.box = tuple(int(x) for x in z["rbox"])
            self.plate = {k: z[k].astype(np.float32) for k in z.files if k != "rbox"}
            self.rest = {}
            for p in d.glob("rest_*.npz"):
                r = np.load(p)
                self.rest[str(r["rk"])] = {k: r[k].astype(np.float32) for k in r.files if k != "rk"}
            x0, y0, x1, y1 = self.box
            h, w = y1 - y0, x1 - x0
            e = max(3, int(w * 0.012))
            yy, xx = np.mgrid[0:h, 0:w]
            H0, W0 = next(iter(self.plate.values())).shape[:2]
            m = np.full((h, w), 1e9, np.float32)
            for on, dist in ((x0 > 0, xx), (y0 > 0, yy), (x1 < W0, w - 1 - xx), (y1 < H0, h - 1 - yy)):
                if on:
                    m = np.minimum(m, dist)
            self.feather = np.clip(m / e, 0, 1)[..., None].astype(np.float32)
            self.keys = [plan_state(f) for f in range(s["f0"], s["f1"])]

    def linear(self, f):
        s = plan.shot_of(f)
        self.load(s)
        d = self.d / s["id"]
        t = f / 30
        if self.plate is None:
            p = d / f"f{f:04d}.npy"
            x = np.load(p).astype(np.float32)
            k = W / x.shape[1]
            if k != 1:
                x = cv2.resize(np.log1p(x.clip(0)), (W, H), interpolation=cv2.INTER_CUBIC)
                x = np.expm1(x + 0.35 * (x - cv2.GaussianBlur(x, (0, 0), 1.3))).clip(0)          # these frames are shot at four fifths
            hx, hy, ro = hand(t, "end" if s["id"] == "r_end" else s["id"], 0.4)
            v = plan.VIEWS[s["path"][0]]["px"]
            a = math.radians(ro)
            M = np.float32([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0]])
            M[:, 2] = np.array([v[0] + hx, v[1] + hy + kick(s, f)]) - M[:, :2] @ np.array(v, float)
            x = cv2.warpAffine(x, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            return x, s
        w = plan.weights((f + 0.25) / 30)
        mix = lambda p: sum(p[g] * w[g] for g in p if g in w)  # noqa: E731
        x = mix(self.plate)
        x0, y0, x1, y1 = self.box
        k = self.keys[f - s["f0"]]
        c = d / f"c{f:04d}.npy"
        b = x[y0:y1, x0:x1] if s.get("noboard") else mix(self.rest[k]) if k in self.rest else np.load(c).astype(np.float32)
        x[y0:y1, x0:x1] += (b - x[y0:y1, x0:x1]) * self.feather
        m = d / f"m{f:04d}.npz"
        if s["movers"]:
            z = np.load(m)
            if "none" not in z.files:
                a = z["a"].astype(np.float32)[..., None] / 255
                q0, r0, q1, r1 = z["mbox"] if "mbox" in z.files else (0, 0, x.shape[1], x.shape[0])
                x[r0:r1, q0:q1] = x[r0:r1, q0:q1] * (1 - a) + z["c"].astype(np.float32)
        # the lens: zoom, hand, tremble; the plate is a little larger than the frame
        h0, w0 = x.shape[:2]
        r = w0 / 1.07 / W
        n = s["f1"] - s["f0"] - 1
        za, zb = s.get("zoom", (1, 1))
        fa, fb = s.get("zoom_f", (0, n))
        z = za + (zb - za) * plan.ease((f - s["f0"] - fa) / max(1, fb - fa), "out" if "zoom_f" in s else "linear")
        hx, hy, ro = hand(t, "end" if s["id"] == "q_free" else s["id"], s.get("hand", 1.0))
        hy += kick(s, f)
        px = plan.VIEWS[s["view"]].get("px", [540, 800])
        a = math.radians(ro)
        M = np.float32([[z / r * math.cos(a), -z / r * math.sin(a), 0], [z / r * math.sin(a), z / r * math.cos(a), 0]])
        cx, cy = w0 / 2 + (px[0] - W / 2) * r, h0 / 2 + (px[1] - H / 2) * r            # zoom around the word
        M[:, 2] = np.array([px[0] + hx, px[1] + hy]) - M[:, :2] @ np.array([cx, cy])
        return np.expm1(cv2.warpAffine(np.log1p(x.clip(0)), M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)).clip(0), s      # as logarithm, or lamps would ring

    def frame(self, f):
        x, s = self.linear(f)
        v = plan.VIEWS[s["view"]] if "view" in s else {}
        # glass scatters a little light round a lamp that is far too bright for the film
        hot = np.clip(x - 14.0, 0, 60)
        sm = cv2.resize(hot, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        gl = 0.55 * cv2.GaussianBlur(sm, (0, 0), 4) + 0.45 * cv2.GaussianBlur(sm, (0, 0), 14)
        x = x + 0.06 * cv2.resize(gl, (W, H), interpolation=cv2.INTER_LINEAR)
        return develop(x, plan.THEME, v.get("exposure", 0) + s.get("exposure", 0), f)


def plan_state(f):
    a = [plan.shown(m, f / 30) for m in SOL["mods"]]
    b = [plan.shown(m, (f + 0.5) / 30) for m in SOL["mods"]]
    if any(x[2] or y[2] or x[:2] != y[:2] for x, y in zip(a, b)):
        return None
    return "|".join(x[0][0] + "/" + x[1][0] + ("i" if x[0][1] else "") for x in a)


ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "5", "-pix_fmt", "yuv420p", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]

if __name__ == "__main__":
    q, what, arg = sys.argv[1:4]
    D = Dev(q)
    if what == "frames":
        o = pathlib.Path(sys.argv[4]) if len(sys.argv) > 4 else OUT / f"stills_{q}"
        o.mkdir(parents=True, exist_ok=True)
        fs = []
        for a in arg.split(","):
            fs += range(int(a.split("-")[0]), int(a.split("-")[1]) + 1) if "-" in a else [int(a)]
        for f in fs:
            cv2.imwrite(str(o / f"{f:04d}.png"), D.frame(f)[..., ::-1])
    else:
        k, n = map(int, arg.split("/"))
        lo, hi = plan.N * k // n, plan.N * (k + 1) // n
        o = OUT / f"parts_{q}"
        o.mkdir(parents=True, exist_ok=True)
        p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "30", "-i", "-", *ENC, "-threads", "1", str(o / f"{k}.mp4")], stdin=subprocess.PIPE)
        for f in range(lo, hi):
            p.stdin.write(D.frame(f).tobytes())
        p.stdin.close()
        if p.wait():
            raise SystemExit("ffmpeg failed")
