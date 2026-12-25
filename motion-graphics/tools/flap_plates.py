"""Blender (bpy) step of the split-flap film: for every camera view render the blank board once at full quality, the place behind it,
and all flaps together at a few hinge angles. Letters are never rendered here; flap_film.py prints them on afterwards."""
import argparse
import importlib.util
import json
import math
import os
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


def flap_verts(cx, cz, deg, w=None, l0=fc.R0, l1=None, back=0.0):
    """eight corners of one flap at an angle; the first four are the face that looks at the viewer when standing"""
    w, l1 = w or fc.FW, l1 or fc.R0 + fc.FL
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
        if len(items) < 1500:            # on a wall nobody can see the round of an edge
            b = self.o.modifiers.new("b", "BEVEL")
            b.width, b.segments, b.limit_method = 0.0003, 2, "ANGLE"

    def angle(self, deg):
        v = np.array([p for (cx, cz, _, back, _, l1) in self.items for p in flap_verts(cx, cz, deg, back=back, l1=l1)], np.float32)
        self.o.data.vertices.foreach_set("co", v.ravel())
        self.o.data.update()


def sheet(cols, rows, mat, parent):
    """front sheet with a rounded, bevelled window for every module"""
    rad, seg = (0.0045, 5) if cols * rows < 300 else (0.0030, 2)
    hw, hh = fc.WIN_W / 2, fc.WIN_H / 2
    pts = []
    for sx, sz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((sx * (hw - rad) + rad * math.cos(a), sz * (hh - rad) + rad * math.sin(a), math.cos(a), math.sin(a)))
    n = len(pts)
    b = min(0.0014, 0.62 * min(fc.PW - fc.WIN_W, fc.PH - fc.WIN_H) / 2)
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
        fm = self.fm = flap_material(T["flap"])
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
                for k in range(5 if cols * rows < 300 else 2):      # the flaps waiting behind the top one and the ones that already fell
                    s1 = 0.78 + 0.5 * fc.h01("s", r, c, k)
                    s2 = 0.78 + 0.5 * fc.h01("u", r, c, k)
                    if k == 0:
                        still += [(cx, cz, a, 0, 1.0, fc.R0 + fc.FL), (cx, cz, b, 0, 1.0, fc.R0 + fc.FL)]
                    else:
                        still += [(cx, cz, a - 2.3 * k, 0.0022 * k, s1, fc.R0 + fc.FL - 0.0004 * k * fc.h01("i", r, c, k)),
                                  (cx, cz, b + 1.5 * k, 0.0016 * k, s2, fc.R0 + fc.FL + 0.0007 * k * (0.4 + fc.h01("j", r, c, k)))]
                fall.append((cx, cz, 90, 0, 1.0, fc.R0 + fc.FL))
                for sx in (-1, 1) if cols * rows < 300 else ():      # notched spool rims and the hinge pins of the flaps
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
        if spool_v:
            mesh_obj("spools", spool_v, spool_f, ivory, parent=R)
            mesh_obj("pins", pin_v, pin_f, steel, smooth=True, parent=R)
        w, h = cols * fc.PW, rows * fc.PH
        box("back", (0, 0.05, 0), (w, 0.01, h), dark, R)
        for c in range(cols + 1):
            box(f"wall{c}", ((c - cols / 2) * fc.PW, 0.028, 0), (0.0025, 0.055, h), dark, R)
        for r in range(rows + 1):       # a bar between the rows, catching the light along its edge
            z = (rows / 2 - r) * fc.PH
            box(f"shelf{r}", (0, 0.028, z), (w, 0.055, 0.003), dark, R)
            if fc.BAR:
                box(f"rail{r}", (0, -fc.RECESS - 0.0022, z), (w + 0.004, 0.0062, fc.BAR), rail, R, min(0.0022, fc.BAR * 0.3), 4)
            for x in np.arange(-w / 2 + 0.03, w / 2, 0.2) if fc.BAR > 0.008 else ():
                cylinder(f"screw{r}", (x, -fc.RECESS - 0.0056, z), 0.0023, 0.0012, steel, "Y", R, 20)
        k = 1 / B["unit"]               # case, screws and rods keep their real size whatever the size of a module
        m = B.get("margin", 0.05) * k
        head = B.get("head", 0.15) * k if B.get("title") else m
        W2, top, bot = w / 2 + m, h / 2 + head, -h / 2 - m
        d = 0.20 * k
        y = -fc.RECESS - 0.012 * min(1, k)
        for (cx, cz, sx, sz) in ((-w / 2 - m / 2, (top + bot) / 2, m, top - bot), (w / 2 + m / 2, (top + bot) / 2, m, top - bot), (0, -h / 2 - m / 2, w, m)):
            box("case", (cx, y + d / 2, cz), (sx, d, sz), case, R, 0.007 * k, 5)
        box("casetop", (0, y + d / 2, h / 2 + head / 2), (w, d, head), case, R, 0.007 * k, 5)
        for sx in (-1, 1):              # corner screws
            for z in (top - 0.018 * k, bot + 0.018 * k):
                cylinder("bolt", (sx * (W2 - m / 2), y - 0.001 * k, z), 0.0052 * k, 0.003 * k, steel, "Y", R, 32)
        if B.get("title"):
            tm, _, _ = principled("titleink", T["title"]["color"], T["title"].get("rough", 0.45), T["title"].get("metal", 0))
            pl = painted("titleplate", {**T["frame"], "color": T["title"]["plate"]})
            ph = head * 0.68
            box("plate", (0, y - 0.0015 * k, h / 2 + head / 2), (w - 0.02 * k, 0.004 * k, ph), pl, R, 0.0015 * k, 3)
            text("title", B["title"], B.get("title_font", T["flap"]["font"]), ph * B.get("title_size", 0.86), (-w / 2 + 0.035 * k if B.get("title_align", "left") == "left" else 0, y - 0.0038 * k, h / 2 + head / 2 - ph * 0.03), tm, R,
                 align="LEFT" if B.get("title_align", "left") == "left" else "CENTER", track=B.get("title_track", 1.12))
        for sx in (-1, 1):              # hangers
            up = max(0.05 * k, T["hall"].get("ceiling", 1.17) * k - top)      # the board lies over the place, so a rod must end at the roof
            cylinder("rod", (sx * w * 0.36, y + d / 2, top + up / 2), 0.011 * k, up, steel, "Z", R)
            cylinder("collar", (sx * w * 0.36, y + d / 2, top + 0.010 * k), 0.026 * k, 0.020 * k, steel, "Z", R)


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


