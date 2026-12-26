"""Things of the stepwell world: letter hero, ladders, the cobra, lamps, the roof pavilion."""
import math
import numpy as np
from core import rot, Scene

V = lambda *a: np.array(a, float)


def hero(s, p, k=1., yaw=0., pitch=0., roll=0., sq=0., legs=(0, 0), hands=None, look=(0, 0), eye='open', mouth='smile',
         wind=0., t=0., band=14, full=True, lift=0., sack=0.):
    """p: point under the feet. k: size. legs: swing of each foot. hands: two points in body space. eye: open, shut, wide, happy, angry."""
    p = V(*p); M = rot(yaw, pitch, roll); i = s.new()
    sx, sy = 1 + sq * .5, 1 - sq
    leg = .30 * sy
    c = p + M @ V(0, leg + .36 * sy, 0) * k + V(0, lift, 0)
    at = lambda x, y, z: c + M @ V(x * sx, y * sy, z) * k
    s.box(c, (.5 * k * sx, .36 * k * sy, .12 * k), 20, M, r=.04 * k)
    z = .13
    if full:
        s.new()
        s.box(at(0, .245, 0), (.52 * k * sx, .062 * k, .15 * k), band, M, r=.02 * k)
        a = at(-.45 * (1 if yaw <= 0 else 1), .245, -.15)
        for n in range(5):      # tail of the head band flies in the wind
            b = a + M @ V(-.12 - .05 * wind, -.05 + .06 * math.sin(t * 9 - n * 1.1) + .03 * wind, -.05 + .05 * math.sin(t * 6 - n)) * k
            s.cap(a, b, (.055 - .006 * n) * k, band); a = b
    s.new()
    ex, ey = .17 + look[0] * .05, -.02 + look[1] * .05
    for d in (-1, 1):
        x = d * .17 + look[0] * .05; y = -.02 + look[1] * .06
        if eye == 'shut':
            s.cap(at(x - .07, y, z), at(x + .07, y, z), .022 * k, 3)
        elif eye == 'happy':
            for u0, v0, u1, v1 in ((-.095, -.05, -.05, .035), (-.05, .035, .05, .035), (.05, .035, .095, -.05)): s.cap(at(x + u0, y + v0, z), at(x + u1, y + v1, z), .027 * k, 3)
        else:
            w = 1.45 if eye == 'wide' else 1.
            if eye == 'wide':
                s.ell(at(x, y, z - .02), (.15 * k, .185 * k, .045 * k), 3, M); s.new(); s.ell(at(x, y, z + .005), (.115 * k, .15 * k, .035 * k), 22, M); s.new()
                s.ell(at(x + look[0] * .04, y + look[1] * .04, z + .035), (.05 * k, .07 * k, .03 * k), 3, M)
            else:
                s.ell(at(x, y, z), (.062 * k, .10 * k, .03 * k), 3, M)
                if full: s.ell(at(x + .02, y + .045, z + .028), (.024 * k, .03 * k, .012 * k), 22, M)
            if eye == 'angry':
                s.cap(at(x - .09 * d + .0, y + .11 - .05, z + .01), at(x + .09 * d, y + .18 - .02, z + .01), .026 * k, 3)
    if full:
        if mouth == 'smile':
            s.cap(at(-.06, -.17, z), at(0, -.2, z), .018 * k, 3); s.cap(at(0, -.2, z), at(.06, -.17, z), .018 * k, 3)
        elif mouth == 'open':
            s.ell(at(0, -.205, z - .005), (.12 * k, .085 * k, .02 * k), 3, M); s.new(); s.ell(at(0, -.245, z + .008), (.07 * k, .035 * k, .02 * k), 4, M)
        elif mouth == 'scream':
            s.ell(at(0, -.21, z - .005), (.16 * k, .11 * k, .02 * k), 3, M); s.new(); s.ell(at(0, -.27, z + .008), (.09 * k, .04 * k, .02 * k), 4, M)
        elif mouth == 'flat':
            s.cap(at(-.07, -.19, z), at(.07, -.17, z), .018 * k, 3)
    s.new()
    for n, d in enumerate((-1, 1)):
        g = legs[n]
        hip = at(d * .2, -.34, 0); foot = p + M @ V(d * .2 * sx, .07 + max(0, abs(g) * .22 if g > 0 else 0), g * .42) * k + V(0, lift, 0)
        s.cap(hip, foot, .055 * k, 18)
        s.ell(foot + M @ V(0, 0, .05) * k, (.10 * k, .075 * k, .15 * k), 14, M)
    if full or hands is not None:
        hands = hands or ((-.68, -.12, .08), (.68, -.12, .08))
        for d, h in zip((-1, 1), hands):
            a, b = at(d * .49, .0, 0), at(*h)
            m = (a + b) / 2 + M @ V(d * .06, -.06, .02) * k
            s.cap(a, m, .05 * k, 18); s.cap(m, b, .05 * k, 18); s.ell(b, (.095 * k,) * 3, 28 if False else 5)
    return i


