"""Built-in places. `city`: wet avenue (road `avenue`, along +y, x = 0, y 0 to 480) that ends in the spam yard, streets all
around that also read as a map, home with a garage in the first side street. `hills`: country road `hill` through a valley to
the inbox hall. Use them as they are, or call their pieces from your own place.py."""
import math

import numpy as np

import drive_gl as gl

BX, BY = 92.0, 80.0         # one city block, streets included


def fbm(x, y, seed=0, oct=4, f=1.0):
    r = np.random.default_rng(seed)
    out, a = 0.0, 1.0
    for _ in range(oct):
        p = r.uniform(0, 6.28, 6)
        out = out + a * (np.sin(x * f * 1.0 + p[0] + 1.3 * np.sin(y * f * .7 + p[1])) + np.sin(y * f * 1.1 + p[2] + 1.1 * np.sin(x * f * .8 + p[3]))) * .5
        a *= .48
        f *= 2.07
    return out


def net(W, name, segs, z=0.06, width=4.0):
    """many streets as one route: segs = (point, point, distance at the first point). The light runs through all of them at once"""
    i = W.routes.setdefault(name, len(W.routes))
    for a, b, s in segs:
        a, b = np.array([*a, z], float), np.array([*b, z], float)
        L = np.linalg.norm(b - a)
        d = (b - a) / L
        r = np.array([d[1], -d[0], 0]) * width
        n = max(int(L / 8), 1)
        t = np.linspace(0, 1, n + 1)[:, None]
        l_, r_ = a + (b - a) * t - r, a + (b - a) * t + r
        q = np.stack([l_[:-1], r_[:-1], r_[1:], l_[1:]], 1)
        s0, s1 = s + L * t[:-1, 0], s + L * t[1:, 0]
        uv = np.stack([np.c_[s0 * 0 - width, s0], np.c_[s0 * 0 + width, s0], np.c_[s1 * 0 + width, s1], np.c_[s1 * 0 - width, s1]], 1)
        W.quads(q, "route", uv, aux=float(i))


def spam_yard(W, y, size=6.2, word="SPAM", lift=4.2):
    """the end of the wrong road: fence, rust, floodlights and the word, red"""
    W.mat("redletters", kind=3, tint=(.4, .02, .01), emit=(4.2, .05, .02), rough=.5)
    W.mat("redglow", kind=3, tint=(.2, .01, .01), emit=(6, .2, .1))
    with W.group("spam_lit"):
        w = W.word(word, (0, y + 9, lift), size, "letters", depth=.7, mat="redletters", font="overpass-800", spacing=.05)
    for x in np.linspace(-w / 2, w / 2, 7):
        W.tube((x, y + 9.9, 0), (x, y + 9.9, lift + .4 + size), .10, "rust", 6)
        W.tube((x, y + 9.9, lift + size * .8), (x, y + 14, 0), .07, "rust", 5)
    for z in (lift - .3, lift + .2 + size):
        W.tube((-w / 2 - .6, y + 9.8, z), (w / 2 + .6, y + 9.8, z), .09, "rust", 6)
    for sx in (-1, 1):
        for k in range(6):
            W.box((sx * (13 + (k % 2) * .3), y - 8 + k * 6.2, 0), (2.4, 6, 2.6), "corrugated", tint=(.55, .5, .5))
            if k % 2 == 0:
                W.box((sx * 13.2, y - 8 + k * 6.2, 2.6), (2.4, 6, 2.6), "rust", tint=(.7, .6, .55))
        W.tube((sx * 10.5, y + 2, 0), (sx * 10.5, y + 2, 9), .12, "iron", 8)
        W.box((sx * 10.2, y + 1.8, 8.7), (1.1, .4, .6), "redglow")
        W.light((sx * 9.6, y + 1, 8.4), (1, .06, .03), 160, 40, "spam")
    W.quad((-40, y + 24, 0), (40, y + 24, 0), (40, y + 24, 7), (-40, y + 24, 7), "corrugated", tint=(.5, .45, .45))
    for x in np.linspace(-w / 2, w / 2, 4):
        W.light((x, y + 7.0, lift + 1.5), (1, .055, .025), 150, 34, "spam")


