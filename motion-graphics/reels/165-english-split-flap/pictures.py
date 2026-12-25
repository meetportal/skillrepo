"""Pictures for the wall. Every half flap has one flat colour: 0 ink, 1 bone, 2 orange. Drawn large, then each half flap takes the colour that
covers most of it. Coordinates: metres, x from the middle, h from the lower edge of the flap field (wall: 8.96 wide, 12.32 high)."""
import math

import cv2
import numpy as np

import wall_core as wc

INK, BONE, ORANGE = 0, 1, 2
K = 200                                                    # drawing pixels a metre
WW, WH = wc.COLS * wc.P, wc.ROWS * wc.P


def sheet(c=BONE):
    return np.full((int(WH * K), int(WW * K)), c, np.uint8)


def pt(x, h):
    return int(round((x + WW / 2) * K)), int(round((WH - h) * K))


def poly(a, pts, c):
    cv2.fillPoly(a, [np.array([pt(*p) for p in pts], np.int32)], int(c))


def rect(a, x0, x1, h0, h1, c):
    poly(a, [(x0, h0), (x1, h0), (x1, h1), (x0, h1)], c)


def disc(a, x, h, r, c, ry=None):
    cv2.ellipse(a, pt(x, h), (int(r * K), int((ry or r) * K)), 0, 0, 360, int(c), -1)


def line(a, pts, w, c):
    cv2.polylines(a, [np.array([pt(*p) for p in pts], np.int32)], False, int(c), int(w * K), cv2.LINE_8)
    for p in pts: cv2.circle(a, pt(*p), int(w * K / 2), int(c), -1)


# Letters made for this grid: x in columns, y in half rows from the top, upright strokes exactly s columns, level strokes 2 s half rows.
WIDTH = {"I": 0, ".": 0, "'": 0, "M": 2, "W": 3, "N": 1, " ": -1}


