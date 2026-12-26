"""Developer step: plates + the voice = finished frames.
python tools/vnote_film.py <id> [--quality good] --frames 0,45,60-90 | --part 0/8   [--out dir] [--size 0.5]"""
import argparse
import json
import math
import pathlib
import subprocess
import sys
import time

import cv2
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import vnote_core as vc  # noqa: E402
import vnote_opt as vo  # noqa: E402
import vnote_phone as vp  # noqa: E402

cv2.setNumThreads(1)
TUBE = 2.9                      # brightness of a tube of strength 1 against the set
CELL = 0.1                      # plates carry the cells ten times too bright


class Key:
    def __init__(self, f, view, over):
        d = np.load(f)
        self.names = json.loads(str(d["names"]))
        self.G = d["G"].astype(np.float32)
        self.Z, self.coat, self.s = d["Z"], d["coat"].astype(np.float32), float(d["s"])
        self.screens = {k: np.array(v) for k, v in json.loads(str(d["screens"])).items()}
        self.cam = vc.view_cam(view, self.s, over=over).scaled(float(d["scale"]))
        self.cam.w, self.cam.h = self.Z.shape[1], self.Z.shape[0]
        self.over = over
        # the light cells as they stood when the plate was made, whatever the plan says now
        self.cells = [dict(c, rods=[(np.array(a), np.array(b), r) for a, b, r in c["rods"]]) for c in json.loads(str(d["cells"]))] if "cells" in d else None
        # on an outline Cycles averages the depth: such a pixel would float half way. It goes to the nearer or the farther side
        k3 = np.ones((5, 5), np.uint8)
        lo, hi = cv2.erode(self.Z, k3), cv2.dilate(self.Z, k3)
        mid = (hi > lo * 1.12) & (self.Z > lo * 1.02) & (self.Z < hi * 0.98)
        self.Z = np.where(mid, np.where(self.Z * self.Z < lo * hi, lo, hi), self.Z).astype(np.float32)
        # beside a nearer thing a pixel still holds some of its light (a lamp!), but lies at the depth of what is behind: do not trust it
        self.safe = np.where(self.Z > cv2.erode(self.Z, np.ones((9, 9), np.uint8)) * 1.025, 1e-5, 1.0).astype(np.float32)


def between(a, b):
    """pixels times depth of camera a -> pixels times depth of camera b"""
    Ka = np.array([[a.f, 0, a.cx], [0, a.f, a.cy], [0, 0, 1]])
    Kb = np.array([[b.f, 0, b.cx], [0, b.f, b.cy], [0, 0, 1]])
    return Kb @ b.R @ a.R.T @ np.linalg.inv(Ka), Kb @ b.R @ (a.pos - b.pos)


