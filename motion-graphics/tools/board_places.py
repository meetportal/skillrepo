"""The places a marker-board film can stand in: flat pictures in 3D, one picture per lamp group (format: ENGINE-PLAN.md / SKILL.md).

    python tools/board_places.py loft-night [--draft] [--only main,room]      ready place, into out/board/places/loft-night
    a film's own place: reels/<id>/place.py with  GROUPS and PICTURES = {name: function(place, draft)}   python tools/board_places.py <id>

Every picture is a function; each is rendered in its own process and place.json is rewritten after each one, so the step can be stopped and
taken up again: --only renders single pictures anew, and pictures that are already there at the asked quality are skipped (--force: not)."""
import argparse
import importlib.util
import json
import math
import pathlib
import random
import subprocess
import sys
import time

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
PLACES = ROOT / "out/board/places"


class Place:
    """collects the quads; every `picture` job writes a part file, `finish` joins the parts in the order of the list"""

    def __init__(self, name, groups, draft=False):
        self.name, self.groups, self.draft = name, groups, draft
        self.dir = PLACES / name
        (self.dir / "parts").mkdir(parents=True, exist_ok=True)

    def save(self, file, a):
        t = self.dir / f"~{file}"                              # written aside, then moved: a film being made never meets half a file
        np.save(t, np.nan_to_num(a).astype(np.float16))
        t.replace(self.dir / file)
        return file

    def quad(self, name, rect, y, layers=None, alpha=None, look=1, cells=None, **more):
        """an upright picture over rect = (x0, x1, z0, z1) at depth y; look -1: painted as seen from outside, first column at x1"""
        x0, x1, z0, z1 = rect
        o, u = ([x0, y, z1], [x1 - x0, 0, 0]) if look > 0 else ([x1, y, z1], [x0 - x1, 0, 0])
        return self.free(name, o, u, [0, 0, z0 - z1], layers, alpha, cells, **more)

    def free(self, name, o, u, v, layers=None, alpha=None, cells=None, **more):
        q = {"name": name, "o": [float(i) for i in o], "u": [float(i) for i in u], "v": [float(i) for i in v],
             "tex": {g: a if isinstance(a, str) else self.save(f"{name}_{g}.npy", a) for g, a in (layers or {}).items()},
             "alpha": alpha if alpha is None or isinstance(alpha, str) else self.save(f"{name}_alpha.npy", alpha), "add": False}
        if cells:
            c = dict(cells)
            if not isinstance(c["tex"], str):
                c["tex"] = self.save(f"{name}_cells.npy", c["tex"])
            q["cells"] = c
        q.update(more)
        return q

    def part(self, name, quads, **top):
        (self.dir / "parts" / f"{name}.json").write_text(json.dumps({"draft": self.draft, "quads": quads, "top": top}))

    def finish(self, order):
        """quads from near to far do not matter to the engine; the list keeps the order of `order`"""
        d = {"name": self.name, "groups": self.groups, "quads": [], "surface_light": {}, "marks": {}}
        for n in order:
            p = self.dir / "parts" / f"{n}.json"
            if p.exists():
                j = json.loads(p.read_text())
                d["quads"] += j["quads"]
                for k, v in j["top"].items():
                    d.setdefault(k, {}).update(v)
        t = self.dir / "~place.json"
        t.write_text(json.dumps(d, indent=1))
        t.replace(self.dir / "place.json")
        return d


def level(a, mask, mean, q=None):
    """gain so that the mean brightness inside mask becomes `mean`: exposure is set by numbers, not by guessing watts"""
    lum = a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    m = lum[mask].mean() if q is None else np.percentile(lum[mask], q)
    return a * (mean / max(m, 1e-6))


def rgb(h):
    return tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4))


# =====================================================================================================================
# loft-night: a tall loft window at blue hour; across the street an old office block with lit windows and three town houses
# =====================================================================================================================
FAR = 23.4                                             # facade plane: glass offsets seen from (0, -2.6, 0) are ten times as wide out there
STREET = -15.0
MAIN = dict(x0=-8.0, pitch=3.2, cols=5, rows=7, z0=10.5, storey=3.5, w=2.36, h=2.5)
HOUSE = dict(x0=9.575, pitch=3.35, cols=3, rows=3, z0=1.2, storey=3.4, w=1.62, h=2.0, base=-8.0)
DUSK = dict(top=(0.10, 0.17, 0.34), horizon=(0.30, 0.30, 0.42), side=(0.95, 0.62, 0.58), side_dir=(-1, -0.7, 0.35))
SODIUM = (1.0, 0.50, 0.17)
WARM = (1.0, 0.62, 0.30)


def win_rects(B):
    return [(B["x0"] + (c + .5) * B["pitch"] - B["w"] / 2, B["x0"] + (c + .5) * B["pitch"] + B["w"] / 2, B["z0"] - r * B["storey"] - B["h"] / 2, B["z0"] - r * B["storey"] + B["h"] / 2)
            for r in range(B["rows"]) for c in range(B["cols"])]


def warm(r):
    """lamp colours of real rooms: 2700 to 3800 K, now and then a cooler tube"""
    return r.choice([(1, .50, .18), (1, .55, .23), (1, .60, .28), (1, .66, .36), (1, .53, .21), (1, .76, .50)])


def room_behind(S, rect, y, r, kind):
    """what one sees through a lit window: walls, lamp, furniture, sometimes a person or a curtain"""
    x0, x1, z0, z1 = rect
    X0, X1, Z0, Z1, D = x0 - .30, x1 + .30, z0 - .72, z1 + .28, r.uniform(2.8, 4.2)
    n = f"{x0:.1f}{z0:.1f}"
    wall = r.choice([(.62, .52, .40), (.70, .64, .52), (.42, .47, .40), (.52, .36, .26), (.60, .58, .56), (.36, .42, .48), (.72, .55, .33)])
    w = S.plain("iw" + n, tuple(.62 * q ** 1.35 for q in wall), .9)      # dim walls: the lamp stays the brightest thing
    dark, wood = S.plain("idark", (.05, .04, .035), .7), S.plain("iwood", (.22, .11, .05), .5)
    S.span(X0, X1, y + D, y + D + .05, Z0, Z1, w)
    S.span(X0 - .05, X0, y, y + D, Z0, Z1, w)
    S.span(X1, X1 + .05, y, y + D, Z0, Z1, w)
    S.span(X0, X1, y, y + D, Z1, Z1 + .05, S.plain("iceil", (.40, .37, .32), .9))
    S.span(X0, X1, y, y + D, Z0 - .05, Z0, wood)
    c = warm(r)
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    lamp = r.choice(["pendant", "tubes", "floor", "globe", "two"])
    e = S.emit(f"ie{n}", c, 26, "cells")
    if lamp in ("pendant", "two"):
        for px in ([cx + r.uniform(-.5, .5)] if lamp == "pendant" else [cx - .55, cx + .55]):
            py, pz = y + r.uniform(1.0, 1.9), z1 - r.uniform(.35, .7)
            S.tube((px, py, pz), (px, py, Z1), .012, dark)
            S.tube((px, py, pz), (px, py, pz + .17), .19, dark, .05)
            S.ball((px, py, pz - .01), .075, e)
            S.lamp((px, py, pz - .12), c, 75 if lamp == "pendant" else 42, "cells", .1)
    elif lamp == "tubes":
        for q in (.9, 2.1):
            S.box((cx, y + q, Z1 - .05), (1.7, .12, .05), e)
        S.lamp((cx, y + 1.5, Z1 - .15), c, 95, "cells", shape=(1.8, 1.2))
    elif lamp == "globe":
        S.ball((cx + r.uniform(-.4, .4), y + 1.4, z1 - .38), .17, S.emit(f"ig{n}", c, 7, "cells"))
        S.lamp((cx, y + 1.4, z1 - .75), c, 70, "cells", .2)
    else:
        fx = r.choice([x0 + .4, x1 - .4])
        S.tube((fx, y + 1.7, Z0), (fx, y + 1.7, cz + .1), .015, dark)
        S.tube((fx, y + 1.7, cz + .05), (fx, y + 1.7, cz + .4), .22, S.emit(f"is{n}", c, 5, "cells"), .15)
        S.lamp((fx, y + 1.7, cz + .5), c, 40, "cells", .1)
        S.lamp((fx, y + 1.45, cz + .1), c, 35, "cells", .15)
    for _ in range(r.choice([1, 2, 2])):                                    # furniture against the back wall
        fx = r.uniform(x0 + .3, x1 - .3)
        what = r.choice(["shelf", "picture", "cupboard", "books", "door"])
        if what in ("shelf", "books"):
            for k in range(5):
                z = Z0 + .5 + k * .42
                S.box((fx, y + D - .16, z), (1.1, .3, .03), wood)
                bx = fx - .5
                while bx < fx + .45:
                    bw, bh = r.uniform(.03, .09), r.uniform(.18, .33)
                    if r.random() < .8:
                        S.box((bx + bw / 2, y + D - .16, z + .015 + bh / 2), (bw * .9, .2, bh), S.plain(f"book{r.randrange(7)}", [(.4, .08, .05), (.08, .14, .25), (.5, .42, .28), (.07, .18, .1), (.6, .55, .5), (.3, .15, .05), (.08, .07, .07)][r.randrange(7)], .7))
                    bx += bw + (.12 if r.random() < .08 else 0)
        elif what == "picture":
            for k in range(r.choice([1, 2, 3])):
                S.box((fx + k * .5 - .4, y + D - .02, cz + r.uniform(0, .35)), (r.uniform(.25, .42), .03, r.uniform(.3, .55)), S.plain(f"pic{r.randrange(4)}", [(.1, .1, .1), (.5, .2, .1), (.12, .22, .3), (.7, .65, .55)][r.randrange(4)], .5))
        elif what == "door":
            S.box((fx, y + D - .03, Z0 + 1.05), (.9, .05, 2.1), S.plain("idoor", (.25, .2, .15), .5))
        else:
            S.box((fx, y + D - .25, Z0 + .95), (.9, .45, 1.9), S.plain("icup", (.13, .10, .08), .5))
    if r.random() < .6:                                                    # a desk at the window with things on it
        dz = Z0 + .74
        S.box((cx, y + .75, dz), (1.7, .6, .04), wood)
        for k in range(r.choice([2, 3])):
            hx, s = cx + r.uniform(-.75, .75), r.uniform(.12, .32)
            S.box((hx, y + .75, dz + s / 2), (r.uniform(.08, .4), .1, s), S.plain(f"thing{r.randrange(4)}", [(.03, .03, .035), (.4, .38, .33), (.1, .2, .14), (.35, .12, .05)][r.randrange(4)], .5))
    if kind.startswith("man"):
        S.person((cx + r.uniform(-.55, .55), y + r.uniform(.7, 1.2), Z0 + (.0 if kind != "man-sit" else -.42)), r.uniform(1.62, 1.8), r.uniform(-1.3, 1.3), pose={"man-phone": "phone", "man-wave": "wave"}.get(kind, "stand"), seed=r.random())
    if kind == "plant":
        for px in ([x0 + .4] if r.random() < .5 else [x0 + .45, x1 - .4]):
            leafy(S, (px, y + .42, z0 - .02), r.uniform(.55, 1.0), r)
    if kind == "sheer":                                                     # thin curtain, the whole window glows
        m = S.cloth("sheer", (.75, .66, .52), .75)
        folds(S, x0, x1, y + .22, z0 - .1, z1, m, r)
    elif kind in ("drapes", "man") or r.random() < .3:
        m = S.cloth(f"drape{r.randrange(3)}", [(.45, .12, .06), (.40, .33, .20), (.10, .20, .20)][r.randrange(3)], .35)
        folds(S, x0, x0 + r.uniform(.25, .5), y + .2, z0 - .2, z1, m, r)
        folds(S, x1 - r.uniform(.25, .5), x1, y + .2, z0 - .2, z1, m, r)
    if kind == "blind":
        m, z = S.cloth("slat", (.62, .56, .46), .3), z1
        low = z0 + (z1 - z0) * r.uniform(.25, .7)
        while z > low:
            S.box((cx, y + .15, z), (x1 - x0, .045, .012), m)
            z -= .055
    if kind == "roller":
        S.box((cx, y + .15, z1 - .55), (x1 - x0, .01, 1.1), S.cloth("roller", (.70, .55, .33), .6))


