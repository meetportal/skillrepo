"""Real places for x-ray films, built in the current Blender scene. Metres; the belt runs along +x with its top at z = 0, the floor is z = -0.75.

    import xray_places as xp
    P = xp.build("hall", {"theme": "night"})        # or "dawn"
    P.set_lights({"alarm": 1, "house": 0.3, "key": [0.9, 0.4, 0.3]})   # level, or colour multiplied with the level
    P.belt(1.2); P.curtains([(x0, x1, y0, y1, z_top)]); P.screens["monitor"]("feed.png")
    P.at["bin"], P.at["monitor"], ...

An own place (reels/<id>/place.py) can start from `Place()` and use the same helpers: box, slab, tube, ring, scan, paint, steel, glow, lamp, model."""
import math
import pathlib

import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector

CACHE = pathlib.Path(__file__).resolve().parent.parent / "out/xray/cache"
FLOOR = -0.75


# ---------------------------------------------------------------- materials
class Shader:
    """a very small wrapper round a node tree"""

    def __init__(self, name):
        self.m = bpy.data.materials.new(name)
        self.m.use_nodes = True
        self.nt = self.m.node_tree
        self.bsdf = next(n for n in self.nt.nodes if n.type == "BSDF_PRINCIPLED")

    def node(self, kind, **kw):
        n = self.nt.nodes.new(kind)
        for k, v in kw.items():
            setattr(n, k, v)
        return n

    def link(self, a, b):
        self.nt.links.new(a, b)

    def coords(self, scale, offset=(0, 0, 0)):
        c, m = self.node("ShaderNodeTexCoord"), self.node("ShaderNodeMapping")
        m.inputs["Scale"].default_value = (scale,) * 3 if np.isscalar(scale) else scale
        m.inputs["Location"].default_value = offset
        self.link(c.outputs["Object"], m.inputs["Vector"])
        self.mapping = m
        return m.outputs["Vector"]

    def image(self, key, kind, vec):
        n = self.node("ShaderNodeTexImage", projection="BOX", projection_blend=0.15)
        n.image = bpy.data.images.load(str(CACHE / "tex" / f"{key}_{kind}_2k.jpg"), check_existing=True)
        n.image.colorspace_settings.name = "sRGB" if kind == "diff" else "Non-Color"
        self.link(vec, n.inputs["Vector"])
        return n.outputs["Color"]

    def noise(self, scale, detail=4, rough=0.6, vec=None):
        n = self.node("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value, n.inputs["Detail"].default_value, n.inputs["Roughness"].default_value = scale, detail, rough
        if vec is None:
            vec = self.node("ShaderNodeTexCoord").outputs["Object"]
        self.link(vec, n.inputs["Vector"])
        return n.outputs[0]

    def ramp(self, src, a, b, lo=0.0, hi=1.0):
        n = self.node("ShaderNodeMapRange")
        for k, v in (("From Min", a), ("From Max", b), ("To Min", lo), ("To Max", hi)):
            n.inputs[k].default_value = v
        self.link(src, n.inputs["Value"])
        return n.outputs["Result"]

    def mix(self, fac, a, b, mode="MIX"):
        n = self.node("ShaderNodeMix", data_type="RGBA", blend_type=mode)
        for sock, v in ((n.inputs[0], fac), (n.inputs[6], a), (n.inputs[7], b)):
            if isinstance(v, bpy.types.NodeSocket):
                self.link(v, sock)
            else:
                sock.default_value = v if np.isscalar(v) else (*v, 1.0)
        return n.outputs[2]

    def bump(self, src, strength, dist=0.002):
        n = self.node("ShaderNodeBump")
        n.inputs["Strength"].default_value, n.inputs["Distance"].default_value = strength, dist
        self.link(src, n.inputs["Height"])
        self.link(n.outputs["Normal"], self.bsdf.inputs["Normal"])

    def set(self, **kw):
        for k, v in kw.items():
            s = self.bsdf.inputs[{"color": "Base Color", "rough": "Roughness", "metal": "Metallic", "coat": "Coat Weight", "spec": "Specular IOR Level", "coat_rough": "Coat Roughness"}[k]]
            if isinstance(v, bpy.types.NodeSocket):
                self.link(v, s)
            else:
                s.default_value = v if np.isscalar(v) else (*v, 1.0)
        return self


def paint(name, color, rough=0.42, wear=0.5, low=None):
    """painted metal: fine orange peel, hand marks, scratches, dirt that collects near the floor"""
    s = Shader(name)
    v = s.coords(0.9)
    marks = s.ramp(s.image("brushed_concrete", "rough", v), 0.69, 0.87, 1, 0)
    cloud = s.noise(3.1, 5)
    c = s.mix(s.ramp(cloud, 0.35, 0.75, 0, 0.30 * wear), color, [x * 0.62 for x in color])
    c = s.mix(s.ramp(marks, 0.45, 0.75, 0, 0.35 * wear), c, [x * 0.45 + 0.01 for x in color])
    if low is not None:
        g = s.node("ShaderNodeSeparateXYZ")
        s.link(s.node("ShaderNodeTexCoord").outputs["Object"], g.inputs[0])
        c = s.mix(s.ramp(g.outputs["Z"], low, low + 0.45, 0.6 * wear, 0), c, (0.045, 0.040, 0.034))
    s.set(color=c, rough=s.ramp(marks, 0.2, 0.8, rough - 0.10, rough + 0.22))
    s.bump(s.noise(520, 2), 0.10, 0.0006)
    return s.m


def steel(name="steel", tone=0.80, rough=0.24, brushed=(2, 90, 90)):
    """stainless, brushed along x"""
    s = Shader(name)
    lines = s.noise(3.0, 3, 0.7, s.coords(brushed))
    v = s.coords(3.2)
    marks = s.ramp(s.image("brushed_concrete", "rough", v), 0.69, 0.87, 1, 0)
    s.set(color=s.mix(s.ramp(marks, 0.55, 1.0, 0, 0.38), (tone, tone, tone * 1.02), (tone * 0.6,) * 3), metal=1.0,
          rough=s.ramp(marks, 0.2, 0.8, rough - 0.05, rough + 0.2))
    s.bump(lines, 0.12, 0.0008)
    return s.m


def scan(name, key, size=2.0, tint=(1, 1, 1), rough=(0.3, 0.8), bump=0.3, dirt=0.4, wet=0.0, gain=1.0):
    """a photographed surface; `size` metres per repeat, stains hide the repeat, `wet` adds polished patches"""
    s = Shader(name)
    v = s.coords(1 / size)
    d = s.mix(1.0, s.image(key, "diff", v), [x * gain for x in tint], "MULTIPLY")
    big = s.noise(0.55, 5, 0.62)
    d = s.mix(s.ramp(big, 0.42, 0.72, 0, dirt), d, [x * 0.16 for x in tint])
    r = s.ramp(s.image(key, "rough", v), 0, 1, *rough)
    if wet:
        r = s.mix(s.ramp(s.noise(0.9, 4), 0.38, 0.60, 0, wet), r, (0.07, 0.07, 0.07))
    s.set(color=d, rough=r)
    s.bump(s.image(key, "diff", v), bump, 0.002)
    return s.m


def rubber(name, tone=0.02, size=0.5, rough=0.6):
    s = Shader(name)
    v = s.coords(1 / size)
    t = s.image("rubberized_track", "diff", v)
    dust = s.noise(5, 6, 0.7, s.coords((0.6, 6, 6)))
    c = s.mix(s.ramp(dust, 0.42, 0.75, 0, 0.55), (tone,) * 3, (tone * 3.4, tone * 3.2, tone * 2.9))
    s.set(color=c, rough=rough, spec=0.4)
    s.bump(t, 0.35, 0.0015)
    return s


def plain(name, color, rough=0.45, metal=0.0, coat=0.0):
    s = Shader(name)
    s.set(color=color, rough=rough, metal=metal, coat=coat)
    s.bump(s.noise(300, 2), 0.06, 0.0005)
    return s.m


# ---------------------------------------------------------------- the place
class Place:
    def __init__(self, theme="night"):
        self.theme = theme
        self.themes = ("night", "dawn")
        self.lights = {}          # name -> list of functions(level, colour)
        self.levels = {}
        self.base = {}            # levels that look right for the theme
        self.screens = {}
        self.at = {}
        self.cams = {}            # tried positions: name -> (eye, look, fov)
        self.root = bpy.data.collections.new("place")
        bpy.context.scene.collection.children.link(self.root)
        self._batch = {}
        self._belt = []
        self._strips = []

    # --- shapes. Everything of one material becomes one mesh in world space, which keeps tracing fast
    def _bm(self, mat):
        if mat.name not in self._batch:
            self._batch[mat.name] = (mat, [])
        return self._batch[mat.name][1]

    def _push(self, bm, mat, turn=None, smooth=True):
        if turn is not None:
            bmesh.ops.transform(bm, matrix=turn, verts=bm.verts)
        me = bpy.data.meshes.new("part")
        bm.to_mesh(me)
        bm.free()
        for p in me.polygons:
            p.use_smooth = smooth
        self._bm(mat).append(me)

    @staticmethod
    def turn(at, rz=0.0, ry=0.0, rx=0.0):
        return Matrix.Translation(at) @ Matrix.Rotation(math.radians(rz), 4, "Z") @ Matrix.Rotation(math.radians(ry), 4, "Y") @ Matrix.Rotation(math.radians(rx), 4, "X")

    def box(self, at, size, mat, bevel=0.004, seg=2, rz=0.0, ry=0.0, rx=0.0):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=size, verts=bm.verts)
        if bevel:
            bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, min(size) * 0.45), segments=seg, affect="EDGES", profile=0.5)
        self._push(bm, mat, self.turn(at, rz, ry, rx))

    def tube(self, a, b, r, mat, n=24, r2=None, bevel=0.0):
        a, b = Vector(a), Vector(b)
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=(b - a).length)
        if bevel:
            caps = [e for e in bm.edges if any(len(f.verts) > 4 for f in e.link_faces)]
            bmesh.ops.bevel(bm, geom=caps, offset=bevel, segments=2, affect="EDGES", profile=0.5)
        self._push(bm, mat, Matrix.Translation((a + b) / 2) @ (b - a).to_track_quat("Z", "Y").to_matrix().to_4x4())

    def cable(self, pts, r, mat, sag=0.0, n=20):
        """a tube through points"""
        c = bpy.data.curves.new("cable", "CURVE")
        c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u = "3D", r, 3, 8
        s = c.splines.new("NURBS")
        s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts):
            p.co = (*q, 1)
        s.use_endpoint_u, s.order_u = True, 3
        o = bpy.data.objects.new("cable", c)
        c.materials.append(mat)
        self.root.objects.link(o)

    @staticmethod
    def rounded(w, h, r, n=8, cx=0.0, cz=0.0):
        """points of a rounded rectangle in y, z"""
        out = []
        for sx, sz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            for k in range(n + 1):
                a = math.radians(a0 + 90 * k / n)
                out.append((cx + sx * (w / 2 - r) + r * math.cos(a), cz + sz * (h / 2 - r) + r * math.sin(a)))
        return out

    def ring(self, x0, x1, outer, inner, mat, lip=0.012):
        """a thick sleeve along x: `outer` and `inner` from `rounded` (same number of points); the rims are rounded by `lip`"""
        bm = bmesh.new()
        outer, inner = np.array(outer), np.array(inner)
        co, ci = outer.mean(0), inner.mean(0)

        def shrink(p, c, d):
            v = p - c
            return p - np.sign(v) * d
        k = 4
        rows = []
        for i in range(k + 1):
            a = math.pi / 2 * i / k
            rows.append((x0 + lip * (1 - math.sin(a)), shrink(outer, co, lip * (1 - math.cos(a)))))
        rows = rows[::-1]
        prof = [(x0 + lip * (1 - math.sin(math.pi / 2 * i / k)), lip * (1 - math.cos(math.pi / 2 * i / k))) for i in range(k + 1)]
        left = [(x, d) for x, d in prof]
        path = [("o", x, d) for x, d in left] + []
        path = [("i", x, -d) for x, d in left[::1]][::1]
        seq = [("o", x0 + lip * (1 - math.cos(math.pi / 2 * i / k)), lip * (1 - math.sin(math.pi / 2 * i / k))) for i in range(k + 1)]
        seq += [("o", x1 - (s[1] - x0), s[2]) for s in seq[::-1]]
        ins = [("i", x0 + (s[1] - x0) if n <= k else s[1], -s[2]) for n, s in enumerate(seq)][::-1]
        rings = []
        for kind, x, d in seq + ins:
            p = shrink(outer, co, d) if kind == "o" else shrink(inner, ci, d)
            rings.append([bm.verts.new((x, y, z)) for y, z in p])
        m = len(outer)
        for a, b in zip(rings, rings[1:] + rings[:1]):
            for j in range(m):
                bm.faces.new((a[j], b[j], b[(j + 1) % m], a[(j + 1) % m]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        self._push(bm, mat)

    def model(self, key, at, size=None, rz=0.0):
        """a Poly Haven model standing on `at`; `size` is its height"""
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(CACHE / "models" / key / f"{key}.gltf"))
        new = [o for o in bpy.data.objects if o not in before]
        bpy.context.view_layer.update()
        pts = np.array([o.matrix_world @ Vector(c) for o in new if o.type == "MESH" for c in o.bound_box])
        lo, hi = pts.min(0), pts.max(0)
        s = 1.0 if size is None else size / (hi[2] - lo[2])
        m = Matrix.Translation(at) @ Matrix.Rotation(math.radians(rz), 4, "Z") @ Matrix.Scale(s, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2]))
        for o in new:
            if o.parent is None:
                o.matrix_world = m @ o.matrix_world
            for c in list(o.users_collection):
                c.objects.unlink(o)
            self.root.objects.link(o)
        return new

    def close(self):
        """write the collected shapes into the scene"""
        for name, (mat, parts) in self._batch.items():
            bm = bmesh.new()
            for me in parts:
                bm.from_mesh(me)
                bpy.data.meshes.remove(me)
            me = bpy.data.meshes.new(name)
            bm.to_mesh(me)
            bm.free()
            me.materials.append(mat)
            me.set_sharp_from_angle(angle=math.radians(38))
            self.root.objects.link(bpy.data.objects.new(name, me))
        self._batch = {}

    # --- light
    def _group(self, name, fn):
        self.lights.setdefault(name, []).append(fn)

    def lamp(self, group, at, to, size, power, color=(1, 1, 1), spread=180, shape="RECTANGLE", spec=1.0):
        d = bpy.data.lights.new(group, "AREA")
        d.shape = shape
        d.size, d.size_y = size
        d.spread = math.radians(spread)
        d.specular_factor = spec
        d.cycles.use_multiple_importance_sampling = group in ("key", "window")      # the others are not seen in steel; a third faster
        o = bpy.data.objects.new("lamp " + group, d)
        o.location = at
        o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
        o.visible_camera = False
        self.root.objects.link(o)

        def fn(level, c):
            d.energy = power * level
            d.color = [a * b for a, b in zip(color, c)]
            o.hide_render = level <= 0
        self._group(group, fn)
        return o

    def ball(self, group, at, r, power, color):
        d = bpy.data.lights.new(group, "POINT")
        d.shadow_soft_size = r
        o = bpy.data.objects.new("lamp " + group, d)
        o.location = at
        o.visible_camera = False
        self.root.objects.link(o)

        def fn(level, c):
            d.energy = power * level
            d.color = [a * b for a, b in zip(color, c)]
            o.hide_render = level <= 0
        self._group(group, fn)

    def glow(self, name, group, color, power, off=(0.02, 0.02, 0.02)):
        """material of a lamp you can see; its light comes from `lamp`, so it costs no noise"""
        s = Shader(name)
        s.m.cycles.emission_sampling = "NONE"
        e = s.bsdf.inputs
        s.set(color=off, rough=0.25, coat=0.5)

        def fn(level, c):
            e["Emission Color"].default_value = (*[a * b for a, b in zip(color, c)], 1)
            e["Emission Strength"].default_value = power * level
        self._group(group, fn)
        return s.m

    def set_lights(self, levels=None):
        """levels for some groups; the others keep theirs. None = the levels of the theme. A list is a colour with its own strength"""
        for k, v in (self.base if levels is None else levels).items():
            if k not in self.lights:
                raise KeyError(f"no lamp group {k}: {sorted(self.lights)}")
            self.levels[k] = v
            lv, c = (float(v), (1, 1, 1)) if np.isscalar(v) else (max(1e-6, max(v)), None)
            if c is None:
                c = [x / lv for x in v]
            for fn in self.lights[k]:
                fn(lv, c)

    # --- things that move
    def belt(self, metres):
        for fn in self._belt:
            fn(metres)

    def add_curtain(self, x, y0, y1, z_top, length, mat, count=7, seg=26, seed=0):
        rng = np.random.default_rng(seed)
        w = (y1 - y0) / count
        for i in range(count):
            row = i % 2
            cy = y0 + w * (i + 0.5)
            me = bpy.data.meshes.new("strip")
            ys = np.linspace(cy - w * 0.56, cy + w * 0.56, 4)
            n = (seg + 1) * 4
            f = []
            for side in (0, 1):
                for a in range(seg):
                    for b in range(3):
                        q = [side * n + a * 4 + b, side * n + a * 4 + b + 1, side * n + (a + 1) * 4 + b + 1, side * n + (a + 1) * 4 + b]
                        f.append(q if side == 0 else q[::-1])
            for a in range(seg):                           # edges
                for b in (0, 3):
                    q = [a * 4 + b, (a + 1) * 4 + b, n + (a + 1) * 4 + b, n + a * 4 + b]
                    f.append(q if b == 0 else q[::-1])
            f.append([seg * 4 + b for b in range(4)] + [n + seg * 4 + b for b in range(3, -1, -1)])
            me.from_pydata(np.zeros((2 * n, 3)).tolist(), [], f)
            for p in me.polygons:
                p.use_smooth = True
            me.materials.append(mat)
            o = bpy.data.objects.new("strip", me)
            self.root.objects.link(o)
            me.set_sharp_from_angle(angle=math.radians(50))
            self._strips.append(dict(me=me, x=x + (0.007 if row else 0), ys=ys, top=z_top, len=length - rng.uniform(0, 0.018), seg=seg,
                                     lean=rng.uniform(-0.02, 0.02), twist=rng.uniform(-0.05, 0.05), curl=rng.uniform(-0.012, 0.014), phase=rng.uniform(-0.5, 0.5)))

    def curtains(self, things=(), swing=0.0):
        """hang every rubber strip over the things (x_min, x_max, y_min, y_max, z_top) that pass towards +x; `swing` adds radians of sway"""
        for s in self._strips:
            L, top, x0 = s["len"], s["top"], s["x"]
            best, sway, soft = None, 0.0, 1.0
            for a, b, c, d, zt in things:
                if d < s["ys"][0] + 0.004 or c > s["ys"][-1] - 0.004 or zt < top - L:
                    continue
                h = max(0.02, top - zt)
                reach = math.sqrt(max(0.0, L * L - h * h))
                if b > x0 and a < x0 + reach:
                    if best is None or b > best[1]:
                        best = (a, b, zt)
                elif a >= x0 + reach:                      # passed: it falls back and swings, slower every time
                    u = a - x0 - reach
                    sway += math.acos(min(1.0, h / L)) * math.cos(u * 12 + s["phase"] * min(1, u * 8)) * math.exp(-u * 5.0)
                    soft = min(soft, 1 - math.exp(-14 * u))
            t = np.linspace(0, 1, s["seg"] + 1)
            if best is None:
                ang = s["lean"] + sway + swing * (1 + s["phase"])
                bend = sway * 0.45 * soft
                th = ang + bend * (t - 0.35) + s["curl"] * np.sin(t * 5)
                dx, dz = np.sin(th), -np.cos(th)
                dl = L / s["seg"]
                X = x0 + np.concatenate([[0], np.cumsum(dx[1:] * dl)])
                Z = top + np.concatenate([[0], np.cumsum(dz[1:] * dl)])
            else:
                a, b, zt = best
                pad = 0.010
                pts = [(x0, top)]
                if a > x0 + 0.01:                          # hangs from the ceiling over the back corner
                    pts.append((a, zt + pad))
                else:                                      # comes down on the thing a little further on
                    pts.append((x0 + 0.5 * min(b - x0, 2.2 * max(0.02, top - zt)), zt + pad + 0.35 * max(0.0, top - zt)))
                    pts.append((min(b, x0 + max(0.05, 2.2 * (top - zt))), zt + pad))
                if b > pts[-1][0]:
                    pts.append((b, zt + pad))
                pts.append((b + pad + 0.012, zt - 0.02))
                pts.append((b + pad + 0.03, zt - 2.0))
                P = np.array(pts)
                q = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])
                fine = np.linspace(0, L + 0.12, 260)
                X, Z = np.interp(fine, q, P[:, 0]), np.interp(fine, q, P[:, 1])
                k = np.hanning(33)
                k /= k.sum()
                X = np.convolve(np.pad(X, 16, "edge"), k, "valid")
                Z = np.convolve(np.pad(Z, 16, "edge"), k, "valid")
                X, Z = np.interp(t * L, fine, X), np.interp(t * L, fine, Z)
                Z = np.where((X > a - 0.01) & (X < b), np.maximum(Z, zt + 0.004), Z)
            tx, tz = np.gradient(X), np.gradient(Z)
            nl = np.hypot(tx, tz) + 1e-9
            nx, nz = -tz / nl * 0.0022, tx / nl * 0.0022
            ys = s["ys"]
            tw = np.outer(s["twist"] * t ** 2 * (0.25 if best else 1), ys - ys.mean())
            A = np.empty((2, len(t), 4, 3), np.float32)
            for side, sg in ((0, 1), (1, -1)):
                A[side, :, :, 0] = (X + sg * nx)[:, None] + tw
                A[side, :, :, 1] = ys[None]
                A[side, :, :, 2] = (Z + sg * nz)[:, None]
            s["me"].vertices.foreach_set("co", A.ravel())
            s["me"].update()

    def screen(self, name, at, size, rz=0.0, rx=0.0, group="monitor", power=2.2, throw=9.0):
        """a picture that shines. The picture itself is sharp; what it throws into the room is one lamp in its mean colour"""
        s = Shader("screen " + name)
        s.m.cycles.emission_sampling = "NONE"
        img = s.node("ShaderNodeTexImage", extension="EXTEND", interpolation="Cubic")
        uv = s.node("ShaderNodeUVMap", uv_map="uv")
        s.link(uv.outputs["UV"], img.inputs["Vector"])
        s.set(color=(0.004, 0.004, 0.005), rough=0.12, spec=0.35)
        s.link(img.outputs["Color"], s.bsdf.inputs["Emission Color"])
        me = bpy.data.meshes.new("screen " + name)
        w, h = size
        me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)])
        me.uv_layers.new(name="uv").data.foreach_set("uv", [0, 0, 1, 0, 1, 1, 0, 1])
        me.materials.append(s.m)
        o = bpy.data.objects.new("screen " + name, me)
        o.matrix_world = self.turn(at, rz, 0, rx)
        self.root.objects.link(o)
        out = o.matrix_world.to_3x3() @ Vector((0, -1, 0))
        state = {"mean": (0.35, 0.4, 0.45), "level": 1.0, "c": (1, 1, 1)}
        lamps = []
        for up in (-0.25, 0.25):                            # two lamps, so a picture that is bright on top lights from the top
            d = bpy.data.lights.new("screen", "AREA")
            d.shape, d.size, d.size_y = "RECTANGLE", w * 0.96, h * 0.48
            lo = bpy.data.objects.new("lamp " + group, d)
            lo.matrix_world = o.matrix_world @ Matrix.Translation((0, -0.012, up * h)) @ Matrix.Rotation(math.radians(90), 4, "X")
            lo.visible_camera = False
            lo.visible_glossy = False
            self.root.objects.link(lo)
            lamps.append((lo, d))
        means = [state["mean"], state["mean"]]

        def apply():
            s.bsdf.inputs["Emission Strength"].default_value = power * state["level"]
            for (lo, d), m in zip(lamps, means):
                k = max(max(m), 1e-4)
                d.energy = throw * k * state["level"]
                d.color = [x / k * y for x, y in zip(m, state["c"])]
                lo.hide_render = state["level"] <= 0

        def lights(level, c):
            state["level"], state["c"] = level, c
            apply()

        def show(path):
            old = img.image
            img.image = bpy.data.images.load(str(path))
            img.image.colorspace_settings.name = "sRGB"
            if old is not None:
                bpy.data.images.remove(old)
            import cv2
            p = cv2.imread(str(path))[:, :, ::-1]
            p = (cv2.resize(p, (8, 16), interpolation=cv2.INTER_AREA) / 255.0) ** 2.2
            means[0], means[1] = p[8:].mean((0, 1)).tolist(), p[:8].mean((0, 1)).tolist()
            apply()
        self._group(group, lights)
        self.screens[name] = show
        self.at[name] = tuple(at)
        self.at[name + "_size"] = tuple(size)
        self.at[name + "_normal"] = tuple(out)
        return o

    def clean(self):
        """take back everything that moves: belt at zero, strips at rest"""
        self.belt(0)
        self.curtains([])


