"""Developer step: takes the plates, prints the drums and signs, mixes the lamps, moves the camera between traced pictures, grades."""
import argparse
import collections
import hashlib
import json
import math
import os
import pathlib
import subprocess
import sys

os.environ.setdefault("OMP_NUM_THREADS", "1")
import cv2  # noqa: E402
import numba as nb  # noqa: E402
import numpy as np  # noqa: E402

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import slot_art as art  # noqa: E402
import slot_core as sc  # noqa: E402

cv2.setNumThreads(1)
LUM = np.array([0.2126, 0.7152, 0.0722], np.float32)
SCREENS = ("drums", "marquee", "pay")
SIGN_PX = {"marquee": (1520, 470), "pay": (1520, 370)}


@nb.njit(cache=True, fastmath=True)
def sample(tex, x, y, out):
    """bilinear, clamped"""
    h, w = tex.shape[0], tex.shape[1]
    for i in range(x.size):
        xx, yy = min(max(x[i], 0.0), w - 1.001), min(max(y[i], 0.0), h - 1.001)
        a, b = int(xx), int(yy)
        fx, fy = xx - a, yy - b
        for c in range(3):
            out[i, c] = (tex[b, a, c] * (1 - fx) + tex[b, a + 1, c] * fx) * (1 - fy) + (tex[b + 1, a, c] * (1 - fx) + tex[b + 1, a + 1, c] * fx) * fy


@nb.njit(cache=True, fastmath=True)
def splat(z, inv, cam, oz):
    """throws the depth of one camera into another: oz becomes the depth seen there"""
    h, w = z.shape
    oh, ow = oz.shape
    for y in range(h):
        for x in range(w):
            d = z[y, x]
            px = inv[0, 0] * (x + 0.5) * d + inv[0, 1] * (y + 0.5) * d + inv[0, 2] * d + inv[0, 3]
            py = inv[1, 0] * (x + 0.5) * d + inv[1, 1] * (y + 0.5) * d + inv[1, 2] * d + inv[1, 3]
            pz = inv[2, 0] * (x + 0.5) * d + inv[2, 1] * (y + 0.5) * d + inv[2, 2] * d + inv[2, 3]
            qz = cam[2, 0] * px + cam[2, 1] * py + cam[2, 2] * pz + cam[2, 3]
            if qz < 0.01:
                continue
            u = (cam[0, 0] * px + cam[0, 1] * py + cam[0, 2] * pz + cam[0, 3]) / qz - 0.5
            v = (cam[1, 0] * px + cam[1, 1] * py + cam[1, 2] * pz + cam[1, 3]) / qz - 0.5
            a, b = int(math.floor(u)), int(math.floor(v))
            for j in (b, b + 1):
                for i in (a, a + 1):
                    if 0 <= i < ow and 0 <= j < oh and qz < oz[j, i]:
                        oz[j, i] = qz


@nb.njit(cache=True, fastmath=True)
def fetch(img, zk, zt, inv, cam, out, wt):
    """for each pixel of the new view: where it was in picture `img`, and whether it was visible there"""
    h, w = zt.shape
    for y in range(h):
        for x in range(w):
            d = zt[y, x]
            px = inv[0, 0] * (x + 0.5) * d + inv[0, 1] * (y + 0.5) * d + inv[0, 2] * d + inv[0, 3]
            py = inv[1, 0] * (x + 0.5) * d + inv[1, 1] * (y + 0.5) * d + inv[1, 2] * d + inv[1, 3]
            pz = inv[2, 0] * (x + 0.5) * d + inv[2, 1] * (y + 0.5) * d + inv[2, 2] * d + inv[2, 3]
            qz = cam[2, 0] * px + cam[2, 1] * py + cam[2, 2] * pz + cam[2, 3]
            if qz < 0.01:
                wt[y, x] = 0
                continue
            u = (cam[0, 0] * px + cam[0, 1] * py + cam[0, 2] * pz + cam[0, 3]) / qz - 0.5
            v = (cam[1, 0] * px + cam[1, 1] * py + cam[1, 2] * pz + cam[1, 3]) / qz - 0.5
            inside = -0.5 <= u <= w - 0.5 and -0.5 <= v <= h - 0.5
            u, v = min(max(u, 0.0), w - 1.001), min(max(v, 0.0), h - 1.001)
            a, b = int(u), int(v)
            fx, fy = u - a, v - b
            zz = zk[int(v + 0.5), int(u + 0.5)]
            e = abs(zz - qz) / qz
            wt[y, x] = (1.0 if inside else 0.02) * max(0.02, 1.0 - e / 0.02)
            for c in range(3):
                out[y, x, c] = (img[b, a, c] * (1 - fx) + img[b, a + 1, c] * fx) * (1 - fy) + (img[b + 1, a, c] * (1 - fx) + img[b + 1, a + 1, c] * fx) * fy


