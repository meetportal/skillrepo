"""Shapes, materials and prints for the judging machine. Metres. Every maker returns one Blender object (children allowed) with its foot at its origin."""
import json
import math
import pathlib
import sys
import zlib

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFilter, ImageFont

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import tier_setup  # noqa: E402

CACHE = tier_setup.CACHE
PRINTS = CACHE.parent / "prints"                           # tier_render sets it to the folder of the film: two films must never share a label
COLOURS = {"blue": (0.020, 0.075, 0.30), "mint": (0.10, 0.50, 0.32), "yellow": (0.85, 0.42, 0.03), "coral": (0.80, 0.11, 0.06), "cream": (0.80, 0.70, 0.52), "red": (0.55, 0.018, 0.012),
           "green": (0.006, 0.16, 0.045), "petrol": (0.012, 0.075, 0.080), "ink": (0.012, 0.014, 0.020), "white": (0.85, 0.83, 0.78), "grey": (0.30, 0.31, 0.31), "beige": (0.52, 0.42, 0.29),
           "brass": (0.72, 0.42, 0.12), "gold": (0.90, 0.48, 0.05), "orange": (0.85, 0.19, 0.02), "violet": (0.16, 0.07, 0.42), "teal": (0.02, 0.26, 0.27), "steel": (0.34, 0.35, 0.36), "black": (0.02, 0.02, 0.02)}


def rgb(c):
    if isinstance(c, str):
        if c not in COLOURS:
            raise SystemExit(f"colour '{c}': one of {' '.join(COLOURS)} or [r,g,b] linear")
        return COLOURS[c]
    return tuple(c[:3])


def srgb(c):
    return tuple(int(255 * (12.92 * v if v < 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055)) for v in rgb(c))


# ---------------------------------------------------------------- materials

_mats = {}


def scan(name, kind):
    p = CACHE / "tex" / f"{name}_{kind}.jpg"
    if not p.exists():
        tier_setup.tex(name)
    im = bpy.data.images.load(str(p), check_existing=True)
    if kind != "diff":
        im.colorspace_settings.name = "Non-Color"
    return im


