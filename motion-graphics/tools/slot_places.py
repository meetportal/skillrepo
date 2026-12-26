"""Rooms a path-traced slot machine can stand in. Real metres, z up, floor z = 0. The machine is not built here: it stands at the origin,
x -0.42..0.42, y 0..0.60, 1.95 high, and looks towards -y, where the camera is.

    import slot_places
    S = slot_places.build("parlour", {"spec": "of the film"})      # after the scene is empty and Cycles is the engine
    S.lights       light groups the room made: key fill room street alarm sun. Every lamp is always lit; the film sets the levels.
    S.neighbours   [(x, y, rot_deg), ...] where copies of the machine may stand, asleep. rot 180 = across the aisle, facing us
    S.named        {"stool": [objects], ...} things a view may want to hide (S.hide("stool")) or move (S.move("stool", dx, dy))
    S.cams         {"front": {...}} cameras that show the room well (at, to, lens on a 36 mm wide portrait frame)

spec["place"] may be a name or a dict; the parlour reads: sun [azimuth, height] in degrees, lamps (power factor), wet (0..1),
hide (list of names), foreground (false = nothing in front of the machine).

A film brings its own room as reels/<id>/place.py. It gets the same tools:

    import slot_setup
    def build(S, spec):
        slot_setup.ensure(["concrete_wall_004"], ["wooden_crate_01"])             # Poly Haven names, fetched once
        wall  = S.surface("concrete_wall_004", 3.0, wear=0.4, tint=(0.5, 0.6, 0.7))  # a scan, used and dirty, 3 m a tile
        steel = S.mat("steel", (0.5, 0.5, 0.5), 0.3, metal=1.0, noise=0.1)
        S.shell(-4, 4, -5, 3, 3.6, wall=wall, floor=S.tiles("chess"), ceiling=wall)
        S.box((1.5, 1.2, 0.5), (0.6, 0.4, 1.0), steel, rot=20)                     # centre, size
        S.cyl((2, 1, 0), (2, 1, 3.6), 0.06, steel)                                 # from, to, radius
        S.model("wooden_crate_01", (-1.6, 1.4, 0), 25)
        S.lamp((-1.2, 1.8, 2.5), 3.6, power=1.0)                                   # hanging shade, z of its mouth, ceiling
        S.light("key", (-1.7, -2.3, 3.1), (0, 0, 1.0), 60, (1, 0.72, 0.45), (1.2, 1.2))   # group, at, to, watts, colour, size
        S.text_sign("OPEN", (1.8, 2.9, 2.6), 0.3, S.emit("neon", (1, 0.1, 0.3), 8, "sign"))   # a new group "sign"
        S.neighbours = [(1.1, 0, 0), (2.2, 0, 0)]
        # call nothing at the end: the engine calls S.done()

Try a room without the machine:  python tools/slot_places.py parlour /tmp/look --views front,low,wide,back --spp 48 --size 270x480
    (or a path to a place.py instead of the name; --mix key=1,room=1,street=0.6 ; --card prints the light on an 18 percent grey card)"""
import argparse
import importlib.util
import math
import pathlib
import sys

import cv2
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import slot_setup  # noqa: E402

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

CACHE = slot_setup.CACHE
MADE = CACHE / "made"
WARM = (1.0, 0.60, 0.27)


def group(name):
    """a light group: everything in it can be dimmed and coloured later without a new picture"""
    vl = bpy.context.scene.view_layers[0]
    if name not in vl.lightgroups:
        vl.lightgroups.add(name=name)
    return name


# ---------------------------------------------------------------- pictures painted here
def made(name, paint):
    """paint once, keep as a file. Linear floats become .hdr, bytes become .png (sRGB)"""
    MADE.mkdir(parents=True, exist_ok=True)
    have = [p for p in (MADE / f"{name}.hdr", MADE / f"{name}.png") if p.exists()]
    if have:
        return have[0]
    a = paint()
    p = MADE / (name + (".png" if a.dtype == np.uint8 else ".hdr"))
    cv2.imwrite(str(p), np.ascontiguousarray(a[..., ::-1]))
    return p


def street_picture():
    """a wet street at night seen out of focus, 24 m wide, 8 m high, one metre of it below our floor; no letters, only shapes"""
    W, H = 1536, 512
    k = W / 24
    a = np.zeros((H, W, 3), np.float32)
    y = np.linspace(7, -1, H)[:, None]
    a += np.where(y > 0.2, 0.012, 0.006)[..., None] * np.array([0.6, 0.9, 1.3], np.float32)
    r = np.random.default_rng(5)

    def px(x, z):
        return int(x * k), int((7 - z) * k)
    x = 0.0
    while x < 24:                                         # house fronts with a few lit rooms
        w, h = r.uniform(1.8, 3.6), r.uniform(3.8, 6.8)
        c = r.uniform(0.008, 0.03) * np.array([0.5, 0.8, 1.0])
        cv2.rectangle(a, px(x, h), px(x + w, 0), c.tolist(), -1)
        for i in range(int(w / 0.8)):
            for j in range(int(h / 1.3)):
                if r.random() < 0.28:
                    c = np.array([1.0, 0.55, 0.2]) * r.uniform(0.15, 0.7) if r.random() < 0.7 else np.array([0.4, 0.9, 0.8]) * 0.3
                    cv2.rectangle(a, px(x + 0.2 + i * 0.8, 1.9 + j * 1.3), px(x + 0.62 + i * 0.8, 1.15 + j * 1.3), c.tolist(), -1)
        x += w
    a = cv2.GaussianBlur(a, (0, 0), 6)
    b = np.zeros_like(a)
    pink, cyan, teal, amber, red = (3.0, 0.22, 1.1), (0.2, 1.9, 2.8), (0.1, 2.2, 1.4), (2.8, 1.1, 0.2), (2.6, 0.10, 0.08)
    signs = [("ring", 2.0, 3.2, pink), ("bars", 4.6, 2.5, cyan), ("zig", 6.8, 3.6, amber), ("ring", 9.2, 2.6, cyan), ("bars", 10.9, 3.3, pink), ("arrow", 13.0, 2.7, amber),
             ("bars", 14.9, 2.3, teal), ("ring", 16.8, 3.4, red), ("zig", 18.8, 2.8, cyan), ("bars", 20.9, 3.3, pink), ("ring", 23.0, 2.7, amber)]
    for kind, x, z, c in signs:
        if kind == "ring":
            cv2.circle(b, px(x, z), int(0.62 * k), c, int(0.12 * k))
            cv2.circle(b, px(x, z), int(0.28 * k), c, -1)
        elif kind == "bars":
            for i in range(4):
                cv2.rectangle(b, px(x - 0.7 + i * 0.4, z + 1.0 - 0.15 * i), px(x - 0.52 + i * 0.4, z - 0.7), c, -1)
        elif kind == "zig":
            q = np.array([px(x + dx, z + dz) for dx, dz in ((-0.9, -0.5), (-0.45, 0.6), (0, -0.5), (0.45, 0.6), (0.9, -0.5))])
            cv2.polylines(b, [q], False, c, int(0.14 * k))
        else:
            q = np.array([px(x + dx, z + dz) for dx, dz in ((-0.8, 0.2), (0.1, 0.2), (0.1, 0.65), (0.9, 0), (0.1, -0.65), (0.1, -0.2), (-0.8, -0.2))])
            cv2.fillPoly(b, [q], c)
    for x, s in ((5.6, 1.0), (6.7, 1.0), (15.6, 1.0), (16.6, 1.0)):                 # head lamps
        cv2.circle(b, px(x, 0.75), int(0.17 * k), (5 * s, 4.4 * s, 3.4 * s), -1)
    for x in (11.8, 12.6, 21.7, 22.5, 1.0):
        cv2.circle(b, px(x, 0.85), int(0.11 * k), (3.2, 0.10, 0.05), -1)
    for i in range(16):                                                          # small lamps far off
        cv2.circle(b, px(r.uniform(0, 24), r.uniform(1.6, 5.5)), int(r.uniform(0.05, 0.12) * k), [float(v) for v in np.array([amber, cyan, (2, 1.8, 1.5)][r.integers(3)]) * 0.6], -1)
    b = cv2.GaussianBlur(b, (0, 0), 5) + 0.5 * cv2.GaussianBlur(b, (0, 0), 26)
    a += b
    g = int(6.8 * k)                                                             # the wet road mirrors it in long streaks
    m = a[max(0, g - (H - g) * 6):g][::-1]
    m = cv2.resize(m, (W, H - g), interpolation=cv2.INTER_AREA)
    a[g:] = 0.8 * cv2.GaussianBlur(m, (0, 0), 5) + 0.01
    return a


def dawn_picture():
    W, H = 768, 256
    z = np.linspace(7, -1, H)[:, None, None]
    lo, hi = np.array([1.0, 0.56, 0.24]), np.array([0.55, 0.62, 0.75])
    t = np.clip((z - 1) / 5.5, 0, 1)
    a = np.broadcast_to(lo * (1 - t) + hi * t, (H, W, 3)).astype(np.float32).copy()
    r, x = np.random.default_rng(5), 0
    while x < W:
        w, h = int(r.uniform(50, 110)), int(r.uniform(2.0, 4.6) * 32)
        a[H - 32 - h:, x:x + w] *= np.array([0.34, 0.30, 0.32], np.float32) * r.uniform(0.8, 1.2)
        x += w
    return cv2.GaussianBlur(a, (0, 0), 3)


