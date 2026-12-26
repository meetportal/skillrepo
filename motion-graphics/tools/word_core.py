"""Meshes, materials and the bridge to the ray tracer of the word-guess films. Metres, z up, boards look towards negative y."""
import ctypes
import json
import math
import pathlib

import cv2
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "out/word"
CACHE = OUT / "cache"
FPS = 30
W, H = 1080, 1920


# ---------------------------------------------------------------- poses
def T(x=0, y=0, z=0):
    m = np.eye(4); m[:3, 3] = (x, y, z); return m


def R(axis, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a); m = np.eye(4)
    i, j = {"x": (1, 2), "y": (2, 0), "z": (0, 1)}[axis]
    m[i, i] = c; m[j, j] = c; m[i, j] = -s; m[j, i] = s
    return m


def Sc(x, y=None, z=None):
    return np.diag([x, x if y is None else y, x if z is None else z, 1.0])


def about(p, m):
    return T(*p) @ m @ T(-p[0], -p[1], -p[2])


# ---------------------------------------------------------------- easing
def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def smooth(x):
    x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10)


def ease_out(x):
    x = clamp(x); return 1 - (1 - x) ** 3


def ease_in(x):
    x = clamp(x); return x ** 3


def ramp(t, a, b):
    return clamp((t - a) / max(1e-6, b - a))


def settle(t, freq=5.0, damp=7.0):
    """0 to 1 with weight: goes over the mark a little and comes to rest (t in seconds from the start)"""
    return 0.0 if t <= 0 else 1 - math.exp(-damp * t) * math.cos(2 * math.pi * freq * t / 2)


def bounce_fall(t, height, g=9.81, rest=0.22):
    """height above the floor for a thing that lands at t = 0 after falling from `height`, then hops twice"""
    if t <= 0:
        return min(height, 0.5 * g * t * t)
    v = math.sqrt(2 * g * height) * rest
    for _ in range(3):
        d = 2 * v / g
        if t < d:
            return v * t - 0.5 * g * t * t
        t -= d; v *= rest
    return 0.0


def keys(t, ks, ease=smooth):
    """value at t of [(time, value), ...]; values are numbers or arrays"""
    if t <= ks[0][0]:
        return np.asarray(ks[0][1], float)
    for (a, x), (b, y) in zip(ks, ks[1:]):
        if t < b:
            k = ease((t - a) / max(1e-6, b - a))
            return np.asarray(x, float) * (1 - k) + np.asarray(y, float) * k
    return np.asarray(ks[-1][1], float)


