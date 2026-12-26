"""Film A: one suitcase carries everything. The scanner finds out, the four small ones pass."""
import math

import numpy as np

RED, TEAL = (0.42, 0.012, 0.016), (0.015, 0.17, 0.16)
SIXES = [(0.42, 0.18, 0.02), (0.015, 0.17, 0.16), (0.03, 0.08, 0.26), (0.30, 0.03, 0.07)]


def heap(sc, case, n, seed, box=(0.17, 0.085, 0.09, 0.62), size=0.155, turn=(18, 50, 32), jam=1.0):
    """a pile of letters thrown into a case"""
    r = np.random.default_rng(seed)
    out = []
    for i in range(n):
        at = (r.uniform(-box[0], box[0]), r.uniform(-box[1], box[1]), r.uniform(box[2], box[3]))
        out.append(sc.add("envelope", parent=case, seed=i % 4, w=size, h=size * 0.68, at=at, rot=(r.uniform(-1, 1) * turn[0], r.uniform(-1, 1) * turn[1], r.uniform(-1, 1) * turn[2]), real=False))
    return out


def junk(sc, case, real=False):
    k = dict(parent=case, real=real)
    return [sc.add("clock", at=(-0.155, 0.04, 0.115), rot=(0, 12, 20), **k), sc.add("keys", at=(0.15, -0.06, 0.60), rot=(0, 30, 10), **k), sc.add("bottle", at=(0.18, 0.05, 0.10), rot=(0, -9, 0), **k),
            sc.add("lock", at=(0.10, 0.06, 0.12), rot=(0, -25, 0), **k), sc.add("bulb", at=(-0.17, 0.05, 0.54), rot=(0, 40, 0), **k)]


def lane(sc, x0=-1.0, x1=1.0, step=0.115):
    """the rollers under the belt and its rails, as the rays see them"""
    for i in range(int((x1 - x0) / step) + 1):
        sc.add("roller", at=(x0 + step * i, 0, -0.045), real=False)
    for y in (-0.31, 0.31):
        sc.add("box", at=((x0 + x1) / 2, y, -0.075), w=x1 - x0, d=0.012, h=0.055, matter="metal", solid=60, r=0.003, real=False)


