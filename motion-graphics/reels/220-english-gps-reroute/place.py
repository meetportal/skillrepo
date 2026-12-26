"""Film A: the built-in city and hills, with this film's own signs."""
import math

import numpy as np

import drive_places as dp
from drive_world import _glyphs

FONT = {"free": "overpass-800", "site": "overpass-700", "pay": "overpass-800"}
SIGN = 520.0
GX = .2
HOME = (47.0, 172.0, 17.0)      # x, y, radius of the clearing for the house


def build_city(W):
    dp.city(W)
    # the promise over the avenue
    W.gantry(74)
    W.mat("gantryblue", kind=3, tint=(.006, .045, .26), emit=(.004, .035, .24), rough=.4)
    W.board((GX, 73.0, 5.7), 10.4, 4.5, color=(1, 1, 1), border=(1, 1, 1), mat="gantryblue")
    W.quad((GX - 5.05, 72.985, 5.85), (GX + 5.05, 72.985, 5.85), (GX + 5.05, 72.985, 10.05), (GX - 5.05, 72.985, 10.05), "gantryblue")
    W.word("INBOX", (GX - .95, 72.92, 6.6), 2.6, "flat", width=6.9, stretch=1.12, spacing=.03, tint=(1.1, 1.1, 1.1))
    arrow(W, (GX + 3.75, 72.92, 6.6), 2.7)
    # where this road really leads, seen from the first frame
    with W.group("bigspam"):
        W.mat("farred", kind=3, tint=(.3, .01, .01), emit=(9.0, .06, .03), rough=.5)
        W.word("SPAM", (0, 190, 9.5), 7.5, "letters", width=19.0, depth=.6, mat="farred", spacing=.05, name="far")
        for x in (-9.4, 9.4):
            W.tube((x, 190.6, 0), (x, 190.6, 17), .16, "iron", 8)
        W.tube((-9.4, 190.6, 9.1), (9.4, 190.6, 9.1), .12, "iron", 6)
    for x in (-5, 5):
        W.light((x, 184, 9), (1, .05, .025), 260, 46, "far")
    # what the driver has chosen, in light on the street
    W.mat("lightword", kind=3, tint=(0, 0, 0), emit=(.12, .75, 3.2), lift=10)
    W.word("ONE", (0, 127.2, .02), 4.6, "road", width=9.4, mat="lightword", stretch=1.0)
    W.word("DOMAIN", (0, 122.6, .02), 3.2, "road", width=9.0, mat="lightword", stretch=1.3)
    # the yard sign, dark until it strikes
    with W.group("spam_dark"):
        W.mat("deadletters", like="signface", tint=(.05, .012, .01), rough=.5)
        W.word("SPAM", (0, 6 * dp.BY - 7.08, 4.2), 6.2, "letters", depth=.7, mat="deadletters", spacing=.05, name="dark")


def arrow(W, p, s):
    x, y, z = p
    for a, b, c in (((-.42, .45), (.42, .45), (0, 1.0)),):
        W.put([(x + q[0] * s * .8, y, z + q[1] * s) for q in (a, b, c)], [(0, -1, 0)] * 3, [(0, 0)] * 3, "signword", [(0, 1, 2)], tint=(1.1, 1.1, 1.1))
    W.quad((x - .12 * s, y, z), (x + .12 * s, y, z), (x + .12 * s, y, z + .5 * s), (x - .12 * s, y, z + .5 * s), "signword", tint=(1.1, 1.1, 1.1))