def group(name):
    """a light layer: everything in it can be dimmed and coloured later without a new picture"""
    vl = bpy.context.scene.view_layers[0]
    if name not in vl.lightgroups:
        vl.lightgroups.add(name=name)
    return name


def add_light(l, k=1.0):
    d = bpy.data.lights.new(l.get("name", "l"), l.get("type", "AREA"))
    d.energy, d.color = l["power"] * k * k, l["color"]
    if d.type == "AREA":
        d.shape = "RECTANGLE"
        d.size, d.size_y = (x * k for x in l["size"])
        d.spread = math.radians(l.get("spread", 180))
    o = bpy.data.objects.new(d.name, d)
    o.lightgroup = group(l.get("name", "l"))
    o.location = [x * k for x in l["at"]]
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


def render(spp, mask=False, clean=True):
    """one Cycles picture as float32 arrays: G = colour per light group, A alpha, Z distance; with `mask` also D = light on a white card
    and M = where flaps are. Everything denoised."""
    sc = bpy.context.scene
    sc.cycles.samples = spp
    with tempfile.TemporaryDirectory() as td:
        sc.render.filepath = f"{td}/p"
        t0 = time.time()
        bpy.ops.render.render(write_still=True)
        t1 = time.time()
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
    dn = (lambda im: pyoidn.denoise(np.ascontiguousarray(im), albedo=alb, normal=nrm, hdr=True)) if clean else (lambda im: im)  # noqa: E731
    names = [g.name for g in sc.view_layers[0].lightgroups]
    out = {"A": ch[next(k for k in ch if k.endswith("Combined.A"))], "Z": ch[next(k for k in ch if "Mist" in k)], "names": names}
    out["G"] = np.stack([dn(get(f"Combined_{g}")) for g in names]).clip(0)
    if mask:
        out["D"] = dn(get("Diffuse Direct") + get("Diffuse Indirect")).clip(0)
        out["M"] = ch[next(k for k in ch if ".flap" in k and k.split(".")[-1] in ("V", "X", "flap"))]
    if "--time" in sys.argv:
        print(f"  cycles {sc.render.resolution_x}x{sc.render.resolution_y} {spp} spp {t1 - t0:.1f}s, denoise {time.time() - t1:.1f}s", flush=True)
    return out


