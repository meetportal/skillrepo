"""Things and rooms of a chat-story in Blender: phones, message slabs, paper envelopes, a small vault, scans, lamps. Real metres, table top at z = 0.
A film may bring its own rooms and props in reels/<id>/place.py: `def <room>(S)` builds a room, `def prop_<kind>(S, a)` returns an object."""
import math
import pathlib
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import chat_core as cc  # noqa: E402
import chat_ui as ui  # noqa: E402

BOXF = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]


def col(c):
    return tuple(float(x) for x in (ui.lin(ui.rgb(c)) if isinstance(c, str) else c))


def node(nt, kind, **inputs):
    n = nt.nodes.new(kind)
    for k, v in inputs.items():
        if k.startswith("_"):
            setattr(n, k[1:], v)
        else:
            n.inputs[k].default_value = v
    return n


def rrect(w, h, r, seg=10):
    P = []
    for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            P.append((sx * (w / 2 - r) + r * math.cos(a), sy * (h / 2 - r) + r * math.sin(a)))
    return P


class Set:
    """the building kit of a room"""

    def __init__(self, spec):
        self.spec = spec
        self.sc = bpy.context.scene
        self.mats, self.phones, self.actors, self.kits = {}, {}, {}, {}

    # ---- light layers
    def group(self, name):
        vl = self.sc.view_layers[0]
        if name not in vl.lightgroups:
            vl.lightgroups.add(name=name)
        return name

    def lamp(self, name, at, to, size=0.1, power=5.0, color="#FFE2B8", kind="AREA", spread=180, blend=0.4, angle=50, key=None):
        """a light that can be dimmed and coloured later by its name (several lamps may share a layer with key=)"""
        d = bpy.data.lights.new(name, kind)
        d.energy, d.color = power, col(color)
        if kind == "AREA":
            sx, sy = size if isinstance(size, (tuple, list)) else (size, size)
            d.shape = "ELLIPSE" if not isinstance(size, (tuple, list)) else "RECTANGLE"
            d.size, d.size_y, d.spread = sx, sy, math.radians(spread)
        elif kind == "SPOT":
            d.shadow_soft_size, d.spot_size, d.spot_blend = size, math.radians(angle), blend
        else:
            d.shadow_soft_size = size
        o = bpy.data.objects.new(name, d)
        o.lightgroup = self.group(key or name)
        o.location = at
        o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
        o.visible_camera = False
        self.sc.collection.objects.link(o)
        return o

    def sky(self, hdri, strength=1.0, rot=0.0, tint=(1, 1, 1), key="sky", see=None):
        w = bpy.data.worlds.new("w")
        self.sc.world = w
        w.use_nodes = True
        nt = w.node_tree
        bg = nt.nodes["Background"]
        if hdri:
            env = node(nt, "ShaderNodeTexEnvironment", _image=bpy.data.images.load(str(cc.CACHE / "hdri" / f"{hdri}.hdr"), check_existing=True))
            mp, co = nt.nodes.new("ShaderNodeMapping"), nt.nodes.new("ShaderNodeTexCoord")
            mp.inputs["Rotation"].default_value = (0, 0, math.radians(rot))
            nt.links.new(co.outputs["Generated"], mp.inputs[0])
            nt.links.new(mp.outputs[0], env.inputs[0])
            mul = node(nt, "ShaderNodeMix", _data_type="RGBA", _blend_type="MULTIPLY")
            mul.inputs["Factor"].default_value = 1
            mul.inputs["B"].default_value = (*tint, 1)
            nt.links.new(env.outputs[0], mul.inputs["A"])
            nt.links.new(mul.outputs["Result"], bg.inputs[0])
        else:
            bg.inputs[0].default_value = (*tint, 1)
        bg.inputs[1].default_value = strength
        w.lightgroup = self.group(key)

    # ---- materials
    def paint(self, name, color, rough=0.5, metal=0.0, spec=0.5, coat=0.0, bump=0.0, bump_scale=300, wear=0.08, sub=0.0, trans=0.0, mottle=0.0):
        """a plain material with uneven gloss, so nothing looks poured from a computer"""
        if name in self.mats:
            return self.mats[name]
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        b = nt.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*col(color), 1)
        b.inputs["Metallic"].default_value = metal
        b.inputs["Specular IOR Level"].default_value = spec
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.08
        b.inputs["Subsurface Weight"].default_value = sub
        b.inputs["Subsurface Scale"].default_value = 0.004
        b.inputs["Transmission Weight"].default_value = trans
        co = node(nt, "ShaderNodeTexCoord").outputs["Object"]
        n = node(nt, "ShaderNodeTexNoise", Scale=38, Detail=2, Roughness=0.6)
        nt.links.new(co, n.inputs["Vector"])
        r = node(nt, "ShaderNodeMapRange", **{"From Min": 0.3, "From Max": 0.7, "To Min": max(0.02, rough - wear), "To Max": min(1, rough + wear)})
        nt.links.new(n.outputs[0], r.inputs["Value"])
        nt.links.new(r.outputs[0], b.inputs["Roughness"])
        if mottle:                   # fibres and stains: paper is never one colour
            q = node(nt, "ShaderNodeTexNoise", Scale=85, Detail=5, Roughness=0.72)
            nt.links.new(co, q.inputs["Vector"])
            w = node(nt, "ShaderNodeMapRange", **{"From Min": 0.3, "From Max": 0.7, "To Min": 1 - mottle, "To Max": 1 + mottle * 0.4})
            nt.links.new(q.outputs[0], w.inputs["Value"])
            v = node(nt, "ShaderNodeVectorMath", _operation="SCALE")
            v.inputs[0].default_value = col(color)
            nt.links.new(w.outputs[0], v.inputs["Scale"])
            nt.links.new(v.outputs[0], b.inputs["Base Color"])
        if bump:
            f = node(nt, "ShaderNodeTexNoise", Scale=bump_scale, Detail=1, Roughness=0.6)
            nt.links.new(co, f.inputs["Vector"])
            bp = node(nt, "ShaderNodeBump", Strength=bump, Distance=0.0004)
            nt.links.new(f.outputs[0], bp.inputs["Height"])
            nt.links.new(bp.outputs[0], b.inputs["Normal"])
        self.mats[name] = m
        return m

    def scan(self, name, tex, tile=0.6, tint=(1, 1, 1), gloss=0.0, bump=0.5, coat=0.0, turn=0, flat=False):
        """a Poly Haven scan laid flat over a thing by its place in the room; `tile` metres per repeat, gloss lowers the roughness;
        flat=True looks up the scan once from above (half the cost) and is right for table tops and floors"""
        if name in self.mats:
            return self.mats[name]
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        L = nt.links.new
        b = nt.nodes["Principled BSDF"]
        co = node(nt, "ShaderNodeTexCoord").outputs["Object"]
        mp = node(nt, "ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1 / tile,) * 3
        mp.inputs["Rotation"].default_value = (0, 0, math.radians(turn))
        L(co, mp.inputs["Vector"])
        socks = {}
        for kind in ("diff", "rough", "nor"):
            p = cc.CACHE / "tex" / f"{tex}_{kind}.jpg"
            if not p.exists():
                continue
            im = bpy.data.images.load(str(p), check_existing=True)
            if kind != "diff":
                im.colorspace_settings.name = "Non-Color"
            t = node(nt, "ShaderNodeTexImage", _image=im, _projection="FLAT" if flat else "BOX", _projection_blend=0.0 if flat else 0.2)
            L(mp.outputs[0], t.inputs["Vector"])
            socks[kind] = t.outputs["Color"]
        mul = node(nt, "ShaderNodeMix", _data_type="RGBA", _blend_type="MULTIPLY")
        mul.inputs["Factor"].default_value = 1
        mul.inputs["B"].default_value = (*tint, 1)
        L(socks["diff"], mul.inputs["A"])
        big = node(nt, "ShaderNodeTexNoise", Scale=5.0, Detail=2, Roughness=0.6)        # wide stains, so the repeat never shows
        L(co, big.inputs["Vector"])
        st = node(nt, "ShaderNodeMapRange", **{"From Min": 0.3, "From Max": 0.7, "To Min": 0.72, "To Max": 1.12})
        L(big.outputs[0], st.inputs["Value"])
        m2 = node(nt, "ShaderNodeMix", _data_type="RGBA", _blend_type="MULTIPLY")
        m2.inputs["Factor"].default_value = 1
        L(mul.outputs["Result"], m2.inputs["A"])
        cmb = node(nt, "ShaderNodeCombineColor")
        for i in range(3):
            L(st.outputs[0], cmb.inputs[i])
        L(cmb.outputs[0], m2.inputs["B"])
        L(m2.outputs["Result"], b.inputs["Base Color"])
        if "rough" in socks:
            r = node(nt, "ShaderNodeMapRange", **{"From Min": 0, "From Max": 1, "To Min": 0.05, "To Max": max(0.1, 1 - gloss)})
            L(socks["rough"], r.inputs["Value"])
            L(r.outputs[0], b.inputs["Roughness"])
        if "nor" in socks:
            nm = node(nt, "ShaderNodeNormalMap", Strength=bump)
            L(socks["nor"], nm.inputs["Color"])
            fine = node(nt, "ShaderNodeTexNoise", Scale=900, Detail=0)
            L(co, fine.inputs["Vector"])
            bp = node(nt, "ShaderNodeBump", Strength=0.10, Distance=0.0003)
            L(fine.outputs[0], bp.inputs["Height"])
            L(nm.outputs[0], bp.inputs["Normal"])
            L(bp.outputs[0], b.inputs["Normal"])
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.12
        self.mats[name] = m
        return m

    def glow(self, name, color, strength, key=None, seen=True):
        """a surface that gives light, on its own light layer (set the layer on the object with S.on)"""
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.clear()
        e = node(nt, "ShaderNodeEmission", Strength=strength)
        e.inputs["Color"].default_value = (*col(color), 1)
        o = node(nt, "ShaderNodeOutputMaterial")
        nt.links.new(e.outputs[0], o.inputs[0])
        self.mats[name] = m
        return m

    def on(self, o, key):
        o.lightgroup = self.group(key)
        return o

    def image_mat(self, name, png, rough=0.35, coat=0.3, glow=0.0, sub=0.0):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        b = nt.nodes["Principled BSDF"]
        t = node(nt, "ShaderNodeTexImage", _image=bpy.data.images.load(str(png), check_existing=False), _extension="EXTEND")
        uv = node(nt, "ShaderNodeUVMap")
        nt.links.new(uv.outputs[0], t.inputs["Vector"])
        nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
        b.inputs["Roughness"].default_value = rough
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.10
        if glow:
            nt.links.new(t.outputs["Color"], b.inputs["Emission Color"])
            b.inputs["Emission Strength"].default_value = glow
        self.mats[name] = m
        return m

    # ---- shapes
    def mesh(self, name, V, F, mat, smooth=False, bevel=0.0, seg=3, at=None, turn=None, parent=None, uv=None):
        me = bpy.data.meshes.new(name)
        me.from_pydata([tuple(map(float, v)) for v in V], [], F)
        for m in mat if isinstance(mat, (list, tuple)) else [mat]:
            me.materials.append(m)
        if uv:
            l = me.uv_layers.new(name="UVMap")
            for lp in me.loops:
                l.data[lp.index].uv = uv(V[lp.vertex_index])
        o = bpy.data.objects.new(name, me)
        self.sc.collection.objects.link(o)
        if smooth or bevel:
            me.shade_smooth()
            me.set_sharp_from_angle(angle=math.radians(35))
        if bevel:
            b = o.modifiers.new("b", "BEVEL")
            b.width, b.segments, b.limit_method = bevel, seg, "ANGLE"
            b.harden_normals = True
        if at is not None:
            o.location = at
        if turn is not None:
            o.rotation_euler = [math.radians(x) for x in turn]
        if parent:
            o.parent = parent
        return o

    def box(self, c, s, mat, bevel=0.002, turn=None, parent=None, seg=3, name="box"):
        x, y, z = (v / 2 for v in s)
        return self.mesh(name, [(-x, -y, -z), (x, -y, -z), (x, -y, z), (-x, -y, z), (-x, y, -z), (x, y, -z), (x, y, z), (-x, y, z)], BOXF, mat, bevel=bevel, seg=seg, at=c, turn=turn, parent=parent)

    def slab_mesh(self, name, w, h, d, r, mat, bevel=0.0015, parent=None, seg=10, bseg=4, mats=None):
        """a rounded plate lying on its back: x right, y up the text, z towards the reader, back at z = 0"""
        P = rrect(w, h, r, seg)
        n = len(P)
        b = min(bevel, d * 0.45)
        rings = [(0.0, 0.0)]
        rings = [(b, 0.0)] + [(b - b * math.sin(math.pi / 2 * i / bseg), b - b * math.cos(math.pi / 2 * i / bseg)) for i in range(1, bseg + 1)]
        rings += [(b - b * math.cos(math.pi / 2 * i / bseg), d - b + b * math.sin(math.pi / 2 * i / bseg)) for i in range(0, bseg + 1)]
        V, F = [], []
        for ins, z in rings:
            q = rrect(w - 2 * ins, h - 2 * ins, max(0.0002, r - ins), seg)
            V += [(x, y, z) for x, y in q]
        for k in range(len(rings) - 1):
            for i in range(n):
                j = (i + 1) % n
                F.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
        F.append(tuple(reversed(range(n))))
        F.append(tuple((len(rings) - 1) * n + i for i in range(n)))
        o = self.mesh(name, V, F, mats or mat, smooth=True, parent=parent, uv=lambda v: (v[0] / w + 0.5, v[1] / h + 0.5))
        return o

    def cyl(self, c, r, l, mat, axis="Z", n=64, bevel=0.0, parent=None, r2=None, name="cyl"):
        bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=l, location=(0, 0, 0))
        o = bpy.context.object
        o.name = name
        o.data.materials.append(mat)
        o.data.shade_smooth()
        o.data.set_sharp_from_angle(angle=math.radians(35))
        if bevel:
            b = o.modifiers.new("b", "BEVEL")
            b.width, b.segments, b.limit_method, b.harden_normals = bevel, 3, "ANGLE", True
        o.rotation_euler = {"Z": (0, 0, 0), "X": (0, math.pi / 2, 0), "Y": (math.pi / 2, 0, 0)}[axis]
        o.location = c
        if parent:
            o.parent = parent
        return o

    def ball(self, c, r, mat, parent=None, sub=5):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=c)
        o = bpy.context.object
        o.data.materials.append(mat)
        o.data.shade_smooth()
        if parent:
            o.parent = parent
        return o

    def model(self, name, at=(0, 0, 0), turn=0, size=None, rot=None, parent=None, dark=1.0):
        """a scanned object standing on `at`; size = its longest side in metres (default: as scanned)"""
        d = cc.CACHE / "models" / name
        if not (d / "ok").exists():
            import chat_setup
            chat_setup.model(name)
        if name not in self.kits:
            before = set(bpy.data.objects)
            bpy.ops.import_scene.gltf(filepath=str(d / f"{name}.gltf"))
            self.kits[name] = [o for o in bpy.data.objects if o not in before]
            new = self.kits[name]
        else:
            new = []
            mp = {}
            for o in self.kits[name]:
                q = o.copy()
                self.sc.collection.objects.link(q)
                mp[o] = q
                new.append(q)
            for o, q in mp.items():
                if o.parent in mp:
                    q.parent = mp[o.parent]
                elif o.parent:
                    q.parent = None
        root = bpy.data.objects.new(f"{name}_root", None)
        self.sc.collection.objects.link(root)
        bpy.context.view_layer.update()
        P = [o.matrix_world @ Vector(c) for o in new if o.type == "MESH" for c in o.bound_box] if not any(o.parent and o.parent.name.endswith("_root") for o in new) else None
        if P is None:
            P = []
            for o in new:
                if o.type == "MESH":
                    P += [o.matrix_local @ Vector(c) for c in o.bound_box]
        P = np.array(P)
        lo, hi = P.min(0), P.max(0)
        for o in new:
            if not o.parent:
                o.parent = root
        k = (size / float((hi - lo).max())) if size else 1.0
        c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]
        R = cc.euler(rot or [0, 0, turn])
        root.matrix_world = Matrix(cc.mat4(R * k, np.array(at) - R @ (np.array(c) * k)).tolist())
        if parent:
            root.parent = parent
        root["size"] = [float(x) for x in (hi - lo) * k]
        return root

    def cloth_noise(self, o, strength=0.01, scale=0.2, sub=5):
        s = o.modifiers.new("s", "SUBSURF")
        s.levels = s.render_levels = sub
        s.subdivision_type = "SIMPLE"
        t = bpy.data.textures.new("n", "CLOUDS")
        t.noise_scale = scale
        d = o.modifiers.new("d", "DISPLACE")
        d.texture, d.strength, d.texture_coords = t, strength, "GLOBAL"
        o.data.shade_smooth()
        return o

    # ---- the phone
    def glass_mat(self):
        if "glass" in self.mats:
            return self.mats["glass"]
        out = []
        for name, on in (("glass", False), ("screen", True)):
            m = bpy.data.materials.new(name)
            m.use_nodes = True
            nt = m.node_tree
            L = nt.links.new
            b = nt.nodes["Principled BSDF"]
            b.inputs["Base Color"].default_value = (0.0035, 0.0036, 0.004, 1)
            b.inputs["Specular IOR Level"].default_value = 0.5
            co = node(nt, "ShaderNodeTexCoord").outputs["Object"]
            # wiped glass: long faint smears and a few prints that only a lamp's reflection shows
            mp = node(nt, "ShaderNodeMapping")
            mp.inputs["Rotation"].default_value = (0, 0, 0.7)
            mp.inputs["Scale"].default_value = (22, 130, 1)
            L(co, mp.inputs[0])
            sm = node(nt, "ShaderNodeTexNoise", Scale=1.0, Detail=3, Roughness=0.62)
            L(mp.outputs[0], sm.inputs["Vector"])
            r = node(nt, "ShaderNodeMapRange", **{"From Min": 0.42, "From Max": 0.75, "To Min": 0.045, "To Max": 0.20})
            L(sm.outputs[0], r.inputs["Value"])
            L(r.outputs[0], b.inputs["Roughness"])
            if on:
                a = nt.nodes.new("ShaderNodeOutputAOV")
                a.aov_name = "glass"
                a.inputs["Value"].default_value = 1.0
            self.mats[name] = m
            out.append(m)
        return self.mats["glass"]

    def phone(self, name, p):
        """a slab of glass and metal of our own design; its screen is black here and gives light on the layer scr_<name>"""
        root = bpy.data.objects.new(f"phone_{name}", None)
        self.sc.collection.objects.link(root)
        g = self.glass_mat()
        body = self.paint(f"body_{p.get('body', '#23262B')}", p.get("body", "#23262B"), 0.30, 0.9, wear=0.05)
        dark = self.paint("phone_gap", "#050505", 0.6)
        self.slab_mesh("frame", cc.PW, cc.PH, cc.PD - 0.0006, cc.PR, body, 0.0022, root, 14, 6)
        self.slab_mesh("rim", cc.PW - 0.0016, cc.PH - 0.0016, cc.PD - 0.0002, cc.PR - 0.0008, dark, 0.0004, root, 14, 2)
        self.slab_mesh("glass", cc.PW - 0.0022, cc.PH - 0.0022, cc.PD, cc.PR - 0.0011, g, 0.0008, root, 14, 5)
        P = rrect(cc.SW, cc.SH, 43 / cc.UI_W * cc.SW, 14)
        self.mesh("screen", [(x, y, cc.PD + 0.00002) for x, y in P], [tuple(range(len(P)))], self.mats["screen"], parent=root)
        for y, l, sx in ((0.026, 0.012, -1), (0.008, 0.012, -1), (0.020, 0.018, 1)):
            self.slab_mesh("key", 0.0012, l, 0.0024, 0.0005, body, 0.0004, root, 4, 2).location = (sx * cc.PW / 2, y, cc.PD / 2 - 0.0012)
        if p.get("case"):
            c = self.paint(f"case_{p['case']}", p["case"], 0.62, 0, bump=0.12, bump_scale=700)
            W_, H_, d = cc.PW + 0.0030, cc.PH + 0.0030, cc.PD + 0.0007
            o = self.slab_mesh("case", W_, H_, d, cc.PR + 0.0015, c, 0.0024, root, 14, 5)
            k = self.slab_mesh("cut", cc.PW - 0.0004, cc.PH - 0.0004, 0.02, cc.PR - 0.0002, c, 0.0001, root, 14, 1)
            k.location = (0, 0, 0.0012)
            m = o.modifiers.new("c", "BOOLEAN")
            m.object, m.operation, m.solver = k, "DIFFERENCE", "EXACT"
            k.hide_render = True
            o.location = (0, 0, -0.0012)
        if "scr" not in self.mats:
            m = bpy.data.materials.new("scr")
            m.use_nodes = True
            nt = m.node_tree
            nt.nodes.clear()
            e, tr, mx, geo, out = node(nt, "ShaderNodeEmission", Strength=1.0), node(nt, "ShaderNodeBsdfTransparent"), node(nt, "ShaderNodeMixShader"), node(nt, "ShaderNodeNewGeometry"), node(nt, "ShaderNodeOutputMaterial")
            nt.links.new(geo.outputs["Backfacing"], mx.inputs[0])
            nt.links.new(e.outputs[0], mx.inputs[1])
            nt.links.new(tr.outputs[0], mx.inputs[2])
            nt.links.new(mx.outputs[0], out.inputs[0])
            self.mats["scr"] = m
        s = self.mesh("light", [(x, y, cc.PD + 0.00012) for x, y in P], [tuple(range(len(P)))], self.mats["scr"], parent=root)
        s.visible_camera = s.visible_shadow = False
        self.on(s, f"scr_{name}")
        s["screen"] = name
        root.matrix_world = Matrix(cc.phone_matrix(p).tolist())
        self.phones[name] = root
        return root

    # ---- actors
    def actor(self, name, a):
        kind = a["prop"]
        fn = getattr(self, f"prop_{kind}", None) or (lambda q: getattr(self.own, f"prop_{kind}")(self, q))
        o = fn(a)
        hold = bpy.data.objects.new(f"actor_{name}", None)
        self.sc.collection.objects.link(hold)
        o.parent = hold
        self.actors[name] = (hold, a)
        return hold

    def prop_slab(self, a):
        """a message that became a thing. at = middle of its back. size [w, h, d] in metres"""
        w, h, d = a.get("size", [0.06, 0.03, 0.008])
        bg, ink = ui.ACCENT.get(a.get("accent"), (a.get("bg", "#273242"), a.get("ink", "#F4F6F9")))
        r = a.get("r", min(h * 0.40, 0.009))
        key = f"slab_{a.get('text', '')}_{bg}_{w:.3f}_{h:.3f}_{a.get('fill', 0.62)}"
        if key not in self.mats:
            png = ui.slab_texture(cc.OUT / self.spec["id"] / "tex" / f"{abs(hash(key)) % 10 ** 9}.png", a.get("text", ""), w * 1000, h * 1000, bg, ink, a.get("fill", 0.62))
            self.image_mat(key, png, 0.32, 0.35, a.get("glow", 0.0))
        return self.slab_mesh("slab", w, h, d, r, self.mats[key], min(0.0016, d * 0.3), None, 10, 4)

    def prop_envelope(self, a):
        """paper envelope that stands on its long edge; x wide, z high, its flap and seal look to -y"""
        k = a.get("big", 1.0)
        w, h, d = 0.050 * k, 0.034 * k, 0.0016 * k
        root = bpy.data.objects.new("env", None)
        self.sc.collection.objects.link(root)
        c = a.get("paper", "#EADCC2")
        pa = self.paint(f"paper_{c}", c, 0.85, 0, 0.3, bump=0.35, bump_scale=1100, mottle=0.16)
        fold = self.paint(f"paperfold_{c}", [x * 0.80 for x in col(c)], 0.85, 0, 0.3, bump=0.35, bump_scale=1100, mottle=0.16)
        se = self.paint(f"seal_{a.get('seal', '#FF7A1A')}", a.get("seal", "#FF7A1A"), 0.28, 0, 0.6, coat=0.5)
        n = 14                       # the body is a little full
        V, F = [], []
        for s in (-1, 1):
            for j in range(n + 1):
                for i in range(n + 1):
                    u, v = i / n, j / n
                    b = d / 2 * (0.35 + 1.5 * (16 * u * (1 - u) * v * (1 - v)) ** 0.6)
                    V.append(((u - 0.5) * w, s * b, v * h))
        for s in range(2):
            o0 = s * (n + 1) ** 2
            for j in range(n):
                for i in range(n):
                    q = (o0 + j * (n + 1) + i, o0 + j * (n + 1) + i + 1, o0 + (j + 1) * (n + 1) + i + 1, o0 + (j + 1) * (n + 1) + i)
                    F.append(q if s == 0 else tuple(reversed(q)))
        N = (n + 1) ** 2
        for i in range(n):
            F += [(i + 1, i, N + i, N + i + 1), (n * (n + 1) + i, n * (n + 1) + i + 1, N + n * (n + 1) + i + 1, N + n * (n + 1) + i)]
            F += [(i * (n + 1), (i + 1) * (n + 1), N + (i + 1) * (n + 1), N + i * (n + 1)), ((i + 1) * (n + 1) + n, i * (n + 1) + n, N + i * (n + 1) + n, N + (i + 1) * (n + 1) + n)]
        self.mesh("body", V, F, pa, smooth=True, parent=root)
        yb = lambda u, v: -d / 2 * (0.35 + 1.5 * max(0, 16 * u * (1 - u) * v * (1 - v)) ** 0.6)  # noqa: E731
        def sheet(pts, th, mat, name):
            m = 10
            VV, FF = [], []
            (x0, z0), (x1, z1), (x2, z2) = pts
            idx = {}
            for i in range(m + 1):
                for j in range(m + 1 - i):
                    a_, b_ = i / m, j / m
                    x, z = x0 + (x1 - x0) * a_ + (x2 - x0) * b_, z0 + (z1 - z0) * a_ + (z2 - z0) * b_
                    for s in range(2):
                        idx[i, j, s] = len(VV)
                        VV.append(((x - 0.5) * w, yb(x, z) - th * (1 + s), z * h))
            for i in range(m):
                for j in range(m - i):
                    FF.append((idx[i, j, 1], idx[i + 1, j, 1], idx[i, j + 1, 1]))
                    if i + j < m - 1:
                        FF.append((idx[i + 1, j, 1], idx[i + 1, j + 1, 1], idx[i, j + 1, 1]))
            edge = [(i, 0) for i in range(m + 1)] + [(m - i, i) for i in range(1, m + 1)] + [(0, m - i) for i in range(1, m)]
            for q0, q1 in zip(edge, edge[1:] + edge[:1]):
                FF.append((idx[(*q0, 0)], idx[(*q1, 0)], idx[(*q1, 1)], idx[(*q0, 1)]))
            self.mesh(name, VV, FF, mat, parent=root)
        sheet([(0.01, 0.01), (0.99, 0.01), (0.5, 0.56)], 0.00014 * k, fold, "low")
        sheet([(0.99, 0.99), (0.01, 0.99), (0.5, 0.40)], 0.00040 * k, pa, "flap")
        inkm = self.paint("ink", "#3C4657", 0.8)
        for (x, z, l) in ((-0.10, 0.56, 0.42), (-0.10, 0.44, 0.34), (-0.10, 0.32, 0.24)):
            self.box((x * w, -yb(0.5 + x, z) + 0.00004, z * h), (l * w, 0.00016, 0.035 * h), inkm, 0, parent=root)
        self.box((0.36 * w, -yb(0.86, 0.80) + 0.00006, 0.78 * h), (0.15 * w, 0.00022, 0.24 * h), se, 0, parent=root)
        se_o = self.cyl((0, yb(0.5, 0.44) - 0.0010 * k, 0.44 * h), 0.0056 * k, 0.0014 * k, se, "Y", 40, 0.0004 * k, root, name="seal")
        self.cyl((0, yb(0.5, 0.44) - 0.0017 * k, 0.44 * h), 0.0037 * k, 0.0004 * k, se, "Y", 40, 0.00012 * k, root, name="seal2")
        return root

    def prop_vault(self, a):
        """round steel door; hinge on its left side is the origin, so rot z opens it. radius r, looks to -y, middle at height r"""
        r, d = a.get("r", 0.040), a.get("d", 0.012)
        root = bpy.data.objects.new("vault", None)
        self.sc.collection.objects.link(root)
        st = self.paint("steel", (0.46, 0.47, 0.49), 0.27, 1.0, wear=0.07)
        dk = self.paint("steel_dark", (0.10, 0.105, 0.115), 0.36, 1.0)
        br = self.paint("brass", (0.72, 0.42, 0.13), 0.24, 1.0)
        cx = r
        self.cyl((cx, d / 2, r), r, d, st, "Y", 128, 0.0014, root)
        self.cyl((cx, d + 0.004, r), r * 0.86, 0.010, st, "Y", 128, 0.001, root)
        self.cyl((cx, -0.0008, r), r * 0.80, 0.003, dk, "Y", 128, 0.0008, root)
        self.cyl((cx, -0.0018, r), r * 0.58, 0.003, st, "Y", 128, 0.0008, root)
        for i in range(12):
            q = 2 * math.pi * (i + 0.5) / 12
            self.cyl((cx + r * 0.90 * math.cos(q), -0.0006, r + r * 0.90 * math.sin(q)), 0.0017, 0.0022, br, "Y", 20, 0.0004, root)
            q = 2 * math.pi * i / 8
            if i < 8:
                self.cyl((cx + r * 0.90 * math.cos(q), d + 0.004, r + r * 0.90 * math.sin(q)), 0.0028, 0.010, br, "Y", 24, 0.0006, root).rotation_euler = (0, math.pi / 2 - q, 0)
        wheel = bpy.data.objects.new("wheel", None)
        self.sc.collection.objects.link(wheel)
        wheel.parent, wheel.location = root, (cx, -0.012, r)
        bpy.ops.mesh.primitive_torus_add(major_radius=r * 0.40, minor_radius=0.0018, major_segments=72, minor_segments=16)
        t = bpy.context.object
        t.data.materials.append(br)
        t.data.shade_smooth()
        t.rotation_euler[0] = math.pi / 2
        t.parent = wheel
        for i in range(3):
            q = math.pi * i / 3 + 0.3
            c = self.cyl((0, 0, 0), 0.0013, r * 0.98, br, "Z", 20, 0, wheel)
            c.rotation_euler = (0, q, 0)
        self.cyl((0, 0.004, 0), 0.0055, 0.012, br, "Y", 40, 0.001, wheel)
        self.wheel = wheel
        return root

    def prop_gate(self, a):
        """the ring the vault door sits in, on a foot: hole of radius r, middle at height r from the origin"""
        r, d = a.get("r", 0.040), a.get("d", 0.022)
        root = bpy.data.objects.new("gate", None)
        self.sc.collection.objects.link(root)
        st = self.paint("steel_ring", (0.24, 0.25, 0.27), 0.32, 1.0, wear=0.07)
        R, n = r * 1.17, 128
        V, F = [], []
        prof = [(r * 1.012, 0.0), (r * 1.012, d), (R, d), (R, 0.0012), (R - 0.0012, 0.0)]
        for i in range(n):
            q = 2 * math.pi * i / n
            V += [(p * math.cos(q), y, r + p * math.sin(q)) for p, y in prof]
        for i in range(n):
            j = (i + 1) % n
            for k in range(5):
                m = (k + 1) % 5
                F.append((i * 5 + k, i * 5 + m, j * 5 + m, j * 5 + k))
        self.mesh("ring", V, F, st, smooth=True, parent=root)
        return root

    def prop_drum(self, a):
        """the room behind the gate: a steel tube with a warm light at its end, layer `gold`. Middle at height r, runs to +y"""
        r, l = a.get("r", 0.040), a.get("long", 0.09)
        root = bpy.data.objects.new("drum", None)
        self.sc.collection.objects.link(root)
        n, R = 96, r * 1.02
        V, F = [], []
        prof = [(R, 0.0), (R, l * 0.31), (R - 0.0016, l * 0.33), (R - 0.0016, l * 0.36), (R, l * 0.38), (R, l * 0.64), (R - 0.0016, l * 0.66), (R - 0.0016, l * 0.69), (R, l * 0.71), (R, l), (R * 1.16, l), (R * 1.16, 0.0)]
        for i in range(n):
            q = 2 * math.pi * i / n
            V += [(p * math.cos(q), y, r + p * math.sin(q)) for p, y in prof]
        m = len(prof)
        for i in range(n):
            j = (i + 1) % n
            F += [(i * m + k, i * m + (k + 1) % m, j * m + (k + 1) % m, j * m + k) for k in range(m)]
        self.mesh("tube", V, F, self.paint("drum_steel", (0.36, 0.34, 0.31), 0.34, 1.0, wear=0.08), smooth=True, parent=root)
        back = self.cyl((0, l + 0.002, r), R * 1.1, 0.002, self.paint("drum_back", (0.25, 0.2, 0.14), 0.5, 0.6), "Y", 96, 0, root)
        for q in range(3):
            t = bpy.data.objects.new("lampring", None)
            bpy.ops.mesh.primitive_torus_add(major_radius=R * (0.93 - 0.0 * q), minor_radius=0.0011, major_segments=96, minor_segments=12)
            t = bpy.context.object
            t.data.materials.append(self.mats.get("gold_glow") or self.glow("gold_glow", "#FFB347", a.get("glow", 14)))
            t.rotation_euler[0] = math.pi / 2
            t.location = (0, l * (0.17 + 0.34 * q), r)
            t.parent = root
            self.on(t, "gold")
        k = self.lamp("gold_out", (0, l * 0.97, r), (0, -1, r), 0.03, a.get("power", 0.8), "#FFB04A", spread=120, key="gold")
        k.parent = root
        k.location, k.rotation_euler = (0, l * 0.97, r), (-math.pi / 2, 0, 0)
        return root

    def prop_model(self, a):
        return self.model(a["model"], (0, 0, 0), a.get("turn", 0), a.get("size"), a.get("lay"))

    def prop_guard(self, a):
        """the watching eye: a small camera head on a neck. Its lamp is the layer `eye`, so it can be red, green or asleep"""
        k = a.get("big", 1.0)
        root = bpy.data.objects.new("guard", None)
        self.sc.collection.objects.link(root)
        wh = self.paint("guard_shell", "#D9DCE0", 0.34, 0, coat=0.4)
        dk = self.paint("guard_dark", "#0A0C0F", 0.18, 0, coat=0.6)
        st = self.mats.get("steel") or self.paint("steel", (0.46, 0.47, 0.49), 0.27, 1.0)
        self.cyl((0, 0, 0.0015 * k), 0.010 * k, 0.003 * k, st, "Z", 64, 0.0006 * k, root)
        self.cyl((0, 0, 0.009 * k), 0.0026 * k, 0.014 * k, st, "Z", 32, 0, root)
        head = bpy.data.objects.new("head", None)
        self.sc.collection.objects.link(head)
        head.parent, head.location = root, (0, 0, 0.026 * k)
        o = self.slab_mesh("shell", 0.027 * k, 0.022 * k, 0.048 * k, 0.0075 * k, wh, 0.003 * k, head, 12, 5)
        o.rotation_euler, o.location = (math.pi / 2, 0, 0), (0, 0.024 * k, 0)
        o = self.slab_mesh("face", 0.0235 * k, 0.0185 * k, 0.004 * k, 0.006 * k, dk, 0.001 * k, head, 12, 3)
        o.rotation_euler, o.location = (math.pi / 2, 0, 0), (0, -0.0225 * k, 0)
        o = self.slab_mesh("hood", 0.030 * k, 0.050 * k, 0.0016 * k, 0.006 * k, wh, 0.0006 * k, head, 10, 3)
        o.location = (0, -0.006 * k, 0.0115 * k)
        self.cyl((0, -0.0275 * k, 0), 0.0068 * k, 0.003 * k, st, "Y", 64, 0.0006 * k, head)
        e = self.cyl((0, -0.0292 * k, 0), 0.0052 * k, 0.0012 * k, self.glow("eye", (1, 1, 1), a.get("glow", 14)), "Y", 48, 0, head)
        self.on(e, "eye")
        L = self.lamp("eye_beam", (0, -0.034 * k, 0), (0, -1, 0), 0.004 * k, a.get("power", 0.22), "#FFFFFF", "SPOT", angle=42, blend=0.35, key="eye")
        L.parent = head
        L.matrix_parent_inverse = Matrix.Identity(4)
        L.location, L.rotation_euler = (0, -0.034 * k, 0), (-math.pi / 2, 0, 0)
        self.head = head
        return root