def city(W, seed=4):
    rng = np.random.default_rng(seed)
    nx, ny = 5, 12
    Y1 = 6 * BY - 6                      # the avenue runs into the yard here
    # the ground of the whole city is street; blocks lie on it
    xs, ys = np.arange(-nx - 1, nx + 1) * BX, np.arange(-2, ny + 1) * BY
    g = BY / 16
    X, Y = np.meshgrid(np.arange(xs[0], -xs[0] + 1, BX / 8), np.arange(ys[0], ys[-1] + BY + 1, g))
    m, n = X.shape
    i = (np.arange(m - 1)[:, None] * n + np.arange(n - 1)[None]).ravel()
    W.put(np.c_[X.ravel(), Y.ravel(), X.ravel() * 0], np.tile([0, 0, 1.0], (X.size, 1)), np.c_[X.ravel(), Y.ravel()], "asphalt", np.r_[np.c_[i, i + 1, i + n + 1], np.c_[i, i + n + 1, i + n]])
    R = W.road("avenue", [(0, -100), (0, Y1 + 20)], 14.0, 4, pavement=0, centre="double", smooth=False, z=.004)
    for k in range(-1, 7):
        W.roads[f"street{k}"] = r = type(R)([(-500, k * BY), (500, k * BY)], smooth=False)
        r.width = 10.0
        for x in (-10.6, 7.2) if 0 <= k < 6 else ():
            for u in np.arange(0, 8.6, 1.1):
                pass
        if 0 <= k < 6:
            W.crossing("avenue", 100 + k * BY - 9.5, 13)
            W.crossing("avenue", 100 + k * BY + 6.3, 13)
            for x0, x1 in ((-70, -12), (12, 70)):
                for u in np.arange(x0, x1, 9):
                    W.strip(f"street{k}", 500 + u, 500 + u + 3.6, -.08, .08, "paintline", .014, step=3.6)
    styles = ["brick", "brickdark", "plaster", "stone"]
    for bx in range(-nx - 1, nx + 1):
        for by in range(-2, ny):
            x0, x1 = bx * BX + (11 if bx == 0 else 6.5) - (0), (bx + 1) * BX - (11 if bx == -1 else 6.5)
            x0p, x1p = bx * BX + (7 if bx == 0 else 5), (bx + 1) * BX - (7 if bx == -1 else 5)
            y0p, y1p = by * BY + 5, (by + 1) * BY - 5
            near = bx in (-1, 0) and -1 <= by < 6
            yard = by == 6 and bx in (-1, 0)
            if yard:
                continue
            # pavement slab, in pieces so that it bends
            px = np.linspace(x0p, x1p, 7)
            py = np.linspace(y0p, y1p, 9)
            A, B = np.meshgrid(px[:-1], py[:-1])
            C, D = np.meshgrid(px[1:], py[1:])
            q = np.stack([np.dstack([A, B]), np.dstack([C, B]), np.dstack([C, D]), np.dstack([A, D])], 2).reshape(-1, 4, 2)
            W.quads(np.dstack([q, np.full(q.shape[:2], .15)]), "pavement", q)
            c = [(x0p, y0p), (x1p, y0p), (x1p, y1p), (x0p, y1p)]
            for a, b in zip(c, c[1:] + c[:1]):
                for u in np.linspace(0, 1, 8)[:-1]:
                    e, f = np.array(a) + (np.array(b) - a) * u, np.array(a) + (np.array(b) - a) * (u + 1 / 7)
                    W.quad((*e, 0), (*f, 0), (*f, .15), (*e, .15), "kerb")
            if (bx, by) in ((1, 4), (-3, 7), (2, 9), (-2, 2)):      # parks
                W.quads(np.dstack([q, np.full(q.shape[:2], .2)]), "land", q)
                for _ in range(26):
                    W.place("fir", (rng.uniform(x0p + 5, x1p - 5), rng.uniform(y0p + 5, y1p - 5), .15), rng.uniform(0, 360), rng.uniform(.5, .9)) if False else cheap_fir(W, (rng.uniform(x0p + 5, x1p - 5), rng.uniform(y0p + 5, y1p - 5), .15), rng.uniform(5, 9), rng)
                continue
            if near:
                side = 1 if bx == 0 else -1
                y = by * BY + 9
                k = 0
                while y < (by + 1) * BY - 14:
                    w = min(rng.choice([13, 16, 19, 24]), (by + 1) * BY - 9 - y)
                    if (by + 1) * BY - 9 - y - w < 12:
                        w = (by + 1) * BY - 9 - y
                    d = rng.uniform(15, 19)
                    fl = int(rng.integers(4, 9))
                    first, last = k == 0, y + w > (by + 1) * BY - 12
                    s = ("w" if side > 0 else "e") + ("s" if first else "") + ("n" if last else "")
                    W.building(side * (11 + d / 2), y + w / 2, d, w - .25, fl, styles[rng.integers(4)], int(rng.integers(1e6)), s, z=.15)
                    y += w
                    k += 1
                for _ in range(5):
                    w, d = rng.uniform(16, 30, 2)
                    W.building(side * rng.uniform(44, 72), by * BY + rng.uniform(20, 60), w, d, int(rng.integers(5, 15)), "stone", int(rng.integers(1e6)), "", False, far=True, z=.15)
                continue
            m2 = 3 if rng.uniform() < .75 else 2
            for a in range(m2):
                for b in range(m2):
                    if rng.uniform() < .12:
                        continue
                    w, d = (x1p - x0p - 8) / m2 * rng.uniform(.62, .95), (y1p - y0p - 8) / m2 * rng.uniform(.62, .95)
                    dist = abs(bx + .5)
                    fl = int(np.clip(rng.gamma(3, 3.0), 3, 30 if dist > 1.5 else 14))
                    W.building(x0p + 4 + (a + .5) * (x1p - x0p - 8) / m2, y0p + 4 + (b + .5) * (y1p - y0p - 8) / m2, w, d, fl, "stone", int(rng.integers(1e6)), "", False, far=True, z=.15)
    # street furniture along the avenue
    for k, y in enumerate(np.arange(-70, 470, 13.0)):
        s = 1 if k % 2 else -1
        W.lamp(s * 8.0, y, 180 if s > 0 else 0, z=.15)
    for k in range(1, 6):
        for s in (-1, 1):
            for u in (22, 46):
                W.lamp(s * u, k * BY + 6.0 * (1 if u == 22 else -1), -90 if u == 22 else 90, z=.15, power=70, radius=24)
    try:
        for y in np.arange(12, 460, 1.0):
            pass
        for side in (-1, 1):
            y = 16.0
            while y < 455:
                if (y % BY) > 14 and (y % BY) < BY - 12 and rng.uniform() < .45:
                    W.place("car_low", (side * 6.0, y, 0), 0 if side > 0 else 180, tint=(1, 1, 1), remap={"paint": f"park{rng.integers(5)}", "paint2": "black", "tail": "parktail", "brake": "parktail", "head": "parkhead", "amber": "parkhead", "emblem": "parktail"})
                y += rng.uniform(5.2, 7.5)
        for y in np.arange(20, 460, 21):
            s = rng.choice([-1, 1])
            W.place(rng.choice(["bin", "hydrant"]), (s * 8.3, y + rng.uniform(-3, 3), .15), rng.uniform(0, 360))
        with W.group("signals"):
            for k in range(1, 6):
                W.place("signal", (8.0, k * BY - 6.5, .15), 180)
    except FileNotFoundError as e:
        print("prop missing", e)
    for k in range(1, 6):
        y = k * BY + 34
        with W.group("bulbs"):
            W.cable((-11, y, 9.5), (11, y + 2, 9.2), 1.4, .015, 11)
    spam_yard(W, Y1 - 10)
    with W.group("maplabels"):          # names on the map, only for the curl
        W.mat("mapred", kind=3, tint=(0, 0, 0), emit=(3.6, .06, .03), lift=12)
        W.mat("mapgold", kind=3, tint=(0, 0, 0), emit=(3.6, 2.3, .8), lift=12)
        W.word("INBOX", (0, ny * BY + 90, 9.0), 150, "road", width=700, mat="mapgold", stretch=1.3, name="mapinbox")
    with W.group("mapspam"):
        W.word("SPAM", (0, Y1 + 24, 9.0), 40, "road", width=128, mat="mapred", stretch=1.25, name="mapspam")
    W.anchors["maplabels"], W.anchors["mapspam"] = (0, ny * BY + 90, 9.0), (0, Y1 + 40, 9.0)
    W.anchors["spam"] = (0, Y1, 0)
    # routes: the wrong one, the search, the new one
    W.route("wrong", "avenue", 0, 100 + Y1 - 6, 0.0)
    y0 = 3 * BY
    segs = []
    for by in range(3, ny):                       # flood through the grid from the crossing in front of us
        for bx in range(-nx, nx):
            d = abs(bx) * BX + (by - 3) * BY
            if bx != 0 or by >= 7:
                segs.append(((bx * BX, by * BY), (bx * BX, (by + 1) * BY), d))
            if bx >= 0:
                segs.append(((bx * BX, by * BY), ((bx + 1) * BX, by * BY), d))
            if bx <= 0:
                segs.append(((bx * BX, by * BY), ((bx - 1) * BX, by * BY), d))
    net(W, "search", segs)
    p = [(1.8, y0 - 62), (1.8, y0 + BY - 8), (9, y0 + BY + .5), (BX - 9, y0 + BY + .5), (BX, y0 + BY + 9), (BX, y0 + 6 * BY - 9), (BX - 9, y0 + 6 * BY), (9, y0 + 6 * BY), (0, y0 + 6 * BY + 9), (0, ny * BY + 60)]
    q = [np.array(p[0])]
    for a, b, c in zip(p[:-2], p[1:-1], p[2:]):
        q.append(np.array(b))
    q.append(np.array(p[-1]))
    end = type(R)(fillet(q), smooth=False).length - 12          # stops in front of the name
    W.route("new", fillet(q), 0, end, 0.0, z=.08)
    W.roads["newroad"] = type(R)(fillet(q), smooth=False)
    W.roads["newroad"].width = 10


