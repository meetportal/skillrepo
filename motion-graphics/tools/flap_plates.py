"""Blender (bpy) step of the split-flap film: for every camera view render the blank board once at full quality, the place behind it,
and all flaps together at a few hinge angles. Letters are never rendered here; flap_film.py prints them on afterwards."""
import argparse
import importlib.util
import json
import math
import pathlib
import sys
import tempfile
import time

import cv2
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import flap_core as fc  # noqa: E402

import bpy  # noqa: E402
import OpenEXR  # noqa: E402
import pyoidn  # noqa: E402

LIGHT_ANGLES = [4, 14, 27, 42, 58, 74, 90, 106, 122, 138, 153, 166, 175]
SHADOW_ANGLES = [4, 18, 38, 62, 90, 118, 142, 162, 174]


# ---------------------------------------------------------------- materials
def principled(name, color, rough=0.5, metal=0.0, spec=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Specular IOR Level"].default_value = spec
    return m, m.node_tree, b


def node(nt, kind, **inputs):
    n = nt.nodes.new(kind)
    for k, v in inputs.items():
        if k.startswith("_"):
            setattr(n, k[1:], v)
        else:
            n.inputs[k].default_value = v
    return n


def aov(nt, name, value=1.0):
    a = nt.nodes.new("ShaderNodeOutputAOV")
    a.aov_name = name
    a.inputs["Value"].default_value = value


def scan_nodes(nt, tex, scale, coord):
    """box projected Poly Haven scan; returns colour and roughness sockets"""
    out = []
    for kind in ("diff", "rough"):
        p = fc.CACHE / "tex" / f"{tex}_{kind}_2k.jpg"
        im = bpy.data.images.load(str(p), check_existing=True)
        if kind == "rough":
            im.colorspace_settings.name = "Non-Color"
        t = node(nt, "ShaderNodeTexImage", _image=im, _projection="BOX", _projection_blend=0.2)
        mp = node(nt, "ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (scale,) * 3
        nt.links.new(coord, mp.inputs["Vector"])
        nt.links.new(mp.outputs[0], t.inputs["Vector"])
        out.append(t.outputs["Color"])
    return out


def painted(name, c, k=1.0):
    """paint or metal that was used for thirty years: uneven gloss, fingerprints, dust lying on what faces up, tiny orange peel"""
    m, nt, b = principled(name, c["color"], c["rough"], c.get("metal", 0))
    L = nt.links.new
    co = node(nt, "ShaderNodeTexCoord").outputs["Object"]
    big = node(nt, "ShaderNodeTexNoise", Scale=9 * k, Detail=6, Roughness=0.62)
    fine = node(nt, "ShaderNodeTexNoise", Scale=160 * k, Detail=4, Roughness=0.7)
    smear = node(nt, "ShaderNodeTexNoise", Scale=30 * k, Detail=5, Roughness=0.7, Distortion=1.2)
    if c.get("metal", 0) > 0.5:      # drawn metal: the marks run along the bar
        st = node(nt, "ShaderNodeMapping")
        st.inputs["Scale"].default_value = (0.06, 1.0, 1.0)
        L(co, st.inputs[0])
        smear.inputs["Distortion"].default_value = 0.0
        smear.inputs["Scale"].default_value = 420 * k
        L(st.outputs[0], smear.inputs["Vector"])
        L(co, big.inputs["Vector"])
        L(co, fine.inputs["Vector"])
    else:
        for n in (big, fine, smear):
            L(co, n.inputs["Vector"])
    dr = 0.04 if c.get("metal", 0) > 0.5 else 0.10
    rr = node(nt, "ShaderNodeMapRange", **{"From Min": 0.3, "From Max": 0.7, "To Min": max(0.05, c["rough"] - dr), "To Max": c["rough"] + dr})
    L(smear.outputs[0], rr.inputs["Value"])
    L(rr.outputs[0], b.inputs["Roughness"])
    geo = node(nt, "ShaderNodeNewGeometry")
    sep = node(nt, "ShaderNodeSeparateXYZ")
    L(geo.outputs["Normal"], sep.inputs[0])
    up = node(nt, "ShaderNodeMapRange", **{"From Min": 0.15, "From Max": 0.95, "To Min": 0.0, "To Max": 0.75 * c.get("dust", 0.5)})
    L(sep.outputs["Z"], up.inputs["Value"])
    film = node(nt, "ShaderNodeMapRange", **{"From Min": 0.42, "From Max": 0.80, "To Min": 0.0, "To Max": 0.10 * c.get("dust", 0.5)})
    L(big.outputs[0], film.inputs["Value"])
    add = node(nt, "ShaderNodeMath", _operation="ADD", _use_clamp=True)
    L(up.outputs[0], add.inputs[0])
    L(film.outputs[0], add.inputs[1])
    mul = node(nt, "ShaderNodeMath", _operation="MULTIPLY")
    L(add.outputs[0], mul.inputs[0])
    sp = node(nt, "ShaderNodeMapRange", **{"From Min": 0.25, "From Max": 0.6, "To Min": 0.35, "To Max": 1.0})
    L(fine.outputs[0], sp.inputs["Value"])
    L(sp.outputs[0], mul.inputs[1])
    mix = node(nt, "ShaderNodeMix", _data_type="RGBA")
    base = c["color"]
    mix.inputs["A"].default_value = (*base, 1)
    if c.get("scan"):
        col, _ = scan_nodes(nt, c["scan"], c.get("scan_scale", 2.0), co)
        tint = node(nt, "ShaderNodeMix", _data_type="RGBA", _blend_type="MULTIPLY")
        tint.inputs["Factor"].default_value = 1
        L(col, tint.inputs["A"])
        g = c.get("scan_gain", 1.0)
        tint.inputs["B"].default_value = (*[g * x for x in base], 1)
        L(tint.outputs["Result"], mix.inputs["A"])
    mix.inputs["B"].default_value = (*c.get("dust_color", [0.30, 0.27, 0.23]), 1)
    L(mul.outputs[0], mix.inputs["Factor"])
    L(mix.outputs["Result"], b.inputs["Base Color"])
    bump = node(nt, "ShaderNodeBump", Strength=0.06, Distance=0.0006)
    L(fine.outputs[0], bump.inputs["Height"])
    L(bump.outputs[0], b.inputs["Normal"])
    return m


def flap_material(c):
    """matt black plastic; the shade of every flap comes from a colour attribute"""
    m, nt, b = principled("flap", c["color"], c["rough"], 0, 0.42)
    L = nt.links.new
    at = node(nt, "ShaderNodeVertexColor", _layer_name="shade")
    mix = node(nt, "ShaderNodeMix", _data_type="RGBA", _blend_type="MULTIPLY")
    mix.inputs["Factor"].default_value = 1
    mix.inputs["A"].default_value = (*c["color"], 1)
    L(at.outputs[0], mix.inputs["B"])
    L(mix.outputs["Result"], b.inputs["Base Color"])
    co = node(nt, "ShaderNodeTexCoord").outputs["Object"]
    n = node(nt, "ShaderNodeTexNoise", Scale=70, Detail=5, Roughness=0.7)
    L(co, n.inputs["Vector"])
    r = node(nt, "ShaderNodeMapRange", **{"From Min": 0.3, "From Max": 0.7, "To Min": c["rough"] - 0.07, "To Max": c["rough"] + 0.10})
    L(n.outputs[0], r.inputs["Value"])
    L(r.outputs[0], b.inputs["Roughness"])
    g = node(nt, "ShaderNodeTexNoise", Scale=1500, Detail=2)
    L(co, g.inputs["Vector"])
    bp = node(nt, "ShaderNodeBump", Strength=0.10, Distance=0.0002)
    L(g.outputs[0], bp.inputs["Height"])
    L(bp.outputs[0], b.inputs["Normal"])
    aov(nt, "flap")
    return m


# ---------------------------------------------------------------- meshes
def mesh_obj(name, verts, faces, mat, shade=None, smooth=False, parent=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(map(float, v)) for v in verts], [], faces)
    me.materials.append(mat)
    if shade is not None:
        a = me.color_attributes.new("shade", "FLOAT_COLOR", "POINT")
        a.data.foreach_set("color", np.asarray(shade, np.float32).ravel())
    if smooth:
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(40))
    me.update()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if parent:
        o.parent = parent
    return o


