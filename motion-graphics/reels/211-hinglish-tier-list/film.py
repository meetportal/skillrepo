"""The film: shots, poses, light, camera; and the renderer.  python film.py <frames|shot names> [--scale .3] [--spp 12] [--out dir]"""
import sys, math, json, pathlib, random, time, os
HERE = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
import numpy as np, bpy, godown as g
from sim import stack
from mathutils import Vector, Euler, Quaternion
WD = json.load(open(HERE.parents[1] / "studio/public/vo/211-hinglish-tier-list/words.json")); FPS = 30; N = 861
def W(i, end=False): return WD[i]["end" if end else "start"]
def cl(x, a=0., b=1.): return max(a, min(b, x))
def ss(t, a, b): x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x)
def ease(t, a, b, p=3): x = cl((t - a) / (b - a)); return 1 - (1 - x) ** p
def mix(a, b, k): return a + (b - a) * k
def mv(a, b, k): return tuple(mix(p, q, k) for p, q in zip(a, b))
def ring(t, t0, a=1, f=7, d=6): return 0 if t < t0 else a * math.sin((t - t0) * 2 * math.pi * f) * math.exp(-(t - t0) * d)
F = lambda t: round(t * FPS) / FPS
# ---- the clock of the film, all from the voice
T_SNAP1 = F(W(8) + .12); T_SPAM = F(W(10)); T_RIDE = F(W(11) - .12); T_DIAL2 = F(W(17) - .05); T_TOP = F(W(18) - .02); T_FRAY = F(W(20) - .06); T_FALL = F(W(22) + .16); T_CRASH = F(W(25)); T_INV = F(W(28) - .06)
T_DARK = F(W(33, 1) + .12); T_THREE = F(W(37) - .1); T_WARM = F(W(40) - .1); T_ROOF = F(W(43) - .1); T_REPLY = W(46); T_BOARD = F(W(47) - .25); T_FREE = F(W(54) - .2); T_PAY = W(58)
CUTS = [("list", 0), ("dial", T_SNAP1), ("spam", T_SPAM - 2 / 30), ("ride", T_RIDE), ("almost", T_DIAL2), ("top", T_TOP), ("fray", T_FRAY), ("fall", T_FALL), ("crash", T_CRASH), ("invoice", T_INV), ("three", T_DARK), ("warm", T_WARM), ("roof", T_ROOF), ("board", T_BOARD), ("offer", T_FREE)]
SHOT = {n: (int(round(a * FPS)), int(round((CUTS[i + 1][1] if i + 1 < len(CUTS) else N / FPS) * FPS))) for i, (n, a) in enumerate(CUTS)}
STACK = stack(); BURST = None
class Pose(dict):
    def put(s, n, loc, rot=(0, 0, 0), sc=1): s[n] = (tuple(loc) if loc is not None else None, tuple(rot), sc)
    def cage(s, z, rx=0, ry=0, dx=0):
        s.put("cage", (dx, 0, z), (rx, ry, 0)); s.put("cable", (dx, 1.4, z + 2.85), (0, 0, 0), (1, 1, max(.1, 18.1 - z - 2.85)))
    def post(s, i, z, y=1.15, sway=0):
        x = (i - 1) * 1.13; s.put(f"post{i}", (x, y, z), (0, sway, 0)); a = Vector((x + 1.8 * sway, y, z + 1.78)); b = Vector((x, y, 18.4)) if y > .5 else Vector((x * .55, 1.4, 18.95)); d = b - a      # out on the terrace the ropes lean back to the beam
        s.put(f"cable{i}", a, tuple(d.to_track_quat("Z", "Y").to_euler()) if y <= .5 else (0, 0, 0), (1, 1, max(.1, d.length)))
    def tower(s, z, lean=0, t=0, ry=0, rx=0):
        s.put("bundle", (0, 0, z), (rx, ry, 0)); s.put("listboard", (0, .24 - .02 * abs(lean), 1.05), (0, .05 * math.sin(t * 5.2) * (1 + abs(lean) * 3) - .02, 0)); E = []
        for k, (x, y, q, a, fl) in enumerate(STACK):
            u = q / 2; E.append(((x + lean * u * u * .3 + .02 * math.sin(t * 7 + u * 3) * u * lean, y - .06 * lean * u * u, z + q), (fl, 0, a + lean * u * .05 * math.sin(k)), 1))
        s["env"] = E
    def loose(s, k, p, r): s["env"][k] = (p, r, 1)
    def burst(s, t):
        a = cl(t * 60, 0, 164); i = int(a); j = min(164, i + 1); q = a - i; E = []
        for k in range(270):
            p = BURST[i, k] * (1 - q) + BURST[j, k] * q; A, B = Quaternion(BURST[i, k, 3:]), Quaternion(BURST[j, k, 3:]); E.append((tuple(p[:3]), A.slerp(B, q), 1))
        s["env"] = E
    def flags(s, t):
        for k in range(34): s.put(f"flag{k}", s.F[k], (.35 * math.sin(t * 4.2 + k * .7), .12 * math.sin(t * 3 + k), 0))
    def slats(s, t, turns):
        """turns: list of (time, from face, to face), the wave runs left to right"""
        for i in range(24):
            a = turns[0][1] * 1.
            for (t0, p, q) in turns:
                x = cl((t - t0 - i * .016) / .42); a = a if x <= 0 else p + (q - p) * (x * x * (3 - 2 * x)) + (.05 * math.sin((t - t0 - i * .016 - .42) * 28) * math.exp(-(t - t0 - i * .016 - .42) * 9) if x >= 1 else 0)
            s.put(f"slat{i}", None, (0, 0, -a * 2 * math.pi / 3))
