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

cv2.setNumThreads(1)
TXW, TXH = 680, 512        # one half flap at 8 px per millimetre
SHUTTER = 1 / 60


# ---------------------------------------------------------------- print
class Print:
    """the artwork of every flap: letter halves in worn ink on worn plastic, as linear albedo"""

    def __init__(self, theme):
        self.f = theme["flap"]
        self.base = np.array(self.f["color"], np.float32)
        self.font = str(fc.CACHE / "fonts" / f"{self.f['font']}.ttf")
        self.glyphs, self.done = {}, {}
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

    def glyph(self, ch):
        """ink coverage of the whole letter over both halves; tall as `cap`, wide letters pressed to the flap width"""
        if ch in self.glyphs:
            return self.glyphs[ch]
        SS = 2
        w, h = TXW * SS, (2 * TXH + int(2 * fc.R0 * 8000)) * SS
        im = Image.new("L", (w * 2, h), 0)
        if ch.strip() and ch not in fc.COLOURS:
            cap = self.f["cap"] * h
            f0 = ImageFont.truetype(self.font, 1000)
            hb = f0.getbbox("H", anchor="ls")
            size = int(1000 * cap / (hb[3] - hb[1]))
            f = ImageFont.truetype(self.font, size)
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
        self.glyphs[ch] = (top, bot)
        return self.glyphs[ch]

    def half(self, ch, lower, key, row_ink=None, size=None):
        """albedo picture (hinge in row 0) of the upper or lower half of a letter on one particular flap, at the size it is needed"""
        v = int(fc.h01("w", *key, ch, lower) * len(self.wear) * 2)
        k = (ch, lower, v, tuple(row_ink or ()), size)
        if k in self.done:
            return self.done[k]
        W = {n: (x[:, ::-1] if v % 2 else x) for n, x in self.wear[v // 2].items()}
        ink = self.glyph(ch)[1 if lower else 0]
        shade = 0.80 + 0.45 * fc.h01("shade", v, ch)
        plastic = self.base[None, None] * (shade * (1 + 0.22 * W["smudge"]))[..., None]
        col = np.array(row_ink or self.f["ink"], np.float32)
        if ch in fc.COLOURS:
            col = np.array(self.f.get("colours", {}).get(ch) or {"r": [0.50, 0.022, 0.014], "a": [0.62, 0.27, 0.012], "g": [0.030, 0.30, 0.085], "w": [0.74, 0.72, 0.66]}[ch], np.float32)
            ink = np.ones_like(ink)
        a = ink * (1 - 0.75 * W["chips"]) * (1 - 0.35 * W["scr"])
        alb = plastic * (1 - a[..., None]) + col * a[..., None] * (1 - 0.055 * np.clip(W["smudge"], 0, 2))[..., None]
        for n, amt, c in (("edge", 0.55, 0.085), ("scr", 0.55, 0.075), ("dust", 0.7, 0.22)):
            m = (W[n] * amt * (1 - 0.7 * ink * (n != "edge")))[..., None].clip(0, 1)
            alb = alb * (1 - m) + c * m
        alb = alb.astype(np.float32)
        if size:
            alb = cv2.resize(alb, size, interpolation=cv2.INTER_AREA)
        self.done[k] = alb
        return alb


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


# ---------------------------------------------------------------- one camera view
class View:
    def __init__(self, spec, sol, name, art):
        z = np.load(fc.ROOT / "out/flap" / spec["id"] / spec.get("plates_dir", "plates") / f"{name}.npz")
        self.spec, self.sol, self.art, self.name = spec, sol, art, name
        B = spec["board"]
        self.cols, self.rows = B["cols"], B["rows"]
        self.v = spec["views"][name]
        shot = json.loads(str(z["view"]))
        geo = ("at", "across", "fov", "az", "el", "roll", "px", "ap", "focus", "out")
        if any(shot.get(k) != self.v.get(k) for k in geo):
            raise SystemExit(f"view {name}: the camera changed after its plates were rendered; run `flap.sh plates {spec['id']} {name}`")
        self.cam = fc.Cam(self.v, self.cols, self.rows, float(z["over"]), float(z["scale"]))
        f4 = lambda k: z[k].astype(np.float32)  # noqa: E731
        self.bg, self.C0, self.A0, self.D, self.M = f4("bg"), f4("C"), f4("A"), f4("D"), f4("M")
        self.K = f4("K") if "K" in z.files else None
        self.S, self.L, self.G = f4("S"), f4("L"), f4("G")
        self.sa, self.la = np.append(z["sa"], 178.0), z["la"].astype(float)
        self.alb0 = art.base
        self.board = self.C0.copy()
        self.state, self.cache = {}, {}
        k = max(3, int(self.cam.f * 0.004 / self.cam.dist) | 1)
        self.win = cv2.morphologyEx(self.M, cv2.MORPH_CLOSE, np.ones((k * 2 + 1, k * 2 + 1)))
        self.cells = {}
        for r in range(self.rows):
            for c in range(self.cols):
                g = self._cell(r, c)
                if g:
                    self.cells[r, c] = g
        self.order = sorted(self.cells, key=lambda k: -self.cells[k]["z"])

    def _cell(self, r, c):
        cx, cz = fc.cell_centre(c, r, self.cols, self.rows)
        pts = [(cx + sx * fc.PW / 2, 0, cz + sz * fc.PH / 2) for sx in (-1, 1) for sz in (-1, 1)]
        out = [(cx + sx * fc.FW / 2, -(fc.R0 + fc.FL) * math.sin(math.radians(a)), cz + (fc.R0 + fc.FL) * math.cos(math.radians(a))) for sx in (-1, 1) for a in (35, 60, 90, 120, 145)]
        q, _ = self.cam.project(np.array(pts + out))
        zc = float(self.cam.project([cx, 0, cz])[1])
        r_ = float(self.cam.coc(zc)) + 3
        x0, y0 = np.floor(q.min(0) - r_).astype(int)
        x1, y1 = np.ceil(q.max(0) + r_).astype(int)
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, self.cam.w), min(y1, self.cam.h)
        if x1 - x0 < 4 or y1 - y0 < 4:
            return None
        quad = self.cam.project(np.array([pts[0], pts[1], pts[3], pts[2]]))[0]
        m = np.zeros((y1 - y0, x1 - x0), np.float32)
        cv2.fillConvexPoly(m, np.round((quad - [x0, y0] - 0.5) * 16).astype(np.int32), 1.0, cv2.LINE_AA, 4)
        size = np.linalg.norm(quad[3] - quad[0]) * fc.FW / fc.PW, np.linalg.norm(quad[1] - quad[0]) * fc.FL / fc.PH
        # texture size a little above the size on screen, so letters stay sharp and never shimmer
        tw = int(np.clip(size[0] * 1.35, 12, TXW))
        th = int(np.clip(size[1] * 1.35, 10, TXH))
        v = self.cam.pos - np.array([cx, 0, cz])
        # a shadow fades out on the sheet before it reaches the next module, so no border can show
        edge = cv2.distanceTransform(cv2.copyMakeBorder((m > 0.5).astype(np.uint8), 1, 1, 1, 1, cv2.BORDER_REPLICATE), cv2.DIST_L2, 3)[1:-1, 1:-1]
        reach = max(1.5, 0.055 * np.linalg.norm(quad[3] - quad[0]))
        soft = np.clip(edge / reach, 0, 1)
        soft = soft * soft * (3 - 2 * soft)
        return {"soft": soft[..., None].astype(np.float32), "c": (cx, cz), "box": (x0, y0, x1, y1), "mask": m[..., None], "tex": (tw, th), "z": zc, "coc": float(self.cam.coc(zc)),
                "view": math.degrees(math.atan2(-v[1], v[2])), "px": size}

    def ink(self, r):
        return next((x.get("ink") for x in self.spec["rows"] if x["row"] == r and x.get("ink")), None)

    def warp(self, g, tex, deg, side, inter=cv2.INTER_LINEAR):
        """lay a texture (hinge in row 0) on a flap at an angle, into the patch of its module"""
        x0, y0, x1, y1 = g["box"]
        h, w = tex.shape[:2]
        U, V = np.array([0, 1, 1, 0.0]), np.array([0, 0, 1, 1.0])
        p, _ = fp(g["c"], deg, U, V, side)
        q, zz = self.cam.project(p)
        src = np.float32([[0.5, 0.5], [w + 0.5, 0.5], [w + 0.5, h + 0.5], [0.5, h + 0.5]])   # one empty pixel all round gives soft edges
        H = cv2.getPerspectiveTransform(src, (q - [x0 + 0.5, y0 + 0.5]).astype(np.float32))
        t = cv2.copyMakeBorder(tex, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0)
        return cv2.warpPerspective(t, H, (x1 - x0, y1 - y0), flags=inter), float(zz.mean())

    def still(self, r, c, top, bot):
        """the module at rest with these two halves, without shadows: extra light because of the ink, kept until it changes"""
        k = (r, c, top, bot)
        if k in self.cache:
            return self.cache[k]
        g = self.cells[r, c]
        x0, y0, x1, y1 = g["box"]
        ta, ba = fc.rest_angles(r, c)
        ink = self.ink(r)
        acc = np.zeros((y1 - y0, x1 - x0, 3), np.float32)
        for ch, low, a, side in ((top, 0, ta, 1), (bot, 1, ba, -1)):
            t = self.art.half(ch, low, (r, c), ink, g["tex"])
            rgba = np.dstack([t - self.alb0, np.ones(t.shape[:2], np.float32)])
            w, _ = self.warp(g, rgba, a, side)
            acc += w[..., :3]
        acc = lens(acc, g["coc"])
        d = acc * self.D[y0:y1, x0:x1] * self.M[y0:y1, x0:x1, None]
        if len(self.cache) > 900:
            self.cache.clear()
        self.cache[k] = d
        return d

    def shadow(self, r, c, air):
        """how much light the flaps in the air leave on the things behind them"""
        g = self.cells[r, c]
        if "S" not in g:
            x0, y0, x1, y1 = g["box"]
            s = self.S.shape[2] / self.cam.w
            M = np.float32([[1 / s, 0, -x0 + 0.5 / s - 0.5], [0, 1 / s, -y0 + 0.5 / s - 0.5]])
            st = [cv2.warpAffine(k, M, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for k in self.S]
            g["S"] = np.stack(st + [np.ones_like(st[0])]).astype(np.float32)
        out = None
        for a in air:
            i = int(np.clip(np.searchsorted(self.sa, a) - 1, 0, len(self.sa) - 2))
            f = float(np.clip((a - self.sa[i]) / (self.sa[i + 1] - self.sa[i]), 0, 1))
            s = g["S"][i] * (1 - f) + g["S"][i + 1] * f
            out = s if out is None else out * s
        return 1 - (1 - out) * g["soft"]

    def meet(self, r, c, angle):
        """how the light on the flap in the air must change so that it equals the resting plate at both ends of the fall"""
        g = self.cells[r, c]
        if "meet" not in g:
            x0, y0, x1, y1 = g["box"]
            g["meet"] = (np.ones(3, np.float32),) * 2
            rest = self.C0[y0:y1, x0:x1] + self.still(r, c, " ", " ")
            out = []
            for a in fc.rest_angles(r, c):
                w = self.flap(r, c, (" ", " "), a)
                m = w[..., 3] > 0.98
                k = rest[m].mean(0) / np.maximum(w[..., :3][m].mean(0), 1e-6) if m.sum() > 40 else np.ones(3)
                out.append(np.clip(k, 0.6, 1.6).astype(np.float32))
            g["meet"] = tuple(out)
        top, bot = g["meet"]
        t, b = np.clip((32 - angle) / 28, 0, 1), np.clip((angle - 146) / 28, 0, 1)
        return 1 + (top - 1) * t + (bot - 1) * b

    def flap(self, r, c, ch, a, dim=1.0):
        """one flap in the air: (premultiplied colour + coverage) in the patch of its module"""
        g = self.cells[r, c]
        low = a > g["view"]                 # past the line of sight we see its back, which carries the lower half of the next letter
        letter, side = (ch[1], -1) if low else (ch[0], 1)
        s = 1 if low else 0
        i = int(np.clip(np.searchsorted(self.la, a) - 1, 0, len(self.la) - 2))
        f = float(np.clip((a - self.la[i]) / (self.la[i + 1] - self.la[i]), 0, 1))
        D = self.L[i, r, c, s] * (1 - f) + self.L[i + 1, r, c, s] * f
        G = self.G[i, r, c, s] * (1 - f) + self.G[i + 1, r, c, s] * f
        gloss = np.maximum(G - D * self.alb0, 0)
        t = self.art.half(letter, 1 if low else 0, (r, c), self.ink(r), g["tex"])
        size = (t.shape[1], t.shape[0])
        col = t * cv2.resize(D, size, interpolation=cv2.INTER_LINEAR) + cv2.resize(gloss, size, interpolation=cv2.INTER_LINEAR)
        dim = dim * self.meet(r, c, a)
        rgba = np.dstack([col * dim, np.ones(size[::-1], np.float32)])
        # the part still behind the front sheet is hidden by it
        depth = math.sin(math.radians(a)) * (fc.R0 + fc.FL * np.linspace(0, 1, size[1]))
        inside = np.repeat((depth < fc.RECESS).astype(np.float32)[:, None], size[0], 1)
        w, zz = self.warp(g, np.dstack([rgba, inside]), a, side)
        x0, y0, x1, y1 = g["box"]
        # the worn edge at the tip, a thin strip as thick as the flap
        tip = np.zeros((4, size[0], 4), np.float32)
        tip[..., :3] = (0.075 * D[-1].mean(0) * 1.3 + gloss[-1].mean(0) * 0.8) * dim
        tip[..., 3] = 1
        pa, _ = fp(g["c"], a, np.array([0, 1.0]), np.array([1, 1.0]), 1)
        pb, _ = fp(g["c"], a, np.array([1, 0.0]), np.array([1, 1.0]), -1)
        q, _ = self.cam.project(np.concatenate([pa, pb]))
        q = (q - [x0 + 0.5, y0 + 0.5]).astype(np.float32)
        if abs(cv2.contourArea(q)) > 0.3 * g["px"][0]:
            H = cv2.getPerspectiveTransform(np.float32([[0.5, 0.5], [size[0] + 0.5, 0.5], [size[0] + 0.5, 4.5], [0.5, 4.5]]), q)
            e = cv2.warpPerspective(cv2.copyMakeBorder(tip, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0), H, (x1 - x0, y1 - y0))
            w[..., :4] += e * (1 - w[..., 3:4])
        hide = 1 - w[..., 4] * (1 - self.win[y0:y1, x0:x1])
        w = w[..., :4] * hide[..., None]
        return lens(w, float(self.cam.coc(zz)))

    def frame(self, t):
        """the board as this camera's plate sees it at time t (shutter open for half a frame)"""
        busy = []
        for key in self.order:
            m = self.sol["mods"][key]
            a = fc.shown(m, t)
            b = fc.shown(m, t + SHUTTER)
            if a[2] or b[2]:
                busy.append(key)
                self.state.pop(key, None)
            elif self.state.get(key) != b[:2]:
                self._rest(key, b[0], b[1])
                self.state[key] = b[:2]
        im, al = self.board.copy(), self.A0
        if busy:
            al = al.copy()
        for key in busy:
            self._busy(key, t, im, al)
        return im, al

    def _rest(self, key, top, bot):
        g = self.cells[key]
        x0, y0, x1, y1 = g["box"]
        p = self.board[y0:y1, x0:x1]
        p += g["mask"] * (self.C0[y0:y1, x0:x1] + self.still(*key, top, bot) - p)

    def _busy(self, key, t, im, al):
        g = self.cells[key]
        x0, y0, x1, y1 = g["box"]
        big = max(g["px"])
        K = int(np.clip(6 + big * 0.2, 7, 40))
        r, c = key
        _, ba = fc.rest_angles(r, c)
        before = im[y0:y1, x0:x1].copy()
        ab = al[y0:y1, x0:x1].copy()
        acc, aa = np.zeros_like(before), np.zeros_like(ab)
        C0 = self.C0[y0:y1, x0:x1]
        for k in range(K):
            ts = t + SHUTTER * (k + 0.5) / K
            top, bot, air = fc.shown(self.sol["mods"][key], ts)
            fl = [(float(fc.flap_angle(ts - f["t0"], f["t1"] - f["t0"], ba)), f) for f in air]
            base = C0 + self.still(r, c, top, bot)
            if fl:
                s = self.shadow(r, c, [a for a, _ in fl])
                base = C0 * s[..., 1:2] + (base - C0) * s[..., 0:1]
            x = before + g["mask"] * (base - before)
            alp = ab
            fl.sort(key=lambda q: -abs(q[0] - g["view"]))
            for i, (a, f) in enumerate(fl):
                front = [abs(a - o[0]) for o in fl[i + 1:]]
                w = self.flap(r, c, (f["a"], f["b"]), a, 1.0 if not front else 0.62 + 0.38 * min(1.0, min(front) / 60))
                x = x * (1 - w[..., 3:4]) + w[..., :3]
                alp = alp + w[..., 3] * (1 - alp)
            acc += x
            aa += alp
        im[y0:y1, x0:x1] = acc / K
        al[y0:y1, x0:x1] = aa / K


def fp(c, deg, U, V, side):
    t = math.radians(deg)
    d = np.array([0, -math.sin(t), math.cos(t)])
    n = np.array([0, -math.cos(t), -math.sin(t)])
    p = np.array([c[0], 0, c[1]]) + d * (fc.R0 + fc.FL * V[..., None]) + n * side * fc.TH / 2
    p[..., 0] += (U - 0.5) * fc.FW
    return p, n


# ---------------------------------------------------------------- camera and exposure
def hand(t, seed, amount):
    """a person holding a camera: slow drift, a little breathing, no jitter"""
    def n(k, *fr):
        return sum(math.sin(2 * math.pi * (f * t + fc.h01(seed, k, i))) * a for i, (f, a) in enumerate(fr)) * amount
    lo = ((0.17, 1.0), (0.39, 0.55), (0.83, 0.22), (1.9, 0.05))
    return {"x": 0.0024 * n("x", *lo), "y": 0.0021 * n("y", *lo), "roll": 0.10 * n("r", *lo), "sx": 3.4 * n("sx", *lo), "sy": 3.0 * n("sy", *lo), "in": 0.0012 * n("i", *lo)}


def ease(p, kind):
    p = min(max(p, 0.0), 1.0)
    return {"linear": p, "out": 1 - (1 - p) ** 3, "in": p ** 2.2}.get(kind, p * p * p * (p * (6 * p - 15) + 10))


def move_at(shot, t):
    mv = shot.get("move", {})
    a, b = mv.get("from", {}), mv.get("to", {})
    t0, t1 = shot["f0"] / fc.FPS, shot["f1"] / fc.FPS
    if "secs" in mv:
        t0 += mv["secs"][0]
        t1 = min(t1, shot["f0"] / fc.FPS + mv["secs"][1])
    p = ease((t - t0) / max(1e-6, t1 - t0), mv.get("ease", "inout"))
    out = {}
    for k in set(a) | set(b):
        d = 1.0 if k == "zoom" else 0.0
        out[k] = a.get(k, d) * (1 - p) + b.get(k, d) * p
    return out


def fan_shadow(spec, view, t):
    """a ceiling fan turning in front of the sun: how much of the key light reaches each point, in the plate"""
    g = spec["theme"].get("fan")
    if not g or view.K is None:
        return None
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
    return 1 - view.K * (1 - m)


class Film:
    def __init__(self, rid):
        self.spec = fc.load_spec(rid)
        self.sol = fc.solve(self.spec)
        self.shots = fc.shots(self.spec, self.sol)
        self.art = Print(self.spec["theme"])
        self.view = None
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

    def linear(self, f):
        s = self.shot_of(f)
        if self.view is None or self.view.name != s["view"]:
            self.view = View(self.spec, self.sol, s["view"], self.art)
        V = self.view
        t = f / fc.FPS
        im, al = V.frame(t)
        fan = fan_shadow(self.spec, V, t)
        if fan is not None:
            im = im * fan[..., None]
        mv = move_at(s, t)
        for k, x in hand(t, s["view"] + str(s["f0"]), s.get("hand", 1.0)).items():
            mv[k] = mv.get(k, 0) + x
        if s.get("kick"):                    # the whole case trembles a little when a row settles
            for h in self.sol["holds"]:
                d = t - h["at"]
                if 0 <= d < 0.35 and h["run"] > 0:
                    mv["sy"] = mv.get("sy", 0) + s["kick"] * math.exp(-d * 16) * math.sin(d * 75)
        cam = fc.Cam(V.v, V.cols, V.rows, 1.0, 1.0, mv)
        w2, h2 = V.cols * fc.PW / 2, V.rows * fc.PH / 2
        P = np.array([(-w2, 0, h2), (w2, 0, h2), (w2, 0, -h2), (-w2, 0, -h2)])
        q0, q1 = V.cam.project(P)[0] - 0.5, cam.project(P)[0] - 0.5
        H = cv2.getPerspectiveTransform(q0.astype(np.float32), q1.astype(np.float32))
        size = (fc.W, fc.H)
        K0 = np.array([[V.cam.f, 0, V.cam.cx - 0.5], [0, V.cam.f, V.cam.cy - 0.5], [0, 0, 1]])
        K1 = np.array([[cam.f, 0, cam.cx - 0.5], [0, cam.f, cam.cy - 0.5], [0, 0, 1]])
        bg = cv2.warpPerspective(V.bg, K1 @ cam.R @ V.cam.R.T @ np.linalg.inv(K0), size, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        rf = V.v.get("floor")
        if rf:                               # a polished floor repeats the board upside down, softer with distance
            z0 = rf["z"]
            Pm = P.copy()
            Pm[:, 2] = 2 * z0 - P[:, 2]
            Hm = cv2.getPerspectiveTransform(q0.astype(np.float32), (cam.project(Pm)[0] - 0.5).astype(np.float32))
            m = cv2.warpPerspective(np.dstack([im, al]), Hm, size, flags=cv2.INTER_LINEAR)
            sy = rf.get("blur", 9)
            m = cv2.GaussianBlur(m, (0, 0), sigmaX=sy * 0.35, sigmaY=sy)
            k = rf.get("k", 0.35)
            bg = bg * (1 - k * m[..., 3:4]) + k * m[..., :3] * rf.get("gain", 1.0)
        a = cv2.warpPerspective(np.dstack([im, al]), H, size, flags=cv2.INTER_CUBIC)
        return a[..., :3] + bg * (1 - a[..., 3:4].clip(0, 1)), s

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
    film = Film(a.id)
    if a.look:
        film.spec["plates_dir"] = "look_plates"
    n = film.shots[-1]["f1"]
    if a.view:
        out = pathlib.Path(a.out or base / "look")
        out.mkdir(parents=True, exist_ok=True)
        film.shots = [{"view": a.view, "f0": 0, "f1": n, "hand": 0}]
        cv2.imwrite(str(out / f"{a.view}.png"), film.frame(int(a.at * fc.FPS))[..., ::-1])
        print(out / f"{a.view}.png")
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
