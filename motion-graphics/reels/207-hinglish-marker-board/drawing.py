"""Every drawing of the film: the old post office, the town, vans, words, roads. Centimetres on the paper."""
import sys, pathlib, math
import numpy as np
HERE = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(HERE.parents[1] / 'tools'))
from popup_ink import *
FONT.update(big=HERE / 'fonts/LondrinaSolid-Black.ttf', pen=HERE / 'fonts/CaveatBrush-Regular.ttf')


def window(s, x, y, w, h, lit=1., col='#33434a', arch=False, sill=True, bars=True):
    p = s.arch(x, y, w, h) if arch else s.rect(x, y, w, h)
    s.fill(p, col, pen=.2, sil=False); s.light(p, lit); q = np.asarray(p, float)
    s.line(p, .055, closed=True, sil=False)
    if bars: s.line([(x + w / 2, y), (x + w / 2, y + h)], .04, sil=False); s.line([(x, y + h * .52), (x + w, y + h * .52)], .04, sil=False)
    s.line([(x + w * .16, y + h * .3), (x + w * .34, y + h * .62)], .035, WHITE, sil=False, alpha=.8)
    if sill: s.line([(x - .1, y - .04), (x + w + .1, y - .04)], .1, sil=False)


def post_office(shut=False):
    s = Sheet(15, 16.4, 92, seed=11); f = s.fill
    # wings and middle
    f(s.rect(-7.2, .5, 14.4, 6.9), RED); f(s.rect(-3.1, .5, 6.2, 9.4), '#c71f18', ang=84)
    f(s.rect(-7.5, 0, 15, .62), CREAM, ang=3); f(s.rect(-7.5, 7.1, 15, .6), CREAM, ang=3); f(s.rect(-3.5, 9.7, 7, .6), CREAM, ang=3)
    s.hatch(s.rect(5.9, .7, 1.3, 6.2), 52, .17, .035); s.hatch(s.rect(2.3, 7.8, .8, 1.9), 52, .15, .035); s.hatch(s.rect(-7.2, 6.55, 14.4, .5), 60, .2, .03)
    # bricks here and there
    for i in range(46):
        x, y = s.rng.uniform(-7, 6.6), s.rng.uniform(.9, 6.4)
        if abs(x) > 3.2: s.line([(x, y), (x + .34, y)], .032, DRED, sil=False)
    s.box(-7.2, .6, 14.4, 6.5, None, .1); s.box(-3.1, .6, 6.2, 9.1, None, .1); s.box(-7.5, 0, 15, .6, None, .1); s.box(-7.5, 7.1, 15, .6, None, .1); s.box(-3.5, 9.7, 7, .6, None, .1)
    for x in np.arange(-7.2, 7.3, .6): s.line([(x, 7.2), (x, 7.56)], .035, sil=False)
    # tower, clock, dome
    f(s.rect(-1.7, 10.3, 3.4, 2.5), '#c71f18'); s.box(-1.7, 10.3, 3.4, 2.5, None, .09); f(s.oval(0, 11.6, 1.0), WHITE); s.line(s.oval(0, 11.6, 1.0), .09, closed=True); s.e = np.maximum(s.e, s.mask(s.oval(0, 11.6, .86)) * .7)
    for a in range(0, 360, 30): c, d = math.cos(math.radians(a)), math.sin(math.radians(a)); s.line([(.72 * c, 11.6 + .72 * d), (.86 * c, 11.6 + .86 * d)], .04, sil=False)
    s.line([(0, 11.6), (.02, 12.2)], .07, sil=False); s.line([(0, 11.6), (.42, 11.36)], .07, sil=False)
    f(s.rect(-1.95, 12.75, 3.9, .32), CREAM, ang=3); s.box(-1.95, 12.75, 3.9, .32, None, .07)
    dome = np.vstack([s.oval(0, 13.05, 1.6, 1.7, 180, 0, 24)]); f(dome, TEAL); s.line(dome, .1); s.hatch(np.vstack([s.oval(0, 13.05, 1.6, 1.7, 55, 0, 12), [(.6, 13.05)]]), 60, .15, .035)
    s.line([(0, 14.7), (0, 16.2)], .08); f([(0.03, 16.15), (1.5, 15.8), (.03, 15.4)], YEL, pen=.2); s.line([(0, 16.15), (1.5, 15.8), (0, 15.4)], .06)
    # windows
    for x in (-6.7, -5.0, 3.75, 5.45): window(s, x, 1.6, 1.15, 3.1, arch=True); 
    for x in (-6.55, -4.85, 3.9, 5.6): s.line([(x, 5.5), (x + .9, 5.5)], .05, CREAM, sil=False)
    # sign
    f(s.rect(-2.85, 7.72, 5.7, 1.72), WHITE, ang=2, pen=.5); s.box(-2.85, 7.72, 5.7, 1.72, None, .08); s.words('POST OFFICE', 'big', 1.16, 0, 8.0, INK, fit=5.25, jig=1.)
    # gate
    g = s.arch(-2.0, .62, 4.0, 5.3); f(g, '#241a14', pen=.4); s.light(s.arch(-1.85, .62, 3.7, 5.1), .55); s.line(g, .12); s.line(s.arch(-2.28, .62, 4.56, 5.75), .07)
    for x in (-2.75, 2.75): f(s.oval(x, 6.35, .2), YEL, pen=.15); s.line(s.oval(x, 6.35, .2), .05, closed=True); s.e = np.maximum(s.e, s.mask(s.oval(x, 6.35, .2)))
    if shut:
        f(s.arch(-1.95, .62, 3.9, 5.2), GREY, ang=0, pen=.3)
        for y in np.arange(.9, 5.6, .32): h = 1.95 if y < 3.9 else math.sqrt(max(.01, 1.95 ** 2 - (y - 3.87) ** 2)); s.line([(-h, y), (h, y)], .045, sil=False)
    s.line([(-7.1, 6.3), (-7.1, 1.0)], .05, WHITE, sil=False, alpha=.7); s.line([(-2.98, 9.4), (-2.98, 7.9)], .05, WHITE, sil=False, alpha=.7)
    return s


