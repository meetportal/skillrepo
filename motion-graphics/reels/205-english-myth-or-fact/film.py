"""Film B, "the test hall": every shot is a function that builds its own station and returns pose, camera and light.
  python film.py draft|film|still <args>   (see main)"""
import json, math, os, random, sys, time
import numpy as np, cv2
from stage import *
from world import *
import world

FPS, DUR = 30, 28.93
NF = int(DUR * FPS)
OUT = os.path.join(ROOT, "out/verdict/205"); os.makedirs(OUT, exist_ok=True)
clamp = lambda x, a=0., b=1.: max(a, min(b, x))
def ss(a, b, t): x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x)
def out3(a, b, t): x = clamp((t - a) / (b - a)); return 1 - (1 - x) ** 3
def in3(a, b, t): x = clamp((t - a) / (b - a)); return x ** 3
def lerp(a, b, f): return np.asarray(a, float) * (1 - f) + np.asarray(b, float) * f
def keys(t, *k):
    """k: (time, value, ease into it) ..."""
    v = k[0][1]
    for (a, x, *_), (b, y, *e) in zip(k, k[1:]):
        if t >= a: v = x + (y - x) * (e[0] if e else ss)(a, b, t)
    return v
def shake(t, *hits):
    d = np.zeros(3)
    for t0, amp in hits:
        x = t - t0
        if 0 <= x < .9: d += amp * math.exp(-x * 7) * np.array([math.sin(x * 61 + 1), .3 * math.sin(x * 47), math.cos(x * 53)])
    return d
def hand(t, a=.012): return a * np.array([math.sin(t * 1.3 + 1) + .5 * math.sin(t * 2.9), .4 * math.sin(t * 1.1), math.sin(t * 1.7 + 2) + .4 * math.sin(t * 3.3 + 1)])
def spring(t, t0, f=3.2, d=5.): x = t - t0; return 0 if x < 0 else math.exp(-d * x) * math.sin(2 * math.pi * f * x)

SUN = dict(at=(-11, -6, 9.5), to=(0, 1, 1.6), color=(1300, 930, 560), cone=62, radius=.25, beam=.5, soft=.1)
FILL = dict(at=(4.5, -7, 5), to=(0, 0, 1.5), color=(34, 33, 32), cone=80, radius=1.2, beam=0)
ROOM = dict(up=(.26, .33, .44), mid=(.17, .19, .20), down=(.075, .065, .055))
RED, GREEN, AMBER = np.array((1., .045, .02)), np.array((.12, 1., .30)), np.array((1., .42, .06))
def dim(l, k, tint=(1, 1, 1)): return {**l, "color": tuple(np.asarray(l["color"]) * k * np.asarray(tint))}
def lamp(at, to, col, power, cone=70, radius=.3, beam=.4): return dict(at=at, to=to, color=tuple(np.asarray(col) * max(power, 0)), cone=cone, radius=radius, beam=beam, soft=.6)


class Crowd:
    """The audience. mood(t) -> dict(duck, hop, lean, look) for all; every envelope is a little late in its own way."""
    def __init__(s, st, es, seed=1): r = random.Random(seed); s.shut = []; s.e = [(e, st.by[e["root"].name], st.by[e["flap"].name], [st.by[x.name] for x in e["eyes"]], r.random(), r.random()) for e in es]
    def pose(s, t, duck=(), hop=(), gasp=(), look=lambda t: (0, 0), calm=1.):
        for e, r, f, ey, a, b in s.e:
            tt = t - a * .10; dk = max([out3(x, x + .09, tt) * (1 - ss(x + d, x + d + .35, tt)) for x, d in duck] or [0])
            hp = max(max(0, math.sin((tt - x) * (7.2 + b * 1.6))) * .20 * (1 if x < tt < x + d else 0) for x, d in hop) if hop else 0; gp = max([out3(x, x + .12, tt) * (1 - ss(x + d, x + d + .3, tt)) for x, d in gasp] or [0])
            br = .012 * math.sin(t * 2.1 + a * 9) * calm; lx, lz = look(tt)
            r.loc[2] = e["base"].z + hp; r.scale[:] = e["s"] * np.array([1 + .22 * dk - .10 * hp / .2 * .5, 1, 1 - .42 * dk + br + .10 * hp / .2])
            r.rot[0] = -.10 * gp + .12 * dk; r.rot[1] = .035 * math.sin(t * 1.4 + b * 9) * calm + .12 * hp * (1 if b > .5 else -1) * 3; r.rot[2] = e["yaw"] + lx * .35
            f.rot[0] = -(.10 + (1.0 * gp + .7 * min(1, hp * 6)) * (0 if e in s.shut else 1))
            bl = 1 - .9 * (1 if ((t * .31 + b) % 1) < .035 else 0)
            for k, x in enumerate(ey): x.loc[0] = (-1, 1)[k] * .085 + lx * .03; x.loc[2] = .142 + lz * .03; x.scale[:] = (1 + .35 * gp, .5, (1.25 + .4 * gp) * bl * (1 - .75 * dk))


class Shards:
    """Pieces that leave their place when the blow reaches them: thrown, spinning, falling, bouncing on floors."""
    def __init__(s, st, pieces, hit, push, speed, seed=1, wave=9., lift=1.2, scatter=1.4, floors=((0, None),), g=9.8, T=3., fps=120, spin=9., reach=1.2):
        r = np.random.default_rng(seed); nodes = [st.by[o.name] for o in pieces]; p0 = np.array([n.loc for n in nodes]); hit = np.asarray(hit, float); push = np.asarray(push, float)
        d = p0 - hit; dist = np.linalg.norm(d, axis=1); fall = np.exp(-(dist / reach) ** 2 * .7) * .8 + .2; vol = np.array([o["vol"] for o in pieces]); light_ = np.clip((np.median(vol) / (vol + 1e-7)) ** .25, .6, 1.7)
        v = (push * speed * fall[:, None] + d / (dist[:, None] + .15) * speed * .35 * fall[:, None] + r.normal(0, scatter, p0.shape) * fall[:, None]) * light_[:, None]; v[:, 2] += lift * r.uniform(.2, 1.3, len(v)) * fall
        w = r.normal(0, spin, p0.shape) * light_[:, None]; dl = dist / wave; n = int(T * fps); M = np.zeros((len(nodes), n, 3, 4)); R = np.tile(np.eye(3), (len(nodes), 1, 1)); p = p0.copy(); rad = np.cbrt(vol) * .42
        for k in range(n):
            M[:, k, :, :3], M[:, k, :, 3] = R, p; tm = k / fps; a = tm >= dl; dt = 1 / fps; v[a, 2] -= g * dt; p = p + v * dt * a[:, None]
            for z, box_ in floors:
                b = (p[:, 2] < z + rad) & (v[:, 2] < 0) & (p[:, 2] > z - .25)
                if box_ is not None: b &= (np.abs(p[:, 0] - box_[0]) < box_[2]) & (np.abs(p[:, 1] - box_[1]) < box_[3])
                p[b, 2] = z + rad[b]; v[b, 2] *= -.28; v[b, :2] *= .62; w[b] *= .5
            th = w * dt * a[:, None]; ang = np.linalg.norm(th, axis=1) + 1e-9; ax = th / ang[:, None]
            K = np.zeros((len(p), 3, 3)); K[:, 0, 1], K[:, 0, 2], K[:, 1, 0], K[:, 1, 2], K[:, 2, 0], K[:, 2, 1] = -ax[:, 2], ax[:, 1], ax[:, 2], -ax[:, 0], -ax[:, 1], ax[:, 0]
            R = (np.eye(3) + np.sin(ang)[:, None, None] * K + (1 - np.cos(ang))[:, None, None] * (K @ K)) @ R
        for i, q in enumerate(nodes): q.track = (0., fps, M[i])
        s.nodes, s.release = nodes, dl