def fillet(p, step=1.5):
    """polyline with its short corner pieces rounded"""
    p = [np.asarray(x, float) for x in p]
    out = [p[0]]
    for a, b, c in zip(p[:-2], p[1:-1], p[2:]):
        la, lc = np.linalg.norm(b - a), np.linalg.norm(c - b)
        r = min(5.0, la / 2, lc / 2)
        s, e = b + (a - b) / la * r, b + (c - b) / lc * r
        for t in np.linspace(0, 1, 8):
            out.append((1 - t) ** 2 * s + 2 * t * (1 - t) * b + t * t * e)
    out.append(p[-1])
    o = [out[0]]
    for x in out[1:]:
        if np.linalg.norm(x - o[-1]) > .05:
            o.append(x)
    return np.array(o)


def cheap_fir(W, p, h, rng, tint=1.0):
    """conifer for the distance: a trunk and whorls of needle cards"""
    n = 6
    P, up = [], []
    for k in range(n):
        z = h * (.12 + .80 * k / n)
        r = h * .24 * (1 - k / n) ** .85 + .15
        m = 5
        a0 = rng.uniform(0, 6.28)
        for j in range(m):
            a = a0 + j * 6.283 / m
            d, s = np.array([math.cos(a), math.sin(a), 0]), np.array([-math.sin(a), math.cos(a), 0])
            base = np.array([0, 0, z + h * .10])
            tip = d * r + [0, 0, z - h * .05]
            w = r * .62
            P.append([base - s * w, base + s * w, tip + s * w, tip - s * w])
            up.append(gl.norm(d + [0, 0, .55]))
    P = np.array(P) + p
    k = len(P)
    b = np.arange(k)[:, None] * 4
    t = np.full((k * 4, 3), rng.uniform(.75, 1.15) * tint)
    W.put(P.reshape(-1, 3), np.repeat(up, 4, 0), np.tile([(0.02, .02), (.98, .02), (.98, .98), (.02, .98)], (k, 1)), "needles", np.concatenate([b + [0, 1, 2], b + [0, 2, 3]]), tint=t, ao=np.repeat(np.linspace(.55, 1, n), 20), aux=.6, seed=rng.uniform())
    W.tube(np.array(p) - [0, 0, .5], np.array(p) + [0, 0, h * .3], h * .016, "bark", 5)