def spam_paint():
    """what the filter writes across the post office: thick, wet, dripping, with a light edge so that it reads on red"""
    s = Sheet(15, 16.4, 92, seed=12); s.wob = 1.5; C = '#0d0b0a'; y, h = 1.45, 5.3; top, mid = y + h, y + h / 2
    P = [(np.vstack([s.oval(-5.75, y + h * .74, 1.05, h * .235, 25, 262, 16), s.oval(-5.75, y + h * .26, 1.05, h * .25, 88, -155, 16)]), 1.2), ([(-3.2, y - .1), (-3.2, top)], .6), (np.vstack([[(-3.2, top)], s.oval(-2.3, y + h * .72, 1.0, h * .27, 80, -80, 14), [(-3.2, mid - .3)]]), .7),
         ([(-.55, y - .1), (.75, top + .1), (2.05, y - .1)], 1.), ([(-.1, y + 1.7), (1.6, y + 1.7)], .4), ([(3.3, y - .1), (3.4, top), (5.05, mid - .3), (6.7, top + .1), (6.85, y - .1)], 1.4)]
    P = [(s.hand(p, wob=.05), dt) for p, dt in P]
    for w, c in ((1.42, CREAM), (1.02, C)):
        s.now = 0.; s.track = []
        for p, dt in P: s.line(p, w, c, dt=dt, taper=.1, raw=True)
        for x, L in ((-5.9, .9), (-3.2, 1.2), (-.55, .8), (2.05, 1.1), (3.3, 1.2), (6.85, .9)): s.line([(x, y + .4), (x + .03, y - L)], w - .82, c, dt=.3, taper=0, wob=.01)
    return s


def rangoli(r=4.2, ppc=70):
    """a floor drawing in front of the houses"""
    s = Sheet(2 * r + 1, 2 * r + 1, ppc, seed=31); c = r + .5; a = lambda n, o=0: np.linspace(0, 2 * np.pi, n, endpoint=False) + o
    for R, n, L, col, o in ((r * .62, 12, r * .40, PINK, 0), (r * .60, 12, r * .30, YEL, np.pi / 12), (r * .34, 8, r * .30, TEAL, 0), (r * .2, 8, r * .18, WHITE, np.pi / 8)):
        for q in a(n, o): u = np.array([math.cos(q), math.sin(q)]); v = np.array([-u[1], u[0]]); t = np.linspace(0, 1, 12)[:, None]; w = np.sin(np.pi * t) * L * .30; m = np.array([0, c]) + u * (R - L * .1) + u * L * t; p = np.vstack([m + v * w, (m - v * w)[::-1]]); s.fill(p, col, ang=math.degrees(q), pen=.2); s.line(p, .06, closed=True)
    s.fill(s.oval(0, c, r * .14), RED, pen=.2)
    for R in (r * .14, r * .62, r * 1.0): s.line(s.oval(0, c, R, n=70), .08, WHITE if R > r * .5 else INK, closed=True)
    for q in a(24): s.fill(s.oval(r * 1.07 * math.cos(q), c + r * 1.07 * math.sin(q), .13), RED if int(q * 24 / 6.283 + .5) % 2 else WHITE, pen=.1)
    return s