class Wax:
    """COPY as soft wax: squash(h) gives points and normals for a height between 1 and .08."""
    def __init__(s, st, node, cuts):
        s.a = st.meshes[node.mesh]; s.idx = s.a["idx"].reshape(-1, 3); p = s.a["pos"].astype(float); s.p = p; s.h0 = p[:, 1].max()
        k = np.searchsorted(cuts, p[:, 0]); s.cx = np.array([p[k == i, 0].mean() for i in range(len(cuts) + 1)])[k]; s.k = k
        st.dyn[node.mesh] = dict(fn=lambda t: s.at(s.h(t), s.lean(t))); s.h = lambda t: 1.; s.lean = lambda t: 0.
        key = np.round(p, 4); _, s.weld = np.unique(key, axis=0, return_inverse=True); s.weld = s.weld.reshape(-1)
    def at(s, h, lean=0.):
        x, y, z = s.p.T; u = np.clip(y / s.h0, 0, 1); q = (1 - h); bar = 1 - (2 * u - 1) ** 2 * .75
        wob = np.sin(x * 9 + s.k * 2.1) * np.cos(z * 11 + s.k) * .5 + np.sin(x * 23 + z * 17) * .25
        ex = 1 + q * (.62 * bar + .10 * wob); ez = 1 + q * (1.25 * bar + .18 * wob)
        X = s.cx + (x - s.cx) * ex + lean * np.sin(u * math.pi) * (.6 + .4 * np.sin(s.k * 2.4)); Z = z * ez; Y = y * h
        P = np.stack([X, Y, Z], 1).astype("f4"); f = np.cross(P[s.idx[:, 1]] - P[s.idx[:, 0]], P[s.idx[:, 2]] - P[s.idx[:, 0]])
        n = np.zeros((s.weld.max() + 1, 3)); [np.add.at(n, s.weld[s.idx[:, k]], f) for k in range(3)]; n = n[s.weld]; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; return P, n.astype("f4")


def remesh(o, size, look="red"):
    m = o.modifiers.new("r", "REMESH"); m.mode = "VOXEL"; m.voxel_size = size; m.use_smooth_shade = True; k = o.modifiers.new("s", "SMOOTH"); k.iterations = 4 if look == "red" else 7; k.factor = .5
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me; me.materials.clear(); me.materials.append(world._m[look])


# ------------------------------------------------------------------ light that flies: sparks, dust, drops (drawn through the shot's lens)
class Lens:
    def __init__(s, c, w, h): s.c = c; s.r, s.u, s.f = gl.look_at(c["at"], c["to"], c.get("roll", 0)); s.k = h / 2 / math.tan(math.radians(c["fov"]) / 2); s.w, s.h = w, h
    def __call__(s, p): d = np.asarray(p, float) - np.asarray(s.c["at"], float); z = d @ s.f; zz = np.maximum(z, .05); return np.stack([s.w / 2 + d @ s.r / zz * s.k, s.h / 2 - d @ s.u / zz * s.k], -1), z

def sparks(img, L, t, t0, at, n=90, speed=5., col=(9, 4.2, 1.1), life=.7, seed=1, spread=(1, 1, 1), up=1.5, streak=.028):
    x = t - t0
    if not 0 <= x < life * 1.6: return
    r = np.random.default_rng(seed); at = np.asarray(at, float); p0 = at if at.ndim == 1 else at[r.integers(0, len(at), n)]; v = r.normal(0, 1, (n, 3)) * np.asarray(spread); v = v / (np.linalg.norm(v, axis=1, keepdims=True) + .3) * speed * r.uniform(.3, 1.2, (n, 1)); v[:, 2] += up; lf = life * r.uniform(.4, 1.5, n)
    P = lambda q: p0 + v * q + np.array([0, 0, -4.9]) * q * q
    a, za = L(P(max(x - streak, 0))); b, zb = L(P(x)); lay = np.zeros(img.shape, "f4"); sc = img.shape[0] / 1920
    for i in np.nonzero((lf > x) & (za > .2) & (zb > .2))[0]:
        k = (1 - x / lf[i]) ** 1.3; cv2.line(lay, tuple((a[i] * 8).astype(int).tolist()), tuple((b[i] * 8).astype(int).tolist()), tuple(float(c * k) for c in col), max(1, int(round(sc * clamp(16 / zb[i], 1.5, 7)))), cv2.LINE_AA, 3)
    img += cv2.GaussianBlur(lay, (0, 0), .8 * sc + .3) + cv2.GaussianBlur(lay, (0, 0), 9 * sc) * .5

_nz = None
def dust(img, L, t, t0, at, n=26, size=.5, speed=2.2, col=(.55, .49, .41), alpha=.5, life=1.6, seed=1, spread=(1.4, .6, .15), grow=1.6, rise=.25):
    global _nz; x = t - t0
    if not 0 <= x < life: return
    if _nz is None:
        r = np.random.default_rng(5); _nz = sum(cv2.resize(r.random((k, k)).astype("f4"), (256, 256), interpolation=cv2.INTER_CUBIC) * w for k, w in ((6, .5), (13, .3), (30, .2))); yy, xx = np.mgrid[-1:1:256j, -1:1:256j]; _nz = np.clip((_nz - .28) * 2.2, 0, 1) * np.clip(1 - (xx ** 2 + yy ** 2), 0, 1) ** 1.3; _nz = _nz.astype("f4")
    r = np.random.default_rng(seed); h, w = img.shape[:2]; at = np.asarray(at, float); p0 = at if at.ndim == 1 else at[r.integers(0, len(at), n)]; v = r.normal(0, 1, (n, 3)) * np.asarray(spread) * speed; tr = (1 - math.exp(-3.2 * x)) / 3.2; P = p0 + v * tr + np.array([0, 0, rise * x]); c, z = L(P); A = np.zeros((h, w), "f4")
    for i in range(n):
        if z[i] < .4: continue
        R = size * r.uniform(.5, 1.1) * (.45 + grow * (1 - math.exp(-2.6 * x))) * L.k / z[i]; m = cv2.getRotationMatrix2D((128, 128), float(i * 47 + x * 14 * (-1) ** i), R / 128); m[:, 2] += c[i] - 128; A = 1 - (1 - A) * (1 - cv2.warpAffine(_nz, m, (w, h)) * alpha * (1 - x / life) ** 1.4 * min(1, x * 14))
    img += (np.asarray(col, "f4") - img) * A[..., None]


# ------------------------------------------------------------------ shots
def base(**k): reset(); M = surfaces(); hall(M); return M
def stands(M, seed=3, y=2.0, x=3.3, n=3, rows=3):
    r = random.Random(seed); return bench(M, -x, y, n, rows, r, .35) + bench(M, x, y, n, rows, r, -.35)
CRUSH, SMASH, SNAP, SLAM = 4.02, 7.02, 10.74, 14.27
plz = lambda t: keys(t, (0, 3.42), (.18, 3.42), (.34, 3.14, in3), (.95, 3.14), (1.11, 2.86, in3), (1.70, 2.86), (1.86, 2.58, in3), (2.42, 2.58), (2.58, 2.34, in3), (2.78, 2.34), (3.05, 2.13), (3.45, 1.98), (3.94, 1.80), (CRUSH, 1.115, in3))