def sky(hdri, strength, turn=0.0, tint=(1, 1, 1)):
    """seen through windows and in reflections only; the light of a window comes from a lamp"""
    w = bpy.context.scene.world or bpy.data.worlds.new("sky")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    c, m, e, b, o = (nt.nodes.new(k) for k in ("ShaderNodeTexCoord", "ShaderNodeMapping", "ShaderNodeTexEnvironment", "ShaderNodeBackground", "ShaderNodeOutputWorld"))
    e.image = bpy.data.images.load(str(CACHE / "hdri" / f"{hdri}_2k.hdr"), check_existing=True)
    m.inputs["Rotation"].default_value = (0, 0, math.radians(turn))
    mul = nt.nodes.new("ShaderNodeMix")
    mul.data_type, mul.blend_type = "RGBA", "MULTIPLY"
    mul.inputs[0].default_value = 1
    mul.inputs[7].default_value = (*tint, 1)
    for a, z in ((c.outputs["Generated"], m.inputs[0]), (m.outputs[0], e.inputs[0]), (e.outputs[0], mul.inputs[6]), (mul.outputs[2], b.inputs[0]), (b.outputs[0], o.inputs[0])):
        nt.links.new(a, z)
    b.inputs[1].default_value = strength
    w.cycles_visibility.diffuse = False
    w.cycles.sampling_method = "NONE"
    return b