# ---------------------------------------------------------------- rooms
def backroom(S):
    """night: a worn work table under one hanging lamp, shelves and crates far behind in the dark"""
    top = S.scan("table", "wood_table_worn", 0.75, (0.40, 0.36, 0.34), 0.42, 0.7, coat=0.10, turn=90, flat=True)
    S.box((0, 0.10, -0.02), (1.5, 1.0, 0.04), top, 0.004)
    wall = S.scan("wall", "concrete_wall_004", 1.8, (0.30, 0.33, 0.38), 0.1, 1.0)
    S.box((0, 2.3, 0.6), (6, 0.1, 4), wall, 0)
    floor = S.scan("floor", "wood_floor_worn", 1.6, (0.25, 0.22, 0.2), 0.2, 0.8, flat=True)
    S.box((0, 1, -0.79), (6, 6, 0.02), floor, 0)
    S.model("steel_frame_shelves_01", (-0.55, 1.95, -0.78), 0, 2.1)
    S.model("wooden_crate_01", (0.75, 1.75, -0.78), 14)
    S.model("cardboard_box_01", (0.62, 1.72, -0.43), 8, 0.42)
    S.model("metal_toolbox", (0.52, 0.50, 0), -24, 0.36)
    S.model("vintage_flashlight", (0.27, 0.23, 0), 62, 0.17)
    S.model("measuring_tape_01", (-0.24, 0.40, 0), -30, 0.075)
    S.model("pot_enamel_01", (-0.36, 0.52, 0), 40, 0.16)
    S.lamp("lamp", (-0.30, -0.16, 0.62), (0.0, 0.07, 0.03), 0.07, 34.0, "#FFD9AE", "SPOT", angle=54, blend=0.9)
    S.lamp("fill", (1.1, -0.5, 1.0), (0, 0.1, 0), 0.9, 4.0, "#A9BEFF")
    S.lamp("rim", (0.75, 1.15, 0.42), (0, 0.05, 0.03), (0.5, 0.12), 8.0, "#C2D2FF", key="fill")
    S.lamp("alarm", (0.62, 0.42, 0.36), (0, 0.12, 0.02), 0.10, 22.0, "#FF1408")
    for x, z, c, p in ((-0.95, 0.75, "#FFB765", 60), (0.62, 0.98, "#FFC27A", 42), (1.2, 0.2, "#6FA0FF", 26)):
        b = S.ball((x, 2.05, z), 0.035, S.glow(f"bulb{x}", c, p))
        S.on(b, "back")
    S.lamp("backwash", (0.0, 1.2, 1.5), (0, 2.3, 0.4), 0.3, 10, "#FFB067", key="back")
    S.sky(None, 0.02, tint=(0.5, 0.65, 1.0), key="fill")