BOXF = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]


def flap_verts(cx, cz, deg, w=fc.FW, l0=fc.R0, l1=fc.R0 + fc.FL, back=0.0):
    """eight corners of one flap at an angle; the first four are the face that looks at the viewer when standing"""
    t = math.radians(deg)
    d = np.array([0, -math.sin(t), math.cos(t)])       # along the flap
    n = np.array([0, -math.cos(t), -math.sin(t)])      # out of its front face
    c = np.array([cx, back, cz])
    x = np.array([w / 2, 0, 0])
    a, b = c + d * l0, c + d * l1
    f = n * fc.TH / 2
    return [a - x + f, a + x + f, b + x + f, b - x + f, a - x - f, a + x - f, b + x - f, b - x - f]


class Flaps:
    """many flaps in one mesh, so a new angle is one array write"""

    def __init__(self, items, mat, parent, name):
        self.items = items
        v, f, s = [], [], []
        for (cx, cz, deg, back, sh, l1) in items:
            k = len(v)
            v += flap_verts(cx, cz, deg, back=back, l1=l1)
            f += [tuple(k + i for i in q) for q in BOXF]
            s += [(sh, sh, sh, 1)] * 8
        self.o = mesh_obj(name, v, f, mat, s, parent=parent)
        b = self.o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method = 0.0003, 2, "ANGLE"

    def angle(self, deg):
        v = np.array([p for (cx, cz, _, back, _, l1) in self.items for p in flap_verts(cx, cz, deg, back=back, l1=l1)], np.float32)
        self.o.data.vertices.foreach_set("co", v.ravel())
        self.o.data.update()


