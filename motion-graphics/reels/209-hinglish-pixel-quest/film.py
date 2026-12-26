"""Saanp Seedhi: the old board game as a stepwell. Climb the easy golden ladder and it wakes up."""
import sys, math, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'tools/quest3d'))
import numpy as np
from core import *
from models import *
from look import *

N = 866
sm = lambda x: (lambda t: t * t * (3 - 2 * t))(min(1., max(0., x)))
tw = lambda f, a, b: sm((f - a) / (b - a))
lin = lambda f, a, b: min(1., max(0., (f - a) / (b - a)))
out3 = lambda x: 1 - (1 - min(1., max(0., x))) ** 3
mix = lambda a, b, t: np.array(a, float) * (1 - t) + np.array(b, float) * t
o2 = lambda f: f // 2 * 2
TH, TD = 2.4, 1.5
led = lambda k: (TH * k, -(6 + TD * k - 1.125))
rng = np.random.default_rng


def shake(f, at, amp, n=10):
    k = f - at
    if k < 0 or k >= n: return 0, 0
    a = amp * (1 - k / n)
    return int(round(a * math.sin(k * 2.6 + 1))), int(round(a * math.cos(k * 2.1)))


def worldw(s, front=1, water=.25, wave=.10, tiers=7, depth=TD, niches=1, half=6, stair=.75, flight=4.8):
    s.G[:] = [1, half, half, TH, depth, flight, 8, tiers, front, stair, 0, niches]
    if water is not None: s.WL[:3] = [1, water, wave]


def climb(t):
    """Hands and feet of a climber, t in steps."""
    a = math.sin(t * math.pi)
    return dict(legs=(.35 * a, -.35 * a), hands=((-.34, .12 + .16 * a, -.32), (.34, .12 - .16 * a, -.32)))


def small(s, p, k=.5, yaw=0., t=0., run=1., band=None, lift=0., roll=0., pitch=0., eye='open'):
    a = math.sin(t * 2 * math.pi)
    hero(s, p, k, yaw=yaw, legs=(a * run, -a * run), full=False, eye=eye, lift=lift + abs(math.sin(t * 2 * math.pi)) * .12 * k * run, roll=roll, pitch=pitch)
    if band:
        M = rot(yaw, pitch, roll); s.new(); s.box(V(*p) + V(0, lift, 0) + M @ V(0, .9, 0) * k, (.52 * k, .07 * k, .15 * k), band, M)


# ------------------------------------------------------------------ 1 hook
def hook(f):
    s = Scene(); a = o2(f); worldw(s, tiers=9, water=None)
    s.sun = (V(-.75, .5, .55), .62); s.amb = (.34, .2, .7)
    y0 = 9.0; sway = math.sin(f * .07)
    ladder(s, (0.2, y0 - 6, -8.6), (0.2, y0 + 1.7, -9.0), w=.62, step=.62, r=.09)
    h = V(.2 + .3 * sway, y0 + 2.45 - .65 * out3(f / 34), -7.0 + 1.1 * tw(f, 0, 38))
    P = [V(5.5, y0 - 5, -8.2), V(4.6, y0 - 1, -7.6), V(3.4, y0 + 3.2, -8.6), V(1.6, y0 + 4.6, -9.4), h + V(0, -1.4, -1.9), h + V(0, -.2, -.6)]
    B = [catmull(P, u) for u in np.linspace(0, 1, 46)]
    snake(s, B, .62, ref=(0, .3, -1), tail=False)
    cobra(s, h, 1.12, yaw=-.05 + .16 * sway, pitch=.62, jaw=.12 + .34 * tw(f, 6, 30), hood=1, tongue=.5 + .5 * abs(math.sin(a * .3)), slit=.25, glow=2, t=a / 30)
    c = climb(.5 + .06 * math.sin(a * .9))
    hero(s, (.2 + .02 * math.sin(a * 1.7), y0 - 2.75 - .15 * tw(f, 8, 20), -7.9), 1.45, yaw=.15, pitch=.0, eye='wide', look=(.1, .9), mouth='open', t=a / 30, wind=.5,
         legs=c['legs'], hands=((-.55, .42, -.3), (.55, .34, -.3)))
    s.lamp((0.2, y0 - 1.0, -4.4), 1.35, 6.5, 0)
    cam = camera((-.5 + .5 * lin(f, 0, 41), y0 - .5, 2.2 - .9 * tw(f, 0, 41)), (.15, y0 + .9, -8), 52, shift=(0, 0))
    b = s.render(cam); im = shade(b, sky=sky(cam, 'dusk', clouds=False), grade=((.75, .8, 1.15), (1, .97, .95)), fog=((40, 22, 66), 13, 26, .8))
    im = word(im, 'SAANP', 108, 55, fit('SAANP', 52), 15, t=f + 3 if f < 2 else f + 1, mode='slam', dep=b[2], z=9.2 if False else None)
    im = word(im, 'SEEDHI', 108, 216, fit('SEEDHI', 50), 28, t=99 if f < 13 else f - 13, mode='slam')
    return im, b, 0


def catmull(P, u):
    n = len(P) - 1; x = min(n - 1e-6, max(0, u * n)); i = int(x); t = x - i
    g = lambda k: P[min(n, max(0, k))]
    a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
    return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)


# ------------------------------------------------------------------ 2 the board, climb of the camera
def lie(s, x, k0, k1, r=.36, t=0., flip=1, head=True, sleep=False):
    """A snake lying over the tiers from ledge k1 (head) down to k0 (tail)."""
    P = []
    for i, u in enumerate(np.linspace(0, 1, 64)):
        k = k0 + (k1 - k0) * u; y = TH * k + .35; z = -(6 + TD * k - 1.0) + .75
        P.append(V(x + flip * 1.7 * math.sin(u * 7.5 + .25 * math.sin(t * 2 + u * 6)), y, z))
    snake(s, P, r, ref=(0, .5, 1))
    h = P[-1] + V(0, .35, .35)
    if head: cobra(s, h, r * 2.3, yaw=.35 * math.sin(t * 1.4) * flip - .1, pitch=.25, hood=0 if sleep else .8, jaw=0, tongue=0 if sleep else max(0, math.sin(t * 5)), t=t, slit=.2)


def boardprops(s, f, wood=True):
    if wood:
        for x, k in ((-3.4, 0), (2.4, 1), (-1.6, 3), (4.6, 4), (-5.2, 5)):
            y, z = led(k); y1, z1 = led(k + 1)
            ladder(s, (x, y + .2, z + (.4 if k == 0 else .1)), (x + .3, y1 + .9, z1 + 1.15), w=.4, step=.45, r=.07)
    pavilion(s, (0, TH * 7, -(6 + TD * 7) - 1.5), 1.15)
    postbox(s, (3.6, TH * 7, -(6 + TD * 7) - .1), 1, up=0)
    for x in (-7, 7): flag(s, (x, TH * 7, -16.8), 2.6, 14 if x < 0 else 16, t=f / 30, w=1.6)