JOLT = (.34, 1.11, 1.86, 2.58)
def copyset(M):
    P = press(M); o = text("copy", "COPY", 2.35, 1.13, .55, M["red"], loc=(0, 0, 1.02), bevel=.03); remesh(o, .02); crowd = stands(M); drops = []
    for i in range(46): drops.append(ball("drop", (0, 0, -9), 1, M["red"], sub=3))
    st = Stage(); n = st.by["copy"]; X = np.array([v[0] for v in st.meshes[n.mesh]["pos"]]); xs = np.linspace(-1.05, 1.05, 400); g = [x for x in xs if not (np.abs(X - x) < .006).any()]; cuts = []
    for x in g:
        if not cuts or x - cuts[-1][-1] > .02: cuts.append([x])
        else: cuts[-1].append(x)
    cuts = [float(np.mean(c)) for c in cuts][:3] or [-.6, 0, .6]; wax = Wax(st, n, cuts); wax.h = lambda t: min(1., max(.075, (plz(t) - 1.02) / wax.h0)); wax.lean = lambda t: .10 * ss(3.1, 3.94, t) + .003 * math.sin(t * 60) * ss(2.9, 3.2, t) * (t < CRUSH) + sum(.07 * spring(t, j, 5, 6) for j in JOLT)
    r = np.random.default_rng(4); a = r.uniform(-math.pi, 0, 46); D = np.stack([np.cos(a) * 1.3, -np.abs(np.sin(a)) * .72, np.full(46, .10)], 1); Vv = np.stack([np.cos(a) * r.uniform(1, 4.5, 46), -np.abs(np.sin(a)) * r.uniform(1, 5, 46), r.uniform(.3, 4.2, 46)], 1); sz = r.uniform(.012, .055, 46) ; dn = st.pick("drop")
    glowm = st.pick("signt")
    def pose(t, on=CRUSH):
        st.by["platen"].loc[2] = plz(t); k = 0.02 + (.85 if t >= on else 0) * (1 - .35 * abs(spring(t, on, 5, 4)))
        for g_ in glowm: g_.emit = tuple(RED * k * 1.6); g_.color = tuple(RED * .5 + .06) if t >= on else (.30, .27, .24)
        x = t - CRUSH
        for i, d in enumerate(dn):
            if x < 0: d.loc[2] = -9; continue
            p = D[i] + (0, 0, 1.0) + Vv[i] * x + np.array([0, 0, -4.9]) * x * x; fl = p[2] < .02
            d.loc[:] = (p[0], p[1], max(p[2], .012)); q = sz[i] * (2.0 if fl else 1); st_ = clamp(np.linalg.norm(Vv[i] + np.array([0, 0, -9.8]) * x) * .05); d.scale[:] = (q, q, .25 * sz[i]) if fl else (sz[i], sz[i], sz[i] * (1 + st_))
    return st, pose, Crowd(st, crowd)


def s_hook():
    M = base(); st, pose, cr = copyset(M)
    def P(t): pose(t); cr.pose(t, look=lambda t: (0, 1), gasp=((1.35, 1.6),))
    cam = lambda t: dict(at=lerp((-2.7, -5.6, .55), (-.75, -4.95, 1.35), ss(-.6, 2.9, t)) + hand(t) + shake(t, *[(j, .022) for j in JOLT]), to=lerp((0, 0, 2.42), (0, 0, 2.18), ss(0, 2.9, t)), fov=lerp(61, 54, ss(0, 2.9, t)), focus=5.6, aperture=.035)
    return st, P, cam, lambda t: [SUN, FILL], lambda img, L, t: [dust(img, L, t, j, [(x, -.6, plz(j) + .05) for x in (-1, 0, 1)], 6, .12, .5, alpha=.22, seed=i, rise=-.8) for i, j in enumerate(JOLT)]


def s_crush():
    M = base(); st, pose, cr = copyset(M)
    def P(t): pose(t); cr.pose(t, duck=((CRUSH, 1),))
    cam = lambda t: dict(at=lerp((2.35, -3.65, 1.28), (1.85, -3.85, 1.35), ss(2.7, 4.4, t)) + hand(t, .006) + shake(t, (CRUSH, .055)), to=np.array((-.04, -.15, keys(t, (2.7, 1.75), (3.9, 1.72), (4.15, 1.68)))) + shake(t, (CRUSH, .03)), fov=64, focus=3.7, aperture=.03)
    def post(img, L, t): dust(img, L, t, CRUSH, [(x, -.7, 1.05) for x in np.linspace(-1.3, 1.3, 9)], 20, .30, 1.6, alpha=.32, col=(.42, .30, .24))
    return st, P, cam, lambda t: [dim(SUN, 1 - .45 * (t >= CRUSH)), FILL, lamp((-1.5, -5, 3.4), (0, 0, 1.4), RED, 60 * (t >= CRUSH) * ss(CRUSH, CRUSH + .12, t), 70)], post


def s_splat():
    """The stand answers: the front row gets the wax."""
    M = base(); es = bench(M, 0, 1.2, 3, 3, random.Random(8), 0, .66, 1.25); sp = [ball("spl", (0, 0, -9), 1, M["red"], sub=4) for _ in range(9)]; st = Stage(); cr = Crowd(st, es, 4); cr.shut = es[:3]; S = st.pick("spl"); T0 = 4.72
    r = np.random.default_rng(9); tgt = [(-.02, 1.075, .83)] + [(x, 1.09, z) for x, z in ((-.22, .70), (.17, .98), (.10, .66), (.60, .88), (-.72, .80), (-.55, .98), (.78, .70), (.02, 1.02))]; sz = [.125, .035, .045, .03, .05, .04, .03, .028, .03]
    def P(t):
        cr.pose(t, duck=((4.44, .10),), gasp=((4.74, .5),), look=lambda t: (0, -.4))
        for i, n in enumerate(S):
            a = T0 + i * .018; x = (t - a) / .16; q = sz[i]
            if x < 0: n.loc[:] = lerp((.5, -3.2, 1.6), tgt[i], clamp(1 + x)); n.scale[:] = (q * .7, q * 1.5, q * .7) if x > -1 else (1e-4,) * 3
            else: w = 1 + .35 * math.exp(-x * 1.2) * math.cos(x * 5); sag = .05 * ss(0, 5, x) * (i == 0); n.loc[:] = np.array(tgt[i]) - (0, 0, sag); n.scale[:] = (q * w, q * .28, q * (2 - w) + sag)
    cam = lambda t: dict(at=np.array((.62 - .25 * ss(4.4, 5.3, t), -1.35, 1.16)) + hand(t, .008) + shake(t, (4.74, .02)), to=(0, 1.3, 1.10), fov=58, focus=2.55, aperture=.03)
    return st, P, cam, lambda t: [dim(SUN, .75), FILL, lamp((1.5, -4, 3), (0, 1, 1), RED, 34, 80)], None


def mondayset(M, broken):
    fr = M["yellow"]
    for sx in (-1, 1): box("post", (sx * 1.35, 0, .45), (.16, .5, .9), M["enamel2"], .02); box("foot", (sx * 1.35, 0, .04), (.4, 1.1, .08), M["dark"], .02)
    box("beam", (0, 0, .93), (3.0, .55, .14), fr, .02); L_ = text("mon", "MONDAY", 2.7, 1.08, .34, M["blue"], loc=(0, 0, 1.0), bevel=0, split=True); [remesh(o, .0095, "blue") for o in L_]
    sg, _ = lampbox(M, "sign", "MYTH", (-.42, 1.9, 3.25), 2.3, .85, tuple(RED)); 
    for sx in (-1, 1): cyl("rod", (sx * .9 - .42, 1.9, 5.2), .03, 3.2, M["dark"])
    pv = empty("pivot", (.92, 0, 7.6)); ball("ball", (0, 0, -6.05), .46, M["steel"], pv, 5); cyl("eye", (0, 0, -5.56), .10, .14, M["dark"], pv)
    for i in range(34):
        bpy.ops.mesh.primitive_torus_add(major_radius=.072, minor_radius=.02, major_segments=20, minor_segments=8) if i == 0 else None
        if i == 0: tor = bpy.context.object; tme = tor.data; bpy.data.objects.remove(tor); [setattr(p, "use_smooth", True) for p in tme.polygons]
        o = obj("chain", tme, M["dark"], pv, (0, 0, -5.44 + i * .125), (math.pi / 2, 0, math.pi / 2 * (i % 2))); o.scale = (.8, 1.25, 1)
    pcs = []
    if broken:
        bpy.context.view_layer.update(); r = random.Random(6)
        plain = text("mq", "MONDAY", 2.7, 1.08, .34, M["blue"], loc=(0, 0, 1.0), bevel=0, split=True); bpy.context.view_layer.update()
        for i, o in enumerate(plain):
            q = shatter(o, 20, r, M["raw"], (.92, 0, 1.55), .22); pcs += q
            for k in q: k["letter"] = i
        for o in plain: bpy.data.objects.remove(o)
    return L_, pcs