def sheet(cols, rows, mat, parent):
    """front sheet with a rounded, bevelled window for every module"""
    rad, seg = 0.0045, 5
    hw, hh = fc.WIN_W / 2, fc.WIN_H / 2
    pts = []
    for sx, sz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((sx * (hw - rad) + rad * math.cos(a), sz * (hh - rad) + rad * math.sin(a), math.cos(a), math.sin(a)))
    n = len(pts)
    b = 0.0014
    prof = [(-b, 0.0), (-b * 0.62, 0.0001), (-b * 0.29, b * 0.29), (-0.0001, b * 0.62), (0, b), (0, 0.012)]
    V, F = [], []
    y0 = -fc.RECESS
    for r in range(rows):
        for c in range(cols):
            cx, cz = fc.cell_centre(c, r, cols, rows)
            k = len(V)
            for (x, z, nx, nz) in pts:                       # outer loop on the module border
                s = max(abs(x) / (fc.PW / 2), abs(z) / (fc.PH / 2))
                V.append((cx + x / s, y0, cz + z / s))
            for (o, d) in prof:                              # loops into the window (o is negative outside)
                for (x, z, nx, nz) in pts:
                    V.append((cx + x - nx * o, y0 + d, cz + z - nz * o))
            for lp in range(len(prof)):
                for i in range(n):
                    j = (i + 1) % n
                    F.append((k + lp * n + i, k + lp * n + j, k + (lp + 1) * n + j, k + (lp + 1) * n + i))
            for (sx, sz) in ((1, 1), (-1, 1), (-1, -1), (1, -1)):
                q = {(1, 1): 0, (-1, 1): 1, (-1, -1): 2, (1, -1): 3}[sx, sz]
                V.append((cx + sx * fc.PW / 2, y0, cz + sz * fc.PH / 2))
                ci = len(V) - 1
                for i in range(q * (seg + 1), q * (seg + 1) + seg):
                    F.append((k + i, ci, k + i + 1))
    return mesh_obj("sheet", V, F, mat, smooth=True, parent=parent)


def box(name, c, s, mat, parent=None, bevel=0.0, seg=3):
    x, y, z = (np.array(s) / 2)
    v = [(-x, -y, -z), (x, -y, -z), (x, -y, z), (-x, -y, z), (-x, y, -z), (x, y, -z), (x, y, z), (-x, y, z)]
    o = mesh_obj(name, v, BOXF, mat, parent=parent)
    o.location = c
    if bevel:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments = bevel, seg
        b.harden_normals = True
        o.data.shade_smooth()
    return o


def cylinder(name, c, r, l, mat, axis="Z", parent=None, n=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=l, location=c)
    o = bpy.context.object
    o.name = name
    if axis == "X":
        o.rotation_euler[1] = math.pi / 2
    if axis == "Y":
        o.rotation_euler[0] = math.pi / 2
    o.data.materials.append(mat)
    o.data.shade_smooth()
    o.data.set_sharp_from_angle(angle=math.radians(40))
    if parent:
        o.parent = parent
    return o


def text(name, s, font, size, c, mat, parent=None, depth=0.0006, align="LEFT", track=1.05):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = s
    cu.font = bpy.data.fonts.load(str(fc.CACHE / "fonts" / f"{font}.ttf"), check_existing=True)
    cu.size, cu.extrude, cu.align_x, cu.align_y, cu.space_character = size, depth, align, "CENTER", track
    cu.materials.append(mat)
    o = bpy.data.objects.new(name, cu)
    o.location = c
    o.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.scene.collection.objects.link(o)
    if parent:
        o.parent = parent
    return o