def speckle(A):
    """0..1: how uncertain the printed coordinates are around a pixel"""
    c = np.maximum(A[..., 2], 1e-3)
    v = A[..., 1] / c
    e = np.abs(v - cv2.blur(v, (3, 3))) * (A[..., 2] > 0.05)
    e = cv2.blur(e, (9, 9))
    if np.percentile(e, 97) < 0.012:
        return None
    return np.clip((e - 0.006) / 0.012, 0, 1)[..., None]


def mats(cam):
    K = np.array([[cam.f, 0, cam.cx], [0, cam.f, cam.cy], [0, 0, 1.0]])
    P = K @ np.hstack([cam.R, -(cam.R @ cam.pos)[:, None]])
    Ki = np.linalg.inv(K)
    inv = np.hstack([cam.R.T @ Ki, cam.pos[:, None]])
    return P, inv


def clean_depth(d, cam):
    """depth for the flights. The pane in front of the drums falsifies the traced depth, so the drums and what lies around them behind
    the glass get theirs from the known shape; mixed depths on silhouettes go to one side or the other"""
    h, w = d["z"].shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    # the pass holds the distance along the ray, the flight needs the depth along the view
    z = d["z"].astype(np.float32) / np.sqrt(1 + ((x + 0.5 - cam.cx) / cam.f) ** 2 + ((y + 0.5 - cam.cy) / cam.f) ** 2)
    k = np.ones((3, 3), np.uint8)
    lo, hi = cv2.erode(z, k), cv2.dilate(z, k)
    z = np.where(hi - lo > 0.03 * lo, np.where(z - lo < hi - z, lo, hi), z)
    ray = ((x + 0.5 - cam.cx) / cam.f)[..., None] * cam.R[0] + ((y + 0.5 - cam.cy) / cam.f)[..., None] * cam.R[1] + cam.R[2]

    def plane(yy):
        t = (yy - cam.pos[1]) / np.where(np.abs(ray[..., 1]) < 1e-6, 1e-6, ray[..., 1])
        return t, cam.pos + ray * t[..., None]
    t, p = plane(0.004)
    pane = (t > 0) & (np.abs(p[..., 0]) < 0.380) & (np.abs(p[..., 2] - 1.425) < 0.156) & (z < t * 1.6)
    t2, _ = plane(0.045)
    z = np.where(pane, t2, z)
    A = d["drums"]
    c = A[..., 2]
    m = c > 0.5
    u, v = A[..., 0][m] / c[m], A[..., 1][m] / c[m]
    i = np.clip(np.floor(u), 0, 4)
    q = np.stack([(i - 2) * 0.150 + (u - i - 0.5) * 0.145, 0.225 - 0.185 * np.cos(v), 1.425 + 0.185 * np.sin(v)], -1)
    z[m] = (q - cam.pos) @ cam.R[2]
    return z.astype(np.float64)


