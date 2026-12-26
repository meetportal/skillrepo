"""The judging machine and the hall it stands in. Metres; shaft centre at x 0.26, front looks to minus y, floor of tier F at z 0, 0.6 between tiers.
  python tools/tier_machine.py out.png at=0,1.9 across=2.4 az=-12 el=4 lens=35 [samples=24] [size=432] [set=key:0.5,red:1]     a quick look without a film"""
import math
import pathlib
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import tier_parts as tp  # noqa: E402
import tier_setup  # noqa: E402

TIERS = "FDCBAS"
PITCH = 0.6
Z = {t: i * PITCH for i, t in enumerate(TIERS)}
SHAFT = 0.26                                              # x of the middle of the trapdoor
LEAF = 0.465
DEPTH = 0.60
MID = 0.29                                                # y of the middle of a thing on a door
SHOWN = 0.50                                              # height of a shutter's printed face
TIER_COLOURS = {"S": (1.0, 0.50, 0.06), "A": (1.0, 0.20, 0.02), "B": (0.62, 0.72, 0.03), "C": (0.03, 0.62, 0.50), "D": (0.25, 0.13, 0.95), "F": (1.0, 0.022, 0.012)}


class Tools:
    """what a place.py gets: the parts, and lamps that belong to a group"""

    def __init__(self, spec):
        self.spec, self.groups, self.movers, self.fc = spec, {}, {}, {}

    def join(self, name, obj, base, setter):
        self.groups.setdefault(name, []).append((obj, base, setter))
        for o in [obj] if not isinstance(obj, (list, tuple)) else obj:
            if hasattr(o, "lightgroup"):
                o.lightgroup = name

    def lamp(self, group, at, to, size, watts, colour=(1, 1, 1), kind="AREA", spread=None, shape=None):
        li = bpy.data.lights.new(group, kind)
        li.color = colour
        if kind == "AREA":
            li.shape = shape or "RECTANGLE"
            li.size, li.size_y = size if isinstance(size, (tuple, list)) else (size, size)
            if spread:
                li.spread = math.radians(spread)
        else:
            li.shadow_soft_size = size if not isinstance(size, (tuple, list)) else size[0]
            if kind == "SPOT":
                li.spot_size, li.spot_blend = math.radians(spread or 50), 0.6
        o = tp.link(bpy.data.objects.new(group, li), None, at)
        o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
        o.visible_camera = False
        self.join(group, o, watts, lambda w, li=li, b=watts: setattr(li, "energy", b * w))
        return o

    def glowing(self, group, obj, material, strength):
        s = material.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
        self.join(group, obj, strength, lambda w, s=s, b=strength: setattr(s, "default_value", b * w))

    def set(self, weights):
        for g, items in self.groups.items():
            for _, _, f in items:
                f(max(0.0, weights.get(g, 0.0)))

    def model(self, name, at, turn=0, size=1.0, tilt=(0, 0)):
        d = tier_setup.CACHE / "models" / name
        if not (d / "ok").exists():
            tier_setup.model(name)
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(d / f"{name}.gltf"))
        new = [o for o in bpy.data.objects if o not in before]
        e = tp.empty(name)
        for o in new:
            if o.parent is None:
                o.parent = e
        e.location, e.scale = at, (size,) * 3
        e.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), math.radians(turn))
        return e


def beam(name, size, material, at, parent=None):
    """an I profile standing or lying: web and two flanges"""
    w, d, h = size
    e = tp.empty(name)
    e.parent, e.location = parent, at
    tp.box(name + ".front", (w, 0.014, h), material, (0, 0.007, 0), 0.003, e)
    tp.box(name + ".rear", (w, 0.014, h), material, (0, d - 0.007, 0), 0.003, e)
    tp.box(name + ".web", (w * 0.22, d - 0.02, h), material, (0, d / 2, 0), 0.002, e)
    return e