def board(f):
    g = f - 41; s = Scene(); worldw(s, wave=.10); a = o2(f)
    s.sun = (V(.62, .62, .5), .66); s.amb = (.40, .24, .6)
    boardprops(s, f); lie(s, .6, .6, 4.2, .42, t=a / 30); lie(s, -4.4, 3.2, 6.2, .3, t=a / 30 + 2, flip=-1)
    small(s, (-3.1, .3, -2.6), 1.0, yaw=.25, t=a / 15 * 0, run=0, band=14, lift=.25 * abs(math.sin(a * .22)), eye='wide')
    s.new(); s.box((-3.1, .22, -2.6), (1.1, .12, .8), 1)
    for x, z in ((-8.5, 9.5), (8.8, 9.0)):       # near columns give the climb its depth
        s.new(); s.cyl((x, 8, z), .75, 9.5, 1)
        for y in (3, 8.6, 14): s.box((x, y, z), (1.15, .3, 1.15), 19 if y == 8.6 else 1)
    u = tw(f, 46, 94)
    p = mix((-4.4, 2.4, 9.8), (5.4, 21.2, 13.5), u); l = mix((-2.6, 2.6, -5), (.4, 17.2, -15), u)
    cam = camera(p, l, 50)
    b = s.render(cam, tm=f / 30); im = shade(b, sky=sky(cam, 'gold', sun=(-20, 20)), fog=((250, 170, 120), 16, 48, .55), grade=((1, .9, .95), (1.03, 1, .95)))
    birds(im, f, 5, 80 + int(u * 90))
    im = word(im, 'COLD', 108, 60, 50, 16, t=f - 44, mode='drop', out=38); im = word(im, 'EMAIL', 108, 116, fit('EMAIL', 50), 16, t=f - 56, mode='rise', out=26)
    return im, b, 0