def folds(S, x0, x1, y, z0, z1, mat, r):
    n = max(8, int((x1 - x0) / .022))
    xs, ph = np.linspace(x0, x1, n), r.uniform(0, 6)
    ys = y + .035 * np.sin(xs * 38 + ph + 1.5 * np.sin(xs * 7 + ph))
    v = [(x, q, z) for z in (z0, z1) for x, q in zip(xs, ys)]
    S.mesh("folds", v, [(i, i + 1, i + n + 1, i + n) for i in range(n - 1)], mat, True)


def leafy(S, c, size, r, pot=True):
    """a small plant of bent leaves"""
    g = S.plain("leaf", (.03, .09, .03), .5)
    if pot:
        S.tube(c, (c[0], c[1], c[2] + .2 * size), .09 * size + .02, S.plain("pot", (.35, .14, .07), .7), .12 * size + .02)
    v, f = [], []
    base = np.array([c[0], c[1], c[2] + (.18 * size if pot else 0)])
    for _ in range(26):
        a, l, up = r.uniform(0, 6.28), size * r.uniform(.5, .95), r.uniform(.5, 1.2)
        d, side = np.array([math.cos(a), math.sin(a), 0]), np.array([-math.sin(a), math.cos(a), 0])
        for k in range(6):
            t = k / 5
            p = base + d * l * t * .75 + np.array([0, 0, l * (up * t - .75 * t * t)])
            w = .10 * size * math.sin(math.pi * min(1, t * .93 + .07)) ** .8
            v += [p - side * w, p + side * w]
            if k:
                i = len(v) - 4
                f.append((i, i + 1, i + 3, i + 2))
    S.mesh("leaves", v, f, g, True)


def window_frame(S, rect, y, mat, cols=2, transom=.68, t=.06, bar=.035):
    x0, x1, z0, z1 = rect
    S.wall(x0, x1, z0, z1, y, y + .07, [(x0 + t, x1 - t, z0 + t, z1 - t)], mat)
    for k in range(1, cols):
        x = x0 + (x1 - x0) * k / cols
        S.span(x - bar / 2, x + bar / 2, y + .005, y + .06, z0, z1, mat)
    if transom:
        z = z0 + (z1 - z0) * transom
        S.span(x0, x1, y, y + .065, z - bar * .6, z + bar * .6, mat)


def pane(S, rect, y):
    x0, x1, z0, z1 = rect
    o = S.mesh("pane", [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], [(0, 1, 2, 3)], S.glass())
    S.tag(o, "cells", False)
    S.tag(S.mesh("pane2", [(x0, y + .02, z0), (x1, y + .02, z0), (x1, y + .02, z1), (x0, y + .02, z1)], [(0, 1, 2, 3)], S.plain("black", (0, 0, 0), 1, 0, 0)), "cells", False)


def cells_even(a, rects, area, r, lo=.50, hi=1.05):
    """each lit window gets its own mean brightness, whatever its lamps came to"""
    H, W = a.shape[:2]
    x0, x1, z0, z1 = area
    n = {}
    for i, (a0, a1, b0, b1) in enumerate(rects):
        px = (int((a0 - x0) / (x1 - x0) * W), int((a1 - x0) / (x1 - x0) * W), int((z1 - b1) / (z1 - z0) * H), int((z1 - b0) / (z1 - z0) * H))
        lum = a[px[2]:px[3], px[0]:px[1]] @ np.array([.2126, .7152, .0722], np.float32)
        n[i] = r.uniform(lo, hi) / max(np.minimum(lum, 4 * np.median(lum) + 1e-3).mean(), 1e-5)
    return n


def crop(a, area, part):
    H, W = a.shape[:2]
    x0, x1, z0, z1 = area
    i0, i1 = round((z1 - part[3]) / (z1 - z0) * H), round((z1 - part[2]) / (z1 - z0) * H)
    j0, j1 = round((part[0] - x0) / (x1 - x0) * W), round((part[1] - x0) / (x1 - x0) * W)
    return a[i0:i1, j0:j1].copy()


def shoulder(a, top=4.0):
    lum = a.max(-1, keepdims=True)
    return a * np.where(lum > top * .5, (top * .5 + top * .5 * np.tanh((lum - top * .5) / (top * .5))) / np.maximum(lum, 1e-6), 1)


def lit_block(P, name, S, B, area, px, spp, y=FAR, seed=3):
    """renders sky, street and lit windows of a front; returns its quads (the wall, and on top the windows, one cell each)"""
    rects = win_rects(B)
    S.view(*area, px)
    layers, alpha = S.shoot(["sky", "street", "cells"], spp)
    solid = alpha > .9
    layers["sky"] = level(layers["sky"], solid, .052)
    layers["street"] = level(layers["street"], solid, .035)
    layers["street"] = shoulder(layers["street"], .8)
    grid = (B["x0"], B["x0"] + B["cols"] * B["pitch"], B["z0"] + B["storey"] / 2 - B["rows"] * B["storey"], B["z0"] + B["storey"] / 2)
    cells = crop(layers.pop("cells"), area, grid)
    gains = cells_even(cells, rects, grid, random.Random(seed))
    H, W = cells.shape[:2]
    G = np.array([gains[i] for i in range(len(rects))], np.float32).reshape(B["rows"], B["cols"])
    import cv2
    G = cv2.resize(G, (W, H), interpolation=cv2.INTER_NEAREST)
    cells = shoulder(cells * G[..., None], 3.6)
    return [P.quad(name, area, y, layers, alpha),
            P.quad(name + "_windows", grid, y - .01, None, None, cells={"tex": cells, "cols": B["cols"], "rows": B["rows"], "first": B.get("first", 0)}, add=True)]


def street_lamps(S, y=-2.6, xs=(-22, -11, 0, 11, 22), z=-9.2, power=900):
    for x in xs:
        S.lamp((x, y, z), SODIUM, power, "street", .25)


