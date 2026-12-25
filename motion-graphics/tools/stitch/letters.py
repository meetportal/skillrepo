"""A thread alphabet: every letter is a set of centre lines that satin stitch can follow, plus pictures made the same way.

Letters are drawn in units of the cap height. A stroke is a list of points; sharp corners are two strokes, because
satin cannot turn a corner. `word()` returns strokes in centimetres with the baseline at y = 0 and x centred on 0.
"""
import math

import numpy as np

XH = 0.72          # x-height
SPLINE = 26


def arc(cx, cy, rx, ry, a0, a1, n=SPLINE):
    a = np.radians(np.linspace(a0, a1, n))
    return [(cx + rx * math.cos(t), cy + ry * math.sin(t)) for t in a]


def ln(*p):
    return list(p)


# name: (width, [strokes]) in a box where 0..1 is skeleton to skeleton; "c" marks a closed stroke
O_ = arc(.5, .5, .5, .5, 90, 450, 60)
CAPS = {
    "A": (.80, [ln((0, 0), (.5, 1)), ln((.5, 1), (1, 0)), ln((.2, .32), (.8, .32))]),
    "B": (.70, [ln((0, 0), (0, 1)), ln((0, 1), (.5, 1)) + arc(.5, .765, .42, .235, 90, -90) + ln((0, .53)), ln((0, .53), (.55, .53)) + arc(.55, .265, .45, .265, 90, -90) + ln((0, 0))]),
    "C": (.76, [arc(.52, .5, .52, .5, 48, 312, 50)]),
    "D": (.76, [ln((0, 0), (0, 1)), ln((0, 1), (.42, 1)) + arc(.42, .5, .58, .5, 90, -90, 40) + ln((0, 0))]),
    "E": (.62, [ln((0, 0), (0, 1)), ln((0, 1), (1, 1)), ln((0, .52), (.86, .52)), ln((0, 0), (1, 0))]),
    "F": (.60, [ln((0, 0), (0, 1)), ln((0, 1), (1, 1)), ln((0, .50), (.86, .50))]),
    "G": (.80, [arc(.5, .5, .5, .5, 48, 360, 54), ln((1, .47), (.56, .47))]),
    "H": (.74, [ln((0, 0), (0, 1)), ln((1, 0), (1, 1)), ln((0, .5), (1, .5))]),
    "I": (.0, [ln((0, 0), (0, 1))]),
    "J": (.60, [ln((1, 1), (1, .32)) + arc(.5, .32, .5, .32, 0, -165)]),
    "K": (.72, [ln((0, 0), (0, 1)), ln((1, 1), (.04, .42)), ln((.34, .60), (1, 0))]),
    "L": (.58, [ln((0, 1), (0, 0)), ln((0, 0), (1, 0))]),
    "M": (.94, [ln((0, 0), (0, 1)), ln((0, 1), (.5, .22)), ln((.5, .22), (1, 1)), ln((1, 1), (1, 0))]),
    "N": (.76, [ln((0, 0), (0, 1)), ln((0, 1), (1, 0)), ln((1, 0), (1, 1))]),
    "O": (.82, [O_]),
    "P": (.68, [ln((0, 0), (0, 1)), ln((0, 1), (.5, 1)) + arc(.5, .72, .5, .28, 90, -90) + ln((0, .44))]),
    "Q": (.82, [O_, ln((.62, .26), (1.0, -.04))]),
    "R": (.70, [ln((0, 0), (0, 1)), ln((0, 1), (.5, 1)) + arc(.5, .73, .48, .27, 90, -90) + ln((0, .46)), ln((.48, .46), (1, 0))]),
    "S": (.68, [arc(.5, .75, .46, .25, 28, 270, 34) + arc(.5, .25, .5, .25, 90, -154, 34)]),
    "T": (.70, [ln((0, 1), (1, 1)), ln((.5, 1), (.5, 0))]),
    "U": (.74, [ln((0, 1), (0, .40)) + arc(.5, .40, .5, .40, 180, 360, 36) + ln((1, 1))]),
    "V": (.78, [ln((0, 1), (.5, 0)), ln((.5, 0), (1, 1))]),
    "W": (1.08, [ln((0, 1), (.26, 0)), ln((.26, 0), (.5, .80)), ln((.5, .80), (.74, 0)), ln((.74, 0), (1, 1))]),
    "X": (.74, [ln((0, 1), (1, 0)), ln((0, 0), (1, 1))]),
    "Y": (.74, [ln((0, 1), (.5, .46)), ln((1, 1), (.5, .46)), ln((.5, .46), (.5, 0))]),
    "Z": (.68, [ln((0, 1), (1, 1)), ln((1, 1), (0, 0)), ln((0, 0), (1, 0))]),
}
BOWL = arc(.5, .5, .5, .5, 90, 450, 48)
LOW = {
    "a": (.62, [BOWL, ln((1, 1), (1, 0))]), "b": (.62, [ln((0, "A"), (0, 0)), BOWL]),
    "c": (.56, [arc(.52, .5, .52, .5, 48, 312, 40)]), "d": (.62, [BOWL, ln((1, "A"), (1, 0))]),
    "e": (.60, [ln((.02, .5), (1, .5)) + arc(.5, .5, .5, .5, 0, 312, 44)]),
    "f": (.42, [ln((1.0, "A"), (.74, "A"), (.50, "f1"), (.36, "f2"), (.34, "f")) + ln((.34, 0)), ln((0, 1), (.9, 1))]),
    "g": (.62, [BOWL, ln((1, 1), (1, -.12)) + arc(.5, -.12, .5, .42, 0, -150, 24)]),
    "h": (.60, [ln((0, "A"), (0, 0)), arc(.5, .55, .5, .45, 170, 0, 24) + ln((1, 0))]),
    "i": (.0, [ln((0, 1), (0, 0)), "dot"]), "k": (.56, [ln((0, "A"), (0, 0)), ln((1, 1), (.05, .36)), ln((.35, .56), (1, 0))]),
    "l": (.0, [ln((0, "A"), (0, 0))]),
    "m": (.94, [ln((0, 1), (0, 0)), arc(.25, .62, .25, .38, 165, 0, 20) + ln((.5, 0)), arc(.75, .62, .25, .38, 165, 0, 20) + ln((1, 0))]),
    "n": (.60, [ln((0, 1), (0, 0)), arc(.5, .55, .5, .45, 170, 0, 24) + ln((1, 0))]),
    "o": (.64, [BOWL]), "p": (.62, [ln((0, 1), (0, -.55)), BOWL]), "r": (.42, [ln((0, 1), (0, 0)), arc(.75, .45, .75, .55, 170, 70, 18)]),
    "s": (.52, [arc(.5, .75, .46, .25, 28, 270, 26) + arc(.5, .25, .5, .25, 90, -154, 26)]),
    "t": (.42, [ln((.36, "T"), (.36, .30)) + arc(.80, .30, .44, .30, 180, 285, 14), ln((0, 1), (.95, 1))]),
    "u": (.60, [ln((0, 1), (0, .45)) + arc(.5, .45, .5, .45, 180, 350, 24), ln((1, 1), (1, 0))]),
    "v": (.60, [ln((0, 1), (.5, 0)), ln((.5, 0), (1, 1))]), "w": (.88, [ln((0, 1), (.25, 0)), ln((.25, 0), (.5, .85)), ln((.5, .85), (.75, 0)), ln((.75, 0), (1, 1))]),
    "y": (.60, [ln((0, 1), (.5, 0)), ln((1, 1), (.28, -.55))]),
}

