"""The chat on the glass, own design. draw(screen, t) gives the picture of one phone at film time t, 900 x 1966, sRGB."""
import functools
import math

import numpy as np
import skia

import plan_b as B

W, H = 900, 1966
M = 46
FONTS = None
w = B.w


def setup(folder):
    global FONTS
    f = {k: skia.Typeface.MakeFromFile(f"{folder}/{v}.ttf") for k, v in {"big": "barlow-condensed-800", "mid": "barlow-condensed-700", "text": "barlow-600", "soft": "barlow-500"}.items()}
    FONTS = f


def col(h, a=1.0):
    return skia.Color(int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), int(255 * max(0, min(1, a))))


def pop(t, at, d=.20):
    """0 before, grows past its size once and settles"""
    u = (t - at) / d
    if u <= 0:
        return 0
    if u >= 1:
        return 1
    return 1 + 2.1 * (u - 1) ** 3 + 1.1 * (u - 1) ** 2


def up(t, at, d=.18):
    u = min(1, max(0, (t - at) / d))
    return 1 - (1 - u) ** 3


class Pen:
    def __init__(self, bg, bg2=None):
        self.s = skia.Surface(W, H)
        self.c = self.s.getCanvas()
        p = skia.Paint(Shader=skia.GradientShader.MakeLinear([(0, 0), (0, H)], [col(bg), col(bg2 or bg)]))
        self.c.drawRect(skia.Rect(0, 0, W, H), p)

    def paint(self, c, a=1, stroke=0):
        p = skia.Paint(Color=col(c, a), AntiAlias=True)
        if stroke:
            p.setStyle(skia.Paint.kStroke_Style)
            p.setStrokeWidth(stroke)
            p.setStrokeCap(skia.Paint.kRound_Cap)
            p.setStrokeJoin(skia.Paint.kRound_Join)
        return p

    def rr(self, x, y, ww, h, r, c, a=1, stroke=0):
        self.c.drawRoundRect(skia.Rect(x, y, x + ww, y + h), r, r, self.paint(c, a, stroke))

    def text(self, s, x, y, size, c, font="text", a=1, align=0):
        f = skia.Font(FONTS[font], size)
        ww = f.measureText(s)
        self.c.drawString(s, x - ww * align, y, f, self.paint(c, a))
        return ww

    def big(self, s, x, y, ww, h, c, a=1, font="big"):
        """a word set to exactly this width and cap height; y is the top"""
        f = skia.Font(FONTS[font], 200)
        f.setEdging(skia.Font.Edging.kAntiAlias)
        path = skia.Path()
        for g, pos in zip(f.textToGlyphs(s), f.getXPos(f.textToGlyphs(s))):
            q = f.getPath(g)
            if q:
                path.addPath(q, pos, 0)
        b = path.computeTightBounds()
        m = skia.Matrix()
        m.setRectToRect(skia.Rect(b.left(), -200 * .7, b.right(), 0), skia.Rect(x, y, x + ww, y + h), skia.Matrix.kFill_ScaleToFit)
        path.transform(m)
        self.c.drawPath(path, self.paint(c, a))

    def line(self, pts, c, sw, a=1):
        p = skia.Path()
        p.moveTo(*pts[0])
        for q in pts[1:]:
            p.lineTo(*q)
        self.c.drawPath(p, self.paint(c, a, sw))

    def scaled(self, k, cx, cy):
        self.c.save()
        self.c.translate(cx, cy)
        self.c.scale(k, k)
        self.c.translate(-cx, -cy)

    def done(self):
        return np.asarray(self.s.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType))[..., :3].copy()


THEME = {"night": {"bg": "#0B1220", "bg2": "#0A0E18", "bar": "#121B2D", "ink": "#E9EEF8", "dim": "#7787A6", "me": "#F5A33B", "meink": "#231203", "them": "#E8ECF5", "themink": "#131B2C", "old": "#1B2740"},
         "day": {"bg": "#F6EFE2", "bg2": "#F0E6D4", "bar": "#FFFAF0", "ink": "#1D2A26", "dim": "#8C8877", "me": "#128A5E", "meink": "#F7FFF8", "them": "#FFFFFF", "themink": "#17332A", "old": "#E6DCC8"}}