def machine(T):
    m = T.spec.get("machine", {})
    paint = tp.rgb(m.get("paint", "petrol"))
    trim = tp.rgb(m.get("trim", "brass"))
    P = tp.mat("m.paint", paint, 0.42, 0.0, 0.25, tex="blue_metal_plate", size=0.9, bump=0, wear=0.55)
    IN = tp.mat("m.inside", [v * 0.8 for v in paint], 0.55, 0.0, 0.0, tex="painted_metal_shutter", size=0.75, bump=0.9)
    ST = tp.mat("m.steel", (0.42, 0.42, 0.43), 0.42, 1.0, tex="metal_plate_02", size=0.5, bump=0)
    DK = tp.mat("m.dark", (0.10, 0.10, 0.11), 0.5, 1.0, tex="metal_plate_02", size=0.4, bump=0)
    BR = tp.mat("m.brass", trim, 0.32, 1.0)
    cols = {**TIER_COLOURS, **{k: tp.rgb(v) for k, v in m.get("letters", {}).items()}}
    top = Z["S"] + PITCH
    pts = []
    for sx in (-1, 1):
        beam("column", (0.13, DEPTH, top + 0.25), P, (sx * 0.835, 0, (top - 0.25) / 2))
        tp.box("rail", (0.022, 0.05, top), ST, (sx * 0.772, -0.026, top / 2), 0.003)
        tp.box("rail2", (0.022, 0.012, top), ST, (sx * 0.788, -0.060, top / 2), 0.003)
        pts += [(sx * 0.835 + dx, -0.001, -0.2 + 0.1 * k) for k in range(int((top + 0.2) / 0.1) + 1) for dx in (-0.045, 0.045)]
        tp.box("side", (0.012, DEPTH - 0.04, top), IN, (sx * 0.795, DEPTH / 2, top / 2), 0.002)
    tp.rivets("rivets", pts, BR, 0.0085)
    tp.box("back", (1.62, 0.02, top + 0.2), IN, (0, DEPTH, top / 2), 0.002)
    tp.box("post", (0.028, 0.05, top), P, (-0.225, 0.055, top / 2), 0.004)
    for t in TIERS:
        z = Z[t]
        col = cols[t]
        # what carries the letter
        tp.box("shelf", (0.55, DEPTH - 0.03, 0.035), P, (-0.50, DEPTH / 2, z - 0.0175), 0.004)
        tp.box("lip", (1.56, 0.030, 0.050), P, (0, DEPTH - 0.03, z - 0.025), 0.004)
        tp.box("housing", (1.52, 0.075, 0.075), P, (0, 0.045, z + PITCH - 0.075), 0.010)
        face = tp.emit(f"m.face.{t}", col, 1.0)
        shell = tp.mat(f"m.ret.{t}", [0.5 * c + 0.02 for c in col], 0.35, 0.3, 0.3)
        tp.box("lightbox", (0.47, 0.03, 0.47), DK, (-0.50, 0.475, z + 0.255), 0.02)
        o = tp.letters(f"letter.{t}", t, 0.40, 0.10, [face, shell], "alfa", 0.006, (-0.50, 0.36, z + 0.225), width=0.40)
        T.glowing(t, o, face, 1.5)
        T.lamp(t, (-0.50, 0.27, z + 0.24), (0.1, -1.0, z + 0.2), (0.34, 0.34), 3.2, col, spread=170)

    # trapdoors
    hz = hazard()
    for t in TIERS[1:]:
        for s, sx in (("l", -1), ("r", 1)):
            e = tp.empty(f"door.{t}.{s}")
            e.location = (SHAFT + sx * (LEAF + 0.008), 0, Z[t] - 0.010)
            tp.box("leaf", (LEAF, DEPTH - 0.07, 0.014), tread(), (-sx * LEAF / 2, DEPTH / 2, 0), 0.002, e)
            tp.box("nose", (LEAF, 0.016, 0.046), hz, (-sx * LEAF / 2, 0.022, -0.012), 0.003, e)
            tp.box("rib", (LEAF - 0.03, 0.03, 0.03), DK, (-sx * LEAF / 2, DEPTH * 0.45, -0.022), 0.003, e)
            tp.box("rib", (LEAF - 0.03, 0.03, 0.03), DK, (-sx * LEAF / 2, DEPTH * 0.80, -0.022), 0.003, e)
            tp.cyl("hinge", 0.014, DEPTH - 0.03, BR, (0, DEPTH / 2, 0), "y", e, 20)
            T.movers[f"door.{t}.{s}"] = e
        b = tp.empty(f"bolt.{t}")
        b.location = (SHAFT, 0.0, Z[t] - 0.022)
        tp.box("pin", (0.17, 0.020, 0.026), BR, (0, 0.002, 0), 0.006, b)
        tp.cyl("knob", 0.012, 0.03, BR, (0.05, -0.014, 0), "y", b, 16)
        T.movers[f"bolt.{t}"] = b
    # pit
    tp.box("anvil", (1.02, DEPTH - 0.04, 0.05), ST, (SHAFT, DEPTH / 2, -0.025), 0.006)
    tp.box("plinth", (1.95, DEPTH + 0.12, 0.27), P, (0, DEPTH / 2, -0.185), 0.012)
    tp.box("stripe", (1.95, 0.004, 0.10), hz, (0, -0.063, -0.12), 0.0)
    tp.rivets("rivets2", [(-0.92 + 0.115 * i, -0.062, -0.21) for i in range(17)], BR, 0.0085)
    # ram
    r = tp.empty("ram")
    tp.box("head", (0.88, 0.50, 0.20), ST, (0, 0, 0.10), 0.012, r)
    tp.box("band", (0.884, 0.504, 0.07), hz, (0, 0, 0.165), 0.004, r)
    tp.cyl("rod", 0.075, 3.6, tp.mat("chrome2", (0.62, 0.62, 0.64), 0.16, 1.0), (0, 0, 2.0), "z", r, 40)
    for sx in (-1, 1):
        tp.cyl("guide", 0.024, 3.6, BR, (sx * 0.34, 0.0, 2.0), "z", r, 20)
    T.movers["ram"] = r
    # lift
    li = tp.empty("lift")
    tp.box("tray", (0.90, 0.50, 0.026), ST, (0, 0, -0.013), 0.005, li)
    tp.box("edge", (0.90, 0.014, 0.05), BR, (0, -0.254, -0.02), 0.004, li)
    for sx in (-1, 1):
        for sy in (-0.22, 0.22):
            tp.cyl("rope", 0.0045, 5.0, DK, (sx * 0.435, sy, 2.5), "z", li, 10)
            tp.box("clamp", (0.03, 0.03, 0.06), BR, (sx * 0.435, sy, 0.03), 0.005, li)
    if m.get("tag"):
        im = tp.print_image("tag", [m["tag"]], (0.84, 0.082), m.get("tag_colour", "cream"), "ink", weather=0.3)
        tp.panel("tagp", (0.84, 0.082), im, (0, -0.268, -0.002), li, 0.35, 0.5)
        tp.box("tagb", (0.86, 0.008, 0.096), BR, (0, -0.262, -0.002), 0.003, li)
        tp.box("riser", (0.84, 0.36, 0.040), DK, (0, 0.03, 0.020), 0.004, li)
    T.movers["lift"] = li
    # sign on top, two faces, turns about its long axis
    s = tp.empty("sign")
    s.location = (0, 0.10, top + 0.44)
    tp.box("signbox", (1.80, 0.16, 0.66), P, (0, 0, 0), 0.02, s)
    tp.box("signframe", (1.86, 0.10, 0.72), BR, (0, 0, 0), 0.02, s)
    faces = m.get("sign", ["WHY NO|REPLIES?", "MAILINFRA"])
    for k, words in enumerate(faces[:2]):
        g = tp.empty(f"sign.{k}")
        g.parent = s
        if k:
            g.rotation_euler = (math.pi, 0, 0)
        rows = words.split("|")
        h = 0.225 if len(rows) > 1 else 0.36
        for j, w in enumerate(rows):
            f = tp.emit(f"m.sign.{k}.{j}", (1, 0.62, 0.28) if k == 0 else (1, 0.50, 0.10), 1.0)
            o = tp.letters(f"sign.{k}.{j}", w, h, 0.035, [f, BR], "anton", 0.003, (0, -0.095, (0.145 - 0.29 * j) if len(rows) > 1 else 0), g, width=1.62)
            T.glowing(f"sign{k}{j}" if k == 0 else "sign1", o, f, 2.2)
    T.movers["sign"] = s
    for sx in (-1, 1):
        tp.box("horn", (0.07, 0.22, 0.52), P, (sx * 0.965, 0.10, top + 0.30), 0.01)
        tp.cyl("axle", 0.05, 0.08, BR, (sx * 0.955, 0.10, top + 0.44), "x")
    T.lamp("sign00", (0, -0.5, top + 0.5), (0, 0.3, top - 0.6), (1.4, 0.3), 5, (1, 0.66, 0.34))
    T.lamp("sign1", (0, -0.5, top + 0.5), (0, 0.3, top - 0.6), (1.4, 0.3), 9, (1, 0.58, 0.18))
    dial(T, m, BR, P)
    # warming bars in one bay
    hb = m.get("heat", "A")
    if hb:
        hm = tp.emit("m.heat", (1.0, 0.16, 0.02), 1.0)
        rods = [tp.cyl("rod", 0.011, 0.86, hm, (SHAFT, DEPTH - 0.06, Z[hb] + 0.325 + 0.048 * i), "x", None, 16) for i in range(4)]
        for i, o in enumerate(rods):                      # bar1 to bar4 can come on one by one; setting heat sets them all
            hm = tp.emit(f"m.heat{i}", (1.0, 0.16, 0.02), 1.0)
            o.data.materials[0] = hm
            T.glowing(f"bar{i + 1}", o, hm, 9)
        tp.box("reflector", (0.92, 0.012, 0.24), tp.mat("chrome", (0.6, 0.6, 0.62), 0.2, 1.0), (SHAFT, DEPTH - 0.02, Z[hb] + 0.395), 0.004)
        T.lamp("heat", (SHAFT, DEPTH - 0.09, Z[hb] + 0.40), (SHAFT, -0.6, Z[hb] - 0.1), (0.86, 0.18), 16, (1, 0.30, 0.07), spread=165)
        T.lamp("heat", (SHAFT, 0.10, Z[hb] + 0.50), (SHAFT, 0.32, Z[hb]), (0.86, 0.10), 5, (1, 0.34, 0.09), spread=150)
    # the light that belongs to the verdicts
    T.lamp("red", (SHAFT, 0.10, Z["D"] - 0.05), (SHAFT, 0.32, 0), (0.7, 0.12), 26, (1, 0.05, 0.025), spread=150)
    T.lamp("red", (0.9, -1.1, 0.35), (0.1, 0.3, 0.2), (0.25, 0.25), 22, (1, 0.07, 0.04))
    T.lamp("gold", (SHAFT, 0.27, 5.4), (SHAFT, 0.30, 0), (0.55, 0.45), 260, (1, 0.72, 0.36), spread=24)
    T.lamp("gold", (0.9, -1.6, 4.9), (0.1, 0.3, 3.1), (0.5, 0.5), 50, (1, 0.70, 0.36))
    for i, sh in enumerate(T.spec.get("shutters", [])):
        shutter(T, sh)
    return T