def glyph(ch, w, h, s):
    """solid parts and cut-outs of a letter in a box of w columns by h half rows"""
    v, c, m = 2 * s, 2.0 * s * .9, h / 2                    # level stroke, corner cut, middle
    k = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]  # noqa: E731
    o = lambda x0, y0, x1, y1, a, b, d, e: [(x0 + a / 2, y0), (x1 - b / 2, y0), (x1, y0 + b), (x1, y1 - d), (x1 - d / 2, y1), (x0 + e / 2, y1), (x0, y1 - e), (x0, y0 + a)]  # noqa: E731
    full, hole = o(0, 0, w, h, c, c, c, c), o(s, v, w - s, h - v, 1, 1, 1, 1)
    L, R = k(0, 0, s, h), k(w - s, 0, w, h)
    if ch == "I": return [k(0, 0, s, h)], []
    if ch == ".": return [k(0, h - v, s, h)], []
    if ch == "'": return [[(0, 0), (s, 0), (s, v * 1.1), (s * .35, v * 2), (0, v * 2)]], []
    if ch == "A": return [[(0, h), (0, c * 1.6), (c * .8, 0), (w - c * .8, 0), (w, c * 1.6), (w, h)]], [o(s, v, w - s, m + s * .4, 1, 1, 0, 0), k(s, m + s * .4 + v, w - s, h)]
    if ch == "E": return [L, k(0, 0, w, v), k(0, m - s, w - 1, m + s), k(0, h - v, w, h)], []
    if ch == "F": return [L, k(0, 0, w, v), k(0, m - s, w - 1, m + s)], []
    if ch == "H": return [L, R, k(0, m - s, w, m + s)], []
    if ch == "L": return [L, k(0, h - v, w, h)], []
    if ch == "T": return [k(0, 0, w, v), k((w - s) / 2, 0, (w + s) / 2, h)], []
    if ch == "O": return [full], [hole]
    if ch == "C": return [full], [hole, k(w - s - .01, h * .34, w, h * .66)]
    if ch == "G": return [full, k(w * .52, m, w, m + v), k(w - s, m, w, h - c)], [hole + [], k(w - s - .01, h * .34, w, m)]
    if ch == "U": return [o(0, 0, w, h, 0, 0, c, c)], [o(s, -1, w - s, h - v, 0, 0, 1, 1)]
    if ch == "P": return [L, o(0, 0, w, h * .58, 0, c, c, 0)], [o(s, v, w - s, h * .58 - v, 0, 1, 1, 0)]
    if ch == "R": return [L, o(0, 0, w, h * .56, 0, c, c, 0), [(w - s - 1.6, h * .5), (w - 1.2, h * .5), (w, h * .66), (w, h), (w - s, h), (w - s, h * .70)]], [o(s, v, w - s, h * .56 - v, 0, 1, 1, 0)]
    if ch == "N": return [L, R, [(0, 0), (s * .9, 0), (w, h), (w - s * .9, h)]], []
    if ch == "M": return [L, R, [(0, 0), (s, 0), (w / 2 + s * .5, h * .56), (w / 2 - s * .5, h * .56)], [(w, 0), (w - s, 0), (w / 2 - s * .5, h * .56), (w / 2 + s * .5, h * .56)]], []
    if ch == "W": return [L, R, [(0, h), (s, h), (w / 2 + s * .5, h * .44), (w / 2 - s * .5, h * .44)], [(w, h), (w - s, h), (w / 2 - s * .5, h * .44), (w / 2 + s * .5, h * .44)]], []
    if ch == "Y": return [[(0, 0), (s, 0), (s, h * .34), (w / 2, h * .46), (w - s, h * .34), (w - s, 0), (w, 0), (w, h * .40), ((w + s) / 2, h * .58), ((w + s) / 2, h), ((w - s) / 2, h), ((w - s) / 2, h * .58), (0, h * .40)]], []
    if ch == "K": return [L, [(s - .1, m - s * .6), (w - s, 0), (w, 0), (w, h * .12), (s + 1.7, m), (w, h * .88), (w, h), (w - s, h), (s - .1, m + s * .6)]], []
    if ch == "S": return [full], [k(s, v, w - s, m - s), k(s, m + s, w - s, h - v), k(w - s - .01, h * .27, w + 1, m - s), k(-1, m + s, s + .01, h * .73)]
    if ch == "?": return [o(0, 0, w, h * .56, c, c, c, 0), k((w - s) / 2, h * .42, (w + s) / 2, h * .74), k((w - s) / 2, h - v, (w + s) / 2, h)], [o(s, v, w - s, h * .56 - v, 1, 1, 1, 0), k(-1, h * .30, (w - s) / 2, h * .60)]
    if ch == " ": return [], []
    raise ValueError(ch)


def widths(text, w, s):
    """column widths; w is the width of a plain letter"""
    return [s if ch in "I.'" else (s if ch == " " else w + WIDTH.get(ch, 0)) for ch in text]


def letters(a, text, col, h, w, hh, s, c, gap=1, paper=BONE):
    """a word from column `col` (or None: in the middle), lower edge at h metres, plain letters w columns wide and hh half rows high"""
    q = widths(text, w, s)
    total = sum(q) + gap * (len(q) - 1)
    if total > wc.COLS: raise ValueError(f"{text} needs {total} columns")
    x = (wc.COLS - total) // 2 if col is None else col
    bottom = round((WH - h) / wc.P * 2)
    u, z = wc.P * K, wc.P * K / 2
    for ch, n in zip(text, q):
        on, off = glyph(ch, n, hh, s)
        for part, val in ((on, c), (off, paper)):
            for g in part: cv2.fillPoly(a, [np.array([(round((x + p[0]) * u), round((bottom - hh + p[1]) * z)) for p in g], np.int32)], int(val))
        x += n + gap
        if ch == "L" and text[text.index(ch) + 1:][:1] == "T": x -= 1
    return total


def flaps(a):
    """drawing to half flaps [rows * 2, cols]"""
    n = np.stack([cv2.resize((a == k).astype(np.float32), (wc.COLS, wc.ROWS * 2), interpolation=cv2.INTER_AREA) for k in range(3)], -1)
    return n.argmax(-1).astype(np.int8)


def grid():
    """x, h of every half flap"""
    x = (np.arange(wc.COLS) + .5) * wc.P - WW / 2
    h = WH - (np.arange(wc.ROWS * 2) + .5) * wc.P / 2
    return np.meshgrid(x, h)


BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32


def dither(p):
    """share 0..1 to a woven yes / no pattern"""
    j, i = np.indices(p.shape)
    return p > BAYER[j % 4, i % 4]


# ------------------------------------------------------------------ the pictures
def envelope(seal=1.0):
    a = sheet(INK)
    x, b, t, w = 3.75, 3.35, 8.65, .17
    rect(a, -x, x, b, t, BONE)
    line(a, [(-x + .1, b + .15), (-.95, 5.85)], w, INK); line(a, [(x - .1, b + .15), (.95, 5.85)], w, INK)
    line(a, [(-x + .05, t - .1), (0, 5.35), (x - .05, t - .1)], .24, INK)
    disc(a, 0, 5.55, 1.02 * seal + .14, INK); disc(a, 0, 5.55, 1.02 * seal, ORANGE)
    return a


def person(bars=0, smile=False):
    """a portrait: bars = how many of the five bars have come down, from the left"""
    a = sheet(BONE)
    disc(a, 0, 7.3, 3.75, ORANGE)
    disc(a, 0, 1.75, 3.45, INK, 2.95); rect(a, -3.45, 3.45, 0, 1.75, INK)                  # jacket
    disc(a, 0, 8.05, 1.98, INK, 2.12); rect(a, -1.98, 1.98, 6.3, 8.05, INK)                # hair
    disc(a, -1.62, 6.35, .36, INK, .5); disc(a, 1.62, 6.35, .36, INK, .5)
    poly(a, [(-.62, 4.3), (.62, 4.3), (.62, 6.4), (-.62, 6.4)], BONE)                       # neck and open collar
    poly(a, [(-.95, 4.78), (.95, 4.78), (0, 3.2)], BONE)
    disc(a, 0, 7.35, 1.40, BONE, 1.72)                                                     # face
    poly(a, [(-1.5, 8.0), (-1.5, 9.4), (1.5, 9.4), (1.5, 8.1), (.9, 8.55), (-.5, 8.75), (-1.1, 8.35)], INK)      # fringe
    rect(a, -.72, -.42, 7.42, 7.82, INK); rect(a, .42, .72, 7.42, 7.82, INK)               # eyes
    if smile: line(a, [(.70 * math.sin(q), 6.98 - .52 * math.cos(q)) for q in np.linspace(-1.2, 1.2, 16)], .22, INK)
    else: rect(a, -.42, .42, 6.42, 6.60, INK)
    for i in range(bars):
        x = -3.6 + 1.8 * i
        rect(a, x - .42, x + .42, 0, WH, INK)
    return a


def gate():
    a = sheet(INK)
    letters(a, "FILTER", None, 4.2, 9, 54, 3, BONE, 2, INK)
    return a


def eye(openness=1.0, look=(0.0, 0.0), iris=INK, tick=False, ask=False):
    a = sheet(INK)
    c, w, r = 8.35, 4.1, 2.35 * openness
    if openness < .12:
        rect(a, -w, w, c - .09, c + .09, BONE)
        return a
    R = (w * w + r * r) / (2 * r)                                                          # almond: two circle arcs
    x = np.linspace(-w, w, 60)
    y = np.sqrt(R * R - x * x) - (R - r)
    lid = [(p, c + q) for p, q in zip(x, y)] + [(p, c - q) for p, q in zip(x[::-1], y[::-1])]
    poly(a, lid, BONE)
    m = a == BONE
    b = a.copy()
    ix, iy = look[0], c + look[1]
    disc(b, ix, iy, 1.69, INK)
    if iris == ORANGE: disc(b, ix, iy, 1.52, ORANGE)
    else:
        disc(b, ix, iy, 1.38, BONE); disc(b, ix, iy, 1.22, INK); disc(b, ix + .42, iy + .46, .30, BONE)
    if tick: line(b, [(ix - .72, iy - .02), (ix - .18, iy - .60), (ix + .78, iy + .62)], .40, BONE)
    a[m] = b[m]
    if ask: letters(a, "WHO?", None, 1.2, 12, 52, 3, BONE, 2, INK)
    return a


