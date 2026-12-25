"""The three sets a split-flap board can hang in. Everything is built in real metres with the floor at z = 0 and the board above x = 0, y = 0;
the board looks towards negative y. A real board is about three times the size of ours, so a set is scaled by a third around the board."""
import math

import numpy as np

import flap_core as fc

import bpy

SCALE = 1 / 3


class Set:
    def __init__(self, drop: float):
        """drop: how far the floor lies below the centre of the board, real metres"""
        self.root = bpy.data.objects.new("place", None)
        bpy.context.scene.collection.objects.link(self.root)
        self.root.scale = (SCALE,) * 3
        self.root.location = (0, 0, -drop * SCALE)
        self.parts, self.objs, self.drop, self.movers = {}, [], drop, {}
        self.rng = np.random.default_rng(11)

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

    def emit(self, name, color, power, group="house"):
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

    def scan(self, tex, size=2.0, tint=(1, 1, 1), rough=1.0, bump=0.6, metal=0.0, rough_add=0.0):
        """a Poly Haven surface; size: metres one tile covers"""
        m = bpy.data.materials.new(tex)
        m.use_nodes = True
        nt = m.node_tree
        L = nt.links.new
        b = nt.nodes["Principled BSDF"]
        b.inputs["Metallic"].default_value = metal
        c, mp = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1 / size,) * 3
        L(c.outputs["Object"], mp.inputs[0])
        T = {}
        for k in ("diff", "rough", "nor"):
            t = nt.nodes.new("ShaderNodeTexImage")
            t.image = bpy.data.images.load(str(fc.CACHE / "tex" / f"{tex}_{k}_2k.jpg"), check_existing=True)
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

    def surface(self, tex, size=2.0, wear=0.5, wet=0.0, tint=(1, 1, 1), rough=1.0, bump=0.8, rough_add=0.0, tiles=False):
        """a scanned surface that was used: large stains, walked paths, the repeat broken up (not for `tiles`, whose joints must run on), puddles where `wet` > 0"""
        m = self.scan(tex, size, tint, rough, bump, 0.0, rough_add)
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

    # ---- things that drive
    def mover(self, name, start, end, park=False):
        """a part of the set with its own place in the hall: build into it with the same functions, around its own zero point.
        film.json "movers" sends it from start to end; before and after it is out of sight unless `park`"""
        m = Set.__new__(Set)
        m.root = bpy.data.objects.new(name, None)
        bpy.context.scene.collection.objects.link(m.root)
        m.root.parent = self.root
        m.parts, m.objs, m.drop, m.movers, m.rng = {}, [], self.drop, {}, self.rng
        m.way = np.array(start, float), np.array(end, float), park
        m.root.location = start if park else (0, 0, -900)
        self.movers[name] = m
        return m

    def drive(self, spec, t):
        for name, m in self.movers.items():
            a, b, park = m.way
            m.root.location = tuple(a) if park else (0, 0, -900)
            for e in spec.get("movers", []):
                p = (t - fc.when(spec, e["at"])) / e["secs"]
                if e["name"] == name and p >= 0:
                    if p <= 1 or e.get("stay"):
                        m.root.location = tuple(a + (b - a) * fc.ease(p, e.get("ease", "linear")))
                    elif park:
                        m.root.location = tuple(b)

    def case(self, at, rot=0.0, size=1.0, tint=None):
        """a leather suitcase, the plain one of the scan"""
        d, a = 0.575 * size, math.radians(rot)
        at = (at[0] - d * math.cos(a), at[1] - d * math.sin(a), at[2])
        return self.model("vintage_suitcase", at, rot, 1.25 * size, tint=tint, without="_02")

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

    def wave(self, x0, x1, y0, y1, z0, z1, mat, pitch=0.09, amp=0.016):
        """a corrugated sheet running down from z0 at x0 to z1 at x1, ridges along x"""
        n = int(abs(y1 - y0) / pitch * 6)
        v, f = [], []
        for i in range(n + 1):
            y = y0 + (y1 - y0) * i / n
            d = amp * math.sin(2 * math.pi * y / pitch)
            v += [(x0, y, z0 + d), (x1, y, z1 + d)]
        self.add(mat, v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], True)

    def model(self, name, at, rot=0.0, size=1.0, tilt=0.0, tint=None, without=None):
        """a scanned object from Poly Haven standing at a place; tint multiplies its colour,
        `without` drops parts by a piece of their name, for example one with stickers"""
        old = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(fc.CACHE / "models" / name / f"{name}.gltf"))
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

    def rope(self, posts, metal, cloth):
        """posts with a sagging rope between them"""
        for x, y in posts:
            self.tube((x, y, 0), (x, y, 0.025), 0.17, metal, 28)
            self.tube((x, y, 0.025), (x, y, 0.96), 0.022, metal, 18)
            self.ball((x, y, 0.98), 0.040, metal, 16)
        for (xa, ya), (xb, yb) in zip(posts, posts[1:]):
            q = [(xa + (xb - xa) * t, ya + (yb - ya) * t, 0.90 - 0.26 * 4 * t * (1 - t)) for t in np.linspace(0, 1, 13)]
            for a, b in zip(q, q[1:]):
                self.tube(a, b, 0.018, cloth, 10)

    def done(self):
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
                import sys
                P = sys.modules.get("flap_plates") or sys.modules["__main__"]
                o.lightgroup = P.group(mat["group"])
            self.objs.append(o)
        for m in self.movers.values():
            self.objs += m.done()
        self.parts = {}
        return self.objs