def hiding(M): r = random.Random(9); return [envelope(M, f"hid{i}", (-.78 + i * .52, .35 + .12 * (i % 2), 0), 1.05 + .12 * (i % 2), None, r.uniform(-.2, .2), "paper" if i % 3 else "paper2") for i in range(4)]


def s_monday():
    M = base(); L_, _ = mondayset(M, False); es = bench(M, -3.0, 2.8, 3, 3, random.Random(5), .4) + bench(M, 3.0, 2.8, 3, 3, random.Random(6), -.4) + hiding(M); st = Stage(); cr = Crowd(st, es); N = [st.by[o.name] for o in L_]; pv = st.by["pivot"]; st.by["sign"].hide = True
    for n in st.pick("rod"): n.hide = True
    T = [5.22 + i * .09 for i in range(6)]
    def P(t):
        for i, n in enumerate(N): f = in3(T[i] - .22, T[i], t); n.loc[2] = 1.0 + 2.6 * (1 - f) + .10 * abs(spring(t, T[i], 3, 9)); n.rot[1] = .05 * spring(t, T[i], 4, 6) * (-1) ** i
        pv.rot[0] = 1.02 + .012 * math.sin(t * 2) - .5 * in3(6.45, 7.0, t); [setattr(g, "emit", (0, 0, 0)) or setattr(g, "color", (.3, .27, .24)) for g in st.pick("signt")]
        cr.pose(t, gasp=((6.3, 1),), look=lambda t: (0, .8 * ss(6, 6.4, t)))
    cam = lambda t: dict(at=lerp((-2.75, -3.1, .85), (-2.0, -3.7, .95), ss(5.1, 6.9, t)) + hand(t, .008) + shake(t, *[(x, .012) for x in T]), to=lerp((-.05, .1, 1.85), (.0, .2, 2.0), ss(5.1, 6.9, t)), fov=62, focus=3.7, aperture=.03)
    return st, P, cam, lambda t: [SUN, FILL], lambda img, L, t: [dust(img, L, t, T[i], (-1.1 + i * .45, -.25, 1.05), 5, .16, .8, alpha=.25, seed=i) for i in range(6)]


def s_smash():
    M = base(); whole, pcs = mondayset(M, True); es = bench(M, -2.55, 2.5, 2, 3, random.Random(5), .3) + bench(M, 2.55, 2.5, 2, 3, random.Random(6), -.3) + hiding(M); st = Stage(); cr = Crowd(st, es); pv = st.by["pivot"]
    WH = [st.by[o.name] for o in whole]; sd = Shards(st, pcs, (.92, .2, 1.55), (0, -1, .10), 5.2, 3, wave=11, lift=1.6, scatter=1.1, reach=1.7, floors=((0, None), (1.0, (0, 0, 1.5, .27))))
    sim = lambda t: keys(t, (6.8, -.2, lambda a, b, t: 0), (SMASH, 0., lambda a, b, t: clamp((t - a) / (b - a))), (SMASH + .10, .10, lambda a, b, t: (t - a) / (b - a)), (8.45, .47, lambda a, b, t: clamp((t - a) / (b - a)))); st.simtime = sim
    def P(t):
        s = sim(t)
        for i, w in enumerate(WH):                       # a letter stays whole until the blow reaches it
            mine = [k for k, o in enumerate(pcs) if o["letter"] == i]; w.hide = s >= min(sd.release[k] for k in mine)
            for k in mine: sd.nodes[k].hide = not w.hide
        pv.rot[0] = clamp(.075 - s * 1.35 * (1 - .22 * s) if s > 0 else .075 - s * 1.9, -.9, 1.2); on = s > 0
        for g in st.pick("signt"): g.emit = tuple(RED * (1.3 if on else .0)); g.color = tuple(RED * .5 + .06) if on else (.3, .27, .24)
        cr.pose(t, duck=((SMASH + .05, 1.0),))
    cam = lambda t: dict(at=lerp((.15, -5.1, 1.35), (-.25, -4.7, 1.25), ss(6.8, 8.3, t)) + shake(t, (SMASH, .05)), to=np.array((.0, .1, 2.12)), fov=57, focus=4.6, aperture=.028)
    def post(img, L, t): dust(img, L, t, SMASH, [(x, -.2, 1.5) for x in np.linspace(-1.1, 1.1, 7)], 24, .30, 1.5, alpha=.30, col=(.62, .58, .52), life=1.8, spread=(1.2, .6, .7))
    return st, P, cam, lambda t: [dim(SUN, 1 - .4 * (t > SMASH)), FILL, lamp((0, -1.2, 5.2), (0, .8, 1.5), RED, 60 * (t > SMASH), 90)], post


def linkset(M):
    E = M["enamel"]
    for sx in (-1, 1): box("mast", (sx * 1.75, 0, 3), (.26, .4, 6), E, .03); box("mfoot", (sx * 1.75, 0, .1), (.7, 1.3, .2), M["dark"], .02); cyl("screw", (sx * 1.48, 0, 3), .06, 6, M["chrome"])
    box("mbase", (0, 0, .25), (3.7, .8, .5), E, .04)
    up, lo = empty("up"), empty("lo"); up_, lo_ = [], []
    for nm, r_, z, s in (("up", up, 2.98, 1), ("lo", lo, 1.42, -1)):
        box("bar", (0, 0, z + s * .09), (2.75, .34, .18), M["yellow"], .02, r_); box("yoke", (0, 0, z + s * 1.05), (3.1, .42, .26), M["steel"], .03, r_)
        for sx in (-.85, .85): cyl("pull", (sx, 0, z + s * .55), .06, .8, M["chrome"], r_); cyl("cl", (sx, 0, z + s * .24), .13, .14, M["steel"], r_, 6)
    w = text("lnk", "LINKS", 2.45, 1.56, .22, M["steel"], loc=(0, 0, 1.42), bevel=.015, split=True); bpy.context.view_layer.update(); hot = mat("hot", (1, .4, .1)); r = random.Random(4)
    for i, o in enumerate(w):
        me = o.data.copy(); me.transform(o.matrix_world); xs = [v.co.x for v in me.vertices]; cx = (min(xs) + max(xs)) / 2; tilt = (-1) ** i * r.uniform(.25, .5)
        for up__, par in ((1, up), (0, lo)):
            bm = bmesh.new(); bm.from_mesh(me); c = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(cx, 0, 2.16 + r.uniform(-.0, .0)), plane_no=V((tilt, 0, 1 if not up__ else 1)).normalized(), clear_inner=bool(up__), clear_outer=not up__)
            f = bmesh.ops.triangle_fill(bm, edges=[e for e in c["geom_cut"] if isinstance(e, bmesh.types.BMEdge)], use_beauty=True)
            for g in f["geom"]:
                if isinstance(g, bmesh.types.BMFace): g.material_index = 1; g.smooth = False
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces); m2 = bpy.data.meshes.new(f"half{i}{up__}"); bm.to_mesh(m2); bm.free(); m2.materials.append(M["steel"]); m2.materials.append(hot); obj(f"half{i}{up__}", m2, None, par)
        bpy.data.objects.remove(o)
    lampbox(M, "sign", "MYTH", (0, -.62, .56), 2.1, .80, tuple(RED))
gap = lambda t: keys(t, (8.2, 0), (8.60, .0), (8.68, .028, out3), (9.40, .045), (9.50, .10, out3), (10.20, .125), (10.28, .175, out3), (SNAP, .20), (SNAP + .10, .62, out3), (11.7, .80))
def linkpose(st):
    hots = [n for n in st.nodes if n.mat == "hot"]; sg = st.pick("signt")
    def P(t):
        g = gap(t); q = ss(8.4, 10.6, t); j = .004 * math.sin(t * 95) * q * (t < SNAP); st.by["up"].loc[:] = (j, 0, g + .10 * spring(t, SNAP, 4, 5)); st.by["lo"].loc[:] = (-j, 0, -g * .75 - .06 * spring(t, SNAP, 5, 5))
        h = ss(8.60, 8.75, t) * (2.5 + 5.5 * ss(9.2, SNAP, t)) * (1 - .8 * ss(SNAP + .2, 11.6, t))
        for n in hots: n.emit = tuple(np.array((1., .28, .04)) * h); n.color = (.2, .1, .06)
        for n in sg: on = t >= SNAP; n.emit = tuple(RED * 1.3 * on); n.color = tuple(RED * .5 + .06) if on else (.3, .27, .24)
    return P


