"""World kit of the drive films: roads, land, buildings, trees, lamps, signs, words and routes made of light.
Metres, x right, y ahead, z up. A place is a function build(W)."""
import functools
import math

import numpy as np

import drive_gl as gl

MATS = {
    "asphalt": dict(kind=1, tex="asphalt_02", scale=0.32, tint=(0.36, 0.37, 0.40), rough=0.95),
    "asphalt_dry": dict(kind=1, tex="asphalt_04", scale=0.30, tint=(0.62, 0.58, 0.55), rough=0.95),
    "pavement": dict(tex="concrete_pavement_02", scale=0.45, tint=(0.75, 0.73, 0.72), rough=0.9),
    "kerb": dict(tex="concrete_wall_004", scale=0.7, tint=(1.0, 0.98, 0.95), rough=0.8),
    "paintline": dict(kind=9, tint=(0.62, 0.62, 0.58), rough=0.7, lift=6),
    "paintyellow": dict(kind=9, tint=(0.75, 0.46, 0.06), rough=0.7, lift=6),
    "roadword": dict(kind=9, tint=(0.82, 0.82, 0.78), rough=0.7, lift=9),
    "land": dict(kind=10, tex="leafy_grass", tex2="withered_grass", rock="rock_face_03", tint=(0.62, 0.74, 0.42)),
    "earth": dict(kind=10, tex="dirt_floor", tex2="gravel_road", rock="rock_face_03", tint=(0.8, 0.75, 0.7)),
    "brick": dict(tex="brick_wall_001", scale=-0.42, tint=(0.95, 0.72, 0.62), rough=0.9),
    "brickdark": dict(tex="dark_brick_wall", scale=-0.42, tint=(0.62, 0.52, 0.50), rough=0.9),
    "plaster": dict(tex="painted_plaster_wall", scale=-0.3, tint=(1.1, 1.0, 0.86), rough=0.9),
    "stone": dict(tex="concrete_panels", scale=-0.25, tint=(0.95, 0.92, 0.88), rough=0.85),
    "trim": dict(tex="grey_plaster", scale=-0.4, tint=(1.35, 1.3, 1.2), rough=0.8),
    "roofing": dict(tex="gravel_road", scale=0.2, tint=(0.40, 0.40, 0.43), rough=0.95),
    "iron": dict(tint=(0.05, 0.052, 0.06), rough=0.45, metal=0),
    "corrugated": dict(tex="worn_corrugated_iron", scale=0.4, tint=(0.7, 0.7, 0.72), rough=0.7),
    "rust": dict(tex="rusty_metal_02", scale=0.4, tint=(0.9, 0.7, 0.6), rough=0.8),
    "concrete": dict(tex="concrete_wall_004", scale=0.3, tint=(0.85, 0.84, 0.82), rough=0.85),
    "window": dict(kind=2, tint=(1, 1, 1), rough=0.06),
    "farwall": dict(kind=11, tex="concrete_panels", scale=-0.2, tint=(0.62, 0.58, 0.60), rough=0.8),
    "glow": dict(kind=3, tint=(0, 0, 0), emit=(1, 1, 1), rough=0.6),
    "route": dict(kind=8, lift=8),
    "signface": dict(tint=(1, 1, 1), rough=0.35),
    "signword": dict(kind=3, tint=(0.8, 0.8, 0.8), emit=(0.35, 0.35, 0.35), rough=0.5, lift=4),
    "grassblades": dict(kind=4, tex="grass", tint=(0.95, 1.0, 0.80), rough=0.9),
    # names used by drive_models.py
    "paint": dict(kind=5, rough=0.35), "paint2": dict(kind=5, rough=0.35),
    "glass": dict(tint=(0.012, 0.014, 0.018), rough=0.04, metal=0), "rubber": dict(tint=(0.022, 0.022, 0.024), rough=0.85),
    "mast": dict(tint=(0.30, 0.31, 0.33), rough=0.4), "rim": dict(tint=(0.42, 0.43, 0.45), rough=0.35, metal=1), "chrome": dict(tint=(0.7, 0.7, 0.72), rough=0.12, metal=1), "black": dict(tint=(0.025, 0.025, 0.028), rough=0.55),
    "tail": dict(kind=7, tint=(0.25, 0.01, 0.01), emit=(3.6, 0.045, 0.02), rough=0.15), "brake": dict(kind=7, tint=(0.25, 0.01, 0.01), emit=(3.6, 0.045, 0.02), rough=0.15),
    "head": dict(kind=7, tint=(0.7, 0.7, 0.7), emit=(14, 12.5, 10), rough=0.1), "amber": dict(kind=7, tint=(0.5, 0.2, 0.02), emit=(2, 0.8, 0.1), rough=0.2),
    "plate": dict(tint=(0.75, 0.75, 0.70), rough=0.5), "emblem": dict(kind=6, tex="emblem", tint=(2.2, 2.2, 2.2), rough=0.4, lift=3), "emblemw": dict(kind=6, tex="emblemw", tint=(.95, .95, .95), rough=0.4, lift=3), "inside": dict(tint=(0.32, 0.30, 0.28), rough=0.8),
    "paper": dict(kind=6, tex="envelope", tint=(1.05, 1.05, 1.05), rough=0.8), "invoice": dict(kind=6, tex="invoice", tint=(1.05, 1.05, 1.05), rough=0.8),
    "letterface": dict(kind=6, tex="stamp", tint=(1.05, 1.05, 1.05), rough=0.8), "card": dict(tint=(0.42, 0.27, 0.15), rough=0.85), "sack": dict(tex="painted_plaster_wall", scale=0.8, tint=(0.95, 0.85, 0.65), rough=0.95), "strap": dict(tint=(0.75, 0.10, 0.03), rough=0.7),
    "bulb": dict(kind=3, tint=(0.8, 0.8, 0.8), emit=(26, 17, 8.5)), "sig_r": dict(kind=3, emit=(16, 0.5, 0.2)), "sig_y": dict(tint=(0.10, 0.06, 0.01)), "sig_g": dict(tint=(0.01, 0.08, 0.03)),
    "bark": dict(tex="pine_bark", scale=0.8, tint=(0.75, 0.62, 0.52), rough=0.95), "needles": dict(kind=4, tex="needles", tint=(1.25, 1.35, 1.15), rough=0.9), "leaves": dict(kind=4, tex="leaves", tint=(1.4, 1.35, 1.1), rough=0.9),
    "wall": dict(tex="painted_plaster_wall", scale=0.35, tint=(1.5, 1.42, 1.25), rough=0.9), "roof": dict(tex="clay_roof_tiles_02", scale=0.45, tint=(0.95, 0.62, 0.5), rough=0.85), "wood": dict(tex="wood_planks_dirt", scale=0.5, tint=(0.8, 0.62, 0.48), rough=0.8),
    "park0": dict(kind=12, tint=(.03, .035, .045), rough=.25), "park1": dict(kind=12, tint=(.22, .03, .025), rough=.25), "park2": dict(kind=12, tint=(.35, .36, .38), rough=.25), "park3": dict(kind=12, tint=(.03, .08, .16), rough=.25), "park4": dict(kind=12, tint=(.10, .13, .10), rough=.25),
    "parktail": dict(kind=12, tint=(.16, .008, .008), rough=.15), "parkhead": dict(kind=12, tint=(.35, .35, .36), rough=.1),
    "metal": dict(tint=(0.30, 0.31, 0.33), rough=0.4, metal=1), "steel": dict(tint=(0.26, 0.27, 0.29), rough=0.5, metal=0), "wire": dict(tint=(0.02, 0.02, 0.022), rough=0.6),
}


