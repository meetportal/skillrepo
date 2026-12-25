"""The set of reel 164: a slot machine whose drums, word rows and whole front are split flaps, standing in a dark arcade.
Real metres, floor at z = 0, the machine looks to negative y. `build()` returns everything the film moves."""
import math
import pathlib
import sys

import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parents[1] / "tools"), str(HERE)]
import bpy  # noqa: E402
import art  # noqa: E402
import flap_core as fc  # noqa: E402
import flap_places  # noqa: E402

lin = lambda c: tuple((x / 255 / 12.92 if x / 255 <= .04045 else ((x / 255 + .055) / 1.055) ** 2.4) for x in c)  # noqa: E731
COL = {k: lin(v) for k, v in art.C.items()}

from place_size import BELL, BELL_Z, DRUM, DRUM_Z, MARQ, MARQ_Z  # noqa: E402
TILE = .1
HALF = .905


# ---------------------------------------------------------------- materials
_mats = {}


def card_mat(name):
    """printed plastic of one card; 'c:coral' is a plain colour"""
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = .42
    b.inputs["Specular IOR Level"].default_value = .45
    if name.startswith("c:"):
        k = name[2:]
        dirty = k.startswith("old-")
        c = COL[k[4:]] if dirty else COL[k]
        n = nt.nodes.new("ShaderNodeTexNoise")
        g = nt.nodes.new("ShaderNodeNewGeometry")
        nt.links.new(g.outputs["Position"], n.inputs["Vector"])
        n.inputs["Scale"].default_value, n.inputs["Detail"].default_value = (5.0, 9) if dirty else (9.0, 5)
        r = nt.nodes.new("ShaderNodeMapRange")
        for q, v in (("From Min", .35), ("From Max", .68), ("To Min", .35 if dirty else .86), ("To Max", 1.15 if dirty else 1.06)):
            r.inputs[q].default_value = v
        o = nt.nodes.new("ShaderNodeObjectInfo")
        r2 = nt.nodes.new("ShaderNodeMapRange")
        r2.inputs["To Min"].default_value, r2.inputs["To Max"].default_value = .78, 1.10
        x = nt.nodes.new("ShaderNodeVectorMath")
        x.operation = "SCALE"
        x.inputs[0].default_value = c
        mu = nt.nodes.new("ShaderNodeMath")
        mu.operation = "MULTIPLY"
        L = nt.links.new
        L(n.outputs[0], r.inputs[0]); L(o.outputs["Random"], r2.inputs[0]); L(r.outputs[0], mu.inputs[0]); L(r2.outputs[0], mu.inputs[1])
        L(mu.outputs[0], x.inputs["Scale"]); L(x.outputs[0], b.inputs["Base Color"])
        if dirty:
            b.inputs["Roughness"].default_value = .58
    else:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(art.path(name), check_existing=True)
        t.interpolation = "Cubic"
        t.extension = "EXTEND"
        nt.links.new(t.outputs[0], b.inputs["Base Color"])
    _mats[name] = m
    return m