DAY = dict(sun=1, fill=.5, shaft=.7, blank=(0, 1, 2), room=.5, board=.35, cage=.6, post=.6, sky=1., tint=(1, 1, 1), spam=.1)
DUSK = dict(shaft=.5, blank=(0, 1, 2), sun=.0, fill=1.0, room=1.0, board=.0, cage=1.0, post=.5, sky=.4, tint=(.42, .6, 1.), spam=.15)
def light(*p, **k):
    d = dict(p[0]) if len(p) == 1 else {q: (mix(p[0][q], p[1][q], p[2]) if q not in ("tint", "blank") else p[0][q] if q == "blank" else mv(p[0][q], p[1][q], p[2])) for q in p[0]}; d.update(k); return d
def look(a, b, lens, fs=5.6, focus=None, roll=0): return dict(at=a, to=b, lens=lens, fs=fs, focus=focus or b, roll=roll)
def lens_for(width, dist): return 36 * dist / width

def s_list(t, P):
    e = ss(t, 1.2, T_SNAP1); z = 12 - .05 * e; P.cage(z, 0, .012 * math.sin(t * 3)); P.tower(z, .35 + .9 * e, t)
    R = random.Random(8)
    for n in range(14):       # letters that already slip out on top and fall past the board
        k = 269 - n; t0 = -.42 + n * .21; u = t - t0
        if u > 0:
            (p, r, _) = P["env"][k]; sd = 1 if n % 2 else -1; sx = sd * R.uniform(.9, 1.5); P.loose(k, (p[0] * .5 + sd * 1.36 * min(1, u * 4) + sx * u * .8 + .1 * math.sin(u * 6 + n), p[1] - 1.0 * min(1, u * 2.4) - .5 * u, p[2] + .5 * u - 2.6 * u * u), (r[0] + u * R.uniform(-4, 4), u * R.uniform(-2, 2), r[2] + u * R.uniform(-2, 2)))
        else: [R.uniform(0, 1) for _ in range(4)]
    d = 7.4; return look((1.5, -d, 12.35), (.12, .3, 12.62), lens_for(3.45 - .22 * ss(t, 0, 2.8), d + .3), 4, (0, .2, 13.)), light(DUSK, room=.75, fill=1.1, cage=1.4)
def needle(P, v): P.put("needle", None, (0, math.pi * (-1 + (v + .5) / 6), 0))      # v 0 = F ... 5 = S
def s_dial(t, P):
    u = t - T_SNAP1; v = 4.05 - 4.05 * cl(u / .3) ** 2.2 + (abs(ring(t, T_SNAP1 + .3, .5, 4.5, 7))); needle(P, v)
    return look((50.35, -3.6, 9.75), (50.0, 0, 9.88), lens_for(2.62, 3.62), 2.8, (50, -.1, 10)), light(DUSK, dial=mix(1, .55, cl(u / .3)), dialred=cl((u - .25) / .1) * 1.4)