class Film:
    def __init__(self, rid, qual="good", film="film.json"):
        self.spec = s = sc.load(rid, film)
        self.qual = qual
        self.dir = sc.OUT / rid
        self.drums = sc.Drums(s)
        self.plates = collections.OrderedDict()
        self.tiles, self.signs, self.recs = {}, {}, {}
        self.grade = {"exposure": 1.0, "contrast": 1.0, "sat": 1.06, "bloom": 0.10, "halo": 0.05, "vignette": 0.22, "grain": 0.016, "tint": [1, 1, 1], "shadow": [0.0, 0.0, 0.0], **s.get("grade", {})}
        rng = np.random.default_rng(5)
        self.noise = [cv2.GaussianBlur(rng.normal(0, 1, (sc.H + 64, sc.W + 64)).astype(np.float32), (0, 0), 0.75) for _ in range(6)]
        y, x = np.mgrid[0:sc.H, 0:sc.W].astype(np.float32)
        self.vig = (((x / sc.W - 0.5) / 0.75) ** 2 + ((y / sc.H - 0.45) / 0.80) ** 2)[..., None]

    # ---- pictures from disk
    def rec(self, i):
        if i not in self.recs:
            for q in (self.qual, "good", "draft", "look"):
                p = self.dir / "plates" / f"shot{i:02d}.{q}.json"
                if p.exists():
                    self.recs[i] = json.loads(p.read_text())
                    break
            else:
                raise SystemExit(f"no plates for shot {i}: tools/slot.sh plates {self.spec['id']} {i}")
        return self.recs[i]

    def plate(self, n, keep=4):
        if n in self.plates:
            self.plates.move_to_end(n)
            return self.plates[n]
        p = self.dir / "plates" / f"{n}.npz"
        if not p.exists():
            return None
        z = np.load(p, allow_pickle=False)
        d = {k: z[k] for k in z.files}
        d["names"] = [str(x) for x in d["names"]]
        d["G"] = d["G"].astype(np.float32)
        if "K" in d:
            d["K"] = d["K"].astype(np.float32)
        self.plates[n] = d
        while len(self.plates) > keep:
            self.plates.popitem(last=False)
        return d

    # ---- printed things
    def tile(self, name, blur):
        """a tile, softened along its run by `blur` tiles; kept at several sizes would be waste, drums are close in size to the art"""
        key = (name, blur)
        if key not in self.tiles:
            p = pathlib.Path(self.spec["dir"]) / "tiles" / f"{name.split(':')[0]}.png"
            t = art.tile(str(p) if p.exists() else name, self.spec.get("tile_style"))
            self.tiles[key] = np.ascontiguousarray(t, np.float32)
        return self.tiles[key]

    def sign(self, which, t):
        cur = None
        for e in self.spec.get("signs", {}).get(which, []):
            if t >= sc.when(self.spec, e["at"]) - 1e-6:
                cur = e
        if cur is None:
            cur = {"text": "", "at": 0}
        t0 = sc.when(self.spec, cur["at"])
        alive = None
        text = cur["text"]
        if cur.get("letters"):                 # letters light or die one after the other: {"at","secs","to": 0|1}
            n = len(text.replace("\n", "").replace(" ", ""))
            alive = np.full(n, 1.0 if cur["letters"][0]["to"] == 0 else 0.0)
            for q in cur["letters"]:
                a = sc.when(self.spec, q["at"])
                order = q.get("order") or list(range(n))
                for k, l in enumerate(order):
                    p = (t - a) / max(q.get("secs", 0.5), 1e-3) * len(order) - k
                    if p > 0:
                        v = min(p / q.get("soft", 1.0), 1)
                        alive[l] += (q["to"] - alive[l]) * v
            alive = tuple(np.round(alive, 2))
        key = (which, text, tuple(cur.get("tiles", ())), json.dumps(cur.get("style"), sort_keys=True), cur.get("look"), alive)
        if key not in self.signs:
            if len(self.signs) > 40:
                self.signs.clear()
            im = art.sign_row(cur["tiles"], SIGN_PX[which], cur.get("style"), cur.get("look", which)) if cur.get("tiles") else art.sign(text, SIGN_PX[which], cur.get("style"), cur.get("look", which), **({"alive": alive} if alive else {}))
            im = np.ascontiguousarray(im, np.float32)
            self.signs[key] = (im, im.mean((0, 1)))
        return self.signs[key], t0

    def drum_ink(self, A, t, shutter):
        """reflectance of the drums for every pixel of a UV pass"""
        c = A[..., 2]
        yy, xx = np.nonzero(c > 0.03)
        u, v = A[yy, xx, 0] / c[yy, xx], A[yy, xx, 1] / c[yy, xx]
        d = np.clip(np.floor(u), 0, 4).astype(int)
        x = (u - d) * 559
        out = np.zeros((len(yy), 3), np.float32)
        ink = art_white()
        for k, (pos, names, speed) in enumerate(self.drums.at(t)):
            m = np.nonzero(d == k)[0]
            if not len(m):
                continue
            blur = abs(speed) * shutter / sc.FPS                 # tiles that pass while the shutter is open
            r = -v[m] / sc.TILE_RAD                              # below the pay line is positive
            lo, hi = float(r.min()) - blur - 0.6, float(r.max()) + blur + 0.6
            # the band runs down: at position p the tile with index p stands on the pay line, later ones come from above
            i0, i1 = int(math.floor(pos - hi + 0.5)), int(math.ceil(pos - lo + 0.5))
            col = np.concatenate([self.tile(names(i), 0) for i in range(i1, i0 - 1, -1)])
            q = (i1 - pos + r + 0.5) * 768
            if blur * 768 > 1.5:
                n = max(int(round(blur * 768)), 1)
                cs = np.cumsum(np.concatenate([np.zeros((1, *col.shape[1:]), np.float32), col]), 0, dtype=np.float64)
                a = np.clip(np.arange(len(col)) - n // 2, 0, len(col) - 1)
                b = np.clip(a + n, 1, len(col))
                col = ((cs[b] - cs[a]) / (b - a)[:, None, None]).astype(np.float32)
            # art is finer than the picture: soften to about one screen pixel
            res = np.zeros((len(m), 3), np.float32)
            dens = self._density(A, 768 / sc.TILE_RAD)
            if dens > 1.3:
                col = cv2.GaussianBlur(col, (0, 0), dens * 0.42)
            sample(np.ascontiguousarray(col), x[m].astype(np.float64), q.astype(np.float64), res)
            out[m] = res
        full = np.ones((*c.shape, 3), np.float32)
        out = out / ink
        k = np.clip(c[yy, xx], 0, 1)[:, None]
        full[yy, xx] = 1 - k + k * np.clip(out, 0, 1.12)
        return full

    def _density(self, A, scale):
        """art pixels per picture pixel in the middle of a pass"""
        h, w = A.shape[:2]
        c = A[..., 2] > 0.98
        v = A[..., 1]
        d = np.abs(np.diff(v, axis=0))[c[1:] & c[:-1]]
        return float(np.median(d)) * scale if d.size > 50 else 1.0

    def screen(self, d, A, which, t):
        """light of a sign: white picture times what is printed on the glass"""
        (im, mean), _ = self.sign(which, t)
        c = A[..., 2]
        T = np.empty((*c.shape, 3), np.float32)
        T[:] = mean
        yy, xx = np.nonzero(c > 0.03)
        if len(yy):
            h, w = im.shape[:2]
            u, v = A[yy, xx, 0] / c[yy, xx], A[yy, xx, 1] / c[yy, xx]
            good = c > 0.98
            du = np.abs(np.diff(A[..., 0], axis=1))[good[:, 1:] & good[:, :-1]]
            dens = float(np.median(du)) * w if du.size > 50 else 1.0
            src = cv2.GaussianBlur(im, (0, 0), dens * 0.42) if dens > 1.3 else im
            res = np.zeros((len(yy), 3), np.float32)
            sample(np.ascontiguousarray(src), (u * (w - 1)).astype(np.float64), ((1 - v) * (h - 1)).astype(np.float64), res)
            k = np.clip(c[yy, xx], 0, 1)[:, None]
            T[yy, xx] = res * k + mean * (1 - k)
        return T

    def develop(self, d, t):
        """one traced picture as linear light at time t"""
        L = sc.lamps(self.spec, t)
        G = d["G"]
        h, w = G.shape[1:3]
        out = np.zeros((h, w, 3), np.float32)
        kk = np.zeros((*d["K"].shape[1:3], 3), np.float32) if "K" in d else None
        for g, n in enumerate(d["names"]):
            lv = sc.rgb(1) if n == "_steady" else L.get(n)
            if lv is None or lv.max() < 1e-4:
                continue
            lv = lv.astype(np.float32)
            T = lv
            if n in ("marquee", "pay"):
                T = self.screen(d, d[n], n, t) * lv
            out += G[g] * T
            if kk is not None:
                y, x = d["Kat"]
                kk += d["K"][g] * (T[y:y + kk.shape[0], x:x + kk.shape[1]] if T.ndim == 3 else T)
        for n in ("marquee", "pay"):                             # a sign that was dark when its shot was traced: it shines, without spill
            lv = L.get(n)
            if n not in d["names"] and lv is not None and lv.max() > 1e-4 and (d[n][..., 2] > 0.03).any():
                add = self.screen(d, d[n], n, t) * lv.astype(np.float32) * np.clip(d[n][..., 2:3], 0, 1) * (1.0 if n == "marquee" else 0.9)
                out += add
                if kk is not None:
                    y, x = d["Kat"]
                    kk += add[y:y + kk.shape[0], x:x + kk.shape[1]]
        if kk is not None:
            y, x = d["Kat"]
            s = np.s_[y:y + kk.shape[0], x:x + kk.shape[1]]
            A = d["drums"][s]
            ink = self.drum_ink(A, t, 0.5)
            r = speckle(A)
            if r is not None:                                    # a drum that itself flies: few samples, so its print is smeared where it is uncertain
                ink = ink * (1 - r) + cv2.GaussianBlur(cv2.medianBlur(ink, 5), (0, 0), 3.0) * r
            out[s] = kk + np.maximum(out[s] - kk, 0) * ink
        return out

    # ---- a frame
    def linear(self, f):
        t = f / sc.FPS
        i = self.spec["shots"].index(sc.shot_at(self.spec, t))
        shot, rec = self.spec["shots"][i], self.rec(i)
        if rec["mode"] == "still":
            im = self.develop(self.need(rec["base"], i, f), t)
            ps = {int(k): v for k, v in rec["patches"].items()}
            if ps:
                ks = sorted(ps)
                k = f if f in ps else (max([q for q in ks if q <= f], default=None))
                p = self.plate(ps[k]) if k is not None else None
                if p is not None:
                    b = rec["border"]
                    s = im.shape[0] / sc.H
                    x0, y0 = round(b[0] * s), round(b[1] * s)
                    q = self.develop(p, t)
                    m = self.feather(q.shape[:2], b)
                    r = np.s_[y0:y0 + q.shape[0], x0:x0 + q.shape[1]]
                    im[r] = im[r] * (1 - m) + q * m
            return im, shot, None
        ks = sorted(int(k) for k in rec["keys"])
        if rec["mode"] == "trace" and self.plate(rec["keys"][str(f)]) is None:
            ks = [k for k in ks if (self.dir / "plates" / f"{rec['keys'][str(k)]}.npz").exists()]     # nothing moves but the camera: neighbours will do
        elif rec["mode"] == "trace":
            return self.develop(self.need(rec["keys"][str(f)], i, f), t), shot, None
        a = max(k for k in ks if k <= f)
        b = min([k for k in ks if k > f] or [a])
        return self.between(shot, rec, a, b, f, t, i), shot, None

    def need(self, n, i, f):
        p = self.plate(n)
        if p is None:
            raise SystemExit(f"shot {i} frame {f}: plate {n} is missing")
        return p

    def feather(self, hw, b, r=26):
        h, w = hw
        y = np.ones(h, np.float32)
        x = np.ones(w, np.float32)
        ramp = np.linspace(0, 1, r + 2)[1:-1]
        if b[1] > 0:
            y[:r] = ramp
        if b[3] < sc.H:
            y[-r:] = ramp[::-1]
        if b[0] > 0:
            x[:r] = ramp
        if b[2] < sc.W:
            x[-r:] = ramp[::-1]
        return (y[:, None] * x[None])[..., None]

    def between(self, shot, rec, a, b, f, t, i):
        """a picture between two traced ones: both are moved to the new camera by their depth, mixed, with the blur of the flight"""
        pics = []
        for k in {a, b}:
            d = self.need(rec["keys"][str(k)], i, f)
            im = self.develop(d, t)
            h, w = im.shape[:2]
            cam = sc.Cam(sc.view_at(self.spec, shot, k / sc.FPS), w, h)
            P, inv = mats(cam)
            if "zc" not in d:
                d["zc"] = clean_depth(d, cam)
            pics.append((k, im, d["zc"], P, inv))
        steps = [0.0] if len(pics) == 1 and a == f and False else [-0.18, -0.06, 0.06, 0.18]
        acc = None
        for s in steps:
            tt = min(max(t + s / sc.FPS, shot["t0"]), shot["t1"])
            P, inv = mats(sc.Cam(sc.view_at(self.spec, shot, tt), w, h))
            col, ws, sure = np.zeros((h, w, 3), np.float32), np.zeros((h, w, 1), np.float32), np.zeros((h, w), np.float32)
            zt = np.full((h, w), 1e9)
            for k, im, z, Pk, ik in pics:
                splat(z, ik, P, zt)
            zt[zt > 1e8] = 0
            md = cv2.medianBlur(zt.astype(np.float32), 5)        # pinholes between thrown pixels let the background through
            zt = np.where((zt <= 0) | (zt > md * 1.02) & (md > 0), md, zt)
            hole = zt <= 0
            if hole.any():
                zt[hole] = 0
                g = zt.astype(np.float32)
                for _ in range(6):
                    q = cv2.dilate(g, np.ones((9, 9), np.uint8))
                    g = np.where(g <= 0, q, g)
                    if not (g <= 0).any():
                        break
                zt = np.where(hole, np.where(g > 0, g, 5.0), zt)
            for k, im, z, Pk, ik in pics:
                out, wt = np.empty((h, w, 3), np.float32), np.empty((h, w), np.float32)
                fetch(im, z, zt, inv, Pk, out, wt)
                sure = np.maximum(sure, wt)
                near = 1.0 if len(pics) == 1 else 1 - abs(k - f - s) / (b - a)
                wt = (cv2.GaussianBlur(wt, (0, 0), 1.2) ** 2 * max(near, 0.001))[..., None]
                col += out * wt
                ws += wt
            q = col / ws
            m = cv2.GaussianBlur((cv2.dilate((sure < 0.35).astype(np.float32), np.ones((3, 3), np.uint8))), (0, 0), 1.0)[..., None]
            if m.max() > 0:                                      # seen by neither picture: borrow from the neighbours
                q = q * (1 - m) + cv2.GaussianBlur(cv2.medianBlur(cv2.medianBlur(q, 5), 5), (0, 0), 1.5) * m
            acc = q if acc is None else acc + q
        return acc / len(steps)

    def shake(self, im, t):
        """hits: the camera takes a knock. {"at","px","kind"}"""
        dx = dy = rot = 0.0
        for h in self.spec.get("hits", []):
            x = t - sc.when(self.spec, h["at"])
            if 0 <= x < 0.6:
                e = h.get("px", 8) * math.exp(-x * 9)
                dy += e * math.cos(x * 62)
                dx += 0.4 * e * math.sin(x * 47 + 1)
                rot += 0.012 * e * math.sin(x * 40)
        return dx, dy, rot

    def hand(self, shot, t):
        """a still view breathes: slow push and a hand on the camera"""
        q = t - shot["t0"]
        p = q / max(shot["t1"] - shot["t0"], 1e-6)
        a = shot.get("hand", 1.6)
        z = shot.get("zoom", 0.028)
        zoom = 1 + abs(z) * (p if z >= 0 else 1 - p) + 0.004
        s = shot["t0"] * 7.3
        dx = a * (math.sin(1.7 * q + s) + 0.5 * math.sin(3.1 * q + 2 * s))
        dy = a * (math.sin(1.3 * q + 2.1 * s) + 0.5 * math.sin(2.7 * q + s))
        mv = shot.get("slide", [0, 0])
        return zoom, dx + mv[0] * (p - 0.5), dy + mv[1] * (p - 0.5)

    def frame(self, f, final=True):
        t = f / sc.FPS
        im, shot, _ = self.linear(f)
        g = self.grade
        ex = g["exposure"] * shot.get("exposure", 1.0)
        for e in self.spec.get("exposure", []):
            x = (t - sc.when(self.spec, e["at"])) / e.get("secs", 0.4)
            if x > 0:
                ex = ex + (e["to"] * shot.get("exposure", 1.0) - ex) * sc.ease(x)
        im = np.nan_to_num(im) * ex * np.array(g["tint"], np.float32)
        h, w = im.shape[:2]
        k = w / sc.W
        # bloom: what is brighter than paper leaks, near and far
        hot = np.minimum(np.maximum(im - 0.85, 0), 6)
        sm = cv2.resize(hot, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
        b1 = cv2.GaussianBlur(sm, (0, 0), 4 * k)
        b2 = cv2.GaussianBlur(cv2.resize(sm, (w // 16, h // 16), interpolation=cv2.INTER_AREA), (0, 0), 6.5 * k)
        im = im + g["bloom"] * cv2.resize(b1, (w, h), interpolation=cv2.INTER_LINEAR) + g["halo"] * cv2.resize(b2, (w, h), interpolation=cv2.INTER_CUBIC) * np.array([1.0, 0.8, 0.65], np.float32)
        zoom, dx, dy = self.hand(shot, t)
        if self.rec(self.spec["shots"].index(shot))["mode"] != "still" and "zoom" not in shot:
            zoom = 1.004
        sx, sy, rot = self.shake(im, t)
        if zoom > 1.0005 or abs(sx) + abs(sy) > 0.02:
            px = shot.get("zoom_at", [540, 785])
            zoom += (abs(sx) + abs(sy) + abs(dx) + abs(dy)) / 540 * 0.6
            M = cv2.getRotationMatrix2D((px[0] * k, px[1] * k), rot, zoom)
            M[0, 2] += (dx + sx) * k
            M[1, 2] += (dy + sy) * k
            q = cv2.warpAffine(im / (1 + im), M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)     # squeezed first, so highlights do not ring
            q = np.clip(q, 0, 0.985)
            im = q / (1 - q)
        if not final:
            return im
        return self.finish(im, f)

    def finish(self, im, f):
        g = self.grade
        h, w = im.shape[:2]
        vig = self.vig if w == sc.W else cv2.resize(self.vig, (w, h))[..., None]
        im = im * (1 - g["vignette"] * np.clip(vig, 0, 1.6))
        # film curve: soft shoulder per channel with a little of the light's own colour kept
        x = np.maximum(im, 0) * 1.05
        cur = (x * (2.51 * x * 0.62 + 0.03)) / (x * (2.43 * x * 0.62 + 0.59) + 0.14)
        lum = (x @ LUM)[..., None]
        cl = (lum * (2.51 * lum * 0.62 + 0.03)) / (lum * (2.43 * lum * 0.62 + 0.59) + 0.14)
        keep = x * (cl / np.maximum(lum, 1e-5))
        y = np.clip(0.72 * cur + 0.28 * np.minimum(keep, 1.0), 0, 1)
        y = y ** (1 / 2.2)
        l2 = (y @ LUM)[..., None]
        y = l2 + (y - l2) * g["sat"]
        y = y + np.array(g["shadow"], np.float32) * (1 - l2) ** 3
        y = (y - 0.45) * g["contrast"] + 0.45
        n = self.noise[f % 6]
        oy, ox = (f * 37) % 60, (f * 53) % 60
        y += (n[oy:oy + h, ox:ox + w])[..., None] * g["grain"] * (0.35 + 1.3 * np.clip(l2 * (1 - l2) * 3, 0, 1))
        return (np.clip(y, 0, 1) * 255 + 0.5).astype(np.uint8)


_w = None


def art_white():
    """the reflectance the white drums were traced with"""
    return 0.8


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--film", default="film.json")
    ap.add_argument("--quality", default="good")
    ap.add_argument("--frames", default="", help="0,30,45-60")
    ap.add_argument("--part", default="", help="k/n of the whole film")
    ap.add_argument("--out", default="")
    ap.add_argument("--events", action="store_true", help="only write the sound events")
    a = ap.parse_args()
    if a.events:
        import slot_events
        sp = sc.load(a.id, a.film)
        (sc.OUT / a.id).mkdir(parents=True, exist_ok=True)
        (sc.OUT / a.id / "shots.json").write_text(json.dumps([{"id": f"s{i}", "from": round(h["t0"] * sc.FPS), "to": round(h["t1"] * sc.FPS), "what": h.get("what", "")} for i, h in enumerate(sp["shots"])]))
        return slot_events.write(a.id, a.film)
    F = Film(a.id, a.quality, a.film)
    n = sc.frames(F.spec)
    out = pathlib.Path(a.out) if a.out else F.dir / ("stills" if a.frames else "frames")
    out.mkdir(parents=True, exist_ok=True)
    if a.frames:
        fs = []
        for p in a.frames.split(","):
            q = [int(x) for x in p.split("-")]
            fs += list(range(q[0], q[-1] + 1, q[2] if len(q) > 2 else 1)) if len(q) > 1 else q
    else:
        k, m = (int(x) for x in a.part.split("/")) if a.part else (0, 1)
        fs = list(range(n * k // m, n * (k + 1) // m))
    for f in fs:
        cv2.imwrite(str(out / f"{f:05d}.png"), F.frame(f)[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 1])
    print(f"{len(fs)} frames in {out}")


if __name__ == "__main__":
    main()