def s_links():
    M = base(); linkset(M); es = bench(M, -3.6, 1.6, 3, 3, random.Random(2), .5) + bench(M, 3.6, 1.6, 3, 3, random.Random(3), -.5); st = Stage(); cr = Crowd(st, es); lp = linkpose(st)
    def P(t): lp(t); cr.pose(t, gasp=((9.5, 1.5),), look=lambda t: (0, .5))
    cam = lambda t: dict(at=lerp((1.25, -5.3, 1.75), (.45, -4.6, 1.6), ss(8.2, 10.5, t)) + hand(t, .008) + shake(t, (8.64, .015), (9.44, .03)), to=lerp((0, 0, 2.2), (0, 0, 1.93), ss(8.2, 10.5, t)), fov=60, focus=lerp(5.3, 4.5, ss(8.2, 10.5, t)), aperture=.03)
    pts = [(x, -.14, 2.16) for x in np.linspace(-1.1, 1.1, 12)]
    def post(img, L, t): sparks(img, L, t, 8.62, pts, 40, 2.0, seed=2); sparks(img, L, t, 9.42, pts, 90, 2.8, seed=3); dust(img, L, t, 9.42, pts, 10, .16, .7, alpha=.22)
    return st, P, cam, lambda t: [dim(SUN, 1 - .25 * ss(9, 10.4, t)), FILL, lamp((0, -1.4, 2.16), (0, 0, 2.16), AMBER, 5 * ss(8.6, 9.6, t), 130, .1, 0)], post


def s_snap():
    M = base(); linkset(M); es = bench(M, -2.6, 2.6, 2, 3, random.Random(2), .35) + bench(M, 2.6, 2.6, 2, 3, random.Random(3), -.35); st = Stage(); cr = Crowd(st, es); lp = linkpose(st)
    def P(t): lp(t); cr.pose(t, duck=((SNAP, 1),))
    cam = lambda t: dict(at=np.array((-1.95 + .3 * ss(10.0, 11.5, t), -4.35, .72)) + shake(t, (10.24, .02), (SNAP, .06)), to=np.array((.02, 0, 2.1)) + shake(t, (SNAP, .03)), fov=66, focus=3.9, aperture=.03, roll=-4)
    pts = [(x, -.14, 2.16) for x in np.linspace(-1.1, 1.1, 12)]
    def post(img, L, t): sparks(img, L, t, 10.22, pts, 60, 2.4, seed=5); sparks(img, L, t, SNAP, pts, 150, 5.2, seed=8, life=.8); dust(img, L, t, SNAP, pts, 14, .25, 1.4, alpha=.25)
    return st, P, cam, lambda t: [dim(SUN, 1 - .4 * (t >= SNAP)), FILL, lamp((-1.5, -4, 4.4), (0, 0, 2.2), RED, 60 * (t >= SNAP), 80)], post


def trustset(M, whole=True, plate=True):
    P = press(M, "FACT", tuple(GREEN)); text("tru", "TRUST", 2.35, 1.10, .5, M["brass"], loc=(0, 0, 1.02), bevel=.028); pcs = []
    text("dom", "DOMAIN", 2.05, .46, .07, M["brass"], loc=(0, -.785, .16), bevel=.01); [setattr(o, "location", (0, 0, -9)) for o in []]
    if plate:
        r_ = empty("mroot", (0, -.80, 3.35 + .63)); a = box("mplate", (0, 0, 0), (2.56, .07, .86), M["enamel"], .02, r_); b = text("mt", "MYTH", 1.95, .58, .07, M["white"], parent=r_, loc=(0, -.06, -.29), bevel=.008, split=True)
        if not whole:
            r_.location = (0, -.80, 2.14 + .63); bpy.context.view_layer.update(); r = random.Random(7); pcs = shatter(a, 34, r, M["raw"], (0, -.8, 2.5), .4)
            for o in b: q = shatter(o, 5, r, None); [setattr(k, '["l"]', 1) if False else k.__setitem__("l", 1) for k in q]; pcs += q
            for o in [a] + b: bpy.data.objects.remove(o)
    return P, pcs


def unlit(st, k):
    """The word on the bed: a dark shape until the blow, brass after it."""
    b = MATS["brass"][0]
    for n in st.pick("tru") + st.pick("dom"): n.color = tuple(lerp((.012, .013, .016), b, k)); n.rough = float(.55 + (.19 - .55) * k)


def s_flight():
    """Over the heads of the audience, past the columns, down to the new word."""
    M = base(); trustset(M); es = stands(M, 3) + bench(M, 3.1, -2.1, 3, 2, random.Random(14), -1.87); st = Stage(); cr = Crowd(st, es)
    def P(t):
        z = keys(t, (11.3, 2.35), (13.2, 3.35), (14.0, 3.42)); st.by["platen"].loc[2] = z; st.by["mroot"].loc[2] = z + .63; cr.pose(t, look=lambda t: (0, .4))
        unlit(st, 0.)
        for g in st.pick("signt"): g.color = (.2, .22, .2)
        for g in st.pick("mt"): g.color = tuple(RED * .55 + .03); g.emit = tuple(RED * .35)
    K = [((4.75, -3.55, 2.55), (0, .1, 1.5)), ((3.7, -4.7, 2.5), (0, 0, 1.7)), ((1.9, -4.9, 1.2), (0, 0, 1.9)), ((.25, -4.75, 1.02), (0, 0, 2.02))]
    def cam(t):
        x = clamp((t - 11.45) / (14.1 - 11.45)); x = x * x * (3 - 2 * x) * .75 + x * .25; b = [(1 - x) ** 3, 3 * x * (1 - x) ** 2, 3 * x * x * (1 - x), x ** 3]
        a, to = sum(np.array(k[0]) * w for k, w in zip(K, b)), sum(np.array(k[1]) * w for k, w in zip(K, b)); return dict(at=a + hand(t, .006), to=to, fov=lerp(66, 60, x), focus=max(1.2, np.linalg.norm(a - np.array((0, -.2, 1.6)))), aperture=.03, roll=-4 * math.sin(math.pi * x), room=.62 - .20 * ss(11.4, 13.2, t))
    return st, P, cam, lambda t: [dim(SUN, .60 - .42 * ss(11.4, 13.0, t), (.9, .97, 1.1)), dim(FILL, .3), lamp((-3, 3.6, 4.5), (0, 0, 1.6), (.75, .88, 1), 60, 70)], None