# ---------------------------------------------------------------- the airport hall
def hall(args):
    theme = args.get("theme", "night")
    dawn = theme == "dawn"
    P = Place(theme)
    P.sun = args.get("sky_turn", 200)
    rng = np.random.default_rng(5)
    white = paint("body white", (0.60, 0.61, 0.60), 0.36, 0.55, FLOOR)
    grey = paint("body grey", (0.115, 0.125, 0.14), 0.42, 0.6, FLOOR)
    dark = paint("dark metal", (0.030, 0.033, 0.038), 0.45, 0.6)
    ss = steel()
    ss2 = steel("steel dark", 0.46, 0.34)
    black = plain("black plastic", (0.012, 0.012, 0.013), 0.42)
    seam = plain("seam", (0.004, 0.004, 0.004), 0.8)
    belt = rubber("belt", 0.017, 0.42)
    lead = rubber("lead strip", 0.022, 0.6, 0.33)
    screw = plain("screw", (0.35, 0.35, 0.34), 0.3, 1.0)
    yellow = paint("yellow paint", (0.72, 0.42, 0.02), 0.45, 0.8)
    red = plain("red knob", (0.60, 0.012, 0.008), 0.25, 0, 0.6)

    # floor, walls, ceiling
    P.box((0, 0, FLOOR - 0.05), (24, 13, 0.1), scan("floor", "granite_tile", 2.4, (0.95, 0.97, 1.0), (0.12, 0.42), 0.12, 0.45, 0.75, 0.62), 0)
    con = scan("wall", "concrete_wall_004", 3.0, (0.75, 0.78, 0.82), (0.5, 0.9), 0.3, 0.35, 0, 0.8)
    P.box((-9.2, 0, 1.3), (0.3, 13, 4.2), con, 0.01)
    P.box((9.2, 0, 1.3), (0.3, 13, 4.2), con, 0.01)
    P.box((0, -6.3, 1.3), (24, 0.3, 4.2), con, 0.01)
    P.box((0, 0, 3.45), (24, 13, 0.1), plain("ceiling", (0.05, 0.053, 0.058), 0.8), 0)
    for y in (-4, -1.4, 1.2, 3.8):                            # beams and ducts give the ceiling a depth
        P.box((0, y, 3.22), (24, 0.10, 0.34), dark, 0.01)
    P.tube((-9, 0.1, 3.05), (9, 0.1, 3.05), 0.19, ss2, 28)
    for x in np.arange(-8, 9, 1.6):
        P.tube((x, 0.1, 3.05), (x + 0.03, 0.1, 3.05), 0.205, ss2, 28)
    # rows of ceiling lamps
    tube = P.glow("ceiling lamp", "house", (0.80, 0.92, 1.0) if not dawn else (1, 0.90, 0.76), 9.0)
    for y in (-2.7, -0.1 + 0.75, 2.5, 4.3):
        for x in np.arange(-8.2, 8.3, 2.05):
            P.box((x, y, 3.02), (1.5, 0.13, 0.05), dark, 0.01)
            P.box((x, y, 2.992), (1.42, 0.075, 0.012), tube, 0.004)

    # window wall with the apron behind it
    frame = paint("window frame", (0.05, 0.056, 0.064), 0.4, 0.4)
    yw = 5.4
    P.box((0, yw, FLOOR + 0.16), (24, 0.22, 0.32), frame, 0.01)
    P.box((0, yw, 2.55), (24, 0.16, 0.10), frame, 0.01)
    P.box((0, yw, 3.2), (24, 0.22, 0.4), frame, 0.01)
    P.box((0, yw, 0.55), (24, 0.10, 0.045), frame, 0.006)
    for x in np.arange(-8.8, 9, 1.76):
        P.box((x, yw, 1.2), (0.09, 0.2, 4.0), frame, 0.008)
    P.box((0, yw - 0.35, FLOOR + 0.22), (24, 0.22, 0.05), ss2, 0.01)     # radiator rail
    for x in np.arange(-8.6, 8.7, 0.16):
        P.box((x, yw - 0.34, FLOOR + 0.10), (0.10, 0.05, 0.16), ss2, 0.01)
    apron(P, dawn)

    # pillars, wrapped in steel to the height of a hand
    for x, y in ((-4.6, 3.2), (4.9, 3.2), (-7.3, -3.0), (6.6, -2.2)):
        P.tube((x, y, FLOOR), (x, y, 3.4), 0.27, con, 48)
        P.tube((x, y, FLOOR), (x, y, 0.35), 0.285, ss2, 48)
        P.tube((x, y, 0.35), (x, y, 0.37), 0.292, ss, 48)
    scanner(P, white, grey, dark, ss, ss2, black, seam, belt, lead, screw, yellow, red)
    tables(P, ss, ss2, grey, dark, belt, black, screw)
    second_lane(P, white, grey, dark, ss, ss2, black)
    reject(P, ss, ss2, dark, yellow, screw, black)
    desk(P, white, dark, black, ss, screw, red, yellow)
    furniture(P, rng, ss, ss2, dark, black, yellow, dawn)

    # light. Key from the upper left in front, windows as a rim from behind
    cool = (0.80, 0.90, 1.0)
    P.lamp("key", (-2.6, -3.4, 2.9), (0.2, 0, 0.1), (1.5, 0.7), 150, (1, 0.93, 0.84) if not dawn else (1, 0.88, 0.72), 120)
    for x in (-4.6, 0.6, 5.6):
        P.lamp("house", (x, 0.9, 2.95), (x, 0.9, -1), (4.4, 2.6), 70, cool if not dawn else (1, 0.90, 0.78), 160)
    P.lamp("house", (0, -3.4, 2.95), (0, -3.4, -1), (9, 1.6), 55, cool if not dawn else (1, 0.9, 0.78), 160)
    P.lamp("house", (3.9, -1.2, 2.9), (3.5, 0, -0.4), (1.6, 0.5), 60, (1, 0.94, 0.86), 120)      # over the bin
    if dawn:
        P.lamp("window", (2.5, yw - 0.3, 1.5), (0, 0, -0.5), (9, 2.2), 420, (1, 0.60, 0.32), 150)
        P.lamp("window", (-5.5, yw - 0.3, 1.5), (-3, 0, -0.5), (6, 2.2), 120, (0.72, 0.80, 1.0), 150)
    else:
        P.lamp("window", (0, yw - 0.3, 1.4), (0, 0, -0.3), (15, 2.2), 170, (0.30, 0.50, 1.0), 150)
    P.lamp("tunnel", (0, 0, 0.90), (0, 0, 0), (1.1, 0.34), 13, (0.62, 0.86, 1.0))
    P._group("tunnel", P.lights["tunnel"].pop())              # one lamp, one entry
    P.ball("alarm", (0.62, -0.30, 1.42), 0.05, 34, (1, 0.035, 0.012))
    P.lamp("alarm", (1.9, -2.2, 2.8), (1.2, 0, 0), (0.9, 0.9), 120, (1, 0.03, 0.012), 130)
    P.lamp("alarm", (3.4, 2.4, 2.4), (2.2, 0, 0), (1.2, 0.8), 90, (1, 0.03, 0.012), 130)
    P.ball("clear", (-0.62, -0.30, 1.42), 0.05, 22, (0.05, 1, 0.25))
    P.lamp("clear", (1.6, -2.4, 2.6), (1.0, 0, 0), (1.0, 0.8), 70, (0.08, 1, 0.32), 130)
    P.base = {"key": 1.0, "house": 0.8, "window": 1.0, "tunnel": 1.0, "alarm": 0.0, "clear": 0.0, "monitor": 1.0} if not dawn else \
             {"key": 0.8, "house": 0.30, "window": 1.0, "tunnel": 0.8, "alarm": 0.0, "clear": 0.0, "monitor": 0.9}
    P.close()
    P.set_lights(None)
    P.clean()
    P.at |= {"tunnel_in": (-0.90, 0, 0), "tunnel_out": (0.90, 0, 0), "tunnel_size": (0.72, 0.94), "belt_end": (2.40, 0, 0), "beacon": (0.62, -0.30, 1.38),
             "bin": (3.55, 0, FLOOR + 0.04), "bin_size": (1.10, 1.24, 0.62), "chute": ((2.46, 0, -0.03), (3.02, 0, -0.26)), "window": (0, yw, 1.0), "floor": FLOOR}
    P.cams = {"mouth": ((-2.30, -0.66, 0.16), (-0.80, 0.04, 0.42), 48), "wide": ((-2.9, -3.3, 1.05), (0.1, 0.1, 0.33), 50),
              "desk": ((-2.62, -3.55, 0.92), (-1.75, -1.6, 0.66), 46), "bin": ((4.6, -1.55, 0.75), (3.2, 0.1, -0.22), 56),
              "front": ((1.66, -1.75, 0.52), (1.66, 0, 0.40), 52), "exit": ((2.35, -0.75, 0.28), (0.6, 0.02, 0.42), 46)}
    return P