# ---------------------------------------------------------------- the board
class Board:
    def __init__(self, spec):
        B, T = spec["board"], spec["theme"]
        self.cols, self.rows = cols, rows = B["cols"], B["rows"]
        self.root = bpy.data.objects.new("board", None)
        bpy.context.scene.collection.objects.link(self.root)
        R = self.root
        frame, rail, case = painted("frame", T["frame"]), painted("rail", T["rail"]), painted("case", T["box"])
        fm = flap_material(T["flap"])
        dark = principled("inside", (0.006, 0.006, 0.006), 0.8)[0]
        steel = painted("steel", {"color": [0.33, 0.33, 0.34], "rough": 0.38, "metal": 1.0, "dust": 0.4}, 4)
        ivory = principled("spool", (0.16, 0.15, 0.13), 0.55)[0]
        sheet(cols, rows, frame, R)
        still, fall = [], []
        spool_v, spool_f, pin_v, pin_f = [], [], [], []
        for r in range(rows):
            for c in range(cols):
                cx, cz = fc.cell_centre(c, r, cols, rows)
                a, b = fc.rest_angles(r, c)
                for k in range(5):      # the flaps waiting behind the top one and the ones that already fell
                    s1 = 0.78 + 0.5 * fc.h01("s", r, c, k)
                    s2 = 0.78 + 0.5 * fc.h01("u", r, c, k)
                    if k == 0:
                        still += [(cx, cz, a, 0, 1.0, fc.R0 + fc.FL), (cx, cz, b, 0, 1.0, fc.R0 + fc.FL)]
                    else:
                        still += [(cx, cz, a - 2.3 * k, 0.0022 * k, s1, fc.R0 + fc.FL - 0.0004 * k * fc.h01("i", r, c, k)),
                                  (cx, cz, b + 1.5 * k, 0.0016 * k, s2, fc.R0 + fc.FL + 0.0007 * k * (0.4 + fc.h01("j", r, c, k)))]
                fall.append((cx, cz, 90, 0, 1.0, fc.R0 + fc.FL))
                for sx in (-1, 1):      # notched spool rims and the hinge pins of the flaps
                    x = cx + sx * (fc.FW / 2 + 0.0022)
                    n, k = 36, len(spool_v)
                    for i in range(n):
                        rad = 0.0125 if i % 3 else 0.0106
                        q = 2 * math.pi * i / n
                        spool_v += [(x - 0.0007, 0.0125 + rad * math.cos(q), cz + rad * math.sin(q)), (x + 0.0007, 0.0125 + rad * math.cos(q), cz + rad * math.sin(q))]
                    spool_f += [tuple(k + 2 * i for i in range(n)), tuple(k + 2 * i + 1 for i in reversed(range(n)))]
                    spool_f += [(k + 2 * i, k + 2 * i + 1, k + 2 * ((i + 1) % n) + 1, k + 2 * ((i + 1) % n)) for i in range(n)]
                    k = len(pin_v)
                    x0, x1 = sorted((cx + sx * (fc.FW / 2 - 0.004), cx + sx * (fc.FW / 2 + 0.0034)))
                    for i in range(12):
                        q = 2 * math.pi * i / 12
                        pin_v += [(x0, -0.0001 + 0.00075 * math.cos(q), cz + 0.00075 * math.sin(q)), (x1, -0.0001 + 0.00075 * math.cos(q), cz + 0.00075 * math.sin(q))]
                    pin_f += [(k + 2 * i, k + 2 * i + 1, k + 2 * ((i + 1) % 12) + 1, k + 2 * ((i + 1) % 12)) for i in range(12)]
                    pin_f += [tuple(k + 2 * i + 1 for i in range(12)), tuple(k + 2 * i for i in reversed(range(12)))]
        self.still = Flaps(still, fm, R, "still")
        self.fall = Flaps(fall, fm, R, "fall")
        mesh_obj("spools", spool_v, spool_f, ivory, parent=R)
        mesh_obj("pins", pin_v, pin_f, steel, smooth=True, parent=R)
        w, h = cols * fc.PW, rows * fc.PH
        box("back", (0, 0.05, 0), (w, 0.01, h), dark, R)
        for c in range(cols + 1):
            box(f"wall{c}", ((c - cols / 2) * fc.PW, 0.028, 0), (0.0025, 0.055, h), dark, R)
        for r in range(rows + 1):       # a bar between the rows, catching the light along its edge
            z = (rows / 2 - r) * fc.PH
            box(f"shelf{r}", (0, 0.028, z), (w, 0.055, 0.003), dark, R)
            box(f"rail{r}", (0, -fc.RECESS - 0.0022, z), (w + 0.004, 0.0062, 0.0105), rail, R, 0.0022, 4)
            for x in np.arange(-w / 2 + 0.03, w / 2, 0.2):
                cylinder(f"screw{r}", (x, -fc.RECESS - 0.0056, z), 0.0023, 0.0012, steel, "Y", R, 20)
        m = B.get("margin", 0.05)
        head = B.get("head", 0.15) if B.get("title") else m
        W2, top, bot = w / 2 + m, h / 2 + head, -h / 2 - m
        d = 0.20
        y = -fc.RECESS - 0.012
        for (cx, cz, sx, sz) in ((-w / 2 - m / 2, (top + bot) / 2, m, top - bot), (w / 2 + m / 2, (top + bot) / 2, m, top - bot), (0, -h / 2 - m / 2, w, m)):
            box("case", (cx, y + d / 2, cz), (sx, d, sz), case, R, 0.007, 5)
        box("casetop", (0, y + d / 2, h / 2 + head / 2), (w, d, head), case, R, 0.007, 5)
        for sx in (-1, 1):              # corner screws
            for z in (top - 0.018, bot + 0.018):
                cylinder("bolt", (sx * (W2 - m / 2), y - 0.001, z), 0.0052, 0.003, steel, "Y", R, 32)
        if B.get("title"):
            tm, _, _ = principled("titleink", T["title"]["color"], T["title"].get("rough", 0.45), T["title"].get("metal", 0))
            pl = painted("titleplate", {**T["frame"], "color": T["title"]["plate"]})
            ph = head * 0.68
            box("plate", (0, y - 0.0015, h / 2 + head / 2), (w - 0.02, 0.004, ph), pl, R, 0.0015, 3)
            text("title", B["title"], B.get("title_font", T["flap"]["font"]), ph * B.get("title_size", 0.86), (-w / 2 + 0.035 if B.get("title_align", "left") == "left" else 0, y - 0.0038, h / 2 + head / 2 - ph * 0.03), tm, R,
                 align="LEFT" if B.get("title_align", "left") == "left" else "CENTER", track=B.get("title_track", 1.12))
        for sx in (-1, 1):              # hangers
            up = max(0.05, T["hall"].get("ceiling", 1.17) - top)      # the board lies over the place, so a rod must end at the roof
            cylinder("rod", (sx * w * 0.36, y + d / 2, top + up / 2), 0.011, up, steel, "Z", R)
            cylinder("collar", (sx * w * 0.36, y + d / 2, top + 0.010), 0.026, 0.020, steel, "Z", R)