def dial(T, m, BR, P):
    """a load gauge on an arm beside the shaft: green, then red; the needle is a mover"""
    d = m.get("dial", {})
    x, z = d.get("at", (1.10, 2.93))
    r = d.get("r", 0.20)
    from PIL import ImageDraw  # noqa: F401

    def art(dr, W, H):
        c = W / 2
        R = W * 0.44
        dr.ellipse([c - R * 1.12, c - R * 1.12, c + R * 1.12, c + R * 1.12], fill=tp.srgb("white"))
        dr.arc([c - R, c - R, c + R, c + R], 160, 300, fill=tp.srgb((0.02, 0.32, 0.12)), width=int(W * 0.10))
        dr.arc([c - R, c - R, c + R, c + R], 300, 380, fill=tp.srgb((0.62, 0.012, 0.010)), width=int(W * 0.10))
        for a in range(160, 381, 10):
            q = math.radians(a)
            k = 0.72 if (a - 160) % 40 == 0 else 0.78
            dr.line([c + R * k * math.cos(q), c + R * k * math.sin(q), c + R * 0.87 * math.cos(q), c + R * 0.87 * math.sin(q)], fill=tp.srgb("ink"), width=int(W * 0.010))
    im = tp.print_image("dial", d.get("text", "SAFE|LIMIT").split("|"), (1, 1), "white", "ink", art=art, area=(0.26, 0.60, 0.74, 0.86), px=1200, weather=0.10)
    g = tp.empty("dial")
    g.location = (x, -0.10, z)
    tp.cyl("case", r * 1.12, 0.09, P, (0, 0.045, 0), "y", g, 64, 0.008)
    bpy.ops.mesh.primitive_torus_add(major_radius=r * 1.08, minor_radius=r * 0.075, major_segments=80, minor_segments=14, rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object
    o.data.materials.append(BR)
    o.data.shade_smooth()
    o.parent = g
    bm = tp.bmesh.new()
    vs = [bm.verts.new((r * 1.05 * math.cos(a), -0.003, r * 1.05 * math.sin(a))) for a in [2 * math.pi * i / 72 for i in range(72)]]
    f = bm.faces.new(vs)
    uv = bm.loops.layers.uv.new()
    for lo in f.loops:
        lo[uv].uv = (0.5 + lo.vert.co.x / (2.27 * r), 0.5 + lo.vert.co.z / (2.27 * r))
    if f.normal.y > 0:
        f.normal_flip()
    tp.from_bm("face", bm, tp.mat("dialface", rough=0.5, image=im), 0).parent = g
    n = tp.empty("needle")
    n.parent, n.location = g, (0, -0.016, 0)
    red = tp.mat("needle", (0.02, 0.02, 0.025), 0.3)
    tp.box("hand", (r * 0.88, 0.005, r * 0.05), red, (r * 0.36, 0, 0), 0.001, n)
    tp.box("tail", (r * 0.26, 0.005, r * 0.11), red, (-r * 0.16, 0, 0), 0.002, n)
    tp.cyl("boss", r * 0.10, 0.02, BR, (0, -0.004, 0), "y", n, 32, 0.003)
    T.movers["needle"] = n
    tp.box("arm", (abs(x - 0.88) + 0.06, 0.05, 0.06), P, ((x + 0.86) / 2, 0.0, z), 0.006)
    tp.box("arm2", (0.05, 0.14, 0.06), P, (x, -0.02, z), 0.006)
    T.lamp("dial", (x - 0.25, -0.75, z + 0.35), (x, -0.1, z), (0.25, 0.25), 5, (1, 0.90, 0.75))


def hazard():
    """black and yellow, worn"""
    if "m.hazard" in tp._mats and tp._mats["m.hazard"].name in bpy.data.materials:
        return tp._mats["m.hazard"]
    M = tp.mat("m.hazard", "yellow", 0.45, coat=0.2, wear=0.75)
    nt = M.node_tree
    N, L = nt.nodes, nt.links
    b = N["Principled BSDF"]
    src = b.inputs["Base Color"].links[0].from_node
    g = N.new("ShaderNodeNewGeometry")
    s = N.new("ShaderNodeSeparateXYZ")
    L.new(g.outputs["Position"], s.inputs[0])
    a = N.new("ShaderNodeMath")
    a.operation = "ADD"
    co = N.new("ShaderNodeTexCoord")
    L.new(co.outputs["Object"], s.inputs[0])
    L.new(s.outputs["X"], a.inputs[0])
    L.new(s.outputs["Z"], a.inputs[1])
    f = N.new("ShaderNodeMath")
    f.operation, f.inputs[1].default_value = "PINGPONG", 0.045
    L.new(a.outputs[0], f.inputs[0])
    c = N.new("ShaderNodeMapRange")
    c.inputs[1].default_value, c.inputs[2].default_value = 0.0215, 0.0235
    L.new(f.outputs[0], c.inputs[0])
    mx = N.new("ShaderNodeMix")
    mx.data_type = "RGBA"
    mx.inputs[6].default_value, mx.inputs[7].default_value = (0.03, 0.028, 0.025, 1), (*tp.rgb("yellow"), 1)
    L.new(c.outputs[0], mx.inputs["Factor"])
    L.new(mx.outputs[2], src.inputs[6])
    return M


def tread():
    """steel with raised lozenges"""
    if "m.tread" in tp._mats and tp._mats["m.tread"].name in bpy.data.materials:
        return tp._mats["m.tread"]
    from PIL import Image, ImageDraw
    p = tp.PRINTS / "tread.png"
    if not p.exists():
        tp.PRINTS.mkdir(parents=True, exist_ok=True)
        im = Image.new("L", (512, 512), 90)
        d = ImageDraw.Draw(im)
        for i in range(4):
            for j in range(4):
                x, y = 64 + 128 * i, 64 + 128 * j
                e = [(x - 46, y - 11), (x + 46, y + 11)] if (i + j) % 2 else [(x - 11, y - 46), (x + 11, y + 46)]
                d.ellipse([*e[0], *e[1]], fill=255)
        im.save(p)
    M = tp.mat("m.tread", (0.36, 0.36, 0.37), 0.42, 1.0, tex="metal_plate_02", size=0.5, bump=0)
    nt = M.node_tree
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(str(p), check_existing=True)
    t.image.colorspace_settings.name = "Non-Color"
    co, mp = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (9, 9, 9)
    nt.links.new(co.outputs["Object"], mp.inputs[0])
    nt.links.new(mp.outputs[0], t.inputs[0])
    b = nt.nodes.new("ShaderNodeBump")
    b.inputs["Distance"].default_value = 0.004
    nt.links.new(t.outputs[0], b.inputs["Height"])
    nt.links.new(b.outputs[0], nt.nodes["Principled BSDF"].inputs["Normal"])
    return M


def shutter(T, sh):
    """a roller shutter in front of one bay, words on its slats; comes out of the housing. sh: tier, text (| = new line), paint, ink"""
    t = sh["tier"]
    w, h, slat = 1.525, PITCH - 0.088, 0.032
    im = tp.print_image(f"shutter-{t}", sh["text"].split("|") if sh.get("text") else [], (w, h), sh.get("paint", "gold"), sh.get("ink", "ink"), px=2000, area=(0.035, 0.09, 0.965, 0.91), weather=0.35, leading=sh.get("leading", 1.10), face=sh.get("font", "anton"))
    n = 128
    me = bpy.data.meshes.new(f"shutter.{t}")
    vs, uv = [], []
    for i in range(n + 1):
        z = h * i / n
        q = abs(math.sin(math.pi * z / slat)) ** 0.5
        for x in (-w / 2, w / 2):
            vs.append((x, -0.010 * q, z))
            uv.append((x / w + 0.5, z / h))
    me.from_pydata(vs, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)])
    u = me.uv_layers.new()
    for lo in me.loops:
        u.data[lo.index].uv = uv[lo.vertex_index]
    me.materials.append(tp.mat(f"shutter.{t}", rough=0.42, coat=0.25, image=im))
    me.shade_smooth()
    o = tp.link(bpy.data.objects.new(f"shutter.{t}", me), None, (0, -0.040, Z[t] + 0.004))
    b = tp.box(f"shutterbar.{t}", (w, 0.034, 0.036), tp.mat("m.brass", "brass", 0.32, 1.0), (0, -0.040, Z[t] + 0.012), 0.005)
    T.movers[f"shutter.{t}"] = o
    T.movers[f"shutterbar.{t}"] = b


