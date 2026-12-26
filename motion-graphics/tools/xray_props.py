"""The prop library. A prop is a function `name(P, **args)` that adds parts to P: each part is a true 3D shape with a real material (for Blender's
light) and a kind of matter (for the x-ray). Own props: reels/<id>/props.py with functions of the same form."""
import hashlib
import json
import math
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import xray_core as xc  # noqa: E402

try:
    import bpy  # noqa: I001  (bpy first, it brings bmesh)
    import bmesh
    from mathutils import Matrix, Vector
except ImportError:                                                     # the developer step only reads the cache
    bpy = None

FONTS = xc.CACHE / "fonts"
FONT = "barlow-condensed-800"


class P:
    """collects the parts of one prop. solid: optical depth per metre of matter; skin: optical depth of one thin wall seen flat on"""

    def __init__(self, seed=0):
        self.parts, self.rng = [], np.random.default_rng(seed)

    def add(self, ob, real="grey", matter="organic", solid=None, skin=None, smooth=35):
        me = ob.data
        if smooth is not None:
            for p in me.polygons:
                p.use_smooth = True
            me.set_sharp_from_angle(angle=math.radians(smooth))
        self.parts.append(dict(ob=ob, real=real, matter=matter, solid=solid, skin=skin))
        return ob

    # --- shapes, all return an object that `add` takes
    def _new(self, bm, name="part"):
        me = bpy.data.meshes.new(name)
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new(name, me)
        return ob

    def box(self, at, size, r=0.0, seg=3, rot=(0, 0, 0)):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
        if r > 0:
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(r, min(size) * 0.499), segments=seg, profile=0.5, affect="EDGES")
        return self._place(bm, at, rot)

    def _place(self, bm, at, rot=(0, 0, 0)):
        m = Matrix([list(row) for row in xc.mat(at, rot, 1.0)])
        bmesh.ops.transform(bm, matrix=m, verts=bm.verts)
        return self._new(bm)

    def slab(self, at, w, h, d, r, seg=8, edge=0.0, rot=(0, 0, 0)):
        """a plate that stands in the x z plane with round corners (radius r) and a depth d along y; edge: small round over"""
        bm = bmesh.new()
        r = min(r, w / 2 - 1e-4, h / 2 - 1e-4)
        ring = []
        for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
            for i in range(seg + 1):
                a = math.radians(a0 + 90 * i / seg)
                ring.append((cx + r * math.cos(a), cz + r * math.sin(a)))
        lay = [(-d / 2, edge), (-d / 2 + edge * 0.3, edge * 0.3), (-d / 2 + edge, 0), (d / 2 - edge, 0), (d / 2 - edge * 0.3, edge * 0.3), (d / 2, edge)] if edge > 0 else [(-d / 2, 0), (d / 2, 0)]
        rows = []
        for y, inn in lay:
            fx, fz = (w / 2 - inn) / (w / 2), (h / 2 - inn) / (h / 2)
            rows.append([bm.verts.new((x * fx, y, z * fz)) for x, z in ring])
        n = len(ring)
        for a, b in zip(rows, rows[1:]):
            for i in range(n):
                bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
        bm.faces.new(list(rows[0]))
        bm.faces.new(list(reversed(rows[-1])))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return self._place(bm, at, rot)

    def tube(self, points, r, seg=10, closed=False, caps=True):
        """a round bar through points (list of xyz)"""
        p = np.array(points, float)
        n = len(p)
        bm = bmesh.new()
        tang = np.gradient(p, axis=0) if not closed else np.roll(p, -1, 0) - np.roll(p, 1, 0)
        tang /= np.linalg.norm(tang, axis=1, keepdims=True) + 1e-12
        a = np.array([0, 0, 1.0]) if abs(tang[0][2]) < 0.9 else np.array([1.0, 0, 0])
        u = np.cross(tang[0], a)
        u /= np.linalg.norm(u)
        rows = []
        rr = np.broadcast_to(np.asarray(r, float), (n,))
        for i in range(n):
            u = u - tang[i] * (u @ tang[i])
            u /= np.linalg.norm(u)
            v = np.cross(tang[i], u)
            rows.append([bm.verts.new(p[i] + rr[i] * (u * math.cos(2 * math.pi * j / seg) + v * math.sin(2 * math.pi * j / seg))) for j in range(seg)])
        for i in range(n if closed else n - 1):
            a, b = rows[i], rows[(i + 1) % n]
            for j in range(seg):
                bm.faces.new((a[j], a[(j + 1) % seg], b[(j + 1) % seg], b[j]))
        if caps and not closed:
            bm.faces.new(list(reversed(rows[0])))
            bm.faces.new(rows[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return self._new(bm)

    def lathe(self, prof, seg=40, at=(0, 0, 0), rot=(0, 0, 0)):
        """turned part: profile [(radius, z), ...] round the z axis, closed at both ends"""
        bm = bmesh.new()
        rows = [[bm.verts.new((max(r, 1e-5) * math.cos(2 * math.pi * j / seg), max(r, 1e-5) * math.sin(2 * math.pi * j / seg), z)) for j in range(seg)] for r, z in prof]
        for a, b in zip(rows, rows[1:]):
            for j in range(seg):
                bm.faces.new((a[j], a[(j + 1) % seg], b[(j + 1) % seg], b[j]))
        bm.faces.new(list(reversed(rows[0])))
        bm.faces.new(rows[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return self._place(bm, at, rot)

    def disc(self, at, r, d, rot=(0, 0, 0), seg=40, edge=0.0):
        e = min(edge, r * 0.4, d * 0.45)
        return self.lathe([(r - e, -d / 2), (r, -d / 2 + e), (r, d / 2 - e), (r - e, d / 2)] if e else [(r, -d / 2), (r, d / 2)], seg, at, rot)

    def plate(self, outline, d, at=(0, 0, 0), rot=(0, 0, 0), holes=()):
        """flat part cut from a sheet: outline [(x, z)], depth d along y"""
        cu = bpy.data.curves.new("plate", "CURVE")
        cu.dimensions, cu.fill_mode, cu.extrude = "2D", "BOTH", d / 2
        for line in (outline, *holes):
            s = cu.splines.new("POLY")
            s.points.add(len(line) - 1)
            for q, (x, z) in zip(s.points, line):
                q.co = (x, z, 0, 1)
            s.use_cyclic_u = True
        ob = self._from_curve(cu)
        ob.data.transform(Matrix([list(r) for r in xc.mat(at, rot, 1.0) @ xc.mat((0, 0, 0), (90, 0, 0), 1.0)]))
        return ob

    def _from_curve(self, cu):
        ob = bpy.data.objects.new("c", cu)
        bpy.context.scene.collection.objects.link(ob)
        dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
        bpy.data.objects.remove(ob)
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
        return bpy.data.objects.new("plate", me)

    def text(self, text, height, depth, font=FONT, bevel=0.0, track=0.0, width=None, res=4):
        """steel type standing in the x z plane, middle of the foot at the origin; height = height of a capital"""
        path = FONTS / f"{font}.ttf"
        if not path.exists():
            raise SystemExit(f"font {font} is not in the cache: tools/xray.sh setup")
        f = bpy.data.fonts.load(str(path), check_existing=True)
        cu = bpy.data.curves.new("text", "FONT")
        cu.body, cu.font, cu.size, cu.resolution_u = text, f, 1.0, res
        cu.align_x, cu.space_character = "CENTER", 1.0 + track
        cu.extrude, cu.bevel_depth, cu.bevel_resolution = 0.05, 0.0, 1
        ob = self._from_curve(cu)
        co = np.array([v.co for v in ob.data.vertices])
        cap = _cap_height(path)
        k = height / cap
        sx = k if width is None else min(k, width / np.ptp(co[:, 0]))
        cx = (co[:, 0].max() + co[:, 0].min()) / 2
        for v in ob.data.vertices:
            v.co = ((v.co.x - cx) * sx, -v.co.z / 0.1 * depth, v.co.y * k)      # letters read from negative y, not mirrored
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        if bevel > 0:
            sharp = [e for e in bm.edges if e.is_manifold and e.calc_face_angle(0) > 1.2 and any(abs(abs(fc.normal.y) - 1) < 0.01 for fc in e.link_faces)]
            bmesh.ops.bevel(bm, geom=sharp, offset=bevel, segments=2, profile=0.6, affect="EDGES", clamp_overlap=True)
        bm.to_mesh(ob.data)
        bm.free()
        return ob


def _cap_height(path):
    """height of an H at text size 1, as Blender sets it"""
    if str(path) not in _CAP:
        cu = bpy.data.curves.new("h", "FONT")
        cu.body, cu.font, cu.size = "H", bpy.data.fonts.load(str(path), check_existing=True), 1.0
        ob = bpy.data.objects.new("h", cu)
        bpy.context.scene.collection.objects.link(ob)
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        _CAP[str(path)] = max(v.co.y for v in me.vertices)
        bpy.data.objects.remove(ob)
    return _CAP[str(path)]


_CAP = {}


# ---------- things ----------
def word(P, text="DOMAIN", height=0.13, depth=0.05, font=FONT, matter="metal", density=48.0, look="steel", width=None, track=0.02, bevel=0.0015, gap=None):
    """heavy steel letters. width squeezes a long word"""
    P.add(P.text(text, height, depth, font, bevel, track, width), look, matter, solid=density, smooth=30)


def shards(P, text="DOMAIN", height=0.13, depth=0.02, eye=(0, -1.4, 0.3), base=(0, 0, 0), pieces=5, spread=(0.72, 1.35), font=FONT, matter="metal", density=95.0, width=None,
           track=0.02, seed=3, one=None):
    """a word sawn to pieces that hang at different depths, so that it reads only from `eye` (in the space of this prop). one: give back only piece number `one`"""
    ob = P.text(text, height, depth, font, 0.0, track, width)
    rng = np.random.default_rng(seed)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bm.transform(Matrix.Translation(Vector(base)))
    # saw by random planes that all contain the depth axis, so that cuts are clean seen from the eye
    co = np.array([v.co for v in bm.verts])
    x0, x1, z0, z1 = co[:, 0].min(), co[:, 0].max(), co[:, 2].min(), co[:, 2].max()
    n = max(1, len(text))
    seeds = np.array([[x0 + (x1 - x0) * (i + rng.uniform(0.2, 0.8)) / (n * pieces / 2), rng.choice([0.22, 0.78]) * (z1 - z0) + z0 + rng.uniform(-.1, .1) * (z1 - z0)] for i in range(int(n * pieces / 2))])
    e = np.array(eye, float)
    ks = np.exp(rng.uniform(math.log(spread[0]), math.log(spread[1]), len(seeds)))
    for i, s in enumerate(seeds):
        if one is not None and i != one:
            continue
        b = bm.copy()
        for j, q in enumerate(seeds):
            if j == i or np.linalg.norm(q - s) > (x1 - x0) * 0.6:
                continue
            m, d = (s + q) / 2, q - s
            a = np.array([m[0], base[1], m[1]])
            nrm = np.cross(np.cross([d[0], 0, d[1]], [0, 1, 0]), a - e)          # the cut plane holds the line of sight
            nrm = nrm if nrm @ np.array([d[0], 0, d[1]]) > 0 else -nrm
            g = list(b.verts) + list(b.edges) + list(b.faces)
            r = bmesh.ops.bisect_plane(b, geom=g, plane_co=Vector(a), plane_no=Vector(nrm), clear_outer=True, dist=1e-6)
            cut = [x for x in r["geom_cut"] if isinstance(x, bmesh.types.BMEdge)]
            if cut:
                bmesh.ops.holes_fill(b, edges=cut, sides=0)
        if len(b.faces) < 4:
            b.free()
            continue
        k = float(ks[i])
        for v in b.verts:
            v.co = Vector(e + (np.array(v.co) - e) * k)
        bmesh.ops.triangulate(b, faces=b.faces)
        bmesh.ops.recalc_face_normals(b, faces=b.faces)
        P.add(P._new(b, f"shard{i}"), "steel", matter, solid=density / k, smooth=None)
    bm.free()


def suitcase(P, w=0.52, h=0.70, d=0.27, color=(0.55, 0.03, 0.03), ribs=9, handle=0.0, open=0.0, lining=True, metal=1.0):
    """hard shell cabin case, standing. Two halves, seam with zip, ribs, wheels, corner guards, telescopic rods inside. handle 0..1 pulled out"""
    foot = 0.055
    shell = ("paint", tuple(color), 0.32)
    z = foot + h / 2
    for side in (-1, 1):
        bm = bmesh.new()                                                # half a shell: rows from the seam to the broad face
        prof = [(0.004, 0.0), (0.30, 0.0), (0.62, 0.0), (0.80, 0.012), (0.92, 0.030), (0.985, 0.055), (1.0, 0.085)]
        rows = []
        r = 0.075
        seg = 10
        for t, inn in prof:
            ww, hh = w / 2 - inn, h / 2 - inn
            rr = max(0.012, r - inn * 0.6)
            row = []
            for cx, cz, a0 in ((ww - rr, hh - rr, 0), (-ww + rr, hh - rr, 90), (-ww + rr, -hh + rr, 180), (ww - rr, -hh + rr, 270)):
                for i in range(seg + 1):
                    a = math.radians(a0 + 90 * i / seg)
                    row.append(bm.verts.new((cx + rr * math.cos(a), side * d / 2 * t, cz + rr * math.sin(a))))
            rows.append(row)
        n = len(rows[0])
        for a, b in zip(rows, rows[1:]):
            for i in range(n):
                bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
        # the broad face as a grid with upright ribs
        ww, hh, rr = w / 2 - 0.085, h / 2 - 0.085, max(0.012, r - 0.051)
        bm.faces.new(rows[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        ob = P._new(bm)
        P.add(ob, shell, "mixed", skin=0.085)
        for i in range(ribs):
            x = -ww * 0.98 + 2 * ww * 0.98 * i / (ribs - 1)
            P.add(P.slab((x, side * (d / 2 + 0.0005), z - z), ww * 2 / ribs * 0.56, h - 0.13 - 0.02 * (i in (0, ribs - 1)), 0.016, 0.012, 5, 0.006), shell, "mixed", solid=5.5)
        if lining:
            P.add(P.slab((0, side * (d / 2 - 0.014), 0), w - 0.10, h - 0.10, 0.004, 0.06, 6), ("cloth", (0.02, 0.02, 0.025)), "organic", skin=0.02)
    for p in P.parts:
        p["ob"].data.transform(Matrix.Translation((0, 0, z)))
    # seam: rubber lip, zip teeth, pulls
    ring = _ring(w + 0.006, h + 0.006, 0.078, 12)
    P.add(P.tube([(x, 0, zz + z) for x, zz in ring], 0.0085, 8, closed=True), ("rubber", (0.012, 0.012, 0.014)), "mixed", solid=7)
    ring = _ring(w - 0.004, h - 0.004, 0.074, 12)
    path = _walk(ring, 0.0085)
    teeth = [P.box((x, 0, zz + z), (0.0052, 0.012, 0.0052), 0.0, rot=(0, -a, 0)) for x, zz, a in path]
    P.add(_join(P, teeth), "steel", "metal", solid=62 * metal, smooth=None)
    # corner guards, wheels with bearings, feet
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * (w / 2 - 0.062), sy * (d / 2 - 0.052)
            P.add(P.box((x, y, foot + 0.004), (0.064, 0.058, 0.030), 0.012), ("plastic", (0.015, 0.015, 0.017)), "mixed", solid=9)
            for q in (-1, 1):
                P.add(P.disc((x + q * 0.0125, y, 0.025), 0.025, 0.016, (0, 90, 0), 32, 0.004), ("rubber", (0.02, 0.02, 0.022)), "mixed", solid=20)
                P.add(P.disc((x + q * 0.0125, y, 0.025), 0.010, 0.0165, (0, 90, 0), 24, 0.001), "steel", "metal", solid=95 * metal)
            P.add(P.disc((x, y, 0.025), 0.0032, 0.058, (0, 90, 0), 12), "steel", "metal", solid=160 * metal)
            P.add(P.disc((x, y, 0.052), 0.006, 0.030, (0, 0, 0), 14), "steel", "metal", solid=120 * metal)
    # telescopic rods in the back half, grip, side handle, latches
    top = foot + h
    up = 0.36 * handle
    for sx in (-1, 1):
        x, y = sx * w * 0.21, d / 2 - 0.030
        P.add(P.tube([(x, y, foot + 0.05), (x, y, top + 0.002)], 0.0095, 14), "alu", "metal", solid=26 * metal)
        P.add(P.tube([(x, y, foot + 0.07 + up), (x, y, top + 0.026 + up)], 0.0065, 14), "alu", "metal", solid=40 * metal)
        for q in np.linspace(0.12, h - 0.06, 7):
            P.add(P.disc((x, y - 0.0105, foot + q), 0.0032, 0.004, (90, 0, 0), 10), "steel", "metal", solid=150 * metal)
    P.add(P.box((0, d / 2 - 0.030, top + 0.034 + up), (w * 0.42 + 0.034, 0.028, 0.022), 0.009, 4), ("plastic", (0.02, 0.02, 0.022)), "mixed", solid=11)
    g = [(-0.075, -0.045, top - 0.002), (-0.068, -0.045, top + 0.020), (-0.045, -0.045, top + 0.030), (0.045, -0.045, top + 0.030), (0.068, -0.045, top + 0.020), (0.075, -0.045, top - 0.002)]
    P.add(P.tube(_smooth(g, 5), 0.0085, 12), ("rubber", (0.02, 0.02, 0.022)), "mixed", solid=12)
    for sz in (-0.22, 0.22):
        x = w / 2 + 0.004
        zz = z + sz * h / 0.7
        P.add(P.box((x, 0, zz), (0.018, 0.052, 0.085), 0.006), ("plastic", (0.02, 0.02, 0.022)), "mixed", solid=10)
        P.add(P.box((x + 0.007, 0, zz), (0.010, 0.030, 0.056), 0.003), "chrome", "metal", solid=70 * metal)
        spring(P, r=0.0055, wire=0.0011, length=0.034, turns=9, at=(x - 0.004, 0, zz - 0.017))


def _ring(w, h, r, seg):
    out = []
    for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            out.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    return out


def _walk(ring, step):
    p = np.array(ring + [ring[0]])
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    out = []
    for q in np.arange(0, s[-1] - step / 2, step):
        x, z = np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1])
        x2, z2 = np.interp(min(s[-1], q + 1e-3), s, p[:, 0]), np.interp(min(s[-1], q + 1e-3), s, p[:, 1])
        out.append((x, z, math.degrees(math.atan2(z2 - z, x2 - x))))
    return out


def _smooth(pts, n):
    from scipy.interpolate import splev, splprep
    tck, _ = splprep(np.array(pts, float).T, s=0, k=min(3, len(pts) - 1))
    return np.array(splev(np.linspace(0, 1, n * len(pts)), tck)).T


def _join(P, obs):
    bm = bmesh.new()
    for o in obs:
        bm.from_mesh(o.data)
    return P._new(bm)


def spring(P, r=0.02, wire=0.0025, length=0.12, turns=8, at=(0, 0, 0), matter="metal", density=190.0, axis="z", ends=True):
    n = int(turns * 18)
    t = np.linspace(0, 1, n)
    a = t * turns * 2 * math.pi
    z = length * (t if not ends else np.clip((t - 0.06) / 0.88, 0, 1))
    p = np.stack([r * np.cos(a), r * np.sin(a), z], 1)
    if axis == "x":
        p = p[:, [2, 1, 0]]
    if axis == "y":
        p = p[:, [0, 2, 1]]
    P.add(P.tube(p + np.array(at), wire, 8), "steel", matter, solid=density)


def coil(P, r=0.04, wire=0.004, length=0.25, turns=7, matter="warm"):
    """a heating element with its two leads and ceramic ends"""
    spring(P, r, wire, length, turns, matter=matter, density=90, ends=False)
    P.add(P.disc((0, 0, -0.012), r * 1.25, 0.02, (0, 0, 0), 40, 0.003), ("plastic", (0.6, 0.57, 0.5)), "mixed", solid=14)
    P.add(P.disc((0, 0, length + 0.012), r * 1.25, 0.02, (0, 0, 0), 40, 0.003), ("plastic", (0.6, 0.57, 0.5)), "mixed", solid=14)
    P.add(P.tube([(0, 0, -0.05), (0, 0, length + 0.05)], 0.004, 10), "steel", "metal", solid=100)


def gear(P, r=0.05, teeth=18, d=0.012, hub=0.3, spokes=5, matter="metal", density=70.0):
    """a cog wheel in the x z plane"""
    pts = []
    for i in range(teeth):
        for f, q in ((0.0, 0.86), (0.22, 0.88), (0.34, 1.0), (0.62, 1.0), (0.76, 0.88)):
            a = 2 * math.pi * (i + f) / teeth
            pts.append((r * q * math.cos(a), r * q * math.sin(a)))
    holes = [[(r * 0.10 * math.cos(-2 * math.pi * j / 16), r * 0.10 * math.sin(-2 * math.pi * j / 16)) for j in range(16)]]
    for s in range(spokes):
        a0, a1 = 2 * math.pi * (s + 0.13) / spokes, 2 * math.pi * (s + 0.87) / spokes
        o = [(r * 0.70 * math.cos(a), r * 0.70 * math.sin(a)) for a in np.linspace(a0, a1, 9)]
        i_ = [(r * hub * math.cos(a), r * hub * math.sin(a)) for a in np.linspace(a1, a0, 7)]
        holes.append(list(reversed(o + i_)))
    P.add(P.plate(pts, d, holes=holes), "brass", matter, solid=density, smooth=20)
    P.add(P.disc((0, 0, 0), r * 0.16, d * 2.2, (90, 0, 0), 20), "steel", matter, solid=density * 1.2)


def envelope(P, w=0.22, h=0.15, letter=True, open=0.0, matter="organic", ink=0.10, lines=5, tone=(0.80, 0.77, 0.70), stamp=True, seed=0):
    """a paper envelope standing in the x z plane, foot at the origin. The folded letter with its lines is inside. open 0..1 lifts the flap"""
    t = 0.0016
    paper = ("paper", tuple(tone))
    P.add(P.slab((0, t, h / 2), w, h, 0.0006, 0.004, 3), paper, matter, skin=0.075)
    P.add(P.slab((0, -t, h / 2), w, h, 0.0006, 0.004, 3), paper, matter, skin=0.055)
    # the side flaps and the closing flap: paper lies double there, that draws the envelope in the x-ray
    q = -t - 0.0008
    P.add(P.plate([(-w / 2, 0), (w / 2, 0), (0, h * 0.56)], 0.0005, (0, q, 0)), paper, matter, skin=0.070, smooth=None)
    flap = P.plate([(-w / 2, 0), (0, -h * 0.60), (w / 2, 0)], 0.0005)
    flap.data.transform(Matrix([list(r) for r in xc.mat((0, q - 0.0008, h), (-172 * open, 0, 0), 1)]))
    P.add(flap, paper, matter, skin=0.085, smooth=None)
    edge = P.tube([(-w / 2 + 0.004, q, h - 0.002), (0, q, h * 0.40), (w / 2 - 0.004, q, h - 0.002)], 0.0007, 6)
    if open < 0.05:
        P.add(edge, paper, matter, solid=60)
    if letter:
        P.add(P.slab((0, 0, h * 0.49), w * 0.90, h * 0.84, 0.0010, 0.002, 2), ("paper", (0.9, 0.9, 0.88)), matter, skin=0.075)
        rng = np.random.default_rng(seed)
        for i in range(lines):
            ln = w * 0.74 * (1.0 if i else 0.55) * rng.uniform(0.78, 1.0)
            P.add(P.box((-w * 0.37 + ln / 2, 0.0008, h * (0.78 - 0.13 * i)), (ln, 0.0006, h * 0.040)), ("paper", (0.05, 0.05, 0.08)), matter, skin=ink)
    if stamp:
        P.add(P.slab((w * 0.39, q - 0.0004, h * 0.80), w * 0.12, h * 0.22, 0.0004, 0.001, 2), ("paper", (0.55, 0.05, 0.04)), matter, skin=0.05)


def invoice(P, w=0.21, h=0.29, text="INVOICE", clip=True, sheets=4):
    """a clipped pack of paper with the word punched from sheet steel on top"""
    for i in range(sheets):
        P.add(P.slab((0.003 * (i % 2), 0.0016 * i, h / 2 - 0.002 * i), w, h, 0.0005, 0.002, 2), ("paper", (0.86, 0.86, 0.83)), "organic", skin=0.055)
    for i in range(6):
        P.add(P.box((0, -0.0008, h * (0.55 - 0.075 * i)), (w * 0.78, 0.0004, 0.004)), ("paper", (0.1, 0.1, 0.12)), "organic", skin=0.10)
    if text:
        ob = P.text(text, 0.052, 0.004, width=w * 0.84)
        ob.data.transform(Matrix.Translation((0, -0.004, h * 0.68)))
        P.add(ob, ("paint", (0.03, 0.12, 0.5), 0.4), "metal", solid=330)
    if clip:
        P.add(P.box((0, -0.002, h - 0.008), (0.058, 0.022, 0.028), 0.004), ("plastic", (0.02, 0.02, 0.02)), "metal", solid=48)
        for q in (-1, 1):
            P.add(P.tube(_smooth([(q * 0.020, -0.006, h + 0.004), (q * 0.022, -0.010, h + 0.026), (0, -0.012, h + 0.036)], 6), 0.0014, 8), "chrome", "metal", solid=260)


def tag(P, text="", w=0.13, h=0.075, color=(0.85, 0.83, 0.76), ink="dark", font=FONT, size=0.55, loop=True, matter="organic"):
    """a luggage tag hanging from the origin, reads from negative y"""
    P.add(P.slab((0, 0, -h / 2 - 0.02), w, h, 0.0022, 0.008, 5), ("paint", tuple(color), 0.55), matter, skin=0.16)
    P.add(P.disc((0, 0, -0.030), 0.0055, 0.0032, (90, 0, 0), 18), "chrome", "metal", solid=120)
    if text:
        ob = P.text(text, h * size, 0.0008, font, width=w * 0.86)
        ob.data.transform(Matrix.Translation((0, -0.0016, -0.02 - h / 2 - h * size / 2 - h * 0.05)))
        P.add(ob, ("paint", (0.02, 0.02, 0.025) if ink == "dark" else (0.9, 0.9, 0.9), 0.5), "metal", solid=900)
    if loop:
        P.add(P.tube(_smooth([(0, -0.002, -0.030), (0.008, -0.004, -0.008), (0.004, 0, 0.014), (-0.008, 0.003, -0.006), (0, 0.002, -0.030)], 6), 0.0016, 8), ("rubber", (0.03, 0.03, 0.03)), "organic", solid=40)


def cable(P, points=((0, 0, 0), (0.1, 0, 0.1)), r=0.0022, core=0.45, matter="metal"):
    p = _smooth(points, 10) if len(points) > 2 else np.array(points, float)
    P.add(P.tube(p, r, 8), ("rubber", (0.02, 0.02, 0.02)), "organic", solid=45)
    P.add(P.tube(p, r * core, 6), "brass", matter, solid=260)


def bottle(P, r=0.032, h=0.19, fill=0.7):
    P.add(P.lathe([(r * 0.7, 0), (r, 0.008), (r, h * 0.72), (r * 0.42, h * 0.86), (r * 0.42, h)], 36), ("plastic", (0.05, 0.25, 0.3)), "organic", skin=0.10)
    P.add(P.lathe([(r * 0.68, 0.004), (r * 0.95, 0.012), (r * 0.95, h * 0.72 * fill)], 36), ("plastic", (0.05, 0.25, 0.3)), "organic", solid=11)
    P.add(P.disc((0, 0, h + 0.008), r * 0.50, 0.022, (0, 0, 0), 24, 0.002), ("plastic", (0.8, 0.8, 0.8)), "mixed", solid=14)


def clock(P, r=0.055, d=0.035):
    """a wind-up clock with its whole works"""
    P.add(P.disc((0, 0, r), r, d, (90, 0, 0), 48, 0.004), ("paint", (0.05, 0.25, 0.22), 0.3), "metal", skin=0.16)
    P.add(P.tube([(r * math.cos(a), -d / 2, r + r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 48, endpoint=False)], 0.003, 8, closed=True), "chrome", "metal", solid=130)
    for x, z, q, n, y in ((-0.012, -0.010, 0.026, 20, -0.004), (0.018, 0.008, 0.018, 15, 0.002), (-0.006, 0.022, 0.014, 12, 0.006), (0.016, -0.022, 0.012, 11, -0.002)):
        k = len(P.parts)
        gear(P, q, n, 0.003, density=150)
        for p in P.parts[k:]:
            p["ob"].data.transform(Matrix.Translation((x, y, r + z)))
    a = np.linspace(0, 9 * math.pi, 150)
    P.add(P.tube(np.stack([-0.026 + 0.0011 * a / 2.2 * np.cos(a), 0 * a + 0.010, r + 0.014 + 0.0011 * a / 2.2 * np.sin(a)], 1), 0.0009, 6), "steel", "metal", solid=300)
    for ang, ln in ((60, 0.62), (150, 0.42)):
        b = math.radians(ang)
        P.add(P.tube([(0, -d / 2 + 0.004, r), (r * ln * math.cos(b), -d / 2 + 0.004, r + r * ln * math.sin(b))], 0.0016, 6), "steel", "metal", solid=220)
    for q in (-1, 1):
        P.add(P.lathe([(0.017, 0), (0.016, 0.007), (0.010, 0.014), (0.002, 0.017)], 24, (q * 0.026, 0, 2 * r - 0.004), (0, q * 25, 0)), "brass", "metal", skin=0.35)
        P.add(P.tube([(q * 0.022, 0, 0.012), (q * 0.036, 0, 0)], 0.004, 8), "steel", "metal", solid=120)


def lock(P, w=0.075, h=0.06, d=0.024, matter="metal", keyhole=True):
    """a padlock with its pins and springs"""
    P.add(P.slab((0, 0, h / 2), w, h, d, 0.012, 6, 0.003), "brass", matter, solid=42)
    P.add(P.tube(_smooth([(-w * 0.32, 0, h * 0.6), (-w * 0.32, 0, h + 0.022), (-w * 0.2, 0, h + 0.044), (w * 0.2, 0, h + 0.044), (w * 0.32, 0, h + 0.022), (w * 0.32, 0, h * 0.6)], 6), 0.0058, 12), "chrome", matter, solid=90)
    for i in range(5):
        spring(P, 0.0028, 0.0006, 0.018, 6, (-0.022 + 0.011 * i, 0, h * 0.42), matter, 420)
        P.add(P.disc((-0.022 + 0.011 * i, 0, h * 0.34), 0.0026, 0.012 + 0.002 * (i % 3), (0, 0, 0), 10), "steel", matter, solid=170)


def keys(P):
    a = np.linspace(0, 2 * math.pi, 40, endpoint=False)
    P.add(P.tube(np.stack([0.02 * np.cos(a), 0 * a, 0.02 * np.sin(a)], 1), 0.0014, 8, closed=True), "chrome", "metal", solid=250)
    for k, ang in enumerate((-20, 8, 35)):
        out = [(0.010 * math.cos(b), 0.010 * math.sin(b) - 0.012) for b in np.linspace(0.6, 2 * math.pi - 0.0, 20)]
        out = [(0.0035, -0.020), (0.0035, -0.058), (0.0015, -0.054), (0.004, -0.050), (0.0015, -0.046), (0.004, -0.042), (0.0035, -0.034)]
        out = [(-0.004, -0.06), (-0.004, -0.02), (-0.011, -0.014), (-0.011, 0.0), (0, 0.007), (0.011, 0.0), (0.011, -0.014), (0.004, -0.02), (0.004, -0.030), (0.001, -0.033), (0.004, -0.037), (0.001, -0.042), (0.004, -0.047), (0.0, -0.062)]
        P.add(P.plate(out, 0.002, (0, 0.003 * k, -0.018), (0, ang, 0), holes=[[(0.004 * math.cos(-b), 0.004 * math.sin(-b) - 0.002) for b in np.linspace(0, 2 * math.pi, 12, endpoint=False)]]), "brass", "metal", solid=420)


def roller(P, length=0.55, r=0.024):
    """a belt roller across the lane, with axle and bearings"""
    P.add(P.disc((0, 0, 0), r, length, (90, 0, 0), 28, 0.002), "alu", "metal", skin=0.10)
    P.add(P.disc((0, 0, 0), 0.006, length + 0.06, (90, 0, 0), 14), "steel", "metal", solid=30)
    for q in (-1, 1):
        P.add(P.disc((0, q * (length / 2 - 0.01), 0), r * 0.92, 0.016, (90, 0, 0), 28), "steel", "metal", solid=60)


def box(P, w=0.3, h=0.2, d=0.2, r=0.01, matter="organic", skin=0.08, solid=None, look=("plastic", (0.4, 0.4, 0.42))):
    P.add(P.box((0, 0, h / 2), (w, d, h), r, 4), look, matter, solid=solid, skin=None if solid else skin)


def ball(P, r=0.02, matter="organic", solid=20.0, look=("plastic", (0.6, 0.1, 0.05))):
    P.add(P.lathe([(r * math.sin(a), -r * math.cos(a)) for a in np.linspace(0.02, math.pi - 0.02, 20)], 32), look, matter, solid=solid)


def bulb(P, r=0.045, matter="warm"):
    """a lamp with its filament"""
    P.add(P.lathe([(0.013, 0.0), (0.015, 0.02), (r * 0.62, 0.045), (r, 0.045 + r * 1.0), (r * 0.8, 0.045 + r * 1.62), (r * 0.3, 0.045 + r * 1.95), (0.001, 0.045 + r * 2.0)], 40), "glass", "mixed", skin=0.10)
    P.add(P.lathe([(0.004, -0.032), (0.013, -0.026), (0.0145, 0.0), (0.0145, 0.018)], 30), "brass", "metal", solid=70)
    for q in (-1, 1):
        P.add(P.tube([(q * 0.004, 0, 0), (q * 0.006, 0, 0.05), (q * 0.022, 0, 0.045 + r)], 0.0008, 6), "steel", "metal", solid=380)
    t = np.linspace(0, 1, 160)
    P.add(P.tube(np.stack([-0.022 + 0.044 * t, 0.003 * np.sin(t * 90), 0.045 + r + 0.003 * np.cos(t * 90) + 0.010 * np.sin(math.pi * t)], 1), 0.0006, 6), "steel", matter, solid=900)


def model(P, name="alarm_clock_01", size=0.2, matter="metal", skin=0.10, z0=True):
    """any Poly Haven model (tools/xray.sh setup model:name) as a thin skinned x-ray object. size: its longest side"""
    path = xc.CACHE / "models" / name / f"{name}.gltf"
    if not path.exists():
        raise SystemExit(f"model {name} is not in the cache: tools/xray.sh setup model:{name}")
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    obs = [o for o in bpy.data.objects if o not in before]
    bpy.context.view_layer.update()
    mesh = [o for o in obs if o.type == "MESH"]
    pts = np.concatenate([np.array([o.matrix_world @ v.co for v in o.data.vertices]) for o in mesh])
    lo, hi = pts.min(0), pts.max(0)
    k = size / (hi - lo).max()
    off = Matrix.Scale(k, 4) @ Matrix.Translation(Vector((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2] if z0 else -(lo[2] + hi[2]) / 2)))
    for o in mesh:
        me = o.data.copy()
        me.transform(off @ o.matrix_world)
        n = bpy.data.objects.new(name, me)
        P.parts.append(dict(ob=n, real=None, matter=matter, solid=None, skin=skin))
    for o in obs:
        bpy.data.objects.remove(o)


# ---------- building and the cache ----------
def find(name, film=None):
    own = film.dir / "props.py" if film else None
    if own and own.exists():
        m = xc.load_module(own, "xray_own_props")
        if hasattr(m, name):
            return getattr(m, name), own.read_text()
    g = globals().get(name)
    if g is None or name.startswith("_") or name in ("P", "find", "build", "arrays", "cached", "real_material"):
        raise SystemExit(f"no prop called {name!r}")
    return g, pathlib.Path(__file__).read_text()


def build(name, args, film=None):
    p = P()
    find(name, film)[0](p, **args)
    return p.parts


def arrays(part):
    """vertices, normals, triangles as the ray counter wants them. Faces keep their own corners where the edge is hard"""
    me = part["ob"].data
    me.calc_loop_triangles()
    n = len(me.vertices)
    v = np.empty(n * 3, np.float32)
    me.vertices.foreach_get("co", v)
    v = v.reshape(-1, 3)
    m = len(me.loop_triangles)
    tv, tl = np.empty(m * 3, np.int32), np.empty(m * 3, np.int32)
    me.loop_triangles.foreach_get("vertices", tv)
    me.loop_triangles.foreach_get("loops", tl)
    if part["solid"] is not None:
        return v.astype(np.float64), np.zeros((n, 3)), tv.reshape(-1, 3).astype(np.int64)
    ln = np.empty(len(me.loops) * 3, np.float32)
    me.corner_normals.foreach_get("vector", ln)
    ln = ln.reshape(-1, 3)
    return v[tv].astype(np.float64), ln[tl].astype(np.float64), np.arange(m * 3, dtype=np.int64).reshape(-1, 3)


def key(name, args, film=None):
    src = find(name, film)[1]
    return name + "-" + hashlib.sha1((json.dumps(args, sort_keys=True, default=lambda o: np.asarray(o).tolist()) + src).encode()).hexdigest()[:16]


def cached(name, args, film=None):
    """list of dict(v, n, t, matter, solid, skin). Built in Blender once, then read from disk"""
    d = xc.CACHE / "props"
    f = d / f"{key(name, args, film)}.npz"
    if not f.exists():
        d.mkdir(parents=True, exist_ok=True)
        parts = build(name, args, film)
        out = {"n": len(parts)}
        for i, p in enumerate(parts):
            v, n, t = arrays(p)
            out |= {f"v{i}": v, f"n{i}": n, f"t{i}": t, f"m{i}": p["matter"], f"s{i}": -1.0 if p["solid"] is None else p["solid"], f"k{i}": p["skin"] or 0.0}
            bpy.data.objects.remove(p["ob"])
        tmp = f.with_suffix(f".{hashlib.sha1(str(id(out)).encode()).hexdigest()[:6]}.npz")
        np.savez(tmp, **out)
        tmp.replace(f)
    z = np.load(f)
    return [dict(v=z[f"v{i}"], n=z[f"n{i}"], t=z[f"t{i}"], matter=str(z[f"m{i}"]), solid=float(z[f"s{i}"]), skin=float(z[f"k{i}"])) for i in range(int(z["n"]))]