def car(S):
    """night: the passenger seat of a parked car, street light through a wet window"""
    lea = S.scan("leather", "brown_leather", 0.30, (0.34, 0.31, 0.32), 0.12, 0.35)
    n = 60                           # a seat: soft hollow, two bolsters, stitched channels
    V, F = [], []
    for j in range(n + 1):
        for i in range(n + 1):
            x, y = (i / n - 0.5) * 0.62, (j / n - 0.5) * 0.62
            z = 0.075 * smooth01((abs(x) - 0.17) / 0.10) - 0.0035 * math.exp(-(((x + 0.31) % 0.0775 - 0.03875) / 0.005) ** 2) * (abs(x) < 0.17) + 0.10 * smooth01((y - 0.20) / 0.12) ** 2
            V.append((x, y, z - 0.0005))
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            F.append((a, a + 1, a + n + 2, a + n + 1))
    s = S.mesh("seat", V, F, lea, smooth=True)
    m = s.modifiers.new("s", "SUBSURF")
    m.levels = m.render_levels = 2
    dash = S.paint("dash", "#15171B", 0.55, bump=0.35, bump_scale=900)
    S.box((0, 0.44, 0.22), (1.6, 0.10, 0.62), lea, 0.045, turn=(-14, 0, 0), seg=6)
    S.box((-0.50, 0.0, 0.02), (0.22, 0.9, 0.24), dash, 0.03, seg=5)
    S.cyl((-0.50, 0.10, 0.17), 0.012, 0.09, S.paint("stick", "#8A8D92", 0.25, 1.0), "Z")
    S.ball((-0.50, 0.10, 0.225), 0.024, dash)
    S.box((0.56, 0.1, 0.06), (0.05, 1.6, 0.36), dash, 0.03, seg=5)
    wet_window(S, "street", (0.78, 0.16, 0.80), (0.0, 0.0, 0), "#FFB45E", 150.0)
    S.lamp("cool", (-0.5, -0.5, 0.85), (0, 0.05, 0), (0.5, 0.25), 9.0, "#7FA0FF")
    S.lamp("dash_glow", (-0.15, -0.75, 0.20), (0, 0, 0.02), (0.3, 0.04), 1.6, "#46E0D0", key="cool")
    S.sky(None, 0.012, tint=(0.4, 0.55, 1.0), key="cool")