# ---------------------------------------------------------------- places

def brick_hall(T):
    """an old brick hall at dusk: tall window left, cool; a warm lamp right; crates, pipes, ladder"""
    br = tp.mat("w.brick", (0.20, 0.085, 0.05), 0.75, tex="factory_brick", size=1.7, tint=0.35, bump=0)
    fl = tp.mat("w.floor", (0.14, 0.13, 0.12), 0.42, tex="hangar_concrete_floor", size=3.0, tint=0.6, bump=0.4)
    ir = tp.mat("w.iron", (0.03, 0.035, 0.04), 0.5, 0.6)
    y = 3.0
    tp.box("floor", (14, 14, 0.1), fl, (0, -1, -0.37), 0)
    # wall with three tall windows
    wx = (-3.0, 0.0, 3.0)
    W, z0, z1 = 1.25, 0.9, 4.6
    edges = [-7.0] + [e for c in wx for e in (c - W / 2, c + W / 2)] + [7.0]
    for a, b in zip(edges[::2], edges[1::2]):
        tp.box("wall", (b - a, 0.35, 9), br, ((a + b) / 2, y + 0.17, 4.1), 0)
    for i, c in enumerate(wx):
        tp.box("under", (W, 0.35, z0 + 0.4), br, (c, y + 0.17, (z0 - 0.4) / 2), 0)
        tp.box("over", (W, 0.35, 8.6 - z1), br, (c, y + 0.17, (8.6 + z1) / 2), 0)
        tp.box("sill", (W + 0.2, 0.5, 0.09), tp.mat("w.stone", (0.25, 0.23, 0.20), 0.8), (c, y + 0.06, z0), 0.01)
        for k in range(1, 4):
            tp.box("bar", (0.035, 0.05, z1 - z0), ir, (c - W / 2 + W * k / 4, y + 0.20, (z0 + z1) / 2), 0)
        for k in range(1, 8):
            tp.box("bar", (W, 0.05, 0.035), ir, (c, y + 0.20, z0 + (z1 - z0) * k / 8), 0)
        gl = tp.emit(f"w.sky{i}", (0.30, 0.46, 0.85), 1.0)
        o = tp.box("glass", (W, 0.01, z1 - z0), gl, (c, y + 0.27, (z0 + z1) / 2), 0)
        T.glowing("sky", o, gl, 1.5)
        T.lamp("sky", (c, y - 0.05, (z0 + z1) / 2), (c * 0.6, -2, 0.5), (W, z1 - z0), 38, (0.38, 0.58, 1.0), spread=150)
    # roof: dark boards, steel girders, a skylight over the shaft
    bd = tp.mat("w.boards", (0.075, 0.045, 0.028), 0.7, tex="wood_table_worn", size=1.1, tint=0.8, bump=0)
    for cx, w in ((-4.3, 6.4), (4.3, 6.4)):
        tp.box("roof", (w, 14, 0.1), bd, (cx, -1, 8.0), 0)
    for yy, d in ((-5.5, 6.0), (2.3, 3.4)):
        tp.box("roof", (2.4, d, 0.1), bd, (0, yy, 8.0), 0)
    for yy in (-2.6, -0.9, 0.8, 2.4):
        tp.box("girder", (13, 0.10, 0.03), ir, (0, yy, 7.55), 0)
        tp.box("girder", (13, 0.10, 0.03), ir, (0, yy, 6.85), 0)
        for k in range(-9, 10):
            o = tp.box("strut", (0.035, 0.05, 0.95), ir, (k * 0.7, yy, 7.2), 0)
            o.rotation_euler = (0, math.radians(42 if k % 2 else -42), 0)
    sk = tp.emit("w.skylight", (0.34, 0.48, 0.85), 1.0)
    T.glowing("sky", tp.box("skylight", (2.4, 3.2, 0.02), sk, (0, -0.9, 8.1), 0), sk, 1.1)
    # things that stand and hang about
    for x, yy, zz, t, k in ((-1.75, 1.9, -0.32, 12, 1.25), (-1.60, 2.0, 0.40, -8, 0.9), (1.85, 2.2, -0.32, -14, 1.3)):
        T.model("wooden_crate_02", (x, yy, zz), t, k)
    T.model("metal_tool_chest", (-1.75, 0.95, -0.32), 28, 1.0)
    T.model("barrel_03", (1.75, 1.25, -0.32), 40, 1.0)
    T.model("wooden_ladder_02", (1.55, 2.55, -0.32), 0, 1.35, (-10, 0))
    for x, zz in ((-1.62, 4.55), (1.72, 2.35)):
        e = T.model("hanging_industrial_lamp", (x, 1.35, zz), 0, 1.0)
        e.name = "lampmodel"
        T.lamp("hall", (x, 1.35, zz - 0.06), (x, 1.35, 0), 0.05, 26, (1, 0.62, 0.28), "POINT")
        gm = tp.emit("w.bulb", (1, 0.62, 0.26), 1.0)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.045, location=(x, 1.35, zz - 0.05), segments=20, ring_count=12)
        b = bpy.context.object
        b.data.materials.append(gm)
        b.visible_shadow = False
        T.glowing("hall", b, gm, 22)
    for i, (x, r) in enumerate(((-1.18, 0.045), (-1.30, 0.03), (1.42, 0.05))):
        tp.cyl("pipe", r, 9, tp.mat("w.pipe", (0.16, 0.05, 0.03), 0.55, 0.5, wear=0.6), (x, y - 0.10, 3), "z", None, 24)
    # the two lamps a cameraman would put up
    T.lamp("key", (2.6, -2.9, 4.6), (0.1, 0.2, 1.9), (0.9, 0.9), 330, (1.0, 0.80, 0.58))
    T.lamp("key", (2.2, -2.8, 1.2), (0.2, 0.2, 0.6), (0.7, 0.7), 60, (1.0, 0.78, 0.55))
    T.lamp("fill", (-3.0, -2.4, 2.2), (0, 0.2, 1.8), (1.6, 2.6), 75, (0.42, 0.62, 1.0))