def header(p, T, title, sub="", av="#4E6BA6", bad=False):
    p.c.drawRect(skia.Rect(0, 0, W, 236), p.paint(T["bar"]))
    p.rr(W / 2 - 92, 30, 184, 44, 22, "#000000")                             # camera island
    for i in range(3):
        p.rr(W - 178 + i * 17, 62 - 9 * i - 8, 10, 14 + 9 * i, 3, T["ink"], .8)
    p.rr(W - 112, 40, 58, 28, 8, T["ink"], .8, 4)
    p.rr(W - 106, 46, 14 if bad else 40, 16, 4, "#FF5A4A" if bad else T["ink"], .9)
    p.line([(62, 136), (40, 160), (62, 184)], T["ink"], 8, .8)
    p.c.drawCircle(138, 160, 48, p.paint(av))
    p.text(title[0], 138, 181, 60, "#FFFFFF", "text", align=.5)
    p.text(title, 210, 158, 58, T["ink"], "text")
    if sub:
        p.text(sub, 210, 206, 38, T["dim"], "soft")


def ticks(p, x, y, state, c, s=1.0):
    """state 0 nothing, 1 sent, 2 arrived, -1 failed"""
    if state == -1:
        p.c.drawCircle(x, y, 30 * s, p.paint("#FF3B30"))
        p.rr(x - 5 * s, y - 17 * s, 10 * s, 21 * s, 4 * s, "#FFFFFF")
        p.c.drawCircle(x, y + 14 * s, 6 * s, p.paint("#FFFFFF"))
        return
    for i in range(state):
        o = -24 * s * i
        p.line([(x - 26 * s + o, y), (x - 10 * s + o, y + 16 * s), (x + 22 * s + o, y - 18 * s)], c, 8 * s)


def bubble(p, x, y, ww, h, c, me, k=1.0):
    p.scaled(k, x + (ww if me else 0), y + h)
    p.rr(x, y, ww, h, 58, c)
    path = skia.Path()
    if me:
        path.moveTo(x + ww - 70, y + h)
        path.lineTo(x + ww + 14, y + h + 6)
        path.lineTo(x + ww, y + h - 60)
    else:
        path.moveTo(x + 70, y + h)
        path.lineTo(x - 14, y + h + 6)
        path.lineTo(x, y + h - 60)
    path.close()
    p.c.drawPath(path, p.paint(c))


def words(p, rows, x, y, ww, h, gap, c, t=None, slam=.12):
    """poster lines that fill the width; rows: (text, moment)"""
    for s, at in rows:
        k = 1 if t is None or at is None else up(t, at, slam)
        if k > 0:
            p.c.save()
            p.c.translate(0, (1 - k) * 60)
            p.big(s, x, y, ww, h, c, min(1, 1.6 * k))
            p.c.restore()
        y += h + gap


def composer(p, T, s="", caret=False, hot=False):
    y = H - 170
    p.rr(M, y, W - 2 * M - 130, 112, 56, T["old"])
    ww = p.text(s, M + 48, y + 74, 52, T["ink"], "text") if s else p.text("Message", M + 48, y + 74, 48, T["dim"], "soft") * 0
    if caret:
        p.rr(M + 54 + ww, y + 26, 6, 60, 3, T["me"])
    p.c.drawCircle(W - M - 56, y + 56, 56, p.paint(T["me"]))
    p.line([(W - M - 76, y + 60), (W - M - 56, y + 36), (W - M - 36, y + 60)], T["meink"], 9)
    p.line([(W - M - 56, y + 38), (W - M - 56, y + 82)], T["meink"], 9)


def banner(p, t, at, s, c="#D92A1C"):
    k = up(t, at, .16)
    if k > 0:
        y = -170 + 190 * k
        p.rr(24, y, W - 48, 176, 50, c)
        ticks(p, 112, y + 88, -1, "#FFFFFF", 1.25)
        p.text(s, 176, y + 112, 72, "#FFFFFF", "text")


