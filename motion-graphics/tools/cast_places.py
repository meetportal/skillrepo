"""Set building for the broadcast engine: a Set with materials, lamps, LED screens, light states and a crowd, and one finished place, the
cue-sport arena. A film's own place.py starts from here or from an empty Set. Metres, z up."""
import math
import os
import pathlib

import bpy  # first: it brings bmesh and mathutils
import bmesh
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

import cast_people as people

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = pathlib.Path(os.environ.get("CAST_ASSETS", "/opt/assets/ph"))
FONT = ROOT / "studio/public/fonts"


def font(size, name="BarlowCondensed-ExtraBold"):
    return ImageFont.truetype(str(FONT / f"{name}.ttf"), int(size))


def write(text, size, colour=(255, 255, 255), name="BarlowCondensed-ExtraBold", space=0):
    """a tight RGBA picture of one line of type"""
    f = font(size, name)
    x = 0; boxes = []
    for c in text:
        boxes.append(x); x += f.getlength(c) + space
    im = Image.new("RGBA", (int(x + size), int(size * 1.6)), (*colour, 0))
    d = ImageDraw.Draw(im)
    for c, bx in zip(text, boxes):
        d.text((bx + size * 0.3, size * 0.2), c, font=f, fill=(*colour, 255))
    return im.crop(im.getchannel("A").getbbox())


def envelope(w, colour, line=None, seal=None):
    """our envelope mark: flat body, flap as a cut line, a round seal"""
    s = 4; W, H = int(w * s), int(w * 0.68 * s)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, W - 1, H - 1), radius=W * 0.06, fill=(*colour, 255))
    t = max(2, int(W * 0.045)); ln = (*(line or (255, 255, 255)), 255)
    d.line([(W * 0.02, H * 0.08), (W * 0.5, H * 0.58), (W * 0.98, H * 0.08)], fill=ln, width=t, joint="curve")
    if seal:
        r = W * 0.115; d.ellipse((W / 2 - r, H * 0.58 - r, W / 2 + r, H * 0.58 + r), fill=(*seal, 255))
    return im.resize((int(w), int(w * 0.68)), Image.LANCZOS)


def paste(im, part, cx, cy):
    im.alpha_composite(part, (int(cx - part.width / 2), int(cy - part.height / 2)))