def s_spam(t, P):
    u = t - T_SPAM; P.cage(max(.12, .55 - 13 * (u + .067)) + .03 * abs(ring(t, T_SPAM, 1, 6, 7)), 0, .02 * ring(t, T_SPAM, 1, 5, 6)); P.burst(max(0, u + 2 / 30)); k = ring(t, T_SPAM, .05, 9, 7)
    return look((.55, -7.2, 1.5 + k), (0, 0.6, 2.5 + k), lens_for(3.75, 7.8), 5.6, (0, .4, 1)), light(DUSK, room=.35, room0=2.2, fill=.5, spam=mix(.3, 3.4, ease(t, T_SPAM, T_SPAM + .12)), cage=.35 + .3 * (u < .05), sky=.18)
def ride_z(t): return mix(1.2, 15.0, ss(t, T_RIDE - .5, T_TOP + .1))
def s_ride(t, P):
    z = ride_z(t); P.cage(z, 0, .006 * math.sin(t * 9)); P.put("trunk", (0, 1.15, z)); k = ss(t, T_RIDE - .5, T_TOP)
    return look((mix(2.4, -1.2, k), -9.6, z + .1), (-1.42, .4, z + .75), lens_for(6.75, 10.1), 4, (0, .45, z + .8)), light(DUSK, DAY, ss(z, 6, 15), cage=1.5, room=1.)
def s_almost(t, P):
    needle(P, 4.45 + .4 * ss(t, T_DIAL2, T_DIAL2 + .5) + .07 * math.sin(t * 31)); return look((49.9, -2.3, 9.82), (50.68, 0, 9.98), lens_for(1.22, 2.43), 2., (50.6, -.08, 10.1)), light(DAY, dial=1.6, dialred=0)
def s_top(t, P):
    P.cage(15, 0, .004 * math.sin(t * 8)); P.put("trunk", (0, 1.15, 15 + .02 * abs(ring(t, T_TOP, 1, 5, 8)))); P.slats(t, [(-9, 0, 0)]); u = ss(t, T_TOP, T_FRAY)
    return look((-1.5 + .3 * u, -6.6, 13.7), (.16, .5, 16.1), lens_for(3.75 - .2 * u, 7.6), 5.6, (0, .45, 16)), light(DAY, cage=.8, board=0)
def s_fray(t, P):
    n = [T_FRAY + .10, T_FRAY + .22, T_FRAY + .33, T_FRAY + .43, T_FRAY + .52, T_FRAY + .60, T_FALL - .06]
    for s in range(7):
        c = ease(t, n[s], n[s] + .13, 2) + ring(t, n[s] + .1, .12, 9, 9)
        for h in (-1, 1):
            for q in range(4): P[f"strand{s}{h}{q}"] = (None, (0, 0, .03 * math.sin(t * 40)), 1, c)
    left = 6 - sum(t > a for a in n); d = 2.4; return look((80.5, -d, 17.75), (80, 0, 18.05), lens_for(.95, d), 2.2, (80, -.05, 18)), light(DAY, sky=.9, sun=1.1)
def fall_z(t):
    u = cl((t - T_FALL + .05) / (T_CRASH - T_FALL + .05)); return 15 - 14.56 * u ** 1.75
def inv_fall(P, t, z):
    for k in range(7):
        R = random.Random(k + 3); lag = R.uniform(.9, 2.6); u = t - T_FALL; x = (-1.1 + k * .37); P.put(f"inv{k}", (x + .2 * math.sin(t * 7 + k), .2 + .25 * math.sin(k * 2.1), z + 2.3 + lag * ease(t, T_FALL, T_CRASH, 2) * (.4 + k * .22)), (.5 * math.sin(t * 8 + k), .6 * math.sin(t * 6.3 + k * 2), .7 * math.sin(t * 5 + k * 1.7)), .75)
def s_fall(t, P):
    z = fall_z(t); s = ss(t, T_FALL, T_CRASH); P.put("cage", (0, 0, z), (.03 * math.sin(t * 23), .05 * math.sin(t * 17), 0)); P.put("trunk", (0, 1.05, z + .12 * abs(math.sin(t * 15))), (.05 * math.sin(t * 19), .06 * math.sin(t * 13), 0)); P.put("cable", (0, 1.4, z + 2.8), (.1, 1.25 * ease(t, T_FALL - .05, T_FALL + .35, 2) + .12 * math.sin(t * 19), 0), (1, 1, 1.15)); inv_fall(P, t, z)
    zc = z + mix(1.0, .75, s); return look((-.6, -8.6, zc + mix(1.8, .2, s)), (-1.42, .5, zc + .35), lens_for(6.75, 9.2), 5.6, (0, .45, zc), .05 * math.sin(t * 11)), light(DAY, DUSK, ss(t, T_FALL + .1, T_CRASH), room=1.3, cage=1.2)