def p_main(P, d):
    from board_blend import Scene
    S, B, r = Scene(3), MAIN, random.Random(11)
    brick = S.scan("brick", "red_brick_03", 1.9, (.80, .62, .55), .55)
    stone = S.scan("stone", "concrete_wall_008", 2.6, (.95, .86, .74), .5, bump=.5)
    base = S.scan("base", "large_sandstone_blocks_01", 2.4, (.62, .55, .48), .5, bump=1)
    steel = S.plain("steel", (.022, .026, .028), .45, .3)
    zt, zb = 12.25, -12.25
    rects = win_rects(B)
    S.wall(-8, 8, zb, zt, 0, .45, rects, brick)
    for k in range(6):                                                    # pilasters between the windows
        x = -8 + k * 3.2
        a, b = max(-8.12, x - .30), min(8.12, x + .30)
        S.span(a, b, -.16, .02, zb + .25, zt - .5, brick)
        S.span(a - .05, b + .05, -.22, .02, zt - .72, zt - .42, stone)
        S.span(a - .04, b + .04, -.24, .02, zb, zb + .42, stone)
    for i, q in enumerate(rects):
        x0, x1, z0, z1 = q
        S.span(x0 - .08, x1 + .08, -.13, .3, z0 - .15, z0, stone)               # sill
        S.span(x0 - .02, x1 + .02, -.05, .1, z1, z1 + .27, stone)               # lintel
        S.box(((x0 + x1) / 2, -.05, z1 + .15), (.26, .13, .36), stone)
        S.span(x0 + .25, x1 - .25, -.035, .02, z0 - .82, z0 - .3, brick)        # panel under the sill
        window_frame(S, q, .27, steel, 3, .70)
        pane(S, q, .31)
        kind = {1: "man-phone", 3: "drapes", 5: "blind", 7: "plant", 9: "sheer", 11: "man", 13: "roller", 16: "man-sit", 18: "plant", 20: "sheer", 22: "blind", 24: "man", 26: "plant", 28: "drapes", 30: "roller", 32: "man-phone", 34: "blind"}.get(i, "open")
        room_behind(S, q, .42, r, kind)
    for z, h, o in ((zt - .42, .16, .22), (zt - .26, .10, .30), (zt, .22, .52), (zt + .22, .10, .60)):      # cornice
        S.span(-8 - o, 8 + o, -o, .5, z, z + h, stone)
    for k in range(64):
        S.box((-7.875 + k * .25, -.36, zt - .08), (.12, .24, .15), stone)
    S.span(-8, 8, -.02, .3, zt + .3, zt + 1.15, brick)
    S.span(-8.1, 8.1, -.12, .4, zt + 1.15, zt + 1.3, stone)
    for k in range(6):
        S.box((-8 + .25 + k * 3.1, 0, zt + .8), (.5, .5, 1.15), stone)
    # ground floor: stone, a door in the middle, two broad windows with grilles left and right
    doors = [(-1.05, 1.05, STREET, -12.75), (-7.3, -5.4, -14.3, -12.75), (-4.2, -2.3, -14.3, -12.75), (2.3, 4.2, -14.3, -12.75), (5.4, 7.3, -14.3, -12.75)]
    S.wall(-8.15, 8.15, STREET, zb - .3, -.12, .45, doors, base)
    S.span(-8.35, 8.35, -.36, .4, zb - .32, zb, stone)
    for q in doors:
        window_frame(S, q, .15, steel, 4 if q[0] < -1.1 or q[0] > 1 else 2, .75)
        pane(S, q, .2)
    S.lamp((0, -.5, -12.9), WARM, 60, "street", .12)
    S.ball((0, -.45, -12.95), .13, S.emit("doorlamp", WARM, 6, "street"))
    for x in (-8.0, 8.0):                                                    # rain pipes
        S.tube((x * .985, -.27, STREET), (x * .985, -.27, zt), .06, S.plain("pipe", (.05, .055, .055), .5, .6))
    # roof: tank on legs, chimneys, stair house, aerials
    wood, tin = S.scan("tank", "weathered_planks", 1.6, (.5, .42, .36), .5), S.plain("tin", (.12, .12, .125), .5, .7)
    tx, tz = -4.6, zt + 2.6
    for dx in (-1, 1):
        for dy in (2.2, 4.0):
            S.tube((tx + dx, dy, zt), (tx + dx, dy, tz), .07, tin)
        S.tube((tx + dx, 2.2, zt + .7), (tx - dx, 2.2, tz - .1), .03, tin)
    S.box((tx, 3.1, tz), (2.7, 2.6, .12), tin)
    S.tube((tx, 3.1, tz + .05), (tx, 3.1, tz + 2.5), 1.25, wood, 1.18, 40)
    for q in (.35, 1.0, 1.65, 2.25):
        S.tube((tx, 3.1, tz + q), (tx, 3.1, tz + q + .05), 1.275, tin, 1.27, 40)
    S.tube((tx, 3.1, tz + 2.5), (tx, 3.1, tz + 3.35), 1.36, tin, .06, 40)
    S.span(2.2, 5.4, 3, 6, zt, zt + 3.0, brick)
    S.span(2.05, 5.55, 2.9, 6, zt + 3.0, zt + 3.15, stone)
    for x, h in ((-.9, 2.5), (-.2, 2.5), (6.9, 2.9)):
        S.box((x, 1.2, zt + h / 2), (.55, .7, h), brick)
        S.box((x, 1.2, zt + h), (.68, .84, .14), stone)
        S.tube((x, 1.2, zt + h), (x, 1.2, zt + h + .45), .11, S.plain("clay", (.3, .12, .06), .8), .09)
    for x, h in ((4.6, 7.2), (.8, 4.6)):
        y0 = zt + (3.0 if x > 2 else 0)
        S.tube((x, 3.2, y0), (x, 3.2, zt + h), .03, tin, .015)
        for k in range(5):
            w = .85 - k * .1
            S.tube((x - w / 2, 3.2, zt + h - .25 - k * .2), (x + w / 2, 3.2, zt + h - .25 - k * .2), .012, tin)
    S.model("exterior_aircon_unit", (1.6, 1.0, zt + .5), 0, height=1.0)
    S.sky("sky", **DUSK)
    street_lamps(S)
    px = 60 if P.draft else 110
    q = lit_block(P, "main", S, B, (-8.7, 8.7, STREET, zt + 7.6), px, 8 if P.draft else 18)
    P.part("main", q, marks={"main": rects})