def mat(name, colour=(0.5, 0.5, 0.5), rough=0.45, metal=0.0, coat=0.0, tex=None, size=1.0, tint=1.0, bump=0.6, image=None, wear=0.0, glow=0.0):
    """One material. `tex` a Poly Haven name (box projected, `size` metres per tile, `tint` 0 keeps the scan's colour, 1 dyes it), `image` a print on the UV map, `wear` 0..1 bare steel shows through the paint"""
    key = name
    if key in _mats and _mats[key].name in bpy.data.materials:
        return _mats[key]
    M = bpy.data.materials.new(name)
    M.use_nodes = True
    nt = M.node_tree
    N, L, b = nt.nodes, nt.links, nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb(colour), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.12
    col = None
    if tex:
        co = N.new("ShaderNodeTexCoord")
        mp = N.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1 / size,) * 3
        L.new(co.outputs["Object"], mp.inputs["Vector"])

        def im(kind):
            t = N.new("ShaderNodeTexImage")
            t.image, t.projection, t.projection_blend = scan(tex, kind), "BOX", 0.2
            L.new(mp.outputs["Vector"], t.inputs["Vector"])
            return t.outputs["Color"]
        d = im("diff")
        if tint > 0:
            bw = N.new("ShaderNodeRGBToBW")
            L.new(d, bw.inputs[0])
            px = np.asarray(Image.open(CACHE / "tex" / f"{tex}_diff.jpg").convert("L").resize((64, 64)), np.float32) / 255
            mean = float((px ** 2.2).mean())
            k = N.new("ShaderNodeMath")
            k.operation, k.inputs[1].default_value = "DIVIDE", mean
            L.new(bw.outputs[0], k.inputs[0])
            p = N.new("ShaderNodeMath")
            p.operation, p.inputs[1].default_value = "POWER", 0.7
            L.new(k.outputs[0], p.inputs[0])
            v = N.new("ShaderNodeVectorMath")
            v.operation, v.inputs[0].default_value = "SCALE", rgb(colour)
            L.new(p.outputs[0], v.inputs["Scale"])
            col = v.outputs["Vector"]
            if tint < 1:
                mx = N.new("ShaderNodeMix")
                mx.data_type = "RGBA"
                mx.inputs["Factor"].default_value = tint
                L.new(d, mx.inputs[6])
                L.new(col, mx.inputs[7])
                col = mx.outputs[2]
        else:
            col = d
        r = N.new("ShaderNodeMath")
        r.operation, r.inputs[1].default_value, r.use_clamp = "ADD", rough - 0.5, True
        L.new(im("rough"), r.inputs[0])
        L.new(r.outputs[0], b.inputs["Roughness"])
        if bump:
            nm = N.new("ShaderNodeNormalMap")
            nm.space, nm.inputs["Strength"].default_value = "TANGENT", bump
            bp = N.new("ShaderNodeBump")
            bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = bump * 0.6, 0.01
            L.new(d, bp.inputs["Height"])
            L.new(bp.outputs[0], b.inputs["Normal"])
            N.remove(nm)
    if image:
        t = N.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(str(image), check_existing=True)
        t.extension = "EXTEND"
        if col is not None:
            v = N.new("ShaderNodeMix")
            v.data_type, v.blend_type = "RGBA", "MULTIPLY"
            v.inputs["Factor"].default_value = 0.35
            L.new(t.outputs[0], v.inputs[6])
            L.new(col, v.inputs[7])
        col = t.outputs[0]
    if wear:
        no = N.new("ShaderNodeTexNoise")
        no.inputs["Scale"].default_value, no.inputs["Detail"].default_value = 24.0, 3
        co, oi, ad = N.new("ShaderNodeTexCoord"), N.new("ShaderNodeObjectInfo"), N.new("ShaderNodeVectorMath")
        ad.operation = "MULTIPLY_ADD"                     # every part is worn in other places
        ad.inputs[1].default_value = (1, 1, 1)
        L.new(co.outputs["Object"], ad.inputs[0])
        cx = N.new("ShaderNodeCombineXYZ")
        ml = N.new("ShaderNodeMath")
        ml.operation, ml.inputs[1].default_value = "MULTIPLY", 40
        L.new(oi.outputs["Random"], ml.inputs[0])
        L.new(ml.outputs[0], cx.inputs[0])
        L.new(ml.outputs[0], cx.inputs[2])
        L.new(cx.outputs[0], ad.inputs[2])
        L.new(ad.outputs[0], no.inputs["Vector"])
        rp = N.new("ShaderNodeMapRange")
        rp.inputs[1].default_value, rp.inputs[2].default_value = 0.735 - 0.12 * wear, 0.755 - 0.12 * wear
        L.new(no.outputs[0], rp.inputs[0])
        mx = N.new("ShaderNodeMix")
        mx.data_type = "RGBA"
        L.new(rp.outputs[0], mx.inputs["Factor"])
        if col is None:
            mx.inputs[6].default_value = (*rgb(colour), 1)
        else:
            L.new(col, mx.inputs[6])
        mx.inputs[7].default_value = (0.20, 0.17, 0.15, 1)
        col = mx.outputs[2]
        if metal == 0:
            L.new(rp.outputs[0], b.inputs["Metallic"])
    if col is not None:
        L.new(col, b.inputs["Base Color"])
    if glow:
        b.inputs["Emission Color"].default_value = (*rgb(colour), 1)
        b.inputs["Emission Strength"].default_value = glow
        if image:
            L.new(col, b.inputs["Emission Color"])
    _mats[key] = M
    return M