# ---------------------------------------------------------------- meshes
class Part:
    """a bag of triangles; every shape method adds to it"""

    def __init__(self, scene, name):
        self.S, self.name, self.v, self.t, self.n, self.u, self.m, self.k, self.labels = scene, name, [], [], [], [], [], 0, []

    def raw(self, V, F, N, U, mat, m=None):
        V = np.asarray(V, float).reshape(-1, 3); F = np.asarray(F, np.int64).reshape(-1, 3); N = np.asarray(N, float).reshape(-1, 3, 3)
        if m is not None:
            V = V @ m[:3, :3].T + m[:3, 3]
            N = N @ np.linalg.inv(m[:3, :3])
            N = N / np.maximum(1e-9, np.linalg.norm(N, axis=2, keepdims=True))
            if np.linalg.det(m[:3, :3]) < 0:
                F = F[:, ::-1]; N = N[:, ::-1]
        U = np.zeros((len(F), 3, 2)) if U is None else np.asarray(U, float).reshape(-1, 3, 2)
        self.v.append(V); self.t.append(F + self.k); self.n.append(N); self.u.append(U)
        mid = mat if isinstance(mat, np.ndarray) else np.full(len(F), self.S.mat_id(mat))
        self.m.append(mid); self.k += len(V)
        return self

    def grid(self, P, N, mat, m=None, U=None, close=False):
        """a rectangular net of points with normals"""
        a, b = P.shape[:2]
        i = np.arange(a * b).reshape(a, b)
        q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
        F = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
        P = P.reshape(-1, 3); N = N.reshape(-1, 3)
        ar = np.linalg.norm(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]), axis=1)
        F = F[ar > 1e-14]
        g = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
        flip = (g * N[F].mean(1)).sum(1) < 0
        F[flip] = F[flip][:, ::-1]
        return self.raw(P, F, N[F], None if U is None else U.reshape(-1, 2)[F], mat, m)

    def box(self, at, size, mat, r=0.004, seg=3, m=None):
        """box with round edges: centre, full size, radius"""
        h = np.asarray(size, float) / 2; r = min(r, h.min() * 0.98)
        M = T(*at) if m is None else m @ T(*at)
        a = np.sin(np.linspace(0, 1, seg + 1) * math.pi / 4) / math.cos(math.pi / 4) if r > 0 else np.array([1.0])
        a = np.tan(np.linspace(0, 1, seg + 1) * math.pi / 4)     # even arcs from 0 to 45 degrees
        for ax in range(3):
            i, j = (ax + 1) % 3, (ax + 2) % 3
            def line(L):
                return np.concatenate([-(L - r) - r * a[::-1], (L - r) + r * a]) if r > 0 else np.array([-L, L])
            p, q = np.meshgrid(line(h[i]), line(h[j]), indexing="ij")
            for s in (-1, 1):
                Q = np.zeros(p.shape + (3,)); Q[..., i] = p; Q[..., j] = q; Q[..., ax] = s * h[ax]
                C = np.clip(Q, -(h - r), h - r); D = Q - C
                D = D / np.maximum(1e-12, np.linalg.norm(D, axis=-1, keepdims=True))
                self.grid(C + D * r, D, mat, M)
        return self

    def lathe(self, prof, mat, at=(0, 0, 0), axis="z", seg=48, m=None, sharp=35):
        """turned shape from [(radius, height), ...] along the axis; edges flatter than `sharp` degrees are smooth"""
        P = np.asarray(prof, float); th = np.linspace(0, 2 * math.pi, seg + 1); c, s = np.cos(th), np.sin(th)
        M = T(*at) @ {"z": np.eye(4), "y": R("x", 90), "x": R("y", 90)}[axis]
        M = M if m is None else m @ M
        d = np.diff(P, axis=0); nn = np.stack([d[:, 1], -d[:, 0]], 1); nn /= np.maximum(1e-12, np.linalg.norm(nn, axis=1, keepdims=True))
        for k in range(len(d)):
            if np.linalg.norm(d[k]) < 1e-9:
                continue
            na = nb = nn[k]
            if k and nn[k] @ nn[k - 1] > math.cos(math.radians(sharp)):
                na = nn[k] + nn[k - 1]
            if k < len(d) - 1 and nn[k] @ nn[k + 1] > math.cos(math.radians(sharp)):
                nb = nn[k] + nn[k + 1]
            ring = lambda p: np.stack([p[0] * c, p[0] * s, np.full_like(c, p[1])], -1)  # noqa: E731
            nr = lambda n: np.stack([n[0] * c, n[0] * s, np.full_like(c, n[1])], -1) / np.linalg.norm(n)  # noqa: E731
            self.grid(np.stack([ring(P[k]), ring(P[k + 1])]), np.stack([nr(na), nr(nb)]), mat, M)
        return self

    def cyl(self, at, radius, length, mat, axis="z", r=0.002, seg=40, m=None):
        """cylinder with round edges, centred"""
        h = length / 2; r = min(r, radius * 0.9, h * 0.9); a = np.linspace(0, math.pi / 2, 4)
        lo = [(radius - r + r * math.sin(x), -h + r - r * math.cos(x)) for x in a]; hi = [(radius - r + r * math.cos(x), h - r + r * math.sin(x)) for x in a]
        return self.lathe([(0, -h)] + lo + hi + [(0, h)], mat, at, axis, seg, m)

    def ball(self, at, radius, mat, m=None, seg=32):
        a = np.linspace(-math.pi / 2, math.pi / 2, seg // 2 + 1)
        return self.lathe([(max(0, radius * math.cos(x)), radius * math.sin(x)) for x in a], mat, at, "z", seg, m)

    def tube(self, pts, radius, mat, m=None, seg=14):
        """a wire or pipe through points"""
        P = np.asarray(pts, float); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True)
        up = np.array([0, 0, 1.0]) if abs(d[0][2]) < 0.9 else np.array([1.0, 0, 0]); A, B = [], []
        for q in d:
            a = np.cross(q, up); a /= np.linalg.norm(a); up = np.cross(a, q); A.append(a); B.append(up)
        th = np.linspace(0, 2 * math.pi, seg + 1)
        N = np.asarray(A)[:, None] * np.cos(th)[None, :, None] + np.asarray(B)[:, None] * np.sin(th)[None, :, None]
        return self.grid(P[:, None] + N * radius, N, mat, m)

    def sheet(self, at, size, mat, face="-y", m=None):
        """flat picture carrier with uv, for paper, dials and screens: centre, (width, height)"""
        w, h = size[0] / 2, size[1] / 2
        P = np.array([[[-w, 0, h], [w, 0, h]], [[-w, 0, -h], [w, 0, -h]]]); N = np.zeros((2, 2, 3)); N[..., 1] = -1
        U = np.array([[[0, 1], [1, 1]], [[0, 0], [1, 0]]], float)
        M = T(*at) @ {"-y": np.eye(4), "z": R("x", -90), "y": R("z", 180), "x": R("z", 90), "-x": R("z", -90)}[face]
        return self.grid(P, N, mat, M if m is None else m @ M, U)

    def outline(self, loops, depth, mat, bevel=0.0, at=(0, 0, 0), m=None, seg=2):
        """a plate cut from closed outlines [(x, z), ...] (inner loops are holes), front at y = 0 looking to -y, `depth` thick"""
        import bpy
        cu = bpy.data.curves.new("o", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"; cu.extrude = max(1e-5, depth / 2 - bevel); cu.bevel_depth = bevel; cu.bevel_resolution = seg; cu.offset = -bevel
        for lp in loops:
            sp = cu.splines.new("POLY"); sp.points.add(len(lp) - 1); sp.use_cyclic_u = True
            for p, q in zip(sp.points, lp):
                p.co = (q[0], q[1], 0, 1)
        return self._curve(cu, mat, T(*at) @ T(0, depth / 2, 0) @ R("x", 90), m)

    def text(self, s, at, height, mat, depth=0.006, bevel=0.0012, font="barlow-condensed-700", align="center", width=None, track=1.0, m=None, face="-y"):
        """raised lettering: `at` is the middle (or left/right end) of the base plane at half the cap height; `width` squeezes or limits"""
        import bpy
        path = str(CACHE / "fonts" / f"{font}.ttf"); f = bpy.data.fonts.get(font) or bpy.data.fonts.load(path); f.name = font
        cu = bpy.data.curves.new("t", "FONT"); cu.body = s; cu.font = f; cu.size = 1; cu.align_x = "LEFT"; cu.space_character = track; cu.resolution_u = 6
        cap = cap_height(font); k = height / cap
        cu.extrude = max(1e-5, (depth / 2 - bevel / 2) / k); cu.bevel_depth = bevel / k; cu.bevel_resolution = 2; cu.offset = -bevel / k * 0.6
        o = bpy.data.objects.new("t", cu); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update()
        V, F, N = _tris(o); bpy.data.objects.remove(o); bpy.data.curves.remove(cu)
        x0, x1 = V[:, 0].min(), V[:, 0].max(); sx = k
        if width and (x1 - x0) * k > width:
            sx = width / (x1 - x0)
        ax = {"center": (x0 + x1) / 2, "left": x0, "right": x1}[align]
        M = T(*at) @ {"-y": np.eye(4), "y": R("z", 180), "z": R("x", -90), "x": R("z", 90), "-x": R("z", -90)}[face] @ R("x", 90) @ Sc(sx, k, k) @ T(-ax, -cap / 2, (depth / 2) / k)
        M = M if m is None else m @ M; a, b = V[:, 0].min(), V[:, 0].max(); e = V[:, 2].max()
        self.labels.append((s, np.array([[a, 0, e, 1], [b, 0, e, 1], [b, cap, e, 1], [a, cap, e, 1]]) @ M.T, M[:3, :3] @ np.array([0, 0, 1.0])))
        return self.raw(V, F, N, None, mat, M)

    def _curve(self, cu, mat, M, m):
        import bpy
        o = bpy.data.objects.new("t", cu); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update()
        V, F, N = _tris(o); bpy.data.objects.remove(o); bpy.data.curves.remove(cu)
        return self.raw(V, F, N, None, mat, M if m is None else m @ M)

    def model(self, name, at=(0, 0, 0), rot=0, scale=1.0, m=None, tint=(1, 1, 1), swap=None):
        """a Poly Haven object, standing on its own origin"""
        import bpy
        import word_setup
        word_setup.model(name)
        d = CACHE / "models" / name; old = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(next(d.glob("*.gltf")))); bpy.context.view_layer.update()
        M = T(*at) @ R("z", rot) @ Sc(scale); M = M if m is None else m @ M
        for o in [x for x in bpy.data.objects if x not in old]:
            if o.type == "MESH":
                ids = []
                for s in o.material_slots:
                    ids.append(self.S.model_mat(name, s.material, tint, swap))
                V, F, N, U, mi = _tris(o, True)
                self.raw(V, F, N, U, np.asarray(ids or [0])[mi], M)
        for o in [x for x in bpy.data.objects if x not in old]:
            bpy.data.objects.remove(o)
        return self

    def add(self, other, m=None):
        q = np.eye(4) if m is None else m; self.labels += [(t, c @ q.T, q[:3, :3] @ n) for t, c, n in other.labels]
        for V, F, N, U, M in zip(*other.arrays_list()):
            self.raw(V, F, N, U, M, m)
        return self

    def arrays_list(self):
        off, f = 0, []
        for v, t in zip(self.v, self.t):
            f.append(t - off); off += len(v)
        return self.v, f, self.n, self.u, self.m

    def arrays(self):
        return (np.concatenate(self.v).astype(np.float32), np.concatenate(self.t).astype(np.uint32), np.concatenate(self.n).astype(np.float32), np.concatenate(self.u).astype(np.float32), np.concatenate(self.m).astype(np.int32))


