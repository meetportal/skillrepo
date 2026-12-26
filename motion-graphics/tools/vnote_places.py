"""Places for voice-notes films. Real metres. The table top is z = 0 around the origin, x right, y away from the usual camera, z up.
A place is a function build(T, spec) that fills a Set; lamps are emissive meshes or lamps in light groups the film can dim one by one.
Built in: tapri (an Indian tea stall at dusk). Your own: reels/<id>/place.py with build(T, spec) and "place": "own"."""
import importlib.util
import math
import pathlib

import bpy
import numpy as np
from mathutils import Matrix, Vector

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "out/vnote/cache"


def group(name):
    """a light layer: everything in it can be dimmed and coloured later without a new picture"""
    vl = bpy.context.scene.view_layers[0]
    if name not in vl.lightgroups:
        vl.lightgroups.add(name=name)
    return name


class Set:
    def __init__(self, seed=11):
        self.root = bpy.data.objects.new("place", None)
        bpy.context.scene.collection.objects.link(self.root)
        self.parts, self.objs, self.lamps = {}, [], []
        self.screens = {}      # phone name -> 4 world corners of the lit screen: top left, top right, bottom right, bottom left
        self.table = []        # rectangles (x0, x1, y0, y1) at z = 0 that mirror the tubes
        self.sky = None        # {"hdri", "strength", "tint", "rot"}: set by the place, read by the plate step
        self.rng = np.random.default_rng(seed)

    # ---- materials
    def mat(self, name, color, rough=0.5, metal=0.0, noise=0.0, spec=0.5):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        b = nt.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*color, 1)
        b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value = rough, metal
        b.inputs["Specular IOR Level"].default_value = spec
        if noise:
            n = nt.nodes.new("ShaderNodeTexNoise")
            n.inputs["Scale"].default_value, n.inputs["Detail"].default_value = 3.0, 7
            r = nt.nodes.new("ShaderNodeMapRange")
            for k, v in (("From Min", 0.3), ("From Max", 0.7), ("To Min", max(0.03, rough - noise)), ("To Max", rough + noise)):
                r.inputs[k].default_value = v
            c = nt.nodes.new("ShaderNodeTexCoord")
            nt.links.new(c.outputs["Object"], n.inputs["Vector"])
            nt.links.new(n.outputs[0], r.inputs["Value"])
            nt.links.new(r.outputs[0], b.inputs["Roughness"])
        return m

    def emit(self, name, color, power, group="lamps"):
        """a lamp; `group` is the light layer it belongs to (film.json: "light")"""
        m = bpy.data.materials.new(name)
        m["group"] = group
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.clear()
        e, o = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeOutputMaterial")
        e.inputs[0].default_value, e.inputs[1].default_value = (*color, 1), power
        nt.links.new(e.outputs[0], o.inputs[0])
        return m

    def picture(self, name, path, power=1.0, group="lamps"):
        """a surface that shines with an image (UV or, on flat quads and boxes, its generated coordinates): a view outside, a screen, a poster in a light box"""
        m = self.emit(name, (1, 1, 1), power, group)
        nt = m.node_tree
        t, c = nt.nodes.new("ShaderNodeTexImage"), nt.nodes.new("ShaderNodeTexCoord")
        t.image = bpy.data.images.load(str(path), check_existing=True)
        sep, com = nt.nodes.new("ShaderNodeSeparateXYZ"), nt.nodes.new("ShaderNodeCombineXYZ")
        nt.links.new(c.outputs["Generated"], sep.inputs[0])
        nt.links.new(sep.outputs[0], com.inputs[0])      # x across, z up: for an upright picture facing -y
        nt.links.new(sep.outputs[2], com.inputs[1])
        nt.links.new(com.outputs[0], t.inputs[0])
        e = next(n for n in nt.nodes if n.type == "EMISSION")
        nt.links.new(t.outputs[0], e.inputs[0])
        return m

    def scan(self, tex, size=2.0, tint=(1, 1, 1), rough=1.0, bump=0.6, metal=0.0, rough_add=0.0, turn=0.0):
        """a Poly Haven surface; size: metres one tile covers; turn: degrees in the picture plane"""
        m = bpy.data.materials.new(tex)
        m.use_nodes = True
        nt = m.node_tree
        L = nt.links.new
        b = nt.nodes["Principled BSDF"]
        b.inputs["Metallic"].default_value = metal
        c, mp = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1 / size,) * 3
        mp.inputs["Rotation"].default_value = (0, 0, math.radians(turn))
        L(c.outputs["Object"], mp.inputs[0])
        T = {}
        for k in ("diff", "rough", "nor"):
            t = nt.nodes.new("ShaderNodeTexImage")
            t.image = bpy.data.images.load(str(CACHE / "tex" / f"{tex}_{k}.jpg"), check_existing=True)
            t.projection, t.projection_blend = "BOX", 0.15
            if k != "diff":
                t.image.colorspace_settings.name = "Non-Color"
            L(mp.outputs[0], t.inputs[0])
            T[k] = t.outputs[0]
        x = nt.nodes.new("ShaderNodeMix")
        x.data_type, x.blend_type = "RGBA", "MULTIPLY"
        x.inputs["Factor"].default_value = 1
        x.inputs["B"].default_value = (*tint, 1)
        L(T["diff"], x.inputs["A"])
        L(x.outputs["Result"], b.inputs["Base Color"])
        r = nt.nodes.new("ShaderNodeMath")
        r.operation, r.use_clamp = "MULTIPLY_ADD", True
        r.inputs[1].default_value, r.inputs[2].default_value = rough, rough_add
        L(T["rough"], r.inputs[0])
        L(r.outputs[0], b.inputs["Roughness"])
        g, bp = nt.nodes.new("ShaderNodeSeparateColor"), nt.nodes.new("ShaderNodeBump")
        L(T["nor"], g.inputs[0])
        L(g.outputs[1], bp.inputs["Height"])
        bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = bump * 0.4, 0.01
        L(bp.outputs[0], b.inputs["Normal"])
        return m

    def surface(self, tex, size=2.0, wear=0.5, wet=0.0, tint=(1, 1, 1), rough=1.0, bump=0.8, rough_add=0.0, tiles=False, turn=0.0):
        """a scanned surface that was used: large stains, walked paths, the repeat broken up (not for `tiles`, whose joints must run on), puddles where `wet` > 0"""
        m = self.scan(tex, size, tint, rough, bump, 0.0, rough_add, turn)
        nt = m.node_tree
        L = nt.links.new
        b = nt.nodes["Principled BSDF"]
        co = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]

        def noise(scale, detail, lo, hi, a, z, warp=0.0):
            n = nt.nodes.new("ShaderNodeTexNoise")
            n.inputs["Scale"].default_value, n.inputs["Detail"].default_value, n.inputs["Roughness"].default_value, n.inputs["Distortion"].default_value = scale, detail, 0.62, warp
            L(co, n.inputs["Vector"])
            r = nt.nodes.new("ShaderNodeMapRange")
            for k, v in (("From Min", lo), ("From Max", hi), ("To Min", a), ("To Max", z)):
                r.inputs[k].default_value = v
            L(n.outputs[0], r.inputs["Value"])
            return r.outputs[0]

        def times(x, y):
            n = nt.nodes.new("ShaderNodeMath")
            n.operation = "MULTIPLY"
            L(x, n.inputs[0])
            L(y, n.inputs[1])
            return n.outputs[0]
        # a second copy of the scan, turned and larger, mixed in by blotches: the eye finds no repeat
        im = next(n for n in nt.nodes if n.type == "TEX_IMAGE" and n.image.colorspace_settings.name != "Non-Color")
        t2 = nt.nodes.new("ShaderNodeTexImage")
        t2.image, t2.projection, t2.projection_blend = im.image, "BOX", 0.15
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1 / (size * 1.37),) * 3
        mp.inputs["Rotation"].default_value = (0, 0, 1.1)
        L(co, mp.inputs[0])
        L(mp.outputs[0], t2.inputs[0])
        mul = next(n for n in nt.nodes if n.type == "MIX")
        two = nt.nodes.new("ShaderNodeMix")
        two.data_type = "RGBA"
        L(noise(0.9 / size, 3, 0.45, 0.55, 0, 0 if tiles else 1), two.inputs["Factor"])
        L(im.outputs[0], two.inputs["A"])
        L(t2.outputs[0], two.inputs["B"])
        L(two.outputs["Result"], mul.inputs["A"])
        dirt = times(noise(0.35, 8, 0.36, 0.64, 1 - 0.62 * wear, 1.0, 0.6), noise(2.6, 7, 0.32, 0.6, 1 - 0.35 * wear, 1.0, 1.5))
        out = nt.nodes.new("ShaderNodeMix")
        out.data_type, out.blend_type = "RGBA", "MULTIPLY"
        out.inputs["Factor"].default_value = 1
        L(mul.outputs["Result"], out.inputs["A"])
        g = nt.nodes.new("ShaderNodeCombineColor")
        for i in range(3):
            L(dirt, g.inputs[i])
        L(g.outputs[0], out.inputs["B"])
        L(out.outputs["Result"], b.inputs["Base Color"])
        ro = next(k.from_socket for k in nt.links if k.to_socket == b.inputs["Roughness"])
        polish = times(ro, noise(0.55, 6, 0.35, 0.65, 1 - 0.45 * wear, 1.12, 0.8))
        if wet > 0:
            pud = noise(0.42, 5, 0.60 - 0.22 * wet, 0.64 - 0.22 * wet, 0, 1, 0.4)
            q = nt.nodes.new("ShaderNodeMix")
            q.data_type = "FLOAT"
            L(pud, q.inputs["Factor"])
            L(polish, q.inputs["A"])
            q.inputs["B"].default_value = 0.045
            L(q.outputs["Result"], b.inputs["Roughness"])
            dk = nt.nodes.new("ShaderNodeMix")
            dk.data_type, dk.blend_type = "RGBA", "MULTIPLY"
            L(pud, dk.inputs["Factor"])
            L(out.outputs["Result"], dk.inputs["A"])
            dk.inputs["B"].default_value = (0.42, 0.42, 0.44, 1)
            L(dk.outputs["Result"], b.inputs["Base Color"])
            bp = next(n for n in nt.nodes if n.type == "BUMP")
            inv = nt.nodes.new("ShaderNodeMath")
            inv.operation = "MULTIPLY_ADD"
            L(pud, inv.inputs[0])
            inv.inputs[1].default_value, inv.inputs[2].default_value = -bump * 0.4, bump * 0.4
            L(inv.outputs[0], bp.inputs["Strength"])
        else:
            L(polish, b.inputs["Roughness"])
        return m

    def glass(self, name, tint=(1, 1, 1), rough=0.0, thin=True):
        """glass that lets lamp light through. thin: reflections and a tint only, for jars, panes and bulbs; else it bends what is behind it"""
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        L = nt.links.new
        nt.nodes.clear()
        out, clear = nt.nodes.new("ShaderNodeOutputMaterial"), nt.nodes.new("ShaderNodeBsdfTransparent")
        clear.inputs[0].default_value = (*tint, 1)
        mix = nt.nodes.new("ShaderNodeMixShader")
        if thin:
            gl, fr = nt.nodes.new("ShaderNodeBsdfGlossy"), nt.nodes.new("ShaderNodeLayerWeight")
            gl.inputs["Roughness"].default_value = rough
            fr.inputs["Blend"].default_value = 0.22
            L(fr.outputs["Fresnel"], mix.inputs[0])
            L(clear.outputs[0], mix.inputs[1])
            L(gl.outputs[0], mix.inputs[2])
        else:
            g, lp = nt.nodes.new("ShaderNodeBsdfGlass"), nt.nodes.new("ShaderNodeLightPath")
            g.inputs["Color"].default_value = (*tint, 1)
            g.inputs["Roughness"].default_value, g.inputs["IOR"].default_value = rough, 1.45
            f = nt.nodes.new("ShaderNodeMath")
            f.operation = "MAXIMUM"
            L(lp.outputs["Is Shadow Ray"], f.inputs[0])
            L(lp.outputs["Is Diffuse Ray"], f.inputs[1])
            L(f.outputs[0], mix.inputs[0])
            L(g.outputs[0], mix.inputs[1])
            L(clear.outputs[0], mix.inputs[2])
        L(mix.outputs[0], out.inputs[0])
        return m

    def mirrors(self, mat, value=1.0):
        """marks a material as the table top: the film step lays the sharp mirror image of the tubes on it (AOV `coat`)"""
        n = mat.node_tree.nodes.new("ShaderNodeOutputAOV")
        n.aov_name = "coat"
        n.inputs["Value"].default_value = value
        return mat

    # ---- shapes, collected per material and written as one mesh at the end
    def add(self, mat, v, f, smooth=False):
        p = self.parts.setdefault((mat.name, smooth), [mat, [], []])
        k = len(p[1])
        p[1] += [tuple(map(float, x)) for x in v]
        p[2] += [tuple(k + i for i in q) for q in f]

    def box(self, c, s, mat, rot=0.0):
        x, y, z = np.array(s) / 2
        v = np.array([(-x, -y, -z), (x, -y, -z), (x, -y, z), (-x, -y, z), (-x, y, -z), (x, y, -z), (x, y, z), (-x, y, z)])
        a = math.radians(rot)
        R = np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]])
        self.add(mat, v @ R.T + np.array(c), [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)])

    def tube(self, a, b, r, mat, n=14, r2=None):
        a, b = np.array(a, float), np.array(b, float)
        d = (b - a) / np.linalg.norm(b - a)
        u = np.cross(d, [0, 0, 1] if abs(d[2]) < 0.9 else [1, 0, 0])
        u /= np.linalg.norm(u)
        w = np.cross(d, u)
        v = []
        for i in range(n):
            q = 2 * math.pi * i / n
            o = u * math.cos(q) + w * math.sin(q)
            v += [a + o * r, b + o * (r2 if r2 is not None else r)]
        self.add(mat, v, [(2 * i, 2 * i + 1, 2 * ((i + 1) % n) + 1, 2 * ((i + 1) % n)) for i in range(n)] + [tuple(2 * i for i in reversed(range(n))), tuple(2 * i + 1 for i in range(n))], True)

    def ball(self, c, r, mat, n=20, squash=1.0):
        v, f = [], []
        for i in range(n // 2 + 1):
            for j in range(n):
                a, b = math.pi * i / (n // 2), 2 * math.pi * j / n
                v.append((c[0] + r * math.sin(a) * math.cos(b), c[1] + r * math.sin(a) * math.sin(b), c[2] + r * squash * math.cos(a)))
        for i in range(n // 2):
            for j in range(n):
                f.append((i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n))
        self.add(mat, v, f, True)

    def floor(self, x0, x1, y0, y1, mat, z=0.0):
        self.quad([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], mat)

    def quad(self, pts, mat):
        self.add(mat, pts, [tuple(range(len(pts)))])

    def wave(self, x0, x1, y0, y1, z0, z1, mat, pitch=0.075, amp=0.009):
        """a corrugated sheet falling from (y0, z0) to (y1, z1), ridges along y"""
        n = int(abs(x1 - x0) / pitch * 8)
        v, f = [], []
        for i in range(n + 1):
            x = x0 + (x1 - x0) * i / n
            d = amp * math.sin(2 * math.pi * x / pitch)
            v += [(x, y0, z0 + d), (x, y1, z1 + d)]
        self.add(mat, v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], True)

    def lathe(self, at, profile, mat, n=48, ribs=0, depth=0.0, rib_z=None):
        """a turned body from (radius, height) pairs, bottom outside first; `ribs` flutes of `depth` between the heights rib_z"""
        v, f = [], []
        for r, z in profile:
            k = depth if ribs and (rib_z is None or rib_z[0] <= z <= rib_z[1]) else 0.0
            for j in range(n):
                a = 2 * math.pi * j / n
                q = r * (1 - k * (0.5 + 0.5 * math.cos(ribs * a)))
                v.append((at[0] + q * math.cos(a), at[1] + q * math.sin(a), at[2] + z))
        for i in range(len(profile) - 1):
            for j in range(n):
                f.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
        self.add(mat, v, f, True)

    def curve(self, points, r, mat, steps=8, n=10):
        """a bent pipe or wire through the points; r may be one radius or one per point"""
        P = np.array(points, float)
        rr = np.full(len(P), r, float) if np.isscalar(r) else np.array(r, float)
        Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
        c, rad = [], []
        for i in range(1, len(Q) - 2):
            for t in np.linspace(0, 1, steps, endpoint=i == len(Q) - 3):
                a, b, d, e = Q[i - 1:i + 3]
                c.append(0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3))
                rad.append(rr[i - 1] + (rr[i] - rr[i - 1]) * t)
        c = np.array(c)
        T = np.gradient(c, axis=0)
        T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
        u = np.cross(T[0], [0.13, 0.31, 0.94])
        v = []
        for p, t, q in zip(c, T, rad):
            u = u - t * (u @ t)
            u /= np.linalg.norm(u)
            w = np.cross(t, u)
            v += [p + q * (u * math.cos(a) + w * math.sin(a)) for a in np.arange(n) * 2 * math.pi / n]
        m = len(c)
        f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)]
        self.add(mat, v, f + [tuple(reversed(range(n))), tuple((m - 1) * n + j for j in range(n))], True)

    def prism(self, outline, a, b, mat, place=None, smooth=False, bevel=0.0):
        """a flat outline of (u, v) points pushed from a to b; place(u, v, w) gives the world point, default u = x, v = z, w = y"""
        place = place or (lambda u, v, w: (u, w, v))
        o = np.array(outline, float)
        c, n = o.mean(0), len(o)
        rings = [(a, 1.0), (b, 1.0)] if not bevel else [(a, 0), (a + bevel * 0.3, 0.7), (a + bevel, 1), (b - bevel, 1), (b - bevel * 0.3, 0.7), (b, 0)]
        v = []
        for w, k in rings:
            q = o if not bevel else c + (o - c) * (1 - (1 - k) * bevel / np.abs(o - c).max(0))
            v += [place(x, y, w) for x, y in q]
        m = len(rings)
        f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)]
        self.add(mat, v, f + [tuple(reversed(range(n))), tuple((m - 1) * n + j for j in range(n))], smooth)

    def cloth(self, at, size, mat, yaw=0.0, folds=5, height=0.012, seed=1, layers=2):
        """a rag that lies on something: soft folds, uneven border"""
        g = np.random.default_rng(seed)
        nx, ny = 70, 50
        ph = g.uniform(0, 6.3, (6, 3))
        a = math.radians(yaw)
        for k in range(layers):
            v = []
            for j in range(ny):
                for i in range(nx):
                    u, w = i / (nx - 1) - 0.5, j / (ny - 1) - 0.5
                    s = sum(math.sin(2 * math.pi * (folds * (0.4 + 0.25 * q) * (u * math.cos(ph[q, 2]) + w * math.sin(ph[q, 2]))) + ph[q, 0]) / (1 + q) for q in range(6)) * 0.4
                    e = 1 - 0.06 * math.sin(7 * u + ph[0, 1]) - 0.05 * k
                    x, y = u * size[0] * e + 0.01 * s, w * size[1] * (1 - 0.08 * math.sin(6 * w + ph[1, 1])) * (1 - 0.1 * k) + 0.012 * math.sin(9 * u + ph[2, 1])
                    z = height * (0.62 + 0.38 * s) * (1 - 0.75 * max(abs(u), abs(w)) ** 6 * 64) + k * height * 0.8
                    v.append((at[0] + x * math.cos(a) - y * math.sin(a), at[1] + x * math.sin(a) + y * math.cos(a), at[2] + max(0.0015, z)))
            self.add(mat, v, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)], True)

    def lamp(self, group_, at, to, power, color, size=(0.1, 0.1), spread=180, kind="AREA", blur=0.1):
        """a lamp nobody sees, only its light"""
        d = bpy.data.lights.new(group_, kind)
        d.energy, d.color = power, color
        if kind == "AREA":
            d.shape, d.size, d.size_y, d.spread = "RECTANGLE", size[0], size[1], math.radians(spread)
        elif kind == "SPOT":
            d.spot_size, d.spot_blend, d.shadow_soft_size = math.radians(spread), 0.6, blur
        else:
            d.shadow_soft_size = blur
        o = bpy.data.objects.new(group_, d)
        bpy.context.scene.collection.objects.link(o)
        o.parent = self.root
        o.location = at
        o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
        o.lightgroup = group(group_)
        o.visible_camera = False
        self.lamps.append(o)
        return o

    def phone(self, name, at, yaw=0.0, tilt=0.0, size=(0.072, 0.152), glow=1.0):
        """a plain phone. `at`: middle of its lower edge on the ground; tilt 0 lies flat, screen up, 90 stands upright and faces -y; yaw turns it.
        The film step paints the picture into self.screens[name]; here the screen only throws its light (group `phone`)."""
        w, h, t = size[0], size[1], 0.0085
        a, b = math.radians(yaw), math.radians(tilt)
        R = np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, math.cos(b), -math.sin(b)], [0, math.sin(b), math.cos(b)]])
        o = np.array(at, float)

        def world(x, y, z):
            return tuple(o + R @ np.array([x, y, z]))

        def rounded(w, h, r, y0=0.0, n=9):
            q = []
            for cx, cy, s in ((w / 2 - r, r, -90), (w / 2 - r, h - r, 0), (-w / 2 + r, h - r, 90), (-w / 2 + r, r, 180)):
                q += [(cx + r * math.cos(math.radians(s + 90 * i / n)), y0 + cy + r * math.sin(math.radians(s + 90 * i / n))) for i in range(n + 1)]
            return q
        body = bpy.data.materials.get("phone body") or self.mat("phone body", (0.035, 0.037, 0.042), 0.32, 1.0)
        glass = bpy.data.materials.get("phone glass") or self.mat("phone glass", (0.003, 0.003, 0.004), 0.06, 0.0)
        self.prism(rounded(w, h, 0.0105), 0.0, t, body, world, True, bevel=0.0022)
        self.prism(rounded(w - 0.003, h - 0.003, 0.0092, 0.0015), t - 0.0002, t + 0.0005, glass, world, False)
        m = 0.0032
        z = t + 0.0006
        self.screens[name] = [world(x, y, z) for x, y in ((-w / 2 + m, h - m), (w / 2 - m, h - m), (w / 2 - m, m), (-w / 2 + m, m))]
        self.tube(world(w / 2 - 0.0004, h * 0.62, t / 2), world(w / 2 - 0.0004, h * 0.74, t / 2), 0.0014, body)
        c, n = o + R @ np.array([0, h / 2, t + 0.002]), R @ np.array([0, 0, 1])
        d = self.lamp("phone", c, c + n, 0.12 * glow, (0.80, 0.90, 1.0), (w * 0.88, h * 0.92))
        d.rotation_euler = Matrix(np.column_stack([R[:, 0], -R[:, 1], -R[:, 2]]).tolist()).to_euler()
        return world

    def done(self):
        """write everything collected; returns all mesh objects"""
        for (name, smooth), (mat, v, f) in self.parts.items():
            me = bpy.data.meshes.new(name)
            me.from_pydata(v, [], f)
            me.materials.append(mat)
            if smooth:
                me.shade_smooth()
                me.set_sharp_from_angle(angle=math.radians(50))
            o = bpy.data.objects.new(name, me)
            bpy.context.scene.collection.objects.link(o)
            o.parent = self.root
            if mat.get("group"):
                o.lightgroup = group(mat["group"])
            self.objs.append(o)
        self.parts = {}
        return self.objs

    def model(self, name, at, rot=0.0, size=1.0, tilt=0.0, tint=None, without=None):
        """a scanned object from Poly Haven standing at a place; tint multiplies its colour,
        `without` drops parts by a piece of their name, for example one with stickers"""
        old = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(CACHE / "models" / name / f"{name}.gltf"))
        new = [o for o in bpy.data.objects if o not in old]
        if without:
            for o in [o for o in new if o.type == "MESH" and (without in o.name or any(without in m.name for m in o.data.materials if m))]:
                new.remove(o)
                bpy.data.objects.remove(o)
        e = bpy.data.objects.new(name, None)
        bpy.context.scene.collection.objects.link(e)
        e.parent = self.root
        e.location, e.scale = at, (size,) * 3
        e.rotation_euler = (math.radians(tilt), 0, math.radians(rot))
        for o in new:
            if o.parent is None:
                o.parent = e
        self.objs += [o for o in new if o.type == "MESH"]
        if tint:
            for o in new:
                for sl in o.material_slots if o.type == "MESH" else ():
                    m = sl.material = sl.material.copy()
                    b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
                    if not b:
                        continue
                    x = m.node_tree.nodes.new("ShaderNodeMix")
                    x.data_type, x.blend_type = "RGBA", "MULTIPLY"
                    x.inputs["Factor"].default_value = 1
                    x.inputs["B"].default_value = (*tint, 1)
                    k = b.inputs["Base Color"]
                    if k.links:
                        m.node_tree.links.new(k.links[0].from_socket, x.inputs["A"])
                    else:
                        x.inputs["A"].default_value = k.default_value
                    m.node_tree.links.new(x.outputs["Result"], k)
        return e