# ---------------------------------------------------------------- an airport hall late at night
def airport(spec, T):
    P = T["hall"].get("place", {})
    S = Set(P.get("drop", 3.5))
    floor = S.mat("floor", (0.045, 0.048, 0.054), 0.16, 0, 0.09, 0.6)
    steel = S.mat("steel", (0.20, 0.21, 0.23), 0.35, 1.0, 0.1)
    dark = S.mat("dark", (0.022, 0.024, 0.028), 0.5, 0, 0.1)
    leather = S.scan("brown_leather", 0.8, (0.10, 0.10, 0.11), 0.9)
    wall = S.scan("concrete_wall_004", 3.0, (0.30, 0.32, 0.35))
    cool = S.emit("cool", (0.62, 0.83, 1.0), P.get("strips", 9.0))
    warm = S.emit("warm", (1.0, 0.56, 0.22), P.get("lamp", 60.0))
    X = 13
    S.quad([(-40, -30, 0), (40, -30, 0), (40, 12, 0), (-40, 12, 0)], floor)
    joint = S.mat("joint", (0.008, 0.008, 0.009), 0.6)
    for x in np.arange(-24, 24.1, 1.5):
        S.box((x, -9, 0.0005), (0.006, 42, 0.001), joint)
    for y in np.arange(-24, 12, 1.5):
        S.box((0, y, 0.0005), (48, 0.006, 0.001), joint)
    # glass front towards the apron
    for x in np.arange(-24, 24.1, 2.0):
        S.box((x, 12, 3.6), (0.07, 0.20, 7.2), steel)
    for z in (0.12, 2.5, 4.9, 7.1):
        S.box((0, 12, z), (48, 0.14, 0.09), steel)
    # ceiling with a few strips left on for the night
    S.box((0, -8, 7.4), (60, 42, 0.2), dark)
    for x in np.arange(-24, 24.1, 1.0):
        S.box((x, -8, 7.05), (0.07, 40, 0.30), dark)
    for i, x in enumerate(np.arange(-10.5, 11, 3.0)):
        for j, y in enumerate(np.arange(-19, 11, 4.0)):
            if fc.h01("strip", i, j) < P.get("on", 0.42):
                S.box((x, y, 6.86), (0.10, 2.8, 0.05), cool)
    for x in (-7.2, 7.2):
        for y in (-13, -5, 3, 10):
            S.tube((x, y, 0), (x, y, 7.3), 0.36, wall, 40)
            S.tube((x, y, 0), (x, y, 0.16), 0.385, steel, 40)
    # beam seating, empty
    def seats(x0, y, n, turn):
        s = 1 if turn == 0 else -1
        S.box((x0 + (n - 1) * 0.30, y, 0.33), (n * 0.60, 0.07, 0.07), steel)
        for i in (0, n // 2, n - 1):
            S.box((x0 + i * 0.6 + 0.3 - 0.3, y, 0.17), (0.05, 0.5, 0.03), steel)
            S.box((x0 + i * 0.6, y, 0.17), (0.05, 0.05, 0.34), steel)
        for i in range(n):
            x = x0 + i * 0.6
            S.box((x, y - 0.06 * s, 0.43), (0.53, 0.50, 0.06), leather)
            v = [(x - 0.265, y + s * 0.19, 0.46), (x + 0.265, y + s * 0.19, 0.46), (x + 0.265, y + s * 0.31, 0.92), (x - 0.265, y + s * 0.31, 0.92)]
            w = [(a, b + s * 0.05, c) for a, b, c in v]
            S.add(leather, v + w, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)])
            S.box((x - 0.30, y, 0.62), (0.035, 0.40, 0.03), steel)
            S.box((x - 0.30, y + 0.1, 0.5), (0.03, 0.04, 0.25), steel)
    for y in (4.6, 7.6, 10.0):
        seats(-5.6, y, 6, 0)
        seats(1.7, y, 7, 0)
        seats(-5.6, y + 0.75, 6, 1)
        seats(1.7, y + 0.75, 7, 1)
    # one closed desk with the only warm lamp
    wood = S.scan("american_walnut_veneer", 1.2, (0.8, 0.75, 0.7))
    lx, ly = P.get("desk", [4.3, 2.2])
    S.box((lx, ly, 0.53), (1.9, 0.7, 1.06), wood)
    S.box((lx, ly, 1.08), (2.0, 0.8, 0.04), dark)
    S.tube((lx - 0.5, ly, 1.10), (lx - 0.5, ly, 1.46), 0.012, steel)
    S.tube((lx - 0.5, ly, 1.42), (lx - 0.5, ly, 1.62), 0.17, S.mat("shade", (0.35, 0.24, 0.12), 0.6), 28, 0.10)
    S.ball((lx - 0.5, ly, 1.44), 0.055, warm)
    S.model("potted_plant_04", (-6.4, 1.6, 0), 0, 1.4)
    # outside: wet apron, a parked aircraft without a name, runway and city lights
    S.quad([(-300, 12.4, -0.6), (300, 12.4, -0.6), (300, 700, -0.6), (-300, 700, -0.6)], S.mat("apron", (0.02, 0.021, 0.024), 0.22, 0, 0.12))
    white = S.mat("hull", (0.75, 0.78, 0.82), 0.3)
    wash = S.emit("wash", (0.80, 0.90, 1.0), 26)
    ax, ay, az = P.get("plane", [-9, 34, 3.3])
    S.tube((ax - 15, ay, az), (ax + 11, ay, az), 1.95, white, 40)
    S.ball((ax + 11, ay, az), 1.95, white, 40)
    S.tube((ax - 15, ay, az), (ax - 23, ay, az + 1.0), 1.95, white, 40, 0.3)
    S.quad([(ax - 16, ay, az + 1.6), (ax - 21, ay, az + 7.6), (ax - 23.5, ay, az + 7.6), (ax - 22.5, ay, az + 1.4)], white)
    S.quad([(ax - 2, ay - 1.5, az - 1.0), (ax - 8, ay - 15, az - 0.2), (ax - 10, ay - 15, az - 0.2), (ax - 8, ay - 1.5, az - 1.0)], white)
    S.tube((ax - 3.5, ay - 5.5, az - 1.9), (ax - 7.0, ay - 5.5, az - 1.8), 0.95, white, 30)
    S.box((ax - 4, ay - 14, 12), (9, 0.5, 1.2), wash)
    S.box((ax + 9, ay - 12, 12), (5, 0.5, 1.2), wash)
    port = S.emit("port", (1.0, 0.78, 0.5), 5)
    for i in range(38):
        if fc.h01("port", i) < 0.8:
            S.box((ax - 12 + i * 0.58, ay - 1.90, az + 0.45), (0.22, 0.04, 0.32), port)
    blue, amber, flood, red = S.emit("blue", (0.05, 0.16, 1.0), 260), S.emit("amber", (1.0, 0.42, 0.06), 160), S.emit("flood", (0.85, 0.93, 1.0), 520), S.emit("red", (1.0, 0.03, 0.02), 240)
    for i in range(46):
        S.ball((-70 + i * 3.4, 62 + 10 * (i % 2), -0.3), 0.10, blue, 8)
    for i in range(70):
        a = S.rng.uniform(-150, 150)
        S.ball((a, 240 + S.rng.uniform(-40, 60), S.rng.uniform(1, 16)), 0.34, amber if S.rng.random() < 0.6 else flood, 8)
    for x in (-52, -16, 24, 60):
        S.tube((x, 90, 0), (x, 90, 17), 0.15, dark)
        for d in (-1.0, 0, 1.0):
            S.box((x + d, 89.8, 17), (0.6, 0.2, 0.45), flood)
    S.ball((ax - 22.3, ay, az + 8.0), 0.10, red, 10)
    return S