# ---------------------------------------------------------------- scene and passes
def world(path, rot, strength, tint):
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes["Background"]
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(str(path), check_existing=True)
    mp, co = nt.nodes.new("ShaderNodeMapping"), nt.nodes.new("ShaderNodeTexCoord")
    mp.inputs["Rotation"].default_value = (0, 0, math.radians(rot))
    mul = nt.nodes.new("ShaderNodeMix")
    mul.data_type, mul.blend_type = "RGBA", "MULTIPLY"
    mul.inputs["Factor"].default_value = 1
    mul.inputs["B"].default_value = (*tint, 1)
    nt.links.new(co.outputs["Generated"], mp.inputs[0])
    nt.links.new(mp.outputs[0], env.inputs[0])
    nt.links.new(env.outputs[0], mul.inputs["A"])
    nt.links.new(mul.outputs["Result"], bg.inputs[0])
    bg.inputs[1].default_value = strength
    return bg, mp


def add_light(l):
    d = bpy.data.lights.new(l.get("name", "l"), l.get("type", "AREA"))
    d.energy, d.color = l["power"], l["color"]
    if d.type == "AREA":
        d.shape = "RECTANGLE"
        d.size, d.size_y = l["size"]
        d.spread = math.radians(l.get("spread", 180))
    o = bpy.data.objects.new(d.name, d)
    if l.get("gobo"):                    # a light whose share is kept apart, so a fan can turn in front of it later
        vl = bpy.context.scene.view_layers[0]
        if "gobo" not in vl.lightgroups:
            vl.lightgroups.add(name="gobo")
        o.lightgroup = "gobo"
    o.location = l["at"]
    from mathutils import Vector
    o.rotation_euler = (Vector(l["to"]) - Vector(l["at"])).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o


def set_camera(cam: fc.Cam, dof=True):
    from mathutils import Matrix
    sc = bpy.context.scene
    if not sc.camera:
        d = bpy.data.cameras.new("cam")
        o = bpy.data.objects.new("cam", d)
        sc.collection.objects.link(o)
        sc.camera = o
    o, d = sc.camera, sc.camera.data
    right, down, fwd = cam.R
    m = np.eye(4)
    m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = right, -down, -fwd, cam.pos
    o.matrix_world = Matrix(m.tolist())
    d.sensor_fit, d.sensor_width = "HORIZONTAL", 36.0
    d.lens = cam.f * 36.0 / cam.w
    d.shift_x = -(cam.cx - cam.w / 2) / cam.w
    d.shift_y = (cam.cy - cam.h / 2) / cam.w
    d.clip_start, d.clip_end = 0.01, 500
    d.dof.use_dof = dof
    d.dof.focus_distance = cam.zf
    d.dof.aperture_fstop = d.lens / 1000 / cam.ap
    d.dof.aperture_blades = 9
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = cam.w, cam.h, 100