def apron(P, dawn):
    """what is behind the glass: wet tarmac, lamps, one aircraft without any marking"""
    sky("qwantani_sunrise_puresky" if dawn else "qwantani_dusk_1_puresky", 0.42 if dawn else 0.30, float(P.sun) if dawn else 150, (1, 0.72, 0.50) if dawn else (0.45, 0.62, 1.0))
    s = Shader("tarmac")
    s.set(color=(0.016, 0.017, 0.02), rough=s.ramp(s.noise(0.12, 4), 0.4, 0.6, 0.12, 0.5))
    P.box((0, 90, -4.4), (260, 165, 0.1), s.m, 0)
    skin = Shader("aircraft")
    skin.set(color=(0.62, 0.64, 0.67), rough=0.3)
    e = skin.bsdf.inputs
    e["Emission Color"].default_value = (0.75, 0.62, 0.55, 1) if dawn else (0.32, 0.42, 0.62, 1)
    e["Emission Strength"].default_value = 0.16 if dawn else 0.05
    skin.m.cycles.emission_sampling = "NONE"
    y, z = 30, 0.6
    P.tube((-13, y, z), (12, y, z), 1.9, skin.m, 48)
    P.tube((12, y, z), (16.2, y, z - 0.35), 1.9, skin.m, 48, 0.5)
    P.tube((-13, y, z), (-21, y, z + 0.9), 1.9, skin.m, 48, 0.35)
    bm = bmesh.new()
    v = [bm.verts.new(p) for p in ((-21.4, y - 0.12, z + 1.0), (-16.6, y - 0.12, z + 1.4), (-20.6, y - 0.05, z + 7.0), (-22.8, y - 0.05, z + 7.0))]
    bm.faces.new(v)
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.25)
    P._push(bm, skin.m, smooth=False)
    P.box((0, y - 7, z - 1.2), (5.5, 13, 0.28), skin.m, 0.1, rz=-24)
    P.tube((-1.2, y - 5, z - 2.3), (2.6, y - 5, z - 2.3), 1.0, skin.m, 32)
    warm = P.glow("cabin window", "window", (1, 0.78, 0.45), 1.6 if not dawn else 0.7)
    for x in np.arange(-12, 11.5, 0.75):
        P.box((x, y - 1.83, z + 0.45), (0.26, 0.12, 0.40), warm, 0.05)
    rng = np.random.default_rng(9)
    colours = {"amber": (1, 0.55, 0.14), "white": (1, 0.93, 0.8), "blue": (0.10, 0.28, 1), "green": (0.1, 1, 0.45), "red": (1, 0.05, 0.03)}
    k = 0.45 if dawn else 1.0
    mats = {n: P.glow("far " + n, "window", c, 40 * k) for n, c in colours.items()}

    def dot(at, r, n):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
        P._push(bm, mats[n], Matrix.Translation(at))
    for x in np.arange(-52, 53, 6.5):                         # terminal lamps on masts, taxiway edge, runway
        dot((x + rng.uniform(-1, 1), 72, rng.uniform(4.0, 5.5)), 0.30, rng.choice(["amber", "white", "amber"]))
    for x in np.arange(-34, 35, 3.4):
        dot((x, 40 + 0.2 * x, -4.0), 0.10, "blue")
    for i in range(16):
        dot((-20 + i * 2.2, 55 + i * 1.5, -4.0), 0.12, "green" if i % 3 == 0 else "white")
    dot((-21.6, y, z + 7.1), 0.12, "red")
    dot((1.5, y - 13, z - 1.0), 0.10, "green")
    for x in (-9.5, 9.0, 24):                                  # apron vehicles
        P.box((x, 19, -3.3), (3.4, 1.7, 1.5), P.glow(f"van {x}", "window", (0.35, 0.34, 0.30), 0.18), 0.15)
        dot((x + 1.75, 18.4, -3.7), 0.09, "white")
        dot((x, 19, -2.45), 0.08, "amber")