def kitchen(S):
    """first sun: a marble counter, a cup, low light through a window with bars"""
    S.box((0, 0.15, -0.02), (2.2, 1.0, 0.04), S.scan("oak", "white_oak_veneer", 0.9, (0.92, 0.86, 0.80), 0.35, 0.6, coat=0.12, flat=True), 0.005)
    S.box((0, 1.9, 0.5), (6, 0.1, 4), S.scan("plaster", "white_plaster_02", 1.6, (0.86, 0.80, 0.72), 0.1, 0.8), 0)
    S.box((0, 1.0, -1.0), (6, 6, 0.02), S.scan("kfloor", "wood_floor_worn", 1.6, (0.6, 0.5, 0.42), 0.2, 0.8), 0)
    S.model("ceramic_vase_01", (-0.24, 0.40, 0), 0, 0.24)
    S.model("potted_plant_04", (0.36, 0.16, 0), 70, 0.30)
    S.model("potted_plant_04", (0.42, 0.62, 0), 30, 0.34)
    S.model("croissant", (0.155, 0.135, 0.012), 38, 0.13)
    S.cyl((0.155, 0.135, 0.006), 0.090, 0.010, S.paint("plate", "#F1ECE3", 0.22, coat=0.6), "Z", 96, 0.003)
    S.model("lemon", (-0.17, 0.27, 0), 20, 0.075)
    S.model("round_spectacles", (-0.155, 0.02, 0), -34, 0.13)
    sun = S.lamp("sun", (2.4, 1.5, 1.35), (0, 0.08, 0), 0.05, 1500, "#FFC188", "SPOT", angle=40, blend=0.2)
    wood = S.paint("bars", "#6B5B4C", 0.6)
    for y, z, sy, sz in ((0.86, 0.62, 0.03, 0.9), (0.52, 0.62, 0.02, 0.9), (0.69, 0.50, 0.5, 0.02)):
        o = S.box((0.98, y, z), (0.02, sy, sz), wood, 0.003)
        o.visible_camera = False
    S.lamp("day", (0.2, -0.6, 1.8), (0, 0.1, 0), 1.6, 5.5, "#C9DBFF")
    S.lamp("wallsun", (1.6, 0.6, 1.4), (-0.3, 1.9, 0.5), 0.3, 26, "#FFCB92", key="sun")
    S.sky("comfy_cafe", 0.10, 120, key="day")
    return sun