# ---------------------------------------------------------------- a tea stall on an Indian street at dusk
def chai_glass(T, at, full=0.0, M=None, s=1.0):
    """the small ribbed glass of the tea stall; full: how much of it is tea"""
    x, y, z = at
    h, r0, r1, w = 0.082 * s, 0.0235 * s, 0.0315 * s, 0.0022 * s

    def r(t):
        return r0 + (r1 - r0) * t ** 1.25
    ts = np.linspace(0, 1, 16)
    out = [(0.0004, 0.0), (r0 * 0.86, 0.0), (r0 * 0.97, 0.0012)] + [(r(t), 0.002 + (h - 0.003) * t) for t in ts] + [(r1 - w * 0.4, h)]
    inn = [(r(t) - w, 0.002 + (h - 0.003) * t) for t in ts[::-1] if t > 0.08] + [(r0 * 0.7, 0.0068), (0.0004, 0.0062)]
    T.lathe((x, y, z), out + inn, M["glass"], 80, ribs=10, depth=0.085, rib_z=(0.008 * s, h * 0.74))
    if full:
        top = 0.0072 + (h - 0.012) * full
        ks = [t for t in ts if 0.08 < t and 0.002 + (h - 0.003) * t < top]
        body = [(0.0004, 0.0066), (r0 * 0.7, 0.0072)] + [(r(t) - w * 1.02, 0.002 + (h - 0.003) * t) for t in ks]
        e = (top - 0.002) / (h - 0.003)
        body += [(r(e) - w * 1.02, top), (r(e) - w * 1.8, top + 0.0002)]
        T.lathe((x, y, z), body, M["chai"], 56)
        T.lathe((x, y, z), [(r(e) - w * 1.8, top + 0.0002), (r(e) * 0.72, top - 0.0004), (0.0004, top - 0.0005)], M["foam"], 56)


