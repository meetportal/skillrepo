"""Single-stroke letters a glass bender could make: every stroke is one tube, every corner a bend. Units are cap heights, y up."""
import math


def arc(cx, cy, rx, ry, a, b, n=26):
    return [(cx + rx * math.cos(math.radians(a + (b - a) * i / n)), cy + ry * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]


def bend(pts, r=0.07, n=7):
    """Round each hard corner: glass cannot turn on a point."""
    out = [pts[0]]
    for a, b, c in zip(pts, pts[1:], pts[2:]):
        la, lc = math.dist(a, b), math.dist(b, c)
        ua, uc = ((a[0] - b[0]) / la, (a[1] - b[1]) / la), ((c[0] - b[0]) / lc, (c[1] - b[1]) / lc)
        turn = math.pi - math.acos(max(-1, min(1, ua[0] * uc[0] + ua[1] * uc[1])))
        if turn < 0.3:
            out.append(b)
            continue
        cut = min(r * math.tan(turn / 2), la * 0.45, lc * 0.45)
        p, q = (b[0] + ua[0] * cut, b[1] + ua[1] * cut), (b[0] + uc[0] * cut, b[1] + uc[1] * cut)
        for i in range(n + 1):
            t = i / n
            out.append(tuple((1 - t) ** 2 * p[k] + 2 * t * (1 - t) * b[k] + t * t * q[k] for k in (0, 1)))
    return out + [pts[-1]]


S = arc(.31, .75, .285, .25, 28, 270) + arc(.31, .25, .31, .25, 90, -152)[1:]
BOWL = [(0, 0), (0, 1), (.33, 1)] + arc(.33, .73, .27, .27, 90, -90)[1:]
X = .62  # height of the small letters
ARCH = [(0, .34)] + arc(.2, .42, .2, .2, 180, 0) + [(.4, 0)]
G = {  # letter: (width, strokes)
    "S": (.62, [S]), "P": (.60, [BOWL + [(.07, .46)]]), "R": (.62, [BOWL + [(.07, .46)], [(.33, .39), (.62, 0)]]),
    "I": (0, [[(0, 0), (0, 1)]]), "N": (.62, [[(0, 0), (0, 1), (.62, 0), (.62, 1)]]),
    "G": (.70, [arc(.35, .5, .35, .5, 48, 351) + [(.42, .422)]]), "C": (.62, [arc(.35, .5, .35, .5, 48, 312)]),
    "A": (.70, [[(0, 0), (.35, 1), (.70, 0)], [(.19, .33), (.51, .33)]]), "M": (.80, [[(0, 0), (.04, 1), (.40, .28), (.76, 1), (.80, 0)]]),
    "T": (.62, [[(0, 1), (.62, 1)], [(.31, .91), (.31, 0)]]), "F": (.54, [[(.54, 1), (0, 1), (0, 0)], [(.09, .52), (.44, .52)]]),
    "E": (.54, [[(.54, 1), (0, 1), (0, 0), (.54, 0)], [(.09, .52), (.44, .52)]]), "O": (.72, [arc(.36, .5, .36, .5, -84, 264, 44)]),
    "L": (.50, [[(0, 1), (0, 0), (.50, 0)]]), "Y": (.62, [[(0, 1), (.31, .47), (.62, 1)], [(.31, .38), (.31, 0)]]),
    "W": (.90, [[(0, 1), (.22, 0), (.45, .8), (.68, 0), (.90, 1)]]), "H": (.60, [[(0, 0), (0, 1)], [(.60, 0), (.60, 1)], [(.09, .5), (.51, .5)]]),
    "K": (.58, [[(0, 0), (0, 1)], [(.56, 1), (.09, .5), (.58, 0)]]),
    "a": (.46, [arc(.23, .31, .23, .31, 40, 320), [(.46, X), (.46, 0)]]), "i": (0, [[(0, 0), (0, X)], [(0, .82), (0, .90)]]), "l": (0, [[(0, 0), (0, 1)]]),
    "n": (.40, [[(0, 0), (0, X)], ARCH[4:]]), "m": (.76, [[(0, 0), (0, X)], [(p[0] * .95, p[1]) for p in ARCH[4:]], [(p[0] * .95 + .38, p[1]) for p in ARCH[4:]]]),
    "f": (.30, [arc(.29, .82, .17, .18, 75, 180) + [(.12, 0)], [(.0, X), (.30, X)]]), "r": (.27, [[(0, 0), (0, X)], arc(.22, .40, .22, .22, 165, 70)]),
    "c": (.44, [arc(.25, .31, .25, .31, 48, 312)]), "o": (.50, [arc(.25, .31, .25, .31, -80, 260, 36)]), ".": (0, [[(0, 0), (0, .07)]]),
}


def line(text, cap, gap=.24, space=.66):
    """[(letter, [strokes in metres])] with the left edge at 0, and the width."""
    x, out = 0.0, []
    for ch in text:
        if ch == " ":
            x += (space - gap) * cap
            continue
        w, strokes = G[ch]
        out.append((ch, [[(x + px * cap, py * cap) for px, py in (bend(s, .035 if ch in "ANMWYK" else .07) if len(s) < 7 or ch in "PRG" else s)] for s in strokes]))
        x += (w + gap) * cap
    return out, x - gap * cap


def envelope(w, h):
    """The Mailinfra mark, as two tubes: the body and the flap."""
    r = .14 * h
    body = [(w * .5, 0), (w, 0), (w, h), (0, h), (0, 0), (w * .47, 0)]
    return [bend(body, r, 10), bend([(w * .035, h * .84), (w * .5, h * .42), (w * .965, h * .84)], r, 10)]


def pill(w, h, r):
    return bend([(w * .5, 0), (w, 0), (w, h), (0, h), (0, 0), (w * .48, 0)], r * 1.0, 12)