def s_slam():
    """The press meets something that does not give. The sign MYTH breaks off, FACT is behind it."""
    M = base(); _, pcs = trustset(M, False); es = stands(M, 3); st = Stage(); cr = Crowd(st, es); L_ = [k for k in pcs if k.get("l")]
    Shards(st, pcs, (0, -.55, 2.25), (0, -1, .25), 2.7, 5, wave=6, lift=.5, scatter=.9, floors=((0, None), (1.0, (0, 0, 1.6, .7))), reach=1.8, spin=6)
    sim = lambda t: keys(t, (14, -.3), (SLAM, 0., lambda a, b, t: clamp((t - a) / (b - a))), (SLAM + .09, .07, lambda a, b, t: clamp((t - a) / (b - a))), (14.95, .50, lambda a, b, t: clamp((t - a) / (b - a))), (15.3, .80, lambda a, b, t: clamp((t - a) / (b - a)))); st.simtime = sim
    sh = [st.by[o.name] for o in pcs]; root0 = [n.track[2].copy() for n in sh]; mt = [n for o in L_ for n in [st.by[o.name]] + [c for c in st.nodes if c.parent is st.by[o.name]]]
    fall_ = lambda t: 2.12 + (3.42 - 2.12) * (1 - in3(SLAM - .17, SLAM, t)) if t < SLAM else 2.12 + .10 * abs(spring(t, SLAM, 3.2, 7))
    def P(t):
        z = fall_(t); st.by["platen"].loc[2] = z; off = z - 2.14 if t < SLAM else 0
        for n, m in zip(sh, root0): n.track = (0, 120, m if off == 0 else (m[:2] + np.array([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, off]])))
        for n in mt: n.color = tuple(RED * .55 + .03); n.emit = tuple(RED * (.35 if t < SLAM else .1))
        unlit(st, ss(SLAM - .01, SLAM + .10, t)); k = ss(SLAM + .16, SLAM + .36, t)
        for g in st.pick("signt"): g.emit = tuple(GREEN * 1.5 * k); g.color = tuple(lerp((.2, .22, .2), GREEN * .5 + .05, k))
        cr.pose(t, duck=((SLAM, .35),), hop=((SLAM + .55, 3),))
    cam = lambda t: dict(at=lerp((.25, -4.75, 1.02), (.12, -4.95, 1.12), ss(14.1, 15.2, t)) + shake(t, (SLAM, .085)), to=np.array((0, 0, 2.02)) + shake(t, (SLAM, .05)), fov=60, focus=4.3, aperture=.03, roll=1.2 * spring(t, SLAM, 4, 6), probe=(0, -4.4, 1.3), room=.42 + .58 * ss(SLAM - .01, SLAM + .14, t))
    pts = [(x, -.3, 2.12) for x in np.linspace(-1.15, 1.15, 14)]
    def post(img, L, t): sparks(img, L, t, SLAM, pts, 230, 5.5, col=(9, 5.5, 2.0), life=.75, seed=11, spread=(1.3, 1, .6)); dust(img, L, t, SLAM, pts, 16, .28, 1.8, alpha=.26)
    return st, P, cam, lambda t: [dim(SUN, .18 + .72 * ss(SLAM - .01, SLAM + .14, t) + .25 * ss(SLAM + .3, SLAM + .8, t)), FILL, lamp((-3, 3.6, 4.5), (0, 0, 1.6), (.75, .88, 1), 60 * (1 - ss(SLAM, SLAM + .14, t)), 70), lamp((1.8, -4.5, 3.8), (0, 0, 1.9), GREEN, 34 * ss(SLAM + .16, SLAM + .4, t), 80)], post


def s_domain():
    """Down to what it stands on."""
    M = base(); trustset(M, plate=False); st = Stage(); D = st.pick("dom")
    def P(t):
        st.by["platen"].loc[2] = 2.12; k = ss(15.45, 15.8, t)
        for g in D: g.emit = tuple(np.array((1., .62, .18)) * .55 * k)
        for g in st.pick("signt"): g.emit = tuple(GREEN * 1.5); g.color = tuple(GREEN * .5 + .05)
    cam = lambda t: dict(at=lerp((-1.7, -4.9, 2.6), (-2.45, -4.5, .62), ss(15.0, 16.8, t)) + hand(t, .006), to=lerp((0, -.2, 1.55), (.05, -.30, 1.32), ss(15.0, 16.5, t)), fov=62, focus=4.8, aperture=.03, room=1 - .35 * ss(15.4, 15.9, t))
    return st, P, cam, lambda t: [dim(SUN, 1.15), FILL, lamp((.8, -3.4, 1.0), (0, -.7, .4), AMBER, 5 * ss(15.45, 15.8, t), 90, .3, 0)], lambda img, L, t: dust(img, L, t, 15.0, [(x, -.8, 1.0) for x in (-1, 0, 1)], 6, .2, .5, alpha=.15, rise=-.3)


def s_separate():
    """One block becomes three, each with its own sender."""
    M = base(); B = []
    for i, c in enumerate(("enamel", "yellow", "cream")):
        r_ = empty(f"blk{i}", (0, 0, 0)); box("bk", (0, 0, .5), (1.0, 1.0, .84), M[c], .05, r_); box("bkt", (0, 0, .93), (1.06, 1.06, .06), M["steel"], .015, r_); text("at", "@", .62, .62, .06, M["brass"], font="barlow-condensed-700", parent=r_, loc=(0, -.53, .19), bevel=.008)
        for sx in (-.36, .36):
            for sy in (-.36, .36): cyl("wh", (sx, sy, .06), .07, .09, M["rubber"], r_, 24, (0, math.pi / 2, 0))
        B.append(envelope(M, f"own{i}", (0, 0, .96), 1.55, r_))
    paint = mat("white", (1, 1, 1)); text("fl", "SEPARATE", 2.9, .80, .012, M["enamel"], loc=(0, -1.95, .004), rot=(0, 0, 0), bevel=0)
    text("fl2", "DOMAINS", 2.9, .80, .012, M["enamel"], loc=(0, -2.92, .004), rot=(0, 0, 0), bevel=0)
    for x in (-.6, .6): box("ln", (x * 1.02, .9, .004), (.05, 3.4, .008), paint, 0)
    st = Stage(); cr = Crowd(st, B, 3)
    def P(t):
        q = out3(16.98, 17.55, t)
        for i in range(3): n = st.by[f"blk{i}"]; n.loc[:] = ((i - 1) * (1.0 + .24 * q), (-.12 if i == 1 else .10) * q + .35, 0); n.rot[2] = (i - 1) * -.05 * q + .02 * spring(t, 17.35 + i * .05, 3, 6)
        cr.pose(t, hop=((17.45, .8),), look=lambda t: (0, -.2))
    cam = lambda t: dict(at=lerp((-.60, -5.45, 5.15), (.20, -5.4, 5.2), ss(16.6, 18.5, t)) + hand(t, .008), to=(0, -1.55, .30), fov=57, focus=6.1, aperture=.03)
    return st, P, cam, lambda t: [dim(SUN, 1.2), FILL], lambda img, L, t: dust(img, L, t, 17.0, [(-.5, -.2, .05), (.5, -.2, .05)], 8, .2, .8, alpha=.18)


def s_warm():
    M = base(); hot = mat("cold", (.4, .4, .4)); a = text("hotA", "WARM", 2.05, .98, .30, hot, loc=(0, 0, 1.55), bevel=0, split=True); b = text("hotB", "UP", 1.05, .98, .30, hot, loc=(-.42, 0, .42), bevel=0, split=True); [remesh(o, .0095, "cold") for o in a + b]
    box("tb", (0, 0, .20), (2.6, .9, .4), M["enamel"], .04); box("sh", (0, 0, 1.48), (2.4, .5, .09), M["steel"], .015)
    for sx in (-1.12, 1.12): box("su", (sx, .12, .9), (.10, .2, 1.1), M["enamel2"], .015)
    for i in range(7): cyl("coil", (0, -.30 + i * .1, .425), .022, 2.3, mat("coil", (.3, .3, .3)), rot=(0, math.pi / 2, 0), seg=16)
    e = envelope(M, "cosy", (.62, -.08, .45), 1.45, yaw=-.15); st = Stage(); cr = Crowd(st, [e]); st_ = MATS.setdefault("cold", ((.42, .43, .46), .3, .8, .2, 0, 0)); MATS.setdefault("coil", ((.2, .2, .2), .4, .6, 0, 0, 0)); H = st.pick("hotA") + st.pick("hotB"); C = st.pick("coil"); o = {n.name: k for k, n in enumerate(st.pick("hotB") + st.pick("hotA"))}
    heat = lambda t, d=0.: ss(18.45 + d, 19.65 + d * .4, t)
    def P(t):
        for n in H: k = heat(t, o[n.name] * .08); n.emit = tuple(np.array((1.0, .21 * k + .02, .015 * k)) * (k ** 1.6) * .52); n.color = tuple(lerp((.42, .45, .50), (.30, .10, .04), k))
        for n in C: k = heat(t, -.25); n.emit = tuple(np.array((1., .25, .03)) * 4 * k * k)
        cr.pose(t, look=lambda t: (-.6, .6 * ss(18.6, 19.2, t))); n = st.by[e["root"].name]; n.rot[1] += .05 * math.sin(t * 5) * heat(t)
    cam = lambda t: dict(at=lerp((-1.65, -3.5, .85), (-1.0, -3.75, 1.15), ss(18.3, 20, t)) + hand(t, .006), to=(0, 0, 1.50), fov=58, focus=3.7, aperture=.03, room=.55)
    return st, P, cam, lambda t: [dim(SUN, .30, (.80, .95, 1.2)), dim(FILL, .5), lamp((0, -1.6, 1.6), (0, .4, 1.4), (1, .36, .07), 1.5 * heat(t) ** 1.6, 150, .4, 0)], None