def kettle(T, at, M, yaw=0.0, s=1.0):
    """an aluminium kettle as every stall has it, dented lid and black knob"""
    x, y, z = at
    p = [(0.0004, 0), (0.088, 0), (0.098, 0.006), (0.107, 0.03), (0.110, 0.06), (0.105, 0.09), (0.090, 0.118), (0.066, 0.136), (0.056, 0.141), (0.056, 0.147),
         (0.062, 0.149), (0.060, 0.153), (0.044, 0.162), (0.020, 0.169), (0.0004, 0.171)]
    T.lathe(at, [(a * s, b * s) for a, b in p], M["alu"], 64)
    T.lathe((x, y, z + 0.170 * s), [(0.007 * s, 0), (0.006 * s, 0.006 * s), (0.013 * s, 0.013 * s), (0.013 * s, 0.021 * s), (0.0004, 0.026 * s)], M["black"], 24)
    a = math.radians(yaw)
    d, u = np.array([math.cos(a), math.sin(a), 0]), np.array([0, 0, 1.0])
    o = np.array(at, float)
    T.curve([o + s * (d * q + u * k) for q, k in ((0.095, 0.050), (0.128, 0.066), (0.150, 0.098), (0.166, 0.134), (0.186, 0.148))], np.array([0.024, 0.019, 0.0145, 0.0115, 0.0105]) * s, M["alu"], 8, 20)
    c = np.array([-d[1], d[0], 0])
    for k in (-1, 1):
        T.curve([o + s * (c * k * q + u * h) for q, h in ((0.078, 0.128), (0.086, 0.160), (0.072, 0.212), (0.045, 0.238))], 0.0034 * s, M["alu"])
    T.tube(o + s * (c * -0.047 + u * 0.238), o + s * (c * 0.047 + u * 0.238), 0.0095 * s, M["black"], 16)