def crack(p):
    """the corner that met the floor"""
    rnd = np.random.RandomState(5)
    x0, y0 = W - 60, H - 90
    for a in np.linspace(math.pi * .98, math.pi * 1.56, 7):
        x, y, pts = x0, y0, [(x0, y0)]
        for _ in range(rnd.randint(3, 6)):
            r = rnd.uniform(38, 92)
            b = a + rnd.uniform(-.32, .32)
            x, y = x + r * math.cos(b), y + r * math.sin(b)
            pts.append((x, y))
        p.line(pts, "#FFFFFF", 2.4, .55)
        p.line([(q[0] + 3, q[1] + 3) for q in pts], "#000000", 2.4, .5)
    for r in (62, 124):
        pts = [(x0 + r * rnd.uniform(.85, 1.15) * math.cos(a), y0 + r * rnd.uniform(.85, 1.15) * math.sin(a)) for a in np.linspace(math.pi * .98, math.pi * 1.56, 7)]
        p.line(pts, "#FFFFFF", 1.8, .4)


# ---------------------------------------------------------------- what every screen shows
def hook(t):
    T = THEME["night"]
    p = Pen(T["bg"], T["bg2"])
    header(p, T, "Team", "online")
    bubble(p, 70, 640, W - 70 - M, 1100, T["me"], True)
    words(p, [("COLD", None), ("CAMPAIGN", None), ("GAYA", None)], 128, 694, W - 70 - M - 116, 272, 36, T["meink"])
    ticks(p, W - M - 70, 1690, -1, T["meink"], 1.2)
    p.c.restore()
    k = 1 + .05 * max(0, math.sin(t * 21)) * math.exp(-3 * t)
    p.scaled(k, W / 2, 420)
    p.rr(24, 250, W - 48, 350, 60, "#E0301E")
    p.big("MAIL WAPAS", 300, 300, W - 48 - 330, 112, "#FFF3EC")
    p.big("AA GAYA", 300, 440, W - 48 - 330, 112, "#FFF3EC")
    ticks(p, 164, 425, -1, "#FFFFFF", 3.0)
    p.c.restore()
    composer(p, T)
    return p.done()


def sender(t):
    T = THEME["night"]
    p = Pen(T["bg"], T["bg2"])
    header(p, T, "Message info", "kahan se gaya", "#6B5A3A")
    r = up(t, w(8), .16)
    p.rr(M, 300, W - 2 * M, 1480, 70, "#E8ECF5")
    if r:
        p.rr(M, 300, W - 2 * M, 1480, 70, "#E0301E", r)
    ink = "#131B2C" if r < .5 else "#FFF3EC"
    p.text("Bheja gaya", M + 56, 396, 60, ink, "text", .75)
    words(p, [("COMPANY", w(6)), ("DOMAIN", w(7)), ("SE", w(8))], M + 56, 450, W - 2 * M - 112, 372, 48, ink, t)
    p.c.restore() if False else None
    return p.done()


def failed(t):
    p = Pen("#C3200F", "#7D0F08")
    T = dict(THEME["night"], bar="#8E140B", ink="#FFF1EC", dim="#FFB6A6")
    header(p, T, "Mail daemon", "", "#5A0D07", True)
    for a, b in ((9, 10), (11, 12)):
        if t >= w(a) - .03:
            t1, t2 = w(a) - .03, w(b) - .03
    if t < w(9) - .03:
        t1, t2 = 99, 99
        p.rr(M, 320, 560, 128, 50, "#8E140B")
        p.text("Ek mail wapas...", M + 44, 402, 60, "#FFD9CF")
        return p.done()
    k = 1 + .10 * (1 - up(t, t1, .16))
    p.scaled(k, W / 2, 1000)
    p.rr(M, 300, W - 2 * M, 1500, 70, "#FFF1EC")
    words(p, [("DELIVERY", t1), ("FAILED", t2)], M + 50, 372, W - 2 * M - 100, 560, 60, "#C3200F", t, .10)
    ticks(p, W / 2, 1680, -1, "#C3200F", 2.0)
    p.c.restore()
    return p.done()