def p_houses(P, d):
    from board_blend import Scene
    S, B, r = Scene(4), HOUSE, random.Random(29)
    cream = S.scan("cream", "yellow_plaster", 2.6, (.95, .88, .74), .55, bump=.3, sat=.6)
    red = S.scan("redb", "brick_wall_006", 2.0, (.72, .47, .40), .6, sat=.72)
    teal = S.scan("teal", "grey_plaster_02", 2.4, (.30, .52, .52), .55, bump=.3)
    trim = S.scan("trim", "concrete_wall_008", 2.2, (1.05, .98, .86), .4, bump=.3)
    slate = S.scan("slate", "roof_slates_02", 1.8, (.6, .62, .7), .4)
    base = S.scan("wall", "large_sandstone_blocks_01", 2.6, (.60, .54, .48), .6, bump=1)
    white, dark = S.plain("wframe", (.55, .53, .48), .5), S.plain("dframe", (.03, .035, .035), .4)
    rects = win_rects(B)
    f, top = B["base"], 2.95
    kinds = ["plant", "man", "sheer", "drapes", "open", "man-phone", "man-sit", "blind", "roller"]
    for h, wallm in enumerate((cream, red, teal)):
        x0 = 9.8 + h * 3.35
        x1, cx = x0 + 2.9, x0 + 1.45
        hr = [rects[k] for k in range(9) if k % 3 == h]
        S.wall(x0, x1, f, top, 0, .4, hr, wallm)
        S.span(x0, x1, 5.3, 5.5, f, top, wallm)
        S.span(x0, x0 + .1, .4, 5.4, f, top, wallm)
        S.span(x1 - .1, x1, .4, 5.4, f, top, wallm)
        S.span(x0, x1, .4, 5.4, top - .1, top, wallm)
        for i, q in enumerate(hr):
            a, b, c, e = q
            S.wall(a - .13, b + .13, c - .02, e + .13, -.045, .05, [(a, b, c - .1, e)], trim)
            S.span(a - .2, b + .2, -.13, .2, c - .13, c, trim)
            window_frame(S, q, .20, white if h != 2 else dark, 2, .62 if h != 1 else .5)
            pane(S, q, .24)
            room_behind(S, q, .5, r, kinds[i * 3 + h])
            if h == 0 and i < 2:                                             # flower boxes
                S.box(((a + b) / 2, -.2, c + .02), (b - a, .2, .18), S.plain("boxw", (.10, .05, .025), .7))
                for k in range(7):
                    leafy(S, (a + .1 + k * (b - a - .2) / 6, -.2, c + .08), .26, r, False)
            if h == 1 and i < 2:                                             # small iron balcony
                S.span(a - .15, b + .15, -.55, 0, c - .22, c - .13, trim)
                for k in range(15):
                    S.box((a - .1 + k * (b - a + .2) / 14, -.52, c + .2), (.018, .018, .72), dark)
                S.box(((a + b) / 2, -.52, c + .56), (b - a + .26, .04, .04), dark)
        for z in (B["z0"] - B["storey"] * .5 + .06, B["z0"] - B["storey"] * 1.5 + .06):
            S.span(x0, x1, -.05, .02, z, z + .1, trim)
        S.span(x0 - .1, x1 + .1, -.2, .3, top - .1, top + .14, trim)
        y1 = 4.5
        if h == 0:                                                            # stepped gable
            for k in range(5):
                w = 1.45 - k * .29
                S.span(cx - w, cx + w, 0, .32, top + .1 + k * .52, top + .1 + (k + 1) * .52, wallm)
                S.span(cx - w - .05, cx + w + .05, -.06, .38, top + .08 + (k + 1) * .52, top + .15 + (k + 1) * .52, trim)
            S.prism([(x0, top), (x1, top), (cx, top + 2.4)], .32, y1, slate)
        elif h == 1:                                                          # steep pointed gable with a round window
            S.prism([(x0, top + .1), (x1, top + .1), (cx, top + 3.3)], 0, .3, wallm)
            S.prism([(x0 - .16, top), (x0 + .06, top), (cx, top + 3.16), (x1 - .06, top), (x1 + .16, top), (cx, top + 3.52)], -.12, y1, slate)
        else:                                                                 # mansard with a dormer
            S.prism([(x0 - .05, top + .1), (x1 + .05, top + .1), (x1 - .4, top + 2.0), (x0 + .4, top + 2.0)], .1, y1, slate)
            S.span(x0 + .3, x1 - .3, .05, y1, top + 2.0, top + 2.12, trim)
            S.span(cx - .55, cx + .55, -.02, 1, top + .2, top + 1.5, trim)
            S.prism([(cx - .7, top + 1.5), (cx + .7, top + 1.5), (cx, top + 2.0)], -.1, 1, slate)
            window_frame(S, (cx - .4, cx + .4, top + .3, top + 1.35), -.06, dark, 2, .6)
            pane(S, (cx - .4, cx + .4, top + .3, top + 1.35), -.03)
        chx = x1 - .45 if h != 1 else x0 + .4
        S.box((chx, 1.8, top + 1.9), (.5, .6, 3.9), red)
        S.box((chx, 1.8, top + 3.85), (.62, .72, .12), trim)
        for q in (-.13, .13):
            S.tube((chx + q, 1.8, top + 3.9), (chx + q, 1.8, top + 4.25), .08, S.plain("clay", (.3, .12, .06), .8))
    for x in (9.8 + 2.9 + .225, 9.8 + 3.35 + 2.9 + .225):                       # dark passages between the houses
        S.span(x - .23, x + .23, 1.2, 1.4, f, top - 1.5, base)
    # the wall they stand on: arches of an old yard, steps, a railing
    arch = []
    for k in range(4):
        a = 9.1 + k * 2.95
        arch.append((a, a + 2.1, STREET, -10.6))
    S.wall(8.75, 20.6, STREET, f - .1, -.5, .8, arch, base)
    S.span(8.75, 20.6, -.62, 1.2, f - .12, f + .05, trim)
    for a, b, c, e in arch:
        pts = [((a + b) / 2 + 1.05 * math.cos(t), e + 1.05 * math.sin(t) - .02) for t in np.linspace(0, math.pi, 20)]
        gate = S.scan("gate", "weathered_planks", 1.4, (.22, .26, .25), .5)
        S.prism(pts, -.52, -.505, gate)
        S.span(a, b, -.3, -.25, c, e, gate)
        S.box(((a + b) / 2, -.31, (c + e) / 2 + .3), (.03, .02, e - c + .6), dark)
    for k in range(72):
        S.box((8.85 + k * .162, -.55, f + .47), (.02, .02, .85), dark)
    S.box((14.7, -.55, f + .92), (11.8, .045, .045), dark)
    S.sky("sky", **DUSK)
    street_lamps(S)
    for x in (12.93, 16.28):
        S.lamp((x, -.4, f + 2.2), WARM, 25, "street", .08)
        S.ball((x, -.1, f + 2.2), .1, S.emit("lantern", WARM, 5, "street"))
    q = lit_block(P, "houses", S, B, (8.6, 20.8, STREET, 7.6), 60 if P.draft else 115, 8 if P.draft else 18, seed=8)
    q[1]["cells"]["first"] = MAIN["cols"] * MAIN["rows"]
    P.part("houses", q, marks={"houses": rects})


def tower(S, r, x0, x1, z0, z1, y, mats, win, near):
    """one far house: a body, small windows of which some are lit, something on the roof"""
    m = r.choice(mats)
    S.span(x0, x1, y, y + 9, z0, z1, m)
    pw, ph = (r.uniform(1.5, 2.1), r.uniform(3.0, 3.5)) if near else (r.uniform(1.8, 3.0), r.uniform(3.2, 4))
    w, h = pw * r.uniform(.4, .62), ph * r.uniform(.42, .6)
    nx, nz = int((x1 - x0 - .8) / pw), int((z1 - z0 - 1.2) / ph)
    ox = (x1 - x0 - nx * pw) / 2
    share = r.uniform(.16, .5)
    for i in range(nz):
        full = r.random() < .05
        for k in range(nx):
            cx, cz = x0 + ox + (k + .5) * pw, z1 - 1.0 - (i + .5) * ph
            lit = r.random() < (share if not full else .9)
            win[r.randrange(1, 7) if lit else 0].append((cx - w / 2, cx + w / 2, cz - h / 2, cz + h / 2, y - .03))
            if near:
                S.span(cx - w / 2 - .08, cx + w / 2 + .08, y - .14, y, cz - h / 2 - .14, cz - h / 2, "sills")
    S.span(x0 - .15, x1 + .15, y - .2, y + 9, z1, z1 + .35, "sills")
    for _ in range(r.randrange(1, 4)):
        a, s, hh = r.uniform(x0 + .5, x1 - .8), r.uniform(.5, 2.2), r.uniform(1, 3.2)
        S.span(a, min(a + s, x1), y + 1.5, y + 4, z1, z1 + hh, m)
    if r.random() < .45:
        a, hh = r.uniform(x0 + .5, x1 - .5), r.uniform(4, 8)
        S.tube((a, y + 2, z1), (a, y + 2, z1 + hh), .05 if near else .12, "sills", .02)
    if near and r.random() < .4:
        a = r.uniform(x0 + 1.6, max(x0 + 1.7, x1 - 1.6))
        for q in (-.8, .8):
            S.tube((a + q, y + 3, z1), (a + q, y + 3, z1 + 1.8), .06, "sills")
        S.tube((a, y + 3, z1 + 1.8), (a, y + 3, z1 + 4), 1.1, m, 1.05, 20)
        S.tube((a, y + 3, z1 + 4), (a, y + 3, z1 + 4.8), 1.2, "sills", .05, 20)


def p_skyline(P, d):
    from board_blend import Scene
    out = []
    for name, y, area, px, seed, hgt, haze in (("skyline_near", 60., (-60, 135, STREET, 34), 24, 5, (-2, 17), .10), ("skyline_far", 150., (-150, 340, STREET, 70), 9, 9, (4, 44), .32)):
        S, r = Scene(seed), random.Random(seed)
        near = y < 100
        mats = [S.scan("a", "red_brick_03", 3, (.7, .55, .5), .5), S.scan("b", "concrete_wall_008", 5, (.75, .72, .7), .5), S.scan("c", "dark_brick_wall", 3, (.9, .8, .75), .5), S.scan("e", "yellow_plaster", 5, (.7, .62, .52), .5, sat=.6)]
        S.plain("sills", (.10, .10, .11), .7)
        win = {k: [] for k in range(7)}
        for lay in range(2):                                              # two rows of houses, the back one looks over the front one
            x = area[0] - 4
            while x < area[1] + 4:
                w = r.uniform(9, 17) if near else r.uniform(12, 30)
                h = r.uniform(*hgt) + (lay * (5 if near else 9))
                if near and -16 < x + w / 2 < 16:
                    h = min(h, 11)
                tower(S, r, x, x + w, STREET, h, lay * 12., mats, win, near)
                x += w + (r.uniform(1, 5) if r.random() < .25 else 0)
        if not near:                                                      # a church and a tall slim tower as landmarks
            S.span(52, 60, -3, 4, STREET, 38, mats[1])
            S.tube((56, 0, 38), (56, 0, 62), 5.2, "sills", .1, 8)
            S.span(-60, -47, -2, 8, STREET, 58, mats[2])
            for i in range(18):
                for k in range(5):
                    if r.random() < .5:
                        win[r.randrange(1, 7)].append((-59 + k * 2.4, -57.6 + k * 2.4, 54 - i * 3.6, 55.9 - i * 3.6, -2.05))
        cols = [None, (1, .55, .24), (1, .64, .32), (1, .72, .42), (1, .60, .28), (1, .80, .58), (.85, .92, 1)]
        for k, rs in win.items():
            m = S.glass() if k == 0 else S.emit(f"w{k}", cols[k], [0, 1.1, .8, 1.5, .55, .9, .6][k], "city")
            v, f = [], []
            for a, b, c, e, yy in rs:
                i = len(v)
                v += [(a, yy, c), (b, yy, c), (b, yy, e), (a, yy, e)]
                f.append((i, i + 1, i + 2, i + 3))
            if v:
                S.mesh(f"win{k}", v, f, m)
        S.sky("sky", **DUSK)
        k = .5 if P.draft else .85
        S.view(*area, px * k)
        L, al = S.shoot(["sky", "city"], 8 if P.draft else 14, 3)
        L["sky"] = level(L["sky"], al > .9, .045)
        zz = np.linspace(area[3], area[2], al.shape[0], dtype=np.float32)[:, None]
        h = np.clip(haze * (1.25 - zz / 60), 0, .8)[..., None]                    # evening air: more of it low down and far away
        L["sky"] = L["sky"] * (1 - h) + np.array([.075, .082, .125], np.float32) * h * al[..., None]
        L["city"] = L["city"] * (1 - h * .7)
        out.append(P.quad(name, area, y, L, al))
    P.part("skyline", out)