def ease(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def _lit_seed(rng, lit):
    return np.array([1000.0 + rng.integers(1, 900) if lit else -rng.integers(1, 900)], float)


class Road:
    """a smooth line with length; at(s) gives point, direction"""

    def __init__(self, pts, z=None, step=1.0, smooth=True):
        p = np.asarray(pts, float)
        if p.shape[1] == 2:
            p = np.c_[p, np.zeros(len(p))]
        if smooth and len(p) > 2:
            from scipy.interpolate import PchipInterpolator, CubicSpline  # noqa: F401
            t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p[:, :2], axis=0), axis=1))]
            c = CubicSpline(t, p, bc_type="natural")
            p = c(np.linspace(0, t[-1], int(t[-1] / step) + 2))
        else:
            q = []
            for a, b in zip(p[:-1], p[1:]):
                n = max(int(np.linalg.norm(b - a) / step), 1)
                q.append(a + (b - a) * np.linspace(0, 1, n, endpoint=False)[:, None])
            p = np.r_[np.concatenate(q), p[-1:]]
        if z is not None:
            p[:, 2] = z(p[:, 0], p[:, 1])
        self.p = p
        self.s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p[:, :2], axis=0), axis=1))]
        self.length = self.s[-1]
        d = np.gradient(p, axis=0)
        self.d = d / np.linalg.norm(d[:, :2], axis=1)[:, None]

    def at(self, s, lane=0.0):
        s = np.asarray(s, float)
        p = np.stack([np.interp(s, self.s, self.p[:, k]) for k in range(3)], -1)
        d = np.stack([np.interp(s, self.s, self.d[:, k]) for k in range(3)], -1)
        # straight on beyond the ends
        over = s - np.clip(s, 0, self.length)
        p = p + d * np.asarray(over)[..., None]
        n = np.stack([d[..., 1], -d[..., 0], np.zeros_like(d[..., 0])], -1)
        n /= np.linalg.norm(n, axis=-1, keepdims=True)
        return p + n * np.asarray(lane)[..., None] if np.ndim(lane) else p + n * lane, d