_cap = {}


def cap_height(font):
    if font not in _cap:
        from fontTools.ttLib import TTFont
        t = TTFont(CACHE / "fonts" / f"{font}.ttf"); g = t.getGlyphSet(); from fontTools.pens.boundsPen import BoundsPen
        b = BoundsPen(g); g["H"].draw(b); hh = t["hhea"]
        _cap[font] = b.bounds[3] / (hh.ascent - hh.descent) if False else b.bounds[3] / t["head"].unitsPerEm * _blender_scale(font, b.bounds[3] / t["head"].unitsPerEm)
    return _cap[font]


def _blender_scale(font, cap):
    import bpy
    f = bpy.data.fonts.get(font) or bpy.data.fonts.load(str(CACHE / "fonts" / f"{font}.ttf")); f.name = font
    cu = bpy.data.curves.new("t", "FONT"); cu.body = "H"; cu.font = f; o = bpy.data.objects.new("t", cu); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update()
    h = o.dimensions.y; bpy.data.objects.remove(o); return h / cap


def _tris(o, uv=False):
    import bpy
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles()
    n = len(me.loop_triangles); V = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", V)
    F = np.empty(n * 3, np.int64); me.loop_triangles.foreach_get("vertices", F); L = np.empty(n * 3, np.int64); me.loop_triangles.foreach_get("loops", L)
    CN = np.empty(len(me.loops) * 3); me.corner_normals.foreach_get("vector", CN)
    V = V.reshape(-1, 3); F = F.reshape(-1, 3); N = CN.reshape(-1, 3)[L].reshape(-1, 3, 3)
    g = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); g /= np.maximum(1e-15, np.linalg.norm(g, axis=1, keepdims=True))
    # curves come without sharp edges: keep a corner normal only when it is close to its face
    far = (N * g[:, None]).sum(2) < 0.6; N = np.where(far[..., None], g[:, None], N)
    if not uv:
        e.to_mesh_clear(); return V, F, N
    U = np.zeros((n, 3, 2))
    if me.uv_layers.active:
        q = np.empty(len(me.loops) * 2); me.uv_layers.active.data.foreach_get("uv", q); U = q.reshape(-1, 2)[L].reshape(-1, 3, 2)
    mi = np.empty(n, np.int32); me.loop_triangles.foreach_get("material_index", mi)
    M = np.array(o.matrix_world); e.to_mesh_clear()
    return V @ M[:3, :3].T + M[:3, 3], F, N @ np.linalg.inv(M[:3, :3]), U, mi