def glow(name, gain=1.0, image=None):
    """light whose colour and strength is the colour of the object, so one lamp can fail alone"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    e, o, i = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeOutputMaterial"), nt.nodes.new("ShaderNodeObjectInfo")
    e.inputs[1].default_value = gain
    if image:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(image, check_existing=True)
        x = nt.nodes.new("ShaderNodeVectorMath")
        x.operation = "MULTIPLY"
        nt.links.new(t.outputs[0], x.inputs[0]); nt.links.new(i.outputs["Color"], x.inputs[1]); nt.links.new(x.outputs[0], e.inputs[0])
    else:
        nt.links.new(i.outputs["Color"], e.inputs[0])
    nt.links.new(e.outputs[0], o.inputs[0])
    m.cycles.emission_sampling = "NONE"
    return m


# ---------------------------------------------------------------- flaps
def card_mesh(name, w, l, th, r0=.0025):
    """one flap standing up from its hinge at the origin; slot 0 is the front, 1 the back, 2 the edge"""
    b = min(.004, w * .03)                            # cut corners at the free edge
    x = w / 2
    out = [(-x, r0), (x, r0), (x, r0 + l - b), (x - b, r0 + l), (-x + b, r0 + l), (-x, r0 + l - b)]
    n = len(out)
    v = [(a, -th / 2, z) for a, z in out] + [(a, th / 2, z) for a, z in out]
    f = [tuple(range(n)), tuple(n + i for i in reversed(range(n)))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    uv = me.uv_layers.new()
    for p in me.polygons:
        p.material_index = min(p.index, 2)
        for li in p.loop_indices:
            a, _, z = v[me.loops[li].vertex_index]
            k = .5 * (z / (r0 + l))
            uv.data[li].uv = (a / w + .5, .5 + k if p.index == 0 else .5 - k)
    for _ in range(3):
        me.materials.append(None)
    return me


def new_obj(name, data, parent=None, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(o)
    o.parent, o.location = parent, loc
    return o


class Module:
    """one split-flap module: what stands on top, what lies below, and a few flaps that can be in the air"""

    def __init__(self, key, mesh, parent, loc, edge, start, pool):
        self.key, self.air_objs = key, []
        self.top = new_obj(f"{key}t", mesh, parent, (loc[0], loc[1] + .0022, loc[2]))
        self.bot = new_obj(f"{key}b", mesh, parent, (loc[0], loc[1] - .0004, loc[2]))
        self.top.rotation_euler[0] = math.radians(1.2 + 1.6 * fc.h01("t", key))
        self.rest = 178.8 - 1.8 * fc.h01("b", key)
        self.bot.rotation_euler[0] = math.radians(self.rest)
        for i in range(pool):
            o = new_obj(f"{key}f{i}", mesh, parent, (loc[0], loc[1] - .0012, loc[2]))
            o.hide_render = True
            self.air_objs.append(o)
        for o in (self.top, self.bot, *self.air_objs):
            for s in o.material_slots:
                s.link = "OBJECT"
            o.material_slots[2].material = edge
        self.state = {}
        self.put(self.top, start, start)
        self.put(self.bot, start, start)

    def put(self, o, front, back):
        if self.state.get(o.name) != (front, back):
            o.material_slots[0].material, o.material_slots[1].material = card_mat(front), card_mat(back)
            self.state[o.name] = (front, back)


# ---------------------------------------------------------------- the machine
def machine(S, M):
    enamel = S.mat("enamel", lin((78, 16, 30)), .30, 0, .08)
    cream = S.mat("creamenamel", lin((226, 206, 164)), .28, 0, .08)
    brass = S.mat("brass", (.76, .47, .16), .22, 1.0, .10)
    chrome = S.mat("chrome", (.62, .62, .64), .12, 1.0, .06)
    black = S.mat("void", (.010, .009, .010), .75)
    walnut = S.scan("american_walnut_veneer", 1.1, (.80, .52, .36), .7)
    bulb = glow("bulb", 1.0)
    M["brass"], M["enamel"] = brass, enamel
    edge = S.mat("cardedge", (.62, .56, .44), .6)
    # body
    S.box((0, .36, .98), (2 * HALF + .02, .62, 1.98), enamel)
    S.box((0, .36, .17), (2 * HALF + .10, .74, .34), walnut)
    S.box((0, -.012, .335), (2 * HALF + .12, .05, .03), brass)
    S.box((0, -.012, .012), (2 * HALF + .12, .05, .024), brass)
    steps = [(9, 2.02), (7, 2.12), (5, 2.22), (3, 2.32)]
    for n, z in steps:
        S.box((0, .30, z + .05), (2 * n * TILE + .02, .48, .1), enamel)
        for s in (-1, 1):
            S.tube((s * (n * TILE + .012), .0, z), (s * (n * TILE + .012), .0, z + .108), .013, brass)
            S.box((s * (n * TILE - .1 + .012), .02, z + .106), (.225, .10, .014), brass)
    S.box((0, .02, 2.426), (.62, .10, .014), brass)
    for s in (-1, 1):
        S.tube((s * (HALF + .012), 0, .345), (s * (HALF + .012), 0, 2.03), .015, brass, 18)
        S.tube((s * .598, -.012, .775), (s * .598, -.012, 1.985), .013, brass, 18)
        for z in (.55, 1.0, 1.5, 1.9):
            for y in (.15, .55):
                S.ball((s * (HALF + .012), y, z), .012, brass, 12)
    for s in (-1, 1):                                     # the side walls: walnut panels in brass frames, louvres, a maker's plate
        x = s * (HALF + .012)
        for z, h in ((.68, .56), (1.72, .46)):
            S.box((x, .37, z), (.012, .46, h), walnut)
            for a, b in (((.37, z - h / 2), (.49, .018)), ((.37, z + h / 2), (.49, .018)), ((.135, z), (.018, h)), ((.605, z), (.018, h))):
                S.box((x + s * .004, a[0], a[1]), (.014, b[0], b[1]), brass)
        for i in range(7):
            S.box((x + s * .006, .37, .52 + .035 * i), (.016, .26, .012), brass)
        S.box((x + s * .006, .37, 1.74), (.010, .20, .12), cream)
        S.box((x + s * .008, .37, 1.74), (.010, .17, .09), enamel)
    # dark hollows behind the drums and the rows; the body front is cut by standing the flaps in front of it
    S.box((0, .048, 1.38), (1.196, .012, 1.22), black)
    # word rows: enamel frame, thin bars between the flaps, a brass lip above with a strip light under it
    for R, z in ((MARQ, MARQ_Z), (BELL, BELL_Z)):
        w = R["n"] * R["pitch"]
        h = 2 * R["l"] + .014
        for i in range(R["n"] + 1):
            S.box(((i - R["n"] / 2) * R["pitch"], .012, z), (.0055, .05, h), black)
        for s in (-1, 1):
            S.box((s * (w / 2 + .024), .0, z), (.045, .055, h + .05), cream)
            S.box((0, .0, z + s * (h / 2 + .011)), (w + .09, .055, .024), cream)
        S.box((0, -.036, z + h / 2 + .024), (w + .10, .070, .010), brass)
    for z in (1.637, 1.093):
        S.box((0, .004, z), (1.18, .046, .022), brass)
    # three drums, each on its own carriage, so they can come out one by one
    M["units"] = []
    dm = card_mesh("drumcard", **{k: DRUM[k] for k in ("w", "l", "th")})
    paints = ("coral", "gold", "teal")
    M["paint"] = []
    for i in range(3):
        u = new_obj(f"unit{i}", None, None, ((i - 1) * .345, 0, DRUM_Z))
        T = flap_places.Set(0)
        T.root.scale, T.root.location = (1, 1, 1), (0, 0, 0)
        T.root.parent = u
        pm = bpy.data.materials.new(f"unitpaint{i}")
        pm.use_nodes = True
        pm.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .25
        M["paint"].append((pm, COL["black"], COL[paints[i]]))
        hh = DRUM["l"] + .010
        for s in (-1, 1):
            T.box((s * (.1645 + .0035), .15, 0), (.007, .34, 2 * hh + .02), pm)
            T.box((0, .15, s * (hh + .0045)), (.342, .34, .009), pm)
            T.box((s * .1645, -.022, 0), (.009, .008, 2 * hh + .012), brass)
            T.box((0, -.022, s * (hh + .003)), (.338, .008, .009), brass)
            T.tube((s * .1625, .062, 0), (s * .1610, .062, 0), .075, chrome, 40)          # the wheel the flaps hang on
            T.tube((s * .1635, 0, 0), (s * .1500, 0, 0), .0050, brass, 16)
        T.box((0, .10, 0), (.33, .01, 2 * hh), black)
        T.done()
        for k in range(1, 4):             # flaps waiting behind and those that already fell
            for a0, sg in ((2, -1), (178, 1)):
                o = new_obj("pack", dm, u, (0, .004 * k + .003, 0))
                o.rotation_euler[0] = math.radians(a0 + sg * 1.7 * k)
                for s in o.material_slots:
                    s.link, s.material = "OBJECT", edge
        M["units"].append(u)
        M["mods"][f"d{i}"] = Module(f"d{i}", dm, u, (0, 0, 0), edge, "env", 4)
        l = bpy.data.lights.new(f"drum{i}", "AREA")
        l.shape, l.size, l.size_y, l.color = "RECTANGLE", .28, .02, (1.0, .80, .55)
        lo = new_obj(f"drum{i}", l, u, (0, -.15, hh + .05))
        lo.rotation_euler = (math.radians(-22), 0, 0)
        lo.visible_camera = lo.visible_glossy = False
        M["lights"][f"drum{i}"] = lo
    for name, R, z in (("m", MARQ, MARQ_Z), ("b", BELL, BELL_Z)):
        me = card_mesh(name, R["w"], R["l"], R["th"])
        for c in range(R["n"]):
            M["mods"][f"{name}{c}"] = Module(f"{name}{c}", me, None, ((c - (R["n"] - 1) / 2) * R["pitch"], 0, z), edge, "c:maroon", 4)
        l = bpy.data.lights.new(f"row_{name}", "AREA")
        l.shape, l.size, l.size_y, l.color = "RECTANGLE", 1.0, .02, (1.0, .80, .55)
        lo = new_obj(f"row_{name}", l, None, (0, -.13, z + R["l"] + .07))
        lo.rotation_euler = (math.radians(-20), 0, 0)
        lo.visible_camera = lo.visible_glossy = False
        M["lights"][f"row_{name}"] = lo
    # the skin: every panel of the front is a square flap
    tm = card_mesh("tile", TILE - .005, TILE / 2 - .004, .002, .0012)
    cells = []
    for c in range(18):
        x = (c - 8.5) * TILE
        for r in range(17):
            z = .40 + r * TILE + .0
            if abs(x) > .61 or (z < .75 and (abs(x) > .40 or z > .66)):
                cells.append((x, z))
        for n, z in steps:
            if abs(x) < n * TILE:
                cells.append((x, z + .05))
    M["tiles"] = []
    for x, z in cells:
        k = f"t{len(M['tiles'])}"
        M["mods"][k] = Module(k, tm, None, (x, -.006, z), edge, "c:old-maroon", 2)
        M["tiles"].append((k, x, z))
    # the tray: a brass mouth with a deep lip
    S.box((0, .02, .50), (.80, .05, .30), black)
    S.box((0, -.13, .385), (.80, .30, .018), brass)
    S.box((0, -.275, .420), (.80, .016, .085), brass)
    for s in (-1, 1):
        S.box((s * .40, -.12, .45), (.014, .31, .145), brass)
        S.box((s * .41, -.01, .50), (.02, .04, .28), brass)
    S.box((0, -.03, .655), (.84, .07, .022), brass)
    # the plinth: fluted enamel, a brass emblem with a tick
    red = S.mat("fluted", lin((150, 26, 34)), .26, 0, .08)
    for i in range(37):
        x = (i - 18) * .048
        if abs(x) > .15:
            S.tube((x, -.006, .045), (x, -.006, .305), .019, red if i % 2 else cream, 16)
    S.tube((0, -.004, .175), (0, -.034, .175), .125, brass, 64)
    S.tube((0, -.030, .175), (0, -.038, .175), .106, red, 64)
    for a, b in (((-.055, .172), (-.014, .130)), ((-.014, .130), (.062, .222))):
        S.tube((a[0], -.040, a[1]), (b[0], -.040, b[1]), .013, cream, 14)
        S.ball((a[0], -.040, a[1]), .013, cream, 14); S.ball((b[0], -.040, b[1]), .013, cream, 14)
    # bulbs
    ball = bpy.data.meshes.new("bulb")
    T = flap_places.Set(0)
    T.ball((0, 0, 0), 1.0, bulb, 14)
    (mt, v, f) = next(iter(T.parts.values()))
    ball.from_pydata(v, [], f)
    ball.materials.append(bulb)
    ball.shade_smooth()

    def lamp(x, y, z, r, group, order):
        o = new_obj("bulb", ball, None, (x, y, z))
        o.scale = (r,) * 3
        M["bulbs"].append((o, group, order))
        S.tube((x, y + r * .4, z), (x, y + r * 1.9, z), r * .75, brass, 12)
    outline = []
    for n, z in reversed(steps):
        outline += [(n * TILE + .012, z + .125), (n * TILE + .035, z + .055)]
    outline = [(-.2, 2.445), (0, 2.445), (.2, 2.445)] + outline + [(HALF + .035, z) for z in np.arange(1.96, .40, -.085)]
    k = 0
    for x, z in outline:
        for s in ((1,) if x <= .2 else (-1, 1)):
            lamp(s * x, -.02, z, .0185, "edge", k)
        k += 1
    for j, z in enumerate((1.637, 1.093)):
        for i in range(17):
            lamp((i - 8) * .068, -.028, z, .0085, "band", i + 17 * j)
    # the lever
    px, py, pz = HALF + .105, .10, 1.22
    S.box((HALF + .035, py, pz), (.06, .30, .42), brass)
    S.tube((HALF + .06, py, pz), (HALF + .145, py, pz), .125, brass, 48)
    S.tube((HALF + .145, py, pz), (HALF + .158, py, pz), .10, cream, 48)
    S.tube((HALF + .158, py, pz), (HALF + .175, py, pz), .035, brass, 32)
    arm = new_obj("lever", None, None, (px + .035, py, pz))
    T = flap_places.Set(0)
    T.root.scale, T.root.location, T.root.parent = (1, 1, 1), (0, 0, 0), arm
    T.tube((0, 0, -.05), (0, 0, .56), .024, cream, 28, .018)
    T.tube((0, 0, .10), (0, 0, .13), .028, brass, 28)
    T.ball((0, 0, 0), .040, chrome, 28)
    T.tube((0, 0, .53), (0, 0, .565), .024, brass, 28)
    T.ball((0, 0, .625), .071, S.mat("ballred", lin((205, 18, 20)), .09, 0, 0, .7), 56)
    T.done()
    M["lever"] = arm


# ---------------------------------------------------------------- the arcade around it
def neighbour(S, M, x, y, rot, paint, seed):
    rng = np.random.default_rng(seed)
    T = flap_places.Set(0)
    T.root.scale, T.root.location = (1, 1, 1), (x, y, 0)
    T.root.rotation_euler[2] = math.radians(rot)
    body = T.mat(f"nb{seed}", COL[paint], .3, 0, .08)
    brass, dark = M["brass"], T.mat("nd", (.012, .011, .012), .5)
    T.box((0, .3, .95), (.86, .6, 1.9), body)
    T.box((0, .28, 1.98), (.70, .5, .16), body)
    T.box((0, .26, 2.10), (.46, .4, .12), body)
    T.box((0, -.02, .90), (.80, .16, .05), brass)
    T.box((0, .0, .40), (.60, .04, .34), dark)
    T.box((0, -.05, .24), (.60, .14, .03), brass)
    for s in (-1, 1):
        T.tube((s * .435, -.005, .05), (s * .435, -.005, 1.9), .013, brass, 10)
    T.tube((.50, .1, 1.0), (.56, -.02, 1.44), .012, brass, 10)
    T.ball((.565, -.03, 1.47), .045, T.mat("nball", COL["red"], .15), 20)
    T.done()
    g = len(M["house"])
    M["house"].append([])
    pics = ["cherry", "star", "clover", "shoe", "bomb", "coin", "env"]
    q = bpy.data.meshes.new("nq")
    q.from_pydata([(-.115, 0, -.165), (.115, 0, -.165), (.115, 0, .165), (-.115, 0, .165)], [], [(0, 1, 2, 3)])
    uv = q.uv_layers.new()
    for li, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[li].uv = c
    for i in range(3):
        n = pics[int(rng.integers(len(pics)))]
        m = M["pic"].get(n) or M["pic"].setdefault(n, glow("pic" + n, .55, art.path(n)))
        qq = q.copy()
        qq.materials.append(m)
        o = new_obj("npic", qq, T.root, ((i - 1) * .25, -.006, 1.25))
        M["house"][g].append((o, (1, .85, .65), 1.0))
    st = bpy.data.meshes.new("nstrip")
    st.from_pydata([(-.36, 0, -.07), (.36, 0, -.07), (.36, 0, .07), (-.36, 0, .07)], [], [(0, 1, 2, 3)])
    st.materials.append(M["bulbmat"])
    tone = [(1.0, .32, .10), (.10, .75, .70), (1.0, .10, .28), (1.0, .62, .16), (.35, .25, 1.0)][seed % 5]
    M["house"][g].append((new_obj("nstrip", st, T.root, (0, -.006, 1.62)), tone, 2.6))
    for k in range(26):
        z = .15 + k * .14 if k < 13 else .15 + (k - 13) * .14
        o = new_obj("nbulb", M["ball"], T.root, ((-1 if k < 13 else 1) * .435, -.03, z))
        o.scale = (.016,) * 3
        M["house"][g].append((o, (1, .60, .25), 9.0))
    l = bpy.data.lights.new("nl", "AREA")
    l.shape, l.size, l.size_y, l.color, l.energy = "RECTANGLE", .7, .7, tone, 9
    lo = new_obj(f"nl{g}", l, T.root, (0, -.10, 1.45))
    lo.rotation_euler = (math.radians(75), 0, 0)
    lo.visible_camera = lo.visible_glossy = False
    M["house_l"].append((lo, 9.0))


def arcade(S, M):
    # floor: worn checker tiles
    m = S.scan("concrete_floor_worn_001", 1.7, (1, 1, 1), .62, .5)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    src = b.inputs["Base Color"].links[0].from_socket
    ck, co, x = nt.nodes.new("ShaderNodeTexChecker"), nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeMix")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value = (0, 0, math.radians(45))
    mp.inputs["Location"].default_value = (.03, .02, .31)
    ck.inputs["Scale"].default_value = 2.9
    ck.inputs["Color1"].default_value, ck.inputs["Color2"].default_value = (1.25, 1.10, .86, 1), (.24, .045, .06, 1)
    x.data_type, x.blend_type = "RGBA", "MULTIPLY"
    x.inputs["Factor"].default_value = 1
    L = nt.links.new
    L(co.outputs["Object"], mp.inputs[0]); L(mp.outputs[0], ck.inputs["Vector"]); L(src, x.inputs["A"]); L(ck.outputs[0], x.inputs["B"]); L(x.outputs["Result"], b.inputs["Base Color"])
    S.quad([(-6, -7, 0), (6, -7, 0), (6, 6, 0), (-6, 6, 0)], m)
    wall = S.scan("painted_plaster_wall", 2.2, (.17, .045, .10), .9)
    wood = S.scan("american_walnut_veneer", 1.4, (.55, .34, .26), .7)
    S.box((0, 5.0, 1.8), (12, .2, 3.6), wall)
    S.box((0, 4.88, .5), (12, .06, 1.0), wood)
    for s in (-1, 1):
        S.box((s * 4.6, -.5, 1.8), (.2, 13, 3.6), wall)
        S.box((s * 4.48, -.5, .5), (.06, 13, 1.0), wood)
    S.box((0, -7, 1.8), (12, .2, 3.6), wall)
    ceil = S.mat("ceil", (.030, .014, .022), .6)
    S.box((0, -.5, 3.6), (12, 13, .1), ceil)
    for y in np.arange(-5.5, 5, 1.0):
        S.box((0, y, 3.50), (10, .12, .14), wood)
    bm = M["bulbmat"]
    for i, y in enumerate(np.arange(-5.5, 5, 1.0)):
        for j, x0 in enumerate(np.arange(-4.2, 4.3, .42)):
            o = new_obj("cbulb", M["ball"], None, (x0, y, 3.40))
            o.scale = (.022,) * 3
            M["ceil"].append((o, i, j))
    for k, (x0, y0, r, c) in enumerate(((-1.75, .55, 14, "teal"), (1.95, .75, -16, "coral"), (-2.75, .35, 26, "gold"), (3.05, .45, -28, "plum"),
                                         (-2.3, 3.6, 8, "red"), (-1.1, 3.9, 3, "blue"), (.2, 4.0, 0, "coral"), (1.4, 3.9, -4, "teal"), (2.6, 3.6, -8, "gold"),
                                         (-3.75, -1.3, 62, "coral"), (3.8, -1.2, -62, "teal"), (-3.8, -2.6, 78, "blue"), (3.85, -2.5, -78, "red"))):
        neighbour(S, M, x0, y0, r, c, k)
    # neon on the back wall
    def neon(pts, col, r=.022):
        cu = bpy.data.curves.new("neon", "CURVE")
        cu.dimensions, cu.bevel_depth = "3D", r
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for p, q in zip(sp.points, pts):
            p.co = (*q, 1)
        cu.materials.append(bm)
        M["neon"].append((new_obj("neon", cu), col))
    st = [(-2.6 + .52 * (1 if i % 2 == 0 else .42) * math.cos(-math.pi / 2 + math.pi * i / 5 + math.pi), 4.75, 2.75 + .52 * (1 if i % 2 == 0 else .42) * math.sin(-math.pi / 2 + math.pi * i / 5 + math.pi)) for i in range(11)]
    neon(st, (1.0, .55, .10))
    neon([(1.6, 4.75, 3.1), (2.5, 4.75, 3.1), (2.5, 4.75, 3.25), (3.0, 4.75, 2.85), (2.5, 4.75, 2.45), (2.5, 4.75, 2.6), (1.6, 4.75, 2.6), (1.6, 4.75, 3.1)], (.06, .9, .85))
    for s in (-1, 1):
        neon([(s * 4.4, -5, 2.75), (s * 4.4, 4.7, 2.75)], (1.0, .06, .32), .018)
        neon([(s * 4.4, -5, 2.62), (s * 4.4, 4.7, 2.62)], (.08, .55, 1.0), .012)
    # what people leave behind: envelopes, a bin that is already full, a stool
    S.model("metal_trash_can", (-1.36, -.30, 0), 20, .62)
    paper = {}
    for i, n in enumerate(("cream", "white", "pink")):
        paper[i] = S.mat("paper" + n, tuple(.8 * c for c in COL[n]), .7)
    env = card_mesh("env", .21, .145, .003)
    face = bpy.data.materials.new("envface")
    face.use_nodes = True
    M["envelope_mesh"] = env
    em = card_mat("letterface")
    rng = np.random.default_rng(4)
    spots = [(-1.36 + rng.normal(0, .05), -.30 + rng.normal(0, .05), .50 + .03 * i, rng.uniform(-50, 50), rng.uniform(0, 360)) for i in range(7)]
    for i in range(64):
        a, r = rng.uniform(math.pi * 1.02, math.pi * 1.98), .62 + abs(rng.normal(0, .75))
        spots.append((r * 1.25 * math.cos(a), r * math.sin(a) - .12, .004 + .0035 * (i % 5), rng.normal(0, 2.5), rng.uniform(0, 360)))
    for (x0, y0, z0, tilt, turn) in spots:
        o = new_obj("letter", env, None, (x0, y0, z0))
        o.rotation_euler = (math.radians(-90 + tilt), math.radians(rng.normal(0, 3)), math.radians(turn))
        for s in o.material_slots:
            s.link, s.material = "OBJECT", em
        M["letters"].append(o)


def tokens(M):
    """brass tokens with a raised tick, never money"""
    T = flap_places.Set(0)
    br = T.mat("token", (.86, .55, .16), .20, 1.0, .06)
    T.tube((0, 0, -.0035), (0, 0, .0035), .034, br, 40)
    T.tube((0, 0, -.0048), (0, 0, .0048), .034, br, 40, .034)
    vs, fs = [], []
    (mt, v, f) = next(iter(T.parts.values()))
    me = bpy.data.meshes.new("token")
    tick = [(-.018, 0), (-.012, .006), (-.005, -.001), (.013, .017), (.019, .011), (-.005, -.013)]
    v, f = list(v), list(f)
    for s in (-1, 1):
        k = len(v)
        v += [(x, y, s * .0048) for x, y in tick] + [(x, y, s * .0064) for x, y in tick]
        f += [tuple(k + 6 + i for i in (range(6) if s < 0 else reversed(range(6))))] + [(k + i, k + (i + 1) % 6, k + 6 + (i + 1) % 6, k + 6 + i) for i in range(6)]
    me.from_pydata(v, [], f)
    me.materials.append(br)
    me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(35))
    return me


def reply(M):
    """the answer: one real envelope with a green seal that comes out with the tokens"""
    o = new_obj("reply", card_mesh("reply", .34, .225, .012))
    for s in o.material_slots:
        s.link, s.material = "OBJECT", card_mat("replyface")
    M["reply"] = o


def light(M, name, at, to, size, color, spread=180):
    from mathutils import Vector
    d = bpy.data.lights.new(name, "AREA")
    d.shape, d.size, d.size_y, d.color, d.spread = "RECTANGLE", size[0], size[1], color, math.radians(spread)
    o = new_obj(name, d, None, at)
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    o.visible_camera = False
    o.visible_glossy = name not in ("tray", "gold", "key")
    M["lights"][name] = o


def build(spec=None, T=None):
    S = flap_places.Set(0)
    S.root.scale, S.root.location = (1, 1, 1), (0, 0, 0)
    M = {"mods": {}, "lights": {}, "bulbs": [], "house": [], "house_l": [], "neon": [], "ceil": [], "pic": {}, "letters": []}
    M["bulbmat"] = glow("bulb2", 1.0)
    X = flap_places.Set(0)
    X.ball((0, 0, 0), 1.0, M["bulbmat"], 10)
    (_, v, f) = next(iter(X.parts.values()))
    M["ball"] = bpy.data.meshes.new("ball")
    M["ball"].from_pydata(v, [], f)
    M["ball"].materials.append(M["bulbmat"])
    M["ball"].shade_smooth()
    machine(S, M)
    arcade(S, M)
    M["token_mesh"] = tokens(M)
    reply(M)
    light(M, "key", (-1.7, -2.3, 3.0), (0, 0, 1.35), (.5, .5), (1.0, .80, .58))
    light(M, "fill", (2.4, -2.0, 1.5), (0, 0, 1.3), (.8, 1.4), (.25, .72, .80))
    light(M, "rimr", (2.1, 1.4, 2.6), (.6, 0, 1.4), (.4, 1.0), (1.0, .16, .42))
    light(M, "riml", (-2.1, 1.4, 2.6), (-.6, 0, 1.4), (.4, 1.0), (.18, .55, 1.0))
    light(M, "alarm", (.0, -1.5, 3.1), (0, 0, 1.45), (.35, .35), (1.0, .035, .02))
    light(M, "gold", (0, -1.7, .75), (0, 0, 1.5), (1.2, .4), (1.0, .62, .20))
    light(M, "tray", (0, -.02, .64), (0, -.16, .36), (.6, .03), (1.0, .62, .25))
    S.done()
    return M