def p_street_front(P, d):
    """the neighbours of the office block, so the street is closed on both sides"""
    from board_blend import Scene
    out = []
    cols = [None, (1, .55, .24), (1, .64, .32), (1, .72, .42), (1, .60, .28), (1, .80, .58), (1, .68, .36)]
    for name, area, seed in (("neighbours_left", (-40, -8.55, STREET, 13), 15), ("neighbours_right", (20.5, 75, STREET, 13), 16)):
        S, r = Scene(seed), random.Random(seed)
        mats = [S.scan("a", "brick_wall_006", 2.2, (.66, .46, .40), .6, sat=.7), S.scan("b", "concrete_wall_008", 3, (.85, .80, .74), .5), S.scan("c", "dark_brick_wall", 2, (.9, .8, .75), .5), S.scan("e", "yellow_plaster", 3, (.75, .66, .56), .6, sat=.5)]
        base = S.scan("base", "large_sandstone_blocks_01", 2.4, (.5, .46, .42), .5)
        S.plain("sills", (.13, .125, .12), .7)
        win, x = {k: [] for k in range(7)}, area[0] - (3 if seed == 15 else 0)
        while x < area[1] - .5:
            w = r.uniform(7, 11)
            if area[1] - x - w < 5:
                w = area[1] - x
            h, m = r.uniform(-1.5, 7.5), r.choice(mats)
            tower(S, r, x, x + w, STREET + 4, h, 0., [m], win, True)
            S.span(x, x + w, 0, 3, STREET, STREET + 4, base)
            S.span(x, x + w, -.25, 0, STREET + 3.75, STREET + 4.05, "sills")
            n = int(w / 3)
            for k in range(n):                                              # shops, closed for the night
                a = x + (k + .5) * w / n
                q = (a - w / n * .38, a + w / n * .38, STREET + (.5 if k else .05), STREET + 3.2)
                window_frame(S, q, -.05, S.plain("shopf", (.03, .035, .035), .5), 2, .8)
                win[0].append((*q, -.04))
            x += w
        for k, rs in win.items():
            m = S.glass() if k == 0 else S.emit(f"w{k}", cols[k], [0, 1.0, .7, 1.2, .5, .8, .6][k], "city")
            v = [p for a, b, c, e, yy in rs for p in ((a, yy, c), (b, yy, c), (b, yy, e), (a, yy, e))]
            if v:
                S.mesh(f"win{k}", v, [(i, i + 1, i + 2, i + 3) for i in range(0, len(v), 4)], m)
        S.sky("sky", **DUSK)
        street_lamps(S, xs=(-33, -22, -11, 22, 33, 44, 55, 66))
        S.view(*area, 26 if P.draft else 50)
        L, al = S.shoot(["sky", "street", "city"], 8 if P.draft else 16, 3)
        L["sky"], L["street"] = level(L["sky"], al > .9, .045), shoulder(level(L["street"], al > .9, .03), .6)
        out.append(P.quad(name, area, FAR + .15, L, al))
    P.part("street_front", out)