# ---------------------------------------------------------------- scene
class Scene:
    """what place.py builds: S itself is the fixed set, S.mover(name) a thing that moves"""

    def __init__(self, spec=None):
        self.spec = spec or {}; self.parts = {}; self.mats = {}; self.matl = []; self.tex = {}; self.texl = []; self.boards = {}; self.lights = {}; self.data = {}
        self.fixed = self.mover("_set")
        self.mat("none", (0.5, 0.5, 0.5))

    def __getattr__(self, k):
        if k in ("box", "lathe", "cyl", "ball", "tube", "sheet", "outline", "text", "model", "raw", "add", "grid"):
            return getattr(self.fixed, k)
        raise AttributeError(k)

    def mover(self, name):
        if name not in self.parts:
            self.parts[name] = Part(self, name)
        return self.parts[name]

    # materials ------------------------------------------------------------
    def image(self, path, srgb):
        key = (str(path), srgb)
        if key not in self.tex:
            a = cv2.imread(str(path), cv2.IMREAD_COLOR)
            if a is None:
                raise SystemExit(f"no picture {path}")
            a = cv2.cvtColor(a, cv2.COLOR_BGR2RGB); a = a if srgb or "nor" in str(path) else a[..., 1:2]
            self.tex[key] = len(self.texl); self.texl.append((np.ascontiguousarray(a), srgb))
        return self.tex[key]

    def mat(self, name, base=(0.8, 0.8, 0.8), rough=0.5, metal=0, f0=0.04, scan=None, scale=0.6, bump=1.0, wear=0.0, wear_size=0.25, picture=None, colour=True, turn=False,
            glow=None, tint=None, kind="std", trans=0.0, shadow=True):
        """scan = a Poly Haven material (colour=False keeps only its gloss and bumps); picture = own image over the uv;
        tint = "base" takes the colour from the pose, "glow" the light; kind = std | glass | lamp"""
        f = np.zeros(32, np.float32); f[0:3] = base; f[3] = rough; f[4] = metal; f[5] = f0; f[6] = {"std": 0, "glass": 1, "lamp": 2}[kind]
        f[7] = {None: 0, "base": 1, "glow": 2, "mul": 3}[tint]; f[8:11] = glow if glow is not None else (1, 1, 1) if tint == "glow" else 0; f[11:14] = -1; f[14] = scale; f[15] = bump; f[17] = wear; f[18] = wear_size
        f[20] = 0 if shadow and kind == "std" else 1; f[21] = trans; f[25] = turn
        if scan:
            import word_setup
            word_setup.tex(scan)
            q = CACHE / "tex"
            if colour:
                f[11] = self.image(q / f"{scan}_diff_2k.jpg", True)
            if (q / f"{scan}_rough_2k.jpg").exists():
                f[12] = self.image(q / f"{scan}_rough_2k.jpg", False)
            if (q / f"{scan}_nor_2k.jpg").exists():
                f[13] = self.image(q / f"{scan}_nor_2k.jpg", False)
        if picture is not None:
            f[11] = self.image(picture, True); f[16] = 1; f[14] = 1
            if glow is not None or tint == "glow":
                f[23] = 1
        if name in self.mats:
            self.matl[self.mats[name]] = f
        else:
            self.mats[name] = len(self.matl); self.matl.append(f)
        return name

    def mat_id(self, name):
        if name not in self.mats:
            raise SystemExit(f'no material "{name}"; there are {", ".join(self.mats)}')
        return self.mats[name]

    def model_mat(self, model, mat, tint, swap):
        if mat is None:
            return 0
        if swap and mat.name in swap:
            return self.mat_id(swap[mat.name])
        key = f"{model}:{mat.name}:{tint}"
        if key in self.mats:
            return self.mats[key]
        img = {}
        for n in mat.node_tree.nodes:
            if n.type == "TEX_IMAGE" and n.image:
                p = n.image.filepath_from_user(); s = p.lower()
                img["nor" if "_nor" in s else "arm" if "_arm" in s or "_rough" in s or "metal" in s.split("/")[-1].replace(model, "") else "diff"] = p
        self.mat(key, tint, 1.0 if "arm" in img else 0.6)
        f = self.matl[self.mats[key]]; f[16] = 1; f[14] = 1
        if "diff" in img:
            f[11] = self.image(img["diff"], True)
        if "nor" in img:
            f[13] = self.image(img["nor"], False)
        if "arm" in img:
            a = cv2.imread(img["arm"]); f[12] = self.image(img["arm"], False)
            if a is not None and a[..., 0].mean() > 128:
                f[4] = 1
        return self.mats[key]

    def light(self, name, at, to=None, size=(0.3, 0.3), power=100, colour=(1, 1, 1), radius=None, cone=None, seen=1.0, reach=0, haze=False):
        """a lamp: `to` makes it a flat panel looking there (cone 0..0.95 narrows it), without `to` a ball of `radius`; power in watts"""
        self.lights[name] = dict(at=np.array(at, float), to=None if to is None else np.array(to, float), size=size, power=power, colour=np.array(colour, float), radius=radius or 0.03, cone=cone, seen=seen, reach=reach, haze=haze)