def s_pace():
    """Single file through the hall, past the big letters on the wall."""
    M = base(); text("w1", "HUMAN", 3.0, 1.45, .20, M["enamel2"], loc=(0, 4.40, 3.85), bevel=.012); text("w2", "PACE", 3.0, 1.45, .20, M["enamel2"], loc=(0, 4.40, 2.18), bevel=.012); box("wk", (0, 1.4, .30), (26, 1.0, .60), M["wood"], .02); box("wk2", (0, .92, .55), (26, .03, .12), M["yellow"], 0)
    es = [envelope(M, f"wlk{i}", (0, 1.4, .6), 1.75, None, 0) for i in range(7)]; st = Stage(); cr = Crowd(st, es, 5); N = [st.by[e["root"].name] for e in es]
    def P(t):
        cr.pose(t, look=lambda t: (.7, 0), calm=.3)
        for i, n in enumerate(N):
            ph = (t - 19.9) * 1.55 + i * .5; s = math.floor(ph); f = ph - s; m = ss(.18, .82, f); j = math.sin(math.pi * clamp((f - .18) / .64)); n.loc[:] = (-2.7 + (s + m) * .62 + (i - 2.2) * 1.12 + (2 - i) * .31 * 0, 1.4, .6 + .20 * j); q = math.exp(-((f - .88) / .08) ** 2) * .16 - .12 * j; n.scale[:] = 1.75 * np.array([1 + q * .7, 1, 1 - q]); n.rot[:] = (0, .10 * j, .35)
    cam = lambda t: dict(at=lerp((-.55, -3.2, 1.05), (.25, -3.2, 1.05), (t - 19.9) / 1.4) + hand(t, .006), to=lerp((-.05, 4.4, 2.75), (.03, 4.4, 2.75), (t - 19.9) / 1.4), fov=49, focus=6.2, aperture=.05)
    return st, P, cam, lambda t: [dim(SUN, 1.25), FILL], None


def print_card(lines, w=1024, h=1024, bg=(222, 200, 160), ink=(3, 46, 24), font="anton-400"):
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new("RGBA", (w, h), bg + (255,)); d = ImageDraw.Draw(im); y = h * .10
    for s, fr in lines: f = ImageFont.truetype(f"{CACHE}/fonts/{font}.ttf", 400); b = f.getbbox(s); f = ImageFont.truetype(f"{CACHE}/fonts/{font}.ttf", int(400 * w * fr / (b[2] - b[0]))); b = f.getbbox(s); d.text(((w - b[2] + b[0]) / 2 - b[0], y - b[1]), s, font=f, fill=ink); y += b[3] - b[1] + h * .07
    return np.array(im)