# ---------------------------------------------------------------- an Indian junction, early morning
def railway(spec, T):
    P = T["hall"].get("place", {})
    S = Set(P.get("drop", 3.5))
    stone = S.surface("worn_tile_floor", 3.2, 0.75, P.get("wet", 0.35), (1.9, 1.62, 1.30), 0.95, 1.0, tiles=True)
    cream, maroon = S.scan("painted_plaster_wall", 1.6, tuple(P.get("cream", (1.0, 0.86, 0.60)))), S.mat("maroon", tuple(P.get("band", (0.20, 0.028, 0.022))), 0.45, 0, 0.14)
    iron = S.mat("iron", tuple(P.get("iron", (0.11, 0.17, 0.16))), 0.5, 0.0, 0.15)
    rust = S.scan("rusty_corrugated_iron", 2.0, (0.75, 0.68, 0.62))
    yellow = S.mat("yellow", (0.62, 0.40, 0.05), 0.55, 0, 0.12)
    S.lamp_mat = S.emit("platform lamp", (1.0, 0.62, 0.26), P.get("lamps", 22.0))
    dark = S.mat("dark", (0.02, 0.02, 0.02), 0.6)
    Y0, Y1 = -26, 46
    S.quad([(-7.5, Y0, 0), (4.2, Y0, 0), (4.2, Y1, 0), (-7.5, Y1, 0)], stone)
    S.box((4.12, (Y0 + Y1) / 2, -0.55), (0.35, Y1 - Y0, 1.1), stone)
    S.box((3.55, (Y0 + Y1) / 2, 0.002), (0.34, Y1 - Y0, 0.004), yellow)
    joint = S.mat("joint", (0.10, 0.085, 0.07), 0.9)
    # the station building on the left
    S.box((-7.7, 10, 2.2), (0.3, 72, 4.4), cream)
    S.box((-7.53, 10, 0.7), (0.03, 72, 1.4), maroon)
    for y in np.arange(-22, 44, 5.5):
        S.box((-7.5, y, 1.25), (0.08, 1.3, 2.5), iron)
        S.box((-7.46, y, 1.25), (0.05, 1.1, 2.3), dark)
        S.box((-7.45, y + 2.6, 1.9), (0.08, 1.1, 1.2), iron)
        for k in range(6):
            S.box((-7.40, y + 2.15 + 0.18 * k, 1.9), (0.02, 0.02, 1.1), dark)
    # iron columns, trusses and the roof
    ridge, eave = 6.3, 4.7
    for y in np.arange(Y0 + 1.5, Y1, 5.0):
        for x in (-3.9, 2.7):
            S.tube((x, y, 0), (x, y, 1.35), 0.125, maroon, 24)
            S.tube((x, y, 1.35), (x, y, 1.40), 0.15, iron, 24)
            S.tube((x, y, 1.40), (x, y, 4.6), 0.105, cream, 24)
            S.box((x, y, 0.12), (0.46, 0.46, 0.24), cream)
            for s in (-1, 1):
                S.tube((x, y, 3.7), (x + s * 0.8, y, 4.62), 0.03, iron, 8)
                S.tube((x, y, 3.7), (x, y + s * 0.8, 4.62), 0.03, iron, 8)
        S.box((-0.6, y, 4.66), (13.4, 0.07, 0.09), iron)
        S.tube((-7.3, y, eave), (-0.6, y, ridge), 0.045, iron, 8)
        S.tube((-0.6, y, ridge), (6.1, y, eave), 0.045, iron, 8)
        pts = np.linspace(-6.2, 5.0, 9)
        for i, x in enumerate(pts):
            z = eave + (ridge - eave) * (1 - abs(x + 0.6) / 6.7)
            S.tube((x, y, 4.68), (x, y, z), 0.022, iron, 6)
            if i < 8:
                x2 = pts[i + 1]
                z2 = eave + (ridge - eave) * (1 - abs(x2 + 0.6) / 6.7)
                S.tube((x, y, 4.68), (x2, y, z2), 0.02, iron, 6) if x < -0.6 else S.tube((x2, y, 4.68), (x, y, z), 0.02, iron, 6)
    for x in np.arange(-6.9, 6, 1.1):
        z = eave + (ridge - eave) * (1 - abs(x + 0.6) / 6.7) + 0.05
        S.box((x, 10, z), (0.06, 72, 0.08), iron)
    k = 0
    for y in np.arange(Y0, Y1, 1.0):         # sheets, now and then one is missing or clear and the sun falls through
        for a, b, s in ((-0.6, -7.6, 0), (-0.6, 6.6, 1)):
            k += 1
            if fc.h01("sheet", k) > P.get("holes", 0.13):
                S.wave(a, b, y, y + 1.03, ridge + 0.12, eave + 0.02, rust)
    for y in np.arange(-9, 40, 5.0):
        S.model("ceiling_fan", (-0.6 + 0.0, y + 2.2, 4.62), 40 * y, 1.15)
    for i, y in enumerate((3.4, 8.2, 14, 20)):
        S.model("painted_wooden_bench", (-5.6 if i % 2 else 1.4, y, 0), 90 if i % 2 else -90, 1.25, tint=(0.16, 0.30, 0.24))
    S.model("hand_truck", (-4.9, 5.6, 0), 200, 1.1)
    for i, (x, y) in enumerate(((-2.2, 11.4), (-2.7, 11.9), (-2.3, 11.7))):
        S.model("wooden_crate_01", (x, y, 0.0 if i < 2 else 0.55), 20 * i, 1.0)
    # left luggage beside the near bench: somebody is waiting for a train
    for (x, y, z, r, k) in ((1.05, 2.05, 0, 12, 1.0), (1.55, 1.75, 0, -20, 0.85), (-4.6, 3.6, 0, 70, 1.0)):
        S.case((x, y, z), r, k, (0.95, 0.72, 0.5) if k == 1.0 else (0.5, 0.5, 0.45))
    for y in np.arange(-6, 40, 5.0):             # round lamps under the roof, still burning
        for x in (-3.9, 2.7):
            S.tube((x + 0.35, y + 2.5, 4.6), (x + 0.35, y + 2.5, 3.75), 0.012, iron, 8)
            S.tube((x + 0.35, y + 2.5, 3.76), (x + 0.35, y + 2.5, 3.62), 0.05, iron, 24, 0.23)
            S.ball((x + 0.35, y + 2.5, 3.60), 0.075, S.lamp_mat, 14)
    # tracks and a plain blue coach on the far line
    S.quad([(4.2, Y0, -1.05), (30, Y0, -1.05), (30, 90, -1.05), (4.2, 90, -1.05)], S.scan("concrete_floor_worn_001", 1.2, (0.42, 0.36, 0.30), 1.0, 2.0))
    rail = S.mat("rail", (0.35, 0.30, 0.26), 0.25, 1.0)
    for x0 in (5.1, 9.6):
        for dx in (0, 1.67):
            S.box((x0 + dx, 30, -0.92), (0.07, 120, 0.15), rail)
        for y in np.arange(Y0, 60, 0.65):
            S.box((x0 + 0.83, y, -1.02), (2.6, 0.22, 0.12), joint)
    if P.get("train", True):                     # "movers": [{"name": "train", ...}] sends it along the near track
        m = S.mover("train", P.get("train_from", (6.0, 66, 0)), P.get("train_to", (6.0, -70, 0)))
        body, band, glass = S.mat("tbody", tuple(P.get("coach", (0.030, 0.085, 0.24))), 0.3, 0, 0.1), S.mat("tband", (0.50, 0.46, 0.36), 0.35, 0, 0.1), S.emit("train window", (1.0, 0.72, 0.38), 5.5, "train")
        head = S.emit("train head", (1.0, 0.86, 0.62), 60.0, "train")
        m.box((0, -7.43, 2.15), (2.1, 0.05, 0.75), dark)
        m.box((0, -7.45, 0.75), (2.5, 0.10, 0.16), S.mat("buffer", (0.45, 0.05, 0.03), 0.4))
        for x in (-0.95, 0.95):
            m.ball((x, -7.46, 1.25), 0.11, head, 14)
        m.ball((0, -7.46, 2.80), 0.10, head, 14)
        for c in range(4):
            y = c * 15.5
            m.box((0, y, 1.45), (2.8, 14.8, 2.9), body)
            m.box((0, y, 1.80), (2.84, 14.82, 0.95), band)
            m.box((0, y, 3.0), (2.5, 14.6, 0.35), dark)
            m.box((0, y, -0.45), (2.2, 13.8, 0.8), dark)
            for i in range(11):
                m.box((-1.42, y - 6.3 + i * 1.26, 1.86), (0.04, 0.80, 0.62), glass)
    coach = S.mat("coach", tuple(P.get("coach", (0.030, 0.085, 0.24))), 0.35, 0, 0.12)
    light = S.mat("coachband", (0.45, 0.50, 0.52), 0.4, 0, 0.1)
    for c in range(3):
        y = P.get("coach_at", 3.0) + c * 21
        S.box((10.4, y + 10, 1.35), (2.9, 20, 2.7), coach)
        S.box((10.4, y + 10, 1.75), (2.94, 20.02, 0.85), light)
        S.box((10.4, y + 10, 2.85), (2.6, 19.8, 0.35), S.mat("roofc", (0.25, 0.25, 0.25), 0.6))
        for i in range(17):
            S.box((8.92, y + 1.4 + i * 1.08, 1.78), (0.05, 0.72, 0.62), dark)
        for i in (0, 1):
            S.box((8.93, y + 0.5 + i * 19, 1.1), (0.05, 0.7, 1.9), dark)
    # what stands behind the tracks
    S.box((22, 30, 1.0), (0.3, 130, 3.0), S.scan("painted_plaster_wall", 3, (0.8, 0.62, 0.45)))
    leaf = S.mat("leaf", (0.055, 0.075, 0.022), 0.7)
    for i in range(26):                          # trees: a cloud of small leaf balls each, no smooth globe
        cx, cy, cz, r = 25 + S.rng.uniform(0, 12), S.rng.uniform(-20, 95), S.rng.uniform(3.5, 7), S.rng.uniform(1.8, 3.4)
        S.tube((cx, cy, -1), (cx, cy, cz), 0.22, dark, 8)
        for _ in range(46):
            d = S.rng.normal(0, 1, 3)
            d *= r * S.rng.uniform(0.55, 1.05) / np.linalg.norm(d)
            S.ball((cx + d[0], cy + d[1], cz + d[2] * 0.75), S.rng.uniform(0.35, 0.85), leaf, 6, 0.8)
    return S