def wreck(P, t, fl=True):
    P.put("cage", (0, 0, .44), (0, -.055, 0)); P.put("trunk", (-.12, .62, .56), (.0, .13, .05)); P.burst(9) if BURST is not None else None
    for i in range(len(P["env"])):      # the wreck cleared its own place: nothing lies inside the trunk or the cage floor
        (p, r, s) = P["env"][i]
        if abs(p[0]) < 1.66 and p[1] > -.42 and p[2] > .15 or abs(p[0]) < 1.75 and p[1] > -2.2 and p[2] > .3: P["env"][i] = ((p[0], p[1], -50), r, s)
def s_crash(t, P):
    wreck(P, t); u = t - T_CRASH; k = ring(t, T_CRASH, .07, 9, 6); P.put("cage", (0, 0, .44 + .05 * abs(ring(t, T_CRASH, 1, 6, 6))), (0, -.055 * ease(t, T_CRASH, T_CRASH + .16), 0)); b = ease(t, T_CRASH, T_CRASH + .2); P.put("trunk", (-.12 * b, mix(1.05, .62, b), .56 + .16 * abs(ring(t, T_CRASH, 1, 3, 5))), (0, .13 * b + .04 * ring(t, T_CRASH, 1, 4, 5), .05 * b))
    for q in range(7): P.put(f"inv{q}", ((-1.72, 1.7, -1.62, 1.8, -1.85, 1.66, -1.7)[q] + .08 * math.sin(t * 3 + q), -.35 - .1 * (q % 3), max(1.0 + .25 * q, 3.3 + .33 * ((q * 3) % 7) - 4.2 * u)), (.6 * math.sin(t * 3.4 + q), .7 * math.sin(t * 2.9 + 2 * q), .6 * math.sin(t * 2.3 + q)), .62)
    return look((-.8, -6.4, 2.35 + k), (-.05, .5, 2.2 + k), lens_for(3.9, 7.2), 5.6, (0, 0, 1)), light(DUSK, room=.25, room0=2.2, fill=.6, spam=mix(3.6, 2.2, ss(t, T_CRASH, T_CRASH + .5)), sky=.16, cage=.12)
LAND = [(.0, -2.0, .55, .1), (-.95, -1.9, .1, -.5), (.95, -1.75, .12, .4), (1.35, -3.0, .1, -.25), (-1.2, -3.1, .1, .2), (.3, -3.6, .1, .7), (-1.5, -2.4, .1, .9)]
def pile(x, y, r):
    e = BURST[-1]; q = e[(abs(e[:, 0] - x) < r) & (abs(e[:, 1] - y) < r)]; return float(np.sort(q[:, 2])[-3:].max()) + .1 if len(q) else .06
def s_invoice(t, P):
    P.burst(9); t1 = W(30) + .05
    for q, (x, y, z, a) in enumerate(LAND):
        td = t1 + [0, -.45, -.25, .28, .5, .75, -.6][q]; u = max(0, td - t); s = min(1, u * 1.6); P.put(f"inv{q}", (x + .55 * math.sin(u * 4.2 + q) * s, y - .1 * s, pile(x, y, .9 if q == 0 else .6) + (.14 if q == 0 else q * .012) + 1.75 * u), (-math.pi / 2 + .5 * math.sin(u * 5 + q) * s + (.10 if q == 0 else .02), .5 * math.sin(u * 4.2 + q + 1) * s, a * (1 + s)), 1.6 if q == 0 else .9)
    k = ss(t, T_INV, T_DARK); return look((-.45 + .3 * k, -5.0, 5.2 - .3 * k), (-.02, -2.05, .3), lens_for(2.35, 5.7), 4, (0, -2, .4)), light(DUSK, room=.3, room0=1.5, fill=1.1, spam=2., sky=.2, cage=.1)