def tank(s, x, y): s.fill(s.rect(x, y + .25, .95, .8), '#22252b', pen=.3); s.fill(s.oval(x + .475, y + 1.05, .475, .16), '#22252b'); s.line([(x, y + .25), (x, y + 1.05), (x + .475, y + 1.2), (x + .95, y + 1.05), (x + .95, y + .25), (x, y + .25)], .05); s.line([(x + .2, y + .4), (x + .2, y + .95)], .04, WHITE, sil=False, alpha=.7); s.line([(x + .1, y), (x + .1, y + .25)], .06); s.line([(x + .85, y), (x + .85, y + .25)], .06)


def house(w, floors, wall, trim, seed, shop=None, shopcol=RED, roof='tank', ppc=70):
    fh = 2.45; H = floors * fh + (.35 if shop is None else .6); s = Sheet(w, H + 2.0, ppc, seed=seed); h = w / 2; r = s.rng
    s.fill(s.rect(-h, 0, w, H), wall, ang=80 + r.uniform(-4, 4)); s.hatch(s.rect(h - w * .14, .1, w * .14, H - .3), 52, .16, .03); s.box(-h, 0, w, H, None, .09)
    s.fill(s.rect(-h - .15, H - .02, w + .3, .42), trim, ang=2); s.box(-h - .15, H, w + .3, .4, None, .08)
    y0 = 0
    if shop is not None:
        y0 = 2.85; s.fill(s.rect(-h + .3, .05, w - .6, 1.75), '#2d221b'); s.light(s.rect(-h + .35, .1, w - .7, 1.6), .9); s.box(-h + .3, .05, w - .6, 1.75, None, .07)
        for x in np.arange(-h + .7, h - .6, .55): s.fill(s.oval(x, 1.25, .15, .2), r.choice([YEL, ORG, WHITE, GREEN]), pen=.15, sil=False); 
        s.fill(s.rect(-h + .5, .1, w * .4, .75), ORG, pen=.2, sil=False); s.line([(-h + .5, .85), (-h + .5 + w * .4, .85)], .06, sil=False)
        n = int(w / .5); u = np.linspace(-h - .1, h + .1, n + 1)     # striped awning
        for i in range(n): p = [(u[i] * .94, 2.15), (u[i + 1] * .94, 2.15), (u[i + 1], 1.62), ((u[i] + u[i + 1]) / 2, 1.48), (u[i], 1.62)]; s.fill(p, shopcol if i % 2 else WHITE, pen=.3); s.line(p, .05, closed=True)
        s.fill(s.rect(-h + .1, 2.15, w - .2, .72), WHITE, ang=2); s.box(-h + .1, 2.15, w - .2, .72, None, .06); s.words(shop, 'big', .46, 0, 2.27, shopcol, fit=w - .7, jig=1.)
    for k in range(1 if shop is not None else 0, floors):
        y = k * fh + (.75 if shop is not None else .55); n = max(1, int((w - .3) / 1.45)); g = (w - .3) / n
        for i in range(n):
            x = -h + .15 + g * (i + .5)
            if shop is None and k == 0 and i == n // 2: s.fill(s.rect(x - .45, .02, .9, 1.75), trim, pen=.25); s.box(x - .45, .02, .9, 1.75, None, .06); s.fill(s.oval(x + .25, .85, .06), YEL); continue
            window(s, x - .38, y, .76, 1.15, lit=float(r.choice([1., .9, .75, .12], p=[.45, .2, .15, .2])), sill=True)
        if r.random() < .55 and k > 0:      # balcony
            x0, x1 = -h + .1, -h + .15 + g * max(1, n - 1); s.fill(s.rect(x0, y - .35, x1 - x0, .16), trim, ang=2); s.line([(x0, y - .2), (x1, y - .2)], .07); s.line([(x0, y + .42), (x1, y + .42)], .06)
            for x in np.arange(x0 + .05, x1, .22): s.line([(x, y - .2), (x, y + .42)], .032, sil=False)
            if r.random() < .6: 
                for j in range(3): s.fill(s.rect(x0 + .25 + j * .55, y - .02, .4, .42), r.choice([PINK, SKY, YEL, WHITE, TEAL]), pen=.15, sil=False)
    if roof == 'tank': tank(s, r.uniform(-h + .2, h - 1.3), H + .4)
    if roof == 'dish': x = r.uniform(-h + .6, h - .6); s.line([(x, H + .4), (x, H + 1.)], .06); s.fill(s.oval(x + .1, H + 1.15, .42, .36), WHITE, pen=.2); s.line(s.oval(x + .1, H + 1.15, .42, .36), .05, closed=True); s.line([(x + .1, H + 1.15), (x + .6, H + 1.5)], .04)
    if roof == 'wash':
        s.line([(-h + .3, H + .4), (-h + .3, H + 1.6)], .06); s.line([(h - .3, H + .4), (h - .3, H + 1.6)], .06); s.line([(-h + .3, H + 1.5), (0, H + 1.36), (h - .3, H + 1.5)], .035)
        for i, x in enumerate(np.arange(-h + .55, h - .7, .62)): c = [PINK, WHITE, TEAL, YEL, BLUE][(i + seed) % 5]; p = s.rect(x, H + .75, .46, .68); s.fill(p, c, pen=.18); s.line(p, .04, closed=True)
    s.line([(-h + .12, H - .3), (-h + .12, H * .55)], .045, WHITE, sil=False, alpha=.6); return s


