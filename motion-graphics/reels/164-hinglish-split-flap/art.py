"""The artwork of every flap of reel 164: picture flaps and letter flaps, drawn here, printed like old enamel cards."""
import math
import pathlib
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "tools"))
import flap_core as fc  # noqa: E402

FONT = str(fc.CACHE / "fonts/league-gothic-400.ttf")
OUT = fc.ROOT / "out/flap/164-hinglish-split-flap/art"

C = {"cream": (244, 228, 190), "ink": (30, 22, 30), "red": (206, 38, 34), "deepred": (150, 18, 26), "coral": (238, 92, 60),
     "teal": (18, 122, 124), "deepteal": (10, 66, 74), "gold": (244, 176, 40), "amber": (250, 200, 84), "green": (38, 142, 78),
     "sour": (150, 158, 52), "murk": (74, 82, 34), "plum": (84, 30, 74), "pink": (240, 140, 140), "blue": (40, 92, 168),
     "white": (252, 248, 236), "black": (26, 23, 27), "grey": (150, 146, 134), "sky": (120, 190, 200), "maroon": (104, 20, 34)}
S = 2
W, H = 660, 940          # a drum card


class Card:
    def __init__(self, bg, w=W, h=H):
        self.w, self.h = w, h
        self.im = Image.new("RGB", (w * S, h * S), C[bg])
        self.d = ImageDraw.Draw(self.im)

    def pt(self, p):
        return [(x * S, y * S) for x, y in p]

    def poly(self, p, fill, line="ink", lw=13):
        q = self.pt(p)
        self.d.polygon(q, fill=C[fill] if fill else None)
        if line and lw:
            self.d.line(q + q[:2], fill=C[line], width=lw * S, joint="curve")

    def line(self, p, col="ink", lw=13):
        self.d.line(self.pt(p), fill=C[col], width=int(lw * S), joint="curve")
        r = lw * S / 2
        for x, y in (self.pt(p)[0], self.pt(p)[-1]):
            self.d.ellipse((x - r, y - r, x + r, y + r), fill=C[col])

    def oval(self, x, y, rx, ry, fill, line="ink", lw=13):
        self.d.ellipse(((x - rx) * S, (y - ry) * S, (x + rx) * S, (y + ry) * S), fill=C[fill] if fill else None,
                       outline=C[line] if line else None, width=lw * S if line else 0)

    def rrect(self, x0, y0, x1, y1, r, fill, line="ink", lw=13):
        self.d.rounded_rectangle((x0 * S, y0 * S, x1 * S, y1 * S), r * S, fill=C[fill] if fill else None,
                                 outline=C[line] if line else None, width=lw * S if line else 0)

    def rays(self, x, y, col, n=16, turn=0.0):
        for i in range(n):
            a = 2 * math.pi * i / n + turn
            b = a + math.pi / n
            self.d.polygon(self.pt([(x, y), (x + 1400 * math.cos(a), y + 1400 * math.sin(a)), (x + 1400 * math.cos(b), y + 1400 * math.sin(b))]), fill=C[col])

    def word(self, s, y, size, col, x=None, line=None, wide=1.0):
        f = ImageFont.truetype(FONT, int(size * S))
        bb = f.getbbox(s, anchor="ls")
        t = Image.new("L", (bb[2] - bb[0] + 80, int(size * S * 1.3)), 0)
        dd = ImageDraw.Draw(t)
        base = int(size * S * 1.05)
        dd.text((40 - bb[0], base), s, font=f, fill=255, anchor="ls")
        if wide != 1.0:
            t = t.resize((int(t.width * wide), t.height), Image.LANCZOS)
        px = int((x if x is not None else self.w / 2) * S - t.width / 2)
        py = int(y * S - base)
        if line:
            k = cv2.dilate(np.asarray(t), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (20 * S // 2, 20 * S // 2)))
            self.im.paste(Image.new("RGB", t.size, C[line]), (px, py), Image.fromarray(k))
        self.im.paste(Image.new("RGB", t.size, C[col]), (px, py), t)

    def border(self, col="cream", lw=12, gap=20):
        self.d.rounded_rectangle((gap * S, gap * S, (self.w - gap) * S, (self.h - gap) * S), 26 * S, outline=C[col], width=lw * S)


def envelope(c, x, y, w, h, fill="cream", seal="red", lw=14):
    c.poly([(x - w / 2, y - h / 2), (x + w / 2, y - h / 2), (x + w / 2, y + h / 2), (x - w / 2, y + h / 2)], fill, lw=lw)
    c.line([(x - w / 2, y + h / 2), (x - w * .10, y + h * .02)], lw=lw * .8)
    c.line([(x + w / 2, y + h / 2), (x + w * .10, y + h * .02)], lw=lw * .8)
    c.poly([(x - w / 2, y - h / 2), (x + w / 2, y - h / 2), (x, y + h * .14)], "white" if fill == "cream" else fill, lw=lw)
    if seal:
        c.oval(x, y + h * .08, h * .13, h * .13, seal, lw=int(lw * .7))


def star(x, y, r, n=5, k=.45, t=-math.pi / 2):
    return [(x + (r if i % 2 == 0 else r * k) * math.cos(t + math.pi * i / n), y + (r if i % 2 == 0 else r * k) * math.sin(t + math.pi * i / n)) for i in range(2 * n)]


def tickshape(c, x, y, s, col, lw):
    c.line([(x - s * .55, y + s * .02), (x - s * .14, y + s * .42), (x + s * .60, y - s * .46)], "ink", lw + 22)
    c.line([(x - s * .55, y + s * .02), (x - s * .14, y + s * .42), (x + s * .60, y - s * .46)], col, lw)


def crossshape(c, x, y, s, col, lw):
    for k, cc in ((22, "ink"), (0, col)):
        c.line([(x - s, y - s), (x + s, y + s)], cc, lw + k)
        c.line([(x - s, y + s), (x + s, y - s)], cc, lw + k)


def draw(name):
    cx, cy = W / 2, H / 2
    if name.startswith("env"):
        bg, ray, fill = {"env": ("teal", "deepteal", "cream"), "env-coral": ("coral", "red", "cream"), "env-teal": ("teal", "deepteal", "cream"), "env-gold": ("gold", "amber", "cream")}[name]
        c = Card(bg)
        c.rays(cx, cy, ray)
        envelope(c, cx, cy, 520, 390)
        c.border()
    elif name == "inbox":
        c = Card("green")
        c.rays(cx, 330, "gold", 18)
        envelope(c, cx, 270, 370, 270)
        c.poly([(70, 390), (190, 390), (235, 480), (425, 480), (470, 390), (590, 390), (590, 600), (70, 600)], "coral", lw=15)
        c.rrect(28, 640, W - 28, H - 28, 24, "ink", None)
        c.word("INBOX", 884, 262, "amber", wide=1.12)
    elif name == "cross":
        c = Card("red")
        c.rays(cx, cy, "deepred")
        crossshape(c, cx, cy, 190, "white", 104)
        c.border()
    elif name == "tick":
        c = Card("green")
        c.rays(cx, cy, "teal")
        tickshape(c, cx, cy, 400, "white", 104)
        c.border()
    elif name == "fish":
        c = Card("sour")
        c.rays(cx, cy + 40, "murk", 12)
        y = cy + 60
        c.line([(150, y), (500, y)], "ink", 40)
        c.line([(150, y), (500, y)], "white", 20)
        for i, x in enumerate((225, 290, 355, 420)):
            h = 120 - 16 * i
            for cc, lw in (("ink", 36), ("white", 18)):
                c.line([(x - 22, y - h), (x, y), (x - 22, y + h)], cc, lw)
        c.poly([(70, y), (150, y - 118), (232, y - 72), (232, y + 72), (150, y + 118)], "white")
        c.poly([(490, y), (600, y - 120), (566, y), (600, y + 120)], "white")
        crossshape(c, 152, y - 24, 24, "red", 10)
        for x in (200, 320, 440):
            c.line([(x + 26 * math.sin(k / 3), y - 180 - k * 9) for k in range(20)], "ink", 15)
        c.border("cream")
    elif name == "skull":
        c = Card("plum")
        c.rays(cx, cy - 30, "ink", 14)
        for s in (-1, 1):
            c.line([(cx - s * 230, cy + 120), (cx + s * 230, cy + 320)], "ink", 74)
            c.line([(cx - s * 230, cy + 120), (cx + s * 230, cy + 320)], "white", 46)
        c.rrect(cx - 118, cy - 20, cx + 118, cy + 170, 34, "white")
        c.oval(cx, cy - 120, 215, 200, "white")
        c.d.rectangle([(cx - 104) * S, (cy + 0) * S, (cx + 104) * S, (cy + 90) * S], fill=C["white"])
        for s in (-1, 1):
            c.oval(cx + s * 88, cy - 100, 58, 66, "ink", None)
            c.oval(cx + s * 88 + 14, cy - 116, 15, 15, "red", None)
        c.poly([(cx, cy - 34), (cx - 26, cy + 18), (cx + 26, cy + 18)], "ink", None)
        for x in (-58, 0, 58):
            c.line([(cx + x, cy + 88), (cx + x, cy + 160)], "ink", 12)
        c.border("pink")
    elif name == "bomb":
        c = Card("gold")
        c.rays(cx, cy + 60, "coral", 14)
        c.oval(cx - 20, cy + 90, 205, 205, "black")
        c.oval(cx - 95, cy + 20, 44, 34, "grey", None)
        c.rrect(cx + 40, cy - 158, cx + 150, cy - 76, 14, "black")
        c.line([(cx + 96 + 60 * math.sin(k / 6), cy - 160 - k * 6) for k in range(20)], "ink", 20)
        c.poly(star(cx + 90, cy - 290, 92, 8, .5), "red")
        c.poly(star(cx + 90, cy - 290, 46, 8, .5), "amber", None)
        c.border("ink")
    elif name == "trash":
        c = Card("sky")
        c.rays(cx, cy, "teal", 14)
        envelope(c, cx - 30, 262, 330, 230, "cream", "red")
        c.poly([(135, 370), (525, 370), (480, 800), (180, 800)], "grey", lw=16)
        c.rrect(105, 330, 555, 402, 18, "grey", lw=16)
        for x in (235, 330, 425):
            c.line([(x, 450), (cx + (x - cx) * .82, 745)], "ink", 18)
        c.border("cream")
    elif name == "clover":
        c = Card("deepteal")
        c.rays(cx, cy - 30, "teal", 14)
        c.line([(cx, cy), (cx + 40, cy + 190), (cx + 100, cy + 300)], "ink", 46)
        c.line([(cx, cy), (cx + 40, cy + 190), (cx + 100, cy + 300)], "green", 24)
        for a in (0, 1, 2, 3):
            t = math.pi / 4 + a * math.pi / 2
            for k, col in ((13, "ink"), (0, "green")):
                for o in (-1, 1):
                    x, y = cx + 158 * math.cos(t) + o * 62 * math.sin(t), cy - 30 + 158 * math.sin(t) - o * 62 * math.cos(t)
                    c.oval(x, y, 84 + k, 84 + k, col, None)
                c.d.polygon(c.pt([(cx, cy - 30), (cx + 170 * math.cos(t) + (130 + k) * math.sin(t), cy - 30 + 170 * math.sin(t) - (130 + k) * math.cos(t)), (cx + 170 * math.cos(t) - (130 + k) * math.sin(t), cy - 30 + 170 * math.sin(t) + (130 + k) * math.cos(t))]), fill=C[col])
        c.border("cream")
    elif name == "shoe":
        c = Card("maroon")
        c.rays(cx, cy, "deepred", 14)
        arc = [(cx + 178 * math.cos(math.radians(a)), cy - 50 + 205 * math.sin(math.radians(a))) for a in range(140, 401, 5)]
        c.line(arc, "ink", 118)
        c.line(arc, "gold", 90)
        for i in range(4, 49, 6):
            c.oval(*arc[i], 14, 14, "ink", None)
        c.border("cream")
    elif name == "star":
        c = Card("blue")
        c.rays(cx, cy, "deepteal", 16)
        c.poly(star(cx, cy + 14, 270), "gold", lw=18)
        c.border("cream")
    elif name == "cherry":
        c = Card("cream")
        c.rays(cx, cy, "amber", 16)
        c.line([(cx + 120, 210), (cx - 60, 380), (cx - 130, 560)], "green", 24)
        c.line([(cx + 120, 210), (cx + 130, 380), (cx + 120, 560)], "green", 24)
        c.poly([(cx + 120, 210), (cx - 30, 150), (cx - 130, 220), (cx - 10, 268)], "green")
        for x, y in ((cx - 130, 610), (cx + 124, 640)):
            c.oval(x, y, 122, 122, "red", lw=16)
            c.oval(x - 40, y - 46, 26, 20, "pink", None)
        c.border("red")
    elif name == "coin":
        c = Card("deepred")
        c.rays(cx, cy, "coral", 20)
        c.oval(cx, cy, 258, 258, "gold", lw=18)
        c.oval(cx, cy, 206, 206, "amber", lw=10)
        tickshape(c, cx, cy, 230, "white", 56)
        c.border("gold")
    elif name in ("replyface", "letterface"):    # real envelopes: only the upper half of the card is used
        c = Card("cream")
        c.poly([(-40, -40), (W + 40, -40), (cx, 250)], "white", lw=8)
        c.line([(0, H / 2), (cx - 60, 225)], "grey", 6)
        c.line([(W, H / 2), (cx + 60, 225)], "grey", 6)
        if name == "replyface":
            c.oval(cx, 240, 118, 118, "green", lw=9)
            tickshape(c, cx, 240, 116, "white", 32)
        else:
            c.oval(cx, 235, 60, 60, "red", lw=6)
    elif name.startswith("sun"):
        k = int(name[3:]) / 7                   # a flip book: every flap the sun stands a little higher
        c = Card("plum" if k < .3 else "coral" if k < .62 else "gold")
        y = 760 - 330 * k
        c.rays(cx, y, "maroon" if k < .3 else "gold" if k < .62 else "amber", 18, k * .5)
        r = 118 + 52 * k
        for i in range(12):
            a = 2 * math.pi * i / 12 + k
            c.line([(cx + (r + 34) * math.cos(a), y + (r + 34) * math.sin(a)), (cx + (r + 34 + 60 * k + 14) * math.cos(a), y + (r + 34 + 60 * k + 14) * math.sin(a))], "ink", 26)
            c.line([(cx + (r + 34) * math.cos(a), y + (r + 34) * math.sin(a)), (cx + (r + 34 + 60 * k + 14) * math.cos(a), y + (r + 34 + 60 * k + 14) * math.sin(a))], "white", 11)
        c.oval(cx, y, r, r, "amber" if k < .62 else "white", lw=16)
        c.d.rectangle([0, 760 * S, W * S, H * S], fill=C["deepteal"])
        c.line([(0, 760), (W, 760)], "ink", 16)
        for j in range(3):
            c.line([(120 + 50 * j, 808 + 42 * j), (540 - 50 * j, 808 + 42 * j)], "teal", 13)
        c.border("cream")
    elif name.startswith("L:"):                  # a giant letter over the whole card: L:J:red:cream
        _, ch, bg, ink = name.split(":")
        c = Card(bg)
        c.rays(cx, cy, {"red": "deepred", "teal": "deepteal", "gold": "amber", "coral": "red", "cream": "white", "black": "black", "green": "teal"}[bg], 18)
        if ch == ".":
            c.oval(cx, 700, 96, 96, ink, "ink", 16)
        else:
            c.word(ch, 822, 960, ink, line="ink", wide=1.0 if ch != "J" else 1.05)
        c.border(ink)
    else:
        raise KeyError(name)
    return c.im.resize((c.w, c.h), Image.LANCZOS)


def letter(ch, paper, ink, w, h):
    """one letter on a tall narrow flap of a word row"""
    c = Card(paper, w, h)
    if ch == "#":                                 # painted tick
        tickshape(c, w / 2, h / 2, w * .60, ink, w * .13)
    elif ch == "*":
        c.poly(star(w / 2, h / 2 + 6, w * .40), ink, None)
    elif ch.strip():
        cap = h * .85
        f0 = ImageFont.truetype(FONT, 1000)
        hb = f0.getbbox("H", anchor="ls")
        f = ImageFont.truetype(FONT, int(1000 * cap * S / (hb[3] - hb[1])))
        bb = f.getbbox(ch, anchor="ls")
        t = Image.new("L", (bb[2] - bb[0] + 8, h * S), 0)
        ImageDraw.Draw(t).text((4 - bb[0], h * S / 2 + cap * S / 2), ch, font=f, fill=255, anchor="ls")
        most = w * S * .84
        if t.width > most:
            t = t.resize((int(most), t.height), Image.LANCZOS)
        elif ch not in ".'!I":
            t = t.resize((int(min(most, t.width * 1.10)), t.height), Image.LANCZOS)
        c.im.paste(Image.new("RGB", t.size, C[ink]), (int(w * S / 2 - t.width / 2), 0), t)
    return c.im.resize((w, h), Image.LANCZOS)


def age(im, seed, k=1.0):
    """thirty years of falling: worn free edges, scratches along the fall, print that is not quite even"""
    rng = np.random.default_rng(seed)
    a = np.asarray(im, np.float32) / 255
    h, w = a.shape[:2]
    noise = lambda s: cv2.resize(rng.standard_normal((int(h / s) + 2, int(w / s) + 2)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)  # noqa: E731
    a = a * (1 + 0.030 * k * noise(w * .22) + 0.022 * k * noise(6))[..., None]
    y, x = np.mgrid[0:h, 0:w]
    e = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)) + noise(14) * 2.2 * w / 660
    edge = np.clip(1 - e / (6.5 * w / 660), 0, 1)[..., None] * .5 * k
    a = a * (1 - edge) + np.array([.62, .57, .48]) * edge
    scr = np.zeros((h, w), np.float32)
    for _ in range(int(16 * k)):
        x0, y0, l, t = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(.03, .18) * h, rng.normal(math.pi / 2, .3)
        cv2.line(scr, (int(x0), int(y0)), (int(x0 + l * math.cos(t)), int(y0 + l * math.sin(t))), float(rng.uniform(.08, .30)), 1, cv2.LINE_AA)
    chips = np.clip(noise(5) * .8 + noise(2.2) * .5 - 2.75, 0, .7) * k
    m = np.maximum(cv2.GaussianBlur(scr, (0, 0), .7), chips)[..., None]
    a = a * (1 - m) + np.array([.70, .66, .58]) * m
    return Image.fromarray((a.clip(0, 1) * 255).astype(np.uint8))


PICTURES = ["env", "env-coral", "env-teal", "env-gold", "inbox", "cross", "tick", "fish", "skull", "bomb", "trash", "clover", "shoe", "star", "cherry", "coin"] + [f"sun{i}" for i in range(8)]


def path(name):
    """file of a card, drawn when first asked for. Words: 'w:M:red:white' for a letter of a word row"""
    OUT.mkdir(parents=True, exist_ok=True)
    p = OUT / (name.replace(":", "_").replace(" ", "blank").replace("*", "star").replace("#", "tickk").replace("?", "ask").replace(".", "dot").replace("!", "bang") + ".png")
    if not p.exists():
        if name.startswith("w:"):
            _, ch, paper, ink = name.split(":")
            im = age(letter(ch, paper, ink, 256, 700), abs(hash(name)) % 999 if 0 else sum(map(ord, name)), .8)
        else:
            im = age(draw(name), sum(map(ord, name)))
        tmp = p.with_suffix(f".{__import__('os').getpid()}.tmp.png")
        im.save(tmp)
        tmp.rename(p)
    return str(p)


if __name__ == "__main__":
    names = PICTURES + [f"L:{ch}:{b}:{i}" for ch, b, i in (("J", "red", "cream"), ("U", "gold", "cream"), ("A", "teal", "cream"), (".", "coral", "cream"), ("C", "teal", "cream"), ("O", "gold", "cream"))]
    th = [Image.open(path(n)).resize((220, 313)) for n in names]
    sheet = Image.new("RGB", (230 * 10, 323 * ((len(th) + 9) // 10)))
    for i, t in enumerate(th):
        sheet.paste(t, (230 * (i % 10), 323 * (i // 10)))
    sheet.save(sys.argv[1])
    row = [Image.open(path(f"w:{ch}:red:white")).resize((128, 350)) for ch in "MAILNFR?*#!KWSPOJ"]
    s2 = Image.new("RGB", (132 * len(row), 350))
    for i, t in enumerate(row):
        s2.paste(t, (132 * i, 0))
    s2.save(sys.argv[1].replace(".png", "2.png"))