def three_z(i, t): return 8.15 + 6.4 * (1 - ease(t, T_DARK + .12 + i * .19, T_DARK + .95 + i * .19, 3)) + .03 * ring(t, T_DARK + .95 + i * .19, 1, 3, 4)
def s_three(t, P):
    for i in range(3): P.post(i, three_z(i, t), .75, .02 * math.sin(t * 2.6 + i) * (1 - ss(t, T_DARK, T_WARM) * .6))
    k = ss(t, T_DARK + .1, T_WARM); P.sign = "alag"; P["show"] = ["alag"]
    return look((mix(-1.15, -.3, k), -7.4, 9.0), (0, .5, 9.95), lens_for(3.85, 8.1), 5, (0, 1.6, 10)), light(DUSK, DAY, .55 * ss(t, T_DARK, T_WARM), room=mix(.25, 1.1, ss(t, T_DARK + .1, T_DARK + .8)), post=1.6, shaft=mix(.5, 3.4, ss(t, W(38) - .15, W(38) + .25)))
def warm_z(t): return mix(2.6, 15.0, ss(t, T_WARM - .25, T_ROOF + .55))
def s_warm(t, P):
    wreck(P, t); z = warm_z(t); P["env"] = None
    for i in range(3): P.post(i, z + (i - 1) * .55 * (1 - ss(t, T_WARM + 1, T_ROOF + .3)), 1.0, .012 * math.sin(t * 2.2 + i))
    P.put("cage", (0, 0, .1), (0, -.055, 0)); P.put("trunk", (0, 0, -60)); k = ss(t, T_WARM, T_ROOF); L = light(DUSK, DAY, .25 + .75 * k, post=2.5, cage=0)
    for f in range(6): L[f"room{f}"] = .12 + 1.5 * ss(z + 1.6, f * 3, f * 3 + 1.4)
    L["room0"] = .5; return look((1.2, -38, 9.2), (.0, .5, 8.9), lens_for(11.0, 38.5), 11, None), L
TERR = -.06      # in front of the legs of the headframe
def s_roof(t, P):
    z = 15 + .03 * ring(t, T_ROOF + .3, 1, 3, 4) - .5 * (1 - ease(t, T_ROOF - .1, T_ROOF + .4)); P.slats(t, [(-9, 0, 0)])
    for i in range(3): P.post(i, z, TERR, .012 * math.sin(t * 2.4 + i))
    fl = []
    for k in range(26):
        R = random.Random(k); t0 = T_ROOF + .45 + k * .045; u = t - t0; i = k % 3; a = R.uniform(-1, 1); x0 = (i - 1) * 1.13
        fl.append(((x0 + a * 1.9 * u * u + .1 * math.sin(u * 9 + k), TERR - .5 - .7 * ease(u, 0, .25) - .3 * u, z + 1.12 + 1.1 * u + 2.6 * u * u), (1.2 + .5 * math.sin(u * 13 + k), .4 * math.sin(u * 7 + k), a * 1.2 * u), min(1, .55 + 1.5 * u) * .8) if u > 0 else ((0, 0, -80), (0, 0, 0), 1))
    P["fly"] = fl; e = ease(t, T_REPLY - .26, T_REPLY + .10, 3); w = ring(t, T_REPLY + .05, .06, 3, 3.5)
    P.put("reply", mv((0, TERR - .6, z + 1.15), (-.5, -2.35, 18.2), e) if e > 0 else (0, 0, -90), (mix(-1.2, .06, e), w * .5 + .025 * math.sin(t * 2.3), (1 - e) * 1.6 + w), mix(.3, 1.62, e))
    return look((.9 - .5 * ss(t, T_ROOF, T_BOARD), -11.6, 15.6), (-1.18, .3, 16.75), lens_for(mix(6.7, 6.4, ss(t, T_ROOF, T_BOARD)), 12.1), 4, mv((0, .5, 16), (0, -2.3, 16.3), e)), light(DAY, post=1.6, board=0, room=.9)
def mail(t, t1, n=26, gap=.115):
    """replies keep leaving the shops, out to the right, under the words"""
    fl = []
    for k in range(n):
        R = random.Random(k + 50); u = t - t1 - k * gap; i = k % 3; a = R.uniform(-.4, 1)
        fl.append((((i - 1) * 1.13 + a * .9 * u + 1.5 * u * u, TERR - .5 - .9 * ease(u, 0, .25) - .9 * u, 15 + 1.12 + 1.15 * u + .25 * math.sin(u * 5 + k) * min(1, u * 3)), (1.25 + .4 * math.sin(u * 8 + k), .35 * math.sin(u * 6 + k), .5 * a * u), min(1, .55 + 1.5 * u) * .8) if u > 0 else ((0, 0, -80), (0, 0, 0), 1))
    return fl