def tree(seed, h=5.2, col=LEAF):
    s = Sheet(4.6, h, 70, seed=seed); r = s.rng; s.fill([(-.22, 0), (.22, 0), (.13, h * .5), (-.12, h * .5)], '#6b4427', pen=.15); s.line([(-.22, 0), (-.12, h * .5)], .07); s.line([(.22, 0), (.13, h * .5)], .07)
    blobs = [(r.uniform(-1.1, 1.1), h * .62 + r.uniform(-.7, .9), r.uniform(.75, 1.1)) for _ in range(6)] + [(0, h * .66, 1.35)]
    for x, y, R in blobs: a = np.linspace(0, 2 * np.pi, 30); rr = R * (1 + .09 * np.sin(a * 7 + x)); s.fill(np.stack([x + rr * np.cos(a), y + rr * np.sin(a) * .9], 1), col, ang=r.uniform(30, 60), pen=.28)
    for x, y, R in blobs[:5]:
        for _ in range(2): a0 = r.uniform(-30, 200); s.line(s.oval(x, y, R * .85, R * .78, a0, a0 + r.uniform(60, 120), 14), .06)
    for _ in range(22): x, y, R = blobs[r.integers(len(blobs))]; a = r.uniform(0, 6.28); q = r.uniform(0, .7) * R; X, Y = x + q * math.cos(a), y + q * math.sin(a); s.line(s.oval(X, Y, .14, .1, 20, 200, 6), .05, r.choice([INK, '#a9c95a', '#a9c95a']), sil=False)
    return s


def palm(seed, h=7.4):
    s = Sheet(5.4, h, 70, seed=seed); r = s.rng; y = np.linspace(0, h * .78, 12); x = .5 * np.sin(y / h * 1.8) - .2; L = np.stack([x - .15 + .05 * y / h, y], 1); R = np.stack([x + .17 - .06 * y / h, y], 1); s.fill(np.vstack([L, R[::-1]]), '#8a5c34', pen=.15); s.line(L, .06); s.line(R, .06)
    for i in range(1, 11): s.line([L[i], R[i]], .035, sil=False)
    c = np.array([x[-1], y[-1]])
    for a in (8, 40, 78, 112, 145, 176, -18, 200):
        d = np.array([math.cos(math.radians(a)), math.sin(math.radians(a))]); u = np.linspace(0, 1, 10)[:, None]; l = 2.1; sp = c + d * u * l + np.array([0, -1.]) * (u ** 2) * 1.05; n = np.array([-d[1], d[0]]); wd = .34 * np.sin(np.pi * np.clip(u * .92 + .08, 0, 1)); s.fill(np.vstack([sp + n * wd, (sp - n * wd)[::-1]]), '#3f8a45', ang=a, pen=.16); s.line(sp, .05)
        for t in range(2, 10): s.line([sp[t], sp[t] + n * wd[t] - d * .12], .03, sil=False); s.line([sp[t], sp[t] - n * wd[t] - d * .12], .03, sil=False)
    s.fill(s.oval(*c, .2), '#6b4427', pen=.1); return s


def wheel(s, x, y, r): s.fill(s.oval(x, y, r), '#1b1a1c', pen=.15); s.fill(s.oval(x, y, r * .48), '#cfc8b8', pen=.12); s.line(s.oval(x, y, r * .48), .035, closed=True); s.line(s.oval(x, y, r), .05, closed=True)