def film(f):
    w = f.word
    f.voice(at=0.25)
    f.duration = 28.8
    cut = dict(roll=1.40, copy=3.33, desk=5.43, dive=8.10, pack=10.0, one=12.13, spam=14.30, four=16.33, warm=18.97, clear=20.80, offer=24.0)

    # ---------- hook: the case half in light, half in x-ray; NAHI drops in
    s = f.scene("hook", place="hall", theme="night")
    s.light(0, 0, key=0.9, house=0.7, window=1.0, tunnel=0.5, alarm=0.0, clear=0.0, monitor=0.5)
    case = s.add("suitcase", color=RED, at=(-1.72, 0, 0))
    s.add("word", text="REPLY", height=0.165, depth=0.05, width=0.37, at=(-0.035, -0.02, 0.47), parent=case, real=False)
    nahi = s.add("word", text="NAHI", height=0.175, depth=0.05, width=0.37, at=(-0.035, -0.02, 0.95), parent=case, real=False)
    t = w("nahi")
    s.move(nahi, t - 0.16, t + 0.06, at=(-0.035, -0.02, 0.275), ease="fall")
    s.show(nahi, 0, False)
    s.show(nahi, t - 0.16, True)
    lane(s, -3.0, -0.8)
    s.wobble(nahi, t + 0.06, (0, 4, 0), 4, 0.16)
    s.tint(nahi, t, t + 0.12, "alarm", 0.9)
    for i, e in enumerate(heap(s, case, 9, 4, (0.17, 0.08, 0.09, 0.24))):
        s.wobble(e, t + 0.06 + 0.008 * i, (0, 7 * (-1) ** i, 0), 3.2, 0.25)
    junk(s, case)
    f.shot("hook", 0, "split", s, f.cam((-1.62, -1.45, 0.47), (-1.71, 0, 0.345), 36.5), still=True, inside=[case], mood="positive", power=1.0,
           scan=[(0, -1.562), (0.70, -1.54, "linear"), (1.36, -1.18, "in")], z=(0, 0.8), aperture=16)
    f.key("REPLY", 0.1, 1.4, s.things[1])
    f.key("NAHI", t + 0.1, 1.4, nahi)
    f.event("scan", 0.0, 0.9)
    f.event("steel", t + 0.05, 0.4, 1)
    f.event("thump", t + 0.06, 0, -2)

    # ---------- into the machine
    s = f.scene("roll", place="hall", theme="night")
    s.light(0, 0, key=0.85, house=0.55, window=1.0, tunnel=1.0, alarm=0.0, clear=0.0, monitor=0.4)
    a, b = cut["roll"], cut["copy"]
    case = s.add("suitcase", color=RED, at=(-2.02, 0, 0), handle=0.0)
    s.add("tag", text="WILLOWRIG", parent=case, at=(-0.06, -0.172, 0.735), rot=(2, 6, 0), name="tag", w=0.20, h=0.085, size=0.42)
    s.ride(case, a - 0.4, b + 0.5, 1.75, "linear")
    s.wobble(case, a + 0.1, (0, 0.6, 0), 5, 0.6)
    f.shot("roll", a, "trace", s, f.path([(0, (-2.75, -1.02, 0.17), (-1.75, 0.02, 0.42), 47, -2), (0.55, (-1.95, -0.98, 0.22), (-1.18, 0.05, 0.42), 45, 0), (1, (-1.62, -0.80, 0.30), (-0.78, 0.08, 0.45), 45, 1)], how="inout"), aperture=9)
    f.event("belt", a, b - a, -2)
    f.event("roll", a, b - a, -3)
    f.event("curtain", a + 0.85, 0.9, 2)

    # ---------- COPY is fine
    s = f.scene("copy")
    a, b = cut["copy"], cut["desk"]
    env = s.add("envelope", w=0.46, h=0.46, lines=6, at=(0, 0, 0), rot=(0, -5, 0))
    s.add("envelope", w=0.30, h=0.21, at=(-0.20, 0.30, 0.42), rot=(6, 24, 14), seed=2)
    s.add("envelope", w=0.30, h=0.21, at=(0.20, 0.36, -0.10), rot=(-8, -20, -10), seed=1)
    s.add("gear", r=0.075, at=(0.17, 0.25, 0.47), rot=(0, 0, 12)).drive = lambda t: {"rot": (0, 40 * t, 0)}
    s.add("gear", r=0.05, teeth=12, at=(0.275, 0.25, 0.545), rot=(0, 0, 12)).drive = lambda t: {"rot": (0, -60 * t, 0)}
    s.add("spring", r=0.022, wire=0.003, length=0.30, turns=11, at=(-0.24, 0.18, -0.12))
    c = s.add("word", text="COPY", height=0.155, depth=0.05, width=0.40, at=(0, -0.05, 0.235))
    fit = s.add("word", text="FIT", height=0.175, depth=0.05, width=0.36, at=(0, -0.05, 0.62))
    t = w("fit")
    s.show(fit, 0, False)
    s.show(fit, t - 0.14, True)
    s.move(fit, t - 0.14, t + 0.06, at=(0, -0.05, 0.035), ease="fall")
    s.wobble(fit, t + 0.06, (0, 3, 0), 4, 0.15)
    for x in (c, fit):
        s.tint(x, t + 0.04, t + 0.24, "good", 1.0)
    f.shot("copy", a, "xray", s, f.path([(0, (-0.62, -1.05, 0.50), (-0.01, 0, 0.23), 25), (0.6, (0.10, -1.22, 0.30), (0, 0, 0.165), 25), (1, (0.22, -1.20, 0.27), (0, 0, 0.165), 24.4)], how="out"),
           scan=[(a - 0.03, -0.10), (a + 0.42, 0.60, "inout")], keep=-1)
    f.key("COPY", a + 0.45, b, c)
    f.key("FIT", t + 0.08, b, fit)
    f.event("reveal", a, 0.5, 2)
    f.event("tick", w("bilkul"))
    f.event("thump", t + 0.06, 0, -6)
    f.event("clear", t + 0.10, 0, -3)

    # ---------- the desk: something is wrong
    inside = f.scene("inside")
    lane(inside)
    case = inside.add("suitcase", color=RED)
    stuff = heap(inside, case, 20, 11, (0.16, 0.09, 0.10, 0.62)) + junk(inside, case)
    eye = np.array([0.0, -0.78, 0.43])                                  # the only place from which the scrap reads DOMAIN
    n = 18
    r = np.random.default_rng(5)
    t = w(("domain", 1))
    lock_at = t + 0.06
    sh = []
    inside.tint(case, lock_at, lock_at + 0.14, "alarm", 1.0, density=0.34)
    for e in stuff:                                                     # everything else steps back
        inside.tint(e, lock_at - 0.12, lock_at + 0.10, None, 0, density=0.30)
    for i in range(n):
        p = inside.add("shards", text="DOMAIN", height=0.155, depth=0.022, width=0.385, eye=tuple(eye), base=(0, 0, 0.405), pieces=6, spread=(0.80, 1.17), one=i, real=False)
        p.at = p.at + np.array([r.uniform(-.03, .03), r.uniform(-.02, .02), r.uniform(-.05, .05)])
        inside.move(p, lock_at - 0.75, lock_at - 0.01, at=(0, 0, 0), ease="inout")
        inside.tint(p, lock_at, lock_at + 0.14, "alarm", 1.0, density=1.25)
        sh.append(p)
    s = f.scene("desk", place="hall", theme="night")
    a, b = cut["desk"], cut["dive"]
    ruko = w("ruko")
    s.light(0, 0, key=0.35, house=0.35, window=1.0, tunnel=0.5, alarm=0.0, clear=0.0, monitor=1.0)
    s.light(ruko + 0.05, 0.10, alarm=1.0, house=0.15, key=0.2)
    lead = (-0.13, -1.95, 0.62), (0.0, 0, 0.42), 23
    f.feed(s, "monitor", inside, f.path([(0, (0.95, -1.95, 0.60), (0.90, 0, 0.42), 23), (1, *lead)], how="out"), cam_from=a - 0.2, cam_to=ruko + 0.06, size=(1080, 1920))
    m, nrm = np.array([-1.92, -1.904, 0.70]), np.array([math.sin(math.radians(8)), -math.cos(math.radians(8)), 0])     # the monitor of the hall
    full = 0.29 / math.tan(math.radians(20))                            # from here the screen fills the picture exactly
    f.shot("desk", a, "trace", s, f.path([(0, (-2.72, -3.62, 0.98), (-1.72, -1.6, 0.64), 47, 0), (0.42, (-2.35, -3.28, 0.86), (-1.80, -1.8, 0.67), 45, 0), (1, tuple(m + nrm * full), tuple(m), 40, 0)], how="inout"), plates=9, more_plates=[208 / 30, 217 / 30], lit=[(ruko + 0.05, 0), (ruko + 0.12, 1), (b, 1)])
    across, up = np.array([math.cos(math.radians(8)), math.sin(math.radians(8)), 0]) * 0.29, np.array([0, 0, 0.29 * 16 / 9])
    s.screens["monitor"]["corners"] = [tuple(m + p) for p in (up - across, up + across, across - up, -across - up)]
    f.event("belt", a, ruko - a, -4)
    f.event("tick", w("problem"), 0, -2)
    f.event("belt_stop", ruko + 0.03, 0, 2)
    f.event("lamp", ruko + 0.06)
    f.event("alarm", ruko + 0.30, 0.7, -3)

    # ---------- the dive: scrap that lines up to one word
    a, b = cut["dive"], cut["pack"]
    f.shot("dive", a, "xray", inside, f.path([(0, *lead, 0), (0.45, (0.30, -1.02, 0.60), (0.02, 0, 0.44), 38, 5), (1, tuple(eye), (0, 0, 0.36), 34, 0)], how="inout"), cam_to=lock_at,
           mood=[(lock_at - 0.12, 0), (lock_at + 0.16, 1)], glow=1.1)
    f.key("DOMAIN", lock_at + 0.05, b, box=(130, 640, 950, 1000))
    f.kick(lock_at, 0.8)
    f.event("whoosh", a + 0.45, 0.8)
    f.event("align", lock_at, 0.8, 2)
    f.event("thump", lock_at, 0, 0)

    # ---------- everything goes into the one case
    s = f.scene("pack")
    lane(s)
    a, b = cut["pack"], cut["one"]
    case = s.add("suitcase", color=RED)
    for e in heap(s, case, 10, 21, (0.17, 0.09, 0.08, 0.20)):
        s.tint(e, 0, 0.01, None, 0, density=0.32)
    s.tint(case, 0, 0.01, "alarm", 1.0, density=0.34)
    lines = [("COLD", 0.115, w(("cold", 1)), 0.206), ("EMAIL", 0.115, w(("cold", 1)), 0.076), ("INVOICE", 0.145, w("invoices"), 0.375)]
    for k, (txt, h, t, z) in enumerate(lines):
        th = s.add("word", text=txt, height=h, depth=0.055, width=0.41, at=(0, -0.03, 1.05 + z))
        t = max(t, a + 0.16)
        s.move(th, t - 0.17, t + 0.06, at=(0, -0.03, z), ease="fall")
        s.wobble(th, t + 0.06, (0, 3 * (-1) ** k, 0), 4, 0.14)
        s.show(th, 0, False)
        s.show(th, t - 0.17, True)
        f.key(txt, t + 0.1, b, th)
        f.event("steel", t + 0.05, 0.3, 0)
        f.event("thump", t + 0.06, 0, -3 + k)
        f.kick(t + 0.06, 0.5 + 0.3 * k)
    r = np.random.default_rng(8)
    for i in range(16):
        t = a + 0.05 + i * 0.115
        inv = i % 3 == 2
        e = s.add("invoice" if inv else "envelope", at=(r.uniform(-.14, .14), r.uniform(0.02, .09), 1.15), rot=(r.uniform(-20, 20), r.uniform(-60, 60), 0), **(dict(w=0.12, h=0.16, text="") if inv else dict(w=0.16, h=0.11, seed=i % 4)))
        s.tint(e, 0, 0.01, None, 0, density=0.42)
        s.move(e, t - 0.1, t + 0.35, at=(r.uniform(-.17, .17), r.uniform(0.02, .09), 0.18 + 0.45 * i / 16), rot=(r.uniform(-20, 20), r.uniform(-40, 40), 0), ease="fall")
    f.shot("pack", a, "xray", s, f.path([(0, (-0.42, -1.22, 0.74), (0, 0, 0.205), 27, -3), (1, (0.20, -1.24, 0.42), (0, 0, 0.185), 25.0, 1)], how="out"), mood="negative")

    # ---------- one lock holds it all, until it does not
    s = f.scene("one")
    a, b = cut["one"], cut["spam"]
    snap = b - 0.42
    lock = s.add("lock", scale=4.6, at=(0, 0, 0))
    s.tint(lock, 0, 0.01, None, 0, density=0.10)
    ek = s.add("word", text="EK HI", height=0.105, depth=0.03, width=0.30, at=(0, -0.09, 0.143), density=130)
    dm = s.add("word", text="DOMAIN", height=0.105, depth=0.03, width=0.30, at=(0, -0.09, 0.022), density=130)
    for x in (ek, dm):
        s.tint(x, 0, 0.01, "alarm", 1.0)
    s.tint(s.add("suitcase", scale=1.75, at=(0, 0.35, -0.50)), 0, 0.01, "alarm", 1.0, density=0.26)
    r = np.random.default_rng(12)
    for i in range(9):
        q = math.radians(-62 + 124 * i / 8)
        p = [(0.03 * math.sin(q), 0, 0.455), (0.22 * math.sin(q), 0.02 * (i % 3 - 1), 0.42 + 0.16 * math.cos(q)), (0.75 * math.sin(q), 0.08 * (i % 3 - 1), 0.42 + 0.60 * math.cos(q))]
        s.add("cable", points=tuple(p), r=0.005)
    everything = [s.add("envelope" if i % 4 else "invoice", at=(0.52 * math.sin(q) + 0.05 * r.uniform(-1, 1), 0.1 * r.uniform(-1, 1), 0.36 + 0.44 * math.cos(q) + 0.05 * r.uniform(-1, 1)), rot=(r.uniform(-25, 25), r.uniform(-50, 50), 0),
                  **(dict(w=0.21, h=0.145, seed=i % 4) if i % 4 else dict(w=0.14, h=0.19, text=""))) for i, q in enumerate(np.linspace(-1.35, 1.35, 22))]
    shake = lambda k, a=a: (lambda t: {"rot": (0, (0.25 + 1.5 * max(0, (t - a) / (snap - a)) ** 2) * math.sin(t * 61 + k) * (t < snap), 0)})  # noqa: E731
    for i, x in enumerate(s.things):
        x.drive = shake(0 if i < 3 else i)
    for i, e in enumerate(everything):
        to = (r.uniform(-.24, .24), r.uniform(-.55, -.15), r.uniform(-.25, .42))    # the whole load comes down at the lens
        s.move(e, snap + 0.008 * i, snap + 0.46 + 0.01 * i, at=to, rot=tuple(r.uniform(-120, 120, 3)), ease="linear")
    for x in (lock, ek, dm):
        s.move(x, snap, snap + 0.45, by=(0, 0, -0.75), ease="fall")
    f.shot("one", a, "xray", s, f.path([(0, (0.62, -1.00, -0.32), (0.02, 0, 0.16), 31, 5), (1, (-0.22, -1.02, -0.16), (0, 0, 0.115), 27, 0)], how="soft"), mood="negative", glow=0.9)
    f.key("EK HI", a + 0.3, snap, ek)
    f.key("DOMAIN", a + 0.3, snap, dm)
    f.event("latch", snap - 1.1, 1.1, 2)
    f.event("burst", snap, 0.6, 1)

    # ---------- SPAM, for real
    s = f.scene("spam", place="hall", theme="night")
    s.light(0, 0, key=0.55, house=0.15, window=0.8, tunnel=0.2, alarm=1.0, clear=0.0, monitor=0.0)
    a, b = cut["spam"], cut["four"]
    t = w("spam") - 0.03
    s.add("word", text="SPAM", height=0.36, depth=0.012, width=0.92, at=(3.55, -0.655, -0.545), look=("emit", (1.0, 0.86, 0.78), 0.9), bevel=0.0)
    case = s.add("suitcase", color=RED, at=(1.95, 0, 0))
    moving = [case]
    s.move(case, a - 0.3, t - 0.42, at=(2.58, 0, 0.0), rot=(0, 4, 0), ease="linear")
    s.move(case, t - 0.42, t, at=(3.30, 0, -0.50), rot=(0, 30, 0), ease="fall")
    s.wobble(case, t, (0, 5, 2), 3.4, 0.16)
    r = np.random.default_rng(2)
    for i in range(20):                                                 # what lies there already
        s.add("envelope", at=(3.55 + r.uniform(-.42, .42), r.uniform(-.5, .5), -0.34 + 0.24 * r.random()), rot=(90 + r.uniform(-35, 35), r.uniform(-30, 30), r.uniform(0, 180)), seed=i % 4, letter=False)
    for i in range(16):                                                 # thrown up by the blow
        x, y = 3.55 + r.uniform(-.35, .35), r.uniform(-.45, .3)
        top, tt = r.uniform(0.15, 0.75), r.uniform(0.32, 0.55)
        e = s.add("envelope", at=(x, y, -0.35), rot=tuple(r.uniform(-60, 60, 3)), seed=i % 4, letter=False)
        moving.append(e)
        dx, sp = r.uniform(-.35, .35), r.uniform(-420, 420, 3)
        e.drive = (lambda tt, top, dx, sp, t: (lambda q: (lambda u: {"at": (dx * u, -0.1 * u, top * 4 * u * (1 - u)), "rot": tuple(sp * u * 0.6)})(min(1, max(0, (q - t) / (2 * tt))))))(tt, top + 0.45, dx, sp, t)
    f.shot("spam", a, "trace", s, f.cam((3.40, -3.10, 0.11), (3.505, 0, -0.235), 28), aperture=8, crop=moving)
    f.key("SPAM", t, b, s.things[0])
    f.kick(t, 1.6)
    f.event("slide", a, t - 0.4 - a, 0)
    f.event("bin", t, 0, 2)
    f.event("thump", t, 0, -3)
    f.event("burst", t + 0.05, 0.6, -3)

    # ---------- four small cases, each its own domain
    s = f.scene("four")
    a, b = cut["four"], cut["warm"]
    t = w("alag")
    for i, ch in enumerate("ALAG"):
        x = -0.51 + 0.34 * i
        k = s.add("suitcase", at=(x - 2.5 - 0.25 * (3 - i), 0, 0), w=0.315, h=0.60, d=0.22, ribs=6, color=SIXES[i])
        s.move(k, a - 0.25 + 0.12 * (3 - i), t - 0.22 + 0.10 * (3 - i), at=(x, 0, 0), ease="out")
        ch_ = s.add("word", text=ch, height=0.30, depth=0.05, width=0.205, at=(0, -0.03, 0.26), parent=k)
        s.tint(ch_, t + 0.05 * i, t + 0.05 * i + 0.15, "good", 1.0)
        f.key("ALAG", t + 0.2, b, ch_)
        for j in range(4):
            s.add("envelope", parent=k, w=0.21, h=0.13, at=(0, 0.05 - 0.02 * j, 0.095), seed=j)
        f.event("tick", t + 0.05 * i, 0, -2, -0.6 + 0.4 * i)
    lane(s, -2.6, 1.6, 0.14)
    for z, d, sp in ((0.98, 0.9, 0.16), (-1.22, 0.5, -0.12)):           # calm traffic on other lanes, pale
        for i in range(20):
            s.tint(s.add("roller", at=(-2.4 + 0.24 * i, d, z - 0.045)), 0, 0.01, None, 0, density=0.35)
        for y in (-0.31, 0.31):
            s.tint(s.add("box", at=(0, d + y, z - 0.075), w=5.0, d=0.012, h=0.055, matter="metal", solid=60), 0, 0.01, None, 0, density=0.35)
        for i in range(5):
            k = s.add("suitcase", at=(-2.0 + 0.95 * i, d, z), w=0.40, h=0.54, d=0.22, ribs=7)
            k.drive = lambda t, a=a, sp=sp: {"at": (sp * (t - a), 0, 0)}
            s.tint(k, 0, 0.01, None, 0, density=0.35)
    dom = s.add("word", text="DOMAINS", height=0.235, depth=0.05, width=1.20, at=(0, -0.03, -0.75))
    td = w("domains")
    s.show(dom, 0, False)
    s.show(dom, td - 0.18, True)
    s.move(dom, td - 0.18, td + 0.04, at=(0, -0.03, -0.42), ease="out")
    s.tint(dom, 0, 0.01, "good", 1.0)
    f.key("DOMAINS", td + 0.1, b, dom)
    f.event("steel", td, 0.3, -2)
    f.shot("four", a, "xray", s, f.path([(0, (-1.75, -1.35, 0.62), (-0.95, 0, 0.20), 44, 3), (0.62, (0.18, -1.95, 0.55), (0.02, 0, -0.02), 42, 0), (1, (0.30, -1.97, 0.48), (0.02, 0, -0.03), 41.7, 0)], how="inout"), cam_to=t + 0.45)
    f.event("whoosh", a + 0.4, 0.7, -3)
    f.event("roll", a, t - a, 0)
    f.event("clear", t + 0.25, 0, -4)

    # ---------- slowly warm
    s = f.scene("warm")
    a, b = cut["warm"], cut["clear"]
    s.add("coil", r=0.085, wire=0.009, length=0.62, turns=9, at=(-0.31, 0.05, 0.585), rot=(0, 90, 0))
    s.add("suitcase", scale=1.55, at=(0, 0.25, -0.42), ribs=9)
    for i, (x, z, q, n) in enumerate(((-0.24, -0.17, 0.105, 22), (-0.055, -0.105, 0.082, 17), (0.12, -0.18, 0.100, 21))):
        g = s.add("gear", r=q, teeth=n, at=(x, 0.10, z), d=0.02)
        g.drive = (lambda sg, k: (lambda t: {"rot": (0, sg * 520 / k * t, 0)}))((-1) ** i, n)
    for row, (txt, z, ww) in enumerate((("WARM", 0.30, 0.44), ("UP", 0.075, 0.24))):
        for i, ch in enumerate(txt):
            x = {0: (-0.165, -0.055, 0.045, 0.162), 1: (-0.055, 0.055)}[row][i]
            q = s.add("word", text=ch, height=0.19, depth=0.05, at=(x + 0.018, -0.06, z), width={"W": 0.128}.get(ch, 0.092))
            t0 = a + 0.10 + 0.20 * (i + 4 * row)
            s.tint(q, t0, t0 + 0.45, "warm", 1.0)
            f.key("WARM UP", a + 0.4, b, q)
    f.shot("warm", a, "xray", s, f.path([(0, (-0.70, -1.12, 0.88), (-0.045, 0, 0.17), 33.5, -3), (1, (0.16, -1.16, 0.62), (0.008, 0, 0.15), 30, 0)], how="out"), paper=[(a, (0.90, 0.95, 0.98)), (b, (1.0, 0.93, 0.80))])
    f.event("warm", a, b - a, 4)

    # ---------- scan again: INBOX
    s = f.scene("clear", place="hall", theme="dawn")
    s.curtains = False
    a, b = cut["clear"], cut["offer"]
    s.light(0, 0, key=1.0, house=0.6, window=1.0, tunnel=0.6, alarm=0.0, clear=0.0, monitor=0.5)
    t = w("inbox")
    case = s.add("suitcase", color=TEAL, at=(1.72, 0, 0))
    word = s.add("word", text="INBOX", height=0.225, depth=0.05, width=0.42, at=(0, -0.03, 0.39), parent=case, real=False)
    s.tint(word, t - 0.02, t + 0.14, "good", 1.0)
    for i in range(5):
        s.tint(s.add("envelope", parent=case, w=0.33, h=0.19, at=(0.004 * i, 0.07 - 0.03 * i, 0.115), seed=i % 4, real=False), 0, 0.01, None, 0, density=0.5)
    for i in range(4):                                                  # replies come in on the word
        e = s.add("envelope", parent=case, w=0.21, h=0.14, at=(0.05 * (-1) ** i, 0.02 - 0.02 * i, 1.15), rot=(0, 25 * (-1) ** i, 0), seed=i, real=False)
        s.show(e, 0, False)
        s.show(e, t - 0.05 + 0.16 * i, True)
        s.move(e, t - 0.05 + 0.16 * i, t + 0.33 + 0.16 * i, at=(0.045 * (-1) ** i, 0.02 - 0.02 * i, 0.165 + 0.03 * i), rot=(0, 7 * (-1) ** i, 0), ease="settle")
        s.tint(e, 0, 0.01, "good", 0.75, density=0.9)
        f.event("tick", t + 0.12 + 0.16 * i, 0, -4)
    for i in range(2):
        g = s.add("gear", parent=case, r=0.045 - 0.008 * i, teeth=16 - 3 * i, at=(-0.15 + 0.079 * i, 0.07, 0.68 - 0.02 * i), real=False)
        g.drive = (lambda sg: (lambda q: {"rot": (0, sg * 50 * q, 0)}))((-1) ** i * (1 + 0.22 * i))
    d = w("dekha")
    f.shot("clear", a, "split", s, f.cam((1.30, -1.95, 0.60), (1.70, 0, 0.36), 28.5), still=True, inside=[case], mood="positive", scan=[(w(("scan", 2)), 1.24), (d + 0.60, 2.035, "inout")], keep=-1, aperture=16,
           bar=[(w(("scan", 2)) - 0.1, 0), (w(("scan", 2)), 1)], paper=(1.0, 0.965, 0.90))
    lane(s, 0.8, 3.0)
    f.key("INBOX", t, b, word)
    f.event("scan", w(("scan", 2)), d + 0.55 - w(("scan", 2)), 0)
    f.event("clear", t - 0.03, 0, 2)
    f.event("lamp", t, 0, -2)

    # ---------- the offer, packed
    s = f.scene("offer")
    a, b = cut["offer"], f.duration
    t1, t2, t3, t4 = w("free") - 0.02, w(("start", 1)), w("paise"), w("jab")
    case = s.add("suitcase", w=0.62, h=0.92, d=0.27, ribs=9, color=TEAL, at=(0, 0.06, -0.06))
    rows = [("FREE MEIN", 0.128, 0.50, 0.672, t1, "good"), ("START KARO", 0.128, 0.50, 0.520, t2, "good"), ("mailinfra.co", 0.108, 0.53, 0.376, t2 + 0.55, None),
            ("PAISE TAB,", 0.072, 0.40, 0.260, t3, None), ("JAB KAAM KARE", 0.072, 0.50, 0.165, t4, None)]
    for k, (txt, h, ww, z, t, col) in enumerate(rows):
        side = (-1) ** k
        th = s.add("word", text=txt, height=h, depth=0.045 if k < 2 else 0.03, width=ww, at=(side * 0.34, -0.04, z), density=50 if k < 2 else 85)
        s.show(th, 0, False)
        s.show(th, t - 0.12, True)
        s.move(th, t - 0.12, t + 0.14, at=(0, -0.04, z), ease="out")
        if col:
            s.tint(th, 0, 0.01, col, 1.0)
        f.key(txt, t + 0.12, b, th)
        f.event("steel", t - 0.05, 0.3, -1 if k < 3 else -4)
        f.event("tick" if k > 1 else "thump", t + 0.08, 0, -5)
    for i in range(9):
        s.add("roller", at=(-0.6 + 0.15 * i, 0.06, -0.105))
    for y in (-0.31, 0.31):
        s.add("box", at=(0, 0.06 + y, -0.135), w=3.0, d=0.012, h=0.055, matter="metal", solid=60)
    r = np.random.default_rng(3)
    for i in range(16):
        x, z = (-1) ** i * r.uniform(.56, .80), r.uniform(-.6, 1.0)
        e = s.add("envelope", w=0.17, h=0.115, seed=i % 4, at=(x, 0.55 + 0.05 * (i % 5), z), rot=(r.uniform(-15, 15), r.uniform(-25, 25), r.uniform(-20, 20)))
        e.drive = (lambda k: (lambda t: {"at": (0.05 * math.sin(t * 0.7 + k), 0, 0.24 * (t - a)), "rot": (0, 9 * math.sin(t * 0.8 + k), 0)}))(i)
    for i, (x, z, q, n) in enumerate(((-0.215, 0.875, 0.040, 16), (0.215, 0.040, 0.034, 14))):
        s.add("gear", r=q, teeth=n, at=(x, 0.08, z)).drive = lambda t: {"rot": (0, 60 * t, 0)}
    f.shot("offer", a, "xray", s, f.path([(0, (-0.75, -1.50, 0.85), (0, 0, 0.50), 28, -4), (0.35, (0.02, -1.80, 0.52), (0, 0, 0.350), 24.5, 0), (1, (0.36, -1.74, 0.36), (0, 0, 0.345), 24.0, 0)], how="out"), paper=(1.0, 0.965, 0.90), sweep=[(b - 1.35, -0.75), (b - 0.15, 0.75, "inout")])
    f.event("scan", b - 1.3, 1.1, -4)
    f.event("reveal", a, 0.5, 0)
    f.event("clear", b - 1.15, 0, -2)
    f.room(0, 1.0, "hall")
    for t, k in ((cut["roll"] + 1.1, "tunnel"), (cut["copy"], "inside"), (cut["desk"], "hall"), (cut["dive"], "inside"), (cut["spam"], "hall"), (cut["four"], "inside"), (cut["clear"], "hall"), (cut["offer"], "inside")):
        f.room(t, 1.0 if k == "hall" else 0.6, k)