def s_board(t, P):
    P["fly"] = mail(t, W(48))
    P.slats(t, [(W(47) - .16, 2, 3)]); k = ss(t, T_BOARD - .2, T_FREE + .2); [P.post(i, 15, TERR, .01 * math.sin(t * 2 + i)) for i in range(3)]
    return look((mix(-6.5, -2.6, k), mix(-15, -17.5, k), mix(15.4, 17.4, k)), (mix(-.4, 0, k), 2.6, mix(20.2, 20.9, k)), lens_for(mix(9.3, 9.0, k), 20), 8, (0, 3, 21)), light(DAY, board=ease(t, W(47) + .3, W(47) + .9) * .9, post=2, blank=(2,))
def s_offer(t, P):
    P["fly"] = mail(t, W(58) + .2)
    P.slats(t, [(W(54) - .22, 0, 1), (W(58) - .34, 1, 2)]); [P.post(i, 15, TERR, .015 * math.sin(t * 2 + i)) for i in range(3)]; k = ss(t, T_FREE, N / FPS + .5)
    return look((mix(15.4, 14.0, k), mix(-13.6, -14.6, k), 18.9), (.05, 3, mix(21.45, 21.6, k)), lens_for(mix(8.35, 7.6, k), 22.8), 9, (0, 3, 22)), light(DAY, board=mix(.9, 1.25, ss(t, W(58), W(62))), sun=mix(1, .75, k), room=1, post=2.2, blank=())
FN = {n: globals()["s_" + n] for n in SHOT}

def setup(scale, spp):
    global BURST; BURST = np.load("/opt/work/burst.npy") if pathlib.Path("/opt/work/burst.npy").exists() else None
    O = g.build(); s = bpy.context.scene; s.render.engine = "CYCLES"; c = s.cycles; c.device = "CPU"; c.samples = spp; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.denoising_input_passes = "RGB_ALBEDO_NORMAL"; c.denoising_prefilter = "FAST"
    c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transparent_max_bounces = 6; c.transmission_bounces = 1; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.sample_clamp_direct = 12; c.use_light_tree = True; c.seed = 3; c.blur_glossy = 1
    s.render.resolution_x, s.render.resolution_y = 1080, 1920; s.render.resolution_percentage = int(scale * 100); s.render.fps = 30; s.render.use_motion_blur = True; s.render.motion_blur_shutter = .45; s.view_settings.view_transform = "Khronos PBR Neutral"; s.render.image_settings.file_format = "PNG"; s.render.image_settings.compression = 30; s.render.threads_mode = "AUTO"
    Pose.F = [tuple(O[f"flag{k}"].location) for k in range(34)]; HOME.update({k: tuple(o.location) for k, o in O.items() if hasattr(o, "location")})
    m = g.paint("mural", (1, .9, .62), .6, chip=.35)
    o = empty = g.empty("alag", (0, 0, 0)); g.text("ALAG", 2.95, 1.12, m, (0, 3.52, 12.25), "big", .01, parent=o); g.text("DOMAINS", 2.95, 1.12, m, (0, 3.52, 10.92), "big", .01, parent=o)
    return O, s