def light_row(L, k=1.0, colour=None, at=None, to=None):
    """one line for the tracer; k is the strength now"""
    r = np.zeros(20, np.float32); p = L["at"] if at is None else np.asarray(at, float); q = L["to"] if to is None else np.asarray(to, float)
    c = (L["colour"] if colour is None else np.asarray(colour, float)) * L["power"] * k
    r[1:4] = p; r[14] = L["seen"]; r[15] = L["reach"]; r[16] = L["haze"]
    if q is None:
        r[0] = 1; r[13] = L["radius"]; r[10:13] = c / (4 * math.pi * math.pi * L["radius"] ** 2)
    else:
        d = q - p; d = d / np.linalg.norm(d); up = np.array([0, 0, 1.0]) if abs(d[2]) < 0.98 else np.array([0, 1.0, 0])
        u = np.cross(d, up); u /= np.linalg.norm(u); v = np.cross(d, u); w, h = L["size"]
        r[0] = 2 if L["cone"] else 0; r[4:7] = u * w / 2; r[7:10] = v * h / 2
        if np.dot(np.cross(r[4:7], r[7:10]), d) < 0:
            r[7:10] *= -1
        r[13] = L["cone"] or 0; r[10:13] = c / (math.pi * w * h) * (1 / (1 - L["cone"] ** 2) if L["cone"] else 1)
    return r