def setup_scene(threads):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device, c.use_denoising, c.use_adaptive_sampling = "CPU", False, True
    c.adaptive_threshold = 0.035
    c.use_light_tree = False             # a third faster in these sets, same picture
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


def flap_points(cx, cz, deg, U, V, side):
    """points on a face of a flap: u across 0..1, v from the hinge 0..1; side +1 is the printed front, -1 the back"""
    t = np.radians(deg)
    d = np.array([0, -np.sin(t), np.cos(t)])
    n = np.array([0, -np.cos(t), -np.sin(t)])
    p = np.array([cx, 0, cz]) + d * (fc.R0 + fc.FL * V[..., None]) + n * side * fc.TH / 2
    p[..., 0] += (U - 0.5) * fc.FW
    return p, n * side


def parts(rnd):
    """the part every lamp has in the light, from a picture with matt grey flaps: gloss would count a lamp twice"""
    return rnd["G"] / np.maximum(rnd["G"].sum(0), 1e-7)


def bake_lights(cam, rnd, cols, rows, deg, grid, part):
    """read the light on every flap face out of a picture where all flaps stand at one angle: per group [g, module, side, v, u, 3]"""
    nu, nv = grid
    u, v = (np.arange(nu) + 0.5) / nu, (np.arange(nv) + 0.5) / nv
    U, V = np.meshgrid(0.04 + 0.92 * u, 0.03 + 0.94 * v)
    g = len(rnd["G"])
    D = np.full((g, rows * cols, 2, nv, nu, 3), np.nan, np.float32)
    C = D.copy()
    Dg = part * np.minimum(rnd["D"], 1e4)
    h, w = rnd["A"].shape
    for i in range(rows * cols):
        cx, cz = fc.cell_centre(i % cols, i // cols, cols, rows)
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
            good = (ok & (rnd["M"][y, x] > 0.8))[None, ..., None]
            D[:, i, s] = np.where(good, Dg[:, y, x], np.nan)
            C[:, i, s] = np.where(good, rnd["G"][:, y, x], np.nan)
    return D, C


def fill(a):
    """close holes: along the flap, then between angles, then between modules. a: [angle, g, module, side, v, u, 3]"""
    a = np.where(np.isnan(a), np.nanmean(a, axis=(4, 5), keepdims=True), a)
    K = a.shape[0]
    for order in (range(1, K), range(K - 2, -1, -1)):
        for i in order:
            j = i - 1 if order.step == 1 else i + 1
            a[i] = np.where(np.isnan(a[i]), a[j], a[i])
    a = np.where(np.isnan(a), np.nanmean(a, axis=2, keepdims=True), a)
    return np.nan_to_num(a, nan=0.0).astype(np.float32)


def bake_shadow(cam, rnd, base, cols, rows, size):
    """brightness left behind the flaps, per group, in the frame of each module: [g, module, h, w]; nan where it cannot be seen"""
    sw, sh = size
    X, Z = np.meshgrid(((np.arange(sw) + 0.5) / sw - 0.5) * fc.PW, (0.5 - (np.arange(sh) + 0.5) / sh) * fc.PH)
    h, w = rnd["A"].shape
    lum = rnd["G"].mean(-1)
    out = np.full((len(lum), rows * cols, sh, sw), np.nan, np.float32)
    for i in range(rows * cols):
        cx, cz = fc.cell_centre(i % cols, i // cols, cols, rows)
        q, _ = cam.project(np.stack([X + cx, 0 * X, Z + cz], -1))
        if q[..., 0].min() < 1 or q[..., 1].min() < 1 or q[..., 0].max() > w - 2 or q[..., 1].max() > h - 2:
            if q[..., 0].max() < 1 or q[..., 1].max() < 1 or q[..., 0].min() > w - 2 or q[..., 1].min() > h - 2:
                continue
        mx, my = (q[..., 0] - 0.5).astype(np.float32), (q[..., 1] - 0.5).astype(np.float32)
        for g in range(len(lum)):
            out[g, i] = cv2.remap(lum[g], mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return out


def fill_modules(a, axis=2):
    return np.nan_to_num(np.where(np.isnan(a), np.nanmean(a, axis=axis, keepdims=True), a)).astype(np.float32)


class Stage:
    """board, lamps and place in one Blender scene, and the pictures the film step needs of them"""

    def __init__(self, spec, threads, quality, look):
        self.spec, self.look = spec, look
        T, B = spec["theme"], spec["board"]
        self.B, self.T = B, T
        self.k = 1 / B["unit"]
        self.sc = setup_scene(threads)
        self.board = Board(spec)
        hall = self.hall = T["hall"]
        self.bg, self.mp = world(fc.CACHE / "hdri" / f"{hall['hdri']}_{hall['res']}.hdr", hall["rot"], hall["light"], hall["tint"])
        self.sc.world.lightgroup = group("sky")
        self.lights = [add_light(l, self.k) for l in T["lights"]]
        for o in self.lights:
            o.visible_camera = False
        place = None
        pp = fc.ROOT / "reels" / spec["id"] / "place.py"
        if pp.exists():                  # a film may build its own set: reels/<id>/place.py with build(spec, tools)
            sp = importlib.util.spec_from_file_location("place", pp)
            mod = importlib.util.module_from_spec(sp)
            sp.loader.exec_module(mod)
            place = mod.build(spec, sys.modules[__name__])
        if place is None and hall.get("set"):
            import flap_places
            place = flap_places.PLACES[hall["set"]](spec, T)
        self.set = place if hasattr(place, "done") else None
        self.place = place.done() if hasattr(place, "done") else place or []
        if self.set:
            self.set.root.scale = tuple(x * self.k for x in self.set.root.scale)
            self.set.root.location = tuple(x * self.k for x in self.set.root.location)
        self.board_objs = [o for o in bpy.data.objects if o.parent == self.board.root]
        # samples of the board, samples of an angle, samples of the hall, size of the board, of an angle, of the hall
        self.q = {"draft": (20, 10, 12, 0.5, 0.25, 0.34), "good": (32, 12, 20, 1.0, 0.3, 0.5), "best": (128, 32, 64, 1.0, 0.4, 1.0)}[quality]
        if look:
            self.q = (12, 8, 10, 0.4, 0.25, 0.34)
        self.grid = (14, 10) if B["cols"] * B["rows"] < 300 else (4, 3)

    def lamps(self, v):
        for o, l in zip(self.lights, self.T["lights"]):
            o.data.energy = l["power"] * self.k ** 2 * v.get("lights", {}).get(l["name"], 1.0)
        self.mp.inputs["Rotation"].default_value = (0, 0, math.radians(v.get("rot", self.hall["rot"])))

    def cam(self, v, over, scale, dof=True):
        c = fc.Cam(v, self.B["cols"], self.B["rows"], over, scale)
        set_camera(c, dof)
        self.sc.camera.data.clip_end = 500 * max(1, self.k)
        return c

    def show_board(self, v, falling=False):
        self.lamps(v)
        for o in self.board_objs:
            o.visible_camera = o.visible_glossy = True
        for o in self.place:
            o.visible_camera = False
        self.board.fall.o.hide_render = not falling
        self.bg.inputs[1].default_value = self.hall["light"] * v.get("light", 1.0)
        self.sc.render.film_transparent = True

    def depth(self, far):
        """distance along the view without lens blur, module metres"""
        ms = self.sc.world.mist_settings
        c = self.sc.cycles
        keep = c.max_bounces, self.sc.camera.data.dof.use_dof
        ms.start, ms.depth, ms.falloff = 0.0, far, "LINEAR"
        c.max_bounces, self.sc.camera.data.dof.use_dof = 0, False
        z = render(1, clean=False)["Z"] * far
        c.max_bounces, self.sc.camera.data.dof.use_dof = keep
        return z

    def matt(self, on):
        """flaps as plain grey card, to read where the light comes from"""
        n = self.board.fm.node_tree.nodes
        b = n["Principled BSDF"]
        m = next(x for x in n if x.type == "MIX")
        b.inputs["Specular IOR Level"].default_value = 0.0 if on else 0.42
        m.inputs["A"].default_value = (0.4, 0.4, 0.4, 1) if on else (*self.T["flap"]["color"], 1)

    def rest(self, v, over, scale=None, depth=False, spp=None):
        """the blank board"""
        self.show_board(v)
        c = self.cam(v, over, scale or self.q[3])
        r = render(int(spp or self.q[0]), True)
        out = {"C": r["G"], "A": r["A"], "D": r["D"], "M": r["M"]}
        if depth:
            out["Zb"] = self.depth(60.0 * self.k)
        self.matt(True)
        self.cam(v, over, (scale or self.q[3]) / 2)
        out["W"] = parts(render(max(8, self.q[0] // 3)))
        self.matt(False)
        return c, out, r["names"]

    def hall_plate(self, v, over, spp=None, scale=None, depth=False, sharp=False):
        """the place alone, seen by the same camera"""
        self.lamps(v)
        for o in self.board_objs:
            o.visible_camera = o.visible_glossy = False
        for o in self.place:
            o.visible_camera = True
        hall = self.hall
        self.bg.inputs[1].default_value = hall["show"]
        full = fc.Cam(v, self.B["cols"], self.B["rows"], over, 1.0)
        soft = full.coc(1e6) > 9 and not sharp                  # what is far out of focus does not need every pixel
        c = self.cam(v, over, scale or (min(self.q[3], self.q[5]) if soft else self.q[3]))
        self.sc.render.film_transparent = False
        far = 60.0 * self.k
        ms = self.sc.world.mist_settings
        ms.start, ms.depth, ms.falloff = 0.0, far, "LINEAR"
        back = render(int(spp or max(self.q[2], self.q[0])))
        x = back["G"]
        hz = hall.get("haze")            # dusty air: things fade towards its colour with distance (`far` in board metres of a unit 1 board)
        if hz:
            k = (1 - np.exp(-back["Z"] * far / (hz["far"] * self.k)))[..., None] * hz.get("most", 0.85)
            x = x * (1 - k)
            lit = back["names"].index("house") if "house" in back["names"] else 0
            if hz.get("lamp") in back["names"]:
                lit = back["names"].index(hz["lamp"])
            x[lit] += k * np.array(hz["color"], np.float32)
        z = self.depth(400.0 * self.k) if depth else None
        return c, x, z, back["names"]

    def bake(self, v):
        """all flaps at a few angles: seen (light on the flap) and unseen (the shadow behind it). Kept in the frame of each module,
        so one bake serves every camera"""
        cols, rows = self.B["cols"], self.B["rows"]
        self.show_board(v)
        cam = self.cam(v, 1.10, self.q[4])
        base = render(self.q[1] * 2, True)
        px = cam.f / cam.dist
        size = int(np.clip(fc.PW * px, 6, 44)), int(np.clip(fc.PH * px, 6, 66))
        s0 = bake_shadow(cam, base, None, cols, rows, size)
        fall = self.board.fall
        fall.o.hide_render = False
        fall.o.visible_camera = False
        S = []
        for a in SHADOW_ANGLES:
            fall.angle(a)
            S.append(bake_shadow(cam, render(self.q[1], True), None, cols, rows, size))
        fall.o.visible_camera = True
        L, C = [], []
        grid = self.grid if v["across"] > 4 or len(self.grid) == 0 else (36, 26)
        for a in LIGHT_ANGLES:
            fall.angle(a)
            r = render(self.q[1], True)
            self.matt(True)
            part = parts(render(max(5, self.q[1] // 2)))
            self.matt(False)
            d, g = bake_lights(cam, r, cols, rows, a, grid, part)
            L.append(d)
            C.append(g)
        import warnings
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            out = {"L": fill(np.stack(L)), "Gl": fill(np.stack(C)), "S0": fill_modules(s0, 1), "S": fill_modules(np.stack(S), 2)}
        fall.o.hide_render = True
        return out

    def flat_bake(self, cam, rest):
        """for a quick look: flat light, no shadows"""
        import warnings
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            d, _ = bake_lights(cam, {"G": rest["C"], "D": rest["D"], "M": rest["M"], "A": rest["A"]}, self.B["cols"], self.B["rows"], 178.0, (4, 3), np.stack([cv2.resize(x, (cam.w, cam.h)) for x in rest["W"]]))
            up = np.nanmean(d, axis=2, keepdims=True).repeat(2, 2)[None].repeat(len(LIGHT_ANGLES), 0)
            n, g = self.B["cols"] * self.B["rows"], len(rest["C"])
            return {"L": fill(up), "Gl": fill(up * self.T["flap"]["color"][0]), "S0": np.ones((g, n, 6, 6), np.float32), "S": np.ones((len(SHADOW_ANGLES), g, n, 6, 6), np.float32)}


def small(x):
    return x.astype(np.float16) if x.dtype == np.float32 else x


def save(_file, **k):
    np.savez(_file, **{n: small(x) if isinstance(x, np.ndarray) and n not in ("Z", "Zb") else x for n, x in k.items()})


def stamp(spec, quality):
    """changes with everything that is built into a picture, so a path that was interrupted goes on where it stopped"""
    import hashlib
    T = {k: x for k, x in spec["theme"].items() if k not in ("grade", "room", "fan")}
    pp = fc.ROOT / "reels" / spec["id"] / "place.py"
    here = pathlib.Path(__file__).resolve().parent / "flap_places.py"
    return hashlib.md5((json.dumps([T, spec["board"], quality], sort_keys=True) + (pp.read_text() if pp.exists() else "") + here.read_text()).encode()).hexdigest()


def have(f, w, sign):
    if not f.exists():
        return False
    z = np.load(f)
    return json.loads(str(z["view"])) == w and ("stamp" in z.files and str(z["stamp"]) == sign or "FLAP_KEEP" in os.environ)


def movers_active(spec, a, b):
    return [m for m in spec.get("movers", []) if fc.when(spec, m["at"]) < b and fc.when(spec, m["at"]) + m["secs"] > a]


def plates(spec, names, quality, threads, look=False):
    out = fc.ROOT / "out/flap" / spec["id"] / ("look_plates" if look else "plates")
    out.mkdir(parents=True, exist_ok=True)
    st = Stage(spec, threads, quality, look)
    try:
        shot_list = fc.shots(spec, fc.solve(spec))
    except Exception as e:  # noqa: BLE001
        shot_list = []
        print("no shot list yet:", e)
    sign = stamp(spec, quality)
    common = {"sa": np.array(SHADOW_ANGLES, float), "la": np.array(LIGHT_ANGLES, float)}
    for name in names:
        t0 = time.time()
        v = spec["views"][name]
        path = "path" in v
        mine = [s for s in shot_list if s["view"] == name]
        moving = [s for s in mine if movers_active(spec, s["f0"] / 30, s["f1"] / 30)]
        over = 1.10
        v0 = fc.path_view(v, float(v.get("bake", 1.0))) if path else v
        if look:
            vs = [("", v0)] if not path else [(f".k{i}", fc.path_view(v, s)) for i, s in enumerate((0.0, 0.5, 1.0))]
            for tag, w in vs:
                cam, r, gn = st.rest(w, over)
                _, bgr, _, _ = st.hall_plate(w, over)
                save(out / f"{name}{tag}.npz", over=over, view=json.dumps(w), scale=st.q[3], names=json.dumps(gn), bg=bgr, **r, **st.flat_bake(cam, r), **common)
            print(f"LOOK {name} {time.time() - t0:.0f}s", flush=True)
            continue
        if not path:
            cam, r, gn = st.rest(v, over)
            need = r["A"].min() < 0.995
            bgr = st.hall_plate(v, over)[1] if need else np.zeros((len(gn), 8, 8, 3), np.float32)
            t1 = time.time()
            save(out / f"{name}.npz", over=over, view=json.dumps(v), scale=st.q[3], names=json.dumps(gn), bg=bgr, **r, **st.bake(v), **common)
            print(f"PLATE {name} board and hall {t1 - t0:.0f}s, flaps {time.time() - t1:.0f}s", flush=True)
        else:
            d = out / name
            d.mkdir(exist_ok=True)
            over = 1.06
            nb = v.get("board_keys") or board_keys(v, spec)
            keys = np.linspace(0, 1, nb)
            for i, s in enumerate(keys):
                w = fc.path_view(v, float(s))
                if have(d / f"b{i}.npz", w, sign + "w"):
                    continue
                cam, r, gn = st.rest(w, over, scale=st.q[3] * 0.75, depth=True, spp=st.q[0] * 0.7)
                save(d / f"b{i}.npz", view=json.dumps(w), over=over, scale=st.q[3] * 0.75, s=s, stamp=sign + "w", **r)
            t1 = time.time()
            print(f"PATH {name} {nb} board pictures {t1 - t0:.0f}s", flush=True)
            still = not moving
            if still:
                nh = v.get("hall_keys") or hall_keys(v, spec)
                hs = np.linspace(0, 1, nh)
                for i, s in enumerate(hs):
                    w = fc.path_view(v, float(s))
                    if have(d / f"h{i}.npz", w, sign):
                        continue
                    cam, x, z, gn = st.hall_plate(w, 1.10, st.q[2] * 0.55, st.q[5], depth=True)
                    save(d / f"h{i}.npz", view=json.dumps(w), over=1.10, scale=st.q[5], s=s, stamp=sign, bg=x, Z=z)
                    print(f"  hall {i + 1}/{nh} {time.time() - t1:.0f}s", flush=True)
            else:
                hs = np.array([])
            t2 = time.time()
            save(out / f"{name}.npz", path=json.dumps(v), names=json.dumps([g.name for g in st.sc.view_layers[0].lightgroups]), bs=keys, hs=hs, **st.bake(v0), **common)
            print(f"PATH {name} {len(hs)} hall pictures {t2 - t1:.0f}s, flaps {time.time() - t2:.0f}s", flush=True)
        for s in moving:                 # something drives through the hall: every frame of this shot is a picture of its own
            t1 = time.time()
            d = out / f"{name}.live"
            d.mkdir(exist_ok=True)
            act = movers_active(spec, s["f0"] / 30, s["f1"] / 30)
            lo = int(max(s["f0"], min(fc.when(spec, m["at"]) for m in act) * 30 - 1))
            hi = int(min(s["f1"], max(fc.when(spec, m["at"]) + m["secs"] for m in act) * 30 + 2))
            for f in range(s["f0"], s["f1"]) if path else range(lo, hi):
                w = fc.path_view(v, fc.ride(s, v, f / 30)) if path else v
                if have(d / f"{f}.npz", w, sign + json.dumps(spec["movers"])):
                    continue
                st.set.drive(spec, f / 30 + 1 / 120)
                cam, x, _, gn = st.hall_plate(w, 1.10, st.q[2] * 0.6, st.q[5])
                save(d / f"{f}.npz", view=json.dumps(w), over=1.10, scale=st.q[5], stamp=sign + json.dumps(spec["movers"]), bg=x)
                if (f - lo) % 10 == 0:
                    print(f"  moving hall frame {f} of {hi} {time.time() - t1:.0f}s", flush=True)
            st.set.drive(spec, -99)
            print(f"LIVE {name} {hi - lo} frames {time.time() - t1:.0f}s", flush=True)


def travel(v, spec, point):
    """how far a point wanders over the picture along the path, pixels"""
    B = spec["board"]
    q = [fc.Cam(fc.path_view(v, s), B["cols"], B["rows"]).project(np.array(point))[0] for s in np.linspace(0, 1, 40)]
    return float(np.linalg.norm(np.diff(np.array(q), axis=0), axis=1).sum())


def board_keys(v, spec):
    """enough board pictures that between two of them the angle changes by less than about 4 degrees, the size by less than
    22 % and the board slides by less than a sixth of the picture"""
    P = [fc.path_view(v, s) for s in np.linspace(0, 1, 40)]
    turn = sum(math.hypot(b["az"] - a["az"], b["el"] - a["el"]) for a, b in zip(P, P[1:]))
    size = sum(abs(math.log(b["across"] / a["across"])) for a, b in zip(P, P[1:]))
    slide = sum(math.hypot(b["at"][0] - a["at"][0], (b["at"][1] - a["at"][1]) * fc.PH / fc.PW) / a["across"] for a, b in zip(P, P[1:]))
    return int(np.clip(math.ceil(max(turn / 4, size / 0.22, slide / 0.16)) + 1, 3, 16))


def hall_keys(v, spec):
    B = spec["board"]
    P = [fc.Cam(fc.path_view(v, s), B["cols"], B["rows"]) for s in np.linspace(0, 1, 40)]
    turn = sum(math.degrees(math.acos(min(1, float(a.R[2] @ b.R[2])))) for a, b in zip(P, P[1:]))
    way = sum(np.linalg.norm(b.pos - a.pos) for a, b in zip(P, P[1:])) * B["unit"]
    return int(np.clip(math.ceil(max(turn / 2.2, way / 0.06)) + 1, 6, 36))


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