HOME = {}
MOVE = ["cage", "bundle", "trunk", "reply", "needle", "cable"] + [f"{a}{i}" for i in range(3) for a in ("post", "cable")] + [f"inv{k}" for k in range(7)]
def tree(o): return [o] + [q for c in o.children for q in tree(c)]
def bake(O, name, frames, ov=1):
    """poses of these frames as linear keys, one frame of margin on both sides so blur is right at cuts"""
    fn = FN[name]; times = sorted({f + d for f in frames for d in (-1, 0, 1)}); used = set()
    objs = [o for o in bpy.data.objects if o.animation_data]
    for o in objs: o.animation_data_clear()
    for a in (bpy.data.actions): bpy.data.actions.remove(a)
    for m in bpy.data.shape_keys: m.animation_data_clear()
    bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"
    def key(o, p, r, sc, f, still=False):
        if p is not None: o.location = p
        if isinstance(r, Quaternion): o.rotation_mode = "QUATERNION"; o.rotation_quaternion = r
        else: o.rotation_mode = "XYZ"; o.rotation_euler = r
        o.scale = (sc,) * 3 if isinstance(sc, (int, float)) else sc
        for c in ("location", "rotation_quaternion" if isinstance(r, Quaternion) else "rotation_euler", "scale"): o.keyframe_insert(c, frame=f)
    cam = O["cam"]; lights = {}
    for f in times:
        P = Pose(); c, L = fn(f / FPS, P); P.flags(f / FPS)
        if name in ("three", "ride", "fall") : pass
        for k, v in P.items():
            if k in ("env", "fly"):
                if v: used.add(k); [key(o, *q, f) for o, q in zip(O[k], v)]
            elif k == "show": used.update(v)
            else:
                used.add(k); key(O[k], v[0], v[1], v[2], f)
                if len(v) > 3: sk = O[k].data.shape_keys.key_blocks["c"]; sk.slider_max = 2; sk.value = v[3]; sk.keyframe_insert("value", frame=f)
        at, to = Vector(c["at"]), Vector(c["to"]); q = (to - at).to_track_quat("-Z", "Y").to_euler(); q.rotate_axis("Z", c["roll"]); cam.location = at; cam.rotation_euler = q; d = cam.data; d.lens = c["lens"] / ov; fwd = (to - at).normalized(); d.dof.focus_distance = max(.2, (Vector(c["focus"]) - at).dot(fwd)); d.dof.aperture_fstop = c["fs"] / FST
        cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f); d.keyframe_insert("lens", frame=f); d.dof.keyframe_insert("focus_distance", frame=f); lights[f] = L
    for k in MOVE + ["alag"]:
        for o in tree(O[k]): o.hide_render = k not in used
    for k in ("env", "fly"): [setattr(o, "hide_render", k not in used) for o in O[k]]
    if "bundle" in used or "listboard" in used: pass
    for n, q in enumerate(O): 
        if n and q.startswith("strand"): O[q].hide_render = name != "fray"
    O["spam"].hide_render = name in ("warm", "three")
    return lights
FST = 6.0    # the set is as big as a house; the lens behaves as if it were a big model, so depth shows
def apply_light(O, L):
    tier = lambda n: L.get(n, L["room"]) if n.startswith("room") else L.get(n, L["post"] if n.startswith("post") else {"dial": 0, "dialred": 0}.get(n, L.get(n, 1)))
    for n, ls in g.LAMP.items():
        for d, p in ls: d.energy = p * tier(n)
    for n, (s, p) in g.GLOW.items():
        k = L.get("room" + n[4:], L["room"]) if n.startswith("bulb") else {"cagebulb": L["cage"], "spamword": L["spam"], "fest": .4 + .5 * L["room"]}.get(n, L["post"] if n.startswith("window") else 1); s.default_value = p * k
    for k in range(3): O[f"blank:board{k}"].default_value = float(k in L["blank"])
    O["sky"].default_value = L["sky"]; O["skytint"].default_value = (*L["tint"], 1); O["skyrot"].default_value = (0, 0, L.get("skyrot", 2.2))
KEYS = dict(list=4, dial=[*range(0, 14), 17, 25], spam=[0, 2, 4, 7, 10, 14, 17, 20, 24, 28, 32, 35], ride=8, almost=2, top=3, fall=[0, 5, 7, 8, 10, 12, 15, 20, 25, 30, 35], crash=[0, 3, 7, 12, 15, 18, 22, 25, 29, 32], invoice=[0, 9, 18, 27, 36, 45, 54], three=[0, 8, 16, 26, 36, 46, 54, 83], warm=7, roof=[0, 10, 17, 23, 29, 34, 40, 48, 65], board=[0, 8, 12, 16, 21, 28, 35, 42, 49, 56, 63, 70, 77, 84, 89], offer=[0, 6, 10, 14, 19, 26, 46, 50, 54, 59, 66, 73, 80, 87, 94, 101, 108, 115, 122, 130, 138])
def keys(n):
    """frames of a shot that are really traced"""
    a, b = SHOT[n]; k = KEYS.get(n, 0)
    if isinstance(k, int): return sorted({a + int(round(i * (b - 1 - a) / max(1, k - 1))) for i in range(k)}) if k else []
    return [min(b - 1, a + i) for i in k]