def envelope(s, x, y, w, h, col=WHITE, lw=.07, seal=None):
    s.fill(s.rect(x - w / 2, y - h / 2, w, h), col, pen=.25, sil=True); s.box(x - w / 2, y - h / 2, w, h, None, lw); s.line([(x - w / 2, y + h / 2), (x, y - h * .06), (x + w / 2, y + h / 2)], lw); 
    if seal: s.fill(s.oval(x, y - h * .02, h * .14), seal, pen=.1)


def van(col=WHITE, dark='#cfc7b4', seed=1, mark=RED, text=None, ppc=130, face=1):
    """side view, drives to the right (face 1) or left (-1)"""
    s = Sheet(4.6, 2.95, ppc, seed=seed); fx = lambda p: [(x * face, y) for x, y in p]
    body = fx([(-2.2, .42), (-2.2, 2.65), (-2.0, 2.8), (.75, 2.8), (1.35, 2.62), (1.9, 1.65), (2.22, 1.42), (2.25, .42)]); s.fill(body, col, ang=3, pen=.4); s.fill(fx([(-2.2, .42), (-2.2, .78), (2.25, .78), (2.25, .42)]), dark, ang=2, pen=.3)
    if not text: s.hatch(fx([(-2.2, .8), (-2.2, 1.15), (.5, 1.0), (.5, .8)]), 50, .14, .028); s.line(body, .085, closed=True)
    g = fx([(.95, 1.55), (.95, 2.42), (1.22, 2.42), (1.68, 1.55)]); s.fill(g, '#2d4a55', pen=.2, sil=False); s.light(g, .35); s.line(g, .05, closed=True); s.line(fx([(1.05, 1.7), (1.2, 2.2)]), .04, WHITE, sil=False)
    s.line(fx([(.75, .5), (.75, 2.75)]), .045, sil=False); s.fill([(2.12 * face + .09 * math.cos(a), 1.12 + .13 * math.sin(a)) for a in np.linspace(0, 6.28, 14)], YEL, pen=.1); s.light(s.oval(2.12 * face, 1.12, .1, .14), 1.)
    if text:
        for i, q in enumerate(text.split()): s.words(q, 'big', .78, -.74 * face, 1.86 - .98 * i, mark if i else INK, fit=2.6, jig=1.)
    else: envelope(s, -.72 * face, 1.72, 1.75, 1.12, CREAM if col == WHITE else WHITE, .06, mark)
    for x in (-1.3, 1.35): s.fill(s.oval(x * face, .48, .52), '#3a332c', pen=.2, sil=False); wheel(s, x * face, .42, .42)
    return s


def van_front(col=WHITE, dark='#cfc7b4', seed=1, mark=RED, ppc=130, text=None):
    s = Sheet(2.7, 3.1, ppc, seed=seed); b = [(-1.2, .35), (-1.25, 1.55), (-1.02, 2.75), (-.85, 2.92), (.85, 2.92), (1.02, 2.75), (1.25, 1.55), (1.2, .35)]; s.fill(s.rect(-1.08, 0, .42, .5), '#1b1a1c', pen=.2); s.fill(s.rect(.66, 0, .42, .5), '#1b1a1c', pen=.2); s.fill(b, col, ang=84, pen=.4)
    s.hatch([(.85, .4), (1.2, .4), (1.25, 1.55), (1.05, 2.4), (.85, 2.4)], 50, .13, .028); s.line(b, .085, closed=True); g = [(-.98, 1.62), (-.82, 2.5), (.82, 2.5), (.98, 1.62)]; s.fill(g, '#2d4a55', pen=.25, sil=False); s.light(g, .3); s.line(g, .06, closed=True); s.line([(-.7, 1.8), (-.5, 2.3)], .05, WHITE, sil=False); s.line([(-.5, 1.8), (-.36, 2.15)], .04, WHITE, sil=False)
    for x in (-.86, .86): s.fill(s.oval(x, .98, .2), YEL, pen=.1); s.line(s.oval(x, .98, .2), .05, closed=True); s.light(s.oval(x, .98, .2), 1.)
    s.fill(s.rect(-1.25, .32, 2.5, .3), dark, ang=1, pen=.2); s.box(-1.25, .32, 2.5, .3, None, .06); envelope(s, 0, 1.1, .92, .58, CREAM if col == WHITE else WHITE, .05, mark); s.words(text or 'MAIL', 'big', .24, 0, 2.58, mark, jig=0); return s