def client(t):
    T = THEME["night"]
    p = Pen(T["bg"], T["bg2"])
    typing = t < w(14) - .10
    header(p, T, "Client", "likh rahe hain..." if typing else "online", "#3F7A78")
    p.rr(W - M - 610, 292, 610, 128, 50, T["me"], .9)
    p.text("Invoice bheja hai", W - M - 566, 376, 60, T["meink"])
    ticks(p, W - M - 660, 356, -1, T["dim"], .9)
    if typing:
        a = w(13) - .02
        k = pop(t, a - .1)
        if k:
            bubble(p, M + 80, 1450, 330, 190, T["them"], False, k)
            for i in range(3):
                q = max(0, math.sin((t - a) * 9 - i * .9))
                p.c.drawCircle(M + 165 + i * 80, 1548 - 26 * q, 27, p.paint(T["themink"], .45 + .5 * q))
            p.c.restore()
    else:
        k = .55 + .45 * pop(t, w(14) - .10, .16)
        bubble(p, M, 480, W - 2 * M - 10, 1230, T["them"], False, k)
        words(p, [("INVOICE", w(14) - .05), ("MILA HI", w(15) - .05), ("NAHI", w(17) - .05)], M + 56, 546, W - 2 * M - 122, 330, 46, "#C3200F" if t > w(17) - .05 else T["themink"], t, .10)
        p.c.restore()
    composer(p, T)
    return p.done()


def noreply(t):
    T = dict(THEME["night"], bg="#070A12")
    p = Pen("#080C15", "#05070D")
    header(p, T, "Inbox", "khaali", "#39435A", True)
    words(p, [("KOI", None), ("REPLY", None), ("NAHI", None)], M + 20, 330, W - 2 * M - 40, 420, 56, "#AEBBD6")
    crack(p)
    return p.done()


ROWC = {"p0": ("#1F6FE0", "#EAF3FF"), "p1": ("#0E9C86", "#E8FFF9"), "p2": ("#E8791C", "#FFF6EA"), "p3": ("#8A45C8", "#F8EEFF")}


def row(n, t):
    i = int(n[1])
    c, ink = ROWC[n]
    at = w(26) - .03 + (0, .075, .15, .225)[i]
    if t >= B.SHOTS[15][1] - .5:                                      # end of the film: the replies keep coming in
        p = Pen("#F3FBF4", "#DDF2E2")
        for j in range(5):
            a = B.SHOTS[15][1] + .25 + j * .72 + i * .21
            k = pop(t, a)
            if k:
                y = 1560 - sum(330 * up(t, B.SHOTS[15][1] + .25 + q * .72 + i * .21, .2) for q in range(j + 1, 5))
                bubble(p, M + 10, y, 740, 270, "#12915F", False, k)
                ticks(p, W / 2, y + 140, 2, "#F3FFF6", 3.4)
                p.c.restore()
        return p.done()
    if t < at:
        wake = w(23) - .12 + i * .28
        p = Pen("#FFFDF8", "#F1EADC") if t >= wake else Pen("#0A0C10")
        if t >= wake:
            p.c.drawRect(skia.Rect(0, 0, W, 236), p.paint(c))
            p.text("Cold email", 60, 178, 84, "#FFFFFF")
            k = pop(t, wake + .05)
            bubble(p, 90, 420, W - 90 - M, 900, c, True, max(.01, k))
            words(p, [("COLD", None), ("EMAIL", None)], 150, 490, W - 90 - M - 120, 350, 56, ink)
            p.c.restore()
            ticks(p, W - M - 40, 1420, 1 + (t > wake + .5), c, 1.6)
        return p.done()
    p = Pen(c, c)
    k = 1 + .22 * (1 - up(t, at, .14))
    p.scaled(k, W / 2, H / 2)
    p.big("ALAG"[i], 110, 230, W - 220, 1110, ink)
    p.c.restore()
    k = pop(t, w(27) + i * .06)
    if k:
        p.scaled(k, W / 2, 1610)
        p.rr(70, 1440, W - 140, 350, 90, ink)
        p.big("DOMAIN", 130, 1505, W - 260, 220, c)
        p.c.restore()
    return p.done()