class Set:
    def __init__(self):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.scene = bpy.context.scene
        self.coll = self.scene.collection
        self.obj, self.groups, self.lamps, self.screens, self.fans = {}, {}, {}, {}, []
        self.states = {}
        w = bpy.data.worlds.new("w"); self.scene.world = w; w.use_nodes = True
        self.world = w.node_tree.nodes["Background"]; self.world.inputs[0].default_value = (0.01, 0.012, 0.018, 1)
        self.world_level = 1.0

    # ---- materials
    def mat(self, name, color=(0.5, 0.5, 0.5), rough=0.5, metal=0.0, coat=0.0, spec=0.5, sheen=0.0, sss=0.0, bump=None):
        if name in bpy.data.materials:
            return bpy.data.materials[name]
        m = bpy.data.materials.new(name); m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"].inputs
        b["Base Color"].default_value = (*color, 1); b["Roughness"].default_value = rough; b["Metallic"].default_value = metal
        b["Coat Weight"].default_value = coat; b["Coat Roughness"].default_value = 0.04; b["Specular IOR Level"].default_value = spec
        b["Sheen Weight"].default_value = sheen; b["Sheen Roughness"].default_value = 0.4
        if sss:
            b["Subsurface Weight"].default_value = sss; b["Subsurface Radius"].default_value = (0.004, 0.003, 0.002); b["Subsurface Scale"].default_value = 1
        return m

    def picture(self, path_or_array, name=None, srgb=True):
        if isinstance(path_or_array, (str, pathlib.Path)):
            im = bpy.data.images.load(str(path_or_array), check_existing=True)
        else:
            a = np.asarray(path_or_array.convert("RGBA") if isinstance(path_or_array, Image.Image) else path_or_array)
            im = bpy.data.images.new(name or "pic", a.shape[1], a.shape[0], alpha=True)
            im.pixels.foreach_set((a[::-1].astype(np.float32) / 255).ravel()); im.pack()
        im.colorspace_settings.name = "sRGB" if srgb else "Non-Color"
        return im

    def surface(self, tex, size=1.0, tint=None, sat=1.0, gain=1.0, rough=None, bump=0.3, coat=0.0, sheen=0.0, coords="Object", stains=0.0, turn=0.0, metal=0.0, flat=0.0):
        """a scanned surface (Poly Haven name), size = metres per repeat. tint multiplies, flat 0..1 pulls the picture to its mean"""
        name = f"s_{tex}_{size}_{tint}_{sat}_{gain}_{rough}_{coat}_{turn}"
        if name in bpy.data.materials:
            return bpy.data.materials[name]
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; b = N["Principled BSDF"]
        co = N.new("ShaderNodeTexCoord"); mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1 / size,) * 3; mp.inputs["Rotation"].default_value = (0, 0, turn); mp.inputs["Location"].default_value = (50.3,) * 3   # never cross zero: box mapping shows a seam there
        L.new(co.outputs[coords], mp.inputs[0])

        def tx(kind, srgb):
            f = ASSETS / "tex" / f"{tex}_{kind}.jpg"
            if not f.exists():
                return None
            t = N.new("ShaderNodeTexImage"); t.image = self.picture(f, srgb=srgb); t.projection = "BOX" if coords == "Object" else "FLAT"; t.projection_blend = 0.2 if coords == "Object" else 0
            L.new(mp.outputs[0], t.inputs[0]); return t.outputs[0]
        c = tx("diff", True)
        h = N.new("ShaderNodeHueSaturation"); h.inputs["Saturation"].default_value = sat; h.inputs["Value"].default_value = gain; L.new(c, h.inputs["Color"]); c = h.outputs[0]
        if tint:
            x = N.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*tint, 1); L.new(c, x.inputs[6]); c = x.outputs[2]
        if stains:
            n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 1.7; n.inputs["Detail"].default_value = 6; L.new(co.outputs[coords], n.inputs[0])
            r = N.new("ShaderNodeMapRange"); r.inputs[1].default_value = 0.35; r.inputs[2].default_value = 0.7; r.inputs[3].default_value = 1 - stains; r.inputs[4].default_value = 1.0; L.new(n.outputs[0], r.inputs[0])
            x = N.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; L.new(c, x.inputs[6]); L.new(r.outputs[0], x.inputs[7]); c = x.outputs[2]
        L.new(c, b.inputs["Base Color"])
        if rough is None:
            t = tx("rough", False)
            if t: L.new(t, b.inputs["Roughness"])
        else:
            b.inputs["Roughness"].default_value = rough
        t = tx("nor", False)
        if t and bump:
            n = N.new("ShaderNodeNormalMap"); n.inputs[0].default_value = bump; L.new(t, n.inputs[1])
            if coords != "Object":
                L.new(n.outputs[0], b.inputs["Normal"])
            else:                                          # box mapping has no tangents: use the picture's brightness as a bump instead
                bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = 0.002 * size
                L.new(h.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
        b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = 0.05; b.inputs["Sheen Weight"].default_value = sheen; b.inputs["Metallic"].default_value = metal
        return m

    def printed(self, name, image, rough=0.3, coat=0.0, metal=0.0, metal_mask=None, sss=0.0):
        """a picture laid on the UV map of an object"""
        m = self.mat(name, rough=rough, coat=coat, metal=metal, sss=sss); nt = m.node_tree
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = self.picture(image, name); t.interpolation = "Cubic"
        nt.links.new(t.outputs[0], nt.nodes["Principled BSDF"].inputs["Base Color"])
        if metal_mask is not None:
            k = nt.nodes.new("ShaderNodeTexImage"); k.image = self.picture(metal_mask, name + "_m", srgb=False)
            nt.links.new(k.outputs[0], nt.nodes["Principled BSDF"].inputs["Metallic"])
        return m

    # ---- lamps and screens: everything that shines has a name, and a light state gives each name a level
    def lamp(self, name, at, to, size, power, color=(1, 1, 1), spread=2.6, camera=False):
        l = bpy.data.lights.new(name, "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size if isinstance(size, (tuple, list)) else (size, size)
        l.energy = power; l.color = color; l.spread = spread
        o = bpy.data.objects.new(name, l); self.coll.objects.link(o); o.location = at
        o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler(); o.visible_camera = camera
        self.lamps.setdefault(name.split(".")[0], []).append(("lamp", l, power, color)); return o

    def emit(self, name, color, level):
        """a glowing material that a light state can dim or colour: 'collar': [r,g,b]"""
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
        e = nt.nodes.new("ShaderNodeEmission"); o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], o.inputs[0])
        e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = level
        self.lamps.setdefault(name.split(".")[0], []).append(("emit", e, level, color)); return m

    def screen(self, name, level=2.0, pixels=None):
        """an LED wall. Pictures come from states: 'screens': {name: picture name}; two pictures can be mixed for a change.
        pixels = (columns, rows) draws the lamps of the wall, seen only up close"""
        m = bpy.data.materials.new("screen_" + name); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear()
        uv = N.new("ShaderNodeUVMap"); uv.uv_map = "uv"
        a, b = N.new("ShaderNodeTexImage"), N.new("ShaderNodeTexImage")
        for t in (a, b):
            t.extension = "REPEAT"; L.new(uv.outputs[0], t.inputs[0])
        x = N.new("ShaderNodeMix"); x.data_type = "RGBA"; x.inputs[0].default_value = 0; L.new(a.outputs[0], x.inputs[6]); L.new(b.outputs[0], x.inputs[7])
        e = N.new("ShaderNodeEmission"); e.inputs[1].default_value = level; o = N.new("ShaderNodeOutputMaterial")
        L.new(x.outputs[2], e.inputs[0])
        g = N.new("ShaderNodeBsdfGlossy"); g.inputs[0].default_value = (0.03, 0.03, 0.03, 1); g.inputs[1].default_value = 0.35
        ad = N.new("ShaderNodeAddShader"); L.new(e.outputs[0], ad.inputs[0]); L.new(g.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], o.inputs[0])
        if pixels:
            sp = N.new("ShaderNodeVectorMath"); sp.operation = "MULTIPLY"; sp.inputs[1].default_value = (*pixels, 0); L.new(uv.outputs[0], sp.inputs[0])
            fr = N.new("ShaderNodeVectorMath"); fr.operation = "FRACTION"; L.new(sp.outputs[0], fr.inputs[0])
            ds = N.new("ShaderNodeVectorMath"); ds.operation = "DISTANCE"; ds.inputs[1].default_value = (0.5, 0.5, 0); L.new(fr.outputs[0], ds.inputs[0])
            r = N.new("ShaderNodeMapRange"); r.inputs[1].default_value = 0.32; r.inputs[2].default_value = 0.46; r.inputs[3].default_value = 1.9 * level; r.inputs[4].default_value = 0.12 * level
            L.new(ds.outputs["Value"], r.inputs[0]); L.new(r.outputs[0], e.inputs[1])
        self.screens[name] = (a, b, x.inputs[0]); return m

    def states_from(self, states, pictures):
        """states: {name: {"lamps": {lamp: level or [r,g,b]}, "screens": {screen: picture}, "world": level}}; missing lamps are at 1"""
        self.states = states; self.pictures = {k: (v if hasattr(v, "pixels") else self.picture(v, "scr_" + k)) for k, v in pictures.items()}

    def light(self, a, b=None, k=0.0):
        A, B = self.states[a], self.states[b or a]

        def lv(s, n):
            v = s.get("lamps", {}).get(n, s.get("lamps", {}).get("*", 1.0))
            return np.array(v if isinstance(v, (list, tuple)) else (v,) * 3, float)
        for n, items in self.lamps.items():
            q = lv(A, n) * (1 - k) + lv(B, n) * k; top = max(q.max(), 1e-6)
            for kind, d, power, color in items:
                if kind == "lamp":
                    d.energy = power * top; d.color = [c * v / top for c, v in zip(color, q)]
                else:
                    d.inputs[1].default_value = power * top; d.inputs[0].default_value = (*[c * v / top for c, v in zip(color, q)], 1)
        for n, (ta, tb, f) in self.screens.items():
            pa, pb = A.get("screens", {}).get(n), B.get("screens", {}).get(n)
            ta.image = self.pictures[pa] if pa else self.pictures["black"]; tb.image = self.pictures[pb] if pb else self.pictures["black"]; f.default_value = k
        self.world.inputs[1].default_value = self.world_level * (A.get("world", 1) * (1 - k) + B.get("world", 1) * k)

    # ---- shapes
    def add(self, name, me, mat=None, at=(0, 0, 0), smooth=False):
        o = bpy.data.objects.new(name, me); self.coll.objects.link(o); o.location = at
        if mat: me.materials.append(mat)
        if smooth: me.shade_smooth()
        self.obj[name] = o; return o

    def box(self, name, size, at, mat, bevel=0.0, rot=(0, 0, 0)):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
        if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=3, affect="EDGES")
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = self.add(name, me, mat, at, smooth=bool(bevel)); o.rotation_euler = rot
        if bevel: self.auto_smooth(o)
        return o

    def auto_smooth(self, o, angle=0.6):
        with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o], selected_editable_objects=[o]):
            bpy.ops.object.shade_smooth_by_angle(angle=angle)

    def quad(self, name, corners, mat, uv=((0, 0), (1, 0), (1, 1), (0, 1))):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(c) for c in corners], [], [(0, 1, 2, 3)])
        l = me.uv_layers.new(name="uv")
        for i, u in enumerate(uv): l.data[i].uv = u
        return self.add(name, me, mat)

    def shape(self, name, outlines, z0, z1, mat, bevel=0.0, seg=3):
        """a flat shape with holes (outlines = lists of xy), standing from z0 to z1, edges rounded by bevel"""
        cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"
        for pts in outlines:
            s = cu.splines.new("POLY"); s.points.add(len(pts) - 1); s.use_cyclic_u = True
            for p, q in zip(s.points, pts): p.co = (q[0], q[1], 0, 1)
        cu.extrude = (z1 - z0) / 2 - bevel; cu.bevel_depth = bevel; cu.bevel_resolution = seg; cu.offset = -bevel
        o = bpy.data.objects.new(name, cu); self.coll.objects.link(o); dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
        me.materials.clear(); o = self.add(name, me, mat, (0, 0, (z0 + z1) / 2)); self.auto_smooth(o); return o

    def ball(self, name, r, mat, at=(0, 0, 0)):
        bm = bmesh.new(); uvl = None
        bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=48, radius=r, calc_uvs=True)
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        # clean equirect uv: x axis looks at u = 0.5
        l = me.uv_layers[0] if me.uv_layers else me.uv_layers.new(name="uv"); l.name = "uv"
        for p in me.polygons:
            us = []
            for li in p.loop_indices:
                v = me.vertices[me.loops[li].vertex_index].co / r
                us.append([math.atan2(v.y, v.x) / (2 * math.pi) + 0.5, math.asin(max(-1, min(1, v.z))) / math.pi + 0.5, abs(v.z) > 0.9999])
            mx = max(u[0] for u in us if not u[2])
            for u in us:
                if not u[2] and mx - u[0] > 0.5: u[0] += 1
            for u in us:
                if u[2]: u[0] = sum(q[0] for q in us if not q[2]) / max(1, sum(not q[2] for q in us))
            for li, u in zip(p.loop_indices, us): l.data[li].uv = u[:2]
        o = self.add(name, me, mat, at, smooth=True); o.rotation_mode = "QUATERNION"; return o

    def lathe(self, name, profile, mat, at=(0, 0, 0), seg=64, uv_len=None):
        """profile [(radius, height)...] turned around z. mat may be a list with one material per band of profile"""
        V, F, U, M = [], [], [], []
        n = len(profile)
        for r, z in profile:
            for i in range(seg + 1):
                a = 2 * math.pi * i / seg; V.append((r * math.cos(a), r * math.sin(a), z))
        for j in range(n - 1):
            for i in range(seg):
                a = j * (seg + 1) + i; F.append((a, a + 1, a + seg + 2, a + seg + 1)); M.append(j)
        me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); l = me.uv_layers.new(name="uv")
        z0, z1 = profile[0][1], profile[-1][1]
        for p in me.polygons:
            for li, vi in zip(p.loop_indices, p.vertices):
                j, i = divmod(vi, seg + 1); l.data[li].uv = (i / seg, (profile[j][1] - z0) / (z1 - z0 or 1))
        o = self.add(name, me, None, at)
        for m in (mat if isinstance(mat, list) else [mat]): me.materials.append(m)
        if isinstance(mat, list): me.polygons.foreach_set("material_index", np.minimum(M, len(mat) - 1).astype(np.int32))
        self.auto_smooth(o, 0.7); return o

    def model(self, name, at=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
        before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str(ASSETS / "model" / name / f"{name}.gltf"))
        new = [o for o in bpy.data.objects if o not in before]; e = bpy.data.objects.new(name, None); self.coll.objects.link(e)
        for o in new:
            if o.parent is None: o.parent = e
        e.location, e.rotation_euler, e.scale = at, rot, (scale,) * 3; return e

    def beam(self, name, at, to, r0, r1, color, level):
        """a shaft of light in haze: a cone that only adds light, soft at its edge and fading along its way. Free of noise"""
        at, to = Vector(at), Vector(to); L = (to - at).length
        o = self.lathe(name, [(r0, 0), (r1, -L)], None, tuple(at), seg=48); o.data.materials.clear()
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N, K = nt.nodes, nt.links; N.clear()
        lw = N.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value = 0.5
        pw = N.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 3.0
        inv = N.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1; K.new(lw.outputs["Facing"], inv.inputs[1]); K.new(inv.outputs[0], pw.inputs[0])
        uv = N.new("ShaderNodeUVMap"); uv.uv_map = "uv"; sx = N.new("ShaderNodeSeparateXYZ"); K.new(uv.outputs[0], sx.inputs[0])
        fd = N.new("ShaderNodeMath"); fd.operation = "SUBTRACT"; fd.inputs[0].default_value = 1; K.new(sx.outputs[1], fd.inputs[1])
        f2 = N.new("ShaderNodeMath"); f2.operation = "POWER"; f2.inputs[1].default_value = 1.6; K.new(fd.outputs[0], f2.inputs[0])
        mu = N.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; K.new(pw.outputs[0], mu.inputs[0]); K.new(f2.outputs[0], mu.inputs[1])
        ml = N.new("ShaderNodeMath"); ml.operation = "MULTIPLY"; ml.inputs[1].default_value = level; K.new(mu.outputs[0], ml.inputs[0])
        e = N.new("ShaderNodeEmission"); e.inputs[0].default_value = (*color, 1); K.new(ml.outputs[0], e.inputs[1])
        t = N.new("ShaderNodeBsdfTransparent"); a = N.new("ShaderNodeAddShader"); K.new(e.outputs[0], a.inputs[0]); K.new(t.outputs[0], a.inputs[1])
        u = N.new("ShaderNodeOutputMaterial"); K.new(a.outputs[0], u.inputs[0]); o.data.materials.append(m)
        o.rotation_mode = "QUATERNION"; o.rotation_quaternion = (at - to).to_track_quat("Z", "Y")
        o.visible_shadow = False; o.visible_diffuse = False
        self.lamps.setdefault(name.split(".")[0], []).append(("scale", ml, level, color)); return o

    # ---- crowd
    def crowd(self, seats, n=14, poses=("watch", "lean", "chin", "arms_fold"), others=("hands_head", "cover", "cheer", "cheer2", "clap", "clap2"), seed=1, dyes=None):
        """seats: [(x, y, z of the floor, facing angle)]. Every fan has a mesh for each pose; fan_pose() swaps them. Cheap: meshes are shared"""
        rng = np.random.default_rng(seed); self.team = people.cast(n, seed, dyes); self.lib = {}
        for i, p in enumerate(self.team):
            for q in set(poses) | set(others):
                o = p.to_blender(p.pose(**{q: 1})); me = o.data; bpy.data.objects.remove(o)
                z = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", z); self.lib[i, q] = (me, float(z.reshape(-1, 3)[:, 2].min()))
        recent = []
        for s, (x, y, z, a) in enumerate(seats):
            i = int(rng.integers(n))
            while i in recent: i = int(rng.integers(n))            # nobody sits near a double
            recent = (recent + [i])[-min(9, n // 2):]; q = poses[int(rng.integers(len(poses)))]
            me, lo = self.lib[i, q]; o = bpy.data.objects.new(f"fan.{s:03d}", me); self.coll.objects.link(o)
            k = float(rng.uniform(0.94, 1.05)); a2 = a + float(rng.normal(0, 0.12))
            o.scale = (k,) * 3; o.location = (x, y, z - lo * k); o.rotation_euler = (0, 0, a2)
            self.fans.append(dict(o=o, who=i, rest=q, at=(x, y, z), k=k, a=a2, u=float(rng.random()), v=float(rng.random())))

    def fan_pose(self, fan, q, dz=0.0, turn=0.0, dx=0.0):
        me, lo = self.lib[fan["who"], q]; o = fan["o"]
        if o.data != me: o.data = me
        o.location = (fan["at"][0] + dx, fan["at"][1], fan["at"][2] - lo * fan["k"] + dz); o.rotation_euler = (0, 0, fan["a"] + turn)

    def fan_mix(self, fan, a, b, k):
        """a fan between two poses, on a mesh of its own"""
        p = self.team[fan["who"]]; o = fan["o"]; v = p.pose(**{a: 1 - k + 1e-3, b: k + 1e-3})
        if "own" not in fan: fan["own"] = self.lib[fan["who"], a][0].copy()
        if o.data != fan["own"]: o.data = fan["own"]
        p.update(o, v); lo = self.lib[fan["who"], a][1] * (1 - k) + self.lib[fan["who"], b][1] * k; o.location = (*fan["at"][:2], fan["at"][2] - lo * fan["k"])

    def mood(self, t, how, since=0.0, smooth=()):
        """the whole crowd: 'hush' sits and breathes, 'shock' hands to the head one after the other, 'joy' jumps and claps"""
        for f in self.fans:
            u, v = f["u"], f["v"]; lag = 0.05 + 0.45 * u; d = t - since - lag
            if how == "hush" or d < 0:
                self.fan_pose(f, f["rest"], turn=0.03 * math.sin(t * (0.5 + v) + 9 * u), dx=0.008 * math.sin(t * (0.7 + u) + 7 * v))
            elif how == "shock" and d < .32 and f["o"].name in smooth:
                k = d / .32; self.fan_mix(f, f["rest"], "cover" if v < .35 or f.get("sits") else "hands_head", k * k * (3 - 2 * k))
            elif how == "shock":
                self.fan_pose(f, "cover" if v < 0.35 or f.get("sits") else "hands_head", turn=0.05 * math.sin(t * 1.3 + 9 * u))
            else:
                ph = t * (2.1 + 0.8 * v) + u
                if v < 0.62:
                    self.fan_pose(f, "cheer" if math.sin(2 * math.pi * ph / 2 + 5 * u) > 0 else "cheer2", dz=0.11 * abs(math.sin(math.pi * ph)), turn=0.1 * math.sin(ph))
                else:
                    self.fan_pose(f, "clap" if (t * 4.4 + u * 3) % 1 < 0.5 else "clap2", dz=0.02 * abs(math.sin(math.pi * ph)))


# light() must also know beams
_light = Set.light
def _with_beams(self, a, b=None, k=0.0):
    keep = {n: [i for i in v if i[0] != "scale"] for n, v in self.lamps.items()}; full = self.lamps
    self.lamps = keep; _light(self, a, b, k); self.lamps = full
    A, B = self.states[a], self.states[b or a]
    for n, items in full.items():
        for kind, d, level, color in items:
            if kind == "scale":
                q = [s.get("lamps", {}).get(n, s.get("lamps", {}).get("*", 1.0)) for s in (A, B)]; q = [max(v) if isinstance(v, (list, tuple)) else v for v in q]
                d.inputs[1].default_value = level * (q[0] * (1 - k) + q[1] * k)
Set.light = _with_beams


def arc(cx, cy, r, a0, a1, n=24):
    return [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cy + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