def birds(im, f, n, y, col=(60, 30, 70)):
    for i in range(n):
        x = int((i * 47 + f * (1.1 + .2 * i)) % (W + 30)) - 15; yy = y + int(9 * math.sin(i * 2.1)) + i * 5; k = (f // 4 + i) % 4; d = [1, 0, -1, 0][k]
        for q in range(-3, 4):
            r = yy - abs(q) * d // 2
            if 0 <= x + q < W and 0 <= r < H: im[r, x + q] = col


# ------------------------------------------------------------------ 3 temptation
def tempt(f):
    g = f - 98; s = Scene(); worldw(s, tiers=8, water=None, half=6); a = o2(f)
    s.sun = (V(-.3, .5, .8), .30); s.amb = (.26, .16, .6)
    y, z = led(2); k = 1.9
    u = tw(f, 100, 116)
    hero(s, (-.1, y, z + .4), k, yaw=.55 - .1 * u, pitch=-.05, roll=.03 * math.sin(a * .3), eye='wide', look=(.9 * u, .7 * u), mouth='open' if f > 108 else 'flat', t=a / 30, wind=.3,
         sq=[0, .12, .05, -.10, -.06, .03][min(5, max(0, (f - 106) // 2))] if f >= 106 else 0, hands=((-.62, -.1, .1), (.62 , -.12 + .55 * u, .22)))
    lx = 2.3
    glowin = tw(f, 101, 114)
    ladder(s, (lx, y - 2, z + 1.5), (lx + .5, y + 12, z - .2), w=.52, step=.62, mat=15, r=.10)
    s.lamp((lx - .6, y + 1.2, z + 2.6), 1.25 * glowin, 7.5, 0); s.lamp((lx, y + 5, z + 2), .9 * glowin, 7, 0)
    cam = camera((.2, y + 1.2, z + 9.4 - 1.2 * tw(f, 98, 154)), (.45, y + 2.1, z), 43, roll=-.06)
    b = s.render(cam); im = shade(b, sky=sky(cam, 'gold'), fog=((70, 30, 70), 10, 22, .5))
    g = rng(5); n = 26; P = np.stack([lx + g.uniform(-.7, .9, n), y + (g.uniform(0, 7, n) + (f - 98) * .03 * g.uniform(.5, 1.5, n)) % 7 - 1, z + 1.6 + g.uniform(-.4, .5, n)], 1)
    tk = (np.sin(f * .5 + np.arange(n) * 1.7) > .2) * glowin
    im = dots(im, cam, P, .075 * tk, np.array([255, 246, 180.]), b[2])
    im = word(im, 'JALDI!', 108, 60, fit('JALDI!', 44), 27, t=f - 107, mode='rise', wave=1 if f > 114 else 0, clock=f)
    return im, b, 0


# ------------------------------------------------------------------ 4 the whole list at once
def chase(f):
    g = f - 154; s = Scene(); a = o2(f); s.G[:] = [1, 40, 6, TH, 3.4, 4.8, 8, 7, 1, .8, 0, 1]
    s.sun = (V(.25, .6, .8), .54); s.amb = (.42, .24, .6)
    y = TH * 2; z0 = -(6 + 3.4 * 2) + 1.2; r = rng(4); v = 7.2; cx = -14 + v * g / 30
    for i in range(46):
        lane = r.uniform(-.9, 1.25); x = cx - 5.6 + r.uniform(-1.5, 9.8) * 1. + .5 * math.sin(a * .05 + i)
        small(s, (x, y, z0 + lane), r.uniform(.72, 1.0), yaw=1.05 + r.uniform(-.15, .15), t=a / 30 * 2.2 + r.random(), band=None if i % 6 else 16, roll=-.12, eye='open')
    X = cx + 2.7
    hero(s, (X, y, z0 + 2.1), 1.25, yaw=.8, roll=-.14, legs=(math.sin(a / 30 * 13) * 1.1, -math.sin(a / 30 * 13) * 1.1), lift=.16 * abs(math.sin(a / 30 * 13)), eye='happy', mouth='open', wind=1.6, t=a / 30,
         hands=((-.6, .1 + .2 * math.sin(a * .4), .2), (.62, .1 - .2 * math.sin(a * .4), .2)))
    for q in range(-2, 9):
        s.new(); s.cyl((q * 3.4 - 13.5, y - .7, z0 + 5.3), .2, .8, 1); s.box((q * 3.4 - 13.5, y + .15, z0 + 5.3), (.3, .1, .3), 19)
    sx = shake(f, f - f % 7, 1.2, 7)
    cam = camera((cx + 2.6, y + 1.7, z0 + 9.6), (cx + 1.6, y + 2.2, z0), 41, roll=.05, shift=(0, sx[1]))
    b = s.render(cam); im = shade(b, sky=sky(cam, 'day'), fog=((250, 190, 130), 14, 40, .4))
    n = 40; P = np.stack([cx - 5 + r.uniform(0, 9, n), y + .1 + .5 * ((r.random(n) + f / 14) % 1), z0 + r.uniform(-1, 2.6, n)], 1)
    im = dots(im, cam, P, .22 * (1 - (r.random(n) + f / 14) % 1), np.array([255, 222, 160.]), b[2])
    im = word(im, 'POORI', 108, 58, fit('POORI', 48), 28, t=f - 166, mode='slam'); im = word(im, 'LIST', 108, 114, 48, 28, t=f - 182, mode='slam')
    return im, b, 0


def swarm(f):
    s = Scene(); a = o2(f); worldw(s, tiers=9, front=0, water=.6, wave=.12)
    s.sun = (V(.5, .75, .35), .68); s.amb = (.42, .22, .6)
    A, B = V(0, .5, 3.0), V(0, 24, -1.0); w = .95
    ladder(s, A, B, w=w, step=.7, mat=15, r=.12)
    d = (B - A) / np.linalg.norm(B - A); r = rng(8); T = a / 30
    for i in range(64):
        u0 = r.random(); u = (u0 + T * .11) % 1.0; e = (u0 + 238 / 30 * .11) % 1.0; near = (i % 3 == 0 or i % 5 == 0) and .17 < e < .69   # nobody climbs through the hero
        q = A + (B - A) * u; sd = 1 if i % 2 else -1
        ph = r.random()
        small(s, q + V(sd * r.uniform(.25, 1.0), 0, -.75 if not near else .45), r.uniform(.8, 1.05), yaw=math.pi * 0 + r.uniform(-.4, .4), pitch=-.85, t=T * 1.6 + ph, run=.7, band=None if i % 7 else 16)
    c = climb(a / 9)
    hero(s, A + (B - A) * .80 + V(0, -.2, 1.0), 1.5, pitch=-.95, yaw=.2, eye='happy', mouth='open', t=T, wind=.8, band=14, legs=c['legs'], hands=((-.55, .35 + .1 * math.sin(a * .35), .15), (.55, .35 - .1 * math.sin(a * .35), .15)))
    p = V(2.6 - 1.2 * lin(f, 192, 238), 24.6, 5.2); cam = camera(p, (0, 12.5, .4), 58, roll=.10 - .16 * lin(f, 192, 238))
    b = s.render(cam, tm=f / 30); im = shade(b, fog=((60, 30, 80), 20, 40, .55))
    im = word(im, 'EK  HI', 108, 178, 40, 27, t=f - 193, mode='slam'); im = word(im, 'DIN', 108, 222, 40, 27, t=f - 203, mode='slam')
    return im, b, 0


# ------------------------------------------------------------------ 5 and 6 the ladder wakes up
def waking(f, m, y0=8., top=22., cx=0.):
    """m: 0 ladder, 1 snake. Returns scene, spine function."""
    s = Scene(); a = f; worldw(s, tiers=9, front=0, water=None)
    amp = 1.15 * m ** 1.3
    c = lambda y: V(cx + amp * math.sin(y * .62 - a * .19) * (1 - .3 * m), y, .0 + .7 * amp * math.sin(y * .5 - a * .16 + 1))
    n = 74; ys = np.linspace(y0, top, n)
    P = [c(y) for y in ys]
    if .62 * sm((m - .04) * 1.4) > .09:
        R0 = .62 * sm((m - .04) * 1.4)
        u = 0; s.new()
        for j in range(n - 1):
            d = P[j + 1] - P[j]; l = np.linalg.norm(d); f0 = V(0, 0, 1.); d = d / l; f0 = f0 - d * (d @ f0); f0 /= np.linalg.norm(f0)
            s.cap(P[j] + f0 * .10, P[j + 1] + f0 * .10, R0, 10, u=(ys[j] * .62, ys[j + 1] * .62), ref=f0)
    w = .60
    if m < .80:
        i = s.new(); rr = .11 * (1 - .55 * m)
        for j in range(n - 1):
            for sd in (-1, 1): s.cap(P[j] + V(sd * w, 0, 0), P[j + 1] + V(sd * w, 0, 0), rr, 15 if m < .6 else 11)
        for y in np.arange(math.ceil(y0 / .62) * .62 + .3, top, .62):
            q = c(y); bow = .62 * sm(m * 1.35)
            for sd in (-1, 1): s.cap(q + V(sd * w, 0, 0), q + V(0, 0, -bow), rr * .9, 15 if m < .6 else 11)
    return s, c


def climbup(f):
    m = .95 * tw(f, 256, 287) ** 1.5
    s, c = waking(f, m); a = o2(f); s.sun = (V(-.5, .6, -.55), .62 - .25 * m); s.amb = (.44, .26, .5)
    y = 13.1 + .7 * min(1, (f - 238) / 20); q = c(y + .5)
    stop = f > 256
    cl = climb(a / 8 if not stop else 1.3)
    hero(s, q + V(0, -.75, -.62 - .5 * m), 1.2, yaw=math.pi + (.0 if not stop else .25 * math.sin(a * 1.3) * (1 - m)), pitch=0, eye='happy' if not stop else 'wide', look=((1 if f < 266 else -1) * (f < 272), .9 if f >= 272 else 0), mouth='open' if not stop else ('flat' if f < 272 else 'scream'), wind=.6, t=a / 30,
         legs=cl['legs'], hands=((-.58, .42 + .12 * math.sin(a * .4) * (not stop), -.2), (.58, .42 - .12 * math.sin(a * .4) * (not stop), -.2)))
    s.lamp((0, 12, -4.5), .5 - .3 * m, 9, 0)
    p = V(1.5 - 1.2 * tw(f, 238, 288), 10.6, -5.6); sh = shake(f, 262, 2, 24)
    cam = camera(p, (0, 14.8, 0), 56, roll=-.12 + .16 * tw(f, 238, 288), shift=sh)
    b = s.render(cam); k = tw(f, 262, 288)
    im = shade(b, sky=sky(cam, 'day', drift=f * .02) * (1 - k * .5) + sky(cam, 'storm', drift=f * .02) * (k * .5), grade=((1 - .3 * k, 1, 1 + .1 * k), (1 - .15 * k, 1, 1 - .12 * k)))
    if f > 258:   # gold leaf breaks off
        r = rng(9); n = 60; t0 = r.uniform(258, 286, n); t = (f - t0) / 30; yy = r.uniform(11, 18, n); al = t > 0
        P = np.stack([r.uniform(-.7, .7, n) + r.uniform(-1.5, 1.5, n) * t, yy + 1.2 * t - 7 * t * t, -.3 - 1.4 * t], 1)
        im = dots(im, cam, P, .10 * al * (np.sin(f + np.arange(n)) > -.4), np.array([255, 226, 110.]), b[2])
    return im, b, 0


def strike(f):
    g = f - 288; s, c = waking(f, 1., y0=2, top=11.8); a = o2(f)
    s.sun = (V(-.55, .7, -.5), .50); s.amb = (.32, .2, .6)
    k = out3(lin(f, 288, 297)); lunge = lin(f, 308, 321) ** 1.6
    back = tw(f, 301, 309) * .9
    e = c(13.5); h = V(.1 * math.sin(f * .4), 18.2 - 5.0 * k + .6 * back - 2.2 * lunge, -1.0 - 1.4 * k + 1.1 * back - 5.6 * lunge)
    P = [c(11.5), c(12.7), e * .55 + (h + V(0, -.9, 1.7)) * .45 + V(.35, 0, .5), h + V(0, -.9, 1.7), h + V(0, -.1, .5)]
    snake(s, [catmull(P, u) for u in np.linspace(0, 1, 30)], .66, ref=(0, .2, 1), tail=False)
    jaw = .12 + .75 * out3(lin(f, 290, 298)) - .25 * back + .45 * lunge
    cobra(s, h, 1.75, yaw=math.pi + .10 * math.sin(f * .2), pitch=.62 - .45 * lunge, jaw=jaw, hood=out3(lin(f, 288, 296)), tongue=out3(lin(f, 292, 300)) * (1 - lunge), slit=.1, glow=3, t=f / 30)
    hx = V(.0, 8.9, -4.6)
    hero(s, hx + V(.0, .25 * out3(lin(f, 291, 295)) - 2.5 * lin(f, 312, 322) ** 2, 0), 1.0, yaw=.3, pitch=-.2, eye='wide', look=(0, 1), mouth='scream', t=a / 30, wind=1,
         hands=((-.6, .5 + .06 * math.sin(a * 2), .1), (.6, .5 - .06 * math.sin(a * 2), .1)))
    s.lamp((0, 12.6, -5.4), .8, 7, 0); s.lamp((-3.5, 15, -2), .7, 7, 2)
    sh = shake(f, 291, 5, 12)
    cam = camera((-.6 + .5 * lin(f, 288, 322), 10.4, -10.4), (0, 12.9, -1.5), 54, roll=.10 * math.sin(f * .06), shift=sh)
    b = s.render(cam); im = shade(b, sky=sky(cam, 'storm', drift=f * .02), grade=((.8, 1, 1.05), (.96, 1, .95)), fog=((14, 40, 50), 14, 30, .7))
    im = word(im, 'SAANP!', 108, 60, fit('SAANP!', 54), 12, t=f - 291, mode='slam', wave=1 if f > 296 else 0, clock=f, depth=5, out=None if f < 316 else 0)
    if f >= 318: im = im * [.75, .45, .2, .05][min(3, f - 318)]
    return im, b, 0


# ------------------------------------------------------------------ 7 the fall
def fall(f):
    g = f - 322; s = Scene(); worldw(s, tiers=9, front=0, water=.35, wave=.14); a = o2(f)
    s.sun = (V(.35, .9, .2), .5); s.amb = (.36, .2, .6); u = lin(f, 322, 346)
    y = 20 - 16.6 * u ** 1.25
    cam = camera((.4, y, .3), (0, y - 8, 0), 74, roll=.5 + 1.5 * u)
    M = V(0, 0, 0)
    hero(s, (.1 * math.sin(f * .3), y - 4.6, .0), 1.15, yaw=.4 + u * .8, pitch=-1.25 + .2 * math.sin(a * .4), roll=.9 - 2.2 * u, eye='wide', mouth='scream', t=a / 30, wind=1.6, legs=(math.sin(a * 1.1), -math.sin(a * 1.1)),
         hands=((-.66, .4 + .15 * math.sin(a * 1.4), .1), (.66, .4 - .15 * math.sin(a * 1.4), .1)))
    r = rng(12)
    for i in range(24):
        q = V(r.uniform(-4, 4), y - r.uniform(3.4, 12) + .6 * u, r.uniform(-4, 4)); ang = r.uniform(0, 6) + f * r.uniform(-.14, .14)
        small(s, q, .85, yaw=ang, pitch=-1.2 + r.uniform(-.6, .6), roll=ang * .7, run=.4, t=a / 20 + i)
    # the snake winds down the walls around us
    P = [V((5.0 - .02 * j) * math.cos(j * .16 + 1), 21 - j * .17, (5.0 - .02 * j) * math.sin(j * .16 + 1)) for j in range(110)]
    snake(s, P[::-1], .55, ref=lambda t: V(0, 1, 0), tail=True)
    b = s.render(cam, tm=f / 30); im = shade(b, fog=((12, 30, 54), 9, 24, .65), grade=((.8, .9, 1.15), (.95, 1, 1)))
    n = 34; ang = r.uniform(0, 6.28, n)     # wind streaks run from the middle outwards
    for i in range(n):
        t = (r.random() + f * .09) % 1; R0 = 30 + 210 * t
        for q in range(int(4 + 22 * t)):
            x, yy = int(108 + math.cos(ang[i]) * (R0 + q)), int(192 + math.sin(ang[i]) * (R0 + q))
            if 0 <= x < W and 0 <= yy < H: im[yy, x] = im[yy, x] * .55 + 110
    im = word(im, 'WAPAS', 108, 62, fit('WAPAS', 50), 16, t=f - 325, mode='drop')
    return im, b, 0


def splash(f):
    g = f - 346; s = Scene(); a = o2(f); worldw(s, tiers=7, water=.5, wave=.10)
    s.sun = (V(.1, .95, .25), .34); s.amb = (.32, .17, .6); t = g / 30
    X = V(.2, 0, .6); s.WL[4:7] = [X[0], X[2], max(t, .001)]; s.WL[7:10] = [-3, -1, max(0, t - .25)]; s.WL[10:13] = [2.8, -2.2, max(0, t - .4)]
    dive = -2.2 + 2.42 * out3(lin(f, 351, 362)) + .12 * math.sin(f * .3)
    if f > 350: hero(s, X + V(0, .5 + dive - .55, 0), 1.35, yaw=-.1, roll=.12 * math.sin(f * .16), pitch=.05, eye='shut' if f < 363 else 'open', look=(-.2, .6), mouth='flat', band=14, t=a / 30, hands=((-.72, -.0, .2), (.72, .05, .2)))
    r = rng(3)
    for i in range(13):
        x, z = r.uniform(-4.5, 4.5), r.uniform(-4.6, -.6); fl = r.uniform(0, 14); y = .1 + max(0, (fl - g) * .55)
        small(s, (x, y - .15 + .06 * math.sin(f * .2 + i), z), .85, yaw=r.uniform(-1, 1), pitch=-1.1 if y < .3 else r.uniform(-1, 1), roll=r.uniform(-.5, .5), run=0, eye='shut')
    s.lamp((-2.8, 7, 1.5), .9, 9.5, 1); s.lamp((1.6, 2.6, 5.0), .55, 7, 1)
    sh = shake(f, 346, 4, 9)
    cam = camera((-.5, 1.35, 6.9 - .8 * tw(f, 346, 370)), (.1, 2.35, 0), 48, shift=sh)
    b = s.render(cam, tm=f / 30); im = shade(b, sky=sky(cam, 'storm'), fog=((14, 38, 52), 7, 20, .7), grade=((.6, .9, 1.2), (.82, .98, 1.05)))
    n = 220; an = r.uniform(0, 6.28, n); v = r.uniform(.4, 2.6, n); vy = r.uniform(3.5, 9.5, n)
    P = np.stack([X[0] + np.cos(an) * (.3 + v * t), .5 + vy * t - 9.5 * t * t, X[2] + np.sin(an) * (.3 + v * t)], 1)
    im = dots(im, cam, P, np.where(P[:, 1] > .5, r.uniform(.03, .13, n) * (1 - .5 * lin(t, 0, .9)), 0), R[30][5 + r.integers(0, 3, n)], b[2])
    im = rain(im, f, 60)
    im = word(im, 'SHURU', 108, 56, fit('SHURU', 46), 16, t=f - 345, mode='drop'); im = word(im, 'SE', 108, 108, 46, 16, t=f - 353, mode='drop')
    return im, b, 0


# ------------------------------------------------------------------ 8 first ladder, from the bottom of the well
def lookup(f):
    s = Scene(); a = o2(f); worldw(s, tiers=7, front=0, water=None)
    s.sun = (V(-.35, .9, .25), .62); s.amb = (.30, .16, .6)
    u = lin(f, 376, 386) ** 2; hang = 1 - u
    top = V(.6, 13.2, -7.2); bot = mix((3.5, 9.2, 3.5), (.3, .1, -2.0), u)
    ladder(s, bot, mix(bot + V(-2, 13, -5), top, u), w=.72, step=.72, r=.13)
    s.new(); s.box((0, .05, 0), (1, .02, 1), 0)
    s.new(); s.box((-.85, .6, -1.6), (.95, .6, .7), 29); hero(s, (-.85, 1.2, -1.5), 1.05, yaw=.3, pitch=-.35, eye='wide' if f < 392 else 'happy', look=(.6, 1), mouth='open', t=a / 30, lift=.35 * abs(math.sin((f - 386) * .3)) if f > 388 else 0,
         hands=((-.6, .4, .1), (.6, .4, .1)) if f > 386 else None)
    s.lamp((0, 6, 0), .55, 9, 0)
    sh = shake(f, 386, 4, 10)
    cam = camera((-.6, .9, 2.6 - .5 * lin(f, 370, 402)), (-.35, 5.0, -2.6), 66, roll=.05, shift=sh)
    b = s.render(cam); im = shade(b, sky=sky(cam, 'gold', lift=-12, drift=f * .04), fog=((255, 200, 150), 14, 34, .5), grade=((.75, .82, 1.15), (1.02, .98, .95)))
    # light shafts
    r = rng(2)
    n = 60; t = (f - 386) / 30
    if t > 0:
        an = r.uniform(0, 6.28, n); v = r.uniform(.5, 2.4, n)
        P = np.stack([.3 + np.cos(an) * v * t * 1.4, .2 + r.uniform(1, 3.4, n) * t - 5 * t * t, -2.0 + np.sin(an) * v * t * 1.4], 1)
        im = dots(im, cam, P, np.where(P[:, 1] > .05, .16 * (1 - lin(t, 0, .6)), 0), np.array([255, 224, 170.]), b[2])
    im = word(im, 'PEHLI', 108, 56, 46, 28, t=f - 372, mode='rise'); im = word(im, 'SEEDHI', 108, 107, fit('SEEDHI', 48), 15, t=f - 386, mode='slam')
    return im, b, 0


# ------------------------------------------------------------------ 9 three ladders of their own
def lanes(f):
    s = Scene(); a = o2(f); worldw(s, tiers=7, water=.25, wave=.12, flight=5.4)
    s.sun = (V(.55, .55, .65), .62); s.amb = (.40, .24, .6)
    C = [(-3.7, 16, 430), (0, 19, 442), (3.7, 17, 452)]
    y1, z1 = led(3)
    for i, (x, m, at) in enumerate(C):
        k = lin(f, at - 7, at) ** 2
        if f < at - 7: k = -1
        s.new(); s.box((x, .3, -3.4), (1.25, .25, 1.0), 1); s.box((x, .55, -3.4), (1.28, .06, 1.03), m)
        if k >= 0:
            q = V(0, 12 * (1 - k), 0)
            ladder(s, V(x, .5, -4.0) + q, V(x, y1 + .8, z1 + .3) + q, w=.62, step=.62, r=.10, mat=m)
        # a cloth for each house
        s.new(); s.box((x, TH * 3 - 1.0, -(6 + TD * 2) + .80), (.95, .95, .03), m); s.box((x, TH * 3 - .1, -(6 + TD * 2) + .85), (1.1, .07, .07), 15)
        go = max(0, f - at - 4)
        up = min(5.2, go * .085); cl = climb(o2(go) / 8)
        base = V(x, .6, -4.0); d = (V(x, y1 + .8, z1 + .3) - base) / (y1 + .2)
        if go > 0: p = base + d * up + V(0, 0, .45); hero(s, p, 1.05, yaw=.15, pitch=-.25, eye='happy', mouth='smile', band=m, t=a / 30 + i, legs=cl['legs'], hands=((-.5, .3 + .12 * math.sin(o2(go) * .4), -.1), (.5, .3 - .12 * math.sin(o2(go) * .4), -.1)))
        else: hero(s, (x, .6, -3.2), 1.05, yaw=.15, eye='open', look=(0, 1), band=m, t=a / 30 + i, lift=.22 * abs(math.sin((f + i * 5) * .22)))
    # the snake waits in the water and has nothing to bite
    hy = -1.6 + 2.9 * tw(f, 408, 430)
    cobra(s, (-1.5 + .8 * math.sin(f * .04), hy, 2.6), .85, yaw=math.pi - 1.0 + .35 * math.sin(f * .05), pitch=-.15, hood=.85, jaw=0, t=a / 30)
    snake(s, [V(-1.5 + 4.5 * u + .5 * math.sin(u * 9 + f * .1), .12 + .10 * math.sin(u * 11 - f * .12), 2.7 + .8 * math.sin(u * 5)) for u in np.linspace(1, .15, 24)], .4, ref=(0, 1, 0))
    sh = [shake(f, at, 3, 7) for _, _, at in C]; sh = (sum(q[0] for q in sh), sum(q[1] for q in sh))
    u = tw(f, 402, 474)
    cam = camera(mix((3.0, 2.2, 13.6), (-1.5, 4.0, 12.6), u), (0, 5.3, -5), 50, shift=sh)
    b = s.render(cam, tm=f / 30); im = shade(b, sky=sky(cam, 'dawn', sun=(0, 30)), fog=((240, 150, 150), 18, 44, .45), grade=((.95, .88, 1.1), (1.02, .98, 1.02)))
    for i, (x, m, at) in enumerate(C):
        t = (f - at) / 30
        if 0 < t < .7:
            r = rng(at); n = 30; an = r.uniform(0, 6.28, n); v = r.uniform(.6, 2.4, n)
            P = np.stack([x + np.cos(an) * v * t * 1.6, .6 + r.uniform(1, 4, n) * t - 6 * t * t, -3.9 + np.sin(an) * v * t * 1.4], 1)
            im = dots(im, cam, P, np.where(P[:, 1] > .5, .2 * (1 - t / .7), 0), R[m][5], b[2])
    im = word(im, 'ALAG', 108, 56, 46, 28, t=f - 441, mode='slam'); im = word(im, 'DOMAINS', 108, 107, fit('DOMAINS', 46), 15, t=f - 450, mode='slam')
    return im, b, 0


# ------------------------------------------------------------------ 10 warm-up
def lampshot(f):
    """Macro: a boot on the first rung, the first lamp catches."""
    s = Scene(); a = o2(f); worldw(s, tiers=8, water=None)
    y, z = led(3); s.sun = (V(-.5, .5, .6), .16); s.amb = (.24, .15, .6)
    lit = out3(lin(f, 482, 494)); st = lin(f, 478, 490)
    ladder(s, (.9, y - .2, z + 1.1), (.9, y + 6, z - .5), w=.75, step=.8, r=.12)
    hero(s, (.9, y + .05 + .62 * sm(st) , z + 1.7 - .1 * st), 2.2, yaw=.35, pitch=-.05, eye='open', look=(-.9, -.8), mouth='smile', t=a / 30, wind=.2, legs=(.5 * (1 - st), -.2), sq=.10 * math.sin(math.pi * lin(f, 488, 496)))
    diya(s, (-1.05, y + .02, z + 2.5), 2.4, lit=lit, t=f / 30, power=1.5, reach=6.5)
    for i, x in enumerate((-2.6, 3.1)): diya(s, (x, y, z + .6), 1.3, lit=0)
    cam = camera((-1.0, y + .9, z + 8.4 - .8 * tw(f, 474, 505)), (.72, y + 1.9, z + .8), 46, roll=.04)
    b = s.render(cam); im = shade(b, sky=sky(cam, 'night'), fog=((20, 16, 60), 9, 20, .6), grade=((.7, .75, 1.25), (1, .96, .95)))
    r = rng(6); n = 22; t = (r.random(n) + f / 40) % 1
    P = np.stack([-1.05 + r.uniform(-.3, .3, n) + .25 * np.sin(f * .1 + np.arange(n)), y + .9 + 2.8 * t, z + 2.5 + r.uniform(-.3, .3, n)], 1)
    im = dots(im, cam, P, .06 * lit * (t < .85), np.array([255, 190, 90.]), b[2])
    im = word(im, 'DOOSRI', 108, 58, fit('DOOSRI', 48), 28, t=f - 477, mode='rise')
    return im, b, 0


def warm(f):
    s = Scene(); a = o2(f); worldw(s, tiers=9, water=None)
    y, z = led(3)
    # a day passes for every rung: the sun runs, so the shadows sweep over the wall
    D = [505, 520, 532, 544, 562]
    day = sum(lin(f, D[i], D[i] + 11) for i in range(4)); dn = int(min(3, day)); fr = day - math.floor(day) if day < 4 else 1
    az = (day % 1.0 if day < 4 else .5) * 2 - 1
    s.sun = (V(-.55 * az, .62, .75), .46); s.amb = (.34, .2, .6)
    base = V(.75, y - 1.6, z + .55); top = V(.75, y + 8, z - 1.7); d = (top - base) / np.linalg.norm(top - base)
    ladder(s, base, top, w=.6, step=.75, r=.10)
    h = .75 * (sum(sm(lin(f, D[i], D[i] + 7)) for i in range(4)))
    mv = any(D[i] <= f < D[i] + 7 for i in range(4)); cl = climb((f - 505) / 7 if mv else .5)
    P = base + d * (2.0 + h) + V(0, 0, .5)
    hero(s, P, 1.3, yaw=.1, pitch=-.2, eye='happy' if dn > 1 else 'open', look=(0, .7), mouth='smile', t=a / 30, legs=cl['legs'], wind=.2, sq=-.06 if mv else 0, hands=((-.5, .38 + .14 * math.sin(h * 8), -.15), (.5, .38 - .14 * math.sin(h * 8), -.15)))
    n = 0
    for k, x in ((3, -2.3), (3, 3.0), (4, -1.5), (4, 2.6), (5, -2.4), (5, 3.4), (4, -3.9), (5, -.6)):
        yy, zz = led(k); on = lin(f, [508, 514, 521, 525, 533, 537, 545, 549][n], [508, 514, 521, 525, 533, 537, 545, 549][n] + 7)
        diya(s, (x, yy, zz + .1), 1.5, lit=out3(on), t=f / 30 + n, power=.85, reach=4.2); n += 1
    c = mix((-2.6, y + 1.2, z + 9.6), (-1.0, y + 3.6, z + 9.0), tw(f, 505, 560))
    cam = camera(c, (.2, y + 2.5 + 1.9 * tw(f, 505, 560), z - .5), 46)
    w = tw(f, 505, 556)
    b = s.render(cam); im = shade(b, sky=sky(cam, 'dusk'), fog=((60, 40, 100), 12, 26, .4), grade=(mix((.7, .78, 1.2), (1, .85, .8), w), mix((.88, .92, 1.1), (1.05, 1, .92), w)))
    im = word(im, 'WARM-UP', 108, 60, fit('WARM-UP', 48), 27, t=f - 541, mode='slam', heat=lin(f, 541, 549), clock=f)
    if f < 541: im = word(im, 'THODA', 108, 56, fit('THODA', 42, 180), 28, t=f - 520, mode='hop'); im = word(im, 'THODA', 108, 102, fit('THODA', 42, 180), 15, t=f - 532, mode='hop')
    return im, b, 0


# ------------------------------------------------------------------ 11 the top
def summit(f):
    s = Scene(); a = o2(f); s.sun = (V(.35, .30, -.9), .62); s.amb = (.42, .28, .5)
    s.new(); s.box((0, -6, -9), (30, 6, 9), 29, r=.02); s.box((0, .05, -.35), (30, .16, .5), 1)
    pavilion(s, (2.2, .2, -10), 1.25); 
    for x in (-6.5, 7.4): flag(s, (x, 0, -6), 3.2, 16 if x < 0 else 19, t=f / 30, w=1.9)
    postbox(s, (-2.2, .2, -5.5), 1.15, up=0)
    ladder(s, (0, -7, 1.6), (0, .9, .25), w=.62, step=.6, r=.10)
    j = lin(f, 572, 585); hop = 4 * j * (1 - j); p = mix((0, -1.15 + .25 * lin(f, 560, 570), 1.2), (-1.45, .2, -1.5), sm(j)) + V(0, 1.5 * hop, 0)
    land = f - 585
    hero(s, p, 1.25, yaw=.25 - math.pi * 0 , roll=0, eye='happy' if f > 572 else 'angry', mouth='open' if f > 572 else 'flat', t=a / 30, wind=1.2, sq=[.22, .16, .02, -.08, -.03, 0][min(5, land // 2)] if land >= 0 else (-.10 if j > 0 else 0),
         legs=(.4, -.4) if 0 < j < 1 else (0, 0), hands=((-.7, .55, .1), (.7, .55, .1)) if f > 574 else ((-.45, .45, -.2), (.45, .45, -.2)))
    # the snake snaps at the place where the hero was
    r_ = out3(lin(f, 580, 588)) - tw(f, 592, 603) * 1.1
    h = V(2.15 - .35 * r_, -4.4 + 6.0 * r_, 1.7 - .9 * r_)
    cobra(s, h, 1.0, yaw=-1.75, pitch=.1, jaw=.8 * lin(f, 579, 584) * (1 - lin(f, 586, 588)), hood=.6, slit=.1, glow=1, t=f / 30)
    snake(s, [V(3.4, -9, 3.6), V(3.3, -7, 3.2), h + V(1.3, -2.2, .7), h + V(.5, -.4, .1)], .5, ref=(0, 0, 1), tail=False)
    u = tw(f, 560, 603); sh = shake(f, 585, 3, 8)
    cam = camera(mix((-1.6, -.2, 7.8), (-3.4, 3.6, 9.0), u), mix((.2, 1.6, -1), (.3, 2.4, -4), u), 53, shift=sh)
    b = s.render(cam); im = shade(b, sky=sky(cam, 'gold', sun=(14, 13), sunr=5, drift=f * .03), fog=((255, 214, 150), 14, 60, .4), grade=((1.05, .85, .95), (1.05, 1, .95)))
    im = petals(im, cam, f, 575, 40)
    im = word(im, 'UPAR!', 108, 58, fit('UPAR!', 52), 15, t=f - 573, mode='rise')
    return im, b, 0


def petals(im, cam, f, at, n, seed=3, box=(7, 7, 6), z0=-1., y0=6., speed=1.5, dep=None):
    r = rng(seed); t = max(0, f - at) / 30
    if f < at: return im
    y = y0 - (r.uniform(0, box[1], n) + speed * t * r.uniform(.7, 1.3, n)) % box[1]
    P = np.stack([r.uniform(-box[0], box[0], n) + .5 * np.sin(t * 2 + np.arange(n)), y, z0 + r.uniform(-box[2], box[2], n)], 1)
    c = np.array([[255, 160, 30], [255, 207, 60], [255, 110, 60], [255, 120, 160]], float)[r.integers(0, 4, n)]
    return dots(im, cam, P, np.where(np.sin(t * 7 + np.arange(n) * 2) > 0, .16, .10) * min(1, t * 4), c, dep)


# ------------------------------------------------------------------ 12 reply
def reply(f):
    s = Scene(); a = o2(f); s.sun = (V(-.55, .6, .6), .66); s.amb = (.46, .3, .5)
    s.new(); s.box((0, -.5, -4), (30, .5, 12), 29, r=.02)
    for x in range(-4, 5): s.new(); s.box((x * 2.6, .55, -5), (.22, .55, .22), 1); s.box((x * 2.6 + 1.3, 1.1, -5), (1.35, .1, .18), 1)
    up = out3(lin(f, 607, 613)); wob = math.sin(max(0, f - 609) * .9) * math.exp(-max(0, f - 609) * .15) * .12
    k = 1.75; postbox(s, (-1.45, 0, -1.4), k, up=up + wob, yaw=.38)
    j = lin(f, 609, 621); q = mix((-.75, 2.8, -.1), (.95, 2.22 + (.5 * abs(math.sin(max(0, f - 621) * .26))), .55), sm(j)) + V(0, 1.3 * 4 * j * (1 - j), 0)
    if f >= 609:   # the answer: a small green letter
        M = rot(.2 + (1 - j) * 5, 0, .15 * math.sin(f * .3)); s.new(); s.box(q, (.52, .37, .06), 17, M, r=.04); s.new(); s.box(q + M @ V(0, 0, .07), (.36, .05, .02), 28, M); s.box(q + M @ V(-.08, -.14, .07), (.26, .04, .02), 28, M)
    land = max(0, f - 621); hop = .5 * abs(math.sin(land * .26)) if f > 621 else 0
    hero(s, (.95, 0, .2), 1.6, yaw=-.35, roll=.05 * math.sin(a * .3), eye='wide' if f < 619 else 'happy', look=(-.8, .5), mouth='open', lift=hop, t=a / 30, wind=.4,
         hands=((-.42, .62, .15), (.42, .62, .15)) if f > 611 else ((-.66, .1, .1), (.66, 0, .1)), sq=.10 if f > 621 and hop < .1 else -.03)
    cam = camera((.15 + .4 * lin(f, 603, 644), 1.7, 9.2 - .9 * tw(f, 603, 644)), (.1, 2.7, 0), 45, roll=-.03)
    b = s.render(cam); im = shade(b, sky=sky(cam, 'day', sun=(-30, 34), drift=f * .03), fog=((190, 240, 235), 12, 40, .35))
    im = petals(im, cam, f, 612, 60, z0=1, y0=6)
    im = word(im, 'REPLY', 108, 56, fit('REPLY', 50), 17, t=f - 607, mode='slam'); im = word(im, 'AA GAYA!', 108, 110, fit('AA GAYA!', 42), 28, t=f - 622, mode='hop')
    return im, b, 0


# ------------------------------------------------------------------ 13 who puts up the ladders
CREW = [(-4.2, 0, 648), (-1.2, 1, 657), (2.2, 2, 665), (4.8, 3, 673), (1.0, 4, 682), (-3.0, 5, 690), (.3, 6, 697)]


def crew(f):
    s = Scene(); a = o2(f); worldw(s, wave=.10, tiers=7)
    s.sun = (V(-.62, .6, .5), .66); s.amb = (.42, .26, .6)
    for i, (x, k, at) in enumerate(CREW):
        y, z = led(k); y1, z1 = led(k + 1); z += .5 if k == 0 else .3
        e = lin(f, at - 8, at) ** 2
        if f >= at - 8:
            q = V(3.5 * (1 - e), 7 * (1 - e), 5 * (1 - e)); ladder(s, V(x, y + .1, z) + q, V(x + .2, y1 + 1.0, z1 + 1.15) + q, w=.55, step=.5, r=.10, mat=15 if i % 2 else 13)
        hop = .5 * abs(math.sin((f - at) * .3)) if f > at else 0
        small(s, (x + 1.35, y, z + .1), .95, yaw=-.4, t=a / 30 * 2, run=.2, band=16, lift=hop)
    yt = TH * 7; zt = -(6 + TD * 7) + .3
    s.new(); s.box((0, yt + .35, zt + .1), (9.8, .35, .55), 16)
    pavilion(s, (0, yt, zt - 5.5), 1.35)
    for x in (-9.6, 9.6): flag(s, (x, yt, zt), 4.2, 14, t=f / 30, w=2)
    sh = [shake(f, at, 2, 5) for _, _, at in CREW]; sh = (sum(q[0] for q in sh), sum(q[1] for q in sh)); sh2 = shake(f, 703, 3, 8)
    u = tw(f, 645, 703); v = tw(f, 703, 728)
    p = mix((-4.6, 2.4, 9.0), (-3.0, 17.0, 10.5), u); l = mix((-1.0, 3.4, -7), (0, 16.4, -16), u); p = p + V(1.5, .6, 1.0) * v
    cam = camera(p, l, 50, shift=(sh[0] + sh2[0], sh[1] + sh2[1]))
    b = s.render(cam, tm=f / 30); im = shade(b, sky=sky(cam, 'day', sun=(40, 30), drift=f * .02), fog=((170, 226, 226), 32, 70, .4))
    for i, (x, k, at) in enumerate(CREW):
        t = (f - at) / 30
        if 0 < t < .6:
            y, z = led(k); q = rng(at); n = 24; an = q.uniform(0, 6.28, n); w = q.uniform(.6, 2.4, n)
            P = np.stack([x + np.cos(an) * w * t * 1.6, y + .1 + q.uniform(1, 4, n) * t - 6 * t * t, z + .4 + np.sin(an) * w * t], 1)
            im = dots(im, cam, P, .22 * (1 - t / .6), np.array([255, 226, 170.]), b[2])
    if f > 704: im = petals(im, cam, f, 704, 50, z0=-3, y0=yt + 7, box=(9, 9, 6))
    im = word(im, 'MAILINFRA', 108, 62, fit('MAILINFRA', 48), 15, t=f - 694, mode='rise', depth=4)
    return im, b, 0


# ------------------------------------------------------------------ 14 and 15 the offer, a festival night on the roof
def roof(s, f, lit):
    s.sun = (V(-.4, .6, .6), .20 + .10 * lit); s.amb = (.26 + .06 * lit, .17, .6)
    s.new(); s.box((0, -.5, -4), (30, .5, 14), 29, r=.02)
    for x in range(-5, 6):
        s.new(); s.box((x * 2.4, .6, -6.5), (.2, .6, .2), 1); s.box((x * 2.4 + 1.2, 1.2, -6.5), (1.25, .1, .2), 1)


def start(f):
    s = Scene(); a = o2(f); hit_ = 747; on = out3(lin(f, hit_, hit_ + 8)); roof(s, f, on)
    j = lin(f, 733, hit_); y = 1.4 * 4 * j * (1 - j) + 1.0 * (1 - j) * 0; press = .32 * (out3(lin(f, hit_, hit_ + 3)) - .25 * tw(f, hit_ + 4, hit_ + 10))
    # a drum shaped push stone with brass rim
    s.new(); s.cyl((0, .25, 1.0), 2.3, .25, 1); s.new(); s.cyl((0, .55, 1.0), 2.05, .12, 15); s.new(); s.cyl((0, .95 - press, 1.0), 1.75, .34, 14 if on < .5 else 17)
    p = mix((-2.9, 0, 2.6), (0, 1.29 - press, 1.0), j if f >= 733 else 0) + V(0, y, 0)
    ld = f - hit_
    hero(s, p, 1.35, yaw=.35 - .3 * j, eye='happy' if j > 0 else 'angry', mouth='open', t=a / 30, wind=.9 if 0 < j < 1 else .2, sq=[.25, .18, .02, -.09, -.04, 0][min(5, ld // 2)] if ld >= 0 else (.14 if f < 733 else -.08),
         legs=(.6, -.6) if 0 < j < 1 else (0, 0), hands=((-.7, .5, .1), (.7, .5, .1)) if j > 0 else None)
    for i in range(9):
        an = math.pi * (1.0 - i / 8 ) ; x, z = 5.4 * math.cos(an), .8 - 4.2 * math.sin(an); at = hit_ + 1 + abs(i - 4) * 1.2
        diya(s, (x, 0, z), 1.7, lit=out3(lin(f, at, at + 5)), t=f / 30 + i, power=.7, reach=4.5)
    s.lamp((0, 3.0, 4.0), .55 + .3 * on, 8, 0)
    pavilion(s, (0, 0, -9.5), 1.25)
    sh = shake(f, hit_, 4, 9)
    cam = camera((-1.6 + 1.8 * tw(f, 728, 768), 1.9, 9.4), (0, 3.45, 0), 50, shift=sh)
    b = s.render(cam); im = shade(b, sky=sky(cam, 'night', stars=True, drift=f * .02), grade=((.8, .8, 1.2), (1, .97, 1)), fog=((36, 40, 100), 14, 34, .5))
    t = (f - hit_) / 30
    if t > 0:
        r = rng(4); n = 70; an = r.uniform(0, 6.28, n); v = r.uniform(1.5, 5, n)
        P = np.stack([np.cos(an) * (1.7 + v * t), .9 + r.uniform(1, 5, n) * t - 5 * t * t, 1 + np.sin(an) * (1.7 + v * t)], 1)
        im = dots(im, cam, P, np.where(P[:, 1] > 0, .17 * (1 - lin(t, 0, .8)), 0), R[15][4 + r.integers(0, 4, n)], b[2])
    im = word(im, 'FREE MEIN', 108, 56, fit('FREE MEIN', 38), 28, t=f - 730, mode='drop'); im = word(im, 'START', 108, 98, fit('START', 50), 17 if f >= hit_ else 27, t=f - 745, mode='slam')
    im = word(im, 'KARO', 108, 152, 30, 28, t=f - 751, mode='hop')
    return im, b, 0


def pay(f):
    s = Scene(); a = o2(f); done = 809; g = out3(lin(f, done, done + 9)); roof(s, f, 1)
    # the brass offering bowl: closed by two stone hands of a lid until the answer is there
    c = V(1.35, 0, .6)
    s.new(); s.box(c + V(0, .55, 0), (1.15, .55, .9), 1, r=.05); s.box(c + V(0, 1.12, 0), (1.3, .09, 1.05), 16)
    s.new(); s.box(c + V(0, .60, .92), (.62, .28, .03), 14 if g < .5 else 17)
    s.new(); s.box(c + V(0, 1.24, 0), (.95, .03, .72), 3)
    for d in (-1, 1): s.new(); s.box(c + V(d * (.5 + .92 * g), 1.33, 0), (.5, .09, .8), 15, r=.03)
    k = f - 826; cy = 2.55 + .14 * math.sin(f * .16)
    if f > 820: cy = 2.55 - 1.6 * lin(f, 820, 829) ** 2
    sp = f * .14
    if f < 830: M = rot(sp) @ rot(0, math.pi / 2, 0); s.new(); s.cyl(c + V(0, cy, 0), .60, .09, 15, M); s.new(); s.cyl(c + V(0, cy, 0), .40, .115, 11, M)
    # letter box: a letter runs in, the flag goes up
    up = out3(lin(f, 806, 812)); postbox(s, (-2.05, 0, -.6), 1.35, up=up, yaw=.45)
    if 790 <= f < 808:
        j = lin(f, 792, 806); q = mix((-6.5, 1.8, 2.5), (-1.75, 1.95, .1), sm(j)) + V(0, 1.8 * 4 * j * (1 - j) * .6, 0); M = rot(.5, 0, -.3 + j * .6); s.new(); s.box(q, (.5, .36, .06), 20, M)
    hop = .45 * abs(math.sin((f - 829) * .24)) if f > 829 else 0
    hero(s, (-.55, 0, 2.1), 1.15, yaw=.45 if f < 806 else .25, eye='open' if f < 806 else 'happy', look=(.9, .8) if f < 794 else (-.8, .2), mouth='flat' if f < 806 else 'open', t=a / 30, lift=hop, wind=.2,
         hands=((-.6, -.05, .2), (.55, .05, .3)) if f < 829 else ((-.68, .5, .1), (.68, .5, .1)))
    for i, x in enumerate((-5, -3.6, 3.7, 5.2)): diya(s, (x, 0, -1.6 - (i % 2) * 1.5), 1.6, t=f / 30 + i, power=.6, reach=4)
    # the snake sleeps along the parapet
    sl = .03 * math.sin(f * .09); snake(s, [V(7.5 - u * 9.5, 1.55 + .22 * math.sin(u * 14) + sl, -6.5 + .1 * math.sin(u * 9)) for u in np.linspace(0, 1, 40)], .34, ref=(0, 1, 0))
    cobra(s, (-2.3, 1.72 + sl, -6.2), .72, yaw=-.7, pitch=.12, hood=0, slit=0, t=0)
    pavilion(s, (4.6, 0, -11), 1.2)
    s.lamp(c + V(0, 2.6, 2.4), .7, 6, 0)
    u = tw(f, 768, 850)
    cam = camera(mix((1.6, 2.3, 10.6), (-.6, 2.9, 11.4), u), mix((.45, 3.85, 0), (0, 4.22, 0), u), 50)
    b = s.render(cam); im = shade(b, sky=sky(cam, 'night', stars=True, drift=f * .02), grade=((.8, .8, 1.2), (1, .97, 1)), fog=((36, 40, 100), 14, 34, .5))
    t = (f - 829) / 30
    if t > 0:
        r = rng(14); n = 80; an = r.uniform(0, 6.28, n); v = r.uniform(.3, 2, n)
        P = np.stack([c[0] + np.cos(an) * v * t, 1.3 + r.uniform(2, 6.5, n) * t - 6 * t * t, c[2] + np.sin(an) * v * t], 1)
        im = dots(im, cam, P, np.where(P[:, 1] > 0, .16 * (1 - lin(t, 0, 1.1)), 0), R[15][4 + r.integers(0, 4, n)], b[2])
        im = petals(im, cam, f, 830, 40, z0=1, y0=8, box=(6, 8, 5), dep=b[2])
    im = word(im, 'FREE MEIN START KARO', 108, 55, fit('FREE MEIN START KARO', 30), 28, t=99, depth=2)
    im = word(im, 'PAISE TAB,', 108, 79, fit('PAISE TAB,', 34), 15, t=f - 771, mode='rise'); im = word(im, 'JAB KAAM', 108, 114, fit('JAB KAAM', 34), 17, t=f - 801, mode='slam'); im = word(im, 'KARE', 108, 150, 30, 17, t=f - 818, mode='slam')
    im = word(im, 'mailinfra.co', 108, 188, fit('mailinfra.co', 30, 180), 28, t=f - 772, mode='rise')
    return im, b, 0


SHOTS = [(0, 'hook', hook), (41, 'board', board), (98, 'tempt', tempt), (154, 'chase', chase), (192, 'swarm', swarm), (238, 'climbup', climbup), (288, 'strike', strike),
         (322, 'fall', fall), (346, 'splash', splash), (370, 'lookup', lookup), (402, 'lanes', lanes), (474, 'lampshot', lampshot), (505, 'warm', warm), (560, 'summit', summit),
         (603, 'reply', reply), (645, 'crew', crew), (728, 'start', start), (768, 'pay', pay)]


def frame(f):
    fn = [s for s in SHOTS if s[0] <= f][-1][2]
    im, b, _ = fn(f)
    return im, b