# ---------------------------------------------------------------- tracer
class Tracer:
    def __init__(self, scene, threads=4):
        build_tracer()
        self.L = ctypes.CDLL(str(OUT / "trace.so")); self.L.wt_init(threads); self.S = scene
        for i, (a, srgb) in enumerate(scene.texl):
            self.L.wt_tex(i, a.shape[1], a.shape[0], a.shape[2], int(srgb), a.ctypes.data_as(ctypes.c_void_p))
        m = np.stack(scene.matl).astype(np.float32); self.L.wt_mats(len(m), _p(m))
        self.ids, self.tris = {}, 0
        for name, p in scene.parts.items():
            if not p.v:
                continue
            V, F, N, U, M = p.arrays(); k = len(self.ids); self.ids[name] = k; self.tris += len(F)
            self.L.wt_mesh(k, len(V), _p(V), len(F), _p(F), _p(N), _p(U), _p(M))

    def render(self, inst, lights, cam, size=(W, H), spp=8, amb=(0.02,) * 3, env=((0.02,) * 3, (0.01,) * 3), clampb=4, fog=0.0, blades=7, seed=1, fog_g=0.35, least=0, tol=0.0):
        """inst: [(part name, [poses], tint, glow, offset)], cam: two rows of 20 numbers"""
        w, h = size; I, X = [], []
        for name, poses, tint, glow, off in inst:
            I.append([self.ids[name], len(poses), *tint, *glow, *off, 0, 0, 0, 0, 0])
            X += [np.asarray(p)[:3, :].T.reshape(-1) for p in poses]
        I = np.asarray(I, np.float32); X = np.ascontiguousarray(np.stack(X).astype(np.float32)); Lt = np.ascontiguousarray(np.asarray(lights, np.float32).reshape(-1, 20)); cam = np.ascontiguousarray(np.asarray(cam, np.float32).reshape(-1))
        e = np.asarray(env, np.float32).reshape(-1); a = np.asarray(amb, np.float32); o = np.array([clampb, fog, blades, least, seed, fog_g, 0, tol, 0, 0], np.float32)
        B = [np.empty((h, w, 3), np.float32) for _ in range(4)] + [np.empty((h, w), np.float32)]
        self.mean_samples = self.L.wt_render(w, h, spp, _p(cam), len(I), _p(I), _p(X), len(Lt), _p(Lt), _p(e), _p(a), _p(o), *[_p(b) for b in B]) / 100
        return B