def smooth01(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def wet_window(S, key, at, to, color, power):
    """street light that falls through a pane with drops: the drops lie as soft pearls of light on everything"""
    L = S.lamp(key, at, to, 0.012, power, color, "SPOT", angle=70, blend=0.5)
    d = Vector(to) - Vector(at)
    c = Vector(at) + d * 0.42
    m = bpy.data.materials.new("pane")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    co = node(nt, "ShaderNodeTexCoord").outputs["Object"]
    vo = node(nt, "ShaderNodeTexVoronoi", Scale=15.0, Randomness=1.0)
    nz = node(nt, "ShaderNodeTexNoise", Scale=9.0, Detail=3)
    vo2 = node(nt, "ShaderNodeTexVoronoi", Scale=44.0)
    for q in (vo, nz, vo2):
        nt.links.new(co, q.inputs["Vector"])
    r1 = node(nt, "ShaderNodeMapRange", **{"From Min": 0.20, "From Max": 0.42, "To Min": 0.03, "To Max": 1.0})
    r2 = node(nt, "ShaderNodeMapRange", **{"From Min": 0.15, "From Max": 0.42, "To Min": 0.30, "To Max": 1.0})
    nt.links.new(vo.outputs["Distance"], r1.inputs["Value"])
    nt.links.new(vo2.outputs["Distance"], r2.inputs["Value"])
    mu = node(nt, "ShaderNodeMath", _operation="MULTIPLY")
    nt.links.new(r1.outputs[0], mu.inputs[0])
    nt.links.new(r2.outputs[0], mu.inputs[1])
    cmb = node(nt, "ShaderNodeCombineColor")
    for i in range(3):
        nt.links.new(mu.outputs[0], cmb.inputs[i])
    tr, out = node(nt, "ShaderNodeBsdfTransparent"), node(nt, "ShaderNodeOutputMaterial")
    nt.links.new(cmb.outputs[0], tr.inputs["Color"])
    nt.links.new(tr.outputs[0], out.inputs[0])
    o = S.mesh("pane", [(-0.35, -0.35, 0), (0.35, -0.35, 0), (0.35, 0.35, 0), (-0.35, 0.35, 0)], [(0, 1, 2, 3)], m)
    o.location, o.rotation_euler = c, d.to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = o.visible_glossy = False
    return L


ROOMS = {"backroom": backroom, "car": car, "kitchen": kitchen}