LOW.update({
    "j": (.34, [ln((1, 1), (1, -.10)) + arc(.1, -.10, .9, .42, 0, -100, 14), "dotr"]), "q": (.62, [BOWL, ln((1, 1), (1, -.55))]),
    "x": (.58, [ln((0, 1), (1, 0)), ln((0, 0), (1, 1))]), "z": (.54, [ln((0, 1), (1, 1)), ln((1, 1), (0, 0)), ln((0, 0), (1, 0))]),
})


def glyph(ch, w):
    """strokes of one letter in cap heights, stroke width w; returns (advance width, strokes)"""
    h = w / 2
    if ch in ".,":
        return w, [[(h, h), (h, h * .999)]]
    if ch == "?":
        return .62, [_box(arc(.5, .74, .5, .26, 165, -62, 26) + ln((.5, .30)), .62, 1, h, 1), [(.31, h), (.31, h * .999)]]
    if ch == "!":
        return w, [[(h, 1 - h), (h, .36)], [(h, h), (h, h * .999)]]
    if ch == "-":
        return .42, [[(h, .46), (.42 - h, .46)]]
    if ch == "'":
        return w * .8, [[(h * .8, 1 - h), (h * .8, .74)]]
    if ch in CAPS:
        gw, st = CAPS[ch]
        return max(gw, w), [_box(s, max(gw, w), 1, h, 1) for s in st]
    gw, st = LOW[ch]
    gw = max(gw, w)
    out = []
    for s in st:
        if s in ("dot", "dotr"):
            x = h if s == "dot" else gw - h
            out.append([(x, 1 - h * .8), (x, 1 - h * .801)])
        else:
            out.append(_box(s, gw, XH, h, 1))
    return gw, out


def _box(s, gw, gh, h, top):
    m = {"A": (top - 2 * h) / (gh - 2 * h) if gh > 2 * h else 1}
    m["f"], m["f1"], m["f2"] = m["A"] - .30, m["A"] - .06, m["A"] - .15
    m["T"] = 1 + (m["A"] - 1) * .75
    return [(h + x * (gw - 2 * h), h + (m[y] if isinstance(y, str) else y) * (gh - 2 * h)) for x, y in s]


def word(text, cap, weight=0.215, track=0.10, space=0.36, tall=1.0):
    """[(letter index, stroke points in cm)], width in cm. weight is stroke width / cap height. tall > 1 makes narrow, high letters: the stroke keeps its width"""
    x, out = 0.0, []
    for i, ch in enumerate(text):
        if ch == " ":
            x += space
            continue
        gw, st = glyph(ch, weight)
        for s in st:
            out.append((i, [((x + a) * cap, (weight / 2 + (b - weight / 2) * (tall - weight) / (1 - weight)) * cap) for a, b in s]))
        x += gw + track
    width = (x - track) * cap
    return [(i, [(a - width / 2, b) for a, b in s]) for i, s in out], width


def width(text, cap, **k):
    return word(text, cap, **k)[1]