PLACES = {"brick-hall": brick_hall}
BASE = {"key": 1, "fill": 1, "sky": 1, "hall": 1, "S": 1, "A": 1, "B": 1, "C": 1, "D": 1, "F": 1, "sign00": 1, "sign01": 1, "sign1": 0, "dial": 1, "red": 0, "gold": 0, "heat": 0, "bar1": 0, "bar2": 0, "bar3": 0, "bar4": 0}


def build(spec, own=None):
    """clean scene -> Tools with lamps and movers"""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tp._mats.clear()
    T = Tools(spec)
    machine(T)
    base = spec.get("place", {}).get("base", "brick-hall")
    if own is not None and hasattr(own, "build"):
        own.build(T)
    elif base in PLACES:
        PLACES[base](T)
    else:
        raise SystemExit(f"place '{base}': one of {' '.join(PLACES)}, or write place.py")
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.010, 0.014, 0.022, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 1.0
    return T


def camera(spec):
    """view -> (position, target, lens). `at` [x, z] or [x, y, z] the point in the middle of the frame, `across` metres that fill the width there, az to the right plus, el from above plus, `lens` mm on a 24 mm wide picture"""
    p = spec["at"]
    t = Vector((p[0], 0.0, p[1]) if len(p) == 2 else p)
    lens = spec.get("lens", 40)
    d = spec["across"] * lens / 24
    a, e = math.radians(spec.get("az", 0)), math.radians(spec.get("el", 0))
    return t + d * Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))), t, lens