def auto(seed=5, face=1):
    s = Sheet(3.2, 2.6, 110, seed=seed); fx = lambda p: [(x * face, y) for x, y in p]
    s.fill(fx([(-1.4, .45), (-1.45, 1.3), (1.0, 1.3), (1.45, .95), (1.5, .45)]), GREEN, ang=3); top = fx([(-1.45, 1.3), (-1.4, 2.2), (-1.1, 2.45), (.5, 2.45), (.8, 2.25), (1.05, 1.3)]); s.fill(top, YEL, ang=5); s.fill(fx([(-.75, 1.0), (-.7, 2.1), (.25, 2.1), (.3, 1.0)]), '#2d221b', sil=False); w = fx([(.5, 1.35), (.45, 2.1), (.68, 2.1), (.9, 1.35)]); s.fill(w, '#2d4a55', sil=False)
    s.line(fx([(-1.4, .45), (-1.45, 1.3), (-1.4, 2.2), (-1.1, 2.45), (.5, 2.45), (.8, 2.25), (1.05, 1.3), (1.45, .95), (1.5, .45), (-1.4, .45)]), .075); s.line(w, .045, closed=True); s.line(fx([(-1.45, 1.3), (1.05, 1.3)]), .05, sil=False)
    wheel(s, -.85 * face, .36, .36); wheel(s, 1.12 * face, .33, .33); return s


def small_office(col, trim, mark, seed):
    s = Sheet(7.2, 9.6, 105, seed=seed); f = s.fill; f(s.rect(-3, .3, 6, 4.9), col); f(s.rect(-3.25, 0, 6.5, .38), CREAM, ang=3); f(s.rect(-3.25, 5.05, 6.5, .42), CREAM, ang=3); s.hatch(s.rect(2.2, .45, .8, 4.5), 52, .15, .032)
    s.box(-3, .35, 6, 4.75, None, .09); s.box(-3.25, 0, 6.5, .36, None, .08); s.box(-3.25, 5.05, 6.5, .42, None, .08)
    f(s.rect(-2.75, 3.75, 5.5, 1.05), WHITE, ang=2); s.box(-2.75, 3.75, 5.5, 1.05, None, .06); s.words('POST OFFICE', 'big', .68, 0, 3.93, INK, fit=5.0, jig=1.)
    g = s.arch(-.95, .38, 1.9, 2.75); f(g, '#241a14'); s.light(g, .8); s.line(g, .09)
    for x in (-2.5, 1.45): window(s, x, 1.15, 1.05, 1.7, arch=True)
    for x in (-2.0, 2.0): s.line([(x, 5.45), (x, 6.35)], .12)       # board on the roof: its own domain
    f(s.rect(-3.2, 6.1, 6.4, 2.35), trim, ang=2, pen=.5); s.box(-3.2, 6.1, 6.4, 2.35, None, .1); s.words('DOMAIN', 'big', 1.55, 0, 6.48, WHITE, fit=5.7, jig=1., light=.4)
    s.line([(0, 8.45), (0, 9.5)], .06)
    a = np.linspace(0, 2 * np.pi, 40)
    if mark == 0: f(s.oval(0, 9.2, .36), YEL, pen=.15); s.line(s.oval(0, 9.2, .36), .06, closed=True)
    if mark == 1: b = np.radians(np.arange(90, 450, 36)); rr = np.where(np.arange(10) % 2 == 0, .5, .22); p = np.stack([rr * np.cos(b), 9.1 + rr * np.sin(b)], 1); f(p, RED, pen=.15); s.line(p, .06, closed=True)
    if mark == 2: p = np.stack([.028 * 16 * np.sin(a) ** 3, 9.12 + .028 * (13 * np.cos(a) - 5 * np.cos(2 * a) - 2 * np.cos(3 * a) - np.cos(4 * a))], 1); f(p, PINK, pen=.15); s.line(p, .06, closed=True)
    s.line([(-2.88, 4.9), (-2.88, .7)], .05, WHITE, sil=False, alpha=.7); return s


def lamp():
    s = Sheet(1.6, 5.4, 90, seed=6); s.line([(-.4, 0), (-.4, 4.7), (-.1, 5.05), (.35, 5.05)], .13); s.fill([(.0, 4.95), (.7, 4.95), (.55, 4.65), (.15, 4.65)], YEL, pen=.2); s.light([(.0, 4.95), (.7, 4.95), (.55, 4.65), (.15, 4.65)], 1.); s.line([(.0, 4.97), (.7, 4.97), (.55, 4.65), (.15, 4.65), (0, 4.97)], .05); s.fill(s.rect(-.62, 0, .44, .3), INK); return s