def emit(name, colour, strength=5.0, light=False):
    """a glowing surface. `light` False: it is seen, but does not light the room by itself (a lamp beside it does, without noise)"""
    M = bpy.data.materials.new(name)
    M.use_nodes = True
    b = M.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*[0.25 * v for v in rgb(colour)], 1)
    b.inputs["Roughness"].default_value = 0.3
    b.inputs["Emission Color"].default_value = (*rgb(colour), 1)
    b.inputs["Emission Strength"].default_value = strength
    if not light:
        M.cycles.emission_sampling = "NONE"
    return M


# ---------------------------------------------------------------- shapes

def link(o, parent=None, at=None):
    if o.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(o)
    if at is not None:
        o.location = at
    if parent is not None:
        o.parent = parent
    return o


def empty(name):
    return link(bpy.data.objects.new(name, None))


def from_bm(name, bm, material, smooth=30):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = link(bpy.data.objects.new(name, me))
    for m in material if isinstance(material, (list, tuple)) else [material]:
        me.materials.append(m)
    if smooth:
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(smooth))
    return o


def box(name, size, material, at=(0, 0, 0), bevel=0.004, parent=None, foot=False, rot=None, segments=2):
    """`at` is the centre, with `foot` the middle of the underside"""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, 0.45 * min(size)), segments=segments, profile=0.6, affect="EDGES")
    if foot:
        bmesh.ops.translate(bm, vec=(0, 0, size[2] / 2), verts=bm.verts)
    o = link(from_bm(name, bm, material), parent, at)
    if rot:
        o.rotation_euler = [math.radians(v) for v in rot]
    return o


def cyl(name, r, h, material, at=(0, 0, 0), axis="z", parent=None, n=32, bevel=0.0, r2=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)
    if bevel:
        bmesh.ops.bevel(bm, geom=[e for e in bm.edges if e.calc_face_angle(0) > 1], offset=bevel, segments=2, affect="EDGES")
    if axis == "y":
        bmesh.ops.rotate(bm, matrix=Matrix.Rotation(math.pi / 2, 3, "X"), verts=bm.verts)
    if axis == "x":
        bmesh.ops.rotate(bm, matrix=Matrix.Rotation(math.pi / 2, 3, "Y"), verts=bm.verts)
    return link(from_bm(name, bm, material, 40), parent, at)


def rivets(name, points, material, r=0.009, parent=None, axis="y"):
    """many small domes in one mesh, looking to minus y (axis y), or up (z)"""
    bm = bmesh.new()
    for p in points:
        g = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=6, radius=r)
        bmesh.ops.scale(bm, vec=(1, 0.55, 1) if axis == "y" else (1, 1, 0.55), verts=g["verts"])
        bmesh.ops.translate(bm, vec=p, verts=g["verts"])
    return link(from_bm(name, bm, material, 60), parent)


def font(name="anton"):
    p = CACHE / "fonts" / f"{name}.ttf"
    if not p.exists():
        tier_setup.font(name)
    return str(p)


def letters(name, text, height, depth, material, face="alfa", bevel=0.004, at=(0, 0, 0), parent=None, width=None):
    """solid letters standing upright, looking to minus y; `at` = middle of the word; `height` of the capitals, `width` at most"""
    cu = bpy.data.curves.new(name, "FONT")
    cu.body, cu.font = text, bpy.data.fonts.load(font(face), check_existing=True)
    cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = depth / 2, bevel, 2, 8
    o = link(bpy.data.objects.new(name, cu))
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    bpy.data.objects.remove(o)
    v = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", v)
    v = v.reshape(-1, 3)
    lo, hi = v.min(0), v.max(0)
    s = height / (hi[1] - lo[1])
    sx = min(s, width / (hi[0] - lo[0])) if width else s
    s = min(s, sx * 1.25)
    c = (lo + hi) / 2
    w = np.stack([(v[:, 0] - c[0]) * sx, -(v[:, 2] - c[2]), (v[:, 1] - c[1]) * s], 1)
    me.vertices.foreach_set("co", w.reshape(-1))
    o = link(bpy.data.objects.new(name, me), parent, at)
    me.materials.clear()
    if isinstance(material, (list, tuple)):               # [front, sides]
        me.materials.append(material[0])
        me.materials.append(material[1])
        for p in me.polygons:
            p.material_index = 0 if p.normal.y < -0.75 else 1
    else:
        me.materials.append(material)
    me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(35))
    return o