# ---------------------------------------------------------------- a mid-century terminal on the last evening of the year
def terminal(spec, T):
    P = T["hall"].get("place", {})
    S = Set(P.get("drop", 3.5))
    terrazzo = S.surface("terrazzo_tiles", 2.4, 0.55, 0.0, (0.72, 0.62, 0.50), 0.55, 0.3, 0.02, tiles=True)
    walnut = S.scan("american_walnut_veneer", 1.4, (0.95, 0.72, 0.52), 0.8)
    brass = S.mat("brass", (0.72, 0.46, 0.17), 0.24, 1.0, 0.09)
    red = S.scan("dirty_carpet", 1.2, (0.55, 0.05, 0.06), 1.0)
    ceiling = S.mat("ceiling", (0.42, 0.34, 0.24), 0.75)
    globe = S.emit("globe", (1.0, 0.66, 0.34), P.get("globes", 11.0))
    S.quad([(-22, -26, 0), (22, -26, 0), (22, 13, 0), (-22, 13, 0)], terrazzo)
    for x in np.arange(-21, 22, 1.8):
        S.box((x, -6, 0.0006), (0.010, 40, 0.0012), brass)
    for y in np.arange(-25, 13, 1.8):
        S.box((0, y, 0.0006), (44, 0.010, 0.0012), brass)
    S.box((0, 6.6, 0.006), (9.5, 4.6, 0.012), red)
    # window wall with thin brass mullions, the city behind it
    for x in np.arange(-21.6, 22, 2.4):
        S.box((x, 13, 3.6), (0.06, 0.26, 7.2), brass)
    for z in (0.35, 3.0, 5.6):
        S.box((0, 13, z), (44, 0.12, 0.06), brass)
    S.box((0, 13, 0.15), (44, 0.3, 0.3), walnut)
    S.box((0, -6, 7.3), (46, 40, 0.2), ceiling)
    for x in np.arange(-21, 22, 1.2):          # coffered slats
        S.box((x, -6, 7.05), (0.10, 40, 0.34), walnut)
    for x in (-8.5, 8.5):
        for y in (-12, -4, 4, 11):
            S.tube((x, y, 0), (x, y, 7.2), 0.23, brass, 40, 0.34)
    # slatted walnut side walls
    for s in (-1, 1):
        S.box((s * 14, -6, 3.6), (0.2, 38, 7.2), walnut)
        for y in np.arange(-24, 12.5, 0.34):
            S.box((s * 13.86, y, 3.6), (0.09, 0.11, 7.2), walnut)
    # opal globes on brass rods in loose groups
    for (gx, gy) in ((-4.8, 4.5), (4.8, 6.0), (0.4, 9.5), (-6.2, -6), (6.0, -8), (-0.5, -12)):
        for i in range(5):
            a = i * 2.51 + gx
            x, y, z = gx + 0.75 * math.cos(a), gy + 0.75 * math.sin(a), 5.7 - 0.42 * i + 0.3
            S.tube((x, y, z), (x, y, 7.1), 0.010, brass, 8)
            S.ball((x, y, z - 0.19), 0.19, globe, 28)
            S.tube((x, y, z - 0.02), (x, y, z + 0.05), 0.05, brass, 16)
    for (x, y, r) in ((-3.4, 5.4, 150), (-1.5, 5.1, 185), (1.7, 5.3, 172), (3.5, 5.6, 205), (-3.2, 8.2, 20), (-1.2, 8.4, -8), (1.6, 8.3, 10), (3.4, 8.0, -28)):
        S.model("mid_century_lounge_chair", (x, y, 0.012), r, 1.12)
    for (x, y) in ((0.1, 5.5), (0.2, 8.0)):
        S.model("side_table_01", (x, y, 0.012), 10, 1.0)
    # the floor below the board: a runner, a rope line, a trolley somebody left, a case
    S.box((0, 0.6, 0.006), (4.4, 6.0, 0.012), red)
    for s in (-1, 1):
        S.box((s * 2.12, 0.6, 0.0075), (0.05, 6.0, 0.012), brass)
        S.rope([(s * 2.6, -1.8), (s * 2.6, 0.2), (s * 2.6, 2.2), (s * 3.9, 3.3)], brass, S.mat("ropecloth", (0.16, 0.012, 0.016), 0.8))
    S.case((1.35, 1.7, 0.012), 24)
    S.case((1.75, 2.25, 0.012), -12, 0.8, (0.9, 0.5, 0.36))
    S.model("potted_plant_04", (-3.6, 3.4, 0), 20, 1.6)
    S.model("potted_plant_01", (6.6, 9.8, 0), 40, 3.0)
    S.model("potted_plant_01", (-6.8, 9.6, 0), 140, 3.2)
    # the city: towers of small warm and cold windows, far enough to turn into discs of light
    towers = S.mat("towers", (0.012, 0.014, 0.022), 0.6)
    lit = [S.emit("w0", (1.0, 0.62, 0.28), 6.5, "city"), S.emit("w1", (1.0, 0.80, 0.55), 5, "city"), S.emit("w2", (0.55, 0.75, 1.0), 5, "city"), S.emit("w3", (1.0, 0.20, 0.12), 10, "city")]
    x = -95.0
    i = 0
    while x < 95:
        i += 1
        w, h, y = S.rng.uniform(6, 13), S.rng.uniform(10, 46), S.rng.uniform(70, 120)
        S.box((x + w / 2, y, h / 2 - 12), (w, 8, h), towers)
        for zz in np.arange(-10, h - 13, 1.05):
            for xx in np.arange(x + 0.5, x + w - 0.4, 0.8):
                if S.rng.random() < 0.34:
                    S.box((xx, y - 4.05, zz), (0.34, 0.05, 0.46), lit[int(S.rng.choice(4, p=[0.52, 0.27, 0.18, 0.03]))])
        x += w + S.rng.uniform(0, 5)
    for k in range(60):
        S.ball((S.rng.uniform(-60, 60), S.rng.uniform(30, 62), -9), 0.16, lit[int(S.rng.choice(4, p=[0.6, 0.2, 0.05, 0.15]))], 8)
    return S


