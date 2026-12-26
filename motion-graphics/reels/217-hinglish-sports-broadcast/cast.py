"""Builds the moving things of each shot out of world.py. An instance is the `W` that shots.py talks to."""
import math
import numpy as np
from world import *
import world
from play import *
from people import person

class Cast:
    rot = staticmethod(rot); sag = staticmethod(sag); kite = staticmethod(kite); string = staticmethod(lambda *a, **k: string(*a, **{'px': 3.4, **k}))
    def __init__(s, shot): s.shot = shot
    def thread(s, name="thread", col=(.95, .22, .14), emit=.35): return thread(name, col, emit)

    # ---- the list on one string
    def train(s, cut, offset=np.zeros(3), scale=1.0):
        A = []
        for i in range(TRAIN.N):
            def path(t, i=i): p, r = TRAIN.kite(t, i, cut); return p * scale + offset, rot(*r)
            A.append(kite(f"t{i}", "mail_red", path, (1.0 if cut is None else 1.75) * scale, i * 1.3, 1.1 if cut is None else (lambda t: 1.1 if t < cut else 2.6)))
        A.append(s.string("trainline", lambda t: TRAIN.line(t, cut) * scale + offset + np.array([0, -.04, 0]), .010 if cut is None else .022, s.thread(), TRAIN.n))
        return A

    # ---- the roofs watch
    def crowd(s, spots, floor, mood="cheer", size=1.0, seed=1, light=None):
        """spots: (x, y) of the feet; figures seen from behind."""
        R = np.random.default_rng(seed); K = [(.70, .10, .08), (.85, .55, .10), (.08, .32, .40), (.82, .76, .66), (.45, .10, .32), (.12, .36, .20), (.75, .34, .10)]; L = [(.75, .70, .6), (.12, .13, .18), (.35, .3, .26)]; A = []
        for i, (x, y) in enumerate(spots):
            pose = R.choice(["cheer", "one", "point", "cheer"]) if mood == "cheer" else R.choice(["head", "head", "point"])
            A.append(person(f"p{i}", (x, y, floor), R.uniform(-.5, .5), size * R.uniform(.90, 1.04), "jump" if mood == "cheer" and R.random() < .6 else "sway", i * 1.7, 1.0, pose=str(pose), kurta=K[i % 7], legs=L[i % 3], long=.62 if i % 3 else .80, cap=(.85, .8, .7) if i % 5 == 3 else None, dupatta=K[(i + 3) % 7] if i % 4 == 2 else None))
        return A
    def parapet(s, y, z, w=8, col=(.80, .46, .32), night=False):
        B = Build(); mats = [plaster("ledge", "painted_plaster_wall", .9, dirt=.5, bump=.6), plaster("ledgetop", "concrete_floor_worn_001", .8, dirt=.35, bump=.5), simple("bulbA", (1, .5, .15), .4, 0, 30, (1, .5, .15))]
        B.box((0, y, z - 1.2), (w, .18, 2.0), 0, col); B.box((0, y, z - .16), (w + .2, .30, .10), 0, (.9, .62, .46), top=1)
        if night:
            for k in range(int(w / .3)): B.box((-w / 2 + k * .3, y + .02, z - .02 - .06 * abs(math.sin(k * .7))), (.035, .035, .045), 2, (1, 1, 1))
        link(D.objects.new("parapet", B.mesh("parapet", mats)))

    person = staticmethod(person)
    def glow_light(s, at, power, col=(1, .55, .22), size=2.0):
        l = D.lights.new("gl", "AREA"); l.energy = power; l.color = col; l.size = size; q = link(D.objects.new("gl", l)); q.location = at; q.rotation_euler = Vector((0, -1, -.6)).to_track_quat("Z", "Y").to_euler()
    def held_spool(s, where, turns):
        S = s.spool("held", 0, (.95, .16, .10), turns, lambda t: 1, 0, False); o = D.objects["held"]; o.scale = (.42,) * 3; old = S.pose
        def pose(t, dt=1 / 30, moving=True): old(t, dt); o.location = tuple(where(t)); o.rotation_euler[2] = .5
        S.pose = pose; return S

    def foot(s):
        """The one roof where the one string ends."""
        b = TRAIN.base[0]; B = Build(); mats = [plaster("ledge", "painted_plaster_wall", .5, dirt=.5), plaster("ledgetop", "concrete_floor_worn_001", .4, dirt=.35)]; z = b[2] - 1.1; c = (.86, .60, .34); x, y = b[0] - .1, b[1] - .3
        B.box((x, y, z - 5), (5.2, 4.4, 10), 0, c, top=1); B.c[-2] = (.62, .55, .5)
        for q in ((x, y - 2.1, 5.2, .16), (x, y + 2.1, 5.2, .16), (x - 2.5, y, .16, 4.0), (x + 2.5, y, .16, 4.0)): B.box((q[0], q[1], z + .35), (q[2], q[3], .7), 0, c); B.box((q[0], q[1], z + .73), (q[2] + .1, q[3] + (.1 if q[2] > 1 else -.06), .07), 0, (.95, .75, .5))
        link(D.objects.new("roof", B.mesh("roof", mats))); return [person("bhai", (b[0] - .22, b[1] - .34, z), .1, 1, "sway", 0, .2, pose="fly", kurta=(.80, .42, .06), legs=(.80, .76, .68), long=.60)]
    # ---- spools
    def spool(s, name, x, col, turns, left, wild, night):
        """Wooden firki: two turned discs, a drum of thread, handles that lie in a fork of brick or wood."""
        wood = simple("turned", (.36, .17, .07), .38); brass = simple("brass", (.8, .5, .16), .3, 1)
        prof = [(-.62, .0), (-.62, .035), (-.44, .045), (-.40, .03), (-.36, .035), (-.335, .05), (-.33, .30), (-.315, .325), (-.285, .325), (-.27, .30), (-.265, .10), (.265, .10), (.27, .30), (.285, .325), (.315, .325), (.33, .30), (.335, .05), (.36, .035), (.40, .03), (.44, .045), (.62, .035), (.62, .0)]
        M = 40; ang = np.arange(M) * 2 * np.pi / M; xs = np.array([p[0] for p in prof]); rs = np.array([p[1] for p in prof])
        V = np.stack([np.repeat(xs[:, None], M, 1), rs[:, None] * np.cos(ang), rs[:, None] * np.sin(ang)], -1).reshape(-1, 3); F = [(k * M + (j + 1) % M, k * M + j, (k + 1) * M + j, (k + 1) * M + (j + 1) % M) for k in range(len(prof) - 1) for j in range(M)]
        o = link(D.objects.new(name, D.meshes.new(name))); o.data.from_pydata([tuple(v) for v in V], [], F); o.data.materials.append(wood); o.data.polygons.foreach_set("use_smooth", [k not in (5, 9, 11, 15) for k in range(len(prof) - 1) for j in range(M)])
        inlay = Build()                                                   # painted petals and brass pins on both discs: they show the turning
        for side in (-1, 1):
            for k in range(8):
                a = k * math.pi / 4; X = side * .3335; pts = [(X, r_ * math.cos(a + d), r_ * math.sin(a + d)) for r_, d in ((.09, 0), (.18, .24), (.285, 0), (.18, -.24))]; inlay.quad(pts, 0 if k % 2 else 1, (1, 1, 1))
        pt = link(D.objects.new(name + "p", inlay.mesh(name + "p", [simple("paintA", (.95, .62, .08), .4), simple("paintB", (.75, .06, .10), .4)]))); pt.parent = o
        # thread: a tight helix with crossings, thinner as it empties
        n = 2600; k = np.linspace(0, 1, n); T = 92 * 2 * np.pi * k; saw = np.abs(((k * 9) % 2) - 1) * 2 - 1
        ring = np.linspace(0, 2 * np.pi, 5, endpoint=False)
        def coil(R0):
            r = R0 + .012 * np.sin(k * 37) + .006 * np.sin(T * .37); C = np.c_[saw * .245, r * np.cos(T), r * np.sin(T)]; e1 = np.c_[k * 0 + 1, k * 0, k * 0]; e2 = np.c_[k * 0, np.cos(T), np.sin(T)]
            return (C[:, None] + .0062 * (np.cos(ring)[None, :, None] * e1[:, None] + np.sin(ring)[None, :, None] * e2[:, None])).reshape(-1, 3)
        th = s.thread("coil_" + name, col, .22 if night else .12); c = link(D.objects.new(name + "c", D.meshes.new(name + "c"))); c.data.from_pydata([tuple(v) for v in coil(.27)], [], tube_faces(n, 5)); c.data.materials.append(th); c.parent = o
        core = Build(); core.tube((-.26, 0, 0), (.26, 0, 0), .985, 0, (1, 1, 1), 48); co = link(D.objects.new(name + "k", core.mesh(name + "k", [th]))); co.parent = o
        dr = o.driver_add("rotation_euler", 0).driver; dr.type = "SCRIPTED"
        class Spool:
            def pose(q, t, dt=1 / 30, moving=True):
                a, b = -turns(t - dt), -turns(t + dt); z = .50 + (wild * .018 * math.sin(t * 61) * min(1, max(0, t - 3.9)) if wild else 0); o.location = (x, .012 * wild * math.sin(t * 47), z); dr.expression = f"{a % 6.28318 - 12.56636:.5f}+({(b - a) / 2:.6f})*frame"
                R0 = .10 + .17 * left(t); c.data.vertices.foreach_set("co", coil(R0).astype(np.float32).ravel()); c.data.update(); co.scale = (1, R0, R0)
        S = Spool(); S.top = lambda t: np.array([x + .20 * math.sin(turns(t) * .10), -(.10 + .17 * left(t)), .50]); return S

    def spool_scene(s, spools, t0, night=False):
        B = Build(); brick, wood = (.62, .30, .20), (.32, .17, .08); R = np.random.default_rng(1)
        mats = [plaster("ledge", "painted_plaster_wall", .9, dirt=.5, bump=.6), plaster("ledgetop", "concrete_floor_worn_001", .8, dirt=.35, bump=.5), plaster("brick", "red_brick_03", 1.6, dirt=.3), plaster("plank", "brown_planks_05", 1.3, dirt=.25)]
        B.box((0, .25, -.7), (9, 1.3, 1.2), 0, (.80, .46, .32), top=1); B.c[-2] = (.66, .60, .54); B.box((0, .25, -.05), (9, 1.42, .10), 0, (.9, .62, .46), top=1); B.c[-2] = (.70, .62, .54)
        for sp in spools:                                                 # two forked posts carry the handles
            for sx in (-1, 1):
                X = sp["x"] + sx * .50
                if night: B.box((X, 0, .20), (.09, .30, .40), 3, (.55, .34, .20)); B.box((X, -.10, .47), (.09, .08, .16), 3, (.55, .34, .20)); B.box((X, .10, .47), (.09, .08, .16), 3, (.55, .34, .20))
                else:
                    for j in range(3): B.box((X + R.uniform(-.015, .015), R.uniform(-.03, .03), .07 + j * .135), (.21, .44, .125), 2, (.85, .5, .38))
                    for sy in (-1, 1): B.box((X, sy * .16, .475), (.20, .13, .13), 2, (.85, .5, .38))
        if night: B.box((0, 0, .03), (3.7, .46, .06), 3, (.55, .34, .20))
        me = B.mesh("ledge", mats); o = link(D.objects.new("ledge", me)); bv = o.modifiers.new("b", "BEVEL"); bv.width = .012; bv.segments = 2; bv.limit_method = "ANGLE"
        w = o.modifiers.new("w", "WELD"); o.modifiers.move(1, 0)
        A = []
        for i, sp in enumerate(spools):
            S = s.spool(f"spool{i}", sp["x"], sp["thread"], sp["turns"], sp["left"], sp["wild"], night); A.append(S); th = s.thread("coil_" + f"spool{i}")
            if sp["wild"]:
                def line(t, S=S):                                          # the string leaps off, whips and leaves the picture at the top
                    a = S.top(t); k = np.linspace(0, 1, 160)[:, None]; b = np.array([.55, .9, 3.6]); g = min(1, max(0, (t - 3.85) * 2.2)); p = a * (1 - k) + b * k
                    amp = g * np.sin(np.pi * k ** .8); return p + amp * np.c_[.24 * np.sin(k * 17 - t * 17) + .07 * np.sin(k * 41 - t * 25), .16 * np.cos(k * 15 - t * 15), .05 * np.sin(k * 23 - t * 21)]
                A.append(string("run", line, .0115, th, 160))
                for q in range(3):                                         # loose loops thrown over the ledge
                    def loop(t, q=q):
                        d = max(0, t - 3.95 - q * .28); g = 1 - math.exp(-d * 5); a = np.linspace(0, 2 * np.pi * (1.8 + q * .5), 160); r_ = (.12 + .20 * g + .03 * np.sin(a * 2.3 + q)); c = np.array([-.35 + .42 * q, -.62 - .10 * q, .012 + .02 * q]); z = np.abs(np.sin(a * 1.5 + t * 9 * math.exp(-d))) * .20 * math.exp(-d * 2.2) * g
                        return np.c_[c[0] + r_ * 1.5 * np.cos(a) + .1 * np.sin(a * .5), c[1] + r_ * .55 * np.sin(a), c[2] + z] * [1, 1, 1] + (0 if d > 0 else np.array([0, 0, -9]))
                    A.append(string(f"loop{q}", loop, .0085, th, 160))
            else: A.append(string(f"up{i}", lambda t, S=S, x=sp["x"]: sag(S.top(t), [x * 1.25 + .15, 1.6, 4.2], .02 + .006 * math.sin(5 * t + x)), .007, th))
        if night:                                                          # one warm lamp on the ledge, cool sky behind
            l = D.lights.new("lamp", "AREA"); l.energy = 55; l.color = (1, .55, .22); l.size = .5; q = link(D.objects.new("lamp", l)); q.location = (-2.3, -1.6, 2.0); q.rotation_euler = (Vector(q.location) - Vector((0, 0, .4))).to_track_quat("Z", "Y").to_euler()
        else:
            l = D.lights.new("fill", "AREA"); l.energy = 60; l.color = (1, .75, .55); l.size = 2.5; q = link(D.objects.new("fill", l)); q.location = (-2.5, -3.4, 2.4); q.rotation_euler = (Vector(q.location) - Vector((0, 0, .4))).to_track_quat("Z", "Y").to_euler()
        return A

    # ---- the cut, in centimetres
    def fibres(s):
        R = np.random.default_rng(11); n = 120; nf = 210; ring = np.linspace(0, 2 * np.pi, 3, endpoint=False); L = 26.0
        ply = R.integers(0, 3, nf); r1 = np.sqrt(R.uniform(0, 1, nf)) * .30; ph = R.uniform(0, 6.28, nf); tw = R.uniform(.9, 1.15, nf); stray = np.where(R.random(nf) < .12, R.uniform(.05, .28, nf), 0)
        gone = np.sort(R.uniform(0, 1, nf)) ** .8 * .85 + 8.42; gone = np.where(gone > SNAP - .05, SNAP, gone); top = np.argsort(-np.sin(ply * 2.09 + 1.3) - .2 * np.sin(ph)); g2 = np.empty(nf); g2[top] = gone; gone = np.minimum(g2, SNAP)
        fl = R.normal(size=(nf, 3)); d = (np.linspace(0, 1, n) ** 1.7) * L                                     # distance from the cut
        ax = np.array([.90, 0, .43]); ax /= np.linalg.norm(ax); up = np.cross([0, 1, 0], ax) * -1; dep = np.array([0, 1.0, 0])
        def body(side):
            def v(t):
                q = d * side; saw = .25 * math.sin(t * 15) * (t < SNAP); tau = np.maximum(0, t - gone)[:, None]; T = max(0, t - SNAP)
                th = q[None] * .62 + ply[:, None] * 2.094; r = .40 * (1 + 0 * q[None]); y1, z1 = r * np.cos(th), r * np.sin(th)
                h = q[None] * 1.5 * tw[:, None] + ph[:, None]; rr = r1[:, None] * (1 + stray[:, None] * 2.2 * (1 + np.sin(q[None] * .8 + ph[:, None])))
                y1 = y1 + rr * np.cos(h); z1 = z1 + rr * np.sin(h)
                near = np.exp(-d[None] / 2.2); pull = 1.5 * (1 - np.exp(-tau / .045)) + 1.0 * np.exp(-d[None] / 4) * (1 - np.exp(-tau / .15))     # a parted fibre springs back and opens
                x = q[None] + side * pull * (1 - .3 * near) ; fan = near * (1 - np.exp(-tau / .09)); y1 = y1 * (1 + 1.5 * fan) + fan * fl[:, 1:2] * .9; z1 = z1 * (1 + 1.5 * fan) + fan * fl[:, 2:3] * 1.1 + fan * .12 * np.sin(tau * 40 + ph[:, None])
                if T > 0:                                                                                   # both ends whip away
                    go = 30 * (1 - math.exp(-T * 3.4)); wave = np.exp(-d[None] / 14) * 3.0 * np.sin(d[None] * .42 - T * 26) * min(1, T * 9); x = x + side * go; z1 = z1 + wave + side * T * 3; y1 = y1 + .5 * wave
                x = x + saw; bow = -.55 * np.exp(-(q[None] / 7) ** 2) * (t < SNAP) * (1 + .15 * math.sin(t * 90))
                P = x[..., None] * ax + (z1 + bow)[..., None] * up + y1[..., None] * dep; tn = np.gradient(P, axis=1); tn /= np.linalg.norm(tn, axis=2)[..., None] + 1e-9; a = np.cross(tn, [.2, .9, .3]); a /= np.linalg.norm(a, axis=2)[..., None] + 1e-9; b = np.cross(tn, a)
                rad = .021 * np.clip(1.0 - .75 * np.exp(-d / .25) * 1, .2, 1)[None, :, None, None]
                return (P[:, :, None] + rad * (np.cos(ring)[None, None, :, None] * a[:, :, None] + np.sin(ring)[None, None, :, None] * b[:, :, None])).reshape(-1, 3)
            F = np.array(tube_faces(n, 3)); F = np.concatenate([F + i * n * 3 for i in range(nf)]).tolist(); return v, F
        m, N = material("cotton"); o = N.n("ShaderNodeOutputMaterial"); b = N.n("ShaderNodeBsdfPrincipled"); b.inputs["Base Color"].default_value = (.86, .07, .05, 1); b.inputs["Roughness"].default_value = .42; tr = N.n("ShaderNodeBsdfTranslucent"); tr.inputs[0].default_value = (1, .25, .10, 1); mx = N.n("ShaderNodeMixShader"); mx.inputs[0].default_value = .45; N.l(b.outputs[0], mx.inputs[1]); N.l(tr.outputs[0], mx.inputs[2]); N.l(mx.outputs[0], o.inputs[0])
        A = [Actor(f"cotton{i}", *body(sd), [m]) for i, sd in enumerate((-1, 1))]
        # the glass string: dark green, crusted, lying over the red one and pulled through
        gx = np.array([-.42, -.10, .90]); gx /= np.linalg.norm(gx); e1 = np.cross(gx, [0, 1, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(gx, e1); k = np.linspace(-24, 24, 300)
        def core(t):
            slide = 0; press = -.95 - .25 * ease(t, 8.3, SNAP) + (1.2 * (1 - math.exp(-(t - SNAP) * 8)) * -1 if t > SNAP else 0); c = k[:, None] * gx + np.array([0, press, 0]); c[:, 1] += .35 * (1 - np.exp(-(k / 6) ** 2)); c += .02 * math.sin(t * 95) * e1; return c
        def off(t): return 9.0 * (t - 8.2) + .8 * math.sin(t * 15)
        tex = simple("manjha_m", (.02, .16, .08), .5); A.append(string("glassline", core, .30, tex, 300, 14))
        ng = 2600; gk = R.uniform(-24, 24, ng); ga = R.uniform(0, 6.28, ng); gs = R.uniform(.04, .13, ng) ** 1.0; tet = R.normal(size=(ng, 4, 3)); tet /= np.linalg.norm(tet, axis=2)[..., None]
        def grains(t):
            kk = (gk + off(t) + 24) % 48 - 24; C = core(t); i = np.clip((kk + 24) / 48 * 299, 0, 298.9); j = i.astype(int); f = (i - j)[:, None]; c = C[j] * (1 - f) + C[j + 1] * f; n_ = np.cos(ga)[:, None] * e1 + np.sin(ga)[:, None] * e2
            return ((c + n_ * .31)[:, None] + tet * gs[:, None, None]).reshape(-1, 3)
        # wrap jumps would smear: grains that wrap within the shutter stand at the far end, out of frame
        glass = simple("grain", (.55, .95, .72), .12, 0, .06, (.4, 1, .6)); fc = [(4 * i + a, 4 * i + b_, 4 * i + c_) for i in range(ng) for a, b_, c_ in ((0, 1, 2), (0, 2, 3), (0, 3, 1), (1, 3, 2))]
        A.append(Actor("grains", grains, fc, [glass], smooth=False))
        nd = 420; bt = np.where(R.random(nd) < .45, R.uniform(8.45, SNAP, nd), SNAP + R.uniform(0, .02, nd)); vel = R.normal(size=(nd, 3)) * [9, 5, 9] * (1 + 1.6 * (bt >= SNAP))[:, None] + [0, -3, 2]; ds = R.uniform(.02, .085, nd) * (1 + .4 * (bt >= SNAP)); dt4 = R.normal(size=(nd, 4, 3)); dt4 /= np.linalg.norm(dt4, axis=2)[..., None]; spin_ = R.uniform(-9, 9, nd)
        def dust(t):
            tau = t - bt; tt = np.maximum(tau, 0); g = (1 - np.exp(-tt * 3.2)) / 3.2; p = vel * g[:, None] + np.array([0, -.6, 0]) + np.array([0, 0, -6.0]) * (tt ** 2)[:, None]; p[tau <= 0] = [0, 60, 0]; return (p[:, None] + dt4 * ds[:, None, None]).reshape(-1, 3)
        fd = [(4 * i + a, 4 * i + b_, 4 * i + c_) for i in range(nd) for a, b_, c_ in ((0, 1, 2), (0, 2, 3), (0, 3, 1), (1, 3, 2))]; A.append(Actor("dust", dust, fd, [simple("spark", (1, .8, .5), .2, 0, 1.6, (1, .55, .2))], smooth=False))
        for at, to_, e, c, z in (((-14, 12, 16), (0, 0, 0), 26000, (1, .58, .28), 5), ((16, -14, 10), (0, 0, 0), 6000, (.75, .85, 1), 9)):
            l = D.lights.new("rim", "AREA"); l.energy = e; l.color = c; l.size = z; q = link(D.objects.new("rim", l)); q.location = at; q.rotation_euler = (Vector(at) - Vector(to_)).to_track_quat("Z", "Y").to_euler()
        return A

    # ---- lanterns and paper banners of the evening
    def lamp_mat(s, name, print_=None, col=(1, .62, .25), power=2.6):
        key = "lamp_" + name
        if key in D.materials: return D.materials[key]
        m, N = material(key); o = N.n("ShaderNodeOutputMaterial"); e = N.n("ShaderNodeEmission", name="glow"); a = N.n("ShaderNodeVertexColor", layer_name="col"); mu = N.n("ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY"); mu.inputs[0].default_value = 1; N.l(a.outputs[0], mu.inputs[6])
        if print_: t = N.n("ShaderNodeTexImage"); t.image = img(PRN / f"{print_}.png"); N.l(t.outputs[0], mu.inputs[7])
        else: mu.inputs[7].default_value = (*col, 1)
        N.l(mu.outputs[2], e.inputs[0]); e.inputs[1].default_value = power; N.l(e.outputs[0], o.inputs[0]); m["power"] = power; return m
    def lantern(s, name, place, w=.8, h=.95, d=.55, print_=None, power=2.4, col=(1, .6, .24), g=10):
        """Paper box with a candle: hottest a little below the middle, dark ribs, bulging faces. place(t) -> (point of the hook, swing)."""
        P, F, UV, C, MI = [], [], [], [], []
        for q in range(4):
            a = q * math.pi / 2; b0 = len(P)
            for j in range(g + 1):
                for i in range(g + 1):
                    u, v = i / g, j / g; W_, D_ = (w, d) if q % 2 == 0 else (d, w); bulge = .10 * w * math.sin(math.pi * u) * math.sin(math.pi * v); x = (u - .5) * W_; y = -(D_ / 2 + bulge); z = (v - 1) * h
                    P.append((x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a), z)); UV.append((u, v) if (print_ and q == 0) else (.5 + .0 * u, .20))
                    f = math.exp(-((u - .5) ** 2 / .16 + (v - .40) ** 2 / .20)); C.append((.22 + 1.05 * f, .14 + 1.0 * f ** 1.15, .08 + .95 * f ** 1.4, 1))
            for j in range(g):
                for i in range(g): k = b0 + j * (g + 1) + i; F.append((k, k + 1, k + g + 2, k + g + 1)); MI.append(0)
        P = np.array(P); n0 = len(P); E_ = Build()
        for sx in (-1, 1):
            for sy in (-1, 1): E_.tube((sx * w / 2, sy * d / 2, 0), (sx * w / 2, sy * d / 2, -h), .012 * w / .8, 0, (0, 0, 0), 5)
        for z in (0, -h):
            for sy in (-1, 1): E_.box((0, sy * d / 2, z), (w * 1.04, .03, .035), 0, (0, 0, 0))
            for sx in (-1, 1): E_.box((sx * w / 2, 0, z), (.03, d, .035), 0, (0, 0, 0))
        E_.tube((0, 0, 0), (0, 0, .14 * h), .008, 0, (0, 0, 0), 5)
        for k in range(5): E_.tube(((k - 2) * w * .2, 0, -h), ((k - 2) * w * .2, 0, -h * 1.16), .012, 0, (0, 0, 0), 4, .02)
        P = np.vstack([P, np.array(E_.v)]); F += [tuple(i + n0 for i in f) for f in E_.f]; MI += [1] * len(E_.f); UV += [(0, 0)] * len(E_.v); C += [(1, 1, 1, 1)] * len(E_.v)
        P[:, 2] -= .14 * h
        def v(t): p, r = place(t); return P @ rot(*r).T + np.asarray(p)
        return Actor(name, v, F, [s.lamp_mat(print_ or name.rstrip("0123456789"), print_, col, power), simple("rib", (.10, .03, .02), .6)], np.array(UV), True, MI, np.array(C))
    def banner(s, name, print_, place, w, h, power=1.5, nx=48, ny=8, wave=1.0):
        """Paper sheet between two sticks, lit from below by candles. place(t) -> middle of the upper edge, turn."""
        u, v = np.meshgrid(np.linspace(0, 1, nx + 1), np.linspace(0, 1, ny + 1)); u, v = u.ravel(), v.ravel(); F = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
        f = .72 + .28 * np.cos((u * 4 - .5) * 2 * np.pi) * .5 + .25 * (1 - v); C = np.c_[f, f * .93, f * .82, f * 0 + 1]
        def P(t):
            y = wave * (.045 * np.sin(u * 9 - t * 4.2) * (1.2 - v) + .02 * np.sin(u * 21 - t * 7.1 + v * 2)) * h / .5; z = (v - 1) * h - .025 * w * 4 * u * (1 - u) * .5 + wave * .008 * np.sin(u * 7 - t * 3.1); p, r = place(t); return np.c_[(u - .5) * w, y, z] @ rot(*r).T + np.asarray(p)
        A = [Actor(name, P, F, [s.lamp_mat(print_, print_, (1, 1, 1), power)], np.c_[u, v], True, None, C)]
        e = lambda i0: [i0 + 0 * k for k in range(1)]
        for q, i in ((0, 0), (1, nx)): A.append(string(f"{name}e{q}", lambda t, i=i: P(t)[[i + j * (nx + 1) for j in range(ny + 1)]], .018 * h / .5, simple("rib", (.10, .03, .02), .6), ny + 1, 6))
        return A
    def lanterns(s, n, t0, seed=1, zlo=1.0, zhi=22):
        """Small lights that climb behind the picture, one roof after the other."""
        R = np.random.default_rng(seed); A = []
        for i in range(n):
            y = R.uniform(24, 60); x = R.uniform(-.36, .36) * y; z1 = R.uniform(-.10, .62) * y; on = t0 + R.uniform(-.05, .9); sp = R.uniform(1.2, 2.2); q = R.uniform(0, 6)
            def place(t, x=x, y=y, z1=z1, on=on, sp=sp, q=q): u = 1 - math.exp(-max(0, t - on) * sp); return (x + .3 * math.sin(t + q), y, -.36 * y + (z1 + .36 * y) * u + .12 * (t - on)), (0, .12 * math.sin(1.7 * t + q), q)
            a = s.lantern(f"sky{i}", place, .75, .95, .75, None, R.uniform(3, 6), (1, .50 + R.uniform(-.06, .1), .16), 3); a.visible = lambda t, on=on: t > on; A.append(a)
        return A
    def name_scene(s):
        from shots import flyer; A = []
        f = flyer((.05, 8.4, 3.05), .05, 2.2, (.24, 0, .02), .05, 1); A.append(kite("k", "mail_teal", lambda t: (f(t)[0], rot(*f(t)[1])), 2.0, glow=.30)); foot = lambda t: f(t)[0] + rot(*f(t)[1]) @ np.array([0, 0, -1.02])
        def place(t): p = foot(t); w = .05 * math.sin(2.1 * t); u = 1 - (1 - np.clip((t - 21.74) / .5, 0, 1)) ** 3; return p + np.array([w, 0, -.18]), (.10 * math.sin(1.9 * t) - 1.5 * (1 - u), .015 * math.sin(2.4 * t), .05 * math.sin(1.3 * t))
        A += s.banner("nm", "ban_name", place, 4.35, 1.28, 1.2)
        for q, x in ((0, -2.1), (1, 2.1)): A.append(string(f"h{q}", lambda t, x=x: sag(foot(t), place(t)[0] + rot(*place(t)[1]) @ np.array([x, 0, 0]), .02, 12), .010, s.thread("h", (1, .7, .3), .8), 12))
        for i in range(9):                                                   # lanterns climbing the string of this kite, past the lens
            def lp(t, i=i): k = (i * .115 + (t - 21.6) * .035); p = np.array([-.5, 2.2, -1.9]) * (1 - k) + np.array([-3.4, 13, 7.6]) * k; return p + [0, 0, .05 * math.sin(3 * t + i)], (0, .10 * math.sin(2.3 * t + i), .4 + i)
            A.append(s.lantern(f"cl{i}", lp, .34, .42, .34, None, 3.2, (1, .55, .2), 6))
        A.append(string("climb", lambda t: sag([-.5, 2.2, -1.9], [-3.4, 13, 7.6], 0), .008, s.thread("h", (1, .7, .3), .8)))
        return A + s.lanterns(34, 0, 7)
    def offer_scene(s):
        """Row one: four big lanterns. Row two and three: paper banners. The pay line takes the place of the first two."""
        A = []; Y = 10.0
        def rise(t, on, d=.42): u = np.clip((t - on) / d, 0, 1); v = 1 - (1 - u) ** 3; return v + .07 * math.sin(u * math.pi * 2) * (1 - u)
        gone = lambda t: ease(t, 25.12, 25.46, 2)
        rope = lambda t, z, x: np.array([x, Y, z - .10 * (1 - (x / 3.6) ** 2) + .02 * math.sin(2 * t + x)])
        ZR, ZB, ZU = 5.62, 3.90, 2.86
        for i, c in enumerate("FREE"):
            x = -1.80 + i * 1.20; on = 24.0 + i * .055
            def pl(t, x=x, on=on, i=i): r = rise(t, on); g = gone(t); return rope(t, ZR, x) + [0, 0, -7.5 * (1 - r) + 8.5 * g], (.04 * math.sin(2.6 * t + i), .05 * math.sin(2.1 * t + i * .9) + .10 * (1 - r), .04 * math.sin(1.5 * t + i))
            A.append(s.lantern(f"L{i}", pl, 1.10, 1.32, .8, f"lan_{i}_{c}", 1.5, g=14))
        A.append(string("ropeA", lambda t: np.array([rope(t, ZR + .0, x) for x in np.linspace(-4, 4, 40)]) + [0, 0, 8.5 * gone(t) + 9 * (1 - rise(t, 23.9))], .012, s.thread("h", (1, .7, .3), .8), 40))
        def pb(t): r = rise(t, 24.42); return rope(t, ZB, 0) + [6.5 * gone(t), 0, -6.5 * (1 - r)], (.06 * math.sin(1.9 * t), 0, .03 * math.sin(1.2 * t))
        A += s.banner("b1", "ban_start", pb, 4.75, .95, 1.1)
        def pu(t): r = rise(t, 24.72); return rope(t, ZU, 0) + [0, .0, -6 * (1 - r)], (.05 * math.sin(1.7 * t + 1), 0, .03 * math.sin(1.1 * t + 2))
        A += s.banner("b2", "ban_url", pu, 4.75, 1.19, 1.2)
        def p1(t): r = rise(t, 25.36); return rope(t, 5.45, 0) + [0, 0, 6.5 * (1 - r)], (.05 * math.sin(1.8 * t), 0, .03 * math.sin(1.3 * t))
        def p2(t): r = rise(t, 26.34); return rope(t, 4.12, 0) + [-6.5 * (1 - r), 0, 0], (.05 * math.sin(1.6 * t + 2), 0, .03 * math.sin(1.5 * t + 1))
        A += s.banner("b3", "ban_pay1", p1, 4.4, 1.22, 1.1); A += s.banner("b4", "ban_pay2", p2, 4.75, 1.08, 1.1)
        for q, x in ((0, -2.9), (1, 2.9)): A.append(string(f"side{q}", lambda t, x=x: sag([x * 1.02, Y + .15, -5], [x * .98, Y + .15, 12], 0), .010, s.thread("h", (1, .7, .3), .8)))
        from shots import flyer
        for i, (x, n) in enumerate(((-1.6, "mail_orange"), (0.05, "mail_teal"), (1.65, "mail_violet"))):
            f = flyer((x, 10.5, 6.75 + .22 * (i == 1)), .06, 1.6 + .2 * i, (.25, 0, 0), .10, i * 2); A.append(kite(f"o{n}", n, lambda t, f=f: (f(t)[0], rot(*f(t)[1])), 1.25, i, glow=.30))
        return A + s.lanterns(44, 0, 5)