@functools.lru_cache(None)
def _glyphs(text, font, spacing):
    """triangulated outline of a word, height of capitals = 1, centred on x, standing on 0"""
    import mapbox_earcut as earcut
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    from fontTools.ttLib import TTFont
    f = TTFont(str(gl.CACHE / "fonts" / f"{font}.ttf"))
    gs, cmap, hm = f.getGlyphSet(), f.getBestCmap(), f["hmtx"]
    cap = getattr(f["OS/2"], "sCapHeight", 0) or 700
    polys, x = [], 0.0
    for ch in text:
        g = cmap[ord(ch)]
        pen = DecomposingRecordingPen(gs)
        gs[g].draw(pen)
        cont, cur = [], []
        for op, a in pen.value:
            if op == "moveTo":
                cur = [a[0]]
            elif op == "lineTo":
                cur.append(a[0])
            elif op == "qCurveTo":
                pts = [cur[-1], *a]
                on = [pts[0]]
                for i in range(1, len(pts) - 1):
                    c = np.array(pts[i], float)
                    e = np.array(pts[i + 1], float) if i == len(pts) - 2 else (c + pts[i + 1]) / 2
                    b = np.array(on[-1], float)
                    for t in np.linspace(0, 1, 7)[1:]:
                        on.append(tuple((1 - t) ** 2 * b + 2 * t * (1 - t) * c + t * t * e))
                cur += on[1:]
            elif op == "curveTo":
                b, c1, c2, e = [np.array(q, float) for q in (cur[-1], *a)]
                cur += [tuple((1 - t) ** 3 * b + 3 * t * (1 - t) ** 2 * c1 + 3 * t * t * (1 - t) * c2 + t ** 3 * e) for t in np.linspace(0, 1, 10)[1:]]
            elif op in ("closePath", "endPath") and len(cur) > 2:
                c = np.array(cur, float)
                if np.allclose(c[0], c[-1]):
                    c = c[:-1]
                cont.append((c + [x, 0]) / cap)
        polys.append(cont)
        x += hm[g][0] + spacing * cap
    w = (x - spacing * cap) / cap
    verts, tris, edges, n = [], [], [], 0

    def area(c):
        return 0.5 * np.sum(c[:, 0] * np.roll(c[:, 1], -1) - np.roll(c[:, 0], -1) * c[:, 1])

    def inside(p, c):
        x0, y0 = p
        a, b = c, np.roll(c, -1, 0)
        k = ((a[:, 1] > y0) != (b[:, 1] > y0)) & (x0 < (b[:, 0] - a[:, 0]) * (y0 - a[:, 1]) / (b[:, 1] - a[:, 1] + 1e-12) + a[:, 0])
        return k.sum() % 2 == 1
    for cont in polys:
        depth = [sum(inside(c[0], o) for j, o in enumerate(cont) if j != i) for i, c in enumerate(cont)]
        for i, c in enumerate(cont):
            if depth[i] % 2:
                continue
            ring = [c if area(c) > 0 else c[::-1]]
            ring += [h if area(h) < 0 else h[::-1] for j, h in enumerate(cont) if depth[j] == depth[i] + 1 and inside(h[0], c)]
            v = np.concatenate(ring)
            t = earcut.triangulate_float64(v, np.cumsum([len(r) for r in ring]).astype("u4")).reshape(-1, 3)
            verts.append(v)
            tris.append(t + n)
            k = n
            for r in ring:
                e = np.arange(len(r))
                edges.append(np.c_[e, np.roll(e, -1)] + k)
                k += len(r)
            n += len(v)
    v = np.concatenate(verts)
    v[:, 0] -= w / 2
    return v, np.concatenate(tris).astype("i4"), np.concatenate(edges), w


def basis(face):
    """word axes for a direction it looks to (degrees, 0 = towards -y, the driver)"""
    a = math.radians(face)
    return np.array([math.cos(a), math.sin(a), 0.0]), np.array([math.sin(a), -math.cos(a), 0.0])


