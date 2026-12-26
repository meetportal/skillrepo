"""The machine: a five-drum cabinet of the fifties, built in metres from the numbers in M. Floor z = 0, front face y = 0 looking to -y.

Every group of pieces that can move together is a *part*: an empty with the pieces as children (`Machine.parts`). film.json "moves" shifts and
turns parts; "hide" of a view leaves parts out. What the developer step prints later (drums, marquee, pay glass) carries its own
coordinates in a render pass (AOV), so letters are never baked into a plate."""
import math
import pathlib

import bpy
import numpy as np
from mathutils import Matrix, Vector

CACHE = pathlib.Path(__file__).resolve().parent.parent / "out/slot/cache"
M = dict(
    W=0.92, D=0.56, H=1.98,
    marquee=dict(z=1.74, w=0.76, h=0.235), window=dict(z=1.425, w=0.765, h=0.315), pay=dict(z=1.135, w=0.76, h=0.185),
    deck=dict(z=0.985, h=0.05, out=0.13), panel=dict(z=0.835, w=0.76, h=0.235, slot=-0.075), tray=dict(z=0.585, w=0.62, h=0.17), belly=dict(z=0.29, w=0.70, h=0.34),
    drum=dict(r=0.185, pitch=0.150, face=0.145, y=0.225, tile=0.200), lever=dict(x=0.515, y=0.20, z=1.18, len=0.40),
)
COLORS = {  # linear
    "shell": (0.33, 0.012, 0.010), "face": (0.33, 0.012, 0.010), "accent": (0.75, 0.60, 0.36), "trim": "chrome", "ball": (0.55, 0.01, 0.008),
    "collars": [(0.75, 0.10, 0.02), (0.80, 0.42, 0.02), (0.02, 0.36, 0.14), (0.01, 0.20, 0.50), (0.42, 0.04, 0.30)],
}
METALS = {"chrome": ((0.80, 0.81, 0.83), 0.07), "brass": ((0.83, 0.55, 0.20), 0.17), "steel": ((0.52, 0.51, 0.50), 0.28), "copper": ((0.85, 0.36, 0.17), 0.22), "iron": ((0.12, 0.115, 0.11), 0.42)}


def group(name):
    vl = bpy.context.scene.view_layers[0]
    if name not in vl.lightgroups:
        vl.lightgroups.add(name=name)
    return name


# ------------------------------------------------------------------ materials
def nodes(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes["Principled BSDF"]


def _noise(nt, scale, lo, hi, a, b, detail=5, stretch=None):
    co = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]
    if stretch:
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = stretch
        nt.links.new(co, mp.inputs[0])
        co = mp.outputs[0]
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value, n.inputs["Detail"].default_value, n.inputs["Roughness"].default_value = scale, detail, 0.65
    nt.links.new(co, n.inputs["Vector"])
    r = nt.nodes.new("ShaderNodeMapRange")
    for k, v in (("From Min", lo), ("From Max", hi), ("To Min", a), ("To Max", b)):
        r.inputs[k].default_value = v
    nt.links.new(n.outputs[0], r.inputs["Value"])
    return r.outputs[0]


def metal(name, kind=None, rough=None, brushed=False):
    c, ro = METALS[kind or name]
    ro = rough if rough is not None else ro
    m, nt, b = nodes(name)
    b.inputs["Base Color"].default_value, b.inputs["Metallic"].default_value = (*c, 1), 1
    nt.links.new(_noise(nt, 14, 0.35, 0.7, ro * (0.85 if brushed else 0.7), ro * (1.2 if brushed else 1.6) + 0.03, 6), b.inputs["Roughness"])
    if brushed:
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = 0.10, 0.0004
        nt.links.new(_noise(nt, 420, 0.2, 0.8, 0, 1, 2, (0.02, 1, 1)), bp.inputs["Height"])
        nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m