def scanner(P, white, grey, dark, ss, ss2, black, seam, belt, lead, screw, yellow, red):
    r = P.rounded
    hole = r(0.72, 1.06, 0.045, 8, 0, 0.41)                    # y ±0.36, z -0.12 .. 0.94
    for x0, x1, m, w, h, rad in ((-0.92, -0.615, grey, 1.10, 1.80, 0.13), (-0.605, 0.605, white, 1.16, 1.86, 0.15), (0.615, 0.92, grey, 1.10, 1.80, 0.13)):
        P.ring(x0, x1, r(w, h, rad, 8, 0, 0.30), hole, m, 0.014)
    P.ring(-0.62, 0.62, r(1.08, 1.78, 0.12, 8, 0, 0.30), r(0.725, 1.065, 0.045, 8, 0, 0.41), seam, 0.002)
    for sx in (-1, 1):                                          # steel collar round the mouth
        P.ring(*sorted((sx * 0.905, sx * 0.945)), r(0.84, 1.18, 0.09, 8, 0, 0.41), hole, ss, 0.008)
        for y, z in ((-0.40, 0.93), (0.40, 0.93), (-0.40, 0.45), (0.40, 0.45), (-0.40, -0.05), (0.40, -0.05)):
            P.tube((sx * 0.93, y, z), (sx * 0.952, y, z), 0.011, screw, 6, bevel=0.002)
    # lining of the tunnel, with the scan slot in the middle
    P.box((0, 0.353, 0.41), (1.80, 0.012, 1.0), ss2, 0)
    P.box((0, -0.353, 0.41), (1.80, 0.012, 1.0), ss2, 0)
    P.box((0, 0, 0.934), (1.80, 0.70, 0.010), ss2, 0)
    slot = P.glow("slot", "tunnel", (0.55, 0.90, 1.0), 14)
    for y in (0.344, -0.344):
        P.box((0, y, 0.43), (0.035, 0.006, 0.92), black, 0.002)
        P.box((0, y * 0.990, 0.43), (0.010, 0.005, 0.90), slot, 0.001)
    P.box((0, 0, 0.926), (0.010, 0.66, 0.005), slot, 0.001)
    # front: door with seams, screws, vents, handle, a blank rating plate
    f = -0.5805
    for x in (-0.50, 0.50):
        P.box((x, f, 0.33), (0.004, 0.006, 1.30), seam, 0)
    for z in (-0.32, 0.98):
        P.box((0, f, z), (1.004, 0.006, 0.004), seam, 0)
    P.box((0, f, 0.02), (1.0, 0.006, 0.004), seam, 0)
    for x in (-0.47, 0.47):
        for z in (-0.28, -0.02, 0.06, 0.52, 0.94):
            P.tube((x, f + 0.004, z), (x, f - 0.005, z), 0.010, screw, 6, bevel=0.002)
    for i in range(11):
        P.box((0.20, f, -0.26 + i * 0.022), (0.36, 0.010, 0.009), seam, 0.002)
    P.box((-0.37, f - 0.012, 0.55), (0.03, 0.03, 0.20), ss, 0.010)
    P.box((-0.22, f - 0.001, -0.15), (0.16, 0.004, 0.09), ss, 0.003)
    for i, w in enumerate((0.11, 0.08, 0.12, 0.06)):
        P.box((-0.28 + w / 2, f - 0.004, -0.122 - i * 0.017), (w, 0.002, 0.005), seam, 0)
    P.box((0, f - 0.002, 0.955 - 0.05), (0.90, 0.006, 0.035), grey, 0.004)
    # hazard band low on the body and a row of status lamps
    for i in range(16):
        x = -0.45 + i * 0.06
        P.box((x, f - 0.001, -0.385), (0.060, 0.004, 0.055), yellow if i % 2 else black, 0.001)
    glass = P.glow("status lamp", "clear", (0.06, 1, 0.3), 9, (0.02, 0.06, 0.03))
    rglass = P.glow("status red", "alarm", (1, 0.04, 0.02), 9, (0.08, 0.01, 0.01))
    for x, m in ((0.28, rglass), (0.35, glass), (0.42, P.glow("status white", "tunnel", (1, 0.9, 0.7), 3))):
        P.tube((x, f + 0.004, 0.76), (x, f - 0.006, 0.76), 0.024, ss, 24, bevel=0.003)
        P.tube((x, f, 0.76), (x, f - 0.016, 0.76), 0.017, m, 24, 0.013, 0.003)
    # emergency stop
    P.box((0.35, f - 0.018, 0.56), (0.13, 0.045, 0.13), yellow, 0.012)
    P.tube((0.35, f - 0.04, 0.56), (0.35, f - 0.075, 0.56), 0.020, ss, 24)
    P.tube((0.35, f - 0.066, 0.56), (0.35, f - 0.098, 0.56), 0.038, red, 32, 0.034, 0.008)
    # two beacons on the roof
    for x, g, c, pw in ((0.62, "alarm", (1, 0.03, 0.012), 16), (-0.62, "clear", (0.03, 1, 0.22), 12)):
        P.tube((x, -0.30, 1.19), (x, -0.30, 1.25), 0.062, black, 32, bevel=0.006)
        P.tube((x, -0.30, 1.25), (x, -0.30, 1.40), 0.052, P.glow("beacon " + g, g, c, pw, [v * 0.10 + 0.01 for v in c]), 32, 0.047, 0.016)
        for z in (1.285, 1.32, 1.355):
            P.tube((x, -0.30, z), (x, -0.30, z + 0.007), 0.0535, black, 32)
        P.tube((x, -0.30, 1.398), (x, -0.30, 1.412), 0.050, black, 32, 0.044, 0.004)
    P.tube((0.05, 0.25, 1.2), (0.05, 0.25, 1.32), 0.10, dark, 32, bevel=0.01)           # generator dome
    P.box((0.05, 0.12, 1.26), (0.75, 0.42, 0.09), grey, 0.02)
    # feet and cables
    for x in (-0.78, 0.78):
        for y in (-0.42, 0.42):
            P.tube((x, y, FLOOR), (x, y, FLOOR + 0.018), 0.055, ss2, 32, bevel=0.005)
            P.tube((x, y, FLOOR), (x, y, -0.55), 0.018, ss, 20)
    for k in range(3):
        P.cable([(0.72 + 0.03 * k, 0.55, 0.2), (0.74 + 0.03 * k, 0.66, -0.3), (0.95, 0.72 + 0.03 * k, FLOOR + 0.02), (1.9, 0.86 + 0.05 * k, FLOOR + 0.012), (3.2, 1.6 + 0.1 * k, FLOOR + 0.012), (4.7, 2.95, FLOOR + 0.02)], 0.011, black)
    P.cable([(-0.62, -0.24, 1.22), (-0.45, 0.0, 1.205), (0.0, 0.05, 1.27)], 0.008, black)
    P.cable([(0.62, -0.24, 1.22), (0.5, 0.0, 1.205), (0.3, 0.05, 1.27)], 0.008, black)
    for i, x in enumerate((-0.875, -0.835, 0.835, 0.875)):
        P.box((x, 0, 0.930), (0.012, 0.70, 0.02), ss, 0.002)
        P.add_curtain(x, -0.35, 0.35, 0.922, 0.905, lead.m, 7, seed=i)