def p_sky(P, d):
    """blue hour: own gradient, the clouds of a photographed evening"""
    import cv2
    from board_blend import hdri
    a = cv2.imread(str(hdri("belfast_sunset_puresky")), cv2.IMREAD_UNCHANGED)[..., ::-1].astype(np.float32)
    area, y = (-900, 1500, -70, 480), 400.
    W, H = 3600, 900
    X, Z = np.meshgrid(np.linspace(area[0], area[1], W), np.linspace(area[3], area[2], H))
    az, el = np.arctan2(X, y), np.arctan2(Z, np.hypot(X, y))
    u = ((az / (2 * math.pi) + .36) % 1) * a.shape[1]
    v = (.5 - np.maximum(el, .012) / math.pi) * a.shape[0]
    p = cv2.remap(a, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    lum = p @ np.array([.2126, .7152, .0722], np.float32)
    tex = lum / cv2.GaussianBlur(lum, (0, 0), 90)
    e = np.degrees(el)
    keys = [(-10, (.13, .10, .11)), (0, (.27, .165, .125)), (4, (.225, .165, .165)), (10, (.135, .145, .215)), (22, (.072, .105, .205)), (40, (.040, .066, .150)), (60, (.028, .048, .115))]
    g = np.stack([np.interp(e, [k[0] for k in keys], [k[1][c] for k in keys]) for c in range(3)], -1)
    right = np.clip((np.degrees(az) + 35) / 80, 0, 1)[..., None] * np.exp(-np.maximum(e, 0) / 12)[..., None]
    g = g * (1 + right * np.array([.55, .22, .0]))
    cloud = np.clip(1 + (tex - 1) * 1.1, .5, 1.9)[..., None]
    warmc = np.array([1.12, .98, .92]) ** np.clip((cloud - 1) * 3, -1, 1.5)
    P.part("sky", [P.quad("sky", area, y, {"sky": g * cloud * warmc})])


def p_street(P, d):
    from board_blend import Scene
    out = []
    # what stands at the kerb, from the front
    S = Scene(6)
    dark, metal = S.plain("tyre", (.012, .012, .013), .8), S.plain("post", (.03, .035, .035), .45, .6)
    for x in (-11, 0, 11, 22, 33):
        S.tube((x, 0, STREET), (x, 0, STREET + .9), .11, metal, .07)
        S.tube((x, 0, STREET + .9), (x, 0, STREET + 5.6), .055, metal, .045)
        S.tube((x, 0, STREET + 5.6), (x, -.9, STREET + 6.0), .035, metal)
        S.tube((x, -.95, STREET + 5.78), (x, -.95, STREET + 6.05), .24, metal, .07)
        S.ball((x, -.95, STREET + 5.76), .13, S.emit("bulb", SODIUM, 9, "street"))
        S.lamp((x, -.95, STREET + 5.5), SODIUM, 420, "street", .15)
    for i, (x, col) in enumerate(((-14.6, (.05, .06, .08)), (-7.6, (.10, .015, .012)), (4.6, (.09, .095, .10)), (8.9, (.012, .03, .05)), (16.4, (.07, .075, .06)), (26.5, (.06, .05, .045)), (36.2, (.04, .05, .07)))):
        car(S, x, 0, STREET, S.plain(f"car{i}", col, .25, .5), dark)
    S.model("covered_car", (-3.2, .2, STREET), 0)
    r = random.Random(2)
    for x in (2.1, 13.2):
        S.box((x, .9, STREET + .3), (1.1, .5, .6), S.plain("tub", (.12, .11, .10), .8))
        for k in range(5):
            leafy(S, (x - .4 + k * .2, .9, STREET + .55), .7, r, False)
    S.sky("sky", **DUSK)
    area = (-20, 40, STREET, STREET + 6.6)
    S.view(*area, 40 if P.draft else 90)
    L, al = S.shoot(["sky", "street"], 10 if P.draft else 32, 4)
    L["sky"], L["street"] = level(L["sky"], al > .9, .04), shoulder(level(L["street"], al > .9, .07), 6)
    out.append(P.quad("kerb", area, 19.6, L, al))
    # the ground from above
    S = Scene(7)
    asp = S.scan("asphalt", "asphalt_02", 3.2, (.55, .55, .58), .6, .55, .6, .22)
    pav = S.scan("pave", "concrete_pavement", 2.4, (.75, .72, .68), .5, .8)
    S.span(-60, 120, 9.5, 20.2, -.2, 0, asp)
    S.span(-60, 120, 20.2, 23.6, -.2, .12, pav)
    S.span(-60, 120, 3, 9.5, -.2, .12, pav)
    S.span(-60, 120, 23.6, 62, -.2, 0, asp)
    paint = S.scan("line", "white_plaster_rough_01", 2, (.6, .6, .58), .7)
    for k in range(44):
        S.box((-48 + k * 4, 14.8, .002), (1.9, .11, .006), paint)
    S.box((30, 20.12, .06), (180, .16, .14), S.plain("kerbstone", (.28, .27, .26), .8))
    for x in range(-44, 111, 11):
        S.lamp((x, 18.7, 5.5), SODIUM, 420, "street", .2)
        S.lamp((x + 5, 45, 5.5), SODIUM, 420, "street", .2)
    S.sky("sky", **DUSK)
    x0, x1, y0, y1 = -50, 110, 5, 60
    S.top(x0, x1, y0, y1, 10 if P.draft else 20)
    L, al = S.shoot(["sky", "street"], 8 if P.draft else 14, 3)
    L["sky"], L["street"] = level(L["sky"], al > .5, .035), shoulder(level(L["street"], al > .5, .06), .6)
    out.append(P.free("ground", (x0, y1, STREET), (x1 - x0, 0, 0), (0, y0 - y1, 0), L))
    P.part("street", out)


def car(S, x, y, z, paint, dark):
    """an ordinary parked car, from the side: enough at dusk behind a street lamp"""
    side = [(-2.15, .32), (2.15, .30), (2.2, .62), (2.08, .84), (1.15, .96), (.45, 1.40), (-.85, 1.42), (-1.6, 1.02), (-2.12, .95), (-2.2, .6)]
    o = S.prism([(x + a, z + b) for a, b in side], y - .85, y + .85, paint)
    bv = o.modifiers.new("b", "BEVEL")
    bv.width, bv.segments = .09, 3
    gl = S.glass()
    S.prism([(x + a, z + b) for a, b in ((-1.42, 1.0), (-.12, 1.0), (-.12, 1.34), (-.8, 1.34))], y - .87, y - .84, gl)
    S.prism([(x + a, z + b) for a, b in ((-.02, 1.0), (.98, 1.0), (.42, 1.33), (-.02, 1.34))], y - .87, y - .84, gl)
    for q in (-1.35, 1.35):
        S.tube((x + q, y - .88, z + .32), (x + q, y - .6, z + .32), .33, dark, seg=28)
        S.tube((x + q, y - .89, z + .32), (x + q, y - .87, z + .32), .19, S.plain("rim", (.35, .35, .36), .35, .9), seg=20)
    S.box((x + 2.14, y - .7, z + .68), (.1, .3, .13), S.plain("lens", (.5, .45, .4), .2))
    S.box((x - 2.15, y - .7, z + .76), (.1, .3, .15), S.plain("tail", (.35, .02, .01), .3))


# ---------- the loft ----------
FLOOR = -2.4
ROOM_EYE = (.6, 1.5, 0.)


def loft(S, desk=False):
    r = random.Random(5)
    brick = S.scan("lbrick", "whitewashed_brick", 2.3, (.80, .70, .60), .45)
    floor = S.scan("lfloor", "wood_floor_worn", 2.6, (.62, .55, .48), .5, .8, sat=.75)
    beam = S.scan("beam", "brown_planks_05", 1.6, (.45, .36, .28), .4)
    plaster = S.scan("plaster", "grey_plaster_02", 3, (.62, .60, .55), .4, bump=.3)
    dark, steel = S.plain("ldark", (.03, .03, .032), .5), S.plain("lsteel", (.05, .055, .06), .4, .7)
    top = 2.9
    S.span(-6, 7, -7.3, -7, FLOOR, top, brick)
    S.span(-6.3, -6, -7, 0, FLOOR, top, brick)
    S.span(7, 7.3, -7, 0, FLOOR, top, plaster)
    S.span(-6, 7, -7, 0, FLOOR - .2, FLOOR, floor)
    S.span(-6, 7, -7, 0, top, top + .1, plaster)
    for x in (-4.4, -1.6, 1.2, 4.0):
        S.span(x - .13, x + .13, -7, 0, top - .32, top, beam)
    S.span(-6, 7, -5.0, -4.75, top - .62, top - .32, beam)
    for x in (-3.2, 3.9):
        S.span(x - .14, x + .14, -5.0, -4.75, FLOOR, top - .6, beam)
    for k, x, h in (("steel_frame_shelves_02", 3.1, 2.9), ("steel_frame_shelves_01", 5.4, 2.6), ("wooden_bookshelf_worn", -1.9, 2.5)):
        S.fill(S.model(k, (x, -6.65, FLOOR), 0, height=h), r)
    S.model("book_encyclopedia_set_01", (-1.9, -6.6, FLOOR + 2.5), 0, height=.3)
    S.model("mid_century_lounge_chair", (-1.5, -4.0, FLOOR), 140, height=1.0)
    S.model("potted_plant_02", (-2.9, -4.4, FLOOR), 20, height=1.7)
    S.model("potted_plant_01", (4.7, -3.6, FLOOR), 0, height=1.5)
    S.model("wooden_ladder_02", (.75, -6.75, FLOOR), 0, height=3.4)
    S.model("wooden_crate_01", (2.2, -4.9, FLOOR), 15, height=.5)
    paper = S.plain("paper", (.62, .58, .50), .85)
    for k in range(9):
        a = (2.2 + r.uniform(-.15, .15), -4.9 + r.uniform(-.12, .12))
        S.tube((*a, FLOOR + .1), (a[0] + r.uniform(-.12, .12), a[1] + r.uniform(-.1, .1), FLOOR + r.uniform(.85, 1.25)), r.uniform(.025, .045), paper)
    S.box((-.4, -3.9, FLOOR + .006), (3.6, 2.4, .012), S.scan("rug", "red_brick_floor", 1.1, (.5, .28, .25), .2, bump=.1))
    for x, z, w, h in ((-.15, .75, .75, 1.0), (-4.3, .5, 1.0, .75), (-4.5, -.55, .6, .8)):          # drawings pinned to the wall
        S.box((x, -6.985, z), (w, .02, h), dark)
        S.box((x, -6.97, z), (w - .06, .02, h - .06), paper)
        for k in range(9):
            a, b = r.uniform(-w * .32, w * .1), r.uniform(-h * .36, h * .36)
            S.box((x + a + .08, -6.958, z + b), (r.uniform(.05, w * .35), .004, .008), dark)
            S.box((x + a, -6.958, z + b * .7), (.008, .004, r.uniform(.05, h * .3)), dark)
    # floor lamp and hanging lamps
    S.tube((-3.0, -5.6, FLOOR), (-3.0, -5.6, FLOOR + 1.7), .014, dark)
    S.tube((-3.0, -5.6, FLOOR), (-3.0, -5.6, FLOOR + .03), .17, dark)
    S.tube((-3.0, -5.6, FLOOR + 1.55), (-3.0, -5.6, FLOOR + 1.95), .27, S.emit("shade", WARM, 4.5, "lamp"), .19, 32, False)
    S.lamp((-3.0, -5.6, FLOOR + 2.0), WARM, 70, "lamp", .08)
    S.lamp((-3.0, -5.35, FLOOR + 1.45), WARM, 45, "lamp", .15)
    for x, z in ((2.7, .95), (4.7, 1.15)):
        S.tube((x, -5.4, z + .2), (x, -5.4, top), .008, dark)
        S.tube((x, -5.4, z), (x, -5.4, z + .24), .24, steel, .05, 32, False)
        S.ball((x, -5.4, z + .05), .055, S.emit("bulbs", WARM, 45, "lamp"))
        S.lamp((x, -5.4, z - .02), WARM, 60, "lamp", .06)
    S.sky("sky", top=(.02, .03, .06), horizon=(.02, .03, .05))
    S.lamp((.5, .3, .4), (.42, .58, 1.0), 160, "sky", shape=(7, 4.2), to=(.5, -7, -1.2))
    if desk:
        S.model("WoodenTable_02", (.55, -1.75, FLOOR), 90, height=1.0)


def p_room(P, d):
    from board_blend import Scene
    area, y = (-8, 9.2, -6.6, 8), -4.5
    S = Scene(12)
    loft(S)
    S.view(*area, 45 if P.draft else 100, ROOM_EYE, y, -1)
    L, al = S.shoot(["lamp", "sky"], 14 if P.draft else 30, 5, 4)
    on = np.ones(al.shape, bool)
    L["lamp"], L["sky"] = shoulder(level(L["lamp"], on, .16), 4), level(L["sky"], on, .05)
    q = [P.quad("room", area, y, L, look=-1, side="out"),
         P.quad("room_in_glass", area, -y, {g: f"room_{g}.npy" for g in L}, look=-1, side="in", add=True, gain=.05)]
    P.part("room", q)


def p_desk(P, d):
    """the work desk behind the glass, seen from outside; its own picture, so it slides against the room"""
    import bpy
    from board_blend import Scene, bounds
    S = Scene(13)
    S.span(-6, 7, -7.3, -7, FLOOR, 2.9, S.plain("back", (.35, .28, .22), .9))
    S.span(-6, 7, -7, 0, FLOOR - .2, FLOOR, S.plain("fl", (.2, .13, .08), .7))
    S.flush()
    room = list(bpy.data.objects)
    r = random.Random(4)
    t = S.model("metal_office_desk", (.2, -1.75, FLOOR), 180, scale=1.15)
    lo, hi = bounds([bpy.data.objects[n] for n in t["parts"]])
    z = hi[2]
    print("desk", lo, hi)
    paper, dark = S.plain("paper", (.62, .58, .50), .85), S.plain("ldark", (.03, .03, .032), .5)
    lx = hi[0] - .28
    la = S.model("desk_lamp_arm_01", (lx, -1.7, z), 200, height=.72)
    a, b = bounds([bpy.data.objects[n] for n in la["parts"]])
    print("lamp", a, b)
    S.lamp((a[0] + .16, -1.62, b[2] - .22), WARM, 26, "lamp", .04)
    S.lamp((a[0] + .1, -1.2, b[2] + .5), WARM, 14, "lamp", .3)
    S.model("classic_laptop", (.25, -1.75, z), 175, height=.26)
    S.model("stationery_supplies", (lo[0] + .35, -1.55, z), 180)
    for k in range(5):
        S.tube((lo[0] + .15 + .07 * k, -1.95, z + .035), (lo[0] + .8 + .05 * k, -1.8 + .04 * k, z + .035 + .02 * (k % 2)), .03, paper)
    S.box((.0, -1.45, z + .004), (.6, .42, .006), paper)
    S.tube((.62, -1.45, z), (.62, -1.45, z + .10), .042, S.plain("mug", (.55, .12, .05), .3), .042, 28)
    S.model("metal_stool_01", (.6, -2.5, FLOOR), 0, height=.75)
    S.lamp((-3.0, -5.6, FLOOR + 1.9), WARM, 60, "lamp", .2)
    S.lamp((2.7, -5.4, .9), WARM, 50, "lamp", .1)
    S.lamp((.5, .3, .4), (.42, .58, 1.0), 160, "sky", shape=(7, 4.2), to=(.5, -7, -1.2))
    S.flush()
    for o in room:
        o.visible_camera = False
    area = (lo[0] - .25, hi[0] + .4, FLOOR - .02, z + 1.0)
    S.view(*area, 160 if P.draft else 320, ROOM_EYE, -1.6, -1)
    L, al = S.shoot(["lamp", "sky"], 14 if P.draft else 48, 5, 4)
    L["lamp"], L["sky"] = shoulder(level(L["lamp"], al > .9, .30), 5), level(L["sky"], al > .9, .035)
    P.part("desk", [P.quad("desk", area, -1.6, L, al, look=-1, side="out")])


SILL = -1.9


def bulb_glow(a, al, at=(.605, .170)):
    """the burning bulb in the shade of the anglepoise and the light on the inside of the shade; it goes out with the group `lamp`"""
    h, w = al.shape
    X, Y = np.meshgrid(np.arange(w) - at[0] * w, np.arange(h) - at[1] * h)
    r = np.hypot(X, Y) / w
    grey = np.clip(1.6 - 2.2 * (a.max(-1) - a.min(-1)) / (a.max(-1) + 1e-4), 0, 1)              # white enamel yes, orange paint no
    g = (2.6 * np.exp(-(r / .055) ** 4) + .75 * np.exp(-(r / .20) ** 2)) * grey * al * (Y < .10 * h)
    return (g[..., None] * np.array([1., .74, .42])).astype(np.float32)


def p_front(P, d):
    """what stands on the window board, near the lens, and the board itself from above"""
    import bpy
    from board_blend import Scene, bounds
    out = []
    S = Scene(21)
    oak = S.scan("oak", "oak_wood_planks", 1.3, (.55, .40, .28), .35, .8)
    S.span(-3.6, 5.8, -.45, 0, SILL - .06, SILL, oak)
    S.flush()
    board = [o for o in bpy.data.objects]
    # paint markers in a glass-green jar
    r = random.Random(8)
    jx, jy = .60, -.2
    jar = S.plain("jar", (.09, .16, .15), .2)
    jo = [S.tube((jx, jy, SILL), (jx, jy, SILL + .115), .052, jar, .056, 40, False), S.tube((jx, jy, SILL + .002), (jx, jy, SILL + .012), .05, jar)]
    body = S.plain("mbody", (.62, .60, .56), .35)
    for k, (cn, c) in enumerate((("w", (.8, .78, .74)), ("g", (.03, .42, .12)), ("r", (.62, .03, .02)), ("y", (.85, .50, .03)), ("w2", (.8, .78, .74)), ("b", (.03, .12, .45)))):
        a, l = k / 6 * 6.28 + .4, r.uniform(.150, .165)
        foot = np.array([jx + .018 * math.cos(a), jy + .018 * math.sin(a), SILL + .012])
        dv = np.array([.24 * math.cos(a), .24 * math.sin(a), 1.])
        dv /= np.linalg.norm(dv)
        cap = S.plain("cap" + cn, c, .3)
        jo += [S.tube(foot, foot + dv * l * .62, .0095, body, seg=24), S.tube(foot + dv * l * .62, foot + dv * l, .0108, cap, .0102, 24), S.tube(foot + dv * l * .30, foot + dv * l * .36, .0098, cap, seg=24)]
    # a marker left lying, cap off
    mk = [S.tube((.22, -.24, SILL + .0098), (.345, -.20, SILL + .0098), .0095, body, seg=24), S.tube((.345, -.20, SILL + .0098), (.362, -.1945, SILL + .0098), .0055, S.plain("nib", (.75, .74, .70), .6), .003, 16),
          S.tube((.40, -.27, SILL + .0105), (.452, -.262, SILL + .0105), .0105, S.plain("capw", (.8, .78, .74), .3), seg=24)]
    pl = S.model("potted_plant_04", (.95, -.23, SILL), 30, height=.42)
    la = S.model("desk_lamp_arm_01", (-.80, -.2, SILL + .018), 195, height=.62)
    lp = [bpy.data.objects[n] for n in la["parts"]]
    a, b = bounds(lp)
    print("lamp", a, b)
    lp.append(S.tube((-.80, -.2, SILL), (-.80, -.2, SILL + .022), .085, S.plain("foot", (.03, .03, .032), .4), .078, 48))
    S.lamp((-.45, -.55, SILL + .75), WARM, 9, "lamp", .05)
    S.lamp((-.3, -1.6, .6), WARM, 26, "lamp", .4)
    S.lamp((.0, 3.0, -1.0), SODIUM, 40, "street", 1.0)
    S.sky("sky", **DUSK)
    groups = {"jar": jo, "marker": mk, "plant": [bpy.data.objects[n] for n in pl["parts"]], "anglepoise": lp}
    k, spp = (.35, 16) if P.draft else (.75, 48)
    S.flush()
    every = [o for g in groups.values() for o in g]
    for name, obs in groups.items():
        for o in board + every:
            o.visible_camera = o in obs
        lo, hi = bounds(obs)
        m = .012
        area = (lo[0] - m, hi[0] + m, max(SILL, lo[2]), hi[2] + m)
        S.view(*area, {"jar": 2200, "marker": 2600, "plant": 1500, "anglepoise": 1500}[name] * k)
        L, al = S.shoot(["lamp", "sky", "street"], spp, 5, 6)
        L["lamp"] = shoulder(level(L["lamp"], al > .9, .20), 3)
        L["sky"], L["street"] = level(L["sky"], al > .9, .035), level(L["street"], al > .9, .012)
        if name == "anglepoise":
            L["lamp"] = L["lamp"] + bulb_glow(L["lamp"], al)
        out.append(P.quad(name, area, float(lo[1] * .85 + hi[1] * .15), L, al, side="in"))
    for o in board:
        o.visible_camera = True
    for o in every:
        o.visible_camera = False
    S.top(-3.5, 5.7, -.45, 0, 400 * (.6 if P.draft else 1))
    L, al = S.shoot(["lamp", "sky", "street"], spp // 2, 4)
    on = np.ones(al.shape, bool)
    import cv2
    for g in L:                                              # under a thing it is dark, never black
        L[g] = np.maximum(L[g], .3 * cv2.GaussianBlur(L[g], (0, 0), al.shape[0] * .35))
    L["lamp"], L["sky"], L["street"] = shoulder(level(L["lamp"], on, .055), 1.2), level(L["sky"], on, .02), level(L["street"], on, .006)
    out.append(P.free("window_board", (-3.5, .053, SILL), (9.2, 0, 0), (0, -.503, 0), L))
    out.append(P.free("window_board_edge", (-3.5, -.45, SILL), (9.2, 0, 0), (0, 0, -.06), {g: np.repeat(a[-6:], 4, 0) * .7 for g, a in L.items()}, side="in"))
    P.part("front", out)


def steel(h, w, seed, light, edge=.05, across=True):
    """painted steel seen flat: paint, scratches, bright worn edges, light per group = colour, or a function of (rows 0..1 down, cols 0..1)"""
    from board_blend import noise
    n, m = noise(h, w, 90, seed), noise(h, w, 9, seed + 1, 2)
    base = .055 * (.75 + .5 * n) * (.9 + .2 * m)
    wear = np.clip((noise(h, w, 26, seed + 2) - .55) * 3, 0, 1) * np.clip((m - .45) * 4, 0, 1)
    t = np.linspace(0, 1, w if across else h, dtype=np.float32)
    e = np.exp(-t / edge) + np.exp(-(1 - t) / edge)
    e = np.broadcast_to(e[None, :] if across else e[:, None], (h, w))
    col = base[..., None] * np.array([.92, 1.0, 1.02]) + wear[..., None] * np.array([.022, .018, .015])
    hi = .45 * (e * (.7 + .5 * noise(h, w, 160, seed + 3, 2)))[..., None]
    R, C = np.meshgrid(np.linspace(0, 1, h), np.linspace(0, 1, w), indexing="ij")
    out = {}
    for g, f in light.items():
        c = f(R, C) if callable(f) else np.array(f)
        out[g] = (col * 6 + hi * .55) * c
    return out


def p_bars(P, d):
    """the steel of the window, one quad for every face one can see; walls beside and under it"""
    from board_blend import Scene
    out, k = [], .5 if P.draft else 1
    zt, zb, y0, y1 = 2.15, SILL, -.10, .05
    top = 3.2
    pz = 900 * k
    lampz = lambda R: np.exp(-((1 - R) * 5.1 - .9) ** 2 / 3.2)[..., None]                                       # noqa: E731  strongest a little above the lamp
    warmc, blue, sod = np.array(WARM), np.array([.30, .42, .80]), np.array(SODIUM)
    hv, wv = int((top - zb) * pz * .5), None
    for i, (a, b) in enumerate(((-1.18, -1.1), (1.1, 1.18), (3.4, 3.48), (-3.48, -3.4), (5.70, 5.78))):
        far = math.exp(-abs((a + b) / 2 + .8) / 2.2)
        w, dpt = int(.08 * pz * 2), int(.15 * pz * 2)
        n = f"bar{i}"
        out.append(P.quad(n + "_in", (a, b, zb, top), y0, steel(hv, w, 10 + i, {"lamp": lambda R, C, f=far: warmc * lampz(R) * (.10 + .32 * f), "sky": blue * .035, "street": sod * .004}), side="in"))
        out.append(P.quad(n + "_out", (a, b, zb, top), y1, steel(hv, w, 20 + i, {"lamp": warmc * .012, "sky": blue * .22, "street": lambda R, C: sod * (.03 + .10 * R[..., None])}), look=-1, side="out"))
        for s, x in (("_left", a), ("_right", b)):                                          # the faces that look along the glass; column 0 inside
            lit = (.30 if (s == "_left") == ((a + b) / 2 > -.8) else .05) * far
            tex = steel(hv, dpt, 30 + i, {"lamp": lambda R, C, q=lit: warmc * lampz(R) * q, "sky": lambda R, C: blue * (.03 + .20 * C[..., None] ** 2), "street": lambda R, C: sod * .05 * R[..., None] * C[..., None]})
            out.append(P.free(n + s, (x, y0, top), (0, y1 - y0, 0), (0, 0, zb - top), tex))
    L = 5.7 + 3.48
    wl = int(L * pz * .4)
    xl = lambda C: np.exp(-np.abs(C * L - 3.48 + .6) / 2.2)[..., None]                                             # noqa: E731
    out.append(P.quad("transom_in", (-3.48, 5.7, zt, zt + .08), y0 - .005, steel(int(.08 * pz * 2), wl, 50, {"lamp": lambda R, C: warmc * xl(C) * .10, "sky": blue * .03, "street": sod * .002}, .12, False), side="in"))
    out.append(P.quad("transom_out", (-3.48, 5.7, zt, zt + .08), y1 + .005, steel(int(.08 * pz * 2), wl, 51, {"lamp": warmc * .01, "sky": blue * .2, "street": sod * .03}, .12, False), look=-1, side="out"))
    out.append(P.free("transom_under", (-3.48, y0, zt), (L, 0, 0), (0, y1 - y0, 0), steel(int(.15 * pz * 2), wl, 52, {"lamp": lambda R, C: warmc * xl(C) * .30, "sky": blue * .08, "street": sod * .05}, .08, False)))
    # brick around the window, from inside (warm) and outside (dusk)
    S = Scene(31)
    br = S.scan("lbrick", "whitewashed_brick", 2.3, (.80, .70, .60), .45)
    S.span(-7, 9, 0, .3, -3, 4, br)
    S.lamp((-.9, -1.1, -.9), WARM, 60, "lamp", .1)
    S.lamp((2, -5, 1), WARM, 120, "lamp", .2)
    S.sky("sky", top=(.05, .07, .13), horizon=(.05, .07, .13))
    S.view(-7, 9, -3, 4, 130 * k)
    X, al = S.shoot(["lamp", "sky"], 14, 3)
    on = np.ones(al.shape, bool)
    X["lamp"], X["sky"] = shoulder(level(X["lamp"], on, .20), .9), level(X["sky"], on, .02)
    full = (-7, 9, -3, 4)
    for n, q, y in (("wall_left", (-7, -3.48, -3, 4), y0 - .002), ("wall_right", (5.78, 9, -3, 4), y0 - .002), ("wall_over", (-3.48, 5.78, top, 4), y0 - .002), ("wall_under", (-3.48, 5.78, -3, zb - .06), y0 - .002)):
        out.append(P.quad(n, q, y, {g: crop(a, full, q) for g, a in X.items()}, side="in"))
    S = Scene(32)
    br = S.scan("obrick", "dark_brick_wall", 1.35, (.95, .8, .72), .5)
    S.span(-7, 9, 0, .3, -6, 6, br)
    S.span(-3.6, 5.9, -.12, 0, SILL - .2, SILL, S.scan("ostone", "concrete_wall_008", 2, (.95, .86, .74), .5))
    S.span(-3.6, 5.9, -.05, 0, top, top + .3, "ostone")
    S.lamp((0, -5, -12), SODIUM, 3000, "street", .5)
    S.sky("sky", **DUSK)
    full = (-9, 7, -6, 6)                                                                    # seen from outside: x runs the other way
    S.view(-7, 9, -6, 6, 110 * k)
    X, al = S.shoot(["sky", "street"], 14, 3)
    on = np.ones(al.shape, bool)
    X["sky"], X["street"] = level(X["sky"], on, .05), level(X["street"], on, .02)
    for n, q in (("owall_left", (-7, -3.48, -6, 6)), ("owall_right", (5.78, 9, -6, 6)), ("owall_over", (-3.48, 5.78, top, 6)), ("owall_under", (-3.48, 5.78, -6, zb))):
        m = (-q[1], -q[0], q[2], q[3])
        out.append(P.quad(n, q, y1 + .002, {g: crop(a, (-9, 7, -6, 6), m) for g, a in X.items()}, look=-1, side="out"))
    P.part("bars", out)


def p_light(P, d):
    """how strongly ink on the glass is lit, per lamp group"""
    x0, x1, z0, z1 = -3.4, 3.5, SILL, 2.15
    X, Z = np.meshgrid(np.linspace(x0, x1, 128), np.linspace(z1, z0, 96))
    q = np.exp(-(((X + .45) / 2.3) ** 2 + ((Z + .75) / 1.9) ** 2))
    lamp = (.40 + .52 * q)[..., None] * np.array([1.0, .86, .70])
    sky = (.075 + .03 * (Z - z0) / (z1 - z0))[..., None] * np.array([.62, .80, 1.25])
    st = (.012 + .045 * np.clip((.4 - Z) / 2.3, 0, 1) ** 1.3)[..., None] * np.array([1., .55, .22])
    P.part("light", [], surface_light={g: P.save(f"light_{g}.npy", a) for g, a in (("lamp", lamp), ("sky", sky), ("street", st))}, surface={"rect": [x0, x1, z0, z1]})


def p_glass(P, d):
    """from outside the street stands in the glass, faintly"""
    m = json.loads((P.dir / "parts/main.json").read_text())["quads"]
    out = []
    for q in m:
        q = json.loads(json.dumps(q))
        q["name"] += "_in_glass"
        q["o"][1] *= -1
        q.update(side="out", add=True, gain=.05)
        out.append(q)
    P.part("glass", out)


LOFT = {"light": p_light, "sky": p_sky, "bars": p_bars, "main": p_main, "houses": p_houses, "street_front": p_street_front, "room": p_room, "front": p_front, "skyline": p_skyline, "desk": p_desk, "street": p_street, "glass": p_glass}
GROUPS = ["sky", "street", "city", "lamp"]
READY = {"loft-night": (GROUPS, LOFT)}


def pictures(name):
    """name of a ready place, or a film with its own reels/<id>/place.py that has GROUPS and PICTURES {name: function(place, draft)}"""
    f = ROOT / "reels" / name / "place.py"
    if name in READY:
        return READY[name]
    s = importlib.util.spec_from_file_location("place", f)
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m.GROUPS, m.PICTURES


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("name")
    ap.add_argument("--draft", action="store_true")
    ap.add_argument("--only", default="")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--one", help=argparse.SUPPRESS)
    a = ap.parse_args()
    groups, jobs = pictures(a.name)
    P = Place(a.name, groups, a.draft)
    if a.one:
        jobs[a.one](P, a.draft)
        return
    todo = a.only.split(",") if a.only else list(jobs)
    for n in todo:
        part = P.dir / "parts" / f"{n}.json"
        if part.exists() and not a.force and not a.only and (a.draft or not json.loads(part.read_text())["draft"]):
            continue
        t = time.time()
        r = subprocess.run([sys.executable, __file__, a.name, "--one", n] + (["--draft"] if a.draft else []), capture_output=True, text=True)
        keep = [q for q in (r.stdout + r.stderr).splitlines() if q.startswith("  ") or "rror" in q or "Traceback" in q or q.startswith(("desk", "lamp"))]
        print(n, "ok" if r.returncode == 0 else "FAILED", f"{time.time() - t:.0f}s", *keep[-14:], sep="\n  " if r.returncode else " | ", flush=True)
        P.finish(list(jobs))
    d = P.finish(list(jobs))
    print(P.dir / "place.json", len(d["quads"]), "quads")


if __name__ == "__main__":
    main()
