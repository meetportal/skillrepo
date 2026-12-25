"""Develop the frames of a split-flap film: print letters on the blank plates with the light Blender measured, drop every flap on its
hinge with real blur, move the camera, expose. No Blender here; about a second a frame on one core."""
import argparse
import json
import math
import pathlib
import subprocess
import sys

import cv2
import numpy as np
from numba import njit
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import flap_core as fc  # noqa: E402
import flap_pictures as fp  # noqa: E402
import flap_ray as fr  # noqa: E402

cv2.setNumThreads(1)
TXW, TXH = 680, 512        # one half flap at 8 px per millimetre
SHUTTER = 1 / 60


# ---------------------------------------------------------------- print
class Print:
    """the artwork of every flap: letter halves in worn ink on worn plastic, as linear albedo"""

    def __init__(self, spec, sol):
        self.spec, self.sol = spec, sol
        self.f = spec["theme"]["flap"]
        self.base = np.array(self.f["color"], np.float32)
        self.font = str(fc.CACHE / "fonts" / f"{self.f['font']}.ttf")
        self.glyphs, self.pics, self.worn = {}, {}, {}
        rng = np.random.default_rng(7)
        self.wear = [self._wear(rng) for _ in range(9)]

    def _noise(self, rng, s, h=TXH, w=TXW):
        n = cv2.resize(rng.standard_normal((max(2, int(h / s) + 2), max(2, int(w / s) + 2))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
        return n / n.std()

    def _wear(self, rng):
        k = self.f.get("wear", 0.6)
        v = np.linspace(0, 1, TXH)[:, None]
        u = np.linspace(0, 1, TXW)[None]
        d = np.minimum(np.minimum(u, 1 - u) * fc.FW, (1 - v) * fc.FL) * 1000      # millimetres to the nearest free edge
        rough = self._noise(rng, 26) * 0.5 + self._noise(rng, 7) * 0.4
        edge = np.clip(1.1 - d / (0.45 + 0.28 * np.clip(rough, -1, 2)), 0, 1) ** 1.5
        cor = np.minimum(u, 1 - u) * fc.FW * 1000 + (1 - v) * fc.FL * 1000
        edge = np.maximum(edge, np.clip(1.2 - cor / (3.2 + rough), 0, 1))
        scr = np.zeros((TXH, TXW), np.float32)
        for _ in range(int(9 * k) + 2):
            x, y = rng.uniform(0, TXW), rng.uniform(0, TXH)
            a, l = rng.normal(math.pi / 2, 0.5), rng.uniform(30, 190)
            cv2.line(scr, (int(x), int(y)), (int(x + l * math.cos(a)), int(y + l * math.sin(a))), float(rng.uniform(0.15, 0.6)), 1, cv2.LINE_AA)
        dust = np.clip(self._noise(rng, 3.2) - 3.3, 0, 1.0) * (self._noise(rng, 120) > 0.2)
        for _ in range(int(5 * k) + 1):          # a few real specks and short fibres
            x, y, a = rng.uniform(0, TXW), rng.uniform(0, TXH), rng.uniform(0, 6.3)
            l = float(rng.choice([1.5, 3, 14, 26], p=[0.5, 0.25, 0.15, 0.1]))
            f = np.zeros((TXH, TXW), np.float32)
            cv2.ellipse(f, (int(x), int(y)), (int(l) + 1, max(1, int(l * 0.25))), math.degrees(a), 0, rng.uniform(80, 200) if l > 9 else 360, 1.0, 1 if l > 9 else -1, cv2.LINE_AA)
            dust = np.maximum(dust, cv2.GaussianBlur(f, (0, 0), 0.8) * rng.uniform(0.25, 0.8))
        smudge = np.clip(self._noise(rng, 90) * 0.5 + self._noise(rng, 34) * 0.3, -1.2, 1.6)
        chips = np.clip(self._noise(rng, 6) * 0.7 + self._noise(rng, 2.5) * 0.6 - 2.55 + 0.35 * k, 0, 0.6)
        return {"edge": edge * k, "scr": cv2.GaussianBlur(scr, (0, 0), 0.7) * k, "dust": dust * k, "smudge": smudge * k, "chips": np.clip(chips * 2.5, 0, 1)}

    def glyph(self, ch, font=None):
        """ink coverage of the whole letter over both halves; tall as `cap`, wide letters pressed to the flap width"""
        key = (ch, font)
        if key in self.glyphs:
            return self.glyphs[key]
        file = str(fc.CACHE / "fonts" / f"{font}.ttf") if font else self.font
        SS = 2
        w, h = TXW * SS, (2 * TXH + int(2 * fc.R0 * 8000)) * SS
        im = Image.new("L", (w * 2, h), 0)
        if ch.strip():
            cap = self.f["cap"] * h
            f0 = ImageFont.truetype(file, 1000)
            hb = f0.getbbox("H", anchor="ls")
            size = int(1000 * cap / (hb[3] - hb[1]))
            f = ImageFont.truetype(file, size)
            d = ImageDraw.Draw(im)
            bb = d.textbbox((0, 0), ch, font=f, anchor="ls")
            base = h / 2 + cap / 2
            d.text((w - (bb[0] + bb[2]) / 2, base), ch, font=f, fill=255, anchor="ls")
            gw, most = bb[2] - bb[0], w * self.f.get("widest", 0.80)
            sx = self.f.get("stretch", 1.0)
            if gw * sx > most:
                sx = most / gw
        else:
            sx = 1.0
        a = np.asarray(im, np.float32) / 255
        M = np.float32([[sx, 0, w / 2 - sx * w], [0, 1, 0]])
        a = cv2.warpAffine(a, M, (w, h), flags=cv2.INTER_AREA)
        a = cv2.resize(a, (TXW, h // SS), interpolation=cv2.INTER_AREA)
        g = h // SS - 2 * TXH
        top, bot = a[:TXH][::-1], a[TXH + g:]            # both halves with the hinge in row 0
        self.glyphs[key] = (top, bot)
        return self.glyphs[key]

    def piece(self, f, lower, size):
        """the part of a big picture that one half flap carries: colour and coverage, hinge in row 0"""
        _, i, gx, gy = f
        P = self.sol["pics"][i]
        n, m = P["area"][2:]
        dx, dy = size[0] / fc.FW, size[1] / fc.FL
        k = (i, size)
        if k not in self.pics:
            if P["pixel"]:
                c, a = fp.render(P, self.spec, n * 8, max(1, round(m * 8 * fc.PH / fc.PW)))
                c = cv2.resize(c * a[..., None], (n, m), interpolation=cv2.INTER_AREA)
                a = cv2.resize(a, (n, m), interpolation=cv2.INTER_AREA)
                self.pics[k] = (c / np.maximum(a, 1e-6)[..., None], a)
            else:
                w, h = n * fc.PW * dx, m * fc.PH * dy
                q = min(1.0, math.sqrt((8e6 if P["kind"] == "big" else 5e6) / (w * h)))       # a wall seen from near does not need its whole picture that fine
                self.pics[k] = (*fp.render(P, self.spec, int(round(w * q)), int(round(h * q))), q)
        c, a, *q = self.pics[k]
        if P["pixel"]:
            return np.broadcast_to(c[gy, gx], (size[1], size[0], 3)), np.full((size[1], size[0]), a[gy, gx], np.float32)
        x0 = ((gx + 0.5) * fc.PW - fc.FW / 2) * dx
        y0 = ((gy + 0.5) * fc.PH + (fc.R0 if lower else -fc.R0 - fc.FL)) * dy
        q = q[0]
        M = np.float32([[q, 0, x0 * q], [0, q, y0 * q]])
        fl = cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP
        c, a = (cv2.warpAffine(q, M, size, flags=fl, borderMode=cv2.BORDER_REPLICATE) for q in (c, a))
        return (c, a) if lower else (c[::-1], a[::-1])

    def half(self, fid, lower, v, size):
        """albedo picture (hinge in row 0) of the upper or lower half of a face on a flap with wear number v"""
        f = self.sol["faces"][fid]
        k = (v % 2, (v * 2 + fid + lower * 3) % len(self.wear), size)
        if k not in self.worn:
            self.worn[k] = {n: cv2.resize(x[:, ::-1] if v % 2 else x, size, interpolation=cv2.INTER_AREA) for n, x in self.wear[k[1]].items()}
        W = self.worn[k]
        rnd = fc.h01("shade", v, fid, lower)
        base, near = self.base, 0.0
        if f[0] == "L":
            ink = cv2.resize(self.glyph(f[1], f[4] if len(f) > 4 else None)[1 if lower else 0], size, interpolation=cv2.INTER_AREA)
            col = np.array(f[2] or self.f["ink"], np.float32)
            if f[3]:
                base, near = np.array(f[3], np.float32), 1.0
        elif f[0] == "C":
            ink, col = np.zeros(size[::-1], np.float32), np.zeros(3, np.float32)
            base, near = np.array(f[1], np.float32), 1.0
        else:
            col, ink = self.piece(f, lower, size)
        shade = (0.80 + 0.45 * rnd) * (1 - near) + (0.93 + 0.12 * rnd) * near      # coloured flaps come from one pot of paint
        plastic = base * (shade * (1 + (0.22 - 0.15 * near) * W["smudge"]))[..., None]
        a = ink * (1 - 0.75 * W["chips"]) * (1 - 0.35 * W["scr"])
        alb = plastic * (1 - a[..., None]) + col * a[..., None] * (1 - 0.055 * np.clip(W["smudge"], 0, 2))[..., None]
        soft = 1 - 0.7 * np.maximum(ink, near)
        for n, amt, c in (("edge", 0.55, 0.085), ("scr", 0.55, 0.075), ("dust", 0.7, 0.22)):
            m = (W[n] * amt * (soft if n != "edge" else 1.0))[..., None].clip(0, 1)
            alb = alb * (1 - m) + c * m
        return np.ascontiguousarray(alb.astype(np.float32))


# ---------------------------------------------------------------- helpers
_disc = {}


def lens(a, r):
    """blur of an out of focus lens: a disc, not a bell"""
    if r < 0.55:
        return a
    k = round(r * 4) / 4
    if k not in _disc:
        n = int(math.ceil(k)) + 1
        y, x = np.mgrid[-n:n + 1, -n:n + 1]
        d = np.clip(k + 0.5 - np.hypot(x, y), 0, 1).astype(np.float32)
        _disc[k] = d / d.sum()
    return cv2.filter2D(a, -1, _disc[k], borderType=cv2.BORDER_REPLICATE)


@njit(fastmath=True, cache=True)
def expose(im, gr, vig, gain, con, sat, black, grain, out):
    h, w, _ = im.shape
    for y in range(h):
        for x in range(w):
            v = vig[y, x]
            r, g, b = max(im[y, x, 0] * gain[0] * v, 0.0), max(im[y, x, 1] * gain[1] * v, 0.0), max(im[y, x, 2] * gain[2] * v, 0.0)
            l = 0.2126 * r + 0.7152 * g + 0.0722 * b
            r, g, b = max(l + (r - l) * sat, 0.0), max(l + (g - l) * sat, 0.0), max(l + (b - l) * sat, 0.0)
            # a very bright spot loses its colour the way film does
            m = l / (l + 6.0)
            r, g, b = r + (l - r) * m, g + (l - g) * m, b + (l - b) * m
            n = gr[y, x]
            for c, p in ((0, r), (1, g), (2, b)):
                p = 0.18 * (p / 0.18) ** con + black
                q = p * (2.51 * p + 0.03) / (p * (2.43 * p + 0.59) + 0.14)
                q = min(max(q, 0.0), 1.0) ** 0.4545
                q += n * grain * (0.35 + 1.3 * q * (1.15 - q))
                out[y, x, c] = np.uint8(min(max(q, 0.0), 1.0) * 255 + 0.5)


# ---------------------------------------------------------------- all prints a view needs, in several sizes
NVAR = 7


class Atlas:
    """one long array with the prints of all faces this view can show; every print exists in sizes halving down"""

    def __init__(self, art, sol, need, size, levels):
        """need: face -> (wear number for a piece of a picture, finest size anybody looks at: 0 full, 1 half, ...)"""
        self.w, self.h = size
        n = len(sol["faces"]) * 2
        self.off = np.zeros((levels, n, NVAR), np.int64)
        self.tw, self.th = np.ones((levels, n), np.int64), np.ones((levels, n), np.int64)
        parts, at = [np.zeros((1, 3), np.float32)], 1
        for f in sorted(need):
            pic = sol["faces"][f][0] == "P"
            for low in (0, 1):
                for v in range(NVAR):
                    if pic and v != need[f][0]:          # a piece of a picture exists once, on its own module
                        continue
                    k = min(need[f][1], levels - 1)      # finer sizes than that are never seen: they point to this one
                    a = art.half(f, low, v, (max(4, self.w >> k), max(4, self.h >> k)))
                    for l in range(levels):
                        if l > k:
                            a = cv2.resize(a, (max(2, a.shape[1] // 2), max(2, a.shape[0] // 2)), interpolation=cv2.INTER_AREA)
                        if l >= k:
                            parts.append(a.reshape(-1, 3))
                            at += a.shape[0] * a.shape[1]
                        self.off[l, f * 2 + low, v] = at - a.shape[0] * a.shape[1]
                        self.th[l, f * 2 + low], self.tw[l, f * 2 + low] = a.shape[:2]
        self.T = np.concatenate(parts).astype(np.float32)
        art.pics.clear()


def cam_array(c):
    return np.array([*c.pos, *c.R.ravel(), c.f, c.cx, c.cy, c.zf, c.ap / 2], np.float64)


COUNTS = (8, 12, 18, 28, 44)
PTS = np.full((len(COUNTS), 64, 4), 9.0)
for _i, _n in enumerate(COUNTS):
    PTS[_i, :_n] = fr.lens_points(_n)


# ---------------------------------------------------------------- one camera view
class View:
    def __init__(self, film, name, plates, frames):
        spec, sol = film.spec, film.sol
        self.film, self.spec, self.sol, self.art, self.name = film, spec, sol, film.art, name
        self.dir = fc.ROOT / "out/flap" / spec["id"] / plates
        B = spec["board"]
        self.cols, self.rows = B["cols"], B["rows"]
        self.n = self.cols * self.rows
        self.v = spec["views"][name]
        self.path = "path" in self.v
        f = self.dir / f"{name}.npz"
        if not f.exists():
            raise SystemExit(f"no plates for view {name}: run `tools/flap.sh plates {spec['id']} {name}`")
        z = np.load(f)
        self.names = json.loads(str(z["names"]))
        got = json.loads(str(z["path" if self.path else "view"]))
        geo = ("path",) if self.path else ("at", "across", "fov", "az", "el", "roll", "px", "ap", "focus", "out")
        if any(got.get(k) != self.v.get(k) for k in geo):
            raise SystemExit(f"view {name}: the camera changed after its plates were rendered; run `tools/flap.sh plates {spec['id']} {name}`")
        self.G = fr.geo(self.cols, self.rows)
        self.rest = np.array([fc.rest_angles(i // self.cols, i % self.cols) for i in range(self.n)], np.float64)
        self.ev = film.ev
        self.sa, self.la = np.append(z["sa"], 178.0), z["la"].astype(np.float64)
        self.Lg, self.Gg = z["L"].astype(np.float32), z["Gl"].astype(np.float32)          # [angle, group, module, side, v, u, 3]
        self.S0, self.Sg = z["S0"].astype(np.float32), z["S"].astype(np.float32)          # [group, module, h, w], [angle, ...]
        self.alb0 = self.art.base.astype(np.float64)
        self.lit = None
        self.cache = {}
        cams = [fc.Cam(fc.path_view(self.v, s), self.cols, self.rows) for s in np.linspace(0, 1, 9)] if self.path else [fc.Cam(self.v, self.cols, self.rows)]
        big, coc = np.zeros(2), 0.0
        self.small = 1e9
        for c in cams:
            px, cc, _ = self.sizes(c)
            seen = self.boxes(c, False)[1] if len(cams) > 1 else np.ones(self.n, bool)
            if seen.any():
                big = np.maximum(big, px[seen].max(0))
                self.small = min(self.small, px[seen].min())
        tw, th = int(np.clip(big[0] * 1.25, 10, TXW)), int(np.clip(big[1] * 1.25, 8, TXH))
        self.base = tw
        levels = int(np.clip(math.log2(max(tw, 8) / 6), 1, 7))
        # which faces can appear in this view: what its modules show and turn through while it is on screen
        vis, fine = np.zeros(self.n, bool), np.full(self.n, 99.0)
        for c in cams:
            ok = self.boxes(c, True)[1]
            vis |= ok
            fine = np.where(ok, np.minimum(fine, self.detail(c, lambda p, q: np.full(len(p), len(COUNTS) - 1))), fine)
        need = {0: (0, 0)}
        for i in np.nonzero(vis)[0]:
            m = sol["mods"][i // self.cols, i % self.cols]
            for lo, hi in frames:
                a, b, air = fc.shown(m, lo / fc.FPS)
                ids = [a, b] + [x for f in air for x in (f["a"], f["b"])]
                ids += [x for f in m["flaps"] if lo / fc.FPS - 1 < f["t1"] and f["t0"] < hi / fc.FPS + 0.1 for x in (f["a"], f["b"])] + [s[1] for s in m["sets"]]
                for x in ids:
                    need[x] = (i % NVAR, min(int(fine[i]), need.get(x, (0, 99))[1]))
        self.atlas = Atlas(self.art, sol, need, (tw, th), levels)
        if not self.path:
            self.cam = fc.Cam(self.v, self.cols, self.rows, float(z["over"]), float(z["scale"]))
            self.C, self.A0, self.D, self.M, self.bgs = z["C"].astype(np.float32), z["A"].astype(np.float32), z["D"].astype(np.float32), z["M"].astype(np.float32), z["bg"].astype(np.float32)
            self.Csum = self.C.sum(0)
            self.W = z["W"].astype(np.float32) if "W" in z.files else None
            self.delta = np.zeros_like(self.D)
            self.now = np.full((self.n, 2), -1, np.int64)
            self.was = np.ones(self.n, bool)
        else:
            self.bs, self.hs = z["bs"], z["hs"]

    # -- geometry of all modules at once
    def sizes(self, cam):
        i = np.arange(self.n)
        cx, cz = (i % self.cols - (self.cols - 1) / 2) * fc.PW, ((self.rows - 1) / 2 - i // self.cols) * fc.PH
        o = np.zeros(self.n)
        a, z = cam.project(np.stack([cx, o, cz], -1))
        b, _ = cam.project(np.stack([cx + fc.FW, o, cz], -1))
        c, _ = cam.project(np.stack([cx, o, cz + fc.FL], -1))
        return np.stack([np.linalg.norm(b - a, axis=1), np.linalg.norm(c - a, axis=1)], 1), cam.coc(z), np.stack([cx, cz], 1)

    def boxes(self, cam, air):
        _, coc, c = self.sizes(cam)
        P = [(sx * fc.PW / 2, 0, sz * fc.PH / 2) for sx in (-1, 1) for sz in (-1, 1)]
        if air:
            P += [(sx * fc.FW / 2, -(fc.R0 + fc.FL) * math.sin(math.radians(a)), (fc.R0 + fc.FL) * math.cos(math.radians(a))) for sx in (-1, 1) for a in (35, 60, 90, 120, 145)]
        P = np.array(P)
        q, zz = cam.project(P[None] + np.stack([c[:, 0], 0 * c[:, 0], c[:, 1]], 1)[:, None])
        r = (coc + (2 if air else 1))[:, None]
        lo, hi = np.floor(q.min(1) - r), np.ceil(q.max(1) + r)
        ok = (zz.min(1) > 0.02) & (hi[:, 0] > 1) & (hi[:, 1] > 1) & (lo[:, 0] < cam.w - 1) & (lo[:, 1] < cam.h - 1)
        box = np.concatenate([np.clip(lo, 0, [cam.w, cam.h]), np.clip(hi, 0, [cam.w, cam.h])], 1).astype(np.int64)
        box[~ok] = 0
        return box, ok

    def detail(self, cam, n_of):
        """which size of the print each module takes, and how many lens points"""
        px, coc, _ = self.sizes(cam)
        n = np.array([COUNTS[k] for k in n_of(px.max(1), coc)])
        texel = np.maximum(0.85, coc * 1.6 / np.sqrt(n))
        return np.log2(np.maximum(self.base / np.maximum(px[:, 0] / texel, 1.0), 1.0))

    # -- light
    def light(self, w):
        """mix the light layers of the flaps for strengths w [group, 3]"""
        key = w.tobytes()
        if self.lit == key:
            return False
        self.lit = key
        self.L = np.einsum("agmsvuc,gc->amsvuc", self.Lg, w, optimize=True).astype(np.float32)
        self.Gl = np.einsum("agmsvuc,gc->amsvuc", self.Gg, w, optimize=True).astype(np.float32)
        k = w.mean(1)
        base = np.einsum("gmhw,g->mhw", self.S0, k) + 1e-5
        s = ((np.einsum("agmhw,g->amhw", self.Sg, k) + 1e-5) / base[None]).clip(0, 1.5)
        self.S = np.concatenate([s, np.ones_like(s[:1])]).astype(np.float32)
        return True

    def meet(self, cam, C0):
        """how the light on a flap in the air must change so that it equals the resting picture at both ends of its fall"""
        px, _, c = self.sizes(cam)
        out = np.ones((self.n, 2, 3), np.float64)
        u, v = np.meshgrid([-0.36, -0.18, 0, 0.18, 0.36], [0.2, 0.4, 0.6, 0.8])
        for s, sg in enumerate((1, -1)):
            P = np.stack([c[:, 0, None] + u.ravel() * fc.FW, np.zeros((self.n, u.size)), c[:, 1, None] + sg * (fc.R0 + v.ravel() * fc.FL)], -1)
            q, _ = cam.project(P)
            x, y = np.round(q[..., 0] - 0.5).astype(int), np.round(q[..., 1] - 0.5).astype(int)
            ok = (x >= 0) & (y >= 0) & (x < cam.w) & (y < cam.h)
            val = C0[y.clip(0, cam.h - 1), x.clip(0, cam.w - 1)] * ok[..., None]
            r = val.sum(1) / np.maximum(ok.sum(1), 1)[:, None]
            f = self.Gl[0 if s == 0 else -1, :, s].mean((1, 2))
            k = np.where((ok.sum(1) > 6)[:, None], r / np.maximum(f, 1e-6), 1.0)
            out[:, s] = np.clip(k, 0.55, 1.8)
        return out

    # -- flaps
    def busy_pass(self, im, al, C0, D, M, cam, t, busy):
        todo = np.nonzero(busy)[0]
        if not len(todo):
            return
        box, ok = self.boxes(cam, True)
        todo = todo[ok[todo]]
        if not len(todo):
            return
        px, coc, _ = self.sizes(cam)
        _, z = cam.project(np.stack([self.sizes(cam)[2][:, 0], np.zeros(self.n), self.sizes(cam)[2][:, 1]], -1))
        todo = todo[np.argsort(-z[todo])]
        k = np.searchsorted(COUNTS, np.clip(9 + 0.02 * px.max(1) + 0.9 * coc, 8, COUNTS[-1])).astype(np.int64)
        lev = self.detail(cam, lambda p, c: k)
        e, a = self.ev, self.atlas
        fr.draw_busy(im, al, C0, D, M, todo, box, t, SHUTTER, cam_array(cam), self.G, self.rest, e["at"], e["t0"], e["t1"], e["hold"], e["kind"], e["a"], e["b"],
                     a.T, a.off, a.tw, a.th, lev, self.alb0, self.la, self.L, self.Gl, self.meet(cam, C0), self.sa, self.S, PTS, k, 0.05)

    def rest_pass(self, delta, cam, which, todo, now, full):
        k = (lambda p, c: np.searchsorted(COUNTS, np.clip(8 + 1.6 * c, 8, 28))) if full else (lambda p, c: np.zeros(len(p), int))
        n = int(k(np.zeros(self.n), self.sizes(cam)[1]).max())
        lev = self.detail(cam, lambda p, c: np.full(len(p), n))
        a = self.atlas
        box, ok = self.boxes(cam, False)
        fr.draw_rest(delta, which, todo[ok[todo]], box, now, cam_array(cam), self.G, self.rest, a.T, a.off, a.tw, a.th, lev, self.alb0, PTS[n, :COUNTS[n]])

    def frame(self, t, w):
        """a still view: the board as its plate sees it at time t"""
        cam = self.cam
        if self.light(w):
            self.C0 = np.empty_like(self.D)
            fr.mix_groups(self.C, w, self.C0)
            self.Dw = self.D * lamp_part(self.W, w, self.C0, self.Csum)
            self.bg = np.empty(self.bgs.shape[1:], np.float32)
            fr.mix_groups(self.bgs, w, self.bg)
            if self.bg.shape[:2] != self.D.shape[:2]:
                self.bg = cv2.resize(self.bg, (cam.w, cam.h), interpolation=cv2.INTER_CUBIC).clip(0)
        e = self.ev
        now, busy = np.zeros((self.n, 2), np.int64), np.zeros(self.n, np.int64)
        fr.classify(t, t + SHUTTER, e["at"], e["t0"], e["t1"], e["kind"], e["a"], e["b"], now, busy)
        rests = busy == 0
        ch = (rests != self.was) | (rests & (now != self.now).any(1))
        if ch.any():                     # neighbours too, their out of focus letters reach over the border
            g = ch.reshape(self.rows, self.cols)
            near = cv2.dilate(g.astype(np.uint8), np.ones((3, 3), np.uint8)).ravel() > 0 if self.sizes(cam)[1].max() > 1.0 else ch
            self.rest_pass(self.delta, cam, rests, np.nonzero(near)[0], now, True)
            self.was, self.now = rests, now
        im = self.C0 + self.delta * self.Dw * self.M[..., None]
        al = self.A0
        if busy.any():
            al = al.copy()
            self.busy_pass(im, al, self.C0, self.Dw, self.M, cam, t, busy)
        return im, al, cam

    # -- path views
    def load(self, kind, i, w):
        """a picture along the path, lights mixed"""
        k = (kind, i)
        x = self.cache.get(k)
        if x is None:
            z = np.load(self.dir / self.name / f"{kind}{i}.npz")
            cam = fc.Cam(json.loads(str(z["view"])), self.cols, self.rows, float(z["over"]), float(z["scale"]))
            far = z["Zb" if kind == "b" else "Z"].astype(np.float32)
            y, xx = np.mgrid[0:cam.h, 0:cam.w].astype(np.float32)
            ln = np.sqrt(((xx + 0.5 - cam.cx) / cam.f) ** 2 + ((y + 0.5 - cam.cy) / cam.f) ** 2 + 1)
            x = {"cam": cam, "Z": far / ln, **{n: z[n].astype(np.float32) for n in (("C", "A", "D", "M") if kind == "b" else ("bg",))}}
            if "W" in z.files:
                x["W"] = z["W"].astype(np.float32)
            if kind == "b":                                # outside the board its own plane goes on
                o, d = cam.pos, (cam.R[0] * ((xx + 0.5 - cam.cx) / cam.f)[..., None] + cam.R[1] * ((y + 0.5 - cam.cy) / cam.f)[..., None] + cam.R[2])
                pl = np.where(d[..., 1] > 1e-3, -o[1] / np.maximum(d[..., 1], 1e-3), 50.0).clip(0.02, 50).astype(np.float32)
                x["Z"] = np.where(x["A"] > 0.5, x["Z"], pl)
                x["Z"] = np.where((x["Z"] <= 0) | ~np.isfinite(x["Z"]), pl, x["Z"])
            self.cache[k] = x
            for old in [q for q in self.cache if q[0] == kind and abs(q[1] - i) > 1]:
                del self.cache[old]
        if x.get("w") != w.tobytes():
            x["w"] = w.tobytes()
            if kind == "b":
                C = np.empty(x["D"].shape, np.float32)
                fr.mix_groups(x["C"], w, C)
                Dw = x["D"] * lamp_part(x.get("W"), w, C, x["C"].sum(0))
                x["mix"] = [C, Dw, np.dstack([x["A"], x["M"], x["M"]])]
            else:
                C = np.empty(x["bg"].shape[1:], np.float32)
                fr.mix_groups(x["bg"], w, C)
                x["mix"] = [C]
        return x

    def between(self, kind, s, cam, w):
        """the picture at s, seen by cam: its two neighbours moved by their real depth, then blended"""
        S = self.bs if kind == "b" else self.hs
        i = int(np.clip(np.searchsorted(S, s, "right") - 1, 0, len(S) - 2))
        f = float(np.clip((s - S[i]) / (S[i + 1] - S[i]), 0, 1))
        return warp_two(self.load(kind, i, w), self.load(kind, i + 1, w), f, cam)

    def fly(self, t, s, cam, w, live=None):
        """a path view at time t: everything in the final camera"""
        self.light(w)
        C0, D, am = self.between("b", s, cam, w)
        al, M = am[..., 0].copy(), am[..., 1]
        e = self.ev
        now, busy = np.zeros((self.n, 2), np.int64), np.zeros(self.n, np.int64)
        fr.classify(t, t + SHUTTER, e["at"], e["t0"], e["t1"], e["kind"], e["a"], e["b"], now, busy)
        delta = np.zeros_like(C0)
        self.rest_pass(delta, cam, busy == 0, np.arange(self.n), now, self.sizes(cam)[1].max() > 3)
        im = C0 + delta * D * M[..., None]
        self.busy_pass(im, al, C0, D, M, cam, t, busy)
        bg = live if live is not None else self.between("h", s, cam, w)[0]
        return im, al, bg


def lamp_part(W, w, C, total):
    """how the light on a white card changes when the lamps have strengths w"""
    if W is None:                        # plates from before the matt pictures: guessed from the board itself
        return C / np.maximum(total, 1e-7)
    p = np.empty(W.shape[1:], np.float32)
    fr.mix_groups(W, w, p)
    return cv2.resize(p, (C.shape[1], C.shape[0]), interpolation=cv2.INTER_LINEAR)


@njit(cache=True, fastmath=True)
def splat(Z, H, t, w, h, k, out):
    """depth of one picture carried into another camera: X' = H @ (x*z, y*z, z) + t in pixel units; nearest wins"""
    out[:] = 1e9
    hh, ww = Z.shape
    for y in range(hh):
        for x in range(ww):
            z = Z[y, x]
            X, Y = (x + 0.5) * z, (y + 0.5) * z
            zz = H[2, 0] * X + H[2, 1] * Y + H[2, 2] * z + t[2]
            if zz <= 0.01:
                continue
            u, v = (H[0, 0] * X + H[0, 1] * Y + H[0, 2] * z + t[0]) / zz * k - 0.5, (H[1, 0] * X + H[1, 1] * Y + H[1, 2] * z + t[1]) / zz * k - 0.5
            a, b = int(math.floor(u)), int(math.floor(v))
            for j in range(b, b + 2):
                for i in range(a, a + 2):
                    if 0 <= i < w and 0 <= j < h and zz < out[j, i]:
                        out[j, i] = zz


@njit(cache=True, fastmath=True)
def lookup(Zt, Zk, H, t, mx, my, wt):
    """for every target pixel with depth Zt: where it lies in the other picture, and whether that picture really saw it"""
    h, w = Zt.shape
    hh, ww = Zk.shape
    for y in range(h):
        for x in range(w):
            z = Zt[y, x]
            X, Y = (x + 0.5) * z, (y + 0.5) * z
            zz = H[2, 0] * X + H[2, 1] * Y + H[2, 2] * z + t[2]
            u, v = (H[0, 0] * X + H[0, 1] * Y + H[0, 2] * z + t[0]) / zz - 0.5, (H[1, 0] * X + H[1, 1] * Y + H[1, 2] * z + t[1]) / zz - 0.5
            mx[y, x], my[y, x] = u, v
            i, j = int(u + 0.5), int(v + 0.5)
            if i < 0 or j < 0 or i >= ww or j >= hh:
                wt[y, x] = 0.02
                continue
            r = (zz - Zk[j, i]) / zz
            # near the border of its picture a source fades out, so no edge of it can be seen
            e = min(max(min(min(u, ww - u), min(v, hh - v)) / (0.10 * ww), 0.02), 1.0)
            wt[y, x] = e * e * (3 - 2 * e) * (1.0 if r < 0.012 else max(0.03, 1 - (r - 0.012) * 40)) + 1e-4


def between_cams(a, b):
    """pixel rays times depth in camera a -> pixel coordinates times depth in camera b"""
    Ka = np.array([[a.f, 0, a.cx], [0, a.f, a.cy], [0, 0, 1]])
    Kb = np.array([[b.f, 0, b.cx], [0, b.f, b.cy], [0, 0, 1]])
    return Kb @ b.R @ a.R.T @ np.linalg.inv(Ka), Kb @ b.R @ (a.pos - b.pos)


def warp_two(p, q, f, cam):
    k = p["cam"].h / p["cam"].over / fc.H                 # the target depth is made at the size of the sources
    w, h = int(round(cam.w * k)), int(round(cam.h * k))
    best = None
    for x, g in ((p, 1 - f), (q, f)):
        H, t = between_cams(x["cam"], cam)
        z = np.empty((h, w), np.float32)
        splat(x["Z"], H, t, w, h, k, z)
        x["_z"] = z
    z = np.minimum(p["_z"], q["_z"]) if 0.02 < f < 0.98 else (p["_z"] if f <= 0.5 else q["_z"])
    hole = z > 1e8
    if hole.any():                                       # nobody saw it: it belongs to what lies behind
        zz = np.where(hole, 0, z)
        for _ in range(40):
            d = cv2.dilate(zz, np.ones((3, 3), np.uint8))
            zz = np.where(zz == 0, d, zz)
            if (zz > 0).all():
                break
        z = np.where(zz == 0, 10.0, zz).astype(np.float32)
    z = cv2.medianBlur(z.astype(np.float32), 3)
    Z = cv2.resize(z, (cam.w, cam.h), interpolation=cv2.INTER_LINEAR)
    out, tot = None, 0
    for x, g in ((p, 1 - f), (q, f)):
        if g < 0.001:
            continue
        H, t = between_cams(cam, x["cam"])
        mx, my, wt = (np.empty((cam.h, cam.w), np.float32) for _ in range(3))
        lookup(Z, x["Z"], H, t, mx, my, wt)
        wt = cv2.blur(wt, (5, 5)) * g
        im = [cv2.remap(c, mx, my, cv2.INTER_CUBIC if x["cam"].scale > 0.6 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).clip(0) * wt[..., None] for c in x["mix"]]
        out = im if out is None else [a + b for a, b in zip(out, im)]
        tot = tot + wt
    return [a / tot[..., None] for a in out]


# ---------------------------------------------------------------- people and dust, drawn in the camera
def person(phase, who, h=420):
    """a walking figure from the side as a mask, feet at the bottom; only ever used far out of focus"""
    w = h
    m = np.zeros((h, w), np.uint8)
    s = h / 1.86
    cx = w / 2
    P = lambda x, y: (int((cx + x * s) * 16), int((h - 4 - y * s) * 16))  # noqa: E731

    def limb(a, b, ra, rb):
        n = 14
        for i in range(n):
            t = i / (n - 1)
            cv2.circle(m, P(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t), int((ra + (rb - ra) * t) * s * 16), 255, -1, cv2.LINE_AA, 4)
    a = 2 * math.pi * phase
    bob = 0.018 * math.cos(2 * a)
    hip, neck = (0.0, 0.92 + bob), (0.045, 1.46 + bob)
    for k in (0, math.pi):
        th = 0.44 * math.sin(a + k)
        kn = max(0.06, 0.95 * math.sin(a + k + 1.9) ** 2 * (math.cos(a + k) > 0) + 0.10)
        knee = (hip[0] + 0.44 * math.sin(th), hip[1] - 0.44 * math.cos(th))
        foot = (knee[0] + 0.43 * math.sin(th - kn), knee[1] - 0.43 * math.cos(th - kn))
        limb(hip, knee, 0.095, 0.062)
        limb(knee, foot, 0.060, 0.040)
        limb(foot, (foot[0] + 0.15, foot[1] - 0.012), 0.040, 0.026)
        ar = -0.36 * math.sin(a + k)
        el = (neck[0] - 0.02 + 0.30 * math.sin(ar), neck[1] - 0.08 - 0.30 * math.cos(ar))
        limb((neck[0] - 0.02, neck[1] - 0.08), el, 0.060, 0.045)
        limb(el, (el[0] + 0.26 * math.sin(ar + 0.35), el[1] - 0.26 * math.cos(ar + 0.35)), 0.044, 0.032)
    limb(hip, (0.03, 1.18 + bob), 0.135, 0.145)
    limb((0.03, 1.18 + bob), (neck[0] - 0.01, neck[1] - 0.10), 0.152, 0.140)
    limb(neck, (0.075, 1.56 + bob), 0.080, 0.066)
    cv2.ellipse(m, P(0.080, 1.630 + bob), (int(0.100 * s * 16), int(0.124 * s * 16)), 8, 0, 360, 255, -1, cv2.LINE_AA, 4)
    if who in ("coat", "pair"):
        cv2.fillConvexPoly(m, np.array([P(-0.13, 1.40), P(0.16, 1.40), P(0.21 + 0.03 * math.sin(a), 0.60), P(-0.22 + 0.03 * math.sin(a), 0.60)], np.int32), 255, cv2.LINE_AA, 4)
    if who == "bag":                     # a case on wheels, pulled behind
        x0 = -0.62
        cv2.fillConvexPoly(m, np.array([P(x0 - 0.16, 0.07), P(x0 + 0.16, 0.05), P(x0 + 0.24, 0.66), P(x0 - 0.08, 0.68)], np.int32), 255, cv2.LINE_AA, 4)
        limb((x0 + 0.17, 0.62), (-0.18, 0.86 + bob), 0.012, 0.012)
    return m


def people(spec, cam, t, x, w):
    """dark soft figures between the camera and the board"""
    k = 1 / spec["board"]["unit"] / 3                     # module metres per real metre
    drop = spec["theme"]["hall"].get("place", {}).get("drop", 3.5)
    for e in spec.get("people", []):
        p = (t + SHUTTER / 2 - fc.when(spec, e["at"])) / e["secs"]
        if not 0 <= p <= 1:
            continue
        near = e.get("near", 1.5) * k
        sg = -1 if e.get("way", "right") == "left" else 1
        tall = e.get("tall", 1.74) * k
        floor = -drop * k
        # the points of the plane y = -near that meet the left and the right border of the picture
        c = cam.R.T @ np.array([[(u - cam.cx) / cam.f, (fc.H * 0.6 - cam.cy) / cam.f, 1.0] for u in (0, fc.W)]).T
        if min(c[1]) <= 1e-3 or cam.pos[1] > -near - 0.05:
            continue
        X = cam.pos[0] + c[0] * (-near - cam.pos[1]) / c[1]
        a, b = min(X) - tall * 0.62, max(X) + tall * 0.62
        for j, lag in enumerate((0.0, 0.42) if e.get("who") == "pair" else (0.0,)):
            px = a + (b - a) * p - lag * k if sg > 0 else b - (b - a) * p + lag * k
            y = -near - 0.35 * k * j
            m = person((px * sg / k / 1.45 + 0.37 * j) % 1.0, e.get("who", "walk"))
            if sg < 0:
                m = m[:, ::-1]
            t2 = tall * (1 - 0.07 * j) / 1.74 * 1.86
            z0 = floor
            head = cam.project([px, y, floor + tall])[0][1] / fc.H
            if "head" in e or head > 0.80:   # the camera stands on a gallery up at the board, and so do the people near it
                want = e.get("head", 0.52) * fc.H
                r_ = cam.R.T @ np.array([(cam.project([px, y, floor])[0][0] - cam.cx) / cam.f, (want - cam.cy) / cam.f, 1.0])
                z0 = cam.pos[2] + r_[2] * (y - cam.pos[1]) / r_[1] - tall
            Q = np.array([(px + sx * t2 / 2, y, z0 + sz * t2) for sx, sz in ((-1, 1), (1, 1), (1, 0), (-1, 0))])
            q, zz = cam.project(Q)
            if zz.min() < 0.03:
                continue
            H = cv2.getPerspectiveTransform(np.float32([[0, 0], [m.shape[1], 0], [m.shape[1], m.shape[0]], [0, m.shape[0]]]), (q / 4).astype(np.float32))
            r = max(float(cam.coc(zz.mean())), e.get("soft", 16.0)) / 4
            al = cv2.warpPerspective(np.ascontiguousarray(m).astype(np.float32) / 255, H, (fc.W // 4, fc.H // 4), flags=cv2.INTER_LINEAR)
            step = (b - a) / e["secs"] * SHUTTER * cam.f / zz.mean() / 4
            al = lens(al, r)
            al = cv2.blur(al, (max(1, int(step)) | 1, 1))
            al = cv2.GaussianBlur(al, (0, 0), 0.8)
            al = cv2.resize(al, (fc.W, fc.H), interpolation=cv2.INTER_CUBIC).clip(0, 1)[..., None] * e.get("dark", 0.97)
            tint = np.array(e.get("color", [0.0035, 0.0035, 0.0045]), np.float32) * float(np.mean(w) + 0.1)
            x = x * (1 - al) + al * tint
    return x


def rain(spec, t, bg, cam=None):
    """thin soft streaks falling behind the board, lit by whatever stands behind them; `pane` [x0, x1, y, z0, z1] in board metres keeps them behind one window"""
    r = spec.get("rain")
    if not r:
        return bg
    k = min(1, max(0, (t - fc.when(spec, r.get("from", -9))) / 0.8), max(0, (fc.when(spec, r.get("until", 1e6)) - t) / 1.5 + 1))
    if k <= 0:
        return bg
    rng = np.random.default_rng(5)
    n = int(420 * r.get("amount", 0.5))
    near = rng.uniform(0.35, 1.0, n)
    v = 1500 + 2300 * near                                # pixels a second
    x0, y0 = rng.uniform(-40, fc.W + 40, n), rng.uniform(0, 1, n)
    y = (y0 * 2400 + v * t) % 2400 - 240
    turn = np.floor((y0 * 2400 + v * t) / 2400)
    lay = np.zeros((fc.H // 2, fc.W // 2), np.float32)
    for i in range(n):
        x = (x0[i] + 397.0 * turn[i]) % (fc.W + 80) - 40
        ln = v[i] / 60 * 1.4
        cv2.line(lay, (int(x * 8), int(y[i] * 8)), (int((x + ln * 0.05) * 8), int((y[i] + ln) * 8)), float(0.10 + 0.22 * near[i] ** 2), 1, cv2.LINE_AA, 4)
    lay = cv2.resize(cv2.GaussianBlur(lay, (0, 0), 0.9), (fc.W, fc.H), interpolation=cv2.INTER_LINEAR)[..., None] * k
    if cam is not None and "pane" in r:
        a, b, y, c, d = r["pane"]
        q, z = cam.project(np.array([(a, y, d), (b, y, d), (b, y, c), (a, y, c)]))
        m = np.zeros((fc.H, fc.W), np.uint8)
        if z.min() > 0.05:
            cv2.fillConvexPoly(m, np.round(q.clip(-9000, 9000)).astype(np.int32), 255, cv2.LINE_AA)
        lay = lay * (cv2.GaussianBlur(m, (0, 0), 2)[..., None] / 255)
    lit = cv2.resize(cv2.GaussianBlur(cv2.resize(bg, (54, 96), interpolation=cv2.INTER_AREA), (0, 0), 5), (fc.W, fc.H), interpolation=cv2.INTER_LINEAR)
    return bg * (1 - 0.35 * lay) + lay * (lit * 1.5 + 0.006)


def dust(spec, cam, t, x, w):
    """motes that drift through the light in front of the board"""
    d = spec.get("dust")
    if not d:
        return x
    k = 1 / spec["board"]["unit"] / 3
    lay = np.zeros((fc.H // 2, fc.W // 2), np.float32)
    n = int(260 * d.get("amount", 0.5))
    rng = np.random.default_rng(21)
    P = rng.uniform(0, 1, (n, 3))
    v = rng.normal(0, 1, (n, 3)) * [0.05, 0.03, 0.03] + [0.03, 0, -0.012]
    q = (P + v * t / 2.6) % 1.0
    ctr = cam.pos + cam.R[2] * cam.dist * 0.62
    X = ctr + (q - 0.5) * [2.6 * k * 1.6, 0.75 * cam.dist, 3.6 * k * 1.6]
    uv, z = cam.project(X)
    ph = rng.uniform(0, 6.28, n)
    for i in range(n):
        if z[i] < 0.05 or X[i, 1] > -0.02 or not (0 < uv[i, 0] < fc.W and 0 < uv[i, 1] < fc.H):
            continue
        r = min(max(0.6, float(cam.coc(z[i])) / 2), 16.0)
        g = (0.55 + 0.45 * math.sin(ph[i] + t * 1.3)) * rng.uniform(0.3, 1.0) / (r * r + 0.8)
        a, b = uv[i] / 2
        one = np.zeros((int(2 * r) + 5,) * 2, np.float32)
        cv2.circle(one, (one.shape[0] // 2,) * 2, max(1, int(r)), 1.0, -1, cv2.LINE_AA)
        x0, y0 = int(a) - one.shape[0] // 2, int(b) - one.shape[0] // 2
        if x0 < 0 or y0 < 0 or x0 + one.shape[0] > lay.shape[1] or y0 + one.shape[0] > lay.shape[0]:
            continue
        lay[y0:y0 + one.shape[0], x0:x0 + one.shape[0]] += one * g
    lay = cv2.resize(cv2.GaussianBlur(lay, (0, 0), 0.7), (fc.W, fc.H), interpolation=cv2.INTER_LINEAR)
    lit = cv2.resize(cv2.GaussianBlur(cv2.resize(x, (108, 192), interpolation=cv2.INTER_AREA), (0, 0), 14), (fc.W, fc.H), interpolation=cv2.INTER_LINEAR)
    col = np.array(d.get("color", [1.0, 0.92, 0.8]), np.float32)
    return x + lay[..., None] * col * (lit.mean(-1, keepdims=True) * 5.0 + 0.012) * d.get("gain", 1.0)


# ---------------------------------------------------------------- camera and exposure
def hand(t, seed, amount):
    """a person holding a camera: slow drift, a little breathing, no jitter"""
    def n(k, *fr):
        return sum(math.sin(2 * math.pi * (f * t + fc.h01(seed, k, i))) * a for i, (f, a) in enumerate(fr)) * amount
    lo = ((0.17, 1.0), (0.39, 0.55), (0.83, 0.22), (1.9, 0.05))
    return {"x": 0.0024 * n("x", *lo), "y": 0.0021 * n("y", *lo), "roll": 0.10 * n("r", *lo), "sx": 3.4 * n("sx", *lo), "sy": 3.0 * n("sy", *lo), "in": 0.0012 * n("i", *lo)}


def move_at(shot, t):
    mv = shot.get("move", {})
    a, b = mv.get("from", {}), mv.get("to", {})
    t0, t1 = shot["f0"] / fc.FPS, shot["f1"] / fc.FPS
    if "secs" in mv:
        t0 += mv["secs"][0]
        t1 = min(t1, shot["f0"] / fc.FPS + mv["secs"][1])
    p = fc.ease((t - t0) / max(1e-6, t1 - t0), mv.get("ease", "inout"))
    out = {}
    for k in set(a) | set(b):
        d = 1.0 if k == "zoom" else 0.0
        out[k] = a.get(k, d) * (1 - p) + b.get(k, d) * p
    return out


def plane_map(cam, s, n, w, h):
    """homography from a square map of the board plane, s metres wide and n pixels, into the picture of cam"""
    P = np.array([(-s / 2, 0, s / 2), (s / 2, 0, s / 2), (s / 2, 0, -s / 2), (-s / 2, 0, -s / 2)])
    return cv2.getPerspectiveTransform(np.float32([[0, 0], [n, 0], [n, n], [0, n]]), cam.project(P)[0].astype(np.float32))


def beams(spec, t, im, cam, share):
    """patches of light that wander over the board; share: name of lamp -> its part of the light, per pixel"""
    for b in spec.get("beams", []):
        p = (t - fc.when(spec, b["at"])) / b["secs"]
        if not 0 < p < 1:
            continue
        B = spec["board"]
        (c0, r0), (c1, r1) = b["from"], b["to"]
        q = fc.ease(p, b.get("ease", "soft"))
        x, z = fc.cell_centre(c0 + (c1 - c0) * q, r0 + (r1 - r0) * q, B["cols"], B["rows"])
        n, s = 256, 2.2 * max(B["cols"] * fc.PW, B["rows"] * fc.PH) + 4 * b.get("width", 2) * fc.PW
        g = (np.arange(n) + 0.5) / n * s - s / 2
        X, Z = np.meshgrid(g, -g)
        r = np.hypot((X - x) + 0.25 * (Z - z), (Z - z) / b.get("tall", 2.2)) / (b.get("width", 2) * fc.PW / 2)
        m = 1 / (1 + np.maximum(r, 1e-3) ** 5)
        m = m * min(1, p * 8, (1 - p) * 8) * b.get("gain", 1.6)
        m = cv2.warpPerspective(m.astype(np.float32), plane_map(cam, s, n, cam.w, cam.h), (cam.w, cam.h), flags=cv2.INTER_LINEAR)
        im = im * (1 + m[..., None] * share(b.get("lamp")) * np.array(b.get("color", [1, 1, 1]), np.float32))
    return im


def fan_shadow(spec, view, t):
    """a ceiling fan turning in front of the sun: how much of the key light reaches each point, in the plate"""
    g = spec["theme"].get("fan")
    lamp = next((l["name"] for l in spec["theme"]["lights"] if l.get("gobo")), None)
    if not g or lamp not in view.names or view.path:
        return None
    i = view.names.index(lamp)
    K = (view.C[i].mean(-1) * view.film.w[i].mean() / (view.C0.mean(-1) + 1e-5)).clip(0, 1)
    n = 360
    s = 2.4
    y, x = np.mgrid[0:n, 0:n].astype(np.float32) / n * s - s / 2
    cx, cy = g.get("at", [0.2, 0.1])
    rad, th = np.hypot(x - cx, y - cy), np.arctan2(y - cy, x - cx)
    b = g.get("blades", 3)
    ph = (th * b / (2 * math.pi) + b * g.get("turns", 0.35) * t) % 1.0
    half = g.get("width", 0.16) / np.maximum(rad, 0.05) * b / (2 * math.pi) / 2
    d = (half - np.abs(ph - 0.5)) * np.maximum(rad, 0.05) * 2 * math.pi / b
    soft = g.get("soft", 0.05)
    blade = np.clip(d / soft + 0.5, 0, 1) * np.clip((g.get("reach", 0.95) - rad) / soft + 0.5, 0, 1)
    hub = np.clip((0.09 - rad) / soft + 0.5, 0, 1)
    m = 1 - g.get("dark", 0.75) * np.maximum(blade, hub)
    P = np.array([(-s / 2, 0, -s / 2), (s / 2, 0, -s / 2), (s / 2, 0, s / 2), (-s / 2, 0, s / 2)])
    H = cv2.getPerspectiveTransform(np.float32([[0, 0], [n, 0], [n, n], [0, n]]), view.cam.project(P)[0].astype(np.float32))
    m = cv2.warpPerspective(m.astype(np.float32), H, (view.cam.w, view.cam.h), borderValue=1.0)
    return 1 - K * (1 - m)


class Film:
    def __init__(self, rid, plates="plates"):
        self.spec = fc.load_spec(rid)
        self.plates = plates
        self.sol = fc.solve(self.spec)
        self.ev = fc.flat(self.sol)
        self.shots = fc.shots(self.spec, self.sol)
        self.art = Print(self.spec, self.sol)
        self.view = None
        self.part = None
        rng = np.random.default_rng(3)
        g = [cv2.GaussianBlur(rng.standard_normal((fc.H + 128, fc.W + 128)).astype(np.float32), (0, 0), 0.75) for _ in range(3)]
        self.grain = [x / x.std() for x in g]
        G = self.spec["theme"]["grade"]
        y, x = np.mgrid[0:fc.H, 0:fc.W].astype(np.float32)
        d = np.hypot((x - fc.W / 2) / 1100, (y - fc.H / 2) / 1100)
        self.vig = (1 - G["vignette"] * d ** 2.2).clip(0.2, 1).astype(np.float32)
        self.G = G

    def shot_of(self, f):
        return next(s for s in reversed(self.shots) if s["f0"] <= f)

    def weights(self, names, t):
        on = fc.light_at(self.spec, t + SHUTTER / 2)
        return np.array([on.get(n, np.ones(3)) for n in names], np.float32).round(4)

    def linear(self, f):
        s = self.shot_of(f)
        if self.view is None or self.view.name != s["view"]:
            lo, hi = self.part or (0, 1 << 30)
            self.view = View(self, s["view"], self.plates, [(max(q["f0"], lo), min(q["f1"], hi)) for q in self.shots if q["view"] == s["view"] and q["f1"] > lo and q["f0"] < hi])
        V = self.view
        t = f / fc.FPS
        w = self.w = self.weights(V.names, t)
        mv = move_at(s, t)
        for k, x in hand(t, s["view"] + str(s["f0"]), s.get("hand", 1.0) * (0.55 if V.path else 1.0)).items():
            mv[k] = mv.get(k, 0) + x
        if s.get("kick"):                    # the whole case trembles a little when something settles
            for h in self.sol["holds"]:
                d = t - h["at"]
                if 0 <= d < 0.35 and h["run"] > 0:
                    mv["sy"] = mv.get("sy", 0) + s["kick"] * math.exp(-d * 16) * math.sin(d * 75)
        live = self.live(V, f, w)
        size = (fc.W, fc.H)
        w2, h2 = V.cols * fc.PW / 2, V.rows * fc.PH / 2
        P = np.array([(-w2, 0, h2), (w2, 0, h2), (w2, 0, -h2), (-w2, 0, -h2)])
        if V.path:
            p = fc.ride(s, V.v, t)
            cam = fc.Cam(fc.path_view(V.v, p), V.cols, V.rows, 1.0, 1.0, mv)
            im, al, bg = V.fly(t, p, cam, w, None if live is None else over(live[0], live[1], cam))
            im = beams(self.spec, t, im, cam, lambda name: 1.0)
            c0 = cam
        else:
            cam = fc.Cam(V.v, V.cols, V.rows, 1.0, 1.0, mv)
            im, al, c0 = V.frame(t, w)
            fan = fan_shadow(self.spec, V, t)
            if fan is not None:
                im = im * fan[..., None]
            im = beams(self.spec, t, im, c0, lambda name: V.C[V.names.index(name)] / np.maximum(V.Csum, 1e-6) if name in V.names else 1.0)
            bg = over(*live, cam) if live is not None else over(V.bg, c0, cam)
        bg = rain(self.spec, t, bg, cam)
        q0 = c0.project(P)[0] - 0.5
        rf = V.v.get("floor")
        if rf:                               # a polished floor repeats the board upside down, softer with distance
            Pm = P.copy()
            Pm[:, 2] = 2 * rf["z"] - P[:, 2]
            Hm = cv2.getPerspectiveTransform(q0.astype(np.float32), (cam.project(Pm)[0] - 0.5).astype(np.float32))
            m = cv2.warpPerspective(np.dstack([im, al]), Hm, size, flags=cv2.INTER_LINEAR)
            sy = rf.get("blur", 9)
            m = cv2.GaussianBlur(m, (0, 0), sigmaX=sy * 0.35, sigmaY=sy)
            k = rf.get("k", 0.35)
            bg = bg * (1 - k * m[..., 3:4]) + k * m[..., :3] * rf.get("gain", 1.0)
        a = np.dstack([im, al])
        if not V.path:
            H = cv2.getPerspectiveTransform(q0.astype(np.float32), (cam.project(P)[0] - 0.5).astype(np.float32))
            a = cv2.warpPerspective(a, H, size, flags=cv2.INTER_CUBIC)
        x = a[..., :3] + bg * (1 - a[..., 3:4].clip(0, 1))
        x = dust(self.spec, cam, t, x, w)
        x = people(self.spec, cam, t, x, w)
        return x, s

    def live(self, V, f, w):
        """a picture of the hall made for exactly this frame, because something drives through it"""
        p = V.dir / f"{V.name}.live" / f"{f}.npz"
        if not p.exists():
            return None
        z = np.load(p)
        bg = np.empty(z["bg"].shape[1:], np.float32)
        fr.mix_groups(z["bg"].astype(np.float32), w, bg)
        return bg, fc.Cam(json.loads(str(z["view"])), V.cols, V.rows, float(z["over"]), float(z["scale"]))

    def frame(self, f):
        x, s = self.linear(f)
        G = self.G
        e = 2.0 ** (G["exposure"] + self.view.v.get("exposure", 0.0) + s.get("exposure", 0.0))
        gain = np.array([e * (1 + G["temp"]), e, e * (1 - G["temp"])], np.float32)
        gr = self.grain[f % 3]
        ox, oy = int(fc.h01("gx", f) * 127), int(fc.h01("gy", f) * 127)
        out = np.empty((fc.H, fc.W, 3), np.uint8)
        expose(x.astype(np.float32), gr[oy:oy + fc.H, ox:ox + fc.W], self.vig, gain, G["contrast"], G["sat"], G["black"], G["grain"], out)
        return out


def over(bg, c, cam):
    """the place seen by a camera that moved only a little: turned and shifted as something far away"""
    K0 = np.array([[c.f, 0, c.cx - 0.5], [0, c.f, c.cy - 0.5], [0, 0, 1]])
    if bg.shape[1] != c.w:
        q = bg.shape[1] / c.w
        K0 = np.diag([q, q, 1]) @ K0
    K1 = np.array([[cam.f, 0, cam.cx - 0.5], [0, cam.f, cam.cy - 0.5], [0, 0, 1]])
    return cv2.warpPerspective(bg, K1 @ cam.R @ c.R.T @ np.linalg.inv(K0), (fc.W, fc.H), flags=cv2.INTER_LINEAR if bg.shape[1] > 900 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).clip(0)


ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "5", "-pix_fmt", "yuv420p", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]


def main():
    ap = argparse.ArgumentParser(description="Develop frames of a split-flap film")
    ap.add_argument("id")
    ap.add_argument("--frames", help="a list like 0,45,90 or a range like 40-60: writes PNG stills instead of the film")
    ap.add_argument("--out")
    ap.add_argument("--view", help="one still from this view whatever the shot list says")
    ap.add_argument("--at", type=float, default=1.0, help="second of the board shown with --view")
    ap.add_argument("--look", action="store_true", help="use the quick plates of `flap.sh look`")
    ap.add_argument("--part", help="k/n: develop one part of the film (used by flap.sh film)")
    a = ap.parse_args()
    base = fc.ROOT / "out/flap" / a.id
    film = Film(a.id, "look_plates" if a.look else "plates")
    n = film.shots[-1]["f1"]
    if a.view:
        out = pathlib.Path(a.out or base / "look")
        out.mkdir(parents=True, exist_ok=True)
        v = film.spec["views"][a.view]
        many = "path" in v and a.look        # of a path: its beginning, its middle and its end
        for i in range(3) if many else [None]:
            name = a.view if i is None else f"{a.view}.k{i}"
            if many:
                film.spec["views"][name] = fc.path_view(v, i / 2)
            film.view = None
            film.shots = [{"view": name, "f0": 0, "f1": n, "hand": 0}]
            cv2.imwrite(str(out / f"{name}.png"), film.frame(int(a.at * fc.FPS))[..., ::-1])
            print(out / f"{name}.png")
        return
    if a.frames:
        out = pathlib.Path(a.out or base / "stills")
        out.mkdir(parents=True, exist_ok=True)
        fs = []
        for x in a.frames.split(","):
            fs += range(int(x.split("-")[0]), int(x.split("-")[1]) + 1) if "-" in x else [int(x)]
        for f in fs:
            cv2.imwrite(str(out / f"{f:04d}.png"), film.frame(f)[..., ::-1])
        return
    k, m = map(int, (a.part or "0/1").split("/"))
    lo, hi = n * k // m, n * (k + 1) // m
    film.part = (lo, hi)
    (base / "parts").mkdir(parents=True, exist_ok=True)
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{fc.W}x{fc.H}", "-r", "30", "-i", "-", *ENC, "-threads", "1", str(base / f"parts/{k}.mp4")], stdin=subprocess.PIPE)
    for f in range(lo, hi):
        p.stdin.write(film.frame(f).tobytes())
        if (f - lo) % 30 == 0:
            print(f"part {k}: {f - lo}/{hi - lo}", flush=True)
    p.stdin.close()
    if p.wait():
        raise SystemExit("ffmpeg failed")


if __name__ == "__main__":
    main()