# ---------------------------------------------------------------- prints: words and pictures as an image on a face

def print_image(name, lines, size, paper, ink, face="anton", pad=0.08, px=1400, art=None, weather=0.25, leading=1.12, area=None):
    """words set as large as they fit. size (w, h) metres; `lines` list of strings, or (string, share of the height); `area` (x0,y0,x1,y1) shares for the words; `art(draw, w, h)` draws more"""
    PRINTS.mkdir(parents=True, exist_ok=True)
    w = px
    h = max(8, int(px * size[1] / size[0]))
    im = Image.new("RGB", (w, h), srgb(paper))
    d = ImageDraw.Draw(im)
    if art:
        art(d, w, h)
    if lines:
        x0, y0, x1, y1 = area or (pad * h / w if h < w else pad, pad, 1 - (pad * h / w if h < w else pad), 1 - pad)
        X0, Y0, X1, Y1 = x0 * w, y0 * h, x1 * w, y1 * h
        rows = [(s, 1.0) if isinstance(s, str) else tuple(s) for s in lines]
        total = sum(k for _, k in rows)
        y = Y0
        meta = []
        for s, k in rows:
            hh = (Y1 - Y0) * k / total
            f = 400
            fo = ImageFont.truetype(font(face), f)
            b = fo.getbbox(s)
            tall = fo.getbbox("H")
            q = min((X1 - X0) / (b[2] - b[0]), hh / leading / (tall[3] - tall[1]))
            fo = ImageFont.truetype(font(face), max(8, int(f * q)))
            b, tall = fo.getbbox(s), fo.getbbox("H")
            d.text(((X0 + X1) / 2 - (b[0] + b[2]) / 2, y + hh / 2 - (tall[1] + tall[3]) / 2), s, font=fo, fill=srgb(ink))
            meta.append((tall[3] - tall[1], b[2] - b[0], y + hh / 2))
            y += hh
        cap = max(m[0] for m in meta)
        (PRINTS / f"{name}.json").write_text(json.dumps({"cap": cap / h, "w": max(m[1] for m in meta) / w, "cy": (meta[0][2] + meta[-1][2]) / 2 / h, "block": (meta[-1][2] - meta[0][2] + (meta[0][0] + meta[-1][0]) / 2) / h}))
    if weather:                                           # ink that did not take everywhere, dirt at the edges
        r = np.random.default_rng(zlib.crc32(name.encode()) % 1000)
        a = np.asarray(im, np.float32)
        n = np.asarray(Image.fromarray((r.random((h // 6 + 1, w // 6 + 1)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(4)), np.float32) / 255
        big = np.asarray(Image.fromarray((r.random((7, 9)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), np.float32) / 255
        yy, xx = np.mgrid[0:h, 0:w]
        e = np.minimum(np.minimum(xx, w - xx), np.minimum(yy, h - yy)) / (0.06 * max(w, h))
        g = 1 - weather * (0.35 * (big - 0.4) + 0.5 * (n - 0.5) + 0.35 * np.exp(-np.maximum(e, 0) * 1.5))
        im = Image.fromarray((a * np.clip(g, 0, 1.1)[..., None]).clip(0, 255).astype(np.uint8))
    p = PRINTS / f"{name}.png"
    im.save(p)
    if str(p) in [bpy.path.abspath(i.filepath) for i in bpy.data.images]:
        for i in bpy.data.images:
            if bpy.path.abspath(i.filepath) == str(p):
                i.reload()
    return p


def panel(name, size, image, at=(0, 0, 0), parent=None, rough=0.45, coat=0.0, nx=1, nz=1, glow=0.0, metal=0.0):
    """a printed sheet, w x h, looking to minus y, `at` its middle; nx, nz cuts so it can be bent"""
    w, h = size
    X, Z = np.linspace(-w / 2, w / 2, nx + 1), np.linspace(-h / 2, h / 2, nz + 1)
    v = [(x, 0, z) for z in Z for x in X]
    f = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    uv = me.uv_layers.new()
    for lo in me.loops:
        x, _, z = v[lo.vertex_index]
        uv.data[lo.index].uv = (x / w + 0.5, z / h + 0.5)
    me.materials.append(mat(name, rough=rough, coat=coat, image=image, glow=glow, metal=metal))
    me.shade_smooth()
    return link(bpy.data.objects.new(name, me), parent, at)


# ---------------------------------------------------------------- things to be judged

def envelope(name, spec):
    """a fat paper envelope standing on its long edge. text one or two short lines, `small` a little line above"""
    w, h, t = spec.get("size", (0.52, 0.36, 0.05))
    paper, ink = spec.get("colour", "beige"), spec.get("ink", "ink")
    e = empty(name)

    def art(d, W, H):
        c = tuple(int(v * 0.72) for v in srgb(paper))
        lw = int(W * 0.007)
        d.line([(0, 0), (W / 2, H * 0.50), (W, 0)], fill=c, width=lw, joint="curve")
        d.line([(0, H), (W * 0.40, H * 0.42)], fill=c, width=lw)
        d.line([(W, H), (W * 0.60, H * 0.42)], fill=c, width=lw)
        if spec.get("stamp"):
            s = srgb(spec["stamp"])
            d.rectangle([W * 0.83, H * 0.07, W * 0.95, H * 0.27], fill=s)
    text = spec.get("text", "")
    lines = text if isinstance(text, list) else [text] if text else []
    if spec.get("label", bool(lines)):                   # words stand on a sticker, so the folds never cross them
        def art2(d, W, H, a=art):
            a(d, W, H)
            d.rounded_rectangle([W * 0.07, H * 0.13, W * 0.93, H * 0.90], radius=int(W * 0.02), fill=srgb(spec.get("paper", "white")))
        im = print_image(name, ([(spec["small"], 0.30)] if spec.get("small") else []) + lines, (w, h), paper, ink, art=art2, area=(0.12, 0.17, 0.88, 0.86), face=spec.get("face", "anton"))
    else:
        im = print_image(name, lines, (w, h), paper, ink, art=art)
    m = mat(name + ".paper", paper, 0.7)
    body = box(name + ".body", (w, t, h), m, (0, 0, h / 2), bevel=0.016, parent=e, segments=4)
    body.name = name + ".body"
    panel(name + ".front", (w - 0.024, h - 0.024), im, (0, -t / 2 - 0.0012, h / 2), e, rough=0.65)
    return e


def calendar(name, spec):
    """a block calendar with rings; `text` the day"""
    w, h, t = spec.get("size", (0.46, 0.42, 0.10))
    e = empty(name)
    red = spec.get("colour", "coral")

    def art(d, W, H):
        d.rectangle([0, 0, W, H * 0.24], fill=srgb(red))
        g = tuple(int(v * 0.80) for v in srgb("white"))
        for i in range(7):
            for j in range(2):
                x, y = W * (0.10 + i * 0.118), H * (0.73 + j * 0.115)
                d.rounded_rectangle([x, y, x + W * 0.092, y + H * 0.088], radius=8, fill=g if (i, j) != (0, 0) else srgb(red))
    im = print_image(name, [spec.get("text", "MONDAY")], (w, h), "white", "ink", art=art, area=(0.06, 0.27, 0.94, 0.71))
    box(name + ".body", (w, t, h), mat(name + ".edge", "cream", 0.7), (0, 0, h / 2), bevel=0.012, parent=e)
    panel(name + ".front", (w - 0.02, h - 0.02), im, (0, -t / 2 - 0.0015, h / 2), e, rough=0.5)
    m = mat("chrome", (0.6, 0.6, 0.62), 0.2, 1.0)
    for i in range(6):
        x = -w / 2 + w * (i + 0.5) / 6
        bpy.ops.mesh.primitive_torus_add(major_radius=0.026, minor_radius=0.0055, major_segments=24, minor_segments=8, rotation=(0, math.pi / 2, 0), location=(x, -t / 2 + 0.008, h - 0.006))
        o = bpy.context.object
        o.data.materials.append(m)
        o.data.shade_smooth()
        o.parent = e
    return e


def mailbox(name, spec):
    """a tunnel mailbox lying along x: `text` on its side, a door at the left end, a flag; `stuffed` letters stick out of the door. Mesh is dense: it can be crushed"""
    L, W, H = spec.get("size", (0.56, 0.32, 0.42))
    r = W / 2
    e = empty(name)
    col = spec.get("colour", "blue")
    # outline, going round from the lower front edge over the top to the lower back edge
    straight, n_s, n_a, n_l = H - r, 14, 26, 44
    pr = [(-r, straight * i / n_s) for i in range(n_s)] + [(-r * math.cos(a), straight + r * math.sin(a)) for a in np.linspace(0, math.pi, n_a)] + [(r, straight * i / n_s) for i in range(n_s - 1, -1, -1)]
    s = np.r_[0, np.cumsum([math.dist(a, b) for a, b in zip(pr, pr[1:])])]
    xs = np.linspace(-L / 2, L / 2, n_l + 1)
    m = len(pr)
    v = [(x, y, z) for x in xs for y, z in pr]
    f = [(i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1) for i in range(n_l) for j in range(m - 1)]
    text = spec.get("text", [])
    text = text if isinstance(text, list) else text.split("|")
    side = straight + r * 0.30                            # the words stand on the straight side and a bit of the bend
    total = float(s[-1])

    def art(d, w, h):
        d.rectangle([0, h * 0.965, w, h], fill=srgb("brass"))
        if spec.get("badge") == "envelope":               # a white envelope painted on the side
            bh = straight / total * h
            x0, x1, y1 = w * 0.17, w * 0.83, h - bh * 0.14
            y0 = y1 - (x1 - x0) * 0.62 * (L / w) * (h / total)
            d.rounded_rectangle([x0, y0, x1, y1], radius=int(w * 0.03), fill=srgb("white"))
            d.line([(x0 + w * .02, y0 + w * .02), ((x0 + x1) / 2, y0 + (y1 - y0) * 0.58), (x1 - w * .02, y0 + w * .02)], fill=srgb(col), width=int(w * 0.035), joint="curve")
    im = print_image(name, text, (L, total), col, spec.get("ink", "white"), art=art, area=(0.05, 1 - side / total * 0.97, 0.83, 1 - 0.035 * H / total * 2) if text else None, weather=0.35) if text or spec.get("badge") else None
    me = bpy.data.meshes.new(name + ".shell")
    me.from_pydata(v, [], f)
    uv = me.uv_layers.new()
    for lo in me.loops:
        i, j = divmod(lo.vertex_index, m)
        uv.data[lo.index].uv = (i / n_l, s[j] / total)
    paint = mat(name + ".paint", col, 0.34, 0.0, 0.5, image=im)
    plain = mat(name + ".plain", col, 0.34, 0.0, 0.5)
    me.materials.append(paint)
    me.shade_smooth()
    shell = link(bpy.data.objects.new(name + ".shell", me), e)
    shell.modifiers.new("thick", "SOLIDIFY").thickness = 0.008

    def cap(nm, x, grow, mt, parent):
        bm = bmesh.new()
        ring = [bm.verts.new((x, y * grow, z * grow if z > 0 else 0)) for y, z in pr]
        rows = [ring]
        for k in (0.75, 0.5, 0.25):
            rows.append([bm.verts.new((x - (0.018 if grow > 1 else 0.004) * (1 - k ** 2), y * grow * k, (z - H * 0.45) * k + H * 0.45)) for y, z in pr])
        for a, b in zip(rows, rows[1:]):
            for i in range(m):
                bm.faces.new((a[i], a[(i + 1) % m], b[(i + 1) % m], b[i]))
        bm.faces.new(rows[-1])
        o = from_bm(nm, bm, mt)
        o.modifiers.new("thick", "SOLIDIFY").thickness = 0.010
        return link(o, parent)
    cap(name + ".back", L / 2, 1.0, plain, e)
    bm = bmesh.new()                                      # floor
    g = [[bm.verts.new((x, y, 0.004)) for y in np.linspace(-r, r, 9)] for x in np.linspace(-L / 2, L / 2, 23)]
    for a, b in zip(g, g[1:]):
        for i in range(8):
            bm.faces.new((a[i], b[i], b[i + 1], a[i + 1]))
    link(from_bm(name + ".floor", bm, plain), e)
    door = empty(name + ".door")                          # hinge at the lower front edge, opens to minus x
    door.parent, door.location = e, (-L / 2 - 0.006, 0, 0.0)
    cap(name + ".lid", 0, 1.03, plain, door)
    box(name + ".grip", (0.03, 0.07, 0.022), mat("brass", "brass", 0.3, 1.0), (-0.028, 0, H * 0.86), parent=door, bevel=0.006)
    door.rotation_euler = (0, -math.radians(spec.get("open", 27 if spec.get("stuffed") else 0)), 0)
    flag = empty(name + ".flag")
    flag.parent, flag.location = e, (L * 0.42, -r - 0.012, H * 0.52)
    fc = mat(name + ".flagc", spec.get("flag", "coral"), 0.35, coat=0.4)
    fl, k = H * 0.52, H / 0.42
    box(name + ".pole", (0.020 * k, 0.010, fl), fc, (0, 0, fl / 2), parent=flag, bevel=0.003)
    box(name + ".wave", (0.110 * k, 0.010, 0.070 * k), fc, (-0.045 * k, 0, fl - 0.035 * k), parent=flag, bevel=0.004)
    cyl(name + ".pin", 0.016 * k, 0.014, mat("brass", "brass", 0.3, 1.0), (0, -0.004, 0), "y", flag, 20)
    if spec.get("stuffed"):
        rng = np.random.default_rng(4)
        names = spec.get("letters", ["INVOICE", "", "HIRING", "", "SUPPORT", "", "INVOICE"])
        for i, t in enumerate(names):
            o = letter(f"{name}.mail{i}", {"text": t, "ink": "red" if t == "INVOICE" else "ink", "size": (0.24, 0.17, 0.007), "colour": ("white", "cream", "beige")[i % 3]})
            o.parent = e
            o.location = (-L / 2 + 0.02 - 0.05 * rng.random(), -0.075 + 0.15 * i / max(1, len(names) - 1), 0.02 + 0.13 * rng.random() + (0.12 if i % 2 else 0))
            o.rotation_euler = (rng.normal(0, 0.07), rng.normal(0.0, 0.25), rng.normal(0, 0.09))
    return e


def letter(name, spec):
    """a thin envelope standing upright, its foot in the middle of the lower edge"""
    w, h, t = spec.get("size", (0.24, 0.17, 0.007))
    paper = spec.get("colour", "white")
    e = empty(name)

    def art(d, W, H):
        c = tuple(int(v * 0.80) for v in srgb(paper))
        lw = int(W * 0.010)
        d.line([(0, 0), (W / 2, H * 0.52), (W, 0)], fill=c, width=lw, joint="curve")
        if spec.get("text") and spec.get("label", True):
            d.rectangle([W * 0.05, H * 0.36, W * 0.95, H * 0.88], fill=srgb(spec.get("band", paper)))
    im = print_image(name.split(".")[-1] + "-" + (spec.get("text") or "blank") + str(spec.get("colour", "")), [spec["text"]] if spec.get("text") else [], (w, h), paper, spec.get("ink", "ink"), art=art, area=(0.08, 0.36, 0.92, 0.88), px=700, weather=0.12)
    box(name + ".body", (w, t, h), mat("paper." + (paper if isinstance(paper, str) else "x"), paper, 0.75), (0, 0, h / 2), bevel=0.003, parent=e, segments=1)
    panel(name + ".front", (w, h), im, (0, -t / 2 - 0.0006, h / 2), e, rough=0.7)
    panel(name + ".rear", (w, h), im, (0, t / 2 + 0.0006, h / 2), e, rough=0.7).rotation_euler = (0, 0, math.pi)
    return e


def crate(name, spec):
    """a plain wooden box with a word on it"""
    w, h, t = spec.get("size", (0.46, 0.38, 0.34))
    e = empty(name)
    wood = mat("crate.wood", "beige", 0.7, tex="wood_table_worn", size=0.8, tint=0.7, bump=0)
    box(name + ".body", (w, t, h), wood, (0, 0, h / 2), bevel=0.006, parent=e)
    if spec.get("text"):
        im = print_image(name, spec["text"].split("|"), (w * 0.86, h * 0.6), spec.get("colour", "cream"), spec.get("ink", "ink"))
        panel(name + ".front", (w * 0.86, h * 0.6), im, (0, -t / 2 - 0.002, h / 2), e, rough=0.6)
    return e


KINDS = {"envelope": envelope, "calendar": calendar, "mailbox": mailbox, "letter": letter, "crate": crate}


def crumple(p, k, floor=0.0, seed=3, height=0.42):
    """what a ram does to sheet metal: points p (n,3) in the thing's own space, k = share of the height that is left (1 whole)"""
    if k >= 0.999:
        return p
    q = p.copy()
    a = 1 - k
    z = np.clip((p[:, 2] - floor) / height, 0, 1.3)
    r = np.random.default_rng(seed)
    out = np.zeros_like(p)
    for i in range(7):                                    # creases: folded planes in all directions, more of them the flatter it gets
        d = r.normal(size=3) * (1, 1.2, 0.8)
        d /= np.linalg.norm(d)
        f = r.uniform(7, 26)
        s = p @ d * f + r.uniform(0, 6)
        tri = np.abs((s / math.pi) % 2 - 1) * 2 - 1
        n = r.normal(size=3) * (0.8, 1.0, 0.7)
        out += tri[:, None] * n * (0.30 / f) * min(1, a * 1.6)
    fold = np.abs((z * 3.2 + 0.25 * np.sin(p[:, 0] * 9)) % 2 - 1) * 2 - 1       # the sides fold like a paper lantern
    side = np.sign(p[:, 1]) * np.minimum(1, np.abs(p[:, 1]) / 0.08)
    swell = 1 + 0.42 * a * np.sin(np.clip(z, 0, 1) * math.pi) ** 0.8
    q[:, 0] = p[:, 0] * (1 + 0.22 * a * (0.4 + 0.6 * np.sin(np.clip(z, 0, 1) * math.pi)))
    q[:, 1] = p[:, 1] * swell + side * fold * 0.050 * a
    q[:, 2] = floor + (p[:, 2] - floor) * k
    q += out * (0.25 + 0.75 * a) * np.clip(z * 3, 0.15, 1)[:, None]
    q[:, 2] = np.clip(q[:, 2], floor + 0.002, floor + height * k + 0.004)
    return q