def ladder(s, a, b, w=.42, step=.5, mat=13, r=.07, side=(1, 0, 0), upto=1., drop=None, curve=None):
    """Straight ladder from a to b. upto draws only its lower part. curve(u) shifts the line."""
    a, b, side = V(*a), V(*b), V(*side)
    L = np.linalg.norm(b - a); n = max(2, int(L / step)); i = s.new()
    f = (lambda u: a + (b - a) * u) if curve is None else (lambda u: a + (b - a) * u + curve(u))
    N = 1 if curve is None else n
    for d in (-1, 1):
        for j in range(N):
            u0, u1 = j / N * upto, (j + 1) / N * upto
            s.cap(f(u0) + side * w * d, f(u1) + side * w * d, r, mat)
    for j in range(n):
        u = (j + .5) / n
        if u > upto: break
        s.cap(f(u) - side * w, f(u) + side * w, r * .82, mat)
    return i


def snake(s, pts, r, taper=.35, ref=None, u0=0., us=1., tip=.04, tail=True):
    """Body through pts, head end last. ref: direction of the back."""
    P = np.array(pts, float); n = len(P); s.new(); u = u0
    for j in range(n - 1):
        l = np.linalg.norm(P[j + 1] - P[j])
        rr = [(tip + (r - tip) * min(1., (q / (n * taper))) ** .7) if tail else r for q in (j, j + 1)]
        d = (P[j + 1] - P[j]) / (l + 1e-9)
        f = V(0, 1, 0) if ref is None else (V(*ref) if not callable(ref) else ref(j / n))
        f = f - d * (f @ d); f /= np.linalg.norm(f) + 1e-9
        s.cap(P[j], P[j + 1], rr[0], 10, rb=rr[1], u=(u, u + l * us), ref=f); u += l * us


def cobra(s, c, k=1., yaw=0., pitch=0., roll=0., jaw=0., hood=1., tongue=0., slit=0., glow=0., t=0.):
    """Head at c looking along its own +z. jaw in radians, hood 0..1."""
    M = rot(yaw, pitch, roll); c = V(*c); at = lambda x, y, z: c + M @ V(x, y, z) * k
    if hood > .05:
        s.new()
        s.ell(at(0, -.95, -.62), ((.45 + .95 * hood) * k, 1.45 * k, .22 * k), 23, M @ rot(0, -.12, 0))
    s.new()
    s.ell(at(0, .02, 0), (.66 * k, .44 * k, .78 * k), 9, M, k=.25 * k)
    s.ell(at(0, -.02, .72), (.46 * k, .27 * k, .60 * k), 9, M, k=.25 * k)
    for d in (-1, 1):
        s.ell(at(d * .40, .30, .30), (.24 * k, .17 * k, .36 * k), 9, M @ rot(0, .2, -d * .45), k=.12 * k)
    s.new()                                                       # upper gum
    s.ell(at(0, -.16, .56), (.43 * k, .15 * k, .66 * k), 4, M)
    J = M @ rot(0, jaw, 0); h = at(0, -.18, -.12); jt = lambda x, y, z: h + J @ V(x, y, z) * k
    s.new(); s.ell(jt(0, -.10, .66), (.43 * k, .15 * k, .74 * k), 9, J, e21=1)
    if jaw > .08:
        s.new(); s.ell(jt(0, -.02, .64), (.36 * k, .12 * k, .66 * k), 4, J)
        s.new(); s.ell(at(0, -.25, .05), (.45 * k, (.15 + .35 * jaw) * k, .35 * k), 4, M)
        s.new()
        for d in (-1, 1):
            s.cap(at(d * .27, -.20, 1.02), at(d * .25, -.20 - .55 * min(1, jaw * 1.6), .98), .085 * k, 5, rb=.012 * k)
            s.cap(jt(d * .24, .0, 1.16), jt(d * .23, .26, 1.18), .05 * k, 5, rb=.01 * k)
    if tongue > 0:
        s.new(); a = jt(0, .06, .7); b = jt(0, .1 + .12 * math.sin(t * 20), .7 + .9 * tongue)
        s.cap(a, b, .055 * k, 12)
        for d in (-1, 1): s.cap(b, b + J @ V(d * .16, .12 * math.sin(t * 20 + .5), .28) * k * tongue, .045 * k, 12, rb=.015 * k)
    s.new()
    for d in (-1, 1):
        E = M @ rot(d * .42, -.42, -d * .30)
        s.ell(at(d * .37, .33, .66), (.21 * k, .20 * k, .13 * k), 21, E, e21=glow, e22=slit)
        s.new()
        s.cap(at(d * .15, .38, .80), at(d * .56, .56, .56), .10 * k, 10, rb=.06 * k, u=(.95, 1.0), ref=M @ V(0, 1, .1))   # heavy brow
        s.cap(at(d * .13, .10, 1.27), at(d * .16, .11, 1.24), .035 * k, 3)
        s.new()