def water_tower():
    s = Sheet(5, 10.5, 70, seed=8)
    for x in (-1.5, 0, 1.5): s.line([(x * 1.15, 0), (x * .85, 6.6)], .16)
    for y in (2.2, 4.4): s.line([(-1.6, y), (1.6, y)], .09); s.line([(-1.6, y - 2.1), (1.5, y)], .05); s.line([(1.6, y - 2.1), (-1.5, y)], .05)
    b = np.vstack([[(-2.1, 7.1), (-1.5, 6.5), (1.5, 6.5), (2.1, 7.1), (2.1, 8.9)], s.oval(0, 8.9, 2.1, 1.2, 0, 180, 20)]); s.fill(b, SKY); s.hatch(s.rect(1.2, 6.9, .9, 2.2), 52, .16, .035); s.line(b, .1, closed=True); s.line([(-2.1, 7.6), (2.1, 7.6)], .06, sil=False); s.words('PAANI', 'big', .75, -.1, 8.0, BLUE, jig=1.); return s


def word(text, h, col, ppc=60, edge=.16, fit=None, seed=3, back=None, light=0., font='big', edgecol=INK, legs=0., post='#6b4427', track=0., tall=1.):
    """standing letters cut out of the paper, on two posts if legs > 0"""
    f = ImageFont.truetype(str(FONT[font]), 400); bb = f.getbbox('H'); w = f.getlength(text) / (bb[3] - bb[1]) * h / tall; w = min(w, fit) if fit else w
    s = Sheet(w + .5, legs + h * 1.22 + .3, ppc, seed=seed)
    for x in ((-w * .33, w * .33) if len(text) > 1 else (0,)) if legs else (): s.fill(s.rect(x - .24, 0, .48, legs + .8), post, pen=.2); s.box(x - .24, 0, .48, legs + .8, None, .07)
    s.words(text, font, h, 0, legs + .28, col, sil=True, streaks=True, edge=edge, edgecol=edgecol, fit=fit, track=track, tall=tall, jig=1.2, light=light)
    return s


def banner(lines, w, h, col, inks, ppc=70, seed=9, posts=True, sizes=None, light=.5, legs=2.0):
    """a painted hoarding on two posts"""
    leg = legs if posts else 0; s = Sheet(w, h + leg, ppc, seed=seed)
    if posts:
        for x in (-w * .36, w * .36): s.fill(s.rect(x - .22, 0, .44, leg + .3), '#6b4427', pen=.2); s.box(x - .22, 0, .44, leg + .3, None, .07)
    s.fill(s.rect(-w / 2, leg, w, h), col, ang=2, pen=.75, depth=.7); s.box(-w / 2, leg, w, h, None, .14); s.line([(-w / 2 + .3, leg + .3), (w / 2 - .3, leg + .3), (w / 2 - .3, leg + h - .3), (-w / 2 + .3, leg + h - .3), (-w / 2 + .3, leg + .3)], .07, inks[0], sil=False)
    sizes = sizes or [h * .62 / len(lines)] * len(lines); gap = (h - sum(sizes)) / (len(lines) + 1); y = leg + h
    for t, c, z in zip(lines, inks, sizes): y -= gap + z; s.words(t, 'big', z, 0, y, c, fit=w - 1.3, jig=1., light=light)
    return s


def roll(name, s, out, decal=False):
    out[name] = (s.out(decal), s.size)


# ------------ flat ink on the paper
def dot(col, seed):
    s = Sheet(.62, .7, 90, seed=seed, pad=.12); s.fill(s.oval(0, .38, .27, .2) if seed % 2 else s.rect(-.25, .12, .5, .5), col, pen=.2); return s