def tables(P, ss, ss2, grey, dark, belt, black, screw):
    """the belt with its frame; before it a roller table"""
    x0, x1 = -2.45, 2.40
    P.box(((x0 + x1) / 2, 0, -0.006), (x1 - x0, 0.62, 0.012), belt.m, 0)
    for x, s in ((x0, -1), (x1, 1)):
        P.tube((x, -0.31, -0.045), (x, 0.31, -0.045), 0.0448, belt.m, 40)
    P.box(((x0 + x1) / 2, 0, -0.086), (x1 - x0, 0.62, 0.006), belt.m, 0)
    mp = [n for n in belt.nt.nodes if n.type == "MAPPING"]
    base = [tuple(n.inputs["Location"].default_value) for n in mp]
    lace = plain("belt seam", (0.09, 0.09, 0.085), 0.5, 0.6)
    joints = []
    for i in range(3):                                          # the laced joints of the belt travel with it
        me = bpy.data.meshes.new("joint")
        bm = bmesh.new()
        for j in range(24):
            r = bmesh.ops.create_cube(bm, size=1)["verts"]
            bmesh.ops.scale(bm, vec=(0.030, 0.012, 0.0022), verts=r)
            bmesh.ops.translate(bm, vec=(0, -0.295 + j * 0.0257, 0.0008), verts=r)
        bm.to_mesh(me)
        bm.free()
        me.materials.append(lace)
        o = bpy.data.objects.new("joint", me)
        P.root.objects.link(o)
        joints.append(o)

    def roll(m):
        for n, b in zip(mp, base):
            n.inputs["Location"].default_value = (b[0] - m * n.inputs["Scale"].default_value[0], b[1], b[2])
        for i, o in enumerate(joints):
            o.location.x = x0 + 0.03 + (0.55 + i * 1.6 + m) % (x1 - x0 - 0.06)
    P._belt.append(roll)
    for y in (-1, 1):                                           # side rails, broken by the machine
        for a, b in ((x0 - 0.05, -0.955), (0.955, x1 - 0.02)):
            P.box(((a + b) / 2, y * 0.343, -0.055), (b - a, 0.022, 0.17), ss, 0.004)
            P.box(((a + b) / 2, y * 0.352, 0.034), (b - a, 0.052, 0.012), ss, 0.005)
            for x in np.arange(a + 0.12, b, 0.30):
                P.tube((x, y * 0.352, -0.05), (x, y * 0.360, -0.05), 0.010, screw, 6, bevel=0.002)
        for x in (x0 + 0.12, -1.15, 1.15, x1 - 0.15):
            P.box((x, y * 0.33, -0.44), (0.05, 0.05, 0.62), ss2, 0.006)
            P.tube((x, y * 0.33, FLOOR), (x, y * 0.33, FLOOR + 0.02), 0.045, black, 24, bevel=0.005)
        for a, b in ((x0 + 0.12, -1.15), (1.15, x1 - 0.15)):
            P.box(((a + b) / 2, y * 0.33, -0.55), (b - a, 0.035, 0.035), ss2, 0.005)
    P.box((-1.75, 0, -0.26), (0.5, 0.34, 0.24), grey, 0.02)      # drive
    P.tube((-1.75, -0.17, -0.26), (-1.75, -0.30, -0.26), 0.09, dark, 32, bevel=0.01)
    P.box((1.72, 0, -0.26), (0.36, 0.30, 0.20), grey, 0.02)
    a, b = -4.9, -2.55                                           # roller table before the belt
    for x in np.arange(a + 0.04, b, 0.076):
        P.tube((x, -0.31, -0.030), (x, 0.31, -0.030), 0.027, ss, 24, bevel=0.003)
        P.tube((x, -0.332, -0.030), (x, 0.332, -0.030), 0.008, ss2, 10)
    for y in (-1, 1):
        P.box(((a + b) / 2, y * 0.343, -0.045), (b - a, 0.022, 0.13), ss, 0.004)
        P.box(((a + b) / 2, y * 0.352, 0.034), (b - a, 0.052, 0.012), ss, 0.005)
        for x in (a + 0.15, b - 0.2):
            P.box((x, y * 0.33, -0.43), (0.05, 0.05, 0.64), ss2, 0.006)


def second_lane(P, white, grey, dark, ss, ss2, black):
    """a sleeping neighbour lane in the background, so the hall goes on"""
    y = 2.6
    r = P.rounded
    P.ring(0.9, 2.5, r(1.1, 1.8, 0.14, 8, y, 0.30), r(0.72, 1.0, 0.05, 8, y, 0.44), white, 0.014)
    P.ring(0.84, 0.90, r(1.02, 1.72, 0.13, 8, y, 0.30), r(0.72, 1.0, 0.05, 8, y, 0.44), grey, 0.012)
    P.box((0.93, y, 0.44), (0.02, 0.72, 0.98), black, 0)
    P.box((-0.6, y, -0.04), (2.9, 0.62, 0.07), black, 0.02)
    P.box((4.0, y, -0.04), (3.0, 0.62, 0.07), black, 0.02)
    for s in (-1, 1):
        P.box((-0.6, y + s * 0.34, -0.03), (2.9, 0.03, 0.15), ss, 0.005)
        P.box((4.0, y + s * 0.34, -0.03), (3.0, 0.03, 0.15), ss, 0.005)
        for x in (-1.9, 0.6, 2.8, 5.2):
            P.box((x, y + s * 0.32, -0.43), (0.05, 0.05, 0.64), ss2, 0.006)
    P.tube((1.7, y - 0.3, 1.2), (1.7, y - 0.3, 1.36), 0.045, dark, 24, bevel=0.01)


def tray(P, at, mat, rz=0.0):
    """a security tray: thin walls, rounded, with a rim"""
    bm = bmesh.new()
    rows = [(0.50, 0.36, 0.0, 0.05), (0.52, 0.38, 0.02, 0.055), (0.56, 0.42, 0.10, 0.06), (0.60, 0.46, 0.104, 0.07), (0.60, 0.46, 0.096, 0.07)]
    inner = [(0.555, 0.415, 0.096, 0.058), (0.512, 0.372, 0.022, 0.053), (0.49, 0.35, 0.006, 0.05)]
    rings = [[bm.verts.new((x, y, z)) for x, y in P.rounded(w, d, r, 5)] for w, d, z, r in rows[:4] + inner]
    for a, b in zip(rings, rings[1:]):
        for j in range(len(a)):
            bm.faces.new((a[j], a[(j + 1) % len(a)], b[(j + 1) % len(a)], b[j]))
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    P._push(bm, mat, P.turn(at, rz))