def hero_main(t):
    T = THEME["day"]
    p = Pen("#FFF9EC", "#F3E8D2")
    header(p, T, "Company", "aaram se", "#128A5E")
    words(p, [("MAIN", w(28) - .04), ("DOMAIN?", w(29) - .04)], M + 14, 330, W - 2 * M - 28, 600, 70, "#0C6B48", t, .11)
    return p.done()


def hero_ticks(t):
    T = THEME["day"]
    p = Pen(T["bg"], T["bg2"])
    header(p, T, "Client", "online", "#3F7A78")
    words(p, [("SIRF", w(30) - .05)], M + 56, 270, W - 2 * M - 112, 300, 0, "#0C6B48", t, .10)
    a, r = w(31) - .10, w(32) - .02
    k = pop(t, a, .2)
    if k:
        bubble(p, 90, 610, W - 90 - M, 560, T["me"], True, k)
        p.rr(136, 652, W - 90 - M - 92, 390, 34, "#FFFFFF")
        p.big("INVOICE", 176, 690, W - 90 - M - 172, 250, "#0F3D2C")
        p.rr(176, 976, (W - 90 - M - 172) * .8, 26, 13, "#B9D6C6")
        ticks(p, W - M - 80, 1106, 1 + (t > w(31) + .36), "#E9FFF2", 1.5)
        p.c.restore()
    k = pop(t, r, .2)
    if k:
        bubble(p, M, 1230, W - 2 * M - 40, 590, T["them"], False, k)
        words(p, [("MIL", None), ("GAYI!", None)], M + 56, 1280, W - 2 * M - 152, 224, 36, "#0C7A50")
        p.c.restore()
    return p.done()


def morning(t):
    T = THEME["day"]
    n = [w(36) - .05, w(37) - .05]
    p = Pen("#F3FBF4", "#DDF2E2")
    header(p, T, "Inbox", "naye reply" if t > n[0] else "subah", "#128A5E")
    for j, a in enumerate(n):
        k = pop(t, a, .2)
        if k:
            y = 1080 - (0 if j else 780 * up(t, n[1], .2))
            bubble(p, M, y, W - 2 * M - 10, 690, "#12915F", False, k)
            p.big("REPLY", M + 56, y + 90, W - 2 * M - 122, 500, "#F3FFF6")
            p.c.restore()
    return p.done()


def call(t):
    T = THEME["day"]
    p = Pen("#F3FBF4", "#DDF2E2")
    header(p, T, "Naya client", "online", "#E8791C")
    bubble(p, M, 300, W - 2 * M - 10, 1420, "#12915F", False, 1)
    words(p, [("KAB", w(38) - .04), ("CALL", w(39) - .04), ("KAREIN?", w(40) - .04)], M + 56, 372, W - 2 * M - 122, 386, 52, "#F3FFF6", t, .10)
    p.c.restore()
    composer(p, T)
    return p.done()


ORANGE = "#F2691B"


def brand(t):
    T = THEME["day"]
    p = Pen("#FFF6E8", "#FBE6CC")
    header(p, T, "Mailinfra", "online", ORANGE)
    k = pop(t, w(41) - .06)
    if k:
        bubble(p, 90, 300, W - 90 - M, 400, "#1D2A26", True, k)
        p.big("YEH SETUP", 146, 380, W - 90 - M - 112, 240, "#FFF6E8")
        p.c.restore()
    k = pop(t, w(43) - .08)
    if k:
        bubble(p, M, 800, W - 2 * M - 10, 640, ORANGE, False, k)
        p.big("MAILINFRA", M + 48, 900, W - 2 * M - 106, 440, "#FFF9F0")
        p.c.restore()
    composer(p, T, caret=(t * 1.8) % 1 < .55)
    return p.done()