def jar(T, at, M, what="rusk", s=1.0, seed=0):
    """a big sweet jar with a coloured lid and something to eat in it"""
    x, y, z = at
    g = np.random.default_rng(seed)
    R, h = 0.066 * s, 0.185 * s
    T.lathe(at, [(0.0004, 0.002), (R * 0.93, 0.002), (R, 0.012), (R, h * 0.80), (R * 0.90, h * 0.89), (R * 0.80, h * 0.93), (R * 0.80, h)], M["jar"], 48)
    T.lathe((x, y, z + h * 0.94), [(R * 0.80, 0), (R * 0.88, 0), (R * 0.88, 0.022 * s), (R * 0.80, 0.027 * s), (0.0004, 0.028 * s)], M["lid" + str(seed % 3)], 48)
    if what == "rusk":
        for lay in range(4):
            for i in range(5):
                T.box((x + (i - 2) * 0.0185 * s, y + g.uniform(-0.004, 0.004), z + (0.026 + lay * 0.036) * s), (0.0125 * s, (0.070 if abs(i - 2) < 2 else 0.048) * s, 0.032 * s), M["rusk"], g.uniform(-7, 7))
    elif what == "biscuit":
        for q, (a, b) in enumerate(((-0.5, -0.32), (0.5, -0.32), (0.0, 0.52))):
            for i in range(17 - q):
                c = (x + a * R * 0.98 + g.uniform(-0.0014, 0.0014), y + b * R + g.uniform(-0.0014, 0.0014), z + (0.007 + i * 0.0085) * s)
                T.lathe(c, [(0.0004, 0), (R * 0.40, 0), (R * 0.435, 0.0018), (R * 0.435, 0.0048), (R * 0.40, 0.0068), (0.0004, 0.0068)], M["biscuit"], 20)
    else:
        for i in range(150):
            q, a = R * 0.88 * math.sqrt(g.uniform()), g.uniform(0, 6.3)
            T.ball((x + q * math.cos(a), y + q * math.sin(a), z + 0.012 + g.uniform(0, h * 0.62)), 0.0092 * s, M["sweet" + str(i % 3)], 10)


def wire_rack(T, at, M, full, empty):
    """the wire carrier for eight glasses"""
    x, y, z = at
    p = 0.074
    for dy in (-1, 1):
        for h in (0.018, 0.052):
            T.curve([(x - 2 * p, y + dy * p, z + h), (x, y + dy * p, z + h), (x + 2 * p, y + dy * p, z + h)], 0.0017, M["wire"], 3, 8)
    for i in range(5):
        for h in (0.018, 0.052):
            T.tube((x + (i - 2) * p, y - p, z + h), (x + (i - 2) * p, y + p, z + h), 0.0017, M["wire"], 8)
        for dy in (-1, 1):
            T.tube((x + (i - 2) * p, y + dy * p, z), (x + (i - 2) * p, y + dy * p, z + 0.053), 0.0017, M["wire"], 8)
    T.tube((x - 2 * p, y, z + 0.052), (x + 2 * p, y, z + 0.052), 0.0017, M["wire"], 8)
    T.curve([(x - p, y, z + 0.052), (x - p * 0.95, y, z + 0.15), (x - p * 0.4, y, z + 0.178), (x + p * 0.4, y, z + 0.178), (x + p * 0.95, y, z + 0.15), (x + p, y, z + 0.052)], 0.0024, M["wire"], 6, 10)
    for i in range(4):
        for j in range(2):
            c = (x + (i - 1.5) * p, y + (j - 0.5) * p, z + 0.019)
            if (i, j) in full:
                chai_glass(T, c, 0.80, M)
            elif (i, j) in empty:
                chai_glass(T, c, 0, M)


def stove(T, at, M):
    """one burner of an iron gas stove with its ring of blue flames; its light is the group `stove`"""
    x, y, z = at
    T.box((x, y, z + 0.030), (0.30, 0.30, 0.044), M["stove"])
    T.box((x, y - 0.151, z + 0.030), (0.27, 0.003, 0.034), M["steel"])
    for dx in (-0.13, 0.13):
        for dy in (-0.13, 0.13):
            T.tube((x + dx, y + dy, z), (x + dx, y + dy, z + 0.01), 0.012, M["black"])
    T.tube((x + 0.05, y - 0.150, z + 0.031), (x + 0.05, y - 0.176, z + 0.031), 0.016, M["black"], 24)
    T.lathe((x, y, z + 0.052), [(0.10, 0), (0.105, 0.003), (0.098, 0.006), (0.06, 0.002), (0.052, 0.002)], M["steel"], 48)
    T.lathe((x, y, z + 0.054), [(0.042, 0), (0.042, 0.012), (0.046, 0.014), (0.046, 0.021), (0.038, 0.025), (0.0004, 0.025)], M["brass"], 48)
    for i in range(4):
        a = math.pi / 2 * i + math.pi / 4
        c, s = math.cos(a), math.sin(a)
        T.curve([(x + 0.125 * c, y + 0.125 * s, z + 0.052), (x + 0.118 * c, y + 0.118 * s, z + 0.082), (x + 0.095 * c, y + 0.095 * s, z + 0.088), (x + 0.030 * c, y + 0.030 * s, z + 0.088)], 0.0052, M["iron"], 6, 10)
    for i in range(26):
        a = 2 * math.pi * i / 26
        c, s = math.cos(a), math.sin(a)
        k = 1 + 0.16 * math.sin(i * 2.4) + 0.08 * math.sin(i * 5.1)
        b = np.array([x + 0.046 * c, y + 0.046 * s, z + 0.071])
        T.curve([b, b + [0.010 * c, 0.010 * s, 0.003 * k], b + [0.018 * c, 0.018 * s, 0.009 * k], b + [0.021 * c, 0.021 * s, 0.0165 * k]], [0.0030, 0.0040, 0.0030, 0.0004], M["flame"], 5, 10)
        T.curve([b, b + [0.006 * c, 0.006 * s, 0.0016], b + [0.0105 * c, 0.0105 * s, 0.0046]], [0.0018, 0.0021, 0.0003], M["flame core"], 4, 8)


    T.lamp("stove", (x, y - 0.075, z + 0.075), (x, y - 0.3, z + 0.02), 0.9, (0.10, 0.34, 1.0), kind="POINT", blur=0.02)


def pan(T, at, M, s=1.0, handle=20):
    """a boiled-over tea pan, half full"""
    p = [(0.0004, 0), (0.074, 0), (0.082, 0.004), (0.090, 0.040), (0.098, 0.088), (0.103, 0.092), (0.101, 0.094), (0.096, 0.090), (0.088, 0.040), (0.080, 0.007), (0.0004, 0.006)]
    T.lathe(at, [(a * s, b * s) for a, b in p], M["pan"], 64)
    T.lathe((at[0], at[1], at[2] + 0.068 * s), [(0.0925 * s, 0.0005), (0.088 * s, 0.002), (0.080 * s, 0.0004), (0.0004, 0)], M["chai"], 48)
    T.lathe((at[0], at[1], at[2] + 0.068 * s), [(0.093 * s, 0.001), (0.089 * s, 0.0046), (0.079 * s, 0.0036), (0.070 * s, 0.0008)], M["foam"], 48)
    a = math.radians(handle)
    d = np.array([math.cos(a), math.sin(a), 0])
    o = np.array(at) + [0, 0, 0.076 * s]
    T.curve([o + d * 0.095 * s, o + d * 0.15 * s + [0, 0, 0.012], o + d * 0.255 * s + [0, 0, 0.022]], [0.006, 0.0075, 0.0095], M["black"], 6, 14)


def foliage(T, at, r, M, n=5000, seed=3, leaf=0.075):
    """a tree crown out of single leaves; good from some metres away"""
    g = np.random.default_rng(seed)
    blobs = [(g.normal(0, 0.45, 3) * [r, r, r * 0.7], r * g.uniform(0.35, 0.62)) for _ in range(9)]
    v, f = [], []
    for _ in range(n):
        c, q = blobs[g.integers(9)]
        d = g.normal(size=3)
        p = np.array(at) + c + d / np.linalg.norm(d) * q * g.uniform(0.75, 1.05)
        a, b = g.normal(size=3), g.normal(size=3)
        a /= np.linalg.norm(a)
        b -= a * (a @ b)
        b /= np.linalg.norm(b)
        k = len(v)
        s = leaf * g.uniform(0.7, 1.3)
        v += [p - a * s, p - b * s * 0.42, p + a * s, p + b * s * 0.42]
        f.append((k, k + 1, k + 2, k + 3))
    T.add(M["leaf"], v, f)