def hall(W, p, face=0.0, word="INBOX", size=3.4, w=22.0, d=26.0, h=7.5, color=(1.0, .60, .26)):
    """a big warm hall at the end of the right road: open doors, light on the ground, its name on the roof"""
    from drive_world import basis
    p = np.asarray(p, float)
    r, o = basis(face)
    up = np.array([0, 0, 1.0])
    W.mat("hallglow", kind=3, tint=(.8, .8, .8), emit=tuple(np.array(color) * 9))
    W.mat("goldletters", kind=3, tint=(.8, .7, .5), emit=(3.0, 1.35, .26), rough=.4)
    W.mat("halltimber", tex="wood_planks_dirt", scale=.9, tint=(.62, .44, .31), rough=.75)
    W.mat("rack", tex="wood_planks_dirt", scale=1.2, tint=(1.1, .85, .6), rough=.7)

    def q(a, b, c, e, mat, **kw):
        f = [p + r * x + o * y + up * z for x, y, z in (a, b, c, e)]
        W.quad(*f, mat, **kw)
    D, dw_, dh = w / 2, w * .36, h * .72
    q((-D, 0, 0), (-dw_, 0, 0), (-dw_, 0, h), (-D, 0, h), "halltimber")
    q((dw_, 0, 0), (D, 0, 0), (D, 0, h), (dw_, 0, h), "halltimber")
    q((-dw_, 0, dh), (dw_, 0, dh), (dw_, 0, h), (-dw_, 0, h), "halltimber")
    q((-D, -d, 0), (-D, 0, 0), (-D, 0, h), (-D, -d, h), "halltimber")
    q((D, 0, 0), (D, -d, 0), (D, -d, h), (D, 0, h), "halltimber")
    q((D, .8, h), (D, -d, h + 1.5), (-D, -d, h + 1.5), (-D, .8, h), "roof")
    # inside
    q((-D + .3, -d, 0), (D - .3, -d, 0), (D - .3, -d, h), (-D + .3, -d, h), "halltimber", tint=(1.2, 1.1, 1))
    q((-D + .3, 0, 0), (-D + .3, -d, 0), (-D + .3, -d, h), (-D + .3, 0, h), "halltimber")
    q((D - .3, -d, 0), (D - .3, 0, 0), (D - .3, 0, h), (D - .3, -d, h), "halltimber")
    q((-D, -d, h - .1), (D, -d, h - .1), (D, -.3, h - .1), (-D, -.3, h - .1), "halltimber")
    q((-dw_ - .4, 16, .035), (dw_ + .4, 16, .035), (dw_ + .4, -d, .10), (-dw_ - .4, -d, .10), "concrete", tint=(.75, .72, .68))
    q((-D, .2, .06), (D, .2, .06), (D, -d, .06), (-D, -d, .06), "concrete")
    # pigeonholes along the back and both sides, half full of mail
    rng = np.random.default_rng(12)

    def shelf(o0, along, n, inward):
        for k in range(n + 1):
            W.box(o0 + along * k * 1.5 + inward * .45, (.06, .9, 4.6) if abs(along @ r) > .5 else (.9, .06, 4.6), "rack", face)
        for j in range(6):
            c = o0 + along * n * .75 + inward * .45 + up * (.15 + j * .88)
            W.box(c, (n * 1.5, .9, .06) if abs(along @ r) > .5 else (.9, n * 1.5, .06), "rack", face)
            for k in range(n):
                if j < 5 and rng.uniform() < .8:
                    e = o0 + along * (k + .5) * 1.5 + inward * .5 + up * (.21 + j * .88)
                    for m_ in range(int(rng.integers(1, 4))):
                        t = [(.86, .82, .74), (.52, .34, .19), (.80, .74, .62), (.20, .34, .62), (.75, .30, .14)][int(rng.integers(5))]
                        W.box(e + along * rng.uniform(-.42, .42), (rng.uniform(.25, .5), rng.uniform(.3, .6), rng.uniform(.2, .62)), "card", rng.uniform(-12, 12), tint=np.array(t) / (.42, .27, .15))
    shelf(p - r * D * .86 - o * (d - .9), r, int(D * 1.72 / 1.5), o)
    for sgn in (-1, 1):
        shelf(p + r * sgn * (D - 1.3) - o * (d - 2.5), o, int((d - 5) / 1.5), -r * sgn)
    for x in (-D * .45, 0, D * .45):
        for y in (-4, -11, -18):
            c = p + r * x + o * y + up * (h - 2.2)
            W.tube(c, c + up * 2.1, .02, "wire", 4)
            W.box(c - up * .1, (.5, .5, .12), "hallglow", face)
    for y in np.linspace(-3, -d + 3, 5):
        q((-D * .7, y, h - .35), (-D * .7, y + .35, h - .35), (D * .7, y + .35, h - .35), (D * .7, y, h - .35), "hallglow")
        for x in (-D * .4, D * .4):
            W.light(p + r * x + o * y + up * (h - 1.6), color, 120, 24, "hall")
    for x in (-dw_ - .25, dw_ + .25):
        W.box(p + r * x + o * .15, (.5, .5, dh + .3), "steel", face)
        W.box(p + r * x + o * .42 + up * 1.2, (.12, .08, dh - 1.6), "hallglow", face)
    W.box(p + o * .15 + up * dh, (dw_ * 2 + 1, .5, .4), "steel", face)
    W.light(p + o * 5 + up * 4.5, color, 210, 34, "hall")
    W.word(word, p + o * .2 + up * (h + .75), size, "letters", face, depth=.5, mat="goldletters", spacing=.06)
    W.box(p - o * .35 + up * (h + .1), (D * 1.62, .16, size + 1.3), "steel", face)
    for x in np.linspace(-D * .7, D * .7, 6):
        W.tube(p + r * x + o * -.7 + up * h, p + r * x + o * -.7 + up * (h + size + 1), .06, "steel", 5)