def letter(lines=6):
    """a sheet of paper on the dark wall; its lines appear one after the other, then the name in orange"""
    a = sheet(INK)
    rect(a, -3.65, 3.65, .85, 11.5, BONE)
    poly(a, [(2.35, 11.5), (3.65, 11.5), (3.65, 10.2)], INK); poly(a, [(2.35, 11.5), (2.35, 10.2), (3.65, 10.2)], ORANGE)
    if lines > 0: rect(a, -2.8, .2, 9.55, 10.05, INK)
    for i, w in enumerate((2.8, 2.1, 2.8, .9)[:max(0, lines - 1)]):
        h = 8.35 - 1.12 * i
        rect(a, -2.8, w, h - .21, h + .21, INK)
    if lines > 5:
        q = np.linspace(0, 1, 120)                                                         # a name written by hand, in loops
        line(a, [(-2.6 + 4.4 * v - .48 * math.sin(v * 8 * math.pi), 2.75 - .62 * math.cos(v * 8 * math.pi) * (1 - .45 * v)) for v in q], .26, ORANGE)
    return a


HZ, VX = 4.9, 0.55                                                                         # horizon and vanishing point of the road


def road(phase=0.0, sun=None, mail=None):
    """the road runs from the floor of the hall to the horizon; phase moves its dashes"""
    a = sheet(BONE)
    if sun is not None: disc(a, VX, HZ + sun, 2.35, ORANGE)
    rect(a, -WW / 2, WW / 2, 0, HZ, INK)
    poly(a, [(-WW / 2, HZ), (-3.0, HZ + .75), (-1.6, HZ + .1), (-1.2, HZ)], INK)
    poly(a, [(4.6, HZ), (4.6, HZ + 1.0), (3.2, HZ + .45), (2.2, HZ)], INK)
    e = lambda s, d: VX + (s * 3.9 - VX - .3) * d                                          # noqa: E731
    n = np.linspace(0, 1, 30)
    bend = lambda q: .55 * math.sin(q * math.pi) * (1 - q)                                 # noqa: E731
    L = [(VX + (-3.6 - VX) * (1 - q) - .16 * q + bend(q), HZ * q) for q in n]
    R_ = [(VX + (3.3 - VX) * (1 - q) + .16 * q + bend(q), HZ * q) for q in n]
    poly(a, L + R_[::-1], ORANGE)
    for k in range(14):                                                                    # dashes, evenly spaced on the ground
        z0, z1 = 1.0 + (k + phase) * .85, 1.0 + (k + phase) * .85 + .42
        q0, q1 = 1 - 1 / z0, 1 - 1 / z1
        if z0 < .2: continue
        P = []
        for q, s in ((q0, -1), (q0, 1), (q1, 1), (q1, -1)):
            P.append((VX + (-.15 - VX) * (1 - q) + bend(q) + s * .27 * (1 - q), HZ * q))
        poly(a, P, BONE)
    if mail is not None:                                   # the letter on its way: mail 0 at the feet, 1 at the horizon
        q = mail
        x, h, w = VX + (-.15 - VX) * (1 - q) + bend(q), HZ * q + .25 + .2 * (1 - q), .34 + 1.45 * (1 - q)
        rect(a, x - w - .13, x + w + .13, h - .13, h + 1.36 * w + .13, INK)
        rect(a, x - w, x + w, h, h + 1.36 * w, BONE)
        line(a, [(x - w, h + 1.36 * w - .05), (x, h + .62 * w), (x + w, h + 1.36 * w - .05)], max(.14, .15 * w), INK)
    return a


def sunrise(sun=2.2, r=3.1, words=(), foot="", land=.98):
    """a bone sky over a low ink land with a big orange sun; words: (text, lower edge, letter width, height, stroke, colour, gap)"""
    a = sheet(BONE)
    disc(a, 0, sun, r, ORANGE)
    rect(a, -WW / 2, WW / 2, 0, land, INK)
    if foot: letters(a, foot, None, 2.24, 4, 10, 1, INK, 1)
    for text, h, w, hh, k, c, gap in words:
        letters(a, text, None, h, w, hh, k, c, gap)
    return a