def auto(T, at, yaw, M):
    """a parked three-wheeler, seen small and out of focus"""
    a = math.radians(yaw)
    x, y, z = at

    def at_side(u, v, w):
        return (x + u * math.cos(a) - w * math.sin(a), y + u * math.sin(a) + w * math.cos(a), z + v)
    body = [(-1.25, 0.32), (1.05, 0.32), (1.30, 0.55), (1.22, 0.95), (0.95, 1.02), (-1.25, 1.02)]
    top = [(-1.30, 1.02), (-1.32, 1.62), (-1.10, 1.74), (0.55, 1.76), (0.82, 1.64), (1.02, 1.02), (0.93, 1.02), (0.72, 1.56), (-0.52, 1.56), (-0.52, 1.02)]
    T.prism(body, -0.62, 0.62, M["auto low"], at_side)
    T.prism([(-1.30, 1.02), (-1.32, 1.62), (-1.10, 1.74), (-0.50, 1.74), (-0.50, 1.02)], -0.60, 0.60, M["auto top"], at_side)
    T.prism(top, -0.64, -0.58, M["auto top"], at_side)
    T.prism(top, 0.58, 0.64, M["auto top"], at_side)
    T.prism([(-1.1, 1.72), (0.55, 1.74), (0.55, 1.78), (-1.1, 1.77)], -0.64, 0.64, M["auto top"], at_side)
    T.prism([(0.72, 1.56), (0.95, 1.02), (0.97, 1.03), (0.74, 1.58)], -0.58, 0.58, M["jar"], at_side)
    for u, w in ((-0.95, -0.56), (-0.95, 0.56), (0.98, 0.0)):
        T.tube(at_side(u, 0.22, w - 0.05), at_side(u, 0.22, w + 0.05), 0.22, M["black"], 28)
        T.tube(at_side(u, 0.22, w - 0.056), at_side(u, 0.22, w + 0.056), 0.10, M["steel"], 20)
    T.ball(at_side(1.27, 0.80, 0), 0.085, M["steel"], 16)


def shop(T, x, w, M, lit=None, floors=2, tone=0, seed=0, y=12.0, g0=-0.95):
    """one old street front: shop below, rooms and a balcony above. lit: a lamp material for the open shop, else the shutter is down"""
    g = np.random.default_rng(seed + 40)
    wall = M["wall" + str(tone)]
    a, b = x - w / 2, x + w / 2
    h0 = 2.75
    top = g0 + h0 + floors * 2.9
    for q in (a + 0.13, b - 0.13):
        T.box((q, y + 0.1, g0 + h0 / 2), (0.26, 0.4, h0), wall)
    T.box((x, y + 0.1, g0 + h0 - 0.22), (w, 0.44, 0.44), wall)
    T.box((x, y - 0.55, g0 + 0.09), (w, 0.9, 0.18), M["path"])
    if lit:
        T.box((x, y + 2.2, g0 + h0 / 2), (w, 0.05, h0), M["inside"])
        for q in (a + 0.2, b - 0.2):
            T.box((q, y + 1.2, g0 + h0 / 2), (0.05, 2.0, h0), M["inside"])
        T.box((x, y + 1.2, g0 + h0 - 0.42), (w, 2.1, 0.05), M["inside"])
        T.box((x, y + 1.2, g0 + 0.14), (w, 2.1, 0.06), M["path"])
        for q in np.linspace(a + 0.7, b - 0.7, 2):
            T.tube((q - 0.45, y + 1.0, g0 + h0 - 0.50), (q + 0.45, y + 1.0, g0 + h0 - 0.50), 0.02, lit, 10)
        for k in range(4):
            z = g0 + 0.62 + k * 0.48
            T.box((x, y + 1.95, z), (w - 0.6, 0.34, 0.03), M["plank"])
            q = a + 0.42
            while q < b - 0.45:
                s = g.uniform(0.09, 0.24)
                T.box((q + s / 2, y + 1.9, z + 0.02 + s * 0.8), (s * 0.9, 0.2, s * 1.6), M["goods" + str(g.integers(5))])
                q += s + 0.02
        T.box((x - w * 0.12, y + 0.35, g0 + 0.62), (w * 0.62, 0.45, 0.92), M["goods" + str(seed % 5)])
        for k in range(7):
            T.box((a + 0.5 + k * (w - 1) / 6, y - 0.1, g0 + h0 - 0.72 - 0.1 * (k % 2)), (0.13, 0.05, 0.36), M["goods" + str((k + seed) % 5)])
    else:
        n = 26
        for k in range(n):
            z = g0 + 0.16 + (h0 - 0.62) * (k + 0.5) / n
            T.box((x, y + 0.14 + 0.012 * (k % 2), z), (w - 0.5, 0.03, (h0 - 0.62) / n * 0.93), M["shutter" + str(seed % 3)])
        T.box((x, y + 0.02, g0 + 0.2), (w - 0.5, 0.05, 0.08), M["iron"])
    T.box((x, y - 0.20, g0 + h0 + 0.12), (w * 0.88, 0.10, 0.62), M["sign" + str(seed % 4)])
    T.box((x, y - 0.262, g0 + h0 + 0.12), (w * 0.88 - 0.1, 0.02, 0.52), M["sign in" + str(seed % 4)])
    for k in range(6 if not lit else 0):
        p = a + (k + 0.5) * w / 6
        T.box((p, y - 0.62, g0 + h0 - 0.36), (w / 6, 0.95, 0.02), M["awn" + str((k + seed) % 2)])
    for fl in range(floors):
        z = g0 + h0 + fl * 2.9
        T.box((x, y + 0.2, z + 1.45), (w, 0.3, 2.9), wall)
        T.box((x, y - 0.02, z + 2.86), (w + 0.06, 0.34, 0.12), M["trim"])
        for k in range(2):
            q = x + (k - 0.5) * w * 0.48
            glow = g.uniform() < 0.42
            T.box((q, y + 0.03, z + 1.62), (0.98, 0.10, 1.52), M["trim"])
            T.box((q, y - 0.025, z + 1.62), (0.80, 0.03, 1.34), M["window" if glow else "pane"])
            T.box((q, y - 0.05, z + 1.62), (0.045, 0.03, 1.34), M["trim"])
            T.box((q, y - 0.05, z + 1.85), (0.80, 0.03, 0.04), M["trim"])
            T.box((q, y - 0.20, z + 2.46), (1.15, 0.45, 0.05), M["trim"])
            if g.uniform() < 0.6:
                T.box((q - 0.53, y - 0.05, z + 1.62), (0.42, 0.03, 1.34), M["wood" + str(g.integers(2))], g.uniform(-20, 20))
        if fl == 0 or g.uniform() < 0.5:
            T.box((x, y - 0.55, z + 0.62), (w * 0.86, 0.95, 0.10), M["trim"])
            T.tube((x - w * 0.42, y - 1.0, z + 1.48), (x + w * 0.42, y - 1.0, z + 1.48), 0.03, M["iron"], 8)
            for k in range(int(w * 7)):
                q = x - w * 0.42 + k * w * 0.84 / (int(w * 7) - 1)
                T.tube((q, y - 1.0, z + 0.66), (q, y - 1.0, z + 1.48), 0.010, M["iron"], 6)
            for k in range(3):          # washing on the balcony
                q = x + g.uniform(-0.36, 0.36) * w
                T.box((q, y - 1.03, z + 1.12), (g.uniform(0.35, 0.6), 0.015, 0.72), M["goods" + str(g.integers(5))], g.uniform(-4, 4))
        if g.uniform() < 0.7:
            T.box((x + w * 0.33, y - 0.25, z + 0.9), (0.72, 0.36, 0.52), M["unit"])
    T.box((x, y + 0.15, top + 0.35), (w + 0.04, 0.2, 0.7), wall)
    if g.uniform() < 0.75:
        T.tube((x + w * 0.2, y + 2, top + 0.6), (x + w * 0.2, y + 2, top + 1.9), 0.62, M["tank"], 28)


def kitchen(T):
    """materials of the small props, made once: chai_glass, jar and kettle need them (T.M)"""
    if getattr(T, "M", None):
        return T.M
    M = T.M = {}
    M["glass"] = T.glass("chai glass", (0.93, 0.97, 0.95), 0.0, thin=False)
    M["jar"] = T.glass("jar", (0.93, 0.97, 0.94), 0.03)
    M["chai"] = T.mat("chai", (0.40, 0.155, 0.045), 0.16)
    M["chai"].node_tree.nodes["Principled BSDF"].inputs["Subsurface Weight"].default_value = 0.0
    M["foam"] = T.mat("foam", (0.60, 0.34, 0.16), 0.35, noise=0.15)
    M["alu"] = T.scan("metal_plate", 0.33, (1.0, 0.98, 0.95), 0.75, 0.10, 1.0, 0.03)
    M["steel"] = T.mat("steel", (0.62, 0.61, 0.59), 0.26, 1.0, 0.10)
    M["wire"] = T.mat("wire", (0.62, 0.60, 0.57), 0.30, 1.0)
    M["pan"] = T.scan("rusty_metal_02", 0.35, (0.75, 0.70, 0.66), 0.62, 0.15, 0.85, 0.0)
    M["black"] = T.mat("bakelite", (0.012, 0.011, 0.011), 0.34)
    M["iron"] = T.mat("iron", (0.045, 0.042, 0.040), 0.55, 0.6, 0.1)
    M["stove"] = T.scan("green_metal_rust", 0.6, (0.55, 0.85, 0.95), 0.8, 0.3)
    M["brass"] = T.mat("brass", (0.62, 0.36, 0.12), 0.32, 1.0, 0.12)
    M["rusk"] = T.mat("rusk", (0.50, 0.235, 0.075), 0.8, noise=0.1)
    M["biscuit"] = T.mat("biscuit", (0.60, 0.335, 0.115), 0.7, noise=0.1)
    for i, c in enumerate(((0.55, 0.03, 0.02), (0.02, 0.16, 0.30), (0.60, 0.26, 0.02))):
        M[f"lid{i}"] = T.mat(f"lid{i}", c, 0.36)
    for i, c in enumerate(((0.62, 0.10, 0.02), (0.55, 0.36, 0.03), (0.10, 0.34, 0.06))):
        M[f"sweet{i}"] = T.mat(f"sweet{i}", c, 0.25)
    M["flame"] = T.emit("flame", (0.03, 0.17, 1.0), 9, "stove")
    M["flame core"] = T.emit("flame core", (0.20, 0.60, 1.0), 16, "stove")
    M["bulb"], M["bulb b"] = T.emit("bulb", (1.0, 0.50, 0.17), 330, "bulbs"), T.emit("bulb b", (1.0, 0.50, 0.17), 330, "bulbs2")
    M["tubelight"] = T.emit("tubelight", (0.72, 0.90, 1.0), 26, "tube")
    M["leaf"] = T.mat("leaf", (0.035, 0.085, 0.022), 0.55)
    M["bark"] = T.scan("old_planks_02", 1.0, (0.35, 0.30, 0.26), 1.0, 0.8)
    return M