def reject(P, ss, ss2, dark, yellow, screw, black):
    """the way out for what must not fly: a short chute into a big steel bin"""
    ang = math.degrees(math.atan2(0.23, 0.56))
    P.box((2.74, 0, -0.150), (0.64, 0.66, 0.010), ss, 0.002, ry=ang)
    for y in (-1, 1):
        P.box((2.74, y * 0.335, -0.095), (0.62, 0.010, 0.13), ss, 0.003, ry=ang)
        P.box((2.62, y * 0.30, -0.47), (0.045, 0.045, 0.56), ss2, 0.005)
    cx, w, d, z0, z1 = 3.55, 1.10, 1.24, FLOOR + 0.10, FLOOR + 0.70
    t = 0.012
    P.box((cx, 0, z0), (w, d, t), ss2, 0.003)
    for sy in (-1, 1):
        P.box((cx, sy * d / 2, (z0 + z1) / 2), (w, t, z1 - z0), ss, 0.003)
        P.tube((cx - w / 2, sy * d / 2, z1), (cx + w / 2, sy * d / 2, z1), 0.018, ss, 20)
        for x in np.linspace(cx - w / 2 + 0.14, cx + w / 2 - 0.14, 4):          # pressed ribs
            P.box((x, sy * (d / 2 + 0.008), (z0 + z1) / 2), (0.035, 0.016, z1 - z0 - 0.10), ss, 0.007)
    for sx in (-1, 1):
        P.box((cx + sx * w / 2, 0, (z0 + z1) / 2), (t, d, z1 - z0), ss, 0.003)
        P.tube((cx + sx * w / 2, -d / 2, z1), (cx + sx * w / 2, d / 2, z1), 0.018, ss, 20)
        for sy in (-1, 1):
            P.box((cx + sx * w / 2, sy * d / 2, (z0 + z1) / 2), (0.045, 0.045, z1 - z0 + 0.02), ss2, 0.008)
            x, y = cx + sx * 0.44, sy * 0.50
            P.tube((x, y - 0.018, FLOOR + 0.045), (x, y + 0.018, FLOOR + 0.045), 0.045, black, 28, bevel=0.006)
            P.box((x, y, FLOOR + 0.082), (0.06, 0.06, 0.02), ss2, 0.004)
    for i in range(18):                                                          # hazard tape on the front edge
        P.box((cx - w / 2 + 0.06 + i * 0.0576, -d / 2 - 0.009, z1 - 0.055), (0.0576, 0.003, 0.05), yellow if i % 2 else black, 0)
    P.at["bin_front"] = (cx, -d / 2 - 0.02, (z0 + z1) / 2 - 0.03)


def desk(P, white, dark, black, ss, screw, red, yellow):
    """where the operator sits. The monitor is upright, 9 to 16, like the film"""
    top = scan("desk top", "brushed_concrete", 1.2, (0.55, 0.58, 0.62), (0.35, 0.6), 0.05, 0.3, 0, 0.35)
    cx, cy = -1.95, -2.05
    P.box((cx, cy, -0.02), (1.70, 0.80, 0.036), top, 0.012)
    P.box((cx, cy - 0.396, -0.02), (1.70, 0.010, 0.032), black, 0.004)
    for sx in (-1, 1):
        P.box((cx + sx * 0.78, cy, -0.39), (0.05, 0.66, 0.70), dark, 0.008)
    P.box((cx, cy + 0.34, -0.30), (1.52, 0.02, 0.46), dark, 0.004)
    # monitor
    w, h = 0.58, 0.58 * 16 / 9
    mx, my, mz, rz = -1.92, -1.90, 0.70, 8.0
    T = P.turn((mx, my, mz), rz)
    at = lambda x, y, z: tuple(T @ Vector((x, y, z)))  # noqa: E731
    P.screen("monitor", at(0, -0.004, 0), (w, h), rz)
    P.box(at(0, 0.030, 0), (w + 0.05, 0.050, h + 0.06), black, 0.012, 3, rz=rz)
    for sx in (-1, 1):
        P.box(at(sx * (w / 2 + 0.014), -0.002, 0), (0.024, 0.022, h + 0.056), black, 0.005, rz=rz)
    P.box(at(0, -0.002, h / 2 + 0.014), (w + 0.05, 0.022, 0.026), black, 0.005, rz=rz)
    P.box(at(0, -0.003, -h / 2 - 0.030), (w + 0.05, 0.026, 0.056), black, 0.006, rz=rz)
    led = P.glow("monitor led", "monitor", (0.2, 1, 0.5), 5)
    P.tube(at(0.25, -0.015, -h / 2 - 0.03), at(0.25, -0.018, -h / 2 - 0.03), 0.004, led, 16)
    for i in range(4):
        P.tube(at(0.10 + i * 0.028, -0.014, -h / 2 - 0.03), at(0.10 + i * 0.028, -0.020, -h / 2 - 0.03), 0.007, dark, 16, bevel=0.002)
    P.box(at(0, 0.075, 0), (0.16, 0.05, 0.16), dark, 0.01, rz=rz)
    P.tube(at(0, 0.13, -0.68), at(0, 0.13, 0.12), 0.028, ss, 28)
    P.box(at(0, 0.10, 0), (0.07, 0.08, 0.09), dark, 0.01, rz=rz)
    P.tube(at(0, 0.13, -0.70), at(0, 0.13, -0.68), 0.12, dark, 40, bevel=0.005)
    P.cable([at(0.1, 0.07, -0.3), at(0.12, 0.10, -0.55), at(0.2, 0.18, -0.68), at(0.5, 0.2, -0.69)], 0.006, black)
    # control panel: big keys, a few of them lit
    K = P.turn((-1.90, -2.27, 0.016), 4)
    kp = lambda x, y, z: tuple(K @ Vector((x, y, z)))  # noqa: E731
    P.box(kp(0, 0, 0), (0.52, 0.21, 0.030), dark, 0.010, 3, rz=4, rx=5)
    cap = [plain("key grey", (0.20, 0.21, 0.22), 0.45), plain("key pale", (0.48, 0.48, 0.46), 0.45)]
    lit = {"r": P.glow("key red", "alarm", (1, 0.05, 0.02), 4, (0.30, 0.02, 0.015)), "g": P.glow("key green", "clear", (0.05, 1, 0.3), 3, (0.02, 0.20, 0.06)),
           "b": P.glow("key blue", "monitor", (0.15, 0.45, 1), 1.3, (0.02, 0.05, 0.20)), "o": P.glow("key orange", "monitor", (1, 0.42, 0.06), 1.0, (0.30, 0.10, 0.01))}
    plan = ["01b0o1", "101001", "r00110"]
    for j, row in enumerate(plan):
        for i, c in enumerate(row):
            m = lit[c] if c in lit else cap[int(c)]
            P.box(kp(-0.20 + i * 0.052, 0.058 - j * 0.052, 0.021 + (0.058 - j * 0.052) * 0.087), (0.042, 0.042, 0.018), m, 0.006, 3, rz=4, rx=5)
    for i, c in enumerate("rg"):
        P.box(kp(0.155 + (i - 0.5) * 0.075, 0.02, 0.022), (0.064, 0.095, 0.020), lit[c], 0.007, 3, rz=4, rx=5)
    P.cable([kp(0, 0.10, 0), kp(0.05, 0.22, -0.01), kp(0.2, 0.36, -0.01)], 0.004, black)
    # small lamp with a warm pool, a mug, a pad, a radio without a name
    lx, ly = -2.62, -1.86
    P.tube((lx, ly, 0), (lx, ly, 0.018), 0.075, dark, 36, bevel=0.005)
    P.tube((lx, ly, 0.01), (lx + 0.02, ly, 0.36), 0.008, ss, 16)
    P.tube((lx + 0.02, ly, 0.36), (lx + 0.20, ly - 0.10, 0.46), 0.008, ss, 16)
    P.tube((lx + 0.20, ly - 0.10, 0.475), (lx + 0.225, ly - 0.125, 0.40), 0.030, dark, 36, 0.075)
    bulb = P.glow("bulb", "house", (1, 0.68, 0.34), 30)
    P.tube((lx + 0.217, ly - 0.117, 0.425), (lx + 0.224, ly - 0.124, 0.403), 0.024, bulb, 20)
    P.lamp("house", (lx + 0.225, ly - 0.125, 0.395), (lx + 0.30, ly - 0.24, 0), (0.09, 0.09), 1.3, (1, 0.66, 0.34), 130, "DISK")
    P.tube((-1.33, -2.18, 0), (-1.33, -2.18, 0.095), 0.040, white, 40, 0.043, 0.004)
    P.tube((-1.33, -2.18, 0.080), (-1.33, -2.18, 0.0965), 0.037, plain("tea", (0.09, 0.03, 0.008), 0.05), 40)
    P.cable([(-1.29, -2.18, 0.075), (-1.258, -2.18, 0.075), (-1.258, -2.18, 0.03), (-1.29, -2.18, 0.025)], 0.006, white)
    P.box((-2.42, -2.26, 0.006), (0.21, 0.29, 0.012), plain("pad", (0.62, 0.60, 0.53), 0.7), 0.003, rz=-9)
    P.tube((-2.46, -2.20, 0.017), (-2.37, -2.33, 0.017), 0.0045, red, 12)
    P.box((-1.30, -1.90, 0.085), (0.062, 0.036, 0.15), black, 0.010, rz=20)
    P.tube((-1.318, -1.896, 0.15), (-1.318, -1.896, 0.25), 0.007, black, 14)