def roads(kind, seed=1):
    """plan of the town, 92 x 72 cm, centre (0, 12)"""
    W, H = 92, 72; s = Sheet(W, H, 34, seed=seed, pad=0); s.wob = 2.2; oy = 24     # y on the sheet = world y + oy
    X = [(-14.5, 3.6), (-2.0, 3.8), (8.6, 4.4), (24, 3.6), (36, 3.4)] if kind == 0 else [(-14.5, 3.4), (.4, 4.4), (20.5, 3.4), (33, 3.2)]
    V = [(0, 5.4, -24, 13.0), (-23, 3.2, -24, 48), (23, 3.2, -24, 48)] if kind == 0 else [(-22, 3., -24, 48), (22, 3., -24, 48)]
    m = np.zeros((s.H, s.W), F)
    for y, w in X: m = np.maximum(m, s.mask([(-46, y - w / 2 + oy), (46, y - w / 2 + oy), (46, y + w / 2 + oy), (-46, y + w / 2 + oy)], .06))
    for x, w, a, b in V: m = np.maximum(m, s.mask([(x - w / 2, a + oy), (x + w / 2, a + oy), (x + w / 2, b + oy), (x - w / 2, b + oy)], .06))
    s.paint(m, '#4a4744' if kind == 0 else '#3f5f63', ang=2, pen=.95, dt=1.)
    e = cv2.morphologyEx((m > .5).astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((5, 5), np.uint8)); s._put(cv2.GaussianBlur(e.astype(F), (0, 0), .8), INK)
    for y, w in X:
        for x in np.arange(-45, 45, 2.6): s.line([(x, y + oy), (x + 1.3, y + oy)], .17, WHITE if kind == 0 else YEL)
    for x, w, a, b in V:
        for y in np.arange(a + 1, b - 1, 2.6): s.line([(x, y + oy), (x, y + 1.3 + oy)], .17, WHITE if kind == 0 else YEL)
    if kind == 0:
        for x in np.arange(-2.2, 2.4, .8): s.fill(s.rect(x - .2, 11.0 + oy, .42, 1.5), WHITE, pen=.3)
    if kind == 0:             # scribbled lawns between the roads
        for x, y, a, b in ((-12, -8, 7.5, 2.8), (12, -8.4, 7.5, 2.6), (-12, 3.3, 7.8, 1.9), (12, 3.3, 7.8, 1.9), (-7, -19.5, 4, 2), (9, -20, 6, 2.2), (-13, 16.5, 7, 3.2), (14, 16.5, 6.5, 3.2)):
            q = np.linspace(0, 6.283, 40); s.fill(np.stack([x + a * np.sign(np.cos(q)) * np.abs(np.cos(q)) ** .6, y + oy + b * np.sign(np.sin(q)) * np.abs(np.sin(q)) ** .6], 1), '#8fae5a', ang=24, pen=.5, cover=.955)
    for _ in range(150):      # grass strokes and pebbles
        x, y = s.rng.uniform(-45, 45), s.rng.uniform(1, H - 1); q = s.px([(x, y)])[0].astype(int)
        if m[max(0, q[1] - 24):q[1] + 24, max(0, q[0] - 24):q[0] + 24].any(): continue
        for d in (-.18, 0, .18): s.line([(x + d, y), (x + d * 1.9, y + .55)], .07, LEAF if s.rng.random() < .7 else INK)
    return s


def ring(rx, ry, w=.7, col=RED, turns=1.12, seed=2, ppc=60, start=118):
    s = Sheet(rx * 2 + 2, ry * 2 + 2, ppc, seed=seed); a = np.radians(np.linspace(start, start - 360 * turns, 90)); g = np.linspace(1.03, .95, 90); s.line(np.stack([rx * g * np.cos(a), ry + 1 + ry * g * np.sin(a)], 1), w, col, dt=1., wob=.06, taper=.3); return s


def script(text, size, col, w=None, seed=4, ppc=60, under=None, font='pen', edge=0.):
    f = ImageFont.truetype(str(FONT[font]), 400); bb = f.getbbox('H'); L = f.getlength(text) / (bb[3] - bb[1]) * size
    s = Sheet(L + 1, size * 1.7 + 1.0, ppc, seed=seed); s.words(text, font, size, 0, size * .42 + .5, col, dt=1.)
    if under: s.line([(-L * .48, size * .12 + .3), (0, size * .02 + .3), (L * .49, size * .16 + .3)], size * .13, under, dt=.3)
    return s


def splat(seed, r=2.2, col='#0d0b0a', ppc=60):
    s = Sheet(r * 4, r * 4, ppc, seed=seed); a = np.linspace(0, 2 * np.pi, 80); k = np.interp(a, np.linspace(0, 2 * np.pi, 24), np.r_[(q := s.rng.uniform(.75, 1.25, 23)), q[0]]); s.fill(np.stack([r * k * np.cos(a), 2 * r + r * k * np.sin(a)], 1), col, pen=.6)
    for _ in range(16): b = s.rng.uniform(0, 6.28); d = r * s.rng.uniform(1.2, 1.85); z = s.rng.uniform(.05, .28); s.fill(s.oval(d * math.cos(b), 2 * r + d * math.sin(b), z), col, pen=.3)
    return s