def render(spp, mask=False):
    """one Cycles picture as float32 arrays: colour, alpha, light on a white card (diffuse light), flap mask; colour and light denoised"""
    sc = bpy.context.scene
    sc.cycles.samples = spp
    with tempfile.TemporaryDirectory() as td:
        sc.render.filepath = f"{td}/p"
        t0 = time.time()
        bpy.ops.render.render(write_still=True)
        if "--time" in sys.argv:
            print(f"  cycles {sc.render.resolution_x}x{sc.render.resolution_y} {spp} spp {time.time() - t0:.1f}s", flush=True)
        f = next(pathlib.Path(td).iterdir())
        ex = OpenEXR.File(str(f), separate_channels=True)
        ch = {}
        for part in ex.parts:
            for k, v in part.channels.items():
                ch[k] = np.array(v.pixels, np.float32)

    def get(p, names="RGB"):
        ks = [next(k for k in ch if k.endswith(f"{p}.{n}")) for n in names]
        return np.ascontiguousarray(np.stack([ch[k] for k in ks], -1))
    alb, nrm = np.clip(get("Denoising Albedo"), 0, 1), get("Denoising Normal", "XYZ")
    dn = lambda im: pyoidn.denoise(np.ascontiguousarray(im), albedo=alb, normal=nrm, hdr=True)  # noqa: E731
    ks = [k for k in ch if k.split(".")[-2].endswith("Combined") and k[-1] in "RGB"]
    C = np.ascontiguousarray(np.stack([ch[next(k for k in ks if k.endswith(n))] for n in "RGB"], -1))
    A = ch[next(k for k in ch if k.endswith("Combined.A"))]
    out = {"C": dn(C), "A": A}
    out["Z"] = ch[next(k for k in ch if "Mist" in k)]
    if mask:
        L = get("Diffuse Direct") + get("Diffuse Indirect")
        out["D"] = dn(L)
        g = [k for k in ch if "Combined_gobo" in k]
        if g:
            K = dn(np.stack([ch[next(k for k in g if k.endswith(f".{n}"))] for n in "RGB"], -1))
            out["K"] = (K.mean(-1) / (out["C"].mean(-1) + 1e-5)).clip(0, 1)
        out["M"] = ch[next(k for k in ch if ".flap" in k and k.split(".")[-1] in ("V", "X", "flap"))]
    return out


def setup_scene(threads):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device, c.use_denoising, c.use_adaptive_sampling = "CPU", False, True
    c.adaptive_threshold = 0.035
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = 4, 2, 3, 2
    c.sample_clamp_indirect = 4.0
    c.caustics_reflective = c.caustics_refractive = False
    sc.render.threads_mode, sc.render.threads = "FIXED", threads
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = "Raw"
    s = sc.render.image_settings
    s.media_type = "MULTI_LAYER_IMAGE"
    s.file_format = "OPEN_EXR_MULTILAYER"
    s.color_depth, s.exr_codec = "32", "NONE"
    v = sc.view_layers[0]
    v.use_pass_diffuse_direct = v.use_pass_diffuse_indirect = True
    v.cycles.denoising_store_passes = True
    v.use_pass_mist = True
    a = v.aovs.add()
    a.name, a.type = "flap", "VALUE"
    return sc


def uv_points(nu, nv):
    return (np.arange(nu) + 0.5) / nu, (np.arange(nv) + 0.5) / nv


def flap_points(cx, cz, deg, U, V, side):
    """points on a face of a flap: u across 0..1, v from the hinge 0..1; side +1 is the printed front, -1 the back"""
    t = np.radians(deg)
    d = np.array([0, -np.sin(t), np.cos(t)])
    n = np.array([0, -np.cos(t), -np.sin(t)])
    p = np.array([cx, 0, cz]) + d * (fc.R0 + fc.FL * V[..., None]) + n * side * fc.TH / 2
    p[..., 0] += (U - 0.5) * fc.FW
    return p, n * side