def fill(im, ok):
    """pixels no plate has seen take the colour of what is seen next to them"""
    if ok.all():
        return im
    # a lamp or tube beside the hole gives nothing: what was hidden is the wall, not a second lamp
    w0 = ok * np.where(im.max(-1) > 1.6, 1e-3, 1.0).astype(np.float32)
    a, w = [im * w0[..., None]], [w0]
    while min(w[-1].shape) > 8 and len(w) < 8:
        a.append(cv2.resize(a[-1], (a[-1].shape[1] // 2, a[-1].shape[0] // 2), interpolation=cv2.INTER_AREA))
        w.append(cv2.resize(w[-1], (w[-1].shape[1] // 2, w[-1].shape[0] // 2), interpolation=cv2.INTER_AREA))
    cur = a[-1] / np.maximum(w[-1], 1e-3)[..., None]
    for x, y in zip(a[-2::-1], w[-2::-1]):
        up = cv2.resize(cur, (x.shape[1], x.shape[0]), interpolation=cv2.INTER_LINEAR)
        cur = x + up * (1 - np.minimum(y, 1))[..., None]
    return np.where(ok[..., None], im, cur)


class Developer:
    def __init__(self, rid, quality="good", size=1.0):
        self.spec = vc.load_spec(rid)
        self.dir = vc.OUT / rid / "plates" / quality
        self.size = size
        self.keys, self.cellcache = {}, {}
        rng = np.random.default_rng(5)
        g = rng.normal(size=(512, 640, 3)).astype(np.float32)
        g = 0.6 * g + 0.9 * cv2.GaussianBlur(g, (0, 0), 0.9)
        m = g.mean(-1, keepdims=True)
        self.grain = 0.75 * m + 0.35 * g
        self.phone = vp.Phone(self.spec)
        self.layer = None
        own = pathlib.Path(self.spec["_dir"]) / "layer.py"
        if own.exists():
            import importlib.util
            m = importlib.util.spec_from_file_location("film_layer", own)
            self.layer = importlib.util.module_from_spec(m)
            m.loader.exec_module(self.layer)
        self.noise = self._noise()

    def _noise(self):
        """soft cloud, repeats on both axes"""
        rng = np.random.default_rng(3)
        n, out = 512, np.zeros((512, 512), np.float32)
        fx, fy = np.meshgrid(np.fft.fftfreq(n), np.fft.fftfreq(n))
        k = np.hypot(fx, fy)
        k[0, 0] = 1
        s = np.fft.ifft2(np.fft.fft2(rng.normal(size=(n, n))) * k ** -1.55 * np.exp(-(k * 9) ** 2)).real
        out = ((s - s.mean()) / s.std()).astype(np.float32)
        return out

    def view_keys(self, name):
        ks = json.loads((self.dir / f"{name}.json").read_text())
        return ks

    def ready(self, name):
        return (self.dir / f"{name}.json").exists() and all((self.dir / f"{name}-{i:02d}.npz").exists() for i in range(len(self.view_keys(name))))

    def key(self, name, i, over=1.10):
        k = (name, i)
        if k not in self.keys:
            if len(self.keys) >= 2:                      # two plates at a time are enough
                for old in [o for o in self.keys if o[0] != name or abs(o[1] - i) > 1][: max(1, len(self.keys) - 1)]:
                    del self.keys[old]
            self.keys[k] = Key(self.dir / f"{name}-{i:02d}.npz", self.spec["views"][name], over)
        return self.keys[k]

    def cells(self, name):
        if name not in self.cellcache:
            self.cellcache[name] = vc.cells(self.spec, name)
        return self.cellcache[name]

    # ---- light
    def car_weights(self, t):
        w = {"car0": 0.0, "car1": 0.0, "car2": 0.0}
        for c in self.spec.get("cars", []):
            x = self.car_x(c, t)
            if x is None:
                continue
            for i, cx in enumerate((-4.0, 0.0, 4.0)):
                w[f"car{i}"] += 0.3 * c.get("light", 1.0) * max(0.0, 1 - abs(x - cx) / 4.0) ** 1.5
        return w

    def car_x(self, c, t):
        p = (t - c["_at"]) / c.get("secs", 1.6)
        if not 0 <= p <= 1:
            return None
        a, b = c.get("track", [-9, 9])
        return a + (b - a) * p

    def mix(self, k, t, cells, tubes, view):
        names = k.names
        w = vc.lamps_at(self.spec, t, [n for n in names if not n.startswith("cell")])
        cw = self.car_weights(t)
        cell = vc.cell_weights(k.cells if k.cells is not None else cells, tubes) * CELL * TUBE * self.spec.get("glow", 1.0) * view.get("glow", 1.0)
        out = np.zeros(k.G.shape[1:], np.float32)
        for i, n in enumerate(names):
            if n.startswith("cell") and int(n[4:]) >= len(cell):
                continue                                 # the plan changed after this plate was made
            v = cell[int(n[4:])] if n.startswith("cell") else w[n] * cw.get(n, 1.0)
            if n == "phone":
                v = v * self.phone.light(t)
            if max(v) > 1e-4:
                vo.add_group(out, k.G[i], *map(float, v))
        out = np.minimum(out, 40.0)
        # the rim of a lamp smears onto what lies behind it: there the wall takes the colour next to the lamp
        hot = cv2.dilate(out.max(-1), np.ones((7, 7), np.uint8)) > 5
        rim = hot & (k.safe < 0.5)
        if rim.any():
            out[rim] = cv2.erode(out, np.ones((13, 13), np.uint8))[rim]
        return out

    # ---- one moment through the lens
    def scene(self, t, shot, W_t):
        spec, name = self.spec, shot["view"]
        view = spec["views"][name]
        cam, s = vc.cam_at(spec, shot, t)
        cam = cam.scaled(self.size) if self.size != 1 else cam
        ks = self.view_keys(name)
        j = int(np.clip(np.searchsorted(ks, s) - 1, 0, max(0, len(ks) - 2)))
        pair = [(j, 1.0)] if len(ks) == 1 else [(j, 1 - (s - ks[j]) / (ks[j + 1] - ks[j])), (j + 1, (s - ks[j]) / (ks[j + 1] - ks[j]))]
        pair = [(i, min(1.0, max(0.0, g))) for i, g in pair]
        tubes = vc.tubes_at(spec, t, vc.view_names(spec, name))
        cells = self.cells(name)
        h, w = cam.h, cam.w
        src = []
        for i, g in pair:
            k = self.key(name, i)
            ck = (id(k), W_t)
            if getattr(k, "mixed", (None,))[0] != ck:
                k.mixed = (ck, self.mix(k, W_t, cells, vc.tubes_at(spec, W_t, vc.view_names(spec, name)), view))
            src.append((k, g, k.mixed[1]))
        # depth in the new camera, made at the size of the sources
        z = None
        r = max(k.cam.f / cam.f for k, g, _ in src)
        sw, sh = (w, h) if abs(r - 1) < 0.45 else (int(round(w * r)), int(round(h * r)))
        c2 = cam.scaled(sw / w) if sw != w else cam
        for k, g, _ in src:
            M, tr = between(k.cam, c2)
            q = np.empty((sh, sw), np.float32)
            vo.splat(k.Z, M, tr, sw, sh, q)
            z = q if z is None else np.minimum(z, q)
        hole = z > 1e8
        if hole.any():
            zz = np.where(hole, 0, z)
            for _ in range(60):
                zz = np.where(zz == 0, cv2.dilate(zz, np.ones((5, 5), np.uint8)), zz)
                if (zz > 0).all():
                    break
            z = np.where(zz == 0, 20.0, zz).astype(np.float32)
        z = cv2.medianBlur(z.astype(np.float32), 3)
        Z = z if z.shape == (h, w) else cv2.resize(z, (w, h), interpolation=cv2.INTER_NEAREST)
        out, tot, coat = np.zeros((h, w, 3), np.float32), np.zeros((h, w), np.float32), np.zeros((h, w), np.float32)
        for k, g, mixd in src:
            M, tr = between(cam, k.cam)
            mx, my, wt = (np.empty((h, w), np.float32) for _ in range(3))
            vo.lookup(Z, k.Z, M, tr, mx, my, wt)
            sf = cv2.remap(k.safe, mx, my, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
            wt = wt * max(g, 1e-3) * sf
            how = cv2.INTER_CUBIC if k.cam.f / cam.f > 0.8 else cv2.INTER_LINEAR
            col = cv2.remap(mixd, mx, my, how, borderMode=cv2.BORDER_REPLICATE).clip(0)
            if len(src) > 1:                             # beside an edge no colour from across it
                e = sf < 0.5
                near = cv2.remap(mixd, mx, my, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
                e &= col.max(-1) > near.max(-1) * 1.5 + 0.3
                col[e] = near[e]
            out += col * wt[..., None]
            coat += cv2.remap(k.coat, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) * wt
            tot += wt
        ok = tot > 1e-9
        im = out / np.maximum(tot, 1e-12)[..., None]
        coat = coat / np.maximum(tot, 1e-12)
        im = fill(im, ok).astype(np.float32)
        lamps = vc.lamps_at(spec, t, ["sky", "bulbs", "street"])
        self.paint_screens(im, Z, cam, src[0][0], t)
        self.paint_cars(im, Z, cam, t)
        R = cam.R.astype(np.float64)
        pos = cam.pos.astype(np.float64)
        amb = im[:: 16, :: 16].reshape(-1, 3).mean(0) * 1.3 + 0.004
        n = len(tubes["r"])
        if n:
            q = ((tubes["a"] + tubes["b"]) / 2 - cam.pos) @ cam.R[2]
            od = np.argsort(-q)
            A, B, r, C, D = (tubes[k][od] for k in ("a", "b", "r", "c", "dead"))
            if (coat > 0.02).any() and view.get("mirror", 1):
                ys = np.where((coat > 0.02).any(1))[0]
                y0, y1 = int(ys[0]), int(ys[-1]) + 1
                m, hg = np.zeros_like(im), np.zeros((h, w), np.float32)
                vo.draw_tubes(m, Z, A, B, r, C, D, pos, R, cam.f, cam.cx, cam.cy, amb * 0.0, TUBE, True, hg, y0, y1)
                if m.any():
                    k = self.size
                    s1 = cv2.GaussianBlur(m, (0, 0), 1.4 * k, sigmaY=3.2 * k)
                    sm = cv2.resize(m, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
                    s2 = cv2.resize(cv2.GaussianBlur(sm, (0, 0), 1.6 * k + 0.3, sigmaY=6 * k + 0.4), (w, h), interpolation=cv2.INTER_LINEAR)
                    vy = (np.arange(h) + 0.5 - cam.cy) / cam.f
                    vx = (np.arange(w) + 0.5 - cam.cx) / cam.f
                    up = -(R[0, 2] * vx[None] + R[1, 2] * vy[:, None] + R[2, 2]) / np.sqrt(1 + vx[None] ** 2 + vy[:, None] ** 2)
                    F = (0.035 + 0.965 * (1 - np.clip(up, 0, 1)) ** 5).astype(np.float32)
                    F = np.minimum(F, 0.55) * coat * view.get("mirror", 1) * 1.15
                    im += (0.45 * s1 + 0.55 * s2) * F[..., None]
            vo.draw_tubes(im, Z, A, B, r, C, D, pos, R, cam.f, cam.cx, cam.cy, amb, TUBE, False, np.zeros((1, 1), np.float32), 0, h)
        if self.layer:                                   # the film's own drawing, in light, before the lens
            im = self.layer.draw(im, t, cam, {"Z": Z, "coat": coat, "tubes": tubes, "spec": spec, "shot": shot, "view": name, "size": self.size})
        im = self.blur(im, Z, cam, view, shot, t).astype(np.float32)
        self.paint_steam(im, Z, cam, t, tubes, lamps)
        return im

    def focus(self, shot, t, cam):
        f = shot.get("focus")
        if isinstance(f, list) and f and isinstance(f[0], dict):
            pts = [(vc.when(self.spec, e["at"]), self.focus_z(e["to"], cam), e.get("secs", 0.5)) for e in f]
            z = pts[0][1]
            for a, d, secs in pts[1:]:
                z = 1 / (1 / z + (1 / d - 1 / z) * float(vc.ease((t - a) / secs)))
            return z
        return self.focus_z(f, cam)

    def focus_z(self, f, cam):
        if f is None:
            return cam.dist
        if isinstance(f, str):
            for s in self.spec.get("says", []):
                if s["name"] == f:
                    o, X, U, N = vc.frame_of(s)
                    f = o + U * s["size"][1] / 2
                    break
            else:
                ln = next(x for x in self.spec["lanes"] if x["name"] == f)
                f = np.array(ln["path"]).mean(0)
        return max(0.05, float((np.array(f, float) - cam.pos) @ cam.R[2]))

    def blur(self, im, Z, cam, view, shot, t):
        ap = shot.get("ap", view.get("ap", 5)) / 1000.0
        if ap <= 0:
            return im
        A, zf = ap * cam.f, self.focus(shot, t, cam)
        h, w = Z.shape
        hw, hh = w // 2, h // 2
        small = cv2.resize(im, (hw, hh), interpolation=cv2.INTER_AREA)
        zs = cv2.resize(Z, (hw, hh), interpolation=cv2.INTER_NEAREST)
        big = np.zeros((hh // 12, hw // 12), np.float32)
        vo.near_max(zs, A / 2, zf, 12, big)
        # a blurred thing in front spreads over its surroundings
        big = cv2.dilate(big, np.ones((7, 7), np.uint8))
        out, bl = np.empty_like(small), np.empty((hh, hw), np.float32)
        vo.lens(small, zs, big, A / 2, zf, 110, out, bl)
        out = cv2.resize(cv2.GaussianBlur(out, (0, 0), 0.9), (w, h), interpolation=cv2.INTER_LINEAR)
        bl = cv2.resize(cv2.blur(bl, (3, 3)), (w, h), interpolation=cv2.INTER_LINEAR)
        k = np.clip(bl, 0, 1)[..., None]
        return im * (1 - k) + out * k

    # ---- things on top
    def paint_screens(self, im, Z, cam, key, t):
        for name, C in key.screens.items():
            ui = self.phone.picture(name, t)
            if ui is None:
                continue
            uv, z = cam.project(C)
            if (z < 0.03).any():
                continue
            nrm = np.cross(C[1] - C[0], C[3] - C[0])
            if (cam.pos - C[0]) @ nrm > 0:               # seen from behind
                continue
            h, w = Z.shape
            uh, uw = ui.shape[:2]
            size = np.linalg.norm(uv[1] - uv[0])
            while uw > size * 2.2 and uw > 60:           # small on screen: average first, no shimmer
                ui = cv2.resize(ui, (uw // 2, uh // 2), interpolation=cv2.INTER_AREA)
                uh, uw = ui.shape[:2]
            P = cv2.getPerspectiveTransform(np.float32([[0, 0], [uw, 0], [uw, uh], [0, uh]]), uv.astype(np.float32) - 0.5)
            x0, y0 = np.maximum(np.floor(uv.min(0)).astype(int) - 2, 0)
            x1, y1 = np.minimum(np.ceil(uv.max(0)).astype(int) + 2, (w, h))
            if x0 >= x1 or y0 >= y1:
                continue
            P = np.array([[1, 0, -x0], [0, 1, -y0], [0, 0, 1.0]]) @ P
            pic = cv2.warpPerspective(ui, P, (int(x1 - x0), int(y1 - y0)), flags=cv2.INTER_AREA if uw > size else cv2.INTER_LINEAR)
            n = nrm / np.linalg.norm(nrm)
            yy, xx = np.mgrid[y0:y1, x0:x1]
            ray = np.stack([(xx + 0.5 - cam.cx) / cam.f, (yy + 0.5 - cam.cy) / cam.f, np.ones_like(xx, float)], -1) @ cam.R
            zp = ((C[0] - cam.pos) @ n) / (ray @ n)
            seen = (Z[y0:y1, x0:x1] > zp - 0.006).astype(np.float32)
            seen = cv2.blur(seen, (3, 3))
            lit = pic[..., :3] * pic[..., 3:] * seen[..., None]
            im[y0:y1, x0:x1] += lit * self.phone.gain(name, t)

    def paint_cars(self, im, Z, cam, t):
        h, w = Z.shape
        for c in self.spec.get("cars", []):
            x = self.car_x(c, t)
            if x is None:
                continue
            way = 1 if c.get("track", [-9, 9])[1] > c.get("track", [-9, 9])[0] else -1
            y = c.get("y", 5.0)
            g0 = -0.95
            two = c.get("kind", "car") == "car"
            L, hh = (3.7, 1.42) if two else (1.7, 1.15)
            # body: a dark soft shape with a window band
            shape = np.array([[-.5, .18], [-.49, .55], [-.30, .60], [-.18, .98], [.16, 1.0], [.32, .62], [.49, .52], [.5, .18]]) if two else np.array([[-.5, .3], [-.35, .55], [-.2, .6], [-.15, .95], [.02, 1.15], [.12, .9], [.2, .62], [.42, .72], [.5, .3]])
            P = np.stack([x + way * shape[:, 0] * L, np.full(len(shape), y), g0 + shape[:, 1] * hh], -1)
            uv, z = cam.project(P)
            if (z < 0.2).any():
                continue
            if uv[:, 0].max() > -200 and uv[:, 0].min() < w + 200:
                m = np.zeros((h, w), np.uint8)
                cv2.fillPoly(m, [np.round(uv * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
                a = (m.astype(np.float32) / 255) * (Z > z.mean())
                amb = np.array([0.020, 0.021, 0.028]) * (0.4 + 0.6 * vc.lamps_at(self.spec, t, ["sky"])["sky"])
                im += (amb.astype(np.float32) - im) * a[..., None]
                Z[a > 0.5] = z.mean()
            lamps = [(way * L * 0.5, 0.62 * (1 if two else 1.2), (1.0, 0.86, 0.62), 170.0, 0.075), (-way * L * 0.5, 0.66, (1.0, 0.03, 0.015), 26.0, 0.06)]
            for dx, zz, col, pw, r in lamps:
                for dy in ((-0.5, 0.5) if two else (0.0,)):
                    p, zc = cam.project(np.array([x + dx, y + dy, g0 + zz]))
                    if zc < 0.2:
                        continue
                    rr = max(1.2, r / zc * cam.f)
                    x0, y0, x1, y1 = int(p[0] - rr - 2), int(p[1] - rr - 2), int(p[0] + rr + 3), int(p[1] + rr + 3)
                    if x1 <= 0 or y1 <= 0 or x0 >= w or y0 >= h:
                        continue
                    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(w, x1), min(h, y1)
                    yy, xx = np.mgrid[y0:y1, x0:x1]
                    a = np.clip(rr - np.hypot(xx + 0.5 - p[0], yy + 0.5 - p[1]) + 0.5, 0, 1) * (Z[y0:y1, x0:x1] > zc - 0.6)
                    im[y0:y1, x0:x1] += (a[..., None] * np.array(col) * pw * c.get("light", 1.0) * 0.4).astype(np.float32)
                    sub = Z[y0:y1, x0:x1]
                    sub[a > 0.3] = zc

    def paint_steam(self, im, Z, cam, t, tubes, lamps):
        h, w = Z.shape
        N = self.noise
        tex = lambda x, y: cv2.remap(N, x.astype(np.float32), y.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)  # noqa: E731
        for i, s in enumerate(self.spec.get("steam", [])):
            t0, t1 = s.get("_at", -9), s.get("_until", 1e9)
            am = s.get("amount", 1.0) * float(vc.ease((t - t0) / s.get("secs", 0.8))) * (1 - float(vc.ease((t - t1) / 0.8)))
            if am < 0.01:
                continue
            p = np.array(s["pos"], float)
            hh, ww = s.get("height", 0.28), s.get("width", 0.09)
            uv, z = cam.project(np.stack([p, p + [0, 0, hh]]))
            if (z < 0.08).any():
                continue
            k = cam.f / z[0]
            ax, ay = uv[0]
            H_, W_ = abs(uv[0, 1] - uv[1, 1]), ww * k * 2.4
            x0, x1, y0, y1 = int(max(0, ax - W_)), int(min(w, ax + W_)), int(max(0, ay - H_)), int(min(h, ay + 4))
            if x1 - x0 < 4 or y1 - y0 < 4:
                continue
            st = max(1, int((y1 - y0) / 300))
            xx, yy = np.meshgrid(np.arange(x0, x1, st, dtype=np.float32), np.arange(y0, y1, st, dtype=np.float32))
            v = (ay - yy) / H_                           # 0 at the cup, 1 at the top
            vv = np.clip(v, 0, 1)
            sway = (np.sin(vv * 3.1 - t * 1.1 + i) * 0.35 + np.sin(vv * 6.3 - t * 1.9 + 2 * i) * 0.15) * vv
            u = (xx - ax) / (ww * k) - sway
            wid = 0.34 + 0.75 * vv
            sc = 210.0
            a1 = tex(((u * 0.62 + i * 0.37) * sc + 6 * np.sin(vv * 5 + t)) % 512, ((v * hh / ww * 0.36 - t * 0.42) * sc * -1 + i * 91) % 512)
            a2 = tex(((u * 1.35 + 0.21 * t + a1 * 0.05) * sc) % 512, ((-v * hh / ww * 0.8 + t * 0.95) * sc + 50 * i) % 512)
            d = np.clip(0.55 * a1 + 0.38 * a2 + 0.10, 0, 3) ** 1.35
            d *= np.exp(-(u / wid) ** 2 * 1.6) * np.clip(v / 0.05, 0, 1) * (1 - vv) ** 1.25 * am
            zz = Z[y0:y1:st, x0:x1:st][: d.shape[0], : d.shape[1]]
            d *= np.clip((zz - z[0] + 0.05) / 0.06, 0, 1)
            d = cv2.resize(cv2.GaussianBlur(d.astype(np.float32), (0, 0), 1.2), (x1 - x0, y1 - y0), interpolation=cv2.INTER_LINEAR)
            # light in the steam: the stall, and the tubes close by
            c = np.array([0.10, 0.075, 0.055]) * (0.25 + lamps["bulbs"]) + np.array([0.02, 0.025, 0.045]) * lamps["sky"]
            if len(tubes["r"]):
                m = (tubes["a"] + tubes["b"]) / 2 - (p + [0, 0, hh * 0.35])
                L = np.linalg.norm(tubes["b"] - tubes["a"], axis=1)
                c = c + (tubes["c"] * (L * tubes["r"] / ((m ** 2).sum(1) + 0.006))[:, None]).sum(0) * TUBE * 0.32
            d = (np.clip(d, 0, 1.2) * 0.62 * s.get("density", 1.0))[..., None]
            im[y0:y1, x0:x1] = im[y0:y1, x0:x1] * (1 - 0.35 * np.minimum(d, 1)) + d * c.astype(np.float32) * s.get("gain", 1.0)

    # ---- a finished frame
    def subs(self, f, shot):
        """how many moments one frame needs: as many as the picture moves"""
        if shot.get("subs"):
            return shot["subs"]
        a, _ = vc.cam_at(self.spec, shot, f / vc.FPS)
        b, _ = vc.cam_at(self.spec, shot, (f + 0.5) / vc.FPS)
        zf = self.focus(shot, f / vc.FPS, a)
        p = a.pos + a.R[2] * zf + a.R[0] * np.array([[-0.2], [0.0], [0.2]]) * zf + a.R[1] * np.array([[0.3], [0], [-0.3]]) * zf
        far = a.pos + a.R[2] * zf * 0.5
        d = max(np.linalg.norm(a.project(p)[0] - b.project(p)[0], axis=-1).max(), 0.5 * np.linalg.norm(a.project(far)[0] - b.project(far)[0]))
        return int(np.clip(math.ceil(d / 5.0), 1, 7))

    def linear(self, f):
        shot = vc.shot_at(self.spec, f)
        t = f / vc.FPS
        n = self.subs(f, shot)
        im = None
        for i in range(n):
            tt = t + (i + 0.5) / n * 0.5 / vc.FPS if n > 1 else t
            x = self.scene(min(tt, shot["_t1"] - 1e-3), shot, t)
            im = x if im is None else im + x
        return im / n, shot

    def frame(self, f):
        im, shot = self.linear(f)
        h, w = im.shape[:2]
        t = f / vc.FPS
        g = dict(self.spec.get("grade", {}), **self.spec["views"][shot["view"]].get("grade", {}), **shot.get("grade", {}))
        # glow of bright things in the lens
        s = cv2.resize(np.minimum(im, 40), (w // 4, h // 4), interpolation=cv2.INTER_AREA)
        k = self.size
        b1 = cv2.GaussianBlur(s, (0, 0), 3.2 * k + 0.2)
        s2 = cv2.resize(b1, (w // 16, h // 16), interpolation=cv2.INTER_AREA)
        b2, b3 = cv2.GaussianBlur(s2, (0, 0), 3.2 * k + 0.2), cv2.GaussianBlur(s2, (0, 0), 10 * k + 0.2)
        up = lambda x: cv2.resize(x, (w, h), interpolation=cv2.INTER_LINEAR)  # noqa: E731
        bl = g.get("bloom", 1.0)
        im = im * (1 - 0.07 * bl) + bl * (0.045 * up(b1) + 0.028 * up(b2) * np.float32([1.12, 0.98, 0.9]) + 0.016 * up(b3) * np.float32([1.2, 0.95, 0.85]))
        ex = g.get("exposure", 1.0) * 1.25
        out = np.empty((h, w, 3), np.uint8)
        gx, gy = int(vc.h01(f, "gx") * 640), int(vc.h01(f, "gy") * 512)
        vo.tone(im.astype(np.float32), self.grain, gx, gy, ex, g.get("contrast", 1.06), g.get("sat", 1.10), g.get("black", 0.008), g.get("grain", 0.011), g.get("vignette", 0.55), np.array(g.get("tint", [1, 1, 1]), float), out)
        return np.ascontiguousarray(out[..., ::-1])


def frames_of(s):
    r = []
    for p in s.split(","):
        a, *b = p.split("-")
        r += list(range(int(a), int(b[0]) + 1)) if b else [int(a)]
    return r


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--quality", default="good")
    ap.add_argument("--frames")
    ap.add_argument("--part")
    ap.add_argument("--size", type=float, default=1.0)
    ap.add_argument("--out")
    ap.add_argument("--sheet", action="store_true", help="three moments of every shot on one picture")
    ap.add_argument("--views")
    a = ap.parse_args()
    D = Developer(a.id, a.quality, a.size)
    out = pathlib.Path(a.out) if a.out else vc.OUT / a.id / ("stills" if a.frames else "frames")
    out.mkdir(parents=True, exist_ok=True)
    if a.sheet:
        D.size = 0.34 if a.size == 1 else a.size
        rows = []
        for sh in D.spec["shots"]:
            if (a.views and sh["view"] not in a.views.split(",")) or not D.ready(sh["view"]):
                continue
            fs = [sh["f0"], (sh["f0"] + sh["f1"]) // 2, sh["f1"] - 1]
            if fs[0]:
                fs[0] += 4
            tiles = [D.frame(f) for f in fs]
            for f, x in zip(fs, tiles):
                cv2.putText(x, f"{sh['view']} {f / 30:.1f}", (6, 14), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (255, 255, 255), 1, cv2.LINE_AA)
            rows.append(np.hstack(tiles))
        n = max(1, math.ceil(len(rows) / (4 if len(rows) > 6 else 2)))
        while len(rows) % n:
            rows.append(np.zeros_like(rows[0]))
        k = len(rows) // n
        im = np.vstack([np.hstack(rows[i * k:(i + 1) * k]) for i in range(n)])
        p = vc.OUT / a.id / "look.jpg"
        cv2.imwrite(str(p), im, [cv2.IMWRITE_JPEG_QUALITY, 90])
        print(p)
        return
    if a.frames:
        for f in frames_of(a.frames):
            t0 = time.time()
            cv2.imwrite(str(out / f"f{f:04d}.{'png' if a.size == 1 else 'jpg'}"), D.frame(f), [cv2.IMWRITE_PNG_COMPRESSION, 1] if a.size == 1 else [])
            print(f, f"{time.time() - t0:.1f} s", flush=True)
        return
    # whole film: frames one by one, a stopped run goes on where it was
    i, n = map(int, a.part.split("/"))
    N = D.spec["f_end"]
    done = 0
    t0 = time.time()
    for f in range(N * i // n, N * (i + 1) // n):
        p = out / f"f{f:04d}.jpg"
        if p.exists():
            continue
        q = p.with_name(f".{p.name}")
        cv2.imwrite(str(q), D.frame(f), [cv2.IMWRITE_JPEG_QUALITY, 98, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
        q.rename(p)
        done += 1
    print(f"part {a.part}: {done} frames, {(time.time() - t0) / max(1, done):.2f} s each", flush=True)


if __name__ == "__main__":
    main()