def offer(t):
    T = THEME["day"]
    p = Pen("#FFF6E8", "#FBE6CC")
    header(p, T, "Mailinfra", "online", ORANGE)
    bubble(p, M, 300, W - 2 * M - 10, 1470, ORANGE, False, 1)
    words(p, [("FREE MEIN", w(46) - .04), ("START", w(48) - .04), ("KARO", w(49) - .04)], M + 50, 366, W - 2 * M - 110, 408, 54, "#FFF9F0", t, .10)
    p.c.restore()
    return p.done()


def end(t):
    T = THEME["day"]
    p = Pen("#FFF6E8", "#FBE6CC")
    header(p, T, "Mailinfra", "online", ORANGE)
    q = t - w(54, True) - .42                                             # one last nudge on the address
    p.scaled(1 + (.045 * math.sin(math.pi * q / .36) if 0 < q < .36 else 0), W / 2, 468)
    p.rr(M, 268, W - 2 * M, 400, 62, ORANGE)
    p.text("Free mein start karo", M + 48, 366, 70, "#FFE9D6", "text")
    p.big("mailinfra.co", M + 48, 418, W - 2 * M - 96, 190, "#FFFFFF")
    p.c.restore()
    k = pop(t, w(50) - .08)
    if k:
        bubble(p, M, 716, W - 2 * M - 10, 420, "#1D2A26", False, k)
        p.big("PAISE TAB,", M + 48, 776, W - 2 * M - 106, 300, "#FFF6E8")
        p.c.restore()
    k = pop(t, w(52) - .08)
    if k:
        bubble(p, M, 1186, W - 2 * M - 10, 690, "#128A5E", False, k)
        words(p, [("JAB KAAM", None), ("KARE.", w(54) - .04)], M + 48, 1240, W - 2 * M - 106, 270, 42, "#F3FFF6", t, .1)
        p.c.restore()
    return p.done()


def draw(view, phone, t):
    """returns picture and how brightly the panel shines (0 asleep)"""
    if phone.startswith("p") and phone != "phone":
        if view in ("main", "ticks", "brand", "offer"):
            t = B.SHOTS[7][1] + 2.8
        return row(phone, t), 1.0 if t >= w(23) - .12 + int(phone[1]) * .28 or view != "row" else .0
    if view == "row":
        return hero_main(0), .5
    f = {"hook": hook, "sender": sender, "side": failed, "over": failed, "client": client, "fall": client, "rug": noreply, "main": hero_main, "ticks": hero_ticks,
         "morning": morning, "again": morning, "call": call, "brand": brand, "offer": offer, "end": end}[view]
    lit = 1.0
    if view == "rug":                                                   # the panel gives up
        d = B.T_LAND + .70
        lit = 1.0 if t < d else max(0, 1 - (t - d) / .16) ** 2
    if view == "morning":
        lit = up(t, w(35) + .12, .2)
    return f(t), lit


if __name__ == "__main__":
    import sys

    import cv2
    setup(sys.argv[1])
    A = [("hook", "phone", 1), ("sender", "phone", 3.6), ("side", "phone", 5), ("client", "phone", 7.4), ("client", "phone", 9.2), ("rug", "phone", 11), ("row", "p0", 13), ("row", "p1", 14.5),
         ("main", "hero", 15.8), ("ticks", "hero", 17.6), ("again", "phone", 20.5), ("call", "phone", 21.7), ("brand", "hero", 24), ("offer", "hero", 25.5), ("end", "hero", 28.5), ("end", "p1", 28.5)]
    im = [cv2.copyMakeBorder(cv2.resize(draw(*a)[0], (225, 492), interpolation=cv2.INTER_AREA), 6, 6, 6, 6, cv2.BORDER_CONSTANT) for a in A]
    cv2.imwrite(sys.argv[2], np.vstack([np.hstack(im[:8]), np.hstack(im[8:])])[..., ::-1])