def bake_lights(cam, rnd, cols, rows, deg, grid):
    """read the light on every flap face out of a picture where all flaps stand at one angle"""
    nu, nv = grid
    u, v = uv_points(nu, nv)
    U, V = np.meshgrid(0.04 + 0.92 * u, 0.03 + 0.94 * v)
    D = np.full((rows, cols, 2, nv, nu, 3), np.nan, np.float32)
    G = D.copy()
    h, w = rnd["A"].shape
    for r in range(rows):
        for c in range(cols):
            cx, cz = fc.cell_centre(c, r, cols, rows)
            for s, side in enumerate((1, -1)):
                p, n = flap_points(cx, cz, deg, U, V, side)
                view = p.mean((0, 1)) - cam.pos
                if -(n @ view) / np.linalg.norm(view) < 0.10:
                    continue
                q, _ = cam.project(p)
                x, y = np.round(q[..., 0] - 0.5).astype(int), np.round(q[..., 1] - 0.5).astype(int)
                ok = (x >= 0) & (x < w) & (y >= 0) & (y < h)
                if ok.sum() < 3:
                    continue
                x, y = x.clip(0, w - 1), y.clip(0, h - 1)
                good = ok & (rnd["M"][y, x] > 0.8)
                Lq = np.where(good[..., None], rnd["D"][y, x], np.nan)
                Cq = np.where(good[..., None], rnd["C"][y, x], np.nan)
                D[r, c, s], G[r, c, s] = Lq, Cq
    return D, G


def fill(a):
    """close holes: along the flap, then between angles, then between neighbours"""
    m = np.nanmean(np.where(np.isnan(a), np.nan, a), axis=(4, 5), keepdims=True)
    a = np.where(np.isnan(a), m, a)
    K = a.shape[0]
    for order in (range(1, K), range(K - 2, -1, -1)):
        for i in order:
            j = i - 1 if order.step == 1 else i + 1
            a[i] = np.where(np.isnan(a[i]), a[j], a[i])
    a = np.where(np.isnan(a), np.nanmean(a, axis=(1, 2), keepdims=True), a)
    return np.nan_to_num(a, nan=0.0).astype(np.float32)


