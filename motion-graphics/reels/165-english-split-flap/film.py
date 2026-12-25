"""Frames of the film. python film.py look 0,40 [--scale .5 --spp 6]  |  python film.py film [--spp N]  (resumes; 16 bit frames piped per part)"""
import argparse
import json
import math
import pathlib
import subprocess
import time

import cv2
import numpy as np
import pyoidn
from numba import njit, prange, set_num_threads

import hall
import story
import wall_core as wc

W, H, FPS = 1080, 1920, 30
SH = 0.5 / FPS
PAL = np.array([[.017, .020, .029], [.76, .72, .64], [.90, .175, .018]])


def h01(*k):
    x = 2166136261
    for ch in "|".join(map(str, k)): x = ((x ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    x ^= x >> 15; x = (x * 2246822519) & 0xFFFFFFFF; x ^= x >> 13
    return x / 4294967296


def pose(m, t):
    """joints of the person in their own frame, looking to +y"""
    J = np.zeros((20, 3))
    p, g = m["walk"], m["going"]
    sw = math.sin(p) * g if g > 0 else math.sin(m["walk"]) * .5
    bob = .018 * math.cos(2 * p) * g + .003 * math.sin(t * 1.7)
    hz = .93 + bob
    J[0] = 0, 0, hz; J[1] = 0, .012, 1.30 + bob; J[2] = 0, .0, 1.485 + bob
    c = m["chin"]
    J[3] = 0, .018 - .035 * c, 1.635 + bob - .006 * c
    J[4] = -.165, 0, 1.415 + bob; J[5] = .165, 0, 1.415 + bob
    a = .30 * sw
    J[6] = -.225, -.02 + a * .5, 1.13 + bob; J[8] = -.225, .045 + a, .885 + bob          # left arm
    l = m["lift"]                                                                          # right arm brings the letter up
    J[7] = .235, .01 - a * .4 * (1 - l) + .10 * l, 1.13 + bob + .02 * l
    J[9] = .225 - .10 * l, .07 - a * .8 * (1 - l) + .36 * l, .90 + bob + .43 * l
    for s, k, an, toe, x in ((1, 10, 12, 14, -.085), (-1, 11, 13, 15, .085)):
        q = sw * s
        lift = max(0.0, math.cos(p) * s) * g * .10
        f = .30 * q
        J[an] = x, f, .085 + lift; J[k] = x, f * .5 + .05 + lift * .8, .49 + lift * .5
        J[toe] = x, f + .15, .038 + lift * .6
    J[0, 1] = 0
    J[16] = 0, -.01 - .03 * sw, .60 + bob
    J[17] = J[9] + np.array([-.06 * l, .02 + .05 * l, -.075 - .02 * (1 - l) + .19 * l])
    up = np.array([0, .30 * l + .02, 1.0]); up /= np.linalg.norm(up)
    ac = np.array([.98 * l + .15 * (1 - l), .98 * (1 - l) + .05, 0]); ac -= up * (ac @ up); ac /= np.linalg.norm(ac)
    J[18], J[19] = ac, up
    return J


MCOL = np.array([[.030, .034, .046], [.44, .27, .19], [.020, .016, .014], [.018, .019, .024], [.90, .175, .018], [.40, .35, .27], [.020, .022, .030]])


@njit(parallel=True, cache=True, fastmath=True)
def first_state(t0, n, t, i0, act):
    for r in prange(t0.shape[0]):
        for c in range(t0.shape[1]):
            k = 0
            while k + 1 <= n[r, c] and t0[r, c, k + 1] + wc.REST <= t: k += 1
            i0[r, c] = k
            act[r, c] = k + 1 <= n[r, c] and t0[r, c, k + 1] < t + 0.02


class Film:
    def __init__(self):
        self.S, self.B = hall.build()
        w = story.build()
        self.w = w
        R, C = wc.ROWS, wc.COLS
        g = np.random.default_rng(21)
        self.shade = 1 + .055 * g.standard_normal((R, C, 2)).clip(-2.2, 2.2)
        self.tilt = g.standard_normal((R, C, 2, 2)) * [.020, .016]
        odd = g.random((R, C, 2)) < .03                      # a few flaps never hang quite right
        self.tilt[odd] *= 2.6
        self.flaps = wc.Flaps(w.t0, w.ct, w.cb, np.zeros((R, C), np.int64), np.zeros((R, C), np.bool_), self.shade, self.tilt, PAL)
        self.shots = story.shots()

    def colours(self, t):
        """mean colour of the 8 x 11 patches at time t"""
        i0, act = np.zeros((wc.ROWS, wc.COLS), np.int64), np.zeros((wc.ROWS, wc.COLS), np.bool_)
        first_state(self.w.t0, self.w.k, t - wc.FALL / 2, i0, act)
        r, c = np.indices(i0.shape)
        k = np.minimum(i0 + act, self.w.k)
        a = (PAL[self.w.ct[r, c, k]] + PAL[self.w.cb[r, c, k]]) / 2
        return a.reshape(11, 8, 8, 8, 3).mean((1, 3)).reshape(88, 3), i0, act

    def lights(self, t):
        q = story.light(t)
        B = self.B
        sky, sun = q["sky"], q["sun"]
        alb, i0, act = self.colours(t)
        wp = B["skyw"] * sky + B["sunw"] * sun
        tgt = lambda p, a: (np.array(a, float) - p) / np.linalg.norm(np.array(a, float) - p)  # noqa: E731
        eye = np.array([.9, -.25, 8.2])
        sp = np.array([[0, -13.5, 14.2], [0, -13.0, 14.4], eye])
        m = story.man(t)
        sd = np.array([tgt(sp[0], (0, 0, 6.2)), tgt(sp[1], (0, 0, 7.2)), tgt(sp[2], story.search(t, m["pos"]))])
        sc = np.array([[math.cos(math.radians(a)), math.cos(math.radians(b))] for a, b in ((25, 34), (13.5, 19.5), (6.0, 9.0))])
        col = np.array([q["wash"], q["eye"], q["look"]])
        # what the wall receives, then gives back to the room
        P = B["patch"]
        E = np.stack([cv2.resize((wp[:, :, 0, k] - wp[:, :, 2, k]).astype(np.float32), (8, 11), interpolation=cv2.INTER_LINEAR).ravel() for k in range(3)], 1).astype(float)
        for i in range(2):
            d = sp[i] - np.stack([P[:, 0], np.zeros(88), P[:, 1]], 1)
            r = np.linalg.norm(d, axis=1); d /= r[:, None]
            g = np.clip((-(d @ sd[i]) - sc[i, 1]) / (sc[i, 0] - sc[i, 1]), 0, 1); g = g * g * (3 - 2 * g)
            E += (g * np.clip(-d[:, 1], 0, 1) / r ** 2)[:, None] * col[i]
        rad = alb * E
        amb = rad.mean(0) * .16
        lms = B["sky"] * sky + B["sun"] * sun + (B["form"] @ rad.astype(np.float32)) * 1.0 + amb
        pr = B["skyr"] * sky + B["sunr"] * sun
        o = np.tensordot(B["formr"], rad, axes=(2, 0)).reshape(4, 16, 9, 4, 3) * math.pi
        o[..., 0, :] += amb
        L = wc.Light(lms.astype(np.float64), pr + o, wp + 0.0, hall.SUN.astype(float), np.asarray(sun, float), np.asarray(sky, float) * 2.4, sp, sd, sc, col.astype(float),
                     np.array([.0016, .30, .060, 1.0 / 12.566]), np.asarray(sky, float) * .5)
        return L, i0, act, m

    def cam(self, s, t, scale):
        ks = [(a, np.array([x if x is not None else 0 for x in b], float)) for a, b in s["keys"]]
        v = story.track(ks, t) if len(ks) > 2 else self._lin(ks, t)
        h = s["hand"]
        n = lambda a, b, c: math.sin(t * a + c) + .5 * math.sin(t * b + c * 2.3)              # noqa: E731
        pos = v[:3] + h * .012 * np.array([n(1.3, 2.9, 0), n(1.1, 2.3, 1), n(1.5, 3.1, 2)])
        look = v[3:6].copy()
        if s["kick"]:
            z = t - story.at("filter.") - .10
            if z > 0:
                k = s["kick"] * .10 * math.exp(-z * 9) * math.sin(z * 62)
                pos[2] += k * .25; look[2] += k
        f = (H / 2) / math.tan(math.radians(v[6]) / 2)
        fw = look - pos; fw /= np.linalg.norm(fw)
        right = np.cross(fw, [0, 0, 1.0]); right /= np.linalg.norm(right)
        down = np.cross(fw, right)
        fy = s["keys"][0][1][9]
        if fy is None:                                       # sharp on the wall where the lens looks
            fy = 0.0
        fd = (fy - pos[1]) / fw[1]
        fd = min(max(fd, .5), 60)
        return np.concatenate([pos, right, down, fw, [f * scale, W / 2 * scale + v[7] * scale, H / 2 * scale + v[8] * scale, v[10] / 2000, fd]])

    @staticmethod
    def _lin(ks, t):
        (a, u), (b, v) = ks
        return u + (v - u) * min(max((t - a) / (b - a), -.1), 1.1)

    def frame(self, f, scale=1.0, spp=16, crop=None):
        t = f / FPS
        s = next(s for s in reversed(self.shots) if s["f0"] <= f)
        L, i0, act, m = self.lights(t)
        J = pose(m, t)
        self.flaps.i0[:], self.flaps.act[:] = 0, False
        first_state(self.w.t0, self.w.k, t, self.flaps.i0, self.flaps.act)
        x, y, z = m["pos"]
        M = wc.Man(np.array(m["pos"]), np.array([math.cos(m["yaw"]), math.sin(m["yaw"])]), J, np.array([x - .62, y - .62, 0.0]), np.array([x + .62, y + .72, 1.90]), MCOL, True)
        w, h = round(W * scale / 2) * 2, round(H * scale / 2) * 2
        cam = np.concatenate([self.cam(s, t, scale), self.cam(s, t + SH, scale)])
        img = np.zeros((h, w, 3))
        wc.render(self.S, self.flaps, M, L, cam, w, h, spp, f, t, SH, 0, h, img)
        return pyoidn.denoise(np.ascontiguousarray(img.astype(np.float32)), hdr=True), s


def develop(x, f, exposure=1.0, scale=1.0):
    """film curve, a little halation, grain; returns 16 bit bgr"""
    x = np.maximum(x, 0) * exposure
    b = np.minimum(np.maximum(x - .9, 0), 5)
    s = cv2.resize(b, None, fx=.125, fy=.125, interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(b, (0, 0), 10 * scale) * .08 + cv2.resize(cv2.GaussianBlur(s, (0, 0), 7 * scale), (x.shape[1], x.shape[0]), interpolation=cv2.INTER_CUBIC) * .05
    x = x + g * np.array([1.0, .93, .84], np.float32)
    y = np.maximum(x @ np.array([.2126, .7152, .0722], np.float32), 1e-5)[..., None]
    curve = lambda v: (v * (2.51 * v + .03)) / (v * (2.43 * v + .59) + .14)                    # noqa: E731
    v = .64
    one = curve(x * v)                                          # each colour through the curve: bright orange would run to yellow
    hue = x / y * curve(y * v)                                  # brightness through the curve: colours keep their hue
    x = .38 * one + .62 * hue
    x = np.clip(x, 0, 1) ** (1 / 2.2)
    rng = np.random.default_rng(f + 1)
    n = rng.standard_normal(x.shape[:2]).astype(np.float32)
    n = cv2.GaussianBlur(n, (0, 0), .65) * 1.9
    x = x + (n * (.0065 * (1.15 - x.mean(-1))))[..., None]
    return (np.clip(x, 0, 1)[..., ::-1] * 65535 + .5).astype(np.uint16)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("step"); ap.add_argument("frames", nargs="?")
    ap.add_argument("--scale", type=float, default=1.0); ap.add_argument("--spp", type=int, default=16)
    ap.add_argument("--out", default=str(hall.OUT / "look"))
    a = ap.parse_args()
    F = Film()
    out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
    if a.step == "film":                                     # parts of 23 frames, finished parts stay: start again to go on
        w, h, n = round(W * a.scale / 2) * 2, round(H * a.scale / 2) * 2, round(story.END * FPS)
        parts = []
        for k in range(0, n, 23):
            p = out / f"part{k:04d}.mkv"
            parts.append(p)
            if p.exists(): continue
            t, tmp = time.time(), out / "now.mkv"
            ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr48le", "-s", f"{w}x{h}", "-r", "30", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv",
                                   "-c:v", "libx264", "-preset", "fast", "-crf", "9", "-pix_fmt", "yuv420p10le", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", str(tmp)], stdin=subprocess.PIPE)
            for f in range(k, min(k + 23, n)):
                ff.stdin.write(develop(F.frame(f, a.scale, a.spp)[0], f, story.EXPOSURE, a.scale).tobytes())
            ff.stdin.close()
            if ff.wait(): raise SystemExit("ffmpeg failed")
            tmp.rename(p)
            print(k, round(time.time() - t, 1), "s", flush=True)
        (out / "list.txt").write_text("".join(f"file '{p.name}'\n" for p in parts))
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-i", str(out / "list.txt"), "-c", "copy", str(out / "raw.mkv")], check=True)
        print("done", out / "raw.mkv")
        raise SystemExit
    fs = []
    for q in a.frames.split(","):
        fs += list(range(int(q.split("-")[0]), int(q.split("-")[1]) + 1)) if "-" in q else [int(q)]
    for f in fs:
        t = time.time()
        im, s = F.frame(f, a.scale, a.spp)
        cv2.imwrite(str(out / f"{f:04d}.jpg"), (develop(im, f, story.EXPOSURE, a.scale) >> 8).astype(np.uint8), [1, 93])
        print(f, s["name"], round(time.time() - t, 1), "s  mean", round(float(im.mean()), 3), flush=True)