def _p(a):
    return a.ctypes.data_as(ctypes.c_void_p)


def build_tracer():
    import fcntl
    import subprocess
    src, so = ROOT / "tools/word_trace.cpp", OUT / "trace.so"
    OUT.mkdir(parents=True, exist_ok=True)
    with open(OUT / ".build", "w") as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        if not so.exists() or so.stat().st_mtime < src.stat().st_mtime:
            subprocess.run(["g++", "-O3", "-march=native", "-ffast-math", "-fno-finite-math-only", "-fopenmp", "-shared", "-fPIC", "-o", str(so) + ".new", str(src), "-lembree4"], check=True)
            pathlib.Path(str(so) + ".new").rename(so)


def cam_row(at, to, fov=30, aperture=0.0, focus=None, roll=0.0, shift=(0, 0)):
    """camera at a place looking at a point; fov is the height of the frame in degrees, aperture the lens radius in metres"""
    at, to = np.asarray(at, float), np.asarray(to, float); f = to - at; d = np.linalg.norm(f); f /= d
    r = np.cross(f, (0, 0, 1.0)); r /= np.linalg.norm(r); u = np.cross(r, f); c, s = math.cos(math.radians(roll)), math.sin(math.radians(roll)); r, u = r * c + u * s, u * c - r * s
    fd = d if focus is None else (float(np.dot(np.asarray(focus, float) - at, f)) if np.ndim(focus) else float(focus))
    return np.concatenate([at, r, u, f, [math.tan(math.radians(fov) / 2), aperture, fd, shift[0], shift[1], 0, 0, 0]])