OVER = 1.10     # keys see a little more than the frame, so moving cameras find light at the border
def main(a):
    val = lambda k, d: type(d)(a[a.index(k) + 1]) if k in a else d
    scale, spp, out = val("--scale", 1.), val("--spp", 10), pathlib.Path(val("--out", "/opt/work/keys")); out.mkdir(parents=True, exist_ok=True); names = list(SHOT) if a[0] == "all" else a[0].split(",")
    O, s = setup(scale, spp); r = s.render; r.use_motion_blur = False; s.camera.data.dof.use_dof = False; r.image_settings.file_format = "OPEN_EXR"; r.image_settings.color_depth = "16"; r.image_settings.color_mode = "RGB"; r.resolution_x, r.resolution_y = int(1080 * OVER), int(1920 * OVER)
    if not (out / "geo.npz").exists() or "--geo" in a: export(O, out / "geo.npz")
    if "--only" in a: only = {int(q) for q in val("--only", "").split(",")}
    else: only = None
    for n in names:
        if n == "fray":      # a short shot that is all hair: traced frame by frame, with its own lens and blur
            r.use_motion_blur = True; s.camera.data.dof.use_dof = True; r.resolution_x, r.resolution_y = 1080, 1920; fs = list(range(*SHOT[n])); ov = 1
        else: r.use_motion_blur = False; s.camera.data.dof.use_dof = False; r.resolution_x, r.resolution_y = int(1080 * OVER), int(1920 * OVER); fs = keys(n); ov = OVER
        fs = [f for f in fs if (only is None or f in only) and not (out / f"{n}_{f:04d}.exr").exists()][::val("--step", 1)]
        if not fs: continue
        L = bake(O, n, fs, ov)
        own = {o.name for k in MOVE + ["alag"] for o in tree(O[k])} | {o.name for k in ("env", "fly") for o in O[k]} | {o.name for k, o in O.items() if k.startswith("strand")}
        for o in bpy.data.objects:      # what this shot can never see costs nothing
            if o.type == "LIGHT" or o.name in own or o is O["spam"]: continue
            o.hide_render = n == "fray" or (n in ("dial", "almost")) != (40 < o.matrix_world.translation.x < 60)      # the rope hangs before nothing but sky
        for f in fs:
            t = time.time(); s.cycles.samples = max(1, spp - (n in ("dial", "almost", "top", "roof", "board", "offer"))) if n != "fray" else spp + 2; s.frame_set(f); apply_light(O, L[f]); tmp = out / f"tmp{os.getpid()}.exr"; r.filepath = str(tmp); bpy.ops.render.render(write_still=True); tmp.rename(out / f"{n}_{f:04d}.exr"); print(f"KEY {f} {n} {time.time() - t:.1f}s", flush=True)
def export(O, path):
    """triangles of everything, grouped by the thing that carries them, for the light projector"""
    dyn = {id(o): k for k, o in O.items() if isinstance(o, bpy.types.Object) and k not in ("cam",) and not k.startswith(("lamp", "wheel", "dialc", "spam", "strand"))}
    for k in ("env", "fly"): dyn.update({id(o): f"{k}{i}" for i, o in enumerate(O[k])})
    names = {bpy.data.objects[o.name].as_pointer(): dyn[id(o)] for v in O.values() for o in (v if isinstance(v, list) else [v]) if isinstance(o, bpy.types.Object) and id(o) in dyn}
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); out = {}; skip = {o.name for k, o in O.items() if k.startswith("strand")}
    for o in bpy.data.objects:
        if o.type not in ("MESH", "CURVE") or o.name in skip: continue
        a = o
        while a is not None and a.as_pointer() not in names: a = a.parent
        g_ = names[a.as_pointer()] if a else "static"
        if g_.startswith(("env", "fly")) and g_ != "env0": continue
        e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); n = len(me.vertices); v = np.zeros(n * 3, "f4"); me.vertices.foreach_get("co", v); v = v.reshape(-1, 3); t = np.zeros(len(me.loop_triangles) * 3, "i4"); me.loop_triangles.foreach_get("vertices", t)
        M = np.array(a.matrix_world.inverted() @ o.matrix_world if a else o.matrix_world, "f4"); v = v @ M[:3, :3].T + M[:3, 3]; out.setdefault(g_, []).append(v[t]); e.to_mesh_clear()
    out = {k: np.concatenate(v).astype("f4") for k, v in out.items()}; np.savez(path, home=json.dumps({k: tuple(O[k].location) for k in out if k in O}), **out); print("GEO", {k: len(v) // 3 for k, v in out.items() if len(v) > 9000})
if __name__ == "__main__":
    if len(sys.argv) < 2: print({k: (v, round((v[1] - v[0]) / 30, 2)) for k, v in SHOT.items()}, "keys", sum(len(keys(n)) for n in SHOT))
    else: main(sys.argv[1:])