def hills(W, seed=2, pads=(), signs=()):
    """pads: flat clearings (x, y, radius) for own buildings"""
    from scipy.spatial import cKDTree
    rng = np.random.default_rng(seed)
    P = np.array([(0, -120), (0, 0), (4, 90), (30, 170), (34, 250), (0, 330), (-26, 420), (-8, 520), (0, 600), (0, 700)], float)
    from drive_world import Road, ease
    c = Road(P)
    tr = cKDTree(c.p[:, :2])

    def low(x, y):
        return 3.2 * np.sin(y * .011 + .6) + 1.6 * np.sin(y * .023) + .9 * np.sin(x * .02 + y * .004)

    def height(x, y):
        x, y = np.asarray(x, float), np.asarray(y, float)
        x, y = np.broadcast_arrays(x, y)
        d, i = tr.query(np.c_[x.ravel(), y.ravel()])
        d, zr = d.reshape(x.shape), low(c.p[i, 0], c.p[i, 1]).reshape(x.shape)
        k = ease((d - 7) / 60)
        k2 = ease((d - 90) / 420)
        zl = zr + k * (5.5 * fbm(x, y, 3, 4, .016) + 3) + k2 * (62 + 52 * fbm(x, y, 5, 4, .0045) + 10 * fbm(x, y, 9, 3, .02))
        flat = ease((np.abs(y - 640) - 36) / 30)       # the yard in front of the hall
        hz = low(0.0, 600.0)
        z = np.where(d < 60, hz + (zl - hz) * np.maximum(flat, ease((d - 26) / 30)), zl)
        for px, py, pr in pads:
            i0 = tr.query((px, py))[1]
            k = ease((np.hypot(x - px, y - py) - pr) / 12)
            z = low(c.p[i0, 0], c.p[i0, 1]) * (1 - k) + z * k
        return z
    W.height = height
    R = W.road("hill", P, 7.4, 2, "asphalt_dry", pavement=0, centre="dash", line="paintline", s1=None)
    W.ground(-140, 160, -120, 720, 5.0, flat=["hill"])
    W.ground(-1100, 1100, -200, 2300, 26.0, hole=lambda x, y: (x > -134) & (x < 154) & (y > -114) & (y < 714), z=-.6)
    # forest: thick on the slopes, clearings by the road
    n = 9500
    x, y = rng.uniform(-520, 520, n), rng.uniform(-60, 1300, n)
    d, _ = tr.query(np.c_[x, y])
    for a, b, r in pads:
        d = np.where(np.hypot(x - a, y - b) < r + 4, 0, d)
    dens = fbm(x, y, 21, 3, .012)
    n_ = 0
    keep = (d > 18) & (dens > -.35 + 1.6 * np.exp(-d / 40)) & ((np.abs(x) > 40) | (y < 590) | (y > 700))
    for a, b, q in zip(x[keep], y[keep], height(x[keep], y[keep])):
        cheap_fir(W, (a, b, q - .3), rng.uniform(7, 15), rng)
    for k in range(60):
        s = rng.uniform(100, 700)
        lane = rng.choice([-1, 1]) * rng.uniform(9, 26)
        p, _ = R.at(s, lane)
        p[2] = height(p[0], p[1]) - .1
        if abs(p[1] - 640) > 45 and all(math.hypot(p[0] - a, p[1] - b) > r + 3 for a, b, r in pads):
            W.place("fir", p, rng.uniform(0, 360), rng.uniform(.55, 1.15))
    W.grass("hill", 90, 640, .1, 11.0, 13.0, (.16, .46), avoid=pads)
    W.grass("hill", 90, 640, .5, 9.0, 1.3, (.45, .95), avoid=pads)
    for s in np.arange(100, 700, 25.0):
        for q in (-1, 1):
            p, dd = R.at(s, q * 4.6)
            W.place("post", (p[0], p[1], height(p[0], p[1]) - .05), math.degrees(-math.atan2(dd[0], dd[1])))
    last = None
    for s in np.arange(90, 700, 42.0):          # poles with wires: rhythm beside the road
        p, _ = R.at(s, -9.5)
        z = float(height(p[0], p[1]))
        b = np.array([p[0], p[1], z])
        W.tube(b - [0, 0, .5], b + [0, 0, 8.2], .11, "bark", 7)
        W.box(b + [0, 0, 7.4], (1.9, .12, .12), "bark")
        for o in (-.85, .85):
            if last is not None:
                W.cable(last + [o, 0, 7.6], b + [o, 0, 7.6], .7, .014)
        last = b
    hz = float(height(0.0, 640.0))
    W.anchors["hall"] = (0, 640, hz)
    hall(W, (0, 640, hz))
    W.route("way", "hill", 0, R.length, 0.0)


PLACES = {"city": city, "hills": hills}