class World:
    folder = None       # the reel's folder: own models as <name>.npz there or in models/
    def __init__(self, seed=1):
        self.rng = np.random.default_rng(seed)
        self.mats = {k: dict(v) for k, v in MATS.items()}
        self.names = list(self.mats)
        self.m = gl.Mesh()             # still world
        self.lines = gl.Mesh()         # routes of light
        self.land = gl.Mesh()          # the ground, never cut off by distance
        self.near = gl.Mesh()          # small things, drawn only near the lens
        self.extra = {}                # named meshes that shots may show, hide or move
        self.roads, self.lamps, self.routes, self.anchors, self.axes, self.words = {}, [], {}, {}, {}, {}
        self.height = lambda x, y: np.zeros(np.broadcast(x, y).shape)
        self._into = None

    # ------------- plumbing
    def mat(self, name, **kw):
        """new or changed material; `like` copies one"""
        base = dict(self.mats.get(kw.pop("like", name), {}))
        base.update(kw)
        self.mats[name] = base
        return name

    def mid(self, name):
        return list(self.mats).index(name)

    def group(self, name):
        """with W.group('sign'): everything built inside becomes a named mesh that a shot can hide or move"""
        W = self

        class G:
            def __enter__(self):
                self.old = W._into
                W._into = W.extra.setdefault(name, gl.Mesh())

            def __exit__(self, *a):
                W._into = self.old
        return G()

    def put(self, pos, nrm, uv, mat, tri, tint=(1, 1, 1), ao=1.0, seed=0.0, aux=0.0):
        k = len(pos)
        e = np.empty((k, 4), "f4")
        e[:, 0], e[:, 1], e[:, 2], e[:, 3] = self.mid(mat) if isinstance(mat, str) else mat, ao, seed, aux
        (self.lines if isinstance(mat, str) and mat == "route" else self.near if isinstance(mat, str) and mat == "grassblades" else self.land if isinstance(mat, str) and self._into is None and self.mats[mat].get("kind") == 10 else self._into or self.m).add(np.asarray(pos, "f4"), np.asarray(nrm, "f4"), np.asarray(uv, "f4"), e, np.broadcast_to(np.asarray(tint, "f4"), (k, 3)), tri)

    def quad(self, a, b, c, d, mat, uv=None, **kw):
        """corners anticlockwise seen from the front"""
        p = np.array([a, b, c, d], float)
        n = gl.norm(np.cross(p[1] - p[0], p[3] - p[0]))
        if uv is None:
            w, h = np.linalg.norm(p[1] - p[0]), np.linalg.norm(p[3] - p[0])
            uv = [(0, 0), (w, 0), (w, h), (0, h)]
        self.put(p, np.tile(n, (4, 1)), uv, mat, [(0, 1, 2), (0, 2, 3)], **kw)

    def quads(self, P, mat, uv, **kw):
        """many at once: P (N,4,3), uv (N,4,2); tint, ao, seed and aux may be one value per quad"""
        P = np.asarray(P, float)
        k = len(P)
        if not k:
            return
        n = np.cross(P[:, 1] - P[:, 0], P[:, 3] - P[:, 0])
        n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
        kw = {a: (np.repeat(np.asarray(b), 4, 0) if np.ndim(b) and len(b) == k and (a != "tint" or np.ndim(b) == 2) else b) for a, b in kw.items()}
        b = np.arange(k)[:, None] * 4
        self.put(P.reshape(-1, 3), np.repeat(n, 4, 0), np.asarray(uv, float).reshape(-1, 2), mat, np.concatenate([b + [0, 1, 2], b + [0, 2, 3]]), **kw)

    def box(self, c, size, mat, rot=0.0, bottom=False, ao=1.0, **kw):
        """centre of the base, size (x, y, z), turned by rot degrees"""
        x, y, z = np.array(size) / [2, 2, 1]
        co, si = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        p = np.array([(sx * x, sy * y, sz * z) for sz in (0, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        p = np.c_[p[:, 0] * co - p[:, 1] * si, p[:, 0] * si + p[:, 1] * co, p[:, 2]] + c
        f = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)] + ([(3, 2, 1, 0)] if bottom else [])
        P = p[np.array(f)]
        w, h = np.linalg.norm(P[:, 1] - P[:, 0], axis=1), np.linalg.norm(P[:, 3] - P[:, 0], axis=1)
        uv = np.stack([np.stack([w * a, h * b], -1) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1))], 1)
        self.quads(P, mat, uv, ao=ao, **kw)

    def tube(self, a, b, r, mat, n=10, **kw):
        a, b = np.asarray(a, float), np.asarray(b, float)
        d = gl.norm(b - a)
        u = gl.norm(np.cross(d, [0, 0, 1] if abs(d[2]) < 0.9 else [1, 0, 0]))
        v = np.cross(d, u)
        t = np.linspace(0, 2 * np.pi, n + 1)
        N = np.cos(t)[:, None] * u + np.sin(t)[:, None] * v
        P = np.r_[a + N * r, b + N * r]
        k = np.arange(n)
        self.put(P, np.r_[N, N], np.c_[np.r_[t, t] * r, np.r_[t * 0, t * 0 + np.linalg.norm(b - a)]], mat, np.r_[np.c_[k, k + 1, k + n + 2], np.c_[k, k + n + 2, k + n + 1]], **kw)

    # ------------- roads and land
    def strip(self, road, s0, s1, a, b, mat, z=0.0, step=2.0, uvm=True, aux=0.0, mid=0.0, **kw):
        """a ribbon along a road between two sideways distances (right is plus)"""
        r = self.roads[road] if isinstance(road, str) else road
        n = max(int((s1 - s0) / step), 1)
        s = np.linspace(s0, s1, n + 1)
        fa, fb = (np.asarray(f(s)) if callable(f) else np.full(len(s), float(f)) for f in (a, b))
        L, _ = r.at(s, fa)
        R, _ = r.at(s, fb)
        P = np.r_[L, R] + [0, 0, z]
        uv = np.r_[np.c_[fa - mid, s], np.c_[fb - mid, s]]
        k = np.arange(n)
        d = np.cross(R[-1] - L[-1], L[-1] - L[-2])
        T = np.r_[np.c_[k, k + n + 1, k + n + 2], np.c_[k, k + n + 2, k + 1]]
        self.put(P, np.tile(gl.norm(d * np.sign(d[2])), (len(P), 1)), uv, mat, T, aux=aux, **kw)

    def road(self, name, pts, width=12.0, lanes=2, mat="asphalt", pavement=3.5, centre="dash", edge=True, smooth=True, draw=True, z=0.0, s0=0.0, s1=None, line="paintline", gap=()):
        """centre: dash, double, yellow or none. pavement 0 leaves the sides to the land. gap: [(s0, s1)] without dashes."""
        r = Road(pts, self.height if self.height(0, 0) is not None else None, smooth=smooth)
        self.roads[name] = r
        r.width = width
        if not draw:
            return r
        s1 = r.length if s1 is None else s1
        h = width / 2
        self.strip(name, s0, s1, -h, h, mat, z)
        up = z + 0.012
        if edge:
            for sgn in (-1, 1):
                self.strip(name, s0, s1, sgn * (h - 0.35) - 0.07, sgn * (h - 0.35) + 0.07, line, up)
        w = width / lanes
        for k in range(1, lanes):
            x = -h + w * k
            if centre in ("double", "yellow") and k * 2 == lanes:
                for o in (-0.16, 0.16):
                    self.strip(name, s0, s1, x + o - 0.06, x + o + 0.06, "paintyellow" if centre == "yellow" else line, up)
            elif centre != "none":
                for s in np.arange(s0 + 1, s1 - 4, 9.0):
                    if any(a - 3.6 < s < b for a, b in gap):       # room for a painted word
                        continue
                    self.strip(name, s, s + 3.6, x - 0.08, x + 0.08, line, up, step=1.8)
        if pavement:
            for sgn in (-1, 1):
                a, b = sgn * h, sgn * (h + 0.22)
                c = sgn * (h + pavement)
                self.strip(name, s0, s1, min(a, b), max(a, b), "kerb", z + 0.15)
                self.strip(name, s0, s1, min(b, c), max(b, c), "pavement", z + 0.15)
                p, d = r.at(np.arange(s0, s1 + 1, 4.0), sgn * h)
                P = np.stack([p[:-1], p[1:], p[1:] + [0, 0, 0.15], p[:-1] + [0, 0, 0.15]], 1) + [0, 0, z]
                self.quads(P if sgn < 0 else P[:, [1, 0, 3, 2]], "kerb", np.tile([(0, 0), (4, 0), (4, .15), (0, .15)], (len(P), 1, 1)))
        return r

    def s_at(self, road, x, y):
        """distance along a road that lies nearest to a point"""
        r = self.roads[road]
        return float(r.s[np.argmin((r.p[:, 0] - x) ** 2 + (r.p[:, 1] - y) ** 2)])

    def crossing(self, road, s, width=None):
        r = self.roads[road]
        w = (width or r.width) / 2 - 0.6
        for x in np.arange(-w, w, 1.0):
            self.strip(road, s, s + 3.2, x, x + 0.5, "paintline", 0.013, step=3.2)

    def ground(self, x0, x1, y0, y1, step=4.0, mat="land", fn=None, z=0.0, flat=(), hole=None):
        """land from the height function; `flat` = roads the land gives way to (it is lowered a little under them)"""
        fn = fn or self.height
        xs, ys = np.arange(x0, x1 + step, step), np.arange(y0, y1 + step, step)
        X, Y = np.meshgrid(xs, ys)
        Z = fn(X, Y) + z
        for name in flat:
            r = self.roads[name]
            from scipy.spatial import cKDTree
            d, i = cKDTree(r.p[:, :2]).query(np.c_[X.ravel(), Y.ravel()])
            d, zz = d.reshape(X.shape), r.p[i, 2].reshape(X.shape)
            k = ease((d - r.width / 2 - 0.8) / (step * 2.2))
            Z = np.where(d < r.width / 2 + step * 3, (zz - 0.10) * (1 - k) + Z * k, Z)
            Z = np.where(d < r.width / 2 - step * 0.2, zz - 0.35, Z)
        gy, gx = np.gradient(Z, step)
        N = np.dstack([-gx, -gy, np.ones_like(Z)])
        N /= np.linalg.norm(N, axis=2, keepdims=True)
        ny, nx = X.shape
        i = (np.arange(ny - 1)[:, None] * nx + np.arange(nx - 1)[None]).ravel()
        T = np.r_[np.c_[i, i + 1, i + nx + 1], np.c_[i, i + nx + 1, i + nx]]
        if hole is not None:
            P = np.c_[X.ravel(), Y.ravel()]
            T = T[~hole(P[T].mean(1)[:, 0], P[T].mean(1)[:, 1])]
        self.put(np.c_[X.ravel(), Y.ravel(), Z.ravel()], N.reshape(-1, 3), np.c_[X.ravel(), Y.ravel()], mat, T)

    # ------------- models
    @staticmethod
    @functools.lru_cache(None)
    def model(name):
        own = [p for p in (World.folder / "models" / f"{name}.npz", World.folder / f"{name}.npz") if World.folder and p.exists()] if World.folder else []
        d = np.load(own[0] if own else gl.ROOT / "out/drive/models" / f"{name}.npz", allow_pickle=False)
        return {k: d[k] for k in d.files}

    def place(self, name, xyz, rot=0.0, scale=1.0, tint=(1, 1, 1), remap=None, parts=None, seed=0.0, stretch=(1, 1, 1)):
        """put a still copy of a model into the world"""
        try:
            d = self.model(name)
        except FileNotFoundError:
            print("model not built yet:", name)
            return
        c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        R = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
        ids = np.array([self.mid((remap or {}).get(str(m), str(m))) for m in d["mats"]])
        tri = d["tri"]
        if parts is not None:
            keep = np.isin(d["part"], [i for i, p in enumerate(d["parts"]) if str(p) in parts])
            tri = tri[keep[tri[:, 0]]]
        self.put((d["pos"] * stretch * scale) @ R.T + np.asarray(xyz, float), d["nrm"] @ R.T, d["uv"], ids[d["mat"]], tri, tint=tint, ao=d["ao"], seed=seed + xyz[0] * 0.37 + xyz[1] * 0.11, aux=np.clip(d["pos"][:, 2] / 8, 0, 1))

    def lamp(self, x, y, side=0.0, h=8.0, color=(1.0, 0.70, 0.43), power=80.0, radius=30.0, model="lamp", arm=1.8, z=0.0):
        """street lamp; side = where its arm points in degrees (0 = +x)"""
        if model:
            self.place(model, (x, y, z), side)
        a = math.radians(side)
        self.light((x + math.cos(a) * arm, y + math.sin(a) * arm, z + h - 0.35), color, power, radius)

    def light(self, pos, color, power, radius, tag=None):
        self.lamps.append((np.array(pos, float), np.array(color, float) * power, radius, tag))

    # ------------- words and signs
    def word(self, text, pos, size, how="letters", face=0.0, depth=0.25, font="overpass-800", mat=None, tint=(1, 1, 1), spacing=0.02, width=None, tilt=0.0, name=None, stretch=1.0, seed=0.0):
        """how: letters (solid, standing), flat (thin, on a sign), road (painted, read by somebody driving to +y when face = 0).
        size = height of the capitals in metres; `width` fits the word to a width instead."""
        v, t, e, w = _glyphs(text, font, spacing)
        if width:
            size = width / w
        right, out = basis(face)
        up = np.array([0, 0, 1.0])
        if how == "road":
            up, out = np.cross([0, 0, 1.0], right) , np.array([0, 0, 1.0])
        elif tilt:
            up = gl.rot(right, math.radians(tilt)) @ up
            out = gl.rot(right, math.radians(tilt)) @ out
        pos = np.asarray(pos, float)
        P = pos + v[:, :1] * size * right + v[:, 1:] * size * stretch * up
        if how == "road" and self.height is not None:
            P[:, 2] = pos[2] + self.height(P[:, 0], P[:, 1])
        k = len(P)
        kw = dict(tint=tint, seed=seed)
        mat = mat or {"letters": "signface", "flat": "signword", "road": "roadword"}[how]
        self.put(P + out * (0.014 if how != "letters" else depth / 2), np.tile(out, (k, 1)), v * size, mat, t, **kw)
        if how == "letters":
            a, b = P[e[:, 0]], P[e[:, 1]]
            q = np.stack([b + out * depth / 2, a + out * depth / 2, a - out * depth / 2, b - out * depth / 2], 1)
            q = q[:, ::-1]
            self.quads(q, "iron" if self.mats[mat].get("kind") == 3 else mat, np.tile([(0, 0), (.3, 0), (.3, .3), (0, .3)], (len(q), 1, 1)), **kw)
            self.put(P - out * depth / 2, np.tile(-out, (k, 1)), v * size, "iron", t[:, ::-1])
        c = pos + up * size * stretch / 2
        ends = [pos - right * w * size / 2, pos + right * w * size / 2, pos - right * w * size / 2 + up * size * stretch, pos + right * w * size / 2 + up * size * stretch]
        self.words[name or text] = {"text": text, "centre": c, "corners": np.array(ends)}
        return w * size

    def board(self, pos, w, h, face=0.0, color=(0.02, 0.10, 0.42), border=(0.8, 0.8, 0.8), depth=0.12, mat="signface", r=0.0):
        """an empty sign, pos = middle of its lower edge"""
        right, out = basis(face)
        up = np.array([0, 0, 1.0])
        p = np.asarray(pos, float)

        def rect(a, b, o, m, tint):
            self.quad(p - right * a + up * (h / 2 - b) + out * o, p + right * a + up * (h / 2 - b) + out * o, p + right * a + up * (h / 2 + b) + out * o, p - right * a + up * (h / 2 + b) + out * o, m, tint=tint)
        self.box(p - out * depth / 2, (w, depth * 0.98, h), "iron", face)
        rect(w / 2, h / 2, 0.004, mat, border)
        rect(w / 2 - 0.09, h / 2 - 0.09, 0.030, mat, color)      # far enough apart for a lens 100 m away

    def gantry(self, y, x=0.0, z=0.0, face=0.0, stretch=1.0):
        self.place("gantry", (x, y, z), face, stretch=(stretch, 1, 1))

    # ------------- light on the road
    def route(self, name, road, s0, s1, lane=0.0, z=0.05, width=4.0, step=1.5):
        """a line of light lying on a road (or on a list of points). Shots draw it with route keys."""
        r = self.roads[road] if isinstance(road, str) else Road(road, self.height, smooth=False)
        i = self.routes.setdefault(name, len(self.routes))
        assert i < 8, "at most eight routes"
        self.strip(r, s0, s1, lane - width if not callable(lane) else (lambda s: lane(s) - width), lane + width if not callable(lane) else (lambda s: lane(s) + width), "route", z, step, aux=i, mid=lane if not callable(lane) else 0)
        return r

    # ------------- buildings
    def facade(self, a, b, z0, floors, wall, shop=True, seed=0, tint=(1, 1, 1), floor_h=3.3, bay=2.9, trim=True, shoptint=None):
        """one street front from corner a to corner b (left to right seen from the street), with real reveals, sills and lit rooms"""
        rng = np.random.default_rng(seed)
        a, b = np.array([*a, z0], float), np.array([*b, z0], float)
        L = np.linalg.norm(b - a)
        r = (b - a) / L
        out = np.array([r[1], -r[0], 0])
        up = np.array([0, 0, 1.0])
        n = max(int(round(L / bay)), 1)
        bw = L / n
        ww, wh, sill = bw * rng.uniform(0.46, 0.62), floor_h * rng.uniform(0.52, 0.62), floor_h * 0.27
        dep = 0.28
        gh = 4.3 if shop else 0.0

        def P(x, z, o=0.0):
            x, z = np.asarray(x, float), np.asarray(z, float)
            return a + x[..., None] * r + z[..., None] * up + np.asarray(o, float)[..., None] * out

        def rects(x0, x1, z_0, z_1, o, mat, uv="m", **kw):
            x0, x1, z_0, z_1 = np.broadcast_arrays(*[np.atleast_1d(np.asarray(q, float)) for q in (x0, x1, z_0, z_1)])
            q = np.stack([P(x0, z_0, o), P(x1, z_0, o), P(x1, z_1, o), P(x0, z_1, o)], 1)
            t = np.stack([np.stack([x0, z_0], -1), np.stack([x1, z_0], -1), np.stack([x1, z_1], -1), np.stack([x0, z_1], -1)], 1) if uv == "m" else np.tile([(0, 0), (1, 0), (1, 1), (0, 1)], (len(x0), 1, 1))
            self.quads(q, mat, t, **kw)

        def bars(x0, x1, z_0, z_1, o0, o1, mat, **kw):       # boxes on the wall: front, top, bottom, ends
            x0, x1, z_0, z_1 = np.broadcast_arrays(*[np.atleast_1d(np.asarray(q, float)) for q in (x0, x1, z_0, z_1)])
            A, B = np.full(len(x0), float(o0)), np.full(len(x0), float(o1))
            c = [P(x0, z_0, B), P(x1, z_0, B), P(x1, z_1, B), P(x0, z_1, B), P(x0, z_0, A), P(x1, z_0, A), P(x1, z_1, A), P(x0, z_1, A)]
            f = [(0, 1, 2, 3), (3, 2, 6, 7), (4, 5, 1, 0), (1, 5, 6, 2), (4, 0, 3, 7)]
            q = np.concatenate([np.stack([c[i] for i in g], 1) for g in f])
            self.quads(q, mat, np.tile([(0, 0), (1, 0), (1, .3), (0, .3)], (len(q), 1, 1)), **{k: (np.concatenate([v] * 5) if np.ndim(v) else v) for k, v in kw.items() if k != "tint"}, tint=kw.get("tint", (1, 1, 1)))
        i, k = np.meshgrid(np.arange(n), np.arange(floors))
        i, k = i.ravel(), k.ravel()
        cx, zb = (i + 0.5) * bw, gh + k * floor_h
        x0, x1, w0, w1 = cx - ww / 2, cx + ww / 2, zb + sill, zb + sill + wh
        top = gh + floors * floor_h
        # wall pieces around the openings: under and over the windows as bands, piers between
        for f in range(floors):
            z_ = gh + f * floor_h
            rects(0, L, z_, z_ + sill, 0.0, wall, tint=tint, ao=0.9)
            rects(0, L, z_ + sill + wh, z_ + floor_h, 0.0, wall, tint=tint, ao=0.9)
        e0, e1 = np.r_[0, (np.arange(n) + 0.5) * bw + ww / 2], np.r_[(np.arange(n) + 0.5) * bw - ww / 2, L]
        for f in range(floors):
            z_ = gh + f * floor_h + sill
            rects(e0, e1, z_, z_ + wh, 0.0, wall, tint=tint, ao=0.9)
        sd = rng.uniform(0, 900, len(i))
        rects(x0, x1, w0, w1, -dep, "window", "u", seed=sd, aux=round(ww, 1) / 10 + 10 * round(wh, 1), ao=0.8)
        # reveals
        for (p, q_) in (((x0, w0, 0.0), (x0, w1, -dep)), ((x1, w0, -dep), (x1, w1, 0.0))):
            X, z_a, o_a = p
            _, z_b, o_b = q_
            A = np.full(len(X), o_a)
            B = np.full(len(X), o_b)
            q = np.stack([P(X, z_a, A), P(X, z_a, B), P(X, z_b, B), P(X, z_b, A)], 1)
            self.quads(q, wall, np.tile([(0, 0), (.3, 0), (.3, wh), (0, wh)], (len(q), 1, 1)), tint=tint, ao=0.6)
        q = np.stack([P(x0, w1, np.full(len(x0), -dep)), P(x1, w1, np.full(len(x0), -dep)), P(x1, w1), P(x0, w1)], 1)[:, ::-1]
        self.quads(q, wall, np.tile([(0, 0), (1, 0), (1, .3), (0, .3)], (len(q), 1, 1)), tint=tint, ao=0.5)
        if trim:
            bars(x0 - 0.10, x1 + 0.10, w0 - 0.12, w0, -dep, 0.11, "trim", ao=0.9)
            if rng.uniform() < 0.6:
                bars(x0 - 0.12, x1 + 0.12, w1, w1 + 0.2, 0.0, 0.07, "trim", ao=0.9)
            for z_, hh, o in ((top - 0.35, 0.22, 0.25), (top - 0.12, 0.30, 0.42), (gh, 0.25, 0.18)):
                bars(0, L, z_, z_ + hh, 0.0, o, "trim", ao=0.95)
            ac = rng.uniform(size=len(i)) < 0.10
            if ac.any():
                bars(cx[ac] - 0.35, cx[ac] + 0.35, w0[ac] - 0.05, w0[ac] + 0.42, -0.1, 0.38, "kerb", ao=0.8)
        if shop:
            m = max(int(round(L / 5.5)), 1)
            sw = L / m
            j = np.arange(m)
            s0, s1 = j * sw + 0.35, (j + 1) * sw - 0.35
            rects(np.r_[0, s1], np.r_[s0, L], 0, gh, 0.0, "stone", tint=(0.55, 0.52, 0.5), ao=0.8)
            rects(s0, s1, 0, 0.45, -0.15, "iron", ao=0.7)
            rects(s0, s1, 3.55, gh, 0.0, "iron", ao=0.9)
            lit = rng.uniform(size=m) < 0.62
            for q in range(m):
                c = np.array([(1, .62, .3), (1, .8, .55), (.55, .85, 1), (1, .35, .5), (.5, 1, .8)][rng.integers(5)], float) if shoptint is None else np.array(shoptint)
                on = 1.0 if lit[q] else 0.05
                rects(s0[q], s1[q], 0.45, 3.45, -0.35, "window", "u", seed=_lit_seed(rng, lit[q]), aux=min(round(s1[q] - s0[q], 1), 9.9) / 10 + 10 * 3.0, tint=c * 0.6 + 0.5)
                if lit[q]:
                    kind = rng.integers(3)
                    if kind == 0:
                        rects(s0[q] + 0.3, s1[q] - 0.3, 3.62, 4.02, 0.05, "glow", tint=c * 1.1)
                    elif kind == 1:
                        for z_ in (3.62, 4.05):
                            bars(s0[q] + 0.2, s1[q] - 0.2, z_, z_ + 0.05, 0.05, 0.10, "glow", tint=c * 5)
                    else:
                        x_ = np.linspace(s0[q] + 0.4, s1[q] - 0.4, 9)
                        bars(x_ - 0.05, x_ + 0.05, 3.7, 3.8, 0.3, 0.4, "glow", tint=c * 7)
                    p = P(np.array((s0[q] + s1[q]) / 2), np.array(2.6), np.array(1.2))
                    self.light(p, c, 9 * on, 11, "shop")
                    if rng.uniform() < 0.5:
                        A = np.array([s0[q], s1[q]])
                        t_, u_ = P(A, np.array([3.6, 3.6]), np.zeros(2)), P(A, np.array([2.9, 2.9]), np.full(2, 1.5))
                        aw = [(0.5, .06, .05), (.05, .16, .30), (.08, .25, .14), (.55, .4, .2)][rng.integers(4)]
                        self.quad(u_[0], u_[1], t_[1], t_[0], "signface", tint=aw)
                        self.quad(u_[0] - up * .25, u_[1] - up * .25, u_[1], u_[0], "signface", tint=np.array(aw) * 1.2)
        return top

    def building(self, x, y, w, d, floors, style="brick", seed=0, sides="wesn", shop=True, tint=None, far=False, z=0.0):
        """block with centre x, y. sides: which fronts are worked out (w e s n); the others stay plain. far = cheap version"""
        rng = np.random.default_rng(seed)
        t = np.array(tint if tint is not None else rng.uniform(0.72, 1.15, 1) * np.array([1 + rng.uniform(-.06, .08), 1, 1 + rng.uniform(-.08, .05)]))
        x0, x1, y0, y1 = x - w / 2, x + w / 2, y - d / 2, y + d / 2
        fronts = {"s": ((x0, y0), (x1, y0)), "e": ((x1, y0), (x1, y1)), "n": ((x1, y1), (x0, y1)), "w": ((x0, y1), (x0, y0))}
        top = floors * 3.3 + (4.3 if shop else 0)
        for k, (a, b) in fronts.items():
            if k in sides and not far:
                self.facade(a, b, z, floors, style, shop, seed * 7 + ord(k), t)
            else:
                L = math.dist(a, b)
                self.quad((*a, z), (*b, z), (*b, z + top), (*a, z + top), "farwall", uv=[(0, 0), (L, 0), (L, top), (0, top)], tint=t, seed=(seed * 0.137) % 1, ao=0.85)
        self.quad((x0, y0, z + top), (x1, y0, z + top), (x1, y1, z + top), (x0, y1, z + top), "roofing", tint=t)
        for a, b in fronts.values():
            c = (np.array(a) + b) / 2
            L = math.dist(a, b)
            self.box((c[0] * 1 + (x - c[0]) * 0.3 / max(abs(x - c[0]), .3) * (abs(x - c[0]) > 1e-6), c[1] + (y - c[1]) * 0.3 / max(abs(y - c[1]), .3) * (abs(y - c[1]) > 1e-6), z + top), (L if abs(a[1] - b[1]) < 1e-6 else 0.3, 0.3 if abs(a[1] - b[1]) < 1e-6 else L, 0.7), "trim" if not far else "roofing")
        if min(w, d) > 8:
            for _ in range(int(rng.integers(1, 4))):
                s = rng.uniform(1.5, 3.5, 2)
                self.box((x + rng.uniform(-.3, .3) * w, y + rng.uniform(-.3, .3) * d, z + top), (s[0], s[1], rng.uniform(1.2, 2.8)), "corrugated" if rng.uniform() < .5 else "roofing", rng.integers(2) * 90)
            if rng.uniform() < 0.25 and not far:
                self.watertank((x + rng.uniform(-.2, .2) * w, y + rng.uniform(-.2, .2) * d, z + top))
        return top

    def watertank(self, p):
        p = np.asarray(p, float)
        for sx in (-1, 1):
            for sy in (-1, 1):
                self.tube(p + [sx * 1.1, sy * 1.1, 0], p + [sx * .9, sy * .9, 3], .07, "iron", 5)
        self.tube(p + [0, 0, 3], p + [0, 0, 6.2], 1.5, "wood", 16)
        t = np.linspace(0, 2 * np.pi, 17)
        for a, b in zip(t[:-1], t[1:]):
            self.put([p + [1.6 * math.cos(a), 1.6 * math.sin(a), 6.2], p + [1.6 * math.cos(b), 1.6 * math.sin(b), 6.2], p + [0, 0, 7.6]], np.tile(gl.norm([math.cos((a + b) / 2), math.sin((a + b) / 2), 1]), (3, 1)), [(0, 0), (1, 0), (.5, 1)], "corrugated", [(0, 1, 2)])

    def cable(self, a, b, sag=0.8, r=0.02, bulbs=0, color=(1, .7, .35)):
        t = np.linspace(0, 1, 13)
        p = np.asarray(a) + (np.asarray(b, float) - a) * t[:, None] - np.array([0, 0, 1]) * (sag * 4 * t * (1 - t))[:, None]
        for q, s in zip(p[:-1], p[1:]):
            self.tube(q, s, r, "wire", 4)
        for k in range(bulbs):
            u = (k + .5) / bulbs
            q = np.asarray(a) + (np.asarray(b, float) - a) * u - np.array([0, 0, sag * 4 * u * (1 - u) + .12])
            self.box(q, (.1, .1, .14), "glow", tint=np.array(color) * 9)

    def grass(self, road, s0, s1, near=0.6, wide=7.0, density=2.2, size=(0.35, 0.9), tint=(1, 1, 1), avoid=()):
        """tufts along both sides of a road"""
        r = self.roads[road]
        n = int((s1 - s0) * density * 2)
        rng = self.rng
        side = rng.choice([-1, 1], n)
        lane = side * (r.width / 2 + near + wide * rng.uniform(size=n) ** 1.6)
        p, _ = r.at(rng.uniform(s0, s1, n), lane)
        d = np.abs(lane) - r.width / 2
        zz = self.height(p[:, 0], p[:, 1])
        p[:, 2] = np.where(d < 4, p[:, 2] - 0.12, 0) * 1.0 + np.where(d < 4, 0, zz) if zz is not None else p[:, 2]
        h = rng.uniform(*size, n)
        for a, b, r0 in avoid:
            q = np.hypot(p[:, 0] - a, p[:, 1] - b) > r0 - 1
            p, h, n = p[q], h[q], int(q.sum())
        for turn in (0, 1.05, 2.1):
            a = rng.uniform(0, 6.28, n) + turn
            v = np.c_[np.cos(a), np.sin(a), a * 0] * (h * 0.75)[:, None]
            up = np.c_[rng.normal(0, .08, (n, 2)), np.ones(n)] * h[:, None]
            q = np.stack([p - v, p + v, p + v + up, p - v + up], 1)
            k = len(q)
            b = np.arange(k)[:, None] * 4
            self.put(q.reshape(-1, 3), np.tile([0, 0, 1.0], (k * 4, 1)), np.tile([(0.02, 0.01), (.98, 0.01), (.98, .99), (.02, .99)], (k, 1)), "grassblades", np.concatenate([b + [0, 1, 2], b + [0, 2, 3]]), tint=np.repeat(np.array(tint) * rng.uniform(.7, 1.2, (k, 1)), 4, 0), ao=np.tile([.45, .45, 1, 1], k), aux=np.tile([0, 0, 1, 1], k), seed=np.repeat(rng.uniform(size=k), 4))