def plates(spec, names, quality, threads, over=1.10, look=False):
    T, B = spec["theme"], spec["board"]
    out = fc.ROOT / "out/flap" / spec["id"] / ("look_plates" if look else "plates")
    out.mkdir(parents=True, exist_ok=True)
    sc = setup_scene(threads)
    board = Board(spec)
    hall = T["hall"]
    bg, mp = world(fc.CACHE / "hdri" / f"{hall['hdri']}_{hall['res']}.hdr", hall["rot"], hall["light"], hall["tint"])
    lights = [add_light(l) for l in T["lights"]]
    for o in lights:
        o.visible_camera = False
    place = None
    pp = fc.ROOT / "reels" / spec["id"] / "place.py"
    if pp.exists():                      # a film may build its own set: reels/<id>/place.py with build(spec, tools) -> list of objects
        sp = importlib.util.spec_from_file_location("place", pp)
        mod = importlib.util.module_from_spec(sp)
        sp.loader.exec_module(mod)
        place = mod.build(spec, sys.modules[__name__])
    if place is None and hall.get("set"):
        import flap_places
        place = flap_places.PLACES[hall["set"]](spec, T)
    place = place.done() if hasattr(place, "done") else place or []
    board_objs = [o for o in bpy.data.objects if o.parent == board.root]
    # samples of the board, samples of an angle, size of the board, size of an angle
    q = {"draft": (24, 12, 0.5, 0.25), "good": (48, 12, 1.0, 0.3), "best": (160, 32, 1.0, 0.4)}[quality]
    def place_plate(v, full, q):
        """the place alone, seen by the same camera"""
        for o in board_objs:
            o.visible_camera = o.visible_glossy = False
        for o in place:
            o.visible_camera = True
        bg.inputs[1].default_value = hall["show"]
        far = 0.5 if q[2] == 1.0 and full.coc(1e6) > 9 else 1.0      # what is far out of focus does not need every pixel
        set_camera(fc.Cam(v, B["cols"], B["rows"], over, q[2] * far))
        sc.render.film_transparent = False
        ms = sc.world.mist_settings
        ms.start, ms.depth, ms.falloff = 0.0, 60.0, "LINEAR"
        back = render(max(24, q[0] if place else q[0] // 3))
        x = back["C"]
        hz = hall.get("haze")            # dusty air: things fade towards its colour with distance (`far` in board metres)
        if hz:
            k = (1 - np.exp(-back["Z"] * 60.0 / hz["far"]))[..., None] * hz.get("most", 0.85)
            x = x * (1 - k) + k * np.array(hz["color"], np.float32)
        if x.shape[1] != full.w:
            x = cv2.resize(x, (full.w, full.h), interpolation=cv2.INTER_CUBIC).clip(0)
        return x

    for name in names:
        t0 = time.time()
        v = spec["views"][name]
        full = fc.Cam(v, B["cols"], B["rows"], over, q[2])
        light_scale = q[3]
        half = fc.Cam(v, B["cols"], B["rows"], over, light_scale)
        mp.inputs["Rotation"].default_value = (0, 0, math.radians(v.get("rot", hall["rot"])))
        for o, l in zip(lights, T["lights"]):
            k = v.get("lights", {}).get(l["name"], 1.0)
            o.data.energy = l["power"] * k
        res = {}
        # 1 the blank board
        set_camera(full)
        for o in board_objs:
            o.visible_camera = o.visible_glossy = True
        for o in place:
            o.visible_camera = False
        board.fall.o.hide_render = True
        bg.inputs[1].default_value = hall["light"] * v.get("light", 1.0)
        sc.render.film_transparent = True
        rest = render(q[0], True)
        res |= {"C": rest["C"], "A": rest["A"], "D": rest["D"], "M": rest["M"]}
        if "K" in rest:
            res["K"] = rest["K"]
        res["bg"] = place_plate(v, full, q) if look or rest["A"].min() < 0.995 else np.zeros_like(rest["C"])
        for o in board_objs:
            o.visible_camera = o.visible_glossy = True
        for o in place:
            o.visible_camera = False
        bg.inputs[1].default_value = hall["light"] * v.get("light", 1.0)
        sc.render.film_transparent = True
        t1 = time.time()
        if look:                         # light and lens only: letters can be printed, flaps in the air get flat light
            d, g = bake_lights(full, rest, B["cols"], B["rows"], 178.0, (6, 5))
            up = np.nanmean(d, axis=2, keepdims=True).repeat(2, 2)[None].repeat(len(LIGHT_ANGLES), 0)
            res["L"], res["G"], res["S"] = fill(up), fill(up * T["flap"]["color"][0]), np.ones((len(SHADOW_ANGLES), full.h // 4, full.w // 4, 2), np.float32)
            np.savez(out / f"{name}.npz", over=over, view=json.dumps(v), scale=q[2], sscale=q[2] / 4, sa=SHADOW_ANGLES, la=LIGHT_ANGLES, **{k: x.astype(np.float32) for k, x in res.items()})
            print(f"LOOK {name} {t1 - t0:.0f}s", flush=True)
            continue
        # 3 all flaps at a few angles: seen (light on the flap) and unseen (its shadow on what stands behind)
        set_camera(half)
        base = render(q[1] * 2, True)
        board.fall.o.hide_render = False
        board.fall.o.visible_camera = False
        S = []
        for a in SHADOW_ANGLES:
            board.fall.angle(a)
            x = render(q[1], True)
            lum = lambda k: (x[k].mean(-1) + 1e-4) / (base[k].mean(-1) + 1e-4)  # noqa: E731
            S.append(np.stack([lum("D"), lum("C")], -1).clip(0, 1.6))
        board.fall.o.visible_camera = True
        grid = (14, 10) if v["across"] > 4 else (40, 30)
        Ls, Gs = [], []
        for a in LIGHT_ANGLES:
            board.fall.angle(a)
            d, g = bake_lights(half, render(q[1], True), B["cols"], B["rows"], a, grid)
            Ls.append(d)
            Gs.append(g)
        import warnings
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            res["L"], res["G"] = fill(np.stack(Ls)), fill(np.stack(Gs))
        res["S"] = np.stack(S)
        np.savez(out / f"{name}.npz", over=over, view=json.dumps(v), scale=q[2], sscale=light_scale, sa=SHADOW_ANGLES, la=LIGHT_ANGLES, **{k: x.astype(np.float16 if k != "bg" else np.float32) for k, x in res.items()})
        print(f"PLATE {name} full {t1 - t0:.0f}s angles {time.time() - t1:.0f}s", flush=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Render the plates of a split-flap film")
    ap.add_argument("id")
    ap.add_argument("--views", default="")
    ap.add_argument("--quality", default="good", choices=["draft", "good", "best"])
    ap.add_argument("--threads", type=int, default=4)
    ap.add_argument("--time", action="store_true")
    ap.add_argument("--look", action="store_true", help="only the place and the resting board, to judge framing and light in seconds")
    a = ap.parse_args()
    sp = fc.load_spec(a.id)
    used = list(dict.fromkeys(s["view"] for s in sp["shots"]))
    plates(sp, a.views.split(",") if a.views else used, a.quality, a.threads, look=a.look)