def tapri(T, spec):
    hide = set(spec.get("hide", []))
    rng = T.rng
    M = kitchen(T)
    on = lambda n: n not in hide  # noqa: E731
    # ---- the counter
    top = T.mirrors(T.surface("wood_planks", 1.05, 0.55, 0, (0.72, 0.50, 0.36), 0.50, 1.3, -0.07, tiles=True))
    x0, x1, y0, y1 = -1.34, 1.34, -0.70, 0.375
    T.box(((x0 + x1) / 2, (y0 + y1) / 2, -0.018), (x1 - x0, y1 - y0, 0.036), top)
    T.table = [(x0, x1, y0, y1)]
    for y in (y0 - 0.003, y1 + 0.003):          # worn metal edge with nails
        T.box((0, y, -0.017), (x1 - x0 + 0.01, 0.005, 0.040), M["steel"])
        for i in range(19):
            T.ball((x0 + 0.05 + i * 0.143, y + math.copysign(0.0025, y), -0.017), 0.0042, M["iron"], 10, 0.8)
    plank = M["plank"] = T.scan("weathered_planks", 1.6, (0.62, 0.50, 0.40), 1.0, 0.7)
    front = T.surface("blue_metal_plate", 1.3, 0.7, 0, (0.75, 0.95, 1.0), 0.9, 0.5)
    T.box((0, 0.335, -0.49), (2.62, 0.03, 0.90), front)
    for x in (-1.29, -0.44, 0.44, 1.29):
        T.box((x, 0.356, -0.49), (0.07, 0.018, 0.92), plank)
    for x in (-1.30, 1.30):
        T.box((x, -0.16, -0.49), (0.03, 1.0, 0.90), front)
    T.box((0, -0.16, -0.52), (2.56, 0.96, 0.03), plank)

    if on("marks"):            # rings of old glasses, spilled tea, sugar and crumbs
        stain, wet = T.mirrors(T.mat("stain", (0.055, 0.022, 0.010), 0.30, noise=0.12)), T.mirrors(T.mat("wet", (0.075, 0.030, 0.012), 0.05))
        g = np.random.default_rng(5)
        for x, y, q in ((0.17, -0.33, 1), (0.215, -0.30, 0.8), (-0.02, -0.52, 1), (0.30, -0.47, 1), (-0.33, -0.42, 0.9), (0.44, 0.09, 1), (-0.45, 0.06, 1), (0.60, -0.31, 1), (-0.10, 0.185, 0.8), (0.24, -0.62, 1)):
            a0, n = g.uniform(0, 6.3), 60
            v, f = [], []
            for i in range(int(n * q)):
                a = a0 + 2 * math.pi * i / n
                k = 0.0011 * (1 + 0.8 * math.sin(3 * a + a0) + 0.5 * math.sin(11 * a)) + 0.0003
                v += [(x + (0.0245 - k) * math.cos(a), y + (0.0245 - k) * math.sin(a), 0.0003), (x + (0.0245 + k) * math.cos(a), y + (0.0245 + k) * math.sin(a), 0.0003)]
            T.add(stain, v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(int(n * q) - 1)])
        for i in range(70):        # drops
            c = ((0.20, -0.36), (0.40, 0.16), (-0.40, -0.30), (0.62, -0.18), (-0.02, -0.46))[i % 5]
            d = g.exponential(0.0016) + 0.0010
            T.ball((c[0] + g.normal(0, 0.055), c[1] + g.normal(0, 0.045), 0.0001), min(d, 0.007), wet, 14, 0.16)
        sugar, crumb = T.mat("sugar", (0.8, 0.78, 0.74), 0.25), M["rusk"]
        for i in range(420):
            c = ((-0.10, 0.20, 0.05), (0.62, -0.10, 0.06), (0.10, -0.40, 0.14), (-0.50, 0.02, 0.05))[i % 4]
            q = 0.0005 + 0.0014 * g.uniform() ** 3
            T.box((c[0] + g.normal(0, c[2]), c[1] + g.normal(0, c[2] * 0.7), q / 2), (q, q * 1.2, q), crumb if i % 3 else sugar, g.uniform(0, 90))

    # ---- on the counter, left
    if on("kettle"):
        kettle(T, (-0.440, 0.262, 0), M, 200, 1.0)
    if on("rack"):
        wire_rack(T, (-0.66, -0.14, 0), M, {(0, 0), (2, 0), (3, 1), (1, 1)}, {(1, 0), (3, 0)})
    if on("jars"):
        jar(T, (-0.665, 0.30, 0), M, "rusk", 1.1, 0)
        jar(T, (0.480, 0.292, 0), M, "biscuit", 1.08, 3)
        jar(T, (-1.05, 0.12, 0), M, "sweet", 1.0, 4)
        jar(T, (-0.93, 0.27, 0), M, "sweet", 0.95, 1)
        jar(T, (-1.22, 0.04, 0), M, "biscuit", 1.0, 2)
    if on("chai"):
        chai_glass(T, (-0.385, -0.215, 0), 0.82, M)
        chai_glass(T, (0.365, 0.185, 0), 0.84, M)
        chai_glass(T, (0.50, -0.20, 0), 0.80, M)
    if on("low"):          # low things behind the free band
        T.model("food_ginger_01", (0.60, 0.20, 0.016), 20, 0.22, 90)
        T.model("food_lime_01", (-0.285, 0.245, 0.0), 30, 0.9)
        T.model("food_lime_01", (-0.225, 0.275, 0.0), 160, 0.85)
        T.cloth((0.13, 0.275, 0), (0.20, 0.13), T.scan("rough_linen", 0.10, (0.80, 0.20, 0.13), 1.0, 1.0), 8, 6, 0.024, 4)
        for i in range(3):      # small steel saucers
            T.lathe((-0.075, 0.275, 0.004 * i), [(0.0004, 0), (0.026, 0), (0.043, 0.009), (0.044, 0.0105), (0.026, 0.0016), (0.0004, 0.0014)], M["steel"], 40)
        for i in range(2):
            T.lathe((-0.078 + 0.004 * i, 0.274, 0.0105 + i * 0.0072), [(0.0004, 0), (0.019, 0), (0.0205, 0.0018), (0.0205, 0.0048), (0.019, 0.0068), (0.0004, 0.0068)], M["biscuit"], 32)

    # ---- right
    if on("stove"):
        stove(T, (0.76, 0.04, 0), M)
        pan(T, (0.76, 0.04, 0.093), M, 0.98, 24)
    if on("jars"):
        jar(T, (1.06, 0.22, 0), M, "biscuit", 1.1, 3)
        jar(T, (1.22, 0.12, 0), M, "sweet", 0.9, 4)
    if on("stack"):
        for i in range(4):
            chai_glass(T, (0.975, -0.20, 0.024 * i), 0, M)
        for i in range(3):
            chai_glass(T, (1.055, -0.165, 0.024 * i), 0, M)
        chai_glass(T, (1.0, -0.115, 0), 0, M)
    if on("pot"):
        T.model("brass_pot_01", (1.17, -0.14, 0), 40, 0.55)
        T.model("wooden_spoon", (0.535, 0.09, 0.0), 12, 0.62)
    if on("tin"):              # the salt tin the phone leans on
        tin = T.surface("blue_metal_plate", 0.4, 0.6, 0, (3.0, 0.42, 0.10), 0.7, 0.4)
        T.box((-0.20, -0.172, 0.052), (0.074, 0.046, 0.104), tin, 0)
        T.box((-0.20, -0.172, 0.109), (0.077, 0.049, 0.012), M["steel"], 0)
    if on("main"):
        T.phone("main", (-0.20, -0.262, 0.0015), 0, 66)
    for p in spec.get("phones", []):
        T.phone(p["name"], p["at"], p.get("yaw", 0), p.get("tilt", 0))

    # ---- the stall round it
    for x in (-1.36, 1.36):
        for y in (-1.66, 0.42):
            T.box((x, y, 0.13), (0.055, 0.055, 2.16 + (0.22 if y < 0 else 0)), plank)
    tin_roof = T.scan("rusty_corrugated_iron", 1.6, (0.8, 0.8, 0.85), 1.0, 0.2, 0.2)
    T.wave(-1.62, 1.62, -1.85, 0.72, 1.46, 1.215, tin_roof)
    for y in (-1.6, -0.6, 0.42):
        T.box((0, y, 1.165 + (0.42 - y) * 0.105), (2.9, 0.045, 0.05), plank)
    for x in (-0.9, 0.0, 0.9):
        T.box((x, -0.55, 1.232), (0.04, 2.2, 0.035), plank)
    tarp = T.scan("rough_linen", 0.5, (0.10, 0.22, 0.55), 1.0, 0.4)
    v, n = [], 120                              # the scalloped border of the tarpaulin
    for i in range(n + 1):
        x = -1.58 + 3.16 * i / n
        d = 0.012 * math.sin(x * 21) + 0.006 * math.sin(x * 47 + 1)
        v += [(x, 0.735 + d, 1.225), (x, 0.742 + d * 1.8, 1.110 + 0.032 * abs(math.sin(x * 9.0)) + 0.006 * math.sin(x * 31))]
    T.add(tarp, v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], True)
    back = T.surface("worn_plaster_wall", 1.7, 0.8, 0, (0.42, 0.66, 0.60), 1.0, 0.7)
    T.box((0, -1.72, 0.25), (2.8, 0.05, 2.45), back)
    for x in (-1.40, 1.40):
        T.box((x, -1.12, 0.05), (0.03, 1.16, 2.0), T.scan("rusty_corrugated_iron", 1.4, (0.55, 0.75, 0.75), 1.0, 0.8, 0.3))
    for k, z in enumerate((0.10, 0.44, 0.78)):
        T.box((0, -1.60, z), (2.5, 0.20, 0.024), plank)
        x = -1.14
        i = k * 3
        while x < 1.15:
            q = rng.uniform()
            if q < 0.55:
                s = rng.uniform(0.85, 1.12)
                jar(T, (x, -1.60, z + 0.012), M, ("rusk", "biscuit", "sweet")[i % 3], s, i)
                x += 0.155 * s + 0.02
            elif q < 0.8:
                h = rng.uniform(0.12, 0.2)
                T.lathe((x, -1.60, z + 0.012), [(0.0004, 0), (0.055, 0), (0.055, h), (0.058, h), (0.058, h + 0.02), (0.0004, h + 0.022)], M[("steel", "brass", "lid2")[i % 3]], 40)
                x += 0.14
            else:
                for j in range(3):
                    chai_glass(T, (x, -1.58, z + 0.012 + 0.026 * j), 0, M)
                x += 0.09
            i += 1
    T.tube((-0.52, -1.42, 1.225), (0.52, -1.42, 1.225), 0.0135, M["tubelight"], 16)
    T.lamp("tube", (0, -1.0, 1.17), (0, -0.2, 0), 6.0, (0.70, 0.88, 1.0), (1.1, 0.05))
    T.box((0, -1.42, 1.252), (1.14, 0.045, 0.035), M["steel"])
    if on("tank"):
        T.model("small_lpg_tank", (0.95, -0.75, -0.95), 30, 1.0)
    T.box((0, -0.7, -0.965), (2.9, 2.2, 0.03), T.surface("worn_asphalt", 1.4, 0.6, 0, (0.8, 0.75, 0.7)))
    sag = [(x, 0.50 + 0.012 * math.sin(3 * x), 1.10 - 0.125 * (1 - ((abs(x) - 0.68) / 0.68) ** 2)) for x in np.linspace(-1.36, 1.36, 23)]
    T.curve(sag, 0.0028, M["black"], 3, 6)
    if on("bulbs"):
        for i in range(12):
            x = -1.24 + i * 2.48 / 11
            z = 1.10 - 0.125 * (1 - ((abs(x) - 0.68) / 0.68) ** 2)
            y = 0.50 + 0.012 * math.sin(3 * x)
            T.tube((x, y, z + 0.002), (x, y, z - 0.034), 0.0105, M["black"], 14)
            T.tube((x, y, z - 0.034), (x, y, z - 0.046), 0.0095, M["brass"], 14)
            T.lathe((x, y, z - 0.098), [(0.0004, 0), (0.010, 0.0015), (0.0185, 0.009), (0.0215, 0.020), (0.0190, 0.033), (0.0120, 0.045), (0.0090, 0.053)], M["bulb" if i % 2 else "bulb b"], 20)

    # ---- on the roof: an empty dark board that faces the street, for letters of light
    board = T.scan("blue_metal_plate", 1.4, (0.10, 0.10, 0.13), 0.55, 0.3)
    T.box((0, 0.60, 1.655), (2.30, 0.035, 0.50), board)
    for z in (1.395, 1.915):
        T.box((0, 0.612, z), (2.38, 0.07, 0.035), M["steel"])
    for x in (-1.175, 1.175):
        T.box((x, 0.612, 1.655), (0.035, 0.07, 0.555), M["steel"])
    for x in (-0.95, 0.95):
        T.tube((x, 0.58, 1.75), (x, -0.25, 1.31), 0.014, M["iron"], 10)
        T.tube((x, 0.58, 1.42), (x, 0.58, 1.20), 0.016, M["iron"], 10)

    # ---- in front of the stall, seen from the street
    if on("bench"):
        T.model("painted_wooden_bench", (-0.95, 1.25, -0.95), 176, 1.0)
        T.model("wooden_stool_01", (0.62, 1.02, -0.95), 15, 1.0)
        T.model("wooden_stool_01", (1.18, 1.30, -0.95), 70, 1.0)
        chai_glass(T, (0.60, 1.03, -0.51), 0.7, M)
        T.model("plastic_crate_01", (1.02, 0.62, -0.95), 8, 1.0)
        T.model("wicker_basket_01", (-0.25, 0.62, -0.95), 12, 1.0)

    # ---- the street
    T.floor(-24, 24, 2.4, 10.4, T.surface("worn_asphalt", 3.2, 0.6, 0.75, (0.62, 0.62, 0.68), 0.9, 0.7), -1.0)
    M["path"] = T.surface("worn_plaster_wall", 2.6, 0.9, 0.3, (0.42, 0.38, 0.34), 1.0, 0.8)
    T.floor(-24, 24, 0.38, 2.4, M["path"], -0.95)
    T.floor(-24, 24, -4.5, 0.38, M["path"], -0.985)
    T.box((0, 2.42, -0.99), (48, 0.14, 0.10), M["path"])
    T.floor(-24, 24, 10.4, 16, M["path"], -0.90)
    T.box((0, 10.4, -0.95), (48, 0.16, 0.12), M["path"])
    for i, c in enumerate(((0.62, 0.42, 0.24), (0.30, 0.46, 0.48), (0.62, 0.34, 0.28), (0.60, 0.55, 0.42))):
        M[f"wall{i}"] = T.surface("worn_plaster_wall", 2.6, 0.9, 0, c, 1.0, 0.8)
    M["trim"] = T.mat("trim", (0.27, 0.24, 0.20), 0.8)
    M["pane"] = T.mat("pane", (0.02, 0.025, 0.035), 0.12)
    M["inside"] = T.mat("inside", (0.55, 0.50, 0.40), 0.8)
    M["unit"] = T.mat("unit", (0.50, 0.50, 0.48), 0.6)
    M["tank"] = T.mat("tank", (0.02, 0.02, 0.024), 0.5)
    M["window"] = T.emit("window", (1.0, 0.52, 0.20), 1.3, "street")
    for i, c in enumerate(((0.55, 0.06, 0.05), (0.08, 0.22, 0.45), (0.65, 0.42, 0.08), (0.10, 0.32, 0.16), (0.70, 0.62, 0.50))):
        M[f"goods{i}"] = T.mat(f"goods{i}", c, 0.5)
    for i, c in enumerate(((0.30, 0.42, 0.45), (0.45, 0.30, 0.16), (0.26, 0.30, 0.42))):
        M[f"shutter{i}"] = T.scan("rusty_metal_02", 1.5, [2 * q for q in c], 0.9, 0.3, 0.3)
    for i, (c, p) in enumerate((((1.0, 0.50, 0.12), 0.9), ((0.10, 0.75, 0.70), 0.7), ((1.0, 0.20, 0.12), 0.55), ((0.85, 0.80, 0.62), 0.8))):
        M[f"sign{i}"] = T.mat(f"sign{i}", (0.05, 0.045, 0.04), 0.5)
        M[f"sign in{i}"] = T.emit(f"sign in{i}", c, p, "street")
    for i, c in enumerate(((0.50, 0.08, 0.05), (0.55, 0.50, 0.40))):
        M[f"awn{i}"] = T.mat(f"awn{i}", c, 0.8)
        M[f"wood{i}"] = T.mat(f"shutter wood{i}", ((0.06, 0.16, 0.14), (0.16, 0.08, 0.04))[i], 0.6)
    warm, cool, white = T.emit("shop warm", (1.0, 0.60, 0.26), 32, "street"), T.emit("shop cool", (0.45, 0.95, 0.90), 24, "street"), T.emit("shop white", (0.85, 0.94, 1.0), 26, "street")
    x = -17.0
    for i, (w, lit) in enumerate(((3.6, None), (3.4, white), (4.0, None), (3.2, warm), (3.5, cool), (3.8, warm), (3.2, None), (3.6, white), (3.6, None), (3.4, warm))):
        shop(T, x + w / 2, w, M, lit, (1, 2, 1, 2, 1, 2, 1, 1, 2, 1)[i], i % 4, i)
        x += w
    for x, y, k in ((-6.2, 10.8, 1), (4.6, 10.8, 1), (-9.5, 2.75, 0), (8.5, 2.75, 0)):       # poles, wires
        T.tube((x, y, -0.95), (x, y, 5.6), 0.10, M["trim"], 14, 0.075)
        T.box((x, y, 5.2), (1.5, 0.08, 0.09), M["iron"])
        T.box((x, y, 4.75), (1.1, 0.08, 0.08), M["iron"])
        if k:
            T.curve([(x, y, 4.3), (x, y - 0.7, 4.65), (x, y - 1.5, 4.6)], 0.032, M["iron"])
            T.box((x, y - 1.7, 4.56), (0.20, 0.55, 0.08), M["iron"])
            T.box((x, y - 1.7, 4.515), (0.16, 0.48, 0.02), T.emit("street lamp" + str(x), (1.0, 0.56, 0.20), 190, "street"))
            T.box((x + 0.02, y - 0.13, 1.4), (0.36, 0.18, 0.6), M["unit"])
    for i in range(15):
        z, a = 4.65 + 0.075 * (i % 8), -0.65 + 0.095 * i
        s = 0.35 + 0.5 * rng.uniform()
        T.curve([(-15, 10.8 + a, z), (-10.5, 10.8 + a, z - s), (-6.2, 10.8 + a * 0.5, z), (-0.8, 10.8 + a, z - s), (4.6, 10.8 + a * 0.5, z), (10, 10.8 + a, z - s), (16, 10.8 + a, z)], 0.011, M["black"], 9, 5)
    for i in range(6):
        T.curve([(-6.2, 10.8, 4.9 - 0.07 * i), (-3.0 + 0.3 * i, 6.8, 3.7 - 0.2 * i), (-1.9 + 0.7 * i, 2.8, 3.3 - 0.05 * i), (-1.4 + 0.5 * i, -0.6, 3.3), (0.3 + 0.35 * i, -3.1, 3.4 + 0.05 * i)], 0.009, M["black"], 9, 5)
    for i in range(3):
        T.curve([(4.6, 10.8, 4.8 - 0.09 * i), (0.5 + i, 11.3, 3.5 - 0.2 * i), (-2.5 + i, 11.8, 4.2)], 0.012, M["black"], 9, 5)
    for x, y, r, s in ((-8.6, 10.9, 1.7, 3), (7.4, 11.1, 1.9, 5), (-5.6, 2.9, 1.6, 7)):
        T.curve([(x, y, -0.95), (x + 0.1, y, 1.2), (x - 0.05, y + 0.1, 2.6), (x, y, 3.8)], [0.17, 0.13, 0.11, 0.05], M["bark"], 6, 12)
        foliage(T, (x, y, 3.9), r, M, 9000, s)
    M["auto low"], M["auto top"] = T.mat("auto low", (0.012, 0.075, 0.03), 0.35), T.mat("auto top", (0.42, 0.22, 0.01), 0.4)
    auto(T, (-3.4, 9.5, -1.0), 176, M)
    auto(T, (2.9, 9.7, -1.0), 8, M)
    T.model("covered_car", (7.6, 9.4, -1.0), 90, 1.0)
    for x, y in ((-1.2, 11.0), (0.6, 11.2), (5.9, 11.0)):       # crates before the shops
        T.model("wooden_crate_02", (x, y, -0.72), 90 + 8 * x, 0.9)
        T.model("plastic_crate_01", (x + 0.2, y, -0.28), 20 * x, 1.0)

    # ---- the houses behind the stall, seen from the street
    old = T.surface("worn_plaster_wall", 2.4, 1.0, 0, (0.50, 0.34, 0.22), 1.0, 0.9)
    T.box((-0.3, -3.3, 0.9), (7.4, 0.3, 3.7), old)
    T.box((-0.3, -3.2, 2.80), (7.7, 0.55, 0.14), M["trim"])
    T.box((-0.3, -3.35, 4.3), (7.4, 0.3, 2.9), M["wall1"])
    T.box((-0.3, -3.2, 5.72), (7.7, 0.6, 0.16), M["trim"])
    for i, x in enumerate((-3.0, -1.45, 0.75, 2.35)):
        T.box((x, -3.14, 4.05), (1.02, 0.12, 1.55), M["trim"])
        T.box((x, -3.07, 4.05), (0.84, 0.03, 1.36), M["window" if i in (1, 3) else "pane"])
        T.box((x, -3.05, 4.05), (0.05, 0.03, 1.36), M["trim"])
        T.box((x, -3.05, 4.3), (0.84, 0.03, 0.04), M["trim"])
        T.box((x, -2.85, 4.90), (1.2, 0.6, 0.05), M["trim"])
        for q in (-0.58, 0.58):
            T.box((x + q, -3.05, 4.05), (0.40, 0.03, 1.36), M[f"wood{i % 2}"], 12 * q)
    T.box((0, -2.75, 3.08), (6.4, 0.9, 0.10), M["trim"])
    T.tube((-3.2, -2.32, 3.95), (3.2, -2.32, 3.95), 0.026, M["iron"], 8)
    for i in range(45):
        T.tube((-3.2 + i * 6.4 / 44, -2.32, 3.1), (-3.2 + i * 6.4 / 44, -2.32, 3.95), 0.009, M["iron"], 6)
    for x, w, k in ((-1.9, 0.5, 0), (-0.5, 0.62, 4), (1.7, 0.45, 2), (2.5, 0.55, 1)):
        T.box((x, -2.29, 3.60), (w, 0.012, 0.74), M[f"goods{k}"], 2 * k)
    for sx in (-1, 1):             # neighbours: a closed shop on either side
        x = sx * 3.15
        T.box((x, -1.35, 0.42), (3.0, 1.5, 2.74), M["wall3" if sx < 0 else "wall2"])
        for k in range(24):
            T.box((x, -0.585 + 0.012 * (k % 2), -0.72 + 0.083 * k), (2.3, 0.03, 0.078), M["shutter0" if sx < 0 else "shutter1"])
        T.box((x, -0.40, 1.32), (2.7, 0.55, 0.05), M["trim"])
        T.wave(x - 1.45, x + 1.45, -1.4, 0.10, 1.95, 1.78, tin_roof)
        T.tube((x - sx * 0.95, -0.52, 1.52), (x - sx * 0.95, -0.52, 1.50), 0.05, T.emit(f"side lamp{sx}", (1.0, 0.62, 0.30), 60, "street"), 16)
        T.box((x + sx * 0.2, -0.35, -0.80), (2.3, 0.6, 0.3), M["path"])
    T.model("potted_plant_01", (1.72, 0.25, -0.95), 30, 0.62)
    if on("box"): T.model("utility_box_01", (-1.75, 0.10, -0.95), 178, 1.0)

    for i, (x, y, w, h) in enumerate(((-24, 6.5, 5, 5.5), (-27, 1.5, 6, 7.5), (-25, -4, 6, 5.0), (25, 7, 5, 6.5), (27, 1, 6, 5.0), (25, -4.5, 6, 7.0))):   # the ends of the street
        T.box((x, y, h / 2 - 1), (2.5, w, h), M[f"wall{i % 4}"])
        for k in range(5):
            T.box((x - math.copysign(1.27, x), y - w * 0.36 + k * w * 0.18, h * (0.35 + 0.3 * (k % 2)) - 0.6), (0.03, 0.55, 0.9), M["window" if (i + k) % 3 == 0 else "pane"])

    # ---- passing headlights: three places on the road, cross-faded by the film
    for i, x in enumerate((-4.0, 0.0, 4.0)):
        for d in (-0.55, 0.55):
            T.lamp(f"car{i}", (x + (d if i == 1 else 0), 5.2 + (0 if i == 1 else d), 0.42), (0.10 * x * -1, 0.0, 0.10), 100 if i == 1 else 700, (1.0, 0.86, 0.66), spread=62, kind="SPOT", blur=0.07)
    T.sky = {"hdri": "qwantani_dusk_2_puresky", "strength": 0.17, "tint": (0.50, 0.66, 1.30), "rot": -108}


PLACES = {"tapri": tapri}


def build(name, spec, reel_dir=None):
    """fill a new Set with a built-in place, or with reels/<id>/place.py when name is `own`; call it after the scene was set up"""
    T = Set(spec.get("seed", 11))
    if name == "own":
        s = importlib.util.spec_from_file_location("own_place", pathlib.Path(reel_dir) / "place.py")
        mod = importlib.util.module_from_spec(s)
        s.loader.exec_module(mod)
        mod.build(T, spec)
    else:
        PLACES[name](T, spec)
    for p in spec.get("props", []):                      # small things a film or a view brings along
        if p["kind"] == "chai":
            chai_glass(T, p["at"], p.get("full", 0.84), kitchen(T), p.get("size", 1.0))
        elif p["kind"] == "jar":
            jar(T, p["at"], kitchen(T), p.get("what", "rusk"), p.get("size", 1.0), p.get("seed", 0))
        elif p["kind"] == "phone":
            T.phone(p["name"], p["at"], p.get("yaw", 0), p.get("tilt", 0))
        else:
            T.model(p["kind"], p["at"], p.get("yaw", 0), p.get("size", 1.0))
    T.done()
    return T