def diya(s, p, k=1., lit=1., t=0., lamp=True, power=.5, reach=2.6):
    p = V(*p); s.new()
    s.ell(p + V(0, .07, 0) * k, (.2 * k, .09 * k, .2 * k), 14)
    if lit > 0:
        f = 1 + .12 * math.sin(t * 17 + p[0] * 5) + .08 * math.sin(t * 29 + p[1])
        w = .03 * math.sin(t * 13 + p[0]); s.new()
        s.cap(p + V(0, .20, 0) * k, p + V(w, .20 + .13 * f * lit, 0) * k, .075 * k * lit, 24, rb=.05 * k * lit, k=.02)
        s.cap(p + V(w, .20 + .13 * f * lit, 0) * k, p + V(2.4 * w, .20 + .30 * f * lit, 0) * k, .05 * k * lit, 24, rb=.006 * k, k=.02)
        if lamp: s.lamp(p + V(0, .4, .15) * k, power * lit * f, reach, 0)


def pavilion(s, p, k=1., mat=1):
    """Open roof pavilion with a ribbed dome: the inbox at the top of the world."""
    p = V(*p); at = lambda x, y, z: p + V(x, y, z) * k
    s.new(); s.box(at(0, .15, 0), (1.9 * k, .15 * k, 1.9 * k), 1); s.box(at(0, .38, 0), (1.65 * k, .1 * k, 1.65 * k), 1)
    for x in (-1, 1):
        for z in (-1, 1):
            s.new(); s.cyl(at(x * 1.3, 1.5, z * 1.3), .15 * k, 1.1 * k, 1); s.box(at(x * 1.3, .55, z * 1.3), (.24 * k, .1 * k, .24 * k), 1)
            s.box(at(x * 1.3, 2.5, z * 1.3), (.28 * k, .12 * k, .28 * k), 1)
    s.new(); s.box(at(0, 2.78, 0), (2.05 * k, .1 * k, 2.05 * k), 19); s.box(at(0, 2.95, 0), (1.6 * k, .1 * k, 1.6 * k), 1)
    s.new(); s.ell(at(0, 3.0, 0), (1.45 * k, 1.35 * k, 1.45 * k), 26, half=1)
    s.new(); s.cap(at(0, 4.3, 0), at(0, 4.9, 0), .07 * k, 15); s.ell(at(0, 4.55, 0), (.16 * k, .13 * k, .16 * k), 15)


def flag(s, p, h=1.4, mat=14, t=0., w=.8, side=1):
    p = V(*p); s.new(); s.cap(p, p + V(0, h, 0), .045, 13); s.new(); a = p + V(0, h - .2, 0)
    for n in range(6):
        b = a + V(side * w / 6, .05 * math.sin(t * 8 - n), .09 * math.sin(t * 8 - n * .9))
        s.box((a + b) / 2, (w / 11, .2 - .018 * n, .02), mat); a = b


def postbox(s, p, k=1., up=0., yaw=0., open_=0.):
    """Our own letter box: a small shrine shaped box with a brass bell and a lever flag."""
    p = V(*p); M = rot(yaw); at = lambda x, y, z: p + M @ V(x, y, z) * k
    s.new(); s.box(at(0, .45, 0), (.12 * k, .45 * k, .12 * k), 13, M)
    s.new(); s.box(at(0, 1.35, 0), (.62 * k, .48 * k, .42 * k), 16, M, r=.05 * k)
    s.new(); s.cap(at(0, 1.83, -.36), at(0, 1.83, .36), .40 * k, 16)
    s.new(); s.box(at(0, 1.45, .43), (.44 * k, .10 * k, .02 * k), 3, M); s.box(at(0, 1.60, .46), (.48 * k, .035 * k, .05 * k), 15, M)
    s.new(); a = at(.68, 1.3, 0); g = up * math.pi / 2
    b = a + M @ V(0, math.sin(g) * .8, math.cos(g) * .8) * k
    s.cap(a, b, .045 * k, 15); s.new(); s.box((a * .15 + b * .85) + M @ V(0, .0, 0), (.03 * k, .16 * k, .16 * k), 17 if up > .5 else 14, M)