def cement_tiles():
    """four by four pressed cement tiles of 0.20 m: a star in a ring of petals. Alpha-free; the joints are dark"""
    N, S = 512, 2
    n = N * S
    y, x = (np.mgrid[0:n, 0:n] + 0.5) / n * 2 - 1
    cream, teal, ox, ink = (np.array(c, float) for c in ((0.40, 0.33, 0.235), (0.060, 0.165, 0.160), (0.20, 0.050, 0.035), (0.035, 0.035, 0.036)))
    a = np.ones((n, n, 3)) * cream
    ax, ay = abs(x), abs(y)
    corner = np.hypot(1 - ax, 1 - ay)
    a[corner < 0.78] = teal
    a[corner < 0.60] = cream
    a[corner < 0.54] = teal
    a[corner < 0.22] = cream
    a[corner < 0.13] = ox
    star = (ax + ay < 0.50) | (np.maximum(ax, ay) < 0.31)
    a[star] = ink
    a[(ax + ay < 0.40) | (np.maximum(ax, ay) < 0.245)] = cream
    a[ax + ay < 0.26] = ox
    a = cv2.GaussianBlur(a, (0, 0), 3)
    a = cv2.resize(a, (N, N), interpolation=cv2.INTER_AREA)
    r = np.random.default_rng(3)
    out = np.zeros((4 * N, 4 * N, 3))
    for i in range(4):
        for j in range(4):
            t = np.rot90(a, r.integers(4)) * r.uniform(0.74, 1.06) * (1 + r.uniform(-0.05, 0.05, 3))
            t = np.roll(t, tuple(r.integers(-2, 3, 2)), (0, 1))
            e = np.minimum(np.minimum(*np.mgrid[0:N, 0:N]), N - 1 - np.maximum(*np.mgrid[0:N, 0:N]))
            t = t * np.clip((e - 2) / 5, 0.12, 1)[..., None]
            out[i * N:(i + 1) * N, j * N:(j + 1) * N] = t
    speck = cv2.GaussianBlur(r.normal(0, 1, out.shape[:2]), (0, 0), 1.6)
    out = out * (1 + 0.16 * speck)[..., None]
    return (np.clip(out, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)


def chess_tiles():
    N = 256
    r = np.random.default_rng(4)
    out = np.zeros((4 * N, 4 * N, 3))
    e = np.minimum(np.minimum(*np.mgrid[0:N, 0:N]), N - 1 - np.maximum(*np.mgrid[0:N, 0:N]))
    for i in range(4):
        for j in range(4):
            c = np.array([0.5, 0.46, 0.38] if (i + j) % 2 else [0.035, 0.036, 0.04]) * r.uniform(0.8, 1.1)
            out[i * N:(i + 1) * N, j * N:(j + 1) * N] = c * np.clip((e - 1) / 3, 0.15, 1)[..., None]
    return (np.clip(out, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)


def poster(kind):
    """hand-printed sheets with shapes only"""
    W, H = 480, 680
    r = np.random.default_rng(kind)
    a = np.zeros((H, W, 3), np.float32)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    if kind == 0:                                        # rising sun over water
        th = np.arctan2(y - 400, x - 240)
        a[:] = (0.72, 0.42, 0.10)
        a[np.sin(th * 14) > 0] = (0.62, 0.12, 0.05)
        a[np.hypot(x - 240, y - 400) < 118] = (0.85, 0.70, 0.36)
        a[y > 410] = (0.03, 0.16, 0.20)
        a[(y > 410) & (np.sin(y / 9 + np.sin(x / 40)) > 0.55)] = (0.80, 0.55, 0.25)
    elif kind == 1:                                      # a peacock fan
        a[:] = (0.02, 0.13, 0.15)
        for i in range(5, 0, -1):
            for t in np.linspace(math.pi * 1.05, math.pi * 1.95, 4 + 3 * i):
                c = (int(240 + 62 * i * math.cos(t)), int(520 + 74 * i * math.sin(t)))
                for q, col in ((30, (0.05, 0.38, 0.25)), (21, (0.72, 0.48, 0.10)), (13, (0.02, 0.10, 0.36)), (5, (0.8, 0.7, 0.4))):
                    cv2.circle(a, c, q, col, -1, cv2.LINE_AA)
        cv2.ellipse(a, (240, 560), (34, 96), 0, 0, 360, (0.03, 0.14, 0.46), -1, cv2.LINE_AA)
    else:                                                # card suits
        a[:] = (0.70, 0.60, 0.42)
        a[(abs(x - 240) + abs(y - 340) * 0.72) < 200] = (0.50, 0.05, 0.04)
        a[(abs(x - 240) + abs(y - 340) * 0.72) < 120] = (0.70, 0.60, 0.42)
        a[(abs(x - 240) + abs(y - 340) * 0.72) < 58] = (0.03, 0.03, 0.035)
        for cx in (70, 410):
            for cy in (80, 600):
                cv2.circle(a, (cx, cy), 42, (0.03, 0.16, 0.17), -1, cv2.LINE_AA)
                cv2.circle(a, (cx, cy), 20, (0.70, 0.60, 0.42), -1, cv2.LINE_AA)
    e = np.minimum(np.minimum(x, W - 1 - x), np.minimum(y, H - 1 - y))
    a[e < 24] = (0.66, 0.57, 0.40)
    n = cv2.resize(r.normal(0, 1, (22, 16)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
    a = a * (0.86 + 0.13 * n + 0.05 * r.normal(0, 1, (H, W)))[..., None]
    return (np.clip(a, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)


# ---------------------------------------------------------------- shader nodes with less typing
class Nodes:
    def __init__(self, name):
        self.m = bpy.data.materials.new(name)
        self.m.use_nodes = True
        self.nt = self.m.node_tree
        self.b = self.nt.nodes["Principled BSDF"]
        self.pos = self.new("ShaderNodeTexCoord").outputs["Object"]

    def new(self, kind, ins=None, **attrs):
        n = self.nt.nodes.new(kind)
        for k, v in attrs.items():
            setattr(n, k, v)
        for k, v in (ins or {}).items():
            self.put(n.inputs[k], v)
        return n

    def put(self, sock, v):
        if isinstance(v, bpy.types.NodeSocket):
            self.nt.links.new(v, sock)
        elif isinstance(v, (tuple, list)) and sock.type == "RGBA" and len(v) == 3:
            sock.default_value = (*v, 1)
        else:
            sock.default_value = v

    def math(self, op, a, b=0.0, c=0.0, clamp=False):
        return self.new("ShaderNodeMath", {0: a, 1: b, 2: c}, operation=op, use_clamp=clamp).outputs[0]

    def mix(self, f, a, b, how="MIX"):
        n = self.new("ShaderNodeMix", data_type="RGBA", blend_type=how)
        self.put(n.inputs[0], f)
        self.put(n.inputs[6], a)
        self.put(n.inputs[7], b)
        return n.outputs[2]

    def grey(self, v):
        return self.new("ShaderNodeCombineColor", {0: v, 1: v, 2: v}).outputs[0]

    def span(self, v, lo, hi, a=0.0, z=1.0):
        return self.new("ShaderNodeMapRange", {"Value": v, "From Min": lo, "From Max": hi, "To Min": a, "To Max": z}).outputs[0]

    def noise(self, scale, detail=5, warp=0.0, stretch=None, rough=0.6):
        vec = self.pos
        if stretch:
            vec = self.new("ShaderNodeMapping", {0: vec, "Scale": stretch}).outputs[0]
        return self.new("ShaderNodeTexNoise", {"Vector": vec, "Scale": scale, "Detail": detail, "Roughness": rough, "Distortion": warp}).outputs[0]

    def xyz(self, v=None):
        return self.new("ShaderNodeSeparateXYZ", {0: v or self.pos}).outputs

    def scan(self, tex, size, turn=(0, 0, 0)):
        v = self.new("ShaderNodeMapping", {0: self.pos, "Scale": (1 / size,) * 3, "Rotation": turn}).outputs[0]
        out = []
        for k in ("diff", "rough", "nor"):
            im = bpy.data.images.load(str(CACHE / "tex" / f"{tex}_{k}_2k.jpg"), check_existing=True)
            if k != "diff":
                im.colorspace_settings.name = "Non-Color"
            out.append(self.new("ShaderNodeTexImage", {0: v}, image=im, projection="BOX", projection_blend=0.15).outputs[0])
        return out[0], out[1], self.new("ShaderNodeSeparateColor", {0: out[2]}).outputs[1]

    def bump(self, h, strength, dist=0.01, normal=None):
        i = {"Height": h, "Strength": strength, "Distance": dist}
        if normal:
            i["Normal"] = normal
        return self.new("ShaderNodeBump", i).outputs[0]

    def done(self, colour=None, rough=None, normal=None, metal=None, spec=None):
        for k, v in (("Base Color", colour), ("Roughness", rough), ("Normal", normal), ("Metallic", metal), ("Specular IOR Level", spec)):
            if v is not None:
                self.put(self.b.inputs[k], v)
        return self.m


# ---------------------------------------------------------------- the tools a room is built with
class Set:
    def __init__(self, seed=11):
        self.root = bpy.data.objects.new("place", None)
        bpy.context.scene.collection.objects.link(self.root)
        self.parts, self.objs, self.named, self.lights, self.neighbours, self.cams = {}, [], {}, [], [], {}
        self.rng = np.random.default_rng(seed)
        self.tag = None

    # ---- materials
    def mat(self, name, color, rough=0.5, metal=0.0, noise=0.0, spec=0.5):
        N = Nodes(name)
        r = N.span(N.noise(3.0, 7), 0.3, 0.7, max(0.03, rough - noise), rough + noise) if noise else rough
        return N.done(color, r, metal=metal, spec=spec)

    def emit(self, name, color, power, group="room", lit=True):
        """a glowing surface in a light group; lit=False: only to be seen, it lights nothing (the lamp beside it does the work: far less grain)"""
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.clear()
        e, o = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeOutputMaterial")
        e.inputs[0].default_value, e.inputs[1].default_value = (*color, 1), power
        nt.links.new(e.outputs[0], o.inputs[0])
        m["group"], m["lit"] = group, lit
        return m

    def glass(self, name="glass", tint=(0.95, 0.98, 0.97), rough=0.0):
        """thin clear glass that lets light through without grain"""
        N = Nodes(name)
        N.done(tint, rough)
        N.b.inputs["Transmission Weight"].default_value = 1
        p = N.new("ShaderNodeLightPath")
        t = N.new("ShaderNodeBsdfTransparent", {0: tint})
        x = N.new("ShaderNodeMixShader", {0: N.math("MAXIMUM", p.outputs["Is Shadow Ray"], p.outputs["Is Diffuse Ray"]), 1: N.b.outputs[0], 2: t.outputs[0]})
        N.nt.links.new(x.outputs[0], N.nt.nodes["Material Output"].inputs[0])
        return N.m

    def scan(self, tex, size=2.0, tint=(1, 1, 1), rough=1.0, bump=0.6, metal=0.0, rough_add=0.0):
        """a Poly Haven surface; size: metres one tile covers"""
        N = Nodes(tex)
        c, r, h = N.scan(tex, size)
        return N.done(N.mix(1.0, c, tint, "MULTIPLY"), N.math("MULTIPLY_ADD", r, rough, rough_add, True), N.bump(h, bump * 0.4), metal)

    def surface(self, tex, size=2.0, wear=0.5, wet=0.0, tint=(1, 1, 1), rough=1.0, bump=0.8, rough_add=0.0, tiles=False):
        """a scan that was used: stains, walked paths, the repeat broken up (not for `tiles`, whose joints must run on), puddles where `wet` > 0"""
        N = Nodes(tex)
        c, r, h = N.scan(tex, size)
        if not tiles:
            c2, _, _ = N.scan(tex, size * 1.37, (0, 0, 1.1))
            c = N.mix(N.span(N.noise(0.9 / size, 3), 0.45, 0.55), c, c2)
        c = N.mix(1.0, c, tint, "MULTIPLY")
        dirt = N.math("MULTIPLY", N.span(N.noise(0.35, 8, 0.6), 0.36, 0.64, 1 - 0.62 * wear, 1), N.span(N.noise(2.6, 7, 1.5), 0.32, 0.6, 1 - 0.35 * wear, 1))
        c = N.mix(1.0, c, N.grey(dirt), "MULTIPLY")
        r = N.math("MULTIPLY", N.math("MULTIPLY_ADD", r, rough, rough_add, True), N.span(N.noise(0.55, 6, 0.8), 0.35, 0.65, 1 - 0.45 * wear, 1.12))
        s = bump * 0.4
        if wet > 0:
            pud = N.span(N.noise(0.42, 5, 0.4), 0.60 - 0.22 * wet, 0.64 - 0.22 * wet)
            c = N.mix(pud, c, N.mix(1.0, c, (0.42, 0.42, 0.44), "MULTIPLY"))
            r = N.math("ADD", N.math("MULTIPLY", r, N.math("SUBTRACT", 1.0, pud)), N.math("MULTIPLY", pud, 0.045))
            s = N.span(pud, 0, 1, s, 0.0)
        return N.done(c, r, N.bump(h, s))

    def wood(self, tint=(1, 1, 1), rough=0.38, size=1.1, tex="dark_wood", along="x"):
        """old polished wood, lighter where hands and shoes were; `along`: the direction of the grain"""
        N = Nodes(f"wood-{along}")
        turn = {"x": (0, 0, 0), "z": (0, math.pi / 2, 0), "y": (0, 0, math.pi / 2)}[along]
        c, r, h = N.scan(tex, size, turn)
        c = N.mix(1.0, c, tint, "MULTIPLY")
        c = N.mix(N.span(N.noise(5, 8, 0.5), 0.60, 0.72, 0, 0.5), c, N.mix(1.0, c, (2.2, 1.9, 1.6), "MULTIPLY"))
        c = N.mix(1.0, c, N.grey(N.span(N.noise(1.4, 6), 0.35, 0.6, 0.5, 1)), "MULTIPLY")
        return N.done(c, N.span(N.noise(2.2, 7), 0.35, 0.65, rough - 0.12, rough + 0.2), N.bump(h, 0.25, 0.004))

    def plaster(self, low, high=None, line=3.0, chips=0.5, size=2.4):
        """oil paint on lime plaster: chipped to the grey underneath, run by water; above `line` another colour"""
        N = Nodes("plaster")
        c, _, h = N.scan("blue_plaster_weathered", size)
        u, _, hu = N.scan("worn_plaster_wall", 1.9, (0, 0, 0.4))
        lum = N.new("ShaderNodeRGBToBW", {0: c}).outputs[0]
        z = N.xyz()[2]
        paint = N.mix(1.0, N.mix(0.35, N.grey(N.math("MULTIPLY", lum, 1.9)), c), low, "MULTIPLY")
        if high:
            paint = N.mix(N.math("GREATER_THAN", z, line), paint, N.mix(1.0, N.grey(N.math("MULTIPLY", lum, 1.7)), high, "MULTIPLY"))
        n = N.noise(1.25, 7, 0.3, rough=0.62)
        lo = 0.70 - 0.16 * chips
        near = N.span(z, 1.2, 2.1, 0.035, 0.0)
        chip = N.span(N.math("ADD", n, near), lo, lo + 0.012)
        edge = N.span(N.math("ADD", n, near), lo - 0.03, lo)
        paint = N.mix(N.math("MULTIPLY", edge, 0.35), paint, N.mix(1.0, paint, (0.55, 0.5, 0.45), "MULTIPLY"))
        c = N.mix(chip, paint, N.mix(1.0, u, (0.80, 0.70, 0.58), "MULTIPLY"))
        run = N.math("MULTIPLY", N.span(N.noise(1.0, 5, 0.9, (1.7, 1.7, 0.30)), 0.42, 0.66, 1.0, 0.62), N.span(N.noise(0.5, 6), 0.35, 0.6, 0.55, 1.0))
        c = N.mix(1.0, c, N.grey(run), "MULTIPLY")
        r = N.mix(chip, N.grey(N.span(N.noise(2.5, 6), 0.3, 0.7, 0.30, 0.55)), (0.9, 0.9, 0.9))
        hh = N.math("SUBTRACT", N.math("MULTIPLY_ADD", h, 0.25, N.math("MULTIPLY", hu, N.math("MULTIPLY", chip, 0.3))), chip)
        return N.done(c, r, N.bump(hh, 0.5, 0.004))

    def tiles(self, kind="cement", size=0.80, wet=None, wear=0.75, rough=0.22):
        """a tiled floor for z = 0. kind: cement (pattern, tiles of 0.20 m) or chess (size 1.2 gives 0.30 m). wet: (x, y, radius) of a puddled spot"""
        p = made(kind, {"cement": cement_tiles, "chess": chess_tiles}[kind])
        N = Nodes(f"tiles-{kind}")
        im = bpy.data.images.load(str(p), check_existing=True)
        t = N.new("ShaderNodeTexImage", {0: N.new("ShaderNodeMapping", {0: N.pos, "Scale": (1 / size,) * 3}).outputs[0]}, image=im).outputs[0]
        lum = N.new("ShaderNodeRGBToBW", {0: t}).outputs[0]
        joint = N.span(lum, 0.004, 0.014, 1, 0)
        s = 4 / size                                         # each tile a little different, far beyond the repeat of the picture
        xyz = N.xyz()
        cell = N.new("ShaderNodeCombineXYZ", {0: N.math("FLOOR", N.math("MULTIPLY", xyz[0], s)), 1: N.math("FLOOR", N.math("MULTIPLY", xyz[1], s))}).outputs[0]
        own = N.new("ShaderNodeTexWhiteNoise", {0: cell}).outputs["Value"]
        c = N.mix(1.0, t, N.grey(N.span(own, 0, 1, 0.62, 1.0)), "MULTIPLY")
        path = N.noise(0.45, 7, 0.6)
        c = N.mix(N.span(path, 0.38, 0.62, 0.10, 0.80 * wear), c, (0.115, 0.095, 0.072))          # worn dull where people walk
        c = N.mix(1.0, c, N.grey(N.math("MULTIPLY", N.span(N.noise(2.3, 8, 1.2), 0.3, 0.6, 1 - 0.55 * wear, 1), N.span(N.noise(14, 5), 0.3, 0.5, 0.8, 1))), "MULTIPLY")
        r = N.math("ADD", N.span(N.noise(1.1, 8, 0.8), 0.32, 0.68, max(0.05, rough - 0.14), rough + 0.22), N.math("MULTIPLY", joint, 0.4), 0, True)
        r = N.math("ADD", r, N.span(own, 0, 1, -0.05, 0.05), 0, True)
        k = N.math("MULTIPLY_ADD", joint, -1.0, N.math("MULTIPLY", N.noise(9, 4), 0.35))
        st = 0.35
        if wet:
            d = N.math("SQRT", N.math("ADD", N.math("POWER", N.math("SUBTRACT", xyz[0], wet[0]), 2), N.math("POWER", N.math("SUBTRACT", xyz[1], wet[1]), 2)))
            q = N.span(N.math("MULTIPLY_ADD", N.noise(1.7, 6, 0.3), 1.0, N.math("DIVIDE", d, -2.2 * wet[2])), 0.16, 0.22)
            c = N.mix(q, c, N.mix(1.0, c, (0.45, 0.45, 0.47), "MULTIPLY"))
            r = N.math("ADD", N.math("MULTIPLY", r, N.math("SUBTRACT", 1.0, q)), N.math("MULTIPLY", q, 0.05))
            st = N.span(q, 0, 1, 0.35, 0.03)
        return N.done(c, r, N.bump(k, st, 0.002))

    def pane(self, tint, axis, power=1.0, flutes=0.022, bend=0.45, far=7.0, shift=0.0, view="street", group="street", gloss=True):
        """a fluted window pane with a street behind it that is only painted: the shader follows the eye through the glass to a picture `far` metres
        away and bends it at the flutes and at the rain. axis "y": the street lies at +y, "x": at -x. The sun of the room shines through it, tinted
        (lay a gel() of the same tint with it). gloss=False: the picture only, to lay a second view (the dawn) behind the first; it lights nothing, put S.light() areas before it"""
        im = bpy.data.images.load(str(made(view, {"street": street_picture, "dawn": dawn_picture}[view])), check_existing=True)
        N = Nodes(f"pane-{view}-{axis}")
        geo = N.new("ShaderNodeNewGeometry")
        P, V = N.xyz(geo.outputs["Position"]), N.xyz(geo.outputs["Incoming"])
        a, o = (0, 1) if axis == "y" else (1, 0)
        k = N.math("DIVIDE", far, N.math("MAXIMUM", N.math("ABSOLUTE", V[o]), 0.12))
        u = N.math("SUBTRACT", P[a], N.math("MULTIPLY", V[a], k))
        z = N.math("SUBTRACT", P[2], N.math("MULTIPLY", V[2], k))
        wave = N.math("SINE", N.math("MULTIPLY", P[a], 2 * math.pi / flutes))
        drops = N.new("ShaderNodeTexVoronoi", {"Vector": N.new("ShaderNodeMapping", {0: N.pos, "Scale": (1, 1, 0.55)}).outputs[0], "Scale": 42.0})
        drop = N.span(drops.outputs["Distance"], 0.12, 0.30, 1.0, 0.0)
        side = N.xyz(drops.outputs["Color"])
        u = N.math("ADD", u, N.math("MULTIPLY_ADD", wave, bend, N.math("MULTIPLY", drop, N.math("SUBTRACT", N.math("MULTIPLY", side[0], 5.0), 2.5))))
        z = N.math("ADD", z, N.math("MULTIPLY", drop, N.math("MULTIPLY", side[1], 2.0)))
        uv = N.new("ShaderNodeCombineXYZ", {0: N.math("DIVIDE", N.math("ADD", u, 12.0 + shift), 24.0), 1: N.math("DIVIDE", N.math("ADD", z, 1.0), 8.0)}).outputs[0]
        t = N.new("ShaderNodeTexImage", {0: uv}, image=im, extension="MIRROR").outputs[0]
        old = N.math("MULTIPLY", N.span(N.noise(2.6, 4, 0.4), 0.3, 0.6, 0.55, 1.1), N.math("MULTIPLY_ADD", wave, 0.16, 0.9))      # dust, and the flutes themselves
        e = N.new("ShaderNodeEmission", {0: N.mix(1.0, t, tint, "MULTIPLY"), 1: N.math("MULTIPLY", old, power)})
        clear = N.new("ShaderNodeBsdfTransparent", {0: tint})
        both = N.new("ShaderNodeAddShader", {0: e.outputs[0], 1: clear.outputs[0]})
        N.m["group"], N.m["lit"] = group, False
        if not gloss:
            N.nt.links.new(both.outputs[0], N.nt.nodes["Material Output"].inputs[0])
            return N.m
        n = N.bump(N.math("MULTIPLY_ADD", wave, 0.5, N.math("MULTIPLY", drop, 0.4)), 0.5, 0.002)
        gl = N.new("ShaderNodeBsdfGlossy", {0: (1, 1, 1), "Roughness": 0.08, "Normal": n})
        x = N.new("ShaderNodeMixShader", {0: N.new("ShaderNodeFresnel", {0: 1.5}).outputs[0], 1: both.outputs[0], 2: gl.outputs[0]})
        N.nt.links.new(x.outputs[0], N.nt.nodes["Material Output"].inputs[0])
        return N.m

    def gel(self, tint):
        """coloured film only sunlight and lamps meet: lay it with a pane(), which itself casts no shadow, and the room gets coloured patches of light"""
        N = Nodes("gel")
        N.nt.links.new(N.new("ShaderNodeBsdfTransparent", {0: tint}).outputs[0], N.nt.nodes["Material Output"].inputs[0])
        N.m["gel"] = True
        return N.m

    # ---- shapes, collected per material and written as one mesh at the end
    def add(self, mat, v, f, smooth=False, bevel=0.0):
        p = self.parts.setdefault((mat.name, smooth, round(bevel, 4), self.tag), [mat, [], []])
        k = len(p[1])
        p[1] += [tuple(map(float, x)) for x in v]
        p[2] += [tuple(k + i for i in q) for q in f]

    def box(self, c, s, mat, rot=0.0, bevel=None):
        """centre, size; edges are broken by a few millimetres unless bevel=0"""
        x, y, z = np.array(s) / 2
        v = np.array([(-x, -y, -z), (x, -y, -z), (x, -y, z), (-x, -y, z), (-x, y, -z), (x, y, -z), (x, y, z), (-x, y, z)])
        a = math.radians(rot)
        R = np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]])
        if bevel is None:
            m = min(s)
            bevel = 0.004 if m > 0.025 else 0.0015 if m > 0.008 else 0.0
        self.add(mat, v @ R.T + np.array(c), [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], bevel=bevel)

    def cyl(self, a, b, r, mat, n=20, r2=None):
        """a rod from a to b; r2: the radius at b"""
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
        self.add(mat, v, [(2 * i + 1, 2 * i, 2 * ((i + 1) % n), 2 * ((i + 1) % n) + 1) for i in range(n)] + [tuple(2 * i for i in range(n)), tuple(2 * i + 1 for i in reversed(range(n)))], True)

    tube = cyl

    def path(self, pts, r, mat, n=8, closed=False):
        """a wire, a bent rod, a chair leg: a tube along points"""
        P = np.array(pts, float)
        m = len(P)
        T = (np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else np.gradient(P, axis=0)
        T /= np.linalg.norm(T, axis=1, keepdims=True)
        u = np.cross(T[0], [0, 0, 1] if abs(T[0][2]) < 0.9 else [1, 0, 0])
        v = []
        for p, t in zip(P, T):
            u = u - t * (u @ t)
            u /= np.linalg.norm(u)
            w = np.cross(t, u)
            v += [p + r * (u * math.cos(q) + w * math.sin(q)) for q in np.arange(n) * 2 * math.pi / n]
        f = [(i * n + j, i * n + (j + 1) % n, (i + 1) % m * n + (j + 1) % n, (i + 1) % m * n + j) for i in range(m if closed else m - 1) for j in range(n)]
        if not closed:
            f += [tuple(reversed(range(n))), tuple((m - 1) * n + j for j in range(n))]
        self.add(mat, v, f, True)

    def wire(self, a, b, sag, r, mat, n=16):
        a, b = np.array(a, float), np.array(b, float)
        self.path([a + (b - a) * t - np.array([0, 0, sag * 4 * t * (1 - t)]) for t in np.linspace(0, 1, n)], r, mat, 6)

    def lathe(self, at, profile, mat, n=36):
        """a turned shape: profile = [(radius, z), ...] from below to above on the outside, about the upright through `at`"""
        v = [(at[0] + r * math.cos(q), at[1] + r * math.sin(q), at[2] + z) for r, z in profile for q in np.arange(n) * 2 * math.pi / n]
        self.add(mat, v, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(profile) - 1) for j in range(n)], True)

    def ball(self, c, r, mat, n=16, squash=1.0):
        self.lathe(c, [(max(1e-4, r * math.sin(a)), -r * squash * math.cos(a)) for a in np.linspace(0, math.pi, n // 2 + 1)], mat, n)

    def quad(self, pts, mat):
        self.add(mat, pts, [tuple(range(len(pts)))])

    def picture(self, c, w, h, image, side="-y", rough=0.35, frame=None, depth=0.03):
        """a picture (path) hanging on a wall; side: where it looks (-y +y -x +x); frame: a material"""
        n, u = {"-y": ((0, -1), (1, 0)), "+y": ((0, 1), (-1, 0)), "-x": ((-1, 0), (0, -1)), "+x": ((1, 0), (0, 1))}[side]
        n, u, c = np.array([*n, 0.0]), np.array([*u, 0.0]), np.array(c, float)
        up = np.array([0, 0, 1.0])
        me = bpy.data.meshes.new("picture")
        q = c + n * depth * 0.6
        me.from_pydata([tuple(map(float, q + u * x * w / 2 + up * z * h / 2)) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [], [(0, 1, 2, 3)])
        for l, t in zip(me.uv_layers.new().data, ((0, 0), (1, 0), (1, 1), (0, 1))):
            l.uv = t
        N = Nodes("picture")
        t = N.new("ShaderNodeTexImage", {0: N.new("ShaderNodeTexCoord").outputs["UV"]}, image=bpy.data.images.load(str(image), check_existing=True))
        N.done(t.outputs[0], rough)
        N.b.inputs["Coat Weight"].default_value, N.b.inputs["Coat Roughness"].default_value = 1.0, 0.03      # the glass over it
        me.materials.append(N.m)
        o = bpy.data.objects.new("picture", me)
        self.link(o)
        if frame:
            f = 0.035
            for s in (-1, 1):
                self.box(c + n * depth / 2 + u * s * (w + f) / 2, abs(u) * f + abs(n) * depth + up * (h + 2 * f), frame)
                self.box(c + n * depth / 2 + up * s * (h + f) / 2, abs(u) * (w + 2 * f) + abs(n) * depth + up * f, frame)
        return o

    def text_sign(self, text, at, size, mat, rot=0.0, depth=0.006, font=None, align="CENTER", track=1.0):
        """raised letters, readable from -y (rot turns them about the upright). A glowing `mat` puts them into its light group. font: path of a .ttf"""
        d = bpy.data.curves.new("sign", "FONT")
        d.body, d.size, d.extrude, d.align_x, d.align_y, d.space_character = text, size, depth, align, "CENTER", track
        if font:
            d.font = bpy.data.fonts.load(str(font), check_existing=True)
        d.materials.append(mat)
        o = bpy.data.objects.new("sign", d)
        o.location, o.rotation_euler = at, (math.pi / 2, 0, math.radians(rot))
        self.link(o, mat)
        return o

    def model(self, name, at, rot=0.0, size=1.0, tilt=0.0, tint=None, without=None, rough=None):
        """a scanned object from Poly Haven; tint multiplies its colour, `without` drops parts by a piece of their name"""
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
        if self.tag:
            self.named.setdefault(self.tag, []).append(e)
        for o in new:
            for sl in o.material_slots if (tint or rough) and o.type == "MESH" else ():
                m = sl.material = sl.material.copy()
                b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
                if not b:
                    continue
                if rough:
                    for l in list(b.inputs["Roughness"].links):
                        m.node_tree.links.remove(l)
                    b.inputs["Roughness"].default_value = rough
                if tint:
                    x = m.node_tree.nodes.new("ShaderNodeMix")
                    x.data_type, x.blend_type = "RGBA", "MULTIPLY"
                    x.inputs[0].default_value, x.inputs[7].default_value = 1, (*tint, 1)
                    k = b.inputs["Base Color"]
                    if k.links:
                        m.node_tree.links.new(k.links[0].from_socket, x.inputs[6])
                    else:
                        x.inputs[6].default_value = k.default_value
                    m.node_tree.links.new(x.outputs[2], k)
        return e

    # ---- light
    def group(self, name):
        if name not in self.lights:
            self.lights.append(name)
        return group(name)

    def light(self, group, at, to, watts, color=(1, 1, 1), size=(1.0, 1.0), spread=180, mirror=True, kind="AREA", soft=0.05):
        """a lamp nobody sees in the picture. mirror=False: not in chrome and glass either. size: (w, h), or one number for a round one.
        kind: AREA, POINT, SPOT (soft = radius, spread = cone) or SUN (watts = strength, soft = degrees)"""
        d = bpy.data.lights.new(group, kind)
        d.energy, d.color = watts, color
        if kind == "AREA":
            d.shape, d.spread = ("DISK" if np.isscalar(size) else "RECTANGLE"), math.radians(spread)
            d.size = size if np.isscalar(size) else size[0]
            if not np.isscalar(size):
                d.size_y = size[1]
        elif kind == "SUN":
            d.angle = math.radians(soft)
        else:
            d.shadow_soft_size = soft
            if kind == "SPOT":
                d.spot_size, d.spot_blend = math.radians(spread), 0.6
        o = bpy.data.objects.new(group, d)
        o.lightgroup = self.group(group)
        o.location = at
        o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
        o.visible_camera, o.visible_glossy = False, mirror
        bpy.context.scene.collection.objects.link(o)
        o.parent = self.root
        return o

    def lamp(self, at, ceiling, power=1.0, shade=None, group="room", color=WARM, size=1.0, lit=True):
        """a hanging enamel shade with a bulb you can see. at: the middle of its mouth. One round light in the mouth does the work"""
        x, y, z = at
        g, s = self.group(group), size
        shade = shade or self.once("shade", lambda: self.mat("shade", (0.030, 0.11, 0.10), 0.25, noise=0.1))
        brass = self.once("brass", lambda: self.mat("brass", (0.50, 0.33, 0.13), 0.35, 1.0, 0.12))
        cord = self.once("cord", lambda: self.mat("cord", (0.012, 0.011, 0.010), 0.6))
        key = f"{group}-{color}-{power:.2f}"
        glow = self.once("in" + key, lambda: self.emit("lamp-inside", color, 1.4 * power, group, False))
        bulb = self.once("bulb" + key, lambda: self.emit("lamp-bulb", (1.0, 0.70, 0.38), 22 * power, group, False))
        self.lathe((x, y, z), [(0.180 * s, 0), (0.184 * s, 0.004 * s), (0.150 * s, 0.062 * s), (0.070 * s, 0.115 * s), (0.045 * s, 0.15 * s), (0.036 * s, 0.20 * s), (0.001, 0.205 * s)], shade)
        self.lathe((x, y, z), [(0.180 * s, 0.001), (0.146 * s, 0.060 * s), (0.066 * s, 0.112 * s), (0.001, 0.125 * s)], glow)
        self.cyl((x, y, z + 0.198 * s), (x, y, z + 0.235 * s), 0.020 * s, brass)
        self.ball((x, y, z + 0.018 * s), 0.036 * s, bulb, 16, 1.2)
        self.cyl((x, y, z + 0.055 * s), (x, y, z + 0.12 * s), 0.018 * s, brass, 14)
        self.cyl((x, y, z + 0.23 * s), (x, y, ceiling), 0.0045, cord, 8)
        self.lathe((x, y, ceiling), [(0.001, -0.045), (0.03, -0.045), (0.055, -0.012), (0.055, 0)], brass, 24)
        if lit:
            self.light(group, (x, y, z - 0.002), (x, y, 0), 90 * power, color, 0.30 * s, 165, mirror=False)

    # ---- order
    def once(self, key, make):
        self._once = getattr(self, "_once", {})
        if key not in self._once:
            self._once[key] = make()
        return self._once[key]

    def name(self, tag):
        """with S.name("stool"): ... everything built inside can later be hidden or moved by that name"""
        S = self

        class Tag:
            def __enter__(self):
                self.old, S.tag = S.tag, tag

            def __exit__(self, *a):
                S.tag = self.old
        return Tag()

    def hide(self, *names):
        for n in names:
            for e in self.named.get(n, []):
                for o in [e, *e.children_recursive]:
                    o.hide_render = True

    def move(self, name, dx=0.0, dy=0.0, dz=0.0):
        for o in self.named.get(name, []):
            o.location = (o.location[0] + dx, o.location[1] + dy, o.location[2] + dz)

    def shell(self, x0, x1, y0, y1, h, wall, floor, ceiling, holes=(), thick=0.3):
        """floor, ceiling and four thick walls. holes: (side, a0, a1, z0, z1) with side back (y1) left (x0) right (x1) front (y0)"""
        self.quad([(x0 - 0.5, y0 - 0.5, 0), (x1 + 0.5, y0 - 0.5, 0), (x1 + 0.5, y1 + 0.5, 0), (x0 - 0.5, y1 + 0.5, 0)], floor)
        self.box(((x0 + x1) / 2, (y0 + y1) / 2, h + 0.1), (x1 - x0 + 1, y1 - y0 + 1, 0.2), ceiling, bevel=0)
        t = thick
        for side, a, b in (("back", x0 - t, x1 + t), ("front", x0 - t, x1 + t), ("left", y0, y1), ("right", y0, y1)):
            def piece(p, q, z0, z1, side=side):
                if q - p < 1e-4 or z1 - z0 < 1e-4:
                    return
                m, w, z, hh = (p + q) / 2, q - p, (z0 + z1) / 2, z1 - z0
                c, s = {"back": ((m, y1 + t / 2, z), (w, t, hh)), "front": ((m, y0 - t / 2, z), (w, t, hh)),
                        "left": ((x0 - t / 2, m, z), (t, w, hh)), "right": ((x1 + t / 2, m, z), (t, w, hh))}[side]
                self.box(c, s, wall, bevel=0)
            at = a
            for _, p, q, z0, z1 in sorted(o for o in holes if o[0] == side):
                piece(at, p, 0, h)
                piece(p, q, 0, z0)
                piece(p, q, z1, h)
                at = q
            piece(at, b, 0, h)

    def link(self, o, mat=None):
        bpy.context.scene.collection.objects.link(o)
        o.parent = self.root
        self.objs.append(o)
        if self.tag:
            self.named.setdefault(self.tag, []).append(o)
        if mat and mat.get("gel"):
            o.visible_camera = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
        if mat and mat.get("group"):
            o.lightgroup = self.group(mat["group"])
            if not mat.get("lit", True):
                o.visible_diffuse = o.visible_shadow = False
                mat.cycles.emission_sampling = "NONE"
        return o

    def done(self):
        """write the collected shapes as meshes; returns all mesh objects of the room. May be called again after more was built"""
        for (name, smooth, bevel, tag), (mat, v, f) in self.parts.items():
            me = bpy.data.meshes.new(name)
            me.from_pydata(v, [], f)
            me.materials.append(mat)
            if smooth:
                me.shade_smooth()
                me.set_sharp_from_angle(angle=math.radians(50))
            o = bpy.data.objects.new(name, me)
            self.tag = tag
            self.link(o, mat)
            if bevel:
                b = o.modifiers.new("b", "BEVEL")
                b.width, b.segments, b.limit_method, b.angle_limit, b.use_clamp_overlap = bevel, 1, "ANGLE", 0.6, True
        self.parts, self.tag = {}, None
        return self.objs


# ---------------------------------------------------------------- an old games parlour in an Irani cafe, Bombay, monsoon night
def chair(S, x, y, rot, wood, cane):
    """bentwood: every part a bent round rod"""
    a = math.radians(rot)

    def at(p):
        return (x + p[0] * math.cos(a) - p[1] * math.sin(a), y + p[0] * math.sin(a) + p[1] * math.cos(a), p[2])
    ring = np.linspace(0, 2 * math.pi, 37)[:-1]
    S.path([at((0.205 * math.cos(q), 0.20 * math.sin(q), 0.455)) for q in ring], 0.018, wood, 8, True)
    S.lathe((*at((0, 0, 0))[:2], 0.45), [(0.001, 0), (0.195, 0), (0.195, 0.010), (0.12, 0.004), (0.001, 0.002)], cane)
    S.path([at((0.165 * math.cos(q), 0.16 * math.sin(q), 0.20)) for q in ring], 0.009, wood, 8, True)
    arc = np.linspace(0, math.pi, 15)
    S.path([at(p) for p in [(-0.20, 0.23, 0), (-0.185, 0.19, 0.22), (-0.175, 0.17, 0.45), (-0.19, 0.215, 0.62)] + [(-0.20 * math.cos(q), 0.235 + 0.035 * math.sin(q), 0.72 + 0.19 * math.sin(q)) for q in arc]
            + [(0.19, 0.215, 0.62), (0.175, 0.17, 0.45), (0.185, 0.19, 0.22), (0.20, 0.23, 0)]], 0.0155, wood, 10)
    S.path([at(p) for p in [(-0.10, 0.178, 0.46), (-0.115, 0.205, 0.60)] + [(-0.12 * math.cos(q), 0.232 + 0.025 * math.sin(q), 0.68 + 0.14 * math.sin(q)) for q in arc] + [(0.115, 0.205, 0.60), (0.10, 0.178, 0.46)]], 0.011, wood, 8)
    for s in (-1, 1):
        S.path([at((s * 0.15, -0.14, 0.45)), at((s * 0.165, -0.165, 0.22)), at((s * 0.185, -0.20, 0))], 0.0155, wood, 10)


def window(S, axis, wall, a0, a1, z0, z1, cols, rows, wood, panes, gels, dawn, kick=0.0, post=0.07, inset=0.16):
    """frame, bars and fluted panes in a hole of a wall. axis "y": back wall at y = wall; "x": left wall at x = wall"""
    def put(a, z, wa, wz, d, mat, out=0.0):
        c, s = ((a, wall + inset + out, z), (wa, d, wz)) if axis == "y" else ((wall - inset - out, a, z), (d, wa, wz))
        S.box(c, s, mat)

    def sheet(p, q, r, t, mat, out):
        S.quad([((a, wall + inset + out, z) if axis == "y" else (wall - inset - out, a, z)) for a, z in ((p, r), (q, r), (q, t), (p, t))], mat)
    m, w = (a0 + a1) / 2, a1 - a0
    for a in (a0 + post / 2, m, a1 - post / 2):
        put(a, (z0 + z1) / 2, post, z1 - z0, 0.09, wood)
    trans = z1 - 0.62                                       # a row of coloured lights over the leaves
    for z, h in ((z1 - post / 2, post), (trans, 0.08), (z0 + post / 2 + (0.0 if kick else 0), post)):
        put(m, z, w, h, 0.10, wood)
    base = z0 + post
    if kick:
        for a, b in ((a0 + post, m - post / 2), (m + post / 2, a1 - post)):
            put((a + b) / 2, z0 + kick / 2, b - a, kick, 0.045, wood)
            put((a + b) / 2, z0 + kick / 2 + 0.02, (b - a) * 0.68, kick * 0.55, 0.075, wood)
        base = z0 + kick
    r = S.rng
    n = 0
    for a, b in ((a0 + post, m - post / 2), (m + post / 2, a1 - post)):
        for (lo, hi, rr) in ((base, trans - 0.04, rows), (trans + 0.04, z1 - post, 1)):
            for i in range(cols):
                for j in range(rr):
                    p, q = a + (b - a) * i / cols, a + (b - a) * (i + 1) / cols
                    s, t = lo + (hi - lo) * j / rr, lo + (hi - lo) * (j + 1) / rr
                    if rr == 1:
                        k = 1 + n % (len(panes) - 1)
                    else:
                        k = 1 + int(r.integers(len(panes) - 1)) if (j in (0, rr - 1) and r.random() < 0.55) or r.random() < 0.10 else 0
                    n += 1
                    sheet(p, q, s, t, panes[k], 0.0)
                    sheet(p, q, s, t, gels[k], 0.02)
            for i in range(1, cols):
                put(a + (b - a) * i / cols, (lo + hi) / 2, 0.026, hi - lo, 0.045, wood)
            for j in range(1, rr):
                put((a + b) / 2, lo + (hi - lo) * j / rr, b - a, 0.026, 0.045, wood)
    sheet(a0, a1, z0, z1, dawn, 0.10)


def parlour(S, spec):
    P = spec.get("place") if isinstance(spec.get("place"), dict) else {}
    slot_setup.ensure(slot_setup.TEX, slot_setup.MODELS)
    X0, X1, Y0, Y1, H = -4.9, 4.9, -5.6, 3.2, 3.9
    L = P.get("lamps", 1.0)
    for g in ("key", "fill", "room", "street", "alarm", "sun"):
        S.group(g)
    # ---- materials
    wx, wy, wz = (S.wood((0.42, 0.36, 0.34), along=a) for a in "xyz")
    iron = S.mat("iron", (0.020, 0.024, 0.024), 0.42, 0.3, 0.15)
    brass = S.once("brass", lambda: S.mat("brass", (0.50, 0.33, 0.13), 0.35, 1.0, 0.12))
    black = S.mat("bakelite", (0.014, 0.012, 0.011), 0.3, 0, 0.1)
    wire = S.mat("wire", (0.03, 0.028, 0.026), 0.6)
    marble = S.scan("marble_01", 1.6, (0.85, 0.88, 0.92), 0.0, 0.05, 0, 0.18)
    cream = S.mat("cream", (0.62, 0.55, 0.42), 0.45, 0, 0.15)
    ox = S.mat("oxblood", (0.16, 0.025, 0.018), 0.4, 0, 0.15)
    clear = S.glass("clear", (0.93, 0.98, 0.96))
    # ---- shell
    door, win = (-2.35, -0.72, 0.0, 3.3), [(-4.75, -3.40, 0.85, 3.4), (-2.75, -1.40, 0.85, 3.4)]
    floor = S.tiles("cement", wet=(-1.5, 2.6, P.get("wet", 0.55) * 2.6))
    ceil = S.surface("painted_plaster_wall", 3.0, 0.9, tint=(0.40, 0.37, 0.29))
    S.shell(X0, X1, Y0, Y1, H, S.plaster((0.075, 0.42, 0.40), (0.78, 0.66, 0.42)), floor, ceil, [("back", *door)] + [("left", *w) for w in win])
    for y in np.arange(Y0 + 0.75, Y1, 1.45):                     # beams
        S.box(((X0 + X1) / 2, y, H - 0.10), (X1 - X0, 0.13, 0.20), wx)
    # dado, picture rail, skirting
    D = 1.18

    def dado(side, a, b, low=0.0):
        s = {"back": Y1, "front": Y0, "left": X0, "right": X1}[side]
        o = -1 if side in ("back", "right") else 1
        flat = side in ("back", "front")
        grain = wx if flat else wy

        def bar(p, q, z, h, d, mat, off=0.0):
            c, t = (p + q) / 2, q - p
            S.box((c, s + o * (d / 2 + off), z) if flat else (s + o * (d / 2 + off), c, z), (t, d, h) if flat else (d, t, h), mat)
        top = D if not low else low
        bar(a, b, top / 2, top, 0.018, wz)
        bar(a, b, 0.09, 0.18, 0.040, grain)
        bar(a, b, top - 0.05, 0.10, 0.034, grain)
        bar(a, b, top + 0.012, 0.028, 0.060, grain)
        n = max(1, round((b - a) / 0.62))
        for i in range(n + 1):
            c = a + 0.04 + (b - a - 0.08) * i / n
            bar(c - 0.04, c + 0.04, (0.18 + top - 0.10) / 2, top - 0.28, 0.032, wz)
    dado("back", X0, door[0] - 0.10)
    dado("back", door[1] + 0.10, X1)
    dado("front", X0, X1)
    dado("right", Y0, Y1)
    at = Y0
    for w in win:
        dado("left", at, w[0] - 0.10)
        dado("left", w[0] - 0.10, w[1] + 0.10, w[2] - 0.05)
        at = w[1] + 0.10
    dado("left", at, Y1)
    for s, o in ((Y1, -1), (Y0, 1)):
        for a, b in ((X0, door[0] - 0.1), (door[1] + 0.1, X1)) if s == Y1 else ((X0, X1),):
            S.box(((a + b) / 2, s + o * 0.02, 3.0), (b - a, 0.04, 0.055), wx)
    S.box((X1 - 0.02, (Y0 + Y1) / 2, 3.0), (0.04, Y1 - Y0, 0.055), wy)
    for a, b in ((Y0, win[0][0] - 0.1), (win[0][1] + 0.1, win[1][0] - 0.1), (win[1][1] + 0.1, Y1)):
        S.box((X0 + 0.02, (a + b) / 2, 3.0), (0.04, b - a, 0.055), wy)
    # ---- door and windows to the street
    tints = [(0.72, 0.86, 0.84), (0.95, 0.50, 0.08), (0.80, 0.05, 0.04), (0.06, 0.45, 0.22), (0.08, 0.20, 0.75)]
    dawn = [S.pane((1, 1, 1), a, 0.85, view="dawn", group="sun", gloss=False, bend=0.25) for a in "yx"]
    gels = [S.gel(t) for t in tints]
    green = S.mat("window-paint", (0.045, 0.13, 0.115), 0.35, 0, 0.12)
    window(S, "y", Y1, *door, 2, 4, green, [S.pane(t, "y", 1.5, shift=1.5) for t in tints], gels, dawn[0], kick=0.72)
    side = [S.pane(t, "x", 1.5, shift=5.0) for t in tints]
    for w in win:
        window(S, "x", X0, *w, 2, 4, green, side, gels, dawn[1])
        S.box((X0 + 0.02, (w[0] + w[1]) / 2, w[2] - 0.02), (0.20, w[1] - w[0] + 0.24, 0.045), marble)
        for a in (w[0] - 0.05, w[1] + 0.05):
            S.box((X0 + 0.02, a, (w[2] + w[3]) / 2), (0.045, 0.10, w[3] - w[2]), wz)
        S.box((X0 + 0.025, (w[0] + w[1]) / 2, w[3] + 0.06), (0.06, w[1] - w[0] + 0.24, 0.12), wy)
    for a in (door[0] - 0.05, door[1] + 0.05):
        S.box((a, Y1 - 0.02, door[3] / 2), (0.10, 0.045, door[3]), wz)
    S.box(((door[0] + door[1]) / 2, Y1 - 0.025, door[3] + 0.06), (door[1] - door[0] + 0.24, 0.06, 0.12), wx)
    S.box(((door[0] + door[1]) / 2, Y1 + 0.10, 0.012), (door[1] - door[0], 0.42, 0.024), marble)
    for s in (-1, 1):
        S.cyl(((door[0] + door[1]) / 2 + s * 0.075, Y1 + 0.075, 0.98), ((door[0] + door[1]) / 2 + s * 0.075, Y1 + 0.075, 1.22), 0.009, brass, 12)
    # marigolds over the door
    mar = [S.mat("marigold", (0.85, 0.26, 0.01), 0.8), S.mat("marigold-y", (0.85, 0.50, 0.03), 0.8)]
    n = 0
    for i in range(4):
        a = door[0] + (door[1] - door[0]) * i / 4
        for t in np.linspace(0, 1, 12)[:-1]:
            S.ball((a + t * (door[1] - door[0]) / 4, Y1 - 0.075, door[3] + 0.02 - 0.17 * 4 * t * (1 - t)), 0.026 + 0.004 * (n % 3), mar[n // 11 % 2], 8, 0.8)
            n += 1
    # ---- lamps: two receding rows and one behind the camera
    z = 2.62
    for i, x in enumerate((-3.35, -1.25, 0.85, 2.95)):
        S.lamp((x, 1.75, z), H - 0.0, L * (1.0 if i != 2 else 0.8))
    for x, y, q in ((-3.0, -1.55, 1.0), (1.72, -0.80, 0.85), (-1.60, -0.80, 0.85), (3.55, -0.80, 0.8)):
        S.lamp((x, y, z), H, L * q)
    for x in (-2.0, 0.2, 2.6):
        S.lamp((x, -4.05, 2.5), H, L)
    for (a, b) in ((-3.35, -1.25), (-1.25, 0.85), (0.85, 2.95)):
        S.wire((a, 1.75, H - 0.05), (b, 1.75, H - 0.05), 0.16, 0.005, wire)
    S.wire((2.95, 1.75, H - 0.05), (2.75, Y1 - 0.02, 3.35), 0.22, 0.005, wire)
    S.wire((2.95, 1.75, H - 0.05), (1.72, -0.80, H - 0.05), 0.20, 0.005, wire)
    S.wire((-3.35, 1.75, H - 0.05), (-3.0, -1.55, H - 0.05), 0.20, 0.005, wire)
    # an old fan on a long rod, blades still
    with S.name("fan"):
        fx, fy, fz = -0.35, -1.55, 3.12
        paint = S.mat("fan-paint", (0.50, 0.46, 0.36), 0.35, 0, 0.15)
        S.lathe((fx, fy, fz), [(0.001, -0.085), (0.045, -0.085), (0.075, -0.062), (0.125, -0.050), (0.150, -0.020), (0.150, 0.030), (0.120, 0.062), (0.050, 0.075), (0.030, 0.13), (0.001, 0.13)], paint, 36)
        S.lathe((fx, fy, fz), [(0.151, -0.012), (0.156, -0.006), (0.156, 0.012), (0.151, 0.018)], brass, 36)
        S.cyl((fx, fy, fz + 0.12), (fx, fy, H), 0.013, iron)
        S.lathe((fx, fy, H), [(0.014, -0.13), (0.055, -0.10), (0.070, -0.02), (0.070, 0)], paint, 24)
        for q in np.radians([25, 145, 265]):
            u, w, up = np.array([math.cos(q), math.sin(q), 0]), np.array([-math.sin(q), math.cos(q), 0.20]), np.array([0, 0, 1.0])
            o = np.array([fx, fy, fz - 0.045])
            S.path([o + u * d + up * h for d, h in ((0.09, 0), (0.18, 0.004), (0.27, 0.008))], 0.013, iron, 8)
            rim = [(0.22, -0.040), (0.30, -0.062), (0.62, -0.080), (0.70, -0.060), (0.72, 0.0), (0.70, 0.055), (0.62, 0.068), (0.30, 0.050), (0.22, 0.030)]
            v = [o + u * d + w * e + up * (0.012 + k) for k in (0, 0.004) for d, e in rim]
            m = len(rim)
            S.add(paint, v, [tuple(reversed(range(m))), tuple(range(m, 2 * m))] + [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)])
    # ---- back wall, seen past and above the machine
    def clock(x, y, z, r):
        rim = [(x + r * math.cos(q), y - 0.035, z + r * math.sin(q)) for q in np.linspace(0, 2 * math.pi, 49)[:-1]]
        S.path(rim, 0.022, wx, 10, True)
        S.cyl((x, y, z), (x, y - 0.03, z), r, cream, 48)
        for i in range(12):
            q, l = i * math.pi / 6, 0.030 if i % 3 else 0.055
            S.cyl((x + (r - 0.03) * math.sin(q), y - 0.031, z + (r - 0.03) * math.cos(q)), (x + (r - 0.03 - l) * math.sin(q), y - 0.031, z + (r - 0.03 - l) * math.cos(q)), 0.0045 if i % 3 else 0.007, black, 6)
        for q, l, t in ((math.radians(308), 0.55, 0.0075), (math.radians(48), 0.80, 0.005)):
            S.cyl((x, y - 0.036, z), (x + r * l * math.sin(q), y - 0.036, z + r * l * math.cos(q)), t, black, 8, t * 0.5)
        S.cyl((x, y - 0.03, z), (x, y - 0.045, z), 0.012, brass, 12)
    clock(0.62, Y1, 2.55, 0.20)
    gold = S.mat("gilt", (0.42, 0.27, 0.10), 0.42, 0.85, 0.15)
    pics = [made(f"poster{i}", lambda i=i: poster(i)) for i in range(3)]
    S.picture((1.62, Y1, 2.12), 0.52, 0.74, pics[0], "-y", frame=gold)
    S.picture((3.35, Y1, 2.10), 0.52, 0.74, pics[1], "-y", frame=wz)
    S.picture((-3.75, Y1, 2.05), 0.52, 0.74, pics[2], "-y", frame=wz)
    # switch board with its wires
    S.box((2.52, Y1 - 0.02, 1.75), (0.30, 0.04, 0.42), wz)
    for i in range(3):
        for j in range(2):
            S.cyl((2.45 + j * 0.14, Y1 - 0.04, 1.62 + i * 0.13), (2.45 + j * 0.14, Y1 - 0.062, 1.62 + i * 0.13), 0.030, black, 20)
            S.ball((2.45 + j * 0.14, Y1 - 0.066, 1.625 + i * 0.13), 0.009, brass, 8)
    for d in (-0.05, 0.0, 0.05):
        S.path([(2.52 + d, Y1 - 0.012, 1.95), (2.52 + d * 1.1, Y1 - 0.012, 2.5), (2.60 + d, Y1 - 0.012, 2.95), (2.62 + d * 0.6, Y1 - 0.05, 3.02), (2.75, Y1 - 0.02, 3.35)], 0.005, wire, 6)
    with S.name("cabinet"):
        S.model("vintage_cabinet_01", (3.35, Y1 - 0.34, 0), 0, 0.72)
    # ---- table, chair, chai: the gap left of the machine
    cane = S.scan("dark_wood", 0.5, (1.5, 1.25, 0.9), 1.0, 1.0, 0, 0.2)

    def chai(x, y, z, full):
        S.lathe((x, y, z), [(0.001, 0.0005), (0.024, 0.0005), (0.026, 0.004), (0.033, 0.095), (0.0315, 0.095), (0.0245, 0.007), (0.001, 0.007)], clear, 28)
        S.lathe((x, y, z), [(0.001, 0.0075), (0.0242, 0.0075), (0.0242 + 0.007 * full, 0.0075 + 0.085 * full), (0.001, 0.0075 + 0.085 * full)], S.once("tea", lambda: S.mat("tea", (0.36, 0.13, 0.035), 0.12)), 28)

    def table(tx, ty):
        S.lathe((tx, ty, 0), [(0.001, 0.715), (0.300, 0.715), (0.306, 0.722), (0.306, 0.738), (0.300, 0.744), (0.001, 0.744)], marble, 56)
        S.lathe((tx, ty, 0), [(0.001, 0.69), (0.24, 0.69), (0.285, 0.714), (0.001, 0.714)], wx, 48)
        S.lathe((tx, ty, 0), [(0.050, 0.05), (0.050, 0.09), (0.028, 0.14), (0.024, 0.34), (0.036, 0.38), (0.024, 0.42), (0.022, 0.60), (0.06, 0.69)], iron, 24)
        for q in np.radians([20, 140, 260]):
            c, s = math.cos(q), math.sin(q)
            S.path([(tx + c * r, ty + s * r, h) for r, h in ((0.02, 0.12), (0.08, 0.13), (0.16, 0.085), (0.22, 0.03), (0.265, 0.016))], 0.016, iron, 8)

        chai(tx + 0.08, ty - 0.12, 0.744, 0.86)
        chai(tx - 0.13, ty - 0.05, 0.744, 0.35)
        S.lathe((tx - 0.02, ty + 0.08, 0.744), [(0.001, 0), (0.05, 0), (0.085, 0.014), (0.082, 0.016), (0.048, 0.004), (0.001, 0.004)], cream, 32)
        for i in range(3):
            S.box((tx - 0.03 + 0.022 * i, ty + 0.08, 0.757 + 0.004 * i), (0.045, 0.06, 0.010), S.once("biscuit", lambda: S.mat("biscuit", (0.50, 0.27, 0.09), 0.8)), 20 * i)
    tx, ty = -1.22, 1.55
    with S.name("table"):
        table(tx, ty)
    with S.name("chair"):
        chair(S, tx - 0.52, ty + 0.30, 62, wx, cane)
    with S.name("chair2"):
        chair(S, tx + 0.30, ty + 0.62, -28, wx, cane)
    with S.name("side-left"):                                # by the windows
        table(-4.15, -1.95)
        chair(S, -3.48, -1.70, -75, wx, cane)
        chair(S, -4.22, -1.28, 6, wx, cane)
    with S.name("side-right"):
        table(3.35, -2.35)
        chair(S, 2.70, -2.52, 100, wx, cane)
        chair(S, 3.52, -3.02, 188, wx, cane)
    with S.name("umbrella"):
        u = np.array([door[1] + 0.16, Y1 - 0.30, 0.0])
        v = np.array([door[1] + 0.22, Y1 - 0.05, 0.86])
        cloth = S.mat("umbrella", (0.012, 0.013, 0.018), 0.32, 0, 0.1)
        S.cyl(u, u + (v - u) * 0.10, 0.004, brass, 8)
        S.cyl(u + (v - u) * 0.10, u + (v - u) * 0.62, 0.012, cloth, 9, 0.040)
        S.cyl(u + (v - u) * 0.62, u + (v - u) * 0.72, 0.040, cloth, 9, 0.014)
        S.cyl(u + (v - u) * 0.70, v, 0.0075, wz, 10)
    # ---- left: plants, crates, a slim iron column
    with S.name("plants"):
        S.model("potted_plant_01", (-2.72, 2.62, 0.0), 30, 1.18)
        S.model("wooden_crate_02", (-4.45, -0.55, 0), 4, 0.8)
        S.model("potted_plant_02", (-4.45, -0.50, 0.355), 110, 0.85)
    for x, y in ((-2.05, 0.75), (4.15, -1.2), (-2.05, -3.3)):
        S.lathe((x, y, 0), [(0.13, 0), (0.13, 0.06), (0.09, 0.10), (0.075, 0.16), (0.085, 0.20), (0.060, 0.25), (0.052, 1.0), (0.066, 1.03), (0.052, 1.07), (0.046, 3.35), (0.066, 3.40), (0.050, 3.45), (0.11, 3.62), (0.13, H - 0.18)], S.once("column", lambda: S.mat("column", (0.035, 0.12, 0.11), 0.4, 0, 0.15)), 28)
    with S.name("crates"):
        S.model("wooden_crate_01", (-4.35, 1.55, 0), 96, 1.0)
        S.model("wooden_crate_02", (-4.30, 1.45, 0.345), 8, 0.7)
        S.model("plastic_crate_02", (-3.80, 2.65, 0), 12, 1.0)
        S.model("plastic_crate_02", (-3.79, 2.66, 0.235), 5, 1.0, tint=(0.6, 0.16, 0.10))
    bott = [S.mat("bottle-green", (0.012, 0.075, 0.035), 0.06), S.mat("bottle-amber", (0.13, 0.040, 0.008), 0.06), S.mat("bottle-teal", (0.10, 0.22, 0.20), 0.06)]     # full and far: no need to trace through them

    def bottle(x, y, z, k, h=1.0):
        S.lathe((x, y, z), [(0.001, 0), (0.030 * h, 0), (0.033 * h, 0.006), (0.033 * h, 0.13 * h), (0.026 * h, 0.165 * h), (0.013 * h, 0.20 * h), (0.0125 * h, 0.25 * h), (0.015 * h, 0.252 * h), (0.015 * h, 0.262 * h), (0.001, 0.262 * h)], bott[k % 3], 18)
        S.cyl((x, y, z + 0.2625 * h), (x, y, z + 0.270 * h), 0.015 * h, brass, 12)
    for i in range(4):
        for j in range(3):
            bottle(-3.79 - 0.165 + i * 0.11, 2.66 - 0.105 + j * 0.105, 0.262, i * j + i)
    # ---- right wall: mirrors, bench
    with S.name("mirrors"):
        S.model("ornate_mirror_01", (X1 - 0.005, 0.15, 1.98), 90 + 180, 1.35)
        S.model("ornate_mirror_01", (X1 - 0.005, -2.35, 1.98), 90 + 180, 1.35)
        S.model("fancy_picture_frame_01", (X1 - 0.005, -1.1, 2.05), 270, 1.3)
    S.picture((X1, 1.35, 2.05), 0.52, 0.74, pics[2], "-x", frame=gold)
    with S.name("bench"):
        S.model("painted_wooden_bench", (X1 - 0.36, -0.95 - 1.1, 0), 270, 1.0)
    # ---- behind the camera: the counter with jars, a back bar with a mirror; machines sleep beside it
    cx0, cx1, cy = 1.15, 4.0, -4.35
    with S.name("counter"):
        S.box(((cx0 + cx1) / 2, cy, 0.50), (cx1 - cx0, 0.55, 1.0), wz)
        S.box(((cx0 + cx1) / 2, cy, 1.02), (cx1 - cx0 + 0.10, 0.66, 0.045), marble)
        S.box(((cx0 + cx1) / 2, cy + 0.285, 0.08), (cx1 - cx0, 0.03, 0.16), wx)
        for i in range(5):
            x = cx0 + 0.08 + (cx1 - cx0 - 0.16) * i / 4
            S.box((x, cy + 0.285, 0.55), (0.09, 0.035, 0.80), wz)
            if i < 4:
                S.box((x + 0.335, cy + 0.28, 0.55), (0.40, 0.03, 0.52), ox)
        S.box(((cx0 + cx1) / 2, cy + 0.285, 0.95), (cx1 - cx0, 0.035, 0.08), wx)
        sweets = [S.mat("sweet-r", (0.55, 0.03, 0.03), 0.3), S.mat("sweet-y", (0.80, 0.42, 0.03), 0.3), S.mat("sweet-g", (0.10, 0.35, 0.10), 0.3)]
        for i in range(5):
            x = cx0 + 0.30 + i * 0.27
            S.lathe((x, cy + 0.08, 1.0425), [(0.001, 0.001), (0.085, 0.001), (0.095, 0.02), (0.095, 0.20), (0.070, 0.235), (0.070, 0.25), (0.001, 0.25)], clear, 28)
            S.lathe((x, cy + 0.08, 1.0425), [(0.001, 0.252), (0.078, 0.252), (0.078, 0.285), (0.001, 0.290)], brass, 28)
            for j in range(46):
                q, rr, l = j * 2.4, 0.075 * math.sqrt((j % 12 + 0.5) / 12), j // 12
                S.ball((x + rr * math.cos(q), cy + 0.08 + rr * math.sin(q), 1.0425 + 0.022 + l * 0.032), 0.017, sweets[i % 3], 8)
        chai(cx0 + 1.9, cy + 0.16, 1.0425, 0.8)
        chai(cx0 + 2.0, cy + 0.10, 1.0425, 0.8)
    with S.name("backbar"):
        for zz in (1.35, 1.72, 2.09):
            S.box(((cx0 + cx1) / 2, Y0 + 0.12, zz), (cx1 - cx0 - 0.2, 0.22, 0.03), wx)
            for i in range(17):
                if S.rng.random() < 0.85:
                    bottle(cx0 + 0.24 + i * 0.147, Y0 + 0.13 + 0.03 * (i % 2), zz + 0.015, int(S.rng.integers(3)), 1.0 + 0.12 * float(S.rng.random()))
        for x in (cx0 + 0.09, (cx0 + cx1) / 2, cx1 - 0.09):
            S.box((x, Y0 + 0.12, 1.79), (0.05, 0.24, 1.18), wz)
        S.box(((cx0 + cx1) / 2, Y0 + 0.13, 2.42), (cx1 - cx0, 0.28, 0.10), wx)
        S.quad([(cx1 - 0.1, Y0 + 0.008, 1.22), (cx0 + 0.1, Y0 + 0.008, 1.22), (cx0 + 0.1, Y0 + 0.008, 2.36), (cx1 - 0.1, Y0 + 0.008, 2.36)], S.mat("old-mirror", (0.62, 0.64, 0.60), 0.08, 1.0, 0.05))
    for x, i in ((-2.6, 1), (-1.5, 0), (-0.4, 2)):
        S.picture((x, Y0, 2.35), 0.52, 0.74, pics[i], "+y", frame=gold if i else wz)
    # ---- in front of the row, right and left edge of a view
    if P.get("foreground", True):
        with S.name("stool"):
            S.model("metal_stool_02", (1.20, -0.62, 0), 25, 1.0)
        with S.name("stool2"):
            S.model("wooden_stool_01", (-1.32, -0.42, 0), 10, 1.05)
        with S.name("stool3"):
            S.model("metal_stool_02", (2.55, -0.72, 0), 70, 1.0)
        with S.name("stool4"):
            S.model("wooden_stool_01", (-1.62, -3.95, 0), 40, 1.05)
            S.model("metal_stool_02", (-0.30, -3.80, 0), 10, 1.0)
    # lost betting slips, most of them at the feet of the machines
    slip = [S.mat(f"slip{i}", c, 0.8) for i, c in enumerate(((0.60, 0.54, 0.42), (0.62, 0.30, 0.28), (0.60, 0.46, 0.14)))]
    for i in range(54):
        x, y = S.rng.uniform(-3.9, 3.7), -0.12 - abs(S.rng.normal(0, 0.55))
        if i % 3 == 0:
            y = -4.0 + S.rng.normal(0, 0.45)
        q, w, l = S.rng.uniform(0, 6.3), 0.021, 0.036
        u, v = np.array([math.cos(q), math.sin(q), 0]), np.array([-math.sin(q), math.cos(q), 0])
        o, h = np.array([x, y, 0.0025]), S.rng.uniform(0.001, 0.010)
        S.add(slip[i % 3], [o - u * l - v * w + (0, 0, h), o - u * l + v * w + (0, 0, h), o - v * w, o + v * w, o + u * l - v * w + (0, 0, h * 0.6), o + u * l + v * w + (0, 0, h * 0.6)], [(0, 2, 3, 1), (2, 4, 5, 3)], True)
    # ---- the red lamp, right: a dome on a bracket over the row
    with S.name("alarm"):
        ax, ay, az = 1.06, Y1 - 0.20, 3.36
        N = Nodes("alarm-dome")
        N.done((0.35, 0.008, 0.006), 0.12)
        N.b.inputs["Emission Color"].default_value, N.b.inputs["Emission Strength"].default_value = (1, 0.03, 0.015, 1), 7.0
        N.m["group"], N.m["lit"] = "alarm", False
        S.lathe((ax, ay, az), [(0.075, 0), (0.078, 0.03), (0.075, 0.11), (0.055, 0.155), (0.025, 0.175), (0.001, 0.178)], N.m, 28)
        S.cyl((ax, ay, az - 0.045), (ax, ay, az), 0.092, black, 28)
        S.box((ax, Y1 - 0.10, az - 0.055), (0.05, 0.22, 0.03), iron)
        S.box((ax, Y1 - 0.01, az - 0.10), (0.09, 0.02, 0.16), iron)
        S.path([(ax, Y1 - 0.02, az - 0.16), (ax + 0.05, Y1 - 0.012, az - 0.24), (1.6, Y1 - 0.05, 3.035), (2.5, Y1 - 0.05, 3.035)], 0.005, wire, 6)
    # ---- the working lights
    S.light("key", (-1.45, -2.15, 3.05), (0.05, 0.1, 1.05), 88 * L, (1.0, 0.70, 0.42), 0.95, 85)
    S.light("room", (0, -1.2, 2.72), (0, -1.2, 4), 22 * L, WARM, (7.5, 6.0), mirror=False)       # what the shades throw at the ceiling
    S.light("fill", (2.7, -3.1, 3.2), (0, 0, 1.0), 130, (0.62, 0.80, 1.0), (2.6, 2.0), mirror=False)
    for w in win:
        S.light("street", (X0 + 0.25, (w[0] + w[1]) / 2, 2.1), (0, -0.2, 1.2), 140, (0.20, 0.80, 1.0), (1.3, 2.4), 150, mirror=False)
    S.light("street", ((door[0] + door[1]) / 2, Y1 - 0.12, 2.0), (-0.9, 0, 1.0), 120, (1.0, 0.16, 0.52), (1.5, 2.4), 150, mirror=False)
    S.light("alarm", (2.0, -1.55, 2.75), (0, 0.1, 1.15), 190, (1.0, 0.035, 0.02), 0.35, mirror=True)
    S.light("alarm", (ax, ay - 0.13, az + 0.02), (ax - 0.3, 0.6, 1.5), 60, (1.0, 0.035, 0.02), 0.2, mirror=False)
    az_, el = P.get("sun", [40, 9])
    q, e_ = math.radians(az_), math.radians(el)
    to = np.array([math.cos(q), math.sin(q), -math.tan(e_)])
    S.light("sun", (-12, -8, 4), tuple(np.array([-12, -8, 4]) + to), 24, (1.0, 0.60, 0.30), kind="SUN", soft=0.7)
    for w in win:
        S.light("sun", (X0 + 0.25, (w[0] + w[1]) / 2, 2.1), (0, 0, 1.2), 85, (1.0, 0.75, 0.52), (1.3, 2.4), 160, mirror=False)
    S.neighbours = [(1.06, 0, 0), (2.12, 0, 0), (3.18, 0, 0), (-2.80, 0, 0), (-3.86, 0, 0), (-2.60, -4.75, 180), (-1.50, -4.75, 180), (-0.40, -4.75, 180)]
    S.cams = {"front": dict(at=(0.0, -2.6, 1.25), to=(0, 0, 1.15), lens=40), "low": dict(at=(-1.25, -1.7, 0.42), to=(0.10, 0.1, 1.25), lens=30),
              "wide": dict(at=(1.9, -3.1, 1.55), to=(-0.45, 0.4, 1.25), lens=26), "back": dict(at=(0.0, -0.10, 1.35), to=(-0.3, -4, 1.45), lens=16)}
    S.hide(*P.get("hide", []))
    return S


PLACES = {"parlour": parlour}


def build(name, spec=None):
    """name: one of PLACES or the path of a place.py with build(S, spec). Returns the finished Set"""
    spec = spec or {}
    S = Set()
    if str(name).endswith(".py"):
        sp = importlib.util.spec_from_file_location("place", name)
        mod = importlib.util.module_from_spec(sp)
        sp.loader.exec_module(mod)
        mod.build(S, spec)
    else:
        PLACES[name](S, spec)
    S.done()
    P = spec.get("place")
    if isinstance(P, dict):
        S.hide(*P.get("hide", []))
    return S


# ---------------------------------------------------------------- look at a room without the engine
def setup(threads, size):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.render.threads_mode, sc.render.threads = "FIXED", threads
    c = sc.cycles
    c.device, c.use_adaptive_sampling, c.use_denoising = "CPU", False, False
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 8, 3, 4, 6, 8
    c.sample_clamp_indirect, c.caustics_reflective, c.caustics_refractive, c.blur_glossy = 4.0, False, False, 0.6
    sc.view_settings.view_transform = "Standard"
    sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.image_settings.media_type = "MULTI_LAYER_IMAGE"
    sc.render.image_settings.file_format = "OPEN_EXR_MULTILAYER"
    sc.world = bpy.data.worlds.new("w")
    sc.world.use_nodes = True
    sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0
    vl = sc.view_layers[0]
    vl.cycles.denoising_store_passes = True
    return sc


def aim(cam):
    sc = bpy.context.scene
    if not sc.camera:
        o = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
        sc.collection.objects.link(o)
        sc.camera = o
    o = sc.camera
    o.location = cam["at"]
    o.rotation_euler = (Vector(cam["to"]) - Vector(cam["at"])).to_track_quat("-Z", "Y").to_euler()
    d = o.data
    d.sensor_fit, d.sensor_width, d.lens, d.clip_start = "HORIZONTAL", 24.0, cam["lens"], 0.02
    d.dof.use_dof, d.dof.aperture_fstop, d.dof.focus_distance = cam.get("f", 0) > 0, cam.get("f") or 2.8, cam.get("focus", 2.5)


def shoot(spp):
    """{group: picture} of the view, linear, denoised"""
    import tempfile
    import time

    import OpenEXR
    import pyoidn
    sc = bpy.context.scene
    sc.cycles.samples = spp
    with tempfile.TemporaryDirectory() as td:
        sc.render.filepath = f"{td}/p"
        t = time.time()
        bpy.ops.render.render(write_still=True)
        t1 = time.time()
        ch = {}
        for part in OpenEXR.File(str(next(pathlib.Path(td).iterdir())), separate_channels=True).parts:
            ch.update({k: np.array(v.pixels, np.float32) for k, v in part.channels.items()})

    def get(p, names="RGB"):
        return np.ascontiguousarray(np.stack([ch[next(k for k in ch if k.endswith(f"{p}.{n}"))] for n in names], -1))
    alb, nrm = get("Denoising Albedo"), get("Denoising Normal", "XYZ")
    out = {g.name: pyoidn.denoise(get(f"Combined_{g.name}"), albedo=alb, normal=nrm, hdr=True) for g in sc.view_layers[0].lightgroups}
    print(f"  {sc.render.resolution_x}x{sc.render.resolution_y} {spp} spp: {t1 - t:.1f}s, denoise {time.time() - t1:.1f}s", flush=True)
    return out


def tone(a):
    a = np.maximum(a, 0) * 1.15
    a = a * (1 + a / 16) / (1 + a * 0.55)
    return (np.clip(a, 0, 1) ** (1 / 2.2) * 255 + 0.5).astype(np.uint8)


MIX = {"night": dict(key=1, fill=1, room=1, street=1), "dawn": dict(sun=1, fill=1, room=0.25), "alarm": dict(alarm=1, street=0.6, room=0.35, fill=0.6), "asleep": dict(street=1, fill=0.6, room=0.12)}


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("place")
    p.add_argument("out")
    p.add_argument("--views", default="front,low,wide,back")
    p.add_argument("--spp", type=int, default=48)
    p.add_argument("--size", default="270x480")
    p.add_argument("--threads", type=int, default=2)
    p.add_argument("--mix", action="append", help="night dawn alarm asleep, or key=1,room=0.5; may be repeated")
    p.add_argument("--bare", action="store_true", help="no grey boxes for the machines")
    p.add_argument("--card", action="store_true", help="print the light on an 18 percent grey card in front of the machine")
    a = p.parse_args()
    out = pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    setup(a.threads, [int(x) for x in a.size.split("x")])
    S = build(a.place)
    if not a.bare:
        T = Set()
        grey, chrome, dark = T.mat("grey", (0.18,) * 3, 0.5), T.mat("chrome", (0.8,) * 3, 0.06, 1.0), T.mat("sleep", (0.10, 0.03, 0.03), 0.3)
        T.box((0, 0.30, 0.975), (0.84, 0.60, 1.95), grey, bevel=0.02)
        T.box((0, -0.01, 1.25), (0.74, 0.03, 0.36), chrome, bevel=0.01)
        T.cyl((-0.46, -0.03, 0.1), (-0.46, -0.03, 1.9), 0.03, chrome)
        for x, y, r in S.neighbours:
            s = -1 if r == 180 else 1
            T.box((x, y + s * 0.30, 0.975), (0.84, 0.60, 1.95), dark, bevel=0.02)
            T.box((x, y - s * 0.01, 1.25), (0.74, 0.03, 0.36), chrome, bevel=0.01)
        T.done()
    if a.card:
        aim(dict(at=(0, -0.6, 1.6), to=(0, 0, 1.6), lens=60))
        for g, im in shoot(64).items():
            h, w = im.shape[:2]
            print(f"  card {g:8s} {im[h * 2 // 5:h * 3 // 5, w // 3:w * 2 // 3].mean((0, 1)).round(3)}", flush=True)
    for v in filter(None, a.views.split(",")):
        aim(S.cams[v])
        G = shoot(a.spp)
        for m in a.mix or ["night"]:
            lv = MIX.get(m) or {k: float(x) for k, x in (q.split("=") for q in m.split(","))}
            im = sum(G[g] * lv.get(g, 0) for g in G)
            f = out / f"{v}-{m if m in MIX else 'mix'}.png"
            cv2.imwrite(str(f), tone(im)[..., ::-1])
            print("  ", f, flush=True)


if __name__ == "__main__":
    main()