def s_reading():
    """One of them opens; a letter comes out."""
    M = base(); big = envelope(M, "hero", (0, 0, 1.0), 3.6, None, .0); box("dk", (0, .1, .47), (6, 1.3, 1.06), M["wood"], .03); es = bench(M, 0, 2.6, 5, 3, random.Random(12), 0, .8, 1.2)
    me = bpy.data.meshes.new("card"); me.from_pydata([(-.88, 0, 0), (.88, 0, 0), (.88, 0, 1.76), (-.88, 0, 1.76)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); [setattr(u.data[i], "uv", v) for i, v in enumerate([(0, 1), (1, 1), (1, 0), (0, 0)])]; obj("card", me, M["paper"], None, (0, -.02, 1.2))
    box("cardb", (0, .012, .58), (1.76, .015, 2.36), M["paper"], .004, bpy.data.objects["card"]); st = Stage([print_card([("LET'S", .80), ("TALK", .80)])]); cr = Crowd(st, [big]); c2 = Crowd(st, es, 7); st.by["card"].print_ = 0; st.by["cardb"].parent = st.by["card"]; h = st.by[big["flap"].name]
    def P(t):
        cr.pose(t, look=lambda t: (0, .8 * ss(21.4, 21.8, t))); c2.pose(t, gasp=((21.6, .4),), hop=((21.95, 3),)); h.scale[2] = 1 - .42 * out3(21.38, 21.72, t); h.rot[0] = -.1 - 2.85 * out3(21.38, 21.72, t) + .15 * spring(t, 21.72, 3, 6); r = out3(21.55, 22.1, t); st.by["card"].loc[2] = .58 + 2.30 * r + .05 * spring(t, 22.05, 2.5, 5); st.by["card"].rot[1] = .035 * r + .02 * math.sin(t * 2)
    cam = lambda t: dict(at=lerp((1.35, -4.6, 1.75), (.55, -4.75, 2.2), ss(21.1, 22.6, t)) + hand(t, .008), to=lerp((0, 0, 2.15), (0, 0, 2.92), ss(21.3, 22.0, t)), fov=lerp(50, 55, ss(21.3, 22.0, t)), focus=4.75, aperture=.045)
    return st, P, cam, lambda t: [dim(SUN, 1.25), FILL], None


def s_brand():
    M = base(); press(M, "MAILINFRA", tuple(GREEN)); B = [empty(f"mini{i}", ((i - 1) * .86, -.05, 1.02)) for i in range(3)]; [(box("mb", (0, 0, .36), (.74, .74, .72), M[c], .04, b), text("ma", "@", .5, .5, .05, M["brass"], font="barlow-condensed-700", parent=b, loc=(0, -.39, .10), bevel=.008)) for b, c in zip(B, ("yellow", "red", "cream"))]; es = stands(M, 3); st = Stage(); cr = Crowd(st, es); H = [23.02]
    def P(t):
        z = keys(t, (22.6, 2.5), (22.84, 2.6), (H[0], 1.09, in3), (H[0] + .32, 1.09), (H[0] + .78, 2.15), (24.3, 2.3)); q = clamp((z - 1.06) / .72) if t > H[0] else 0; [setattr(st.by[f"mini{i}"], "hide", t < H[0]) or st.by[f"mini{i}"].scale.__setitem__(2, max(.03, q + .10 * spring(t, H[0] + .66, 3, 6))) for i in range(3)]; st.by["platen"].loc[2] = z
        for g in st.pick("signt"): g.emit = tuple(GREEN * 1.3 + .12); g.color = tuple(GREEN * .4 + .08)
        cr.pose(t, hop=((22.6, 3),))
    cam = lambda t: dict(at=lerp((1.5, -5.0, 1.9), (.9, -4.6, 2.0), ss(22.6, 24.2, t)) + hand(t, .006) + shake(t, (H[0], .03)), to=(0, 0, 2.15), fov=58, focus=4.6, aperture=.035)
    pts = [(x, -.7, 1.08) for x in np.linspace(-1.2, 1.2, 10)]
    def post(img, L, t): [sparks(img, L, t, h, pts, 90, 3.6, seed=int(h * 9), spread=(1, 1, .4), up=1) for h in H]; [dust(img, L, t, h, pts, 9, .2, 1., alpha=.2, seed=int(h * 7)) for h in H]
    return st, P, cam, lambda t: [dim(SUN, 1.1), FILL, lamp((2, -4, 3.6), (0, 0, 2), GREEN, 14, 80)], post


STAMP = [(24.40, 0), (25.30, 1), (27.02, 2)]
def s_offer():
    """The press now prints: three strokes, three lines, hot and then cooling, and everybody comes to look."""
    M = base(); st_mat = mat("ink", (1, 1, 1)); rows = [(("START FREE", 2.48, .64, 1.17),), (("MAILINFRA.CO", 2.62, .54, .42),), (("ONLY PAY", 1.75, .43, -.22), ("WHEN IT WORKS", 2.5, .43, -.80))]
    box("tbl", (0, .35, .40), (3.5, 3.3, .8), M["enamel"], .05); box("sht", (0, .42, .83), (3.0, 2.95, .06), M["black"], .012)
    for sx in (-1.42, 1.42):
        for y in (-.98, 1.82): cyl("bolt", (sx, y, .87), .05, .05, M["chrome"], seg=6)
    T = []
    for k, rr in enumerate(rows):
        for s, w, h, y in rr: T.append((k, text(f"ln{k}", s, w, h, .05, st_mat, loc=(0, y, .872), rot=(0, 0, 0), bevel=.010)))
    for i in range(16): box("hz", (-3 + i * .4, -1.95, .005), (.4, .26, .01), M["yellow" if i % 2 else "black"], 0)
    hd = empty("head", (5, 0, 2)); box("hb", (0, 0, .30), (3.0, 1.25, .5), M["enamel"], .05, hd); box("hf", (0, 0, .03), (2.9, 1.15, .10), M["steel"], .015, hd); box("ha", (3.2, 0, .34), (3.6, .34, .28), M["yellow"], .03, hd); cyl("hc", (0, 0, .62), .3, .25, M["chrome"], hd)
    r = random.Random(4); es = [envelope(M, f"v{i}", p, 1.35, None, yw) for i, (p, yw) in enumerate([((-2.15, 2.75, .0), .3), ((-1.3, 2.95, .0), .1), ((-.45, 3.0, .0), .0), ((.45, 2.95, .0), -.05), ((1.3, 3.0, .0), -.1), ((2.15, 2.75, .0), -.3)])]
    for e in es: box("st", (e["base"].x, e["base"].y, .42), (.8, .5, .84), M["wood"], .02); e["base"].z = .85; e["root"].location.z = .85
    st = Stage(); MATS["ink"] = ((.9, .86, .76), .35, .1, .3, 0, 0); cr = Crowd(st, es, 2); N = [(k, st.by[o.name]) for k, o in T]; yc = [1.51, .69, -.29]
    def P(t):
        x, y, z = 5.6, yc[0], 2.0
        for h, k in STAMP:
            if h - .42 < t < h + .75: x = keys(t, (h - .42, 5.6), (h - .13, 0., out3), (h + .10, 0.), (h + .50, 5.8, in3)); z = keys(t, (h - .42, 1.75), (h - .10, 1.7), (h, .89, in3), (h + .08, .89), (h + .20, 1.12)); y = yc[k]
        st.by["head"].loc[:] = (x, y, z); st.by["head"].scale[1] = 1.0 if t > 26 else .60
        for k, n in N:
            h = STAMP[k][0]; n.hide = t < h; c = math.exp(-max(t - h - .1, 0) * 2.0); tc = np.array((1., .98, .92)) if k != 1 else np.array((.30, 1., .45)); n.color = tuple(lerp((.92, .88, .78) if k != 1 else (.22, .80, .36), (.5, .15, .05), c)); n.emit = tuple(lerp(tc * .22, np.array((1., .26, .035)) * 3.2, c)) if k != 1 else tuple(lerp(tc * (.22 + .75 * math.exp(-((t - 28.1) / .16) ** 2)), np.array((1., .26, .035)) * 3.2, c))
        cr.pose(t, hop=((24.55, .5), (25.4, .5), (27.15, 2.5), (28.1, 1)), look=lambda t: (0, -.8))
    near = lambda t: dict(at=lerp((-1.75, -3.0, 2.95), (-1.2, -3.15, 3.1), ss(24.0, 25.1, t)) + hand(t, .008) + shake(t, (24.40, .04)), to=(-.04, 1.30, .92), fov=61, focus=5.2, aperture=.035)
    cam = lambda t: near(t) if t < 25.05 else dict(at=lerp((.45, -3.0, 5.75), (-.15, -2.75, 5.95), ss(24.1, 28.6, t)) + hand(t, .008) + shake(t, *[(h, .035) for h, _ in STAMP]), to=lerp((0, .10, .8), (0, .12, .8), ss(24.1, 28, t)), fov=53, focus=5.75, aperture=.03, roll=lerp(1.2, -.6, ss(24.1, 28.6, t)))
    def post(img, L, t):
        for h, k in STAMP: q = np.random.default_rng(k + 3); hy = .62 if k == 2 else .37; pts = [(s * 1.48, yc[k] + q.uniform(-hy, hy), .9) for s in (-1, 1) for _ in range(24)] + [(q.uniform(-1.45, 1.45), yc[k] - hy, .9) for _ in range(70)]; sparks(img, L, t, h, pts, 90, 3.2, seed=k + 20, spread=(1, 1, .3), up=1); dust(img, L, t, h + .06, [(q.uniform(-1.3, 1.3), yc[k] + q.uniform(-.3, .3), .95) for _ in range(14)], 14, .20, .5, alpha=.20, seed=k, col=(.8, .74, .66), life=1.7, rise=.5)
    return st, P, cam, lambda t: [dim(SUN, 1.05), FILL], post


SHOTS = [("hook", 0, s_hook), ("crush", 2.75, s_crush), ("splat", 4.43, s_splat), ("monday", 5.07, s_monday), ("smash", 6.87, s_smash), ("links", 8.27, s_links), ("snap", 10.07, s_snap), ("flight", 11.43, s_flight), ("slam", 14.07, s_slam),
         ("domain", 15.2, s_domain), ("separate", 16.77, s_separate), ("warm", 18.37, s_warm), ("pace", 19.93, s_pace), ("reading", 21.2, s_reading), ("brand", 22.7, s_brand), ("offer", 24.13, s_offer)]
def shot_of(f):
    k = 0
    for i, s in enumerate(SHOTS):
        if f >= round(s[1] * FPS): k = i
    return k

def render(frames, w, h, passes, folder, shadow):
    """frames: list of film frames. One world at a time; a finished picture is never made twice."""
    os.makedirs(folder, exist_ok=True); part, of = (int(x) for x in os.environ.get("PART", "0/1").split("/")); todo = [f for f in frames if not os.path.exists(f"{folder}/{f:04d}.png")]; todo = todo[part::of]
    for k, (name, a, fn) in enumerate(SHOTS):
        fs = [f for f in todo if shot_of(f) == k]
        if not fs: continue
        t0 = time.time(); st, pose, cam, lights, post = fn(); C = Camera(st, w, h, shadow)
        for f in fs:
            t = f / FPS; img = C.shot(t, pose, cam, lights(t), {k: tuple(v_ * cam(t).get("room", 1) for v_ in v) for k, v in ROOM.items()}, haze=.0035, passes=passes, probe=cam(t).get("probe", (0, -1.6, 2.2))); img = img.copy()
            if post: post(img, Lens(cam(t), w, h), t)
            p = f"{folder}/{f:04d}"; cv2.imwrite(p + "_.png", tone(img, 1.12, seed=f)[..., ::-1]); os.replace(p + "_.png", p + ".png")
        print(name, len(fs), "pictures", round((time.time() - t0) / len(fs), 2), "s each", flush=True); C.c.release()

if __name__ == "__main__":
    mode, rest = sys.argv[1], sys.argv[2:]; names = [s[0] for s in SHOTS]; F = list(range(NF))
    if rest and not rest[0][0].isdigit(): F = [f for f in F if names[shot_of(f)] in rest[0].split(",")]
    elif rest: F = [int(x) for x in rest[0].split(",")]
    if mode == "draft": render(F[::2] if len(rest) < 2 else F, 360, 640, 8, OUT + "/draft", 768)
    if mode == "still": render(F, 540, 960, 14, OUT + "/still", 1024)
    if mode == "film": render(F, 1080, 1920, 24, OUT + "/frames", 1536)