def rig():
    c = bpy.data.cameras.new("cam")
    o = tp.link(bpy.data.objects.new("cam", c))
    c.sensor_fit, c.sensor_width = "HORIZONTAL", 24
    c.clip_start = 0.02
    bpy.context.scene.camera = o
    return o


def aim(o, spec):
    """puts the camera; px = where the point sits in the frame (540, 960 is the middle)"""
    pos, tgt, lens = camera(spec)
    c = o.data
    o.location = pos
    o.rotation_mode = "QUATERNION"
    q = (tgt - pos).to_track_quat("-Z", "Y")
    o.rotation_quaternion = q @ __import__("mathutils").Quaternion((0, 0, 1), math.radians(spec.get("roll", 0)))
    c.lens = lens
    px = spec.get("px", (540, 960))
    c.shift_x, c.shift_y = -(px[0] - 540) / 1080, (px[1] - 960) / 1080
    c.dof.use_dof = True
    f = spec.get("focus")
    c.dof.focus_distance = (Vector(f) - pos).dot((tgt - pos).normalized()) if f else (tgt - pos).length + spec.get("focus_plus", 0.12)
    c.dof.aperture_fstop = spec.get("f", 4) / 12.0       # a big machine shot like a small one: the blur of a real close picture


def settings(samples, size=1080, over=1.0):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    c = s.cycles
    c.device = "CPU"
    c.samples, c.use_adaptive_sampling = samples, False
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = 4, 2, 3, 0
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect, c.sample_clamp_direct = 3, 0
    c.blur_glossy = 1.0
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = round(size * over), round(size * 16 / 9 * over), 100
    s.render.use_persistent_data = False
    s.view_settings.view_transform = "Raw"
    s.render.use_compositing = s.render.use_sequencer = False
    return s