def build_hills(W):
    dp.hills(W, pads=[HOME])
    R = W.roads["hill"]
    W.mat("signglow", kind=3, tint=(.5, .5, .5), emit=(.95, .95, .92), rough=.5)
    W.mat("freshpaint", like="roadword", kind=0, tint=(6.0, 6.0, 5.8), tex="asphalt_04", scale=.3)
    x, y, _ = HOME
    z = float(W.height(x, y))
    W.anchors["home"] = (x, y, z)
    W.place("house", (x + 3, y, z), -90)
    W.light((x + 1.5, y + 2.35, z + 2.7), (1, .66, .34), 34, 9, "home")
    W.light((x - 2.0, y - 1.6, z + 2.9), (1, .66, .34), 16, 8, "home")
    W.mat("drive", tex="gravel_road", scale=.35, tint=(.75, .70, .62), rough=.95)
    for a in range(6):        # gravel drive from the road to the garage
        u0, u1 = 34.6 + a * 2.0, 36.6 + a * 2.0
        P = [(u0, y + .6), (u1, y + .6), (u1, y + 4.1), (u0, y + 4.1)]
        W.quad(*[(q[0], q[1], float(W.height(*q)) + .035) for q in P], "drive")
    # the lesson, on a sign of its own
    c, d = R.at(291, 3.0)
    a = heading(R, 291)
    W.mat("bluesign", kind=3, tint=(.006, .05, .28), emit=(.010, .075, .42), rough=.4)
    r = np.array([math.cos(math.radians(a)), math.sin(math.radians(a)), 0])
    b = np.array([c[0], c[1], float(W.height(c[0], c[1]))])
    W.tube(b + r * 4.5 - [0, 0, 1], b + r * 4.5 + [0, 0, 9.0], .17, "steel", 12)
    for z in (6.3, 8.3):
        W.tube(b + r * 4.5 + [0, 0, z] + [0, .15, 0], b - r * 3.4 + [0, 0, z] + [0, .15, 0], .09, "steel", 8)
    W.board(b + [0, 0, 5.6], 7.6, 3.5, a, color=(1, 1, 1), border=(1, 1, 1), mat="signglow")
    o = np.array([r[1], -r[0], 0])
    f = b + [0, 0, 5.6] + o * .03
    W.quad(f - r * 3.7 + [0, 0, .1], f + r * 3.7 + [0, 0, .1], f + r * 3.7 + [0, 0, 3.4], f - r * 3.7 + [0, 0, 3.4], "bluesign")
    W.word("SEPARATE", f + o * .05 + [0, 0, 1.9], 1.1, "flat", a, width=6.8, stretch=1.1, mat="signglow")
    W.word("DOMAINS", f + o * .05 + [0, 0, .45], 1.1, "flat", a, width=6.2, stretch=1.1, mat="signglow")
    W.word("SLOW", (R.at(328.8)[0][0], R.at(328.8)[0][1], .03), 5.2, "road", width=6.3, stretch=2.6, face=heading(R, 328.8), mat="freshpaint")


    # the offer: a tall road sign whose boards turn over one after the other
    c, d = R.at(SIGN)
    a = heading(R, SIGN)
    r = np.array([math.cos(math.radians(a)), math.sin(math.radians(a)), 0])
    o = np.array([r[1], -r[0], 0])
    base = np.array([c[0], c[1], c[2]])
    W.mat("greenboard", kind=3, lift=1, tint=(.02, .16, .07), emit=(.012, .20, .075), rough=.4)
    W.mat("blueboard", kind=3, lift=1, tint=(.01, .06, .25), emit=(.006, .055, .34), rough=.4)
    W.mat("whiteboard", kind=3, lift=1, tint=(.6, .6, .55), emit=(.62, .60, .54), rough=.4)
    W.mat("white", kind=3, tint=(.5, .5, .5), emit=(1.25, 1.22, 1.12), rough=.5)
    W.mat("signwhite", like="white", lift=2)
    W.mat("ink", tint=(.012, .02, .05), rough=.6, lift=2)
    for q in (-5.9, 5.9):
        W.tube(base + r * q - [0, 0, 1], base + r * q + [0, 0, 18.6], .24, "steel", 14)
        W.box(base + r * q - [0, 0, .3], (1.1, 1.1, .7), "concrete", a)
    for z in (5.35, 9.0, 12.15, 18.3):
        W.box(base + [0, 0, z], (12.2, .3, .24), "steel", a)
    for name, z, h, mat, lines in (("free", 12.5, 5.7, "greenboard", [("START", 2.98, 2.3, 9.6), ("FREE", .45, 2.3, 8.2)]),
                                   ("site", 9.35, 2.75, "blueboard", [("mailinfra.co", .78, 1.5, 9.6)]),
                                   ("pay", 5.7, 3.25, "whiteboard", [("ONLY PAY", 1.78, 1.1, 6.4), ("WHEN IT WORKS", .42, 1.1, 9.2)])):
        p = base + [0, 0, z]
        W.anchors[name] = tuple(p + [0, 0, h / 2] + o * .2)
        W.axes[name] = r
        with W.group(name):
            W.box(p + o * .2, (11.0, .16, h), "steel", a, bottom=True)
            f = p + o * .31
            W.quad(f - r * 5.5, f + r * 5.5, f + r * 5.5 + [0, 0, h], f - r * 5.5 + [0, 0, h], "white")
            f = f + o * .012 + [0, 0, .1]
            W.quad(f - r * 5.4, f + r * 5.4, f + r * 5.4 + [0, 0, h - .2], f - r * 5.4 + [0, 0, h - .2], mat)
            for t, u, hh, w in lines:
                W.word(t, f + o * .01 + [0, 0, u - .1], hh, "flat", a, width=w, stretch=hh * _glyphs(t, FONT[name], .02)[3] / w, mat="ink" if name == "pay" else "signwhite", font=FONT[name])


def heading(R, s):
    d = R.at(s)[1]
    return math.degrees(math.atan2(-d[0], d[1]))