def project(row, P, size=(W, H)):
    """pixels of world points seen by a camera row, and their distance"""
    P = np.atleast_2d(np.asarray(P, float)) - row[0:3]; z = P @ row[9:12]; th = row[12]; w, h = size
    x = (P @ row[3:6]) / z - row[15]; y = (P @ row[6:9]) / z - row[16]
    return np.stack([(x / (th * w / h) + 1) / 2 * w, (1 - y / th) / 2 * h], 1), z


# ---------------------------------------------------------------- developing
class Developer:
    """noise removal, glow, grade, grain; takes linear light, gives 8 bit RGB"""

    def __init__(self, quality="balanced"):
        from pyoidn import denoise
        self.den, self.q, self.grain = denoise, quality, None

    def clean(self, c, a, n):
        return np.maximum(0, self.den(np.ascontiguousarray(c), albedo=np.clip(a, 0, 1), normal=n, hdr=True, quality=self.q))

    def develop(self, B, look, frame=0):
        c, a, n, fog, dep = B
        c = self.clean(c, a, n)
        h, w = c.shape[:2]; k = h / 1920
        if fog.max() > 0:
            g = cv2.GaussianBlur(fog, (0, 0), 5 * k); c = c + g
        c = c * (2.0 ** look.get("exposure", 0.0))
        # glow of the lens: three soft veils around what is bright
        br = np.minimum(np.maximum(c - look.get("glow_from", 0.9), 0), 12); s = cv2.resize(br, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
        v = sum(cv2.GaussianBlur(s, (0, 0), r * k) * q for r, q in ((3, 0.5), (11, 0.32), (38, 0.18)))
        c = c + cv2.resize(v, (w, h), interpolation=cv2.INTER_LINEAR) * np.array(look.get("glow_tint", (1.0, 0.86, 0.7)), np.float32) * look.get("glow", 0.35)
        wb = np.array(look.get("white", (1, 1, 1)), np.float32); c = c * wb
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); r2 = ((xx / w - 0.5) / 0.75) ** 2 + ((yy / h - 0.46) / 0.72) ** 2
        c = c * (1 - look.get("vignette", 0.42) * np.clip(r2, 0, 1.2) ** 1.3)[..., None]
        c = film_curve(c, look.get("contrast", 1.0), look.get("saturation", 1.08))
        split = look.get("shadows", (0.0, 0.004, 0.010)); c = c + np.array(split, np.float32) * (1 - c) ** 6
        rng = np.random.default_rng(frame * 7 + 1); g = rng.standard_normal((h, w), dtype=np.float32); g = cv2.GaussianBlur(g, (0, 0), 0.7 * max(k, 0.5)); g /= g.std()
        l = c @ np.array([0.25, 0.6, 0.15], np.float32); c = c + (g * look.get("grain", 0.009) * (0.35 + 1.3 * np.sqrt(np.clip(l, 0, 1)) * (1 - 0.65 * np.clip(l, 0, 1))))[..., None]
        return (np.clip(c, 0, 1) * 255 + rng.random((h, w, 1), dtype=np.float32) * 0.999).astype(np.uint8)


def film_curve(c, contrast=1.0, sat=1.08):
    """soft shoulder that lets strong colours go pale instead of clipping, then display gamma"""
    m = np.maximum(c.max(-1, keepdims=True), 1e-6); over = np.clip((m - 1.0) / (m + 3.5), 0, 0.8); c = c * (1 - over) + m * over * 0.98
    x = np.maximum(c * 0.82, 0) ** (1.12 * contrast) * 1.0
    y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)
    l = y @ np.array([0.2126, 0.7152, 0.0722], np.float32); y = l[..., None] + (y - l[..., None]) * sat
    return np.clip(y, 0, 1) ** (1 / 2.2)
