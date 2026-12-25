"""The printed face of a flap (class Print of tools/flap_film.py as it was for reels 160 to 162, kept here because the engine moves on)."""
import math

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

import flap_core as fc

TXW, TXH = 680, 512        # one half flap at 8 px per millimetre


COLOURS = ("r", "g", "y")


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
        if ch.strip() and ch not in COLOURS:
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
        if ch in COLOURS:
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