def lacquer(name, c, rough=0.22):
    """deep car-like paint: colour with a clear coat, wiped by thousands of sleeves, worn darker near the floor"""
    m, nt, b = nodes(name)
    b.inputs["Roughness"].default_value = 0.45
    b.inputs["Coat Weight"].default_value = 1.0
    nt.links.new(_noise(nt, 22, 0.35, 0.72, rough * 0.25, rough * 1.1, 7), b.inputs["Coat Roughness"])
    mx = nt.nodes.new("ShaderNodeMix")
    mx.data_type = "RGBA"
    mx.inputs["A"].default_value = (*c, 1)
    mx.inputs["B"].default_value = (*[x * 0.45 for x in c], 1)
    nt.links.new(_noise(nt, 5, 0.42, 0.75, 0, 1, 7), mx.inputs["Factor"])
    nt.links.new(mx.outputs["Result"], b.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = 0.05, 0.0005
    nt.links.new(_noise(nt, 90, 0.2, 0.8, 0, 1, 2), bp.inputs["Height"])
    nt.links.new(bp.outputs[0], b.inputs["Coat Normal"])
    return m


def plain(name, c, rough=0.5, metallic=0.0):
    m, nt, b = nodes(name)
    b.inputs["Base Color"].default_value, b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value = (*c, 1), rough, metallic
    return m


def emit(name, c, power, lg):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    e, o = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeOutputMaterial")
    e.inputs[0].default_value, e.inputs[1].default_value = (*c, 1), power
    nt.links.new(e.outputs[0], o.inputs[0])
    m["group"] = lg
    return m


def column():
    """a glass column with a tube in its middle: bright core, darker edge, bubbles that caught the light"""
    m = emit("column", (1, 1, 1), 1.0, "columns")
    nt = m.node_tree
    e = next(n for n in nt.nodes if n.type == "EMISSION")
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs[0].default_value = 0.5
    r = nt.nodes.new("ShaderNodeMapRange")
    for k, v in (("From Min", 0.0), ("From Max", 0.75), ("To Min", 1.7), ("To Max", 0.10)):
        r.inputs[k].default_value = v
    nt.links.new(lw.outputs["Facing"], r.inputs["Value"])
    mu = nt.nodes.new("ShaderNodeMath")
    mu.operation = "MULTIPLY"
    nt.links.new(r.outputs[0], mu.inputs[0])
    nt.links.new(_noise(nt, 60, 0.38, 0.62, 0.35, 1.15, 2, (1, 1, 0.5)), mu.inputs[1])
    nt.links.new(mu.outputs[0], e.inputs[1])
    return m


def glass(name, strength=1.0, tint=(1, 1, 1)):
    """a pane that lets light and render passes straight through and only adds its reflection"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    L = nt.links.new
    t, g, mx, o = (nt.nodes.new(k) for k in ("ShaderNodeBsdfTransparent", "ShaderNodeBsdfGlossy", "ShaderNodeMixShader", "ShaderNodeOutputMaterial"))
    f = nt.nodes.new("ShaderNodeFresnel")
    f.inputs[0].default_value = 1.5
    k = nt.nodes.new("ShaderNodeMath")
    k.operation = "MULTIPLY"
    k.inputs[1].default_value = 1.6 * strength
    L(f.outputs[0], k.inputs[0])
    t.inputs[0].default_value = (*tint, 1)
    g.inputs["Roughness"].default_value = 0.02
    L(k.outputs[0], mx.inputs[0])
    L(t.outputs[0], mx.inputs[1])
    L(g.outputs[0], mx.inputs[2])
    L(mx.outputs[0], o.inputs[0])
    return m


def picture(name, png, rough=0.35, coat=0.6, metallic=0.0, height=None, depth=0.001, gain=1.0, metal_png=None):
    m, nt, b = nodes(name)
    uv = nt.nodes.new("ShaderNodeUVMap")

    def tex(p, data=False):
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(str(p), check_existing=True)
        if data:
            t.image.colorspace_settings.name = "Non-Color"
        nt.links.new(uv.outputs[0], t.inputs[0])
        return t.outputs[0]
    nt.links.new(tex(png), b.inputs["Base Color"])
    b.inputs["Roughness"].default_value, b.inputs["Coat Weight"].default_value, b.inputs["Metallic"].default_value = rough, coat, metallic
    b.inputs["Coat Roughness"].default_value = 0.08
    if metal_png:
        nt.links.new(tex(metal_png, True), b.inputs["Metallic"])
    if height:
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = 1.0, depth
        nt.links.new(tex(height, True), bp.inputs["Height"])
        nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m


def printed(name, aov, lit=None, base=(0.8, 0.8, 0.8), rough=0.3):
    """a surface the developer step prints on: writes (u, v, 1) into the pass `aov`. `lit`: (power, light group) for a sign lit from behind"""
    m, nt, b = nodes(name)
    b.inputs["Base Color"].default_value = (*base, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value, b.inputs["Coat Roughness"].default_value = 0.5, 0.06
    if lit:
        b.inputs["Coat Weight"].default_value, b.inputs["Coat Roughness"].default_value, b.inputs["Specular IOR Level"].default_value = 0.12, 0.10, 0.25
        b.inputs["Base Color"].default_value = (0.02, 0.02, 0.02, 1)
        b.inputs["Emission Color"].default_value = (1, 1, 1, 1)
        b.inputs["Emission Strength"].default_value = lit[0]
        m["group"] = lit[1]
    uv, sp, cb, a = (nt.nodes.new(k) for k in ("ShaderNodeUVMap", "ShaderNodeSeparateXYZ", "ShaderNodeCombineXYZ", "ShaderNodeOutputAOV"))
    a.aov_name = aov
    nt.links.new(uv.outputs[0], sp.inputs[0])
    nt.links.new(sp.outputs[0], cb.inputs[0])
    nt.links.new(sp.outputs[1], cb.inputs[1])
    cb.inputs[2].default_value = 1.0
    nt.links.new(cb.outputs[0], a.inputs["Color"])
    return m


# ------------------------------------------------------------------ shapes
def rrect(w, h, r, n=8, cx=0.0, cz=0.0):
    pts = []
    for ax, az, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + ax + r * math.cos(a), cz + az + r * math.sin(a)))
    return pts


class Kit:
    """makes pieces inside a part"""
    def __init__(self, coll, root):
        self.coll, self.root, self.parts = coll, root, {}

    def part(self, name, at=(0, 0, 0), parent=None):
        o = bpy.data.objects.new(name, None)
        self.coll.objects.link(o)
        o.parent = parent or self.root
        o.location = at
        o["home"] = tuple(at)
        self.parts[name] = o
        return o

    def add(self, name, data, mat, part, smooth=40):
        o = bpy.data.objects.new(name, data)
        self.coll.objects.link(o)
        o.parent = part
        data.materials.append(mat)
        if "group" in mat:
            o.lightgroup = group(mat["group"])
        if smooth and isinstance(data, bpy.types.Mesh):
            data.shade_smooth()
            data.set_sharp_from_angle(angle=math.radians(smooth))
        return o

    def panel(self, name, outer, holes, mat, part, y=0.0, thick=0.03, bevel=0.004):
        """a flat sheet in x-z with holes, its front face at y, round edges"""
        cu = bpy.data.curves.new(name, "CURVE")
        cu.dimensions, cu.fill_mode, cu.extrude, cu.bevel_depth, cu.bevel_resolution = "2D", "BOTH", thick / 2 - bevel, bevel, 3
        for ring in (outer, *holes):
            s = cu.splines.new("POLY")
            s.points.add(len(ring) - 1)
            s.use_cyclic_u = True
            for p, (x, z) in zip(s.points, ring):
                p.co = (x, z, 0, 1)
        o = self.add(name, cu, mat, part)
        o.rotation_euler = (math.pi / 2, 0, 0)
        o.location = (0, y + thick / 2, 0)
        return o

    def tube(self, name, pts, r, mat, part, cyclic=True, squash=None, at=(0, 0, 0)):
        """a bent rod along 3D points"""
        cu = bpy.data.curves.new(name, "CURVE")
        cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", r, 5
        s = cu.splines.new("POLY")
        s.points.add(len(pts) - 1)
        s.use_cyclic_u = cyclic
        for p, q in zip(s.points, pts):
            p.co = (*q, 1)
        o = self.add(name, cu, mat, part)
        o.location = at
        if squash:
            o.scale = squash
        return o

    def ring(self, name, w, h, rad, r, mat, part, z, y):
        return self.tube(name, [(x, 0, zz) for x, zz in rrect(w, h, rad, 10)], r, mat, part, at=(0, y, z))

    def box(self, name, at, size, mat, part, bevel=0.003, rot=(0, 0, 0)):
        x, y, z = (s / 2 for s in size)
        me = bpy.data.meshes.new(name)
        v = [(i * x, j * y, k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
        me.from_pydata(v, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
        o = self.add(name, me, mat, part, 30)
        o.location, o.rotation_euler = at, rot
        if bevel:
            b = o.modifiers.new("b", "BEVEL")
            b.width, b.segments = bevel, 3
        return o

    def lathe(self, name, prof, mat, part, at=(0, 0, 0), axis="z", n=48, smooth=35):
        """turn a profile [(radius, height)] around an axis"""
        v, f = [], []
        for i in range(n):
            a = 2 * math.pi * i / n
            for r, h in prof:
                v.append((r * math.cos(a), r * math.sin(a), h))
        k = len(prof)
        for i in range(n):
            j = (i + 1) % n
            for q in range(k - 1):
                f.append((i * k + q, j * k + q, j * k + q + 1, i * k + q + 1))
        me = bpy.data.meshes.new(name)
        me.from_pydata(v, [], f)
        o = self.add(name, me, mat, part, smooth)
        o.location = at
        o.rotation_euler = {"z": (0, 0, 0), "x": (0, math.pi / 2, 0), "y": (-math.pi / 2, 0, 0), "-y": (math.pi / 2, 0, 0)}[axis]
        return o

    def rod(self, name, at, r, length, mat, part, axis="x", n=32, bevel=0.0015):
        L, b = length / 2, min(bevel, r / 3)
        return self.lathe(name, [(0, -L), (r - b, -L), (r, -L + b), (r, L - b), (r - b, L), (0, L)], mat, part, at, axis, n)

    def ball(self, name, at, r, mat, part, n=40, squash=1.0):
        return self.lathe(name, [(r * math.sin(math.pi * i / 24), -r * squash * math.cos(math.pi * i / 24)) for i in range(25)], mat, part, at, "z", n, 180)

    def quad(self, name, w, h, mat, part, at=(0, 0, 0), rot=(0, 0, 0)):
        """an upright sheet in x-z facing -y with UV 0..1"""
        me = bpy.data.meshes.new(name)
        me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)])
        uv = me.uv_layers.new(name="UVMap")
        for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
            uv.data[i].uv = c
        o = self.add(name, me, mat, part, 0)
        o.location, o.rotation_euler = at, rot
        return o

    def area(self, name, at, to, size, power, color, lg, part, spread=180, seen=False):
        d = bpy.data.lights.new(name, "AREA")
        d.energy, d.color, d.shape, d.size, d.size_y, d.spread = power, color, "RECTANGLE", size[0], size[1], math.radians(spread)
        o = bpy.data.objects.new(name, d)
        self.coll.objects.link(o)
        o.parent, o.location, o.lightgroup, o.visible_camera = part, at, group(lg), seen
        o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
        return o


def gear(kit, name, at, r, teeth, w, mat, part, axis="x"):
    pts, holes = [], []
    for i in range(teeth):
        for k, q in ((-0.30, 0.90), (-0.17, 1.06), (0.17, 1.06), (0.30, 0.90)):
            a = 2 * math.pi * (i + k) / teeth
            pts.append((r * q * math.cos(a), r * q * math.sin(a)))
    for i in range(5):
        a = 2 * math.pi * i / 5
        holes.append([(r * 0.52 * math.cos(a) + r * 0.17 * math.cos(b), r * 0.52 * math.sin(a) + r * 0.17 * math.sin(b)) for b in np.linspace(0, 2 * math.pi, 18, endpoint=False)])
    o = kit.panel(name, pts, holes, mat, part, 0, w, 0.0008)
    o.location = at
    if axis == "x":
        o.rotation_euler = (math.pi / 2, 0, math.pi / 2)
    return o


# ------------------------------------------------------------------ the cabinet
class Machine:
    def __init__(self, spec=None, coll=None, asleep=False, art=None):
        """spec: film.json "machine". asleep: a dark neighbour, nothing printed later, no lamps. art: folder with the png files of slot_art"""
        spec = spec or {}
        self.spec, self.asleep, self.art = spec, asleep, art
        c = self.colors = {**COLORS, **{k: v for k, v in spec.get("colors", {}).items()}}
        self.coll = coll or bpy.context.scene.collection
        root = bpy.data.objects.new("machine", None)
        self.coll.objects.link(root)
        self.root = root
        K = self.k = Kit(self.coll, root)
        trim = c["trim"]
        self.m = m = {"trim": metal("trim", trim), "shell": lacquer("shell", c["shell"]), "face": lacquer("face", c["face"]), "accent": lacquer("accent", c["accent"], 0.18),
                      "brass": metal("brass"), "steel": metal("steel", brushed=True), "copper": metal("copper"), "iron": metal("iron"), "chrome": metal("chrome"),
                      "dark": lacquer("dark", (0.010, 0.009, 0.009), 0.35), "ball": lacquer("ball", c["ball"], 0.05), "rubber": plain("rubber", (0.02, 0.02, 0.02), 0.7),
                      "bake": plain("bake", (0.10, 0.035, 0.015), 0.35), "glass": glass("glass", 0.4), "wood": lacquer("wood", (0.030, 0.013, 0.007), 0.5)}
        self.lights = []
        self._shell(K, m)
        self._face(K, m)
        self._drums(K, m)
        self._signs(K, m)
        self._deck(K, m)
        self._tray(K, m)
        self._lever(K, m)
        if not asleep:
            self._inside(K, m)

    @property
    def parts(self):
        return self.k.parts

    def _shell(self, K, m):
        W, D, H = M["W"], M["D"], M["H"]
        for s, n in ((-1, "side_l"), (1, "side_r")):
            p = K.part(n)
            K.box(n, (s * (W / 2 - 0.0125), D / 2 + 0.02, H / 2 - 0.02), (0.025, D - 0.04, H - 0.10), m["shell"], p, 0.006)
            for i in range(3):                                    # speed lines, pressed chrome strips along the flank
                K.box(f"{n}-strip{i}", (s * (W / 2 + 0.004), D / 2 + 0.03, 0.62 - 0.05 * i), (0.008, D - 0.12, 0.016), m["trim"], p, 0.0035)
            K.rod(f"{n}-post", (s * (W / 2 - 0.004), 0.012, H / 2 - 0.01), 0.022, H - 0.10, m["trim"], p, "z", 40)      # the thick corner post
            col = plain("column0", (0.25, 0.16, 0.10), 0.15) if self.asleep else column()
            K.rod(f"{n}-column", (s * (W / 2 - 0.045), -0.006, H / 2 + 0.04), 0.0135, H - 0.26, col, p, "z", 28)     # a glowing glass column, its colour is free
            for i in range(7):
                K.lathe(f"{n}-cuff{i}", [(0.0135, -0.010), (0.0165, -0.008), (0.0165, 0.008), (0.0135, 0.010)], m["trim"], p, (s * (W / 2 - 0.045), -0.006, 0.17 + i * (H - 0.26) / 6), "z", 28)
        p = K.part("back")
        K.box("back", (0, D - 0.01, H / 2 - 0.02), (W - 0.05, 0.02, H - 0.10), m["wood"], p)
        for z in (1.23, 1.60, 1.90):                             # shelves the works stand on
            K.box(f"shelf{z}", (0, D * 0.62, z), (W - 0.06, D * 0.62, 0.008), m["steel"], p, 0.001)
        if not self.asleep:
            rows = [rrect(0.012, 0.012, 0.0055, 3, -0.36 + 0.045 * i, 0.32 + 0.045 * j) for i in range(17) for j in range(18)]
            K.panel("perforated", rrect(W - 0.08, 0.92, 0.01, 4, 0, 0.70), rows, m["iron"], p, D - 0.05, 0.006, 0.001)
            for i in range(6):
                K.box(f"relay{i}", (-0.33 + 0.132 * i, D - 0.075, 0.99), (0.075, 0.05, 0.10), m["bake" if i % 2 else "steel"], p, 0.004)
                K.box(f"relay-top{i}", (-0.33 + 0.132 * i, D - 0.103, 0.965), (0.05, 0.008, 0.03), m["brass"], p, 0.002)
            for i in range(3):
                K.rod(f"can{i}", (-0.30 + 0.09 * i, D - 0.10, 0.60), 0.032, 0.13, m["steel"], p, "z", 32, 0.006)
            K.box("trafo", (0.22, D - 0.11, 0.60), (0.20, 0.11, 0.15), m["iron"], p, 0.008)
            K.box("trafo-coil", (0.22, D - 0.12, 0.60), (0.11, 0.14, 0.09), m["copper"], p, 0.016)
        p = K.part("base")
        K.box("plinth", (0, D / 2 + 0.01, 0.05), (W + 0.05, D + 0.05, 0.10), m["dark"], p, 0.008)
        K.box("plinth-strip", (0, -0.018, 0.085), (W + 0.056, 0.012, 0.018), m["trim"], p, 0.005)
        p = K.part("crown")                                      # stepped top with a dome lamp
        for i, (w, d, z, h) in enumerate(((W + 0.05, D + 0.05, H - 0.035, 0.05), (W * 0.80, D * 0.86, H + 0.010, 0.04), (W * 0.55, D * 0.70, H + 0.045, 0.03))):
            K.box(f"crown{i}", (0, D / 2 + 0.005, z), (w, d, h), m["shell"], p, 0.012)
            K.box(f"crown-strip{i}", (0, D / 2 + 0.005 - d / 2 - 0.002, z - h * 0.18), (w * 0.985, 0.010, 0.010), m["trim"], p, 0.004)
        K.lathe("dome-foot", [(0, 0), (0.062, 0), (0.066, 0.006), (0.060, 0.014), (0.052, 0.018), (0, 0.018)], m["trim"], p, (0, D * 0.30, H + 0.06))
        dome = plain("dome", (0.5, 0.02, 0.01), 0.1) if self.asleep else emit("dome", (1.0, 0.06, 0.02), 9, "dome")
        K.lathe("dome", [(0.047, 0), (0.048, 0.02), (0.043, 0.045), (0.030, 0.064), (0.012, 0.073), (0, 0.075)], dome, p, (0, D * 0.30, H + 0.077))

    def _face(self, K, m):
        W, H = M["W"], M["H"]
        p = K.part("face")
        R = 0.03
        holes = [rrect(M[k]["w"], M[k]["h"], R, 8, 0, M[k]["z"]) for k in ("marquee", "window", "pay")]
        K.panel("face-top", rrect(W - 0.10, H - 0.06 - 1.012, 0.02, 6, 0, (H - 0.06 + 1.012) / 2), holes, m["face"], p, 0.0, 0.03, 0.004)
        for k, rings in (("marquee", ((0.010, 0.010, -0.004), (0.026, 0.006, 0.000))), ("window", ((0.016, 0.015, -0.010), (0.044, 0.010, -0.002), (0.064, 0.005, 0.0))), ("pay", ((0.010, 0.010, -0.004), (0.026, 0.005, 0.000)))):
            for i, (grow, r, y) in enumerate(rings):
                if k == "window" and i == 2:
                    continue
                K.ring(f"{k}-ring{i}", M[k]["w"] + grow, M[k]["h"] + grow, R + grow / 2, r, m["brass" if i == 1 and self.spec.get("two_metals", True) else "trim"], p, M[k]["z"], y)
        w = M["window"]
        for i in range(4):                                       # slim posts between the drums
            x = (i - 1.5) * M["drum"]["pitch"]
            K.box(f"mullion{i}", (x, 0.020, w["z"]), (0.0052, 0.012, w["h"] - 0.004), m["trim"], p, 0.0022)
        if not self.asleep:
            K.quad("window-glass", w["w"], w["h"], m["glass"], p, (0, 0.004, w["z"]))
        for s in (-1, 1):                                        # the pay line pointers, enamel arrows on both sides of the window
            tri = [(s * 0.398, w["z"] - 0.022), (s * 0.398, w["z"] + 0.022), (s * 0.374, w["z"])]
            K.panel(f"pointer{s}", tri if s > 0 else tri[::-1], [], m["ball"], p, -0.020, 0.012, 0.002)
        q = M["marquee"]
        glow = [plain("bulb0", (0.6, 0.5, 0.35), 0.2)] * 2 if self.asleep else [emit("bulb0", (1.0, 0.50, 0.16), 26, "bulbs"), emit("bulb1", (1.0, 0.50, 0.16), 26, "bulbs2")]
        n = 15
        for i in range(n):
            for zz, k in ((q["z"] + q["h"] / 2 + 0.040, 0), (w["z"] + w["h"] / 2 + 0.0, 1)):
                if k == 1:
                    continue
                x = (i - (n - 1) / 2) * 0.053
                K.lathe(f"socket{k}{i}", [(0.0135, 0), (0.0140, 0.003), (0.0105, 0.007), (0.0105, 0)], m["brass"], p, (x, 0.0, zz), "-y", 20)
                K.ball(f"bulb{k}{i}", (x, -0.013, zz), 0.0092, glow[i % 2], p, 18)

    def drum_part(self, i):
        return self.parts[f"drum{i}"]

    def _drums(self, K, m):
        d = M["drum"]
        z = M["window"]["z"]
        pm = self.m["drum"] = plain("drum", (0.55, 0.48, 0.36), 0.4) if self.asleep else printed("drum", "drums")
        r, w = d["r"], d["face"]
        n = 180
        for i in range(5):
            p = K.part(f"drum{i}", ((i - 2) * d["pitch"], d["y"], z))
            v, f, uvs = [], [], []
            for k in range(n + 1):
                a = 2 * math.pi * k / n
                for x in (-w / 2, w / 2):
                    v.append((x, -r * math.cos(a), r * math.sin(a)))
            for k in range(n):
                f.append((2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2))
                a0, a1 = (2 * math.pi * q / n for q in (k, k + 1))
                a0, a1 = (a0 - 2 * math.pi, a1 - 2 * math.pi) if a0 >= math.pi - 1e-6 else (a0, a1)
                uvs += [(i, a0), (i + 1, a0), (i + 1, a1), (i, a1)]
            me = bpy.data.meshes.new(f"drum{i}")
            me.from_pydata(v, [], f)
            uv = me.uv_layers.new(name="UVMap")
            for k, c in enumerate(uvs):
                uv.data[k].uv = c                                # u: drum + 0..1, v: angle above the pay line in radians
            K.add(f"drum{i}", me, pm, p, 180)
            for s in (-1, 1):
                K.lathe(f"rim{i}{s}", [(r - 0.012, 0), (r + 0.0012, 0), (r + 0.0012, 0.0022), (r - 0.012, 0.0022)], m["brass"], p, (s * w / 2 - 0.0011, 0, 0), "x", 96)
                if not self.asleep:
                    K.lathe(f"web{i}{s}", [(0.030, 0), (0.045, 0.0), (r - 0.010, 0.0), (r - 0.010, 0.002), (0.045, 0.002), (0.030, 0.002)], m["steel"], p, (s * (w / 2 - 0.012), 0, 0), "x", 64)
            K.rod(f"hub{i}", (0, 0, 0), 0.032, w * 0.95, m["brass"], p)

    def _signs(self, K, m):
        for k in ("marquee", "pay"):
            q = M[k]
            p = K.part(k)
            mat = plain(k, (0.05, 0.03, 0.02), 0.15) if self.asleep else printed(k, k, (1.0 if k == "marquee" else 0.9, k))
            K.quad(k, q["w"], q["h"], mat, p, (0, 0.014, q["z"]))
            K.box(f"{k}-can", (0, 0.07, q["z"]), (q["w"], 0.09, q["h"]), m["steel"], p, 0.004)
        if not self.asleep:                                      # tubes behind the window frame, they light the drums only
            w = M["window"]
            p = self.parts["face"]
            for s, pw in ((1, 2.6), (-1, 1.3)):
                K.area(f"tube{s}", (0, 0.010, w["z"] + s * (w["h"] / 2 - 0.001)), (0, 0.12, w["z"] - s * 0.03), (0.74, 0.012), pw, (1.0, 0.78, 0.52), "drums", p)

    def _deck(self, K, m):
        d, q = M["deck"], M["panel"]
        p = K.part("deck")
        K.box("deck", (0, -d["out"] / 2 + 0.03, d["z"]), (M["W"] - 0.03, d["out"] + 0.06, d["h"]), m["face"], p, 0.014)
        K.box("deck-top", (0, -d["out"] / 2 + 0.028, d["z"] + d["h"] / 2), (M["W"] - 0.08, d["out"] + 0.015, 0.004), m["trim"], p, 0.0015)
        K.box("deck-strip", (0, -d["out"] - 0.002, d["z"]), (M["W"] - 0.05, 0.010, 0.016), m["trim"], p, 0.004)
        cols = self.colors["collars"]
        for i in range(5 if self.spec.get("buttons", True) else 0):
            x = (i - 2) * 0.150
            K.lathe(f"button-ring{i}", [(0.030, 0), (0.031, 0.006), (0.025, 0.010), (0.024, 0)], m["trim"], p, (x, -d["out"] * 0.48, d["z"] + d["h"] / 2 + 0.002))
            K.lathe(f"button{i}", [(0, 0.016), (0.014, 0.015), (0.021, 0.012), (0.0235, 0.006), (0.0235, 0)], lacquer(f"button{i}", cols[i % len(cols)], 0.08), p, (x, -d["out"] * 0.48, d["z"] + d["h"] / 2 + 0.002))
        # the coin panel under the deck: a plate with one slot, or with five
        p = K.part("panel")
        five = self.spec.get("slots", 1) == 5
        self.slots = [((i - 2) * 0.135, -0.020, q["z"] + q["slot"]) for i in range(5)] if five else [(0.0, -0.020, q["z"] + q["slot"])]
        K.box("panel", (0, 0.012, q["z"]), (q["w"] + 0.08, 0.03, q["h"] + 0.02), m["face"], p, 0.006)
        plate = self.spec.get("plate_png")
        if plate:
            K.box("plate-back", (0, -0.006, q["z"]), (q["w"], 0.012, q["h"] - 0.012), m["brass"], p, 0.003)
            K.quad("plate", q["w"] - 0.008, q["h"] - 0.020, picture("plate", plate["color"], 0.28, 0.5, 0.0, plate.get("height"), 0.0016, metal_png=plate.get("metal")), p, (0, -0.0125, q["z"]))
        else:
            K.box("plate-back", (0, -0.006, q["z"]), (q["w"], 0.012, q["h"] - 0.012), m["brass"], p, 0.003)
        for i, (x, y, z) in enumerate(self.slots):
            K.panel(f"slot-lip{i}", rrect(0.068, 0.030, 0.015, 8, x, z), [rrect(0.052, 0.0095, 0.0045, 5, x, z)], m["chrome"], p, -0.024, 0.012, 0.003)
            K.quad(f"slot-dark{i}", 0.054, 0.012, m["dark"], p, (x, -0.0132, z))
            if five:
                K.tube(f"slot-ring{i}", [(px, 0, pz) for px, pz in rrect(0.082, 0.044, 0.022, 10)], 0.0045, lacquer(f"sring{i}", cols[i], 0.06), p, at=(x, -0.017, z))

    def _tray(self, K, m):
        t = M["tray"]
        p = K.part("tray")
        W, z = M["W"], t["z"]
        zt = M["panel"]["z"] - M["panel"]["h"] / 2 - 0.012
        zb = M["belly"]["z"] + M["belly"]["h"] / 2 + 0.012
        K.panel("tray-face", rrect(W - 0.10, zt - zb, 0.01, 4, 0, (zt + zb) / 2), [rrect(t["w"], t["h"], 0.05, 10, 0, z + 0.015)], m["face"], p, 0.0, 0.03, 0.004)
        K.ring("tray-ring", t["w"] + 0.012, t["h"] + 0.012, 0.055, 0.011, m["trim"], p, z + 0.015, -0.004)
        K.box("tray-back", (0, 0.20, z + 0.05), (t["w"] + 0.04, 0.01, 0.30), m["dark"], p)
        K.box("tray-ramp", (0, 0.10, z - 0.055), (t["w"] + 0.02, 0.24, 0.006), m["steel"], p, 0.001, (math.radians(12), 0, 0))
        # the bowl: a bent sheet that sticks out, chrome lip
        w2, out, zb0 = t["w"] / 2 + 0.03, 0.17, z - t["h"] / 2 - 0.005
        prof = [(0.00, zb0 + 0.012), (-out * 0.55, zb0), (-out * 0.86, zb0 + 0.012), (-out, zb0 + 0.045), (-out - 0.006, zb0 + 0.085)]
        v = [(sx * w2, y, zz) for sx in (-1, 1) for y, zz in prof]
        n = len(prof)
        me = bpy.data.meshes.new("bowl")
        me.from_pydata(v, [], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)] + [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))])
        o = K.add("bowl", me, m["trim"], p, 50)
        s = o.modifiers.new("s", "SOLIDIFY")
        s.thickness, s.offset = 0.006, 1
        for sx in (-1, 1):                                       # side cheeks
            cheek = [(0.0, zb0 + 0.105)] + [(y, zz) for y, zz in prof]
            K.tube(f"cheek{sx}", [(sx * w2, y, zz) for y, zz in cheek[:1] + prof[::-1][:1]], 0.008, m["trim"], p, False)
        K.tube("lip", [(-w2, 0.0, zb0 + 0.105), (-w2, prof[-1][0], prof[-1][1]), (w2, prof[-1][0], prof[-1][1]), (w2, 0.0, zb0 + 0.105)], 0.009, m["trim"], p, False)
        self.bowl = dict(w=w2, prof=prof, z0=zb0)
        if not self.asleep:
            K.area("tray-lamp", (0, 0.03, z + 0.13), (0, -0.02, z - 0.1), (0.5, 0.03), 1.6, (1.0, 0.72, 0.42), "tray", p)
        # belly: painted art behind chrome, doubles as the lower door
        b = M["belly"]
        p = K.part("belly")
        K.panel("belly-face", rrect(W - 0.10, b["h"] + 0.02, 0.01, 4, 0, b["z"]), [rrect(b["w"] - 0.03, b["h"] - 0.05, 0.03, 8, 0, b["z"])], m["face"], p, 0.0, 0.03, 0.004)
        K.ring("belly-ring", b["w"] - 0.02, b["h"] - 0.04, 0.034, 0.008, m["trim"], p, b["z"], -0.003)
        art = self.spec.get("belly_png")
        K.quad("belly-art", b["w"] - 0.02, b["h"] - 0.04, picture("belly", art, 0.3, 0.8) if art else m["accent"], p, (0, 0.012, b["z"]))

    def _lever(self, K, m):
        q = M["lever"]
        p = K.part("lever-base")
        K.box("lever-block", (q["x"] - 0.035, q["y"], q["z"]), (0.05, 0.16, 0.24), m["trim"], p, 0.014)
        K.lathe("lever-cup", [(0, 0), (0.066, 0), (0.070, 0.008), (0.060, 0.022), (0.036, 0.030), (0, 0.032)], m["trim"], p, (q["x"] - 0.012, q["y"], q["z"]), "x", 64)
        p = K.part("lever", (q["x"] + 0.030, q["y"], q["z"]))
        L = q["len"]
        K.rod("lever-hub", (0, 0, 0), 0.030, 0.036, m["chrome"], p, "x", 40, 0.005)
        K.lathe("lever-arm", [(0.0, 0.0), (0.015, 0.0), (0.0135, L * 0.5), (0.0115, L * 0.86), (0.017, L * 0.875), (0.017, L * 0.90), (0.010, L * 0.915), (0.010, L * 0.945), (0, L * 0.945)], m["chrome"], p, (0, 0, 0), "z", 32)
        K.ball("lever-ball", (0, 0, L + 0.02), 0.047, m["ball"], p, 56)
        p.rotation_euler = (math.radians(self.spec.get("lever_rest", 12)), 0, 0)
        p["home_rot"] = tuple(p.rotation_euler)

    # ---- the works
    def _inside(self, K, m):
        d, z = M["drum"], M["window"]["z"]
        cols = self.colors["collars"]
        # bad: one shaft carries all five drums, one belt, one overheated motor
        p = K.part("shaft", (0, d["y"], z))
        hot = nodes("hot")
        hm, nt, b = hot
        b.inputs["Base Color"].default_value, b.inputs["Metallic"].default_value, b.inputs["Roughness"].default_value = (0.25, 0.20, 0.18, 1), 1, 0.45
        b.inputs["Emission Color"].default_value = (1.0, 0.10, 0.012, 1)
        nt.links.new(_noise(nt, 7, 0.30, 0.72, 3.0, 16.0, 6, (0.6, 2, 2)), b.inputs["Emission Strength"])
        hm["group"] = "hot"
        K.rod("shaft", (0, 0, 0), 0.017, 0.86, hm, p, "x", 32)
        for x in (-0.40, 0.40):
            K.lathe(f"bearing{x}", [(0.018, 0), (0.045, 0), (0.048, 0.004), (0.048, 0.022), (0.03, 0.028), (0.018, 0.028)], m["iron"], p, (x - 0.014, 0, 0), "x", 40)
        gear(K, "shaft-gear", (0.375, 0, 0), 0.075, 28, 0.012, m["iron"], p)
        # good: every drum its own motor with a coloured collar
        for i in range(5):
            p = K.part(f"motor{i}", ((i - 2) * d["pitch"], d["y"], z))
            K.rod(f"m-axle{i}", (0, 0, 0), 0.010, 0.139, m["chrome"], p, "x", 24)
            K.rod(f"m-body{i}", (0.0, 0.245, 0), 0.046, 0.090, m["copper"], p, "x", 48, 0.006)
            for k in range(7):
                K.lathe(f"m-wind{i}{k}", [(0.0465, -0.004), (0.0495, 0), (0.0465, 0.004)], m["copper"], p, (-0.036 + 0.012 * k, 0.245, 0), "x", 40)
            for s in (-1, 1):
                K.lathe(f"m-cap{i}{s}", [(0, 0), (0.052, 0), (0.054, 0.003), (0.054, 0.012), (0.050, 0.016), (0, 0.016)], lacquer(f"collar{i}{s}", cols[i], 0.08), p, (s * 0.054 - 0.008, 0.245, 0), "x", 48)
            K.box(f"m-foot{i}", (0, 0.245, -0.06), (0.10, 0.07, 0.016), m["iron"], p)
            gear(K, f"m-gear{i}", (0.063, 0.187, 0), 0.030, 14, 0.008, m["brass"], p)
            gear(K, f"m-gear2{i}", (0.063, 0.10, 0), 0.058, 26, 0.008, m["brass"], p)
        # five valves that warm up, on a brass rack behind the pay glass
        p = K.part("valves", (0, 0.17, 1.015))
        K.box("v-rack", (0, 0, 0), (0.80, 0.13, 0.022), m["brass"], p, 0.004)
        for x in (-0.38, 0.38):
            K.rod(f"v-bolt{x}", (x, -0.04, 0.012), 0.009, 0.01, m["steel"], p, "z", 6)
        wp = self.spec.get("warm_png")
        if wp:
            K.box("v-plate-back", (0, -0.070, -0.075), (0.66, 0.010, 0.125), m["brass"], p, 0.003)
            K.quad("v-plate", 0.65, 0.115, picture("warm", wp["color"], 0.28, 0.5, 0.0, wp.get("height"), 0.0016, metal_png=wp.get("metal")), p, (0, -0.0755, -0.075))
        gl = glass("valve-glass", 1.0)
        for i in range(5):
            x = (i - 2) * 0.150
            K.lathe(f"v-base{i}", [(0, 0), (0.040, 0), (0.042, 0.004), (0.040, 0.030), (0.036, 0.034), (0, 0.034)], m["bake"], p, (x, 0, 0.011))
            K.lathe(f"v-band{i}", [(0.0425, 0), (0.0435, 0.003), (0.0425, 0.009)], lacquer(f"band{i}", cols[i], 0.08), p, (x, 0, 0.018))
            K.lathe(f"v-glass{i}", [(0.034, 0.034), (0.046, 0.055), (0.048, 0.09), (0.047, 0.125), (0.036, 0.155), (0.014, 0.170), (0.006, 0.182), (0, 0.184)], gl, p, (x, 0, 0.011), "z", 48, 180)
            hm = emit(f"fil{i}", (1.0, 0.33, 0.06), 34, f"valve{i}")
            coil = [(0.011 * math.cos(a), 0.011 * math.sin(a), 0.060 + 0.0028 * a) for a in np.linspace(0, 9 * 2 * math.pi * 0.5, 120)]
            K.tube(f"v-coil{i}", coil, 0.0022, hm, p, False, at=(x, 0, 0.011))
            K.lathe(f"v-plate{i}", [(0.021, 0.056), (0.021, 0.095)], m["iron"], p, (x, 0.012, 0.011), "z", 20)
            for s in (-1, 1):
                K.rod(f"v-wire{i}{s}", (x + s * 0.026, 0, 0.09), 0.0012, 0.11, m["steel"], p, "z", 8)
            K.lathe(f"v-mica{i}", [(0, 0.146), (0.030, 0.146), (0.030, 0.148), (0, 0.148)], m["steel"], p, (x, 0, 0.011), "z", 24)
        # the limit gauge, behind the belly
        p = K.part("gauge", (0, 0.10, 0.30))
        K.lathe("g-body", [(0, 0.05), (0.150, 0.05), (0.160, 0.044), (0.164, 0.010), (0.160, -0.006), (0.150, -0.012), (0.143, -0.006), (0.143, 0.006)], m["brass"], p, (0, 0, 0), "y", 96)
        dial = self.spec.get("dial_png")
        me = bpy.data.meshes.new("dial")
        n = 72
        me.from_pydata([(0, 0, 0)] + [(0.144 * math.cos(2 * math.pi * i / n), 0, 0.144 * math.sin(2 * math.pi * i / n)) for i in range(n)], [], [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)])
        uv = me.uv_layers.new(name="UVMap")
        for lp in me.loops:
            x, _, zz = me.vertices[lp.vertex_index].co
            uv.data[lp.index].uv = (0.5 + x / 0.288, 0.5 + zz / 0.288)
        K.add("dial", me, picture("dial", dial, 0.4, 0.2) if dial else plain("dial", (0.8, 0.75, 0.6)), p, 0)
        K.quad("g-glass", 0.28, 0.28, m["glass"], p, (0, -0.0125, 0))
        q = K.part("needle", (0, -0.006, 0), p)
        K.panel("needle", [(-0.006, -0.030), (0.006, -0.030), (0.0045, 0.02), (0.0012, 0.112), (-0.0012, 0.112), (-0.0045, 0.02)], [], m["ball"], q, -0.002, 0.004, 0.0008)
        K.lathe("needle-hub", [(0, 0.006), (0.010, 0.005), (0.013, 0), (0, 0)], m["brass"], q, (0, 0, 0), "-y", 32)
        q = K.part("stopper", (0, -0.006, 0), p)                 # the pin that will not let the needle into the red
        K.rod("stopper", (0, -0.002, 0.103), 0.0065, 0.016, m["chrome"], q, "y", 24)
        K.area("inner", (0.0, 0.12, 1.93), (0, 0.25, 1.2), (0.7, 0.2), 10, (1.0, 0.70, 0.42), "inside", self.root)
        K.area("inner2", (-0.36, 0.05, 0.75), (0.1, 0.25, 1.1), (0.1, 0.3), 4, (1.0, 0.70, 0.42), "inside", self.root)
        for i in range(9):                                       # cloth-covered wires, bundles that hang
            x0, x1 = -0.38 + 0.09 * i, -0.34 + 0.085 * ((i * 4) % 9)
            pts = [(x0 + (x1 - x0) * t + 0.02 * math.sin(7 * t + i), 0.50 - 0.02 * math.sin(3 * t), 1.86 - 0.95 * t - 0.05 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 16)]
            K.tube(f"wire{i}", pts, 0.0032, lacquer(f"wire{i}", [(0.3, 0.02, 0.01), (0.5, 0.35, 0.05), (0.02, 0.02, 0.02), (0.05, 0.12, 0.2)][i % 4], 0.5), self.parts["back"], False)


def token_mesh(maps=None, r=0.0225, h=0.0040, n=48):
    """a brass token with a printed picture on both faces"""
    v, f, uv = [], [], []
    prof = [(0, h / 2), (r - 0.0006, h / 2), (r, h / 2 - 0.0006), (r, -h / 2 + 0.0006), (r - 0.0006, -h / 2), (0, -h / 2)]
    for i in range(n):
        a = 2 * math.pi * i / n
        v += [(q * math.cos(a), q * math.sin(a), z) for q, z in prof]
    for i in range(n):
        j = (i + 1) % n
        f += [(i * 6 + k, j * 6 + k, j * 6 + k + 1, i * 6 + k + 1) for k in range(5)]
    me = bpy.data.meshes.new("token")
    me.from_pydata(v, [], f)
    u = me.uv_layers.new(name="UVMap")
    for lp in me.loops:
        x, y, _ = me.vertices[lp.vertex_index].co
        u.data[lp.index].uv = (0.5 + x / (2 * r), 0.5 + y / (2 * r))
    me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(30))
    if maps:
        m = picture("token", maps["color"], 0.22, 0.0, 1.0, maps["height"], 0.0012)
    else:
        m = metal("token", "brass", 0.2)
    me.materials.append(m)
    return me