# ---------------------------------------------------------------- a tall concrete hall for walls of flaps and giant modules
def gallery(spec, T):
    P = T["hall"].get("place", {})
    S = Set(P.get("drop", 3.4))
    W, top, back = P.get("width", 8.0), P.get("height", 9.0), P.get("back", 3.2)
    floor = S.surface("hangar_concrete_floor", 3.4, 0.6, P.get("wet", 0.55), (2.6, 2.6, 2.7), 0.62, 0.5)
    wall = S.surface("concrete_wall_004", 3.2, 0.55, 0.0, (0.62, 0.63, 0.66))
    dark = S.mat("dark", (0.020, 0.021, 0.024), 0.5, 0, 0.1)
    steel = S.mat("steel", (0.24, 0.24, 0.25), 0.34, 1.0, 0.1)
    S.floor(-30, 30, -26, back + 26, floor)
    # the wall behind the board stops short of the floor hall on both sides, so the eye can go round it
    S.box((0, back + 0.25, top / 2), (W * 1.15, 0.5, top), wall)
    wash = S.emit("wash", (1.0, 0.70, 0.40), P.get("wash", 16.0), "wash")
    S.box((0, back - 0.42, 0.10), (W * 1.05, 0.16, 0.10), dark)
    S.box((0, back - 0.40, 0.155), (W * 1.0, 0.05, 0.015), wash)
    for x in (-1, 1):                            # columns running away on both sides
        for i, y in enumerate(np.arange(-14, back + 24, 4.6)):
            S.box((x * (W + 0.6), y, top / 2), (0.75, 0.75, top), wall)
    S.box((0, 4, top + 0.2), (60, 62, 0.4), dark)
    for y in np.arange(-18, back + 24, 2.3):
        S.box((0, y, top - 0.25), (60, 0.30, 0.55), wall)
    cool = S.emit("tube", (0.66, 0.84, 1.0), P.get("tubes", 16.0))
    for x in (-(W + 3.4), W + 3.4):              # tubes in the side aisles only: depth without light on the board
        for y in np.arange(-13, back + 24, 4.6):
            S.box((x, y, top - 1.3), (0.10, 2.6, 0.07), cool)
    for x in (-13.5, 13.5):
        S.box((x, 4, top / 2), (0.4, 62, top), wall)
    S.box((0, back + 25, top / 2), (30, 0.4, top), wall)
    door = S.emit("door", (1.0, 0.58, 0.26), P.get("door", 9.0), "door")
    for x in (-(W + 2.8), W + 2.8):              # a lit door at the end of each aisle
        S.box((x, back + 24.7, 1.35), (2.4, 0.08, 2.7), door)
    for x in (-1, 1):                            # a bench each side, a rope in front of the wall
        S.box((x * 2.6, -0.4, 0.43), (1.9, 0.46, 0.07), S.scan("american_walnut_veneer", 1.2, (0.8, 0.7, 0.6)))
        for d in (-0.8, 0.8):
            S.box((x * 2.6 + d, -0.4, 0.20), (0.05, 0.40, 0.40), steel)
    S.rope([(x, 1.7) for x in np.linspace(-3.6, 3.6, 5)], steel, S.mat("ropecloth", (0.02, 0.02, 0.022), 0.8))
    return S


PLACES = {"gallery": gallery, "airport": airport, "railway": railway, "terminal": terminal}