def furniture(P, rng, ss, ss2, dark, black, yellow, dawn):
    blue = paint("tray blue", (0.035, 0.085, 0.16), 0.5, 0.5)
    gtray = paint("tray grey", (0.17, 0.18, 0.19), 0.5, 0.6)
    for i in range(11):                                            # trays on a trolley, two loose on the rollers
        tray(P, (-3.9, 1.25, FLOOR + 0.22 + i * 0.043), blue if i in (3, 4, 8) else gtray, rng.uniform(-2.5, 2.5))
    for i in range(7):
        tray(P, (-3.2, 1.27, FLOOR + 0.22 + i * 0.043), gtray if i != 5 else blue, rng.uniform(-2.5, 2.5))
    P.box((-3.55, 1.25, FLOOR + 0.19), (1.45, 0.56, 0.03), ss2, 0.006)
    for x in (-4.2, -2.9):
        for y in (1.02, 1.48):
            P.tube((x, y - 0.015, FLOOR + 0.05), (x, y + 0.015, FLOOR + 0.05), 0.05, black, 24, bevel=0.005)
            P.box((x, y, FLOOR + 0.14), (0.03, 0.03, 0.08), ss2, 0.004)
    tray(P, (-3.55, 0.02, 0.002), gtray, 3)
    tray(P, (-4.35, -0.02, 0.002), blue, -4)
    # stanchions with a belt between them, behind the machine and at the entry
    band = plain("band", (0.05, 0.075, 0.16), 0.8)
    for pts in ([(-2.3, 1.35), (-0.9, 1.45), (0.5, 1.4), (1.9, 1.45)], [(-5.6, -1.5), (-4.4, -1.6), (-3.3, -1.45)], [(3.0, 1.55), (4.4, 1.5), (5.8, 1.7)]):
        for x, y in pts:
            P.tube((x, y, FLOOR), (x, y, FLOOR + 0.02), 0.16, dark, 48, 0.15, 0.006)
            P.tube((x, y, FLOOR + 0.02), (x, y, 0.20), 0.030, ss, 32)
            P.tube((x, y, 0.12), (x, y, 0.215), 0.038, black, 32, bevel=0.006)
        for a, b in zip(pts, pts[1:]):
            dx, dy = b[0] - a[0], b[1] - a[1]
            P.box(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.165), (math.hypot(dx, dy) - 0.07, 0.002, 0.048), band, 0, rz=math.degrees(math.atan2(dy, dx)))
    # floor marks: worn tape, dotted rubber mats
    tape = scan("tape", "painted_concrete", 0.9, (1.0, 0.68, 0.08), (0.4, 0.7), 0.1, 0.6)
    P.box((0.2, -1.02, FLOOR + 0.0008), (6.6, 0.055, 0.0016), tape, 0)
    P.box((5.0, -1.05, FLOOR + 0.0008), (1.6, 0.055, 0.0016), tape, 0)
    P.box((3.55, 0.95, FLOOR + 0.0008), (1.6, 0.055, 0.0016), tape, 0)
    mat = rubber("mat", 0.016, 0.8, 0.55).m
    P.box((-1.95, -3.0, FLOOR + 0.006), (1.7, 1.0, 0.012), mat, 0.005)
    # overhead signs: arrows and blocks, nothing to read
    face = P.glow("sign face", "house", (1, 0.62, 0.06), 1.1, (0.3, 0.2, 0.02))
    for x, y, w in ((-2.4, 3.9, 1.9), (3.1, 3.9, 1.5), (6.9, 1.4, 1.4)):
        P.box((x, y, 2.35), (w, 0.10, 0.36), black, 0.012)
        P.box((x, y - 0.052, 2.35), (w - 0.05, 0.004, 0.31), face, 0)
        P.box((x - w * 0.36, y - 0.056, 2.35), (0.17, 0.004, 0.035), black, 0)
        for s in (-1, 1):
            P.box((x - w * 0.36 + 0.055, y - 0.056, 2.35 + s * 0.035), (0.11, 0.004, 0.035), black, 0, ry=s * 45)
        P.box((x + w * 0.10, y - 0.056, 2.39), (w * 0.52, 0.004, 0.05), black, 0.001)
        P.box((x + w * 0.02, y - 0.056, 2.30), (w * 0.36, 0.004, 0.03), black, 0.001)
        for s in (-1, 1):
            P.tube((x + s * w * 0.4, y, 2.5), (x + s * w * 0.4, y, 3.4), 0.012, dark, 12)
    # seats by the window
    seat = scan("seat", "brown_leather", 0.5, (0.35, 0.42, 0.55), (0.3, 0.6), 0.3, 0.2, 0, 0.7)
    for x0 in (-7.6, -3.7, 5.2):
        P.box((x0 + 1.05, 4.35, FLOOR + 0.30), (2.4, 0.06, 0.05), ss2, 0.01)
        for s in (0.1, 2.0):
            P.box((x0 + s, 4.35, FLOOR + 0.15), (0.05, 0.42, 0.03), ss2, 0.008)
            P.box((x0 + s, 4.35, FLOOR + 0.20), (0.05, 0.05, 0.22), ss2, 0.008)
        for i in range(4):
            P.box((x0 + i * 0.58 + 0.18, 4.30, FLOOR + 0.40), (0.50, 0.48, 0.085), seat, 0.03, 3, rx=4)
            P.box((x0 + i * 0.58 + 0.18, 4.60, FLOOR + 0.70), (0.50, 0.075, 0.50), seat, 0.03, 3, rx=-14)
    P.model("potted_plant_04", (-6.2, 3.6, FLOOR), 1.0)
    P.model("potted_plant_04", (7.2, 3.9, FLOOR), 0.95, 80)
    P.model("security_camera_01", (-4.6, 2.86, 2.1), 0.22, 200)
    P.model("korean_fire_extinguisher_01", (4.9, 2.82, FLOOR), 0.55, 20)
    P.model("metal_trash_can", (2.55, 3.6, FLOOR), 0.62)


PLACES = {"hall": hall}


def fast(scene, spp=6):
    """Cycles settings that were measured for these places: few paths, two bounces, a guided denoiser. More samples cost time in proportion"""
    c = scene.cycles
    c.samples, c.use_adaptive_sampling, c.adaptive_threshold, c.adaptive_min_samples = spp, True, 0.06, 4
    c.use_denoising, c.denoiser, c.denoising_input_passes, c.denoising_prefilter, c.denoising_quality = True, "OPENIMAGEDENOISE", "RGB_ALBEDO_NORMAL", "FAST", "BALANCED"
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = 2, 1, 2, 1
    c.use_light_tree = False
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect, c.sample_clamp_direct = 3, 12
    c.blur_glossy = 0.6


def build(name="hall", args=None):
    return PLACES[name](dict(args or {}))


def look(argv):
    """python tools/xray_places.py look <camera> <out.png> [night|dawn] [case_x] ['{"alarm":1}'] [scale] [samples] [threads]: a test picture"""
    import json
    import time
    cam, out = argv[0], argv[1]
    theme = argv[2] if len(argv) > 2 else "night"
    cx = float(argv[3]) if len(argv) > 3 else -1.0
    lv = json.loads(argv[4]) if len(argv) > 4 else {}
    scale = float(argv[5]) if len(argv) > 5 else 0.5
    spp = int(argv[6]) if len(argv) > 6 else 8
    threads = int(argv[7]) if len(argv) > 7 else 2
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    t = time.time()
    P = build("hall", {"theme": theme})
    print("build", round(time.time() - t, 1), "s")
    P.set_lights(lv)
    P.belt(cx)
    if cx < 2.4:                                                     # stand-in for a case
        P.box((cx, 0, 0.43), (0.52, 0.26, 0.74), paint("case", (0.55, 0.03, 0.02), 0.3, 0.3), 0.06, 5)
        for x in (-0.2, 0.2):
            P.tube((cx + x, -0.1, 0.03), (cx + x, 0.1, 0.03), 0.03, plain("wheel", (0.02, 0.02, 0.02)), 24)
        P.box((cx, 0, 0.815), (0.2, 0.03, 0.025), plain("handle", (0.02, 0.02, 0.02)), 0.01)
        P.close()
        P.curtains([(cx - 0.26, cx + 0.26, -0.13, 0.13, 0.80)])
    import cv2
    img = np.full((960, 540, 3), 235, np.uint8)
    cv2.rectangle(img, (110, 260), (430, 760), (60, 150, 240), -1)
    cv2.rectangle(img, (150, 420), (390, 640), (120, 60, 10), -1)
    feed = pathlib.Path(out).with_suffix(".feed.png")
    cv2.imwrite(str(feed), img)
    P.screens["monitor"](feed)
    eye, at, fov = P.cams[cam] if cam in P.cams else json.loads(cam)
    c = bpy.data.cameras.new("c")
    c.sensor_fit, c.angle = "VERTICAL", math.radians(fov)
    c.dof.use_dof, c.dof.focus_distance, c.dof.aperture_fstop = True, (Vector(at) - Vector(eye)).length * 0.95, 2.8
    o = bpy.data.objects.new("c", c)
    o.location = eye
    o.rotation_euler = (Vector(at) - Vector(eye)).to_track_quat("-Z", "Y").to_euler()
    sc.collection.objects.link(o)
    sc.camera = o
    sc.render.engine = "CYCLES"
    fast(sc, spp)
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, int(scale * 100)
    sc.render.threads_mode, sc.render.threads = "FIXED", threads
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    sc.render.filepath = str(out)
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print("render", round(time.time() - t, 1), "s")


if __name__ == "__main__":
    import sys
    a = sys.argv[1:]
    if a and a[0] == "look":
        look(a[1:])