if __name__ == "__main__":
    import time
    kv = dict(a.split("=", 1) for a in sys.argv[2:])
    spec = {"machine": {"tag": "SENDING DOMAINS"}, "shutters": [{"tier": "A", "text": "START FREE"}, {"tier": "B", "text": "MAILINFRA.CO", "paint": "cream"}, {"tier": "C", "text": "ONLY PAY|WHEN IT WORKS", "paint": "petrol", "ink": "cream"}] if "shut" in kv else []}
    T = build(spec)
    T.movers["ram"].location = (SHAFT, MID, 9)
    T.movers["lift"].location = (SHAFT, MID, 9)
    items = {"mon": ("calendar", {"text": "MONDAY"}, "D"), "hi": ("envelope", {"text": "hi", "small": "SUBJECT:"}, "C"), "dom": ("mailbox", {"text": "MAIN|DOMAIN", "stuffed": True}, "S"),
             "a": ("mailbox", {"size": (0.27, 0.2, 0.25), "colour": "mint"}, "B"), "r": ("letter", {"text": "REPLY", "ink": "green", "size": (0.5, 0.33, 0.012)}, "F")}
    for n, (k, sp, t) in items.items():
        o = tp.KINDS[k](n, sp)
        o.location = (SHAFT, MID, Z[t] + 0.002)
        o.rotation_euler = (0, 0, math.radians(float(kv.get("turn", 8))))
    w = dict(BASE)
    w.update({a.split(":")[0]: float(a.split(":")[1]) for a in kv.get("set", "").split(",") if a})
    T.set(w)
    cam = rig()
    v = {"at": [float(x) for x in kv.get("at", "0,1.9").split(",")]}
    v.update({k: float(kv[k]) for k in ("across", "az", "el", "lens", "f") if k in kv})
    v.setdefault("across", 2.4)
    aim(cam, v)
    s = settings(int(kv.get("samples", 24)), int(kv.get("size", 432)))
    s.cycles.use_denoising, s.cycles.denoiser = True, "OPENIMAGEDENOISE"
    s.view_settings.view_transform, s.view_settings.look = "AgX", "AgX - Medium High Contrast"
    s.render.image_settings.file_format = "PNG"
    s.render.filepath = str(pathlib.Path(sys.argv[1]).resolve())
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    print("LOOK", sys.argv[1], round(time.time() - t0, 1), "s")
