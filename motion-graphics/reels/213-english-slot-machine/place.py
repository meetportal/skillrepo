"""A roadside diner in the desert, low morning sun through blinds from the left. Cream, mint, coral and chrome.
Metres, floor z 0, the machine stands at the origin with its front at y 0 and looks to -y. `build(S)` adds set and lamps to the open Blender scene.
Lamp groups: sun, sky (soft light from the windows), outside (the road behind the glass), pendants, alarm (red, from the right)."""
import math, os
from pathlib import Path
import numpy as np
import sys
import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))

import slot_places, slot_setup
ASSETS = slot_setup.CACHE                                 # Poly Haven files, all CC0
MODELS = ["bar_chair_round_01", "CashRegister_01", "potted_plant_01", "tea_set_01"]


def mat(name, color, rough=.4, metal=0., coat=0., noise=0., scale=3., bump=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal; b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .06
    if noise or bump:
        t = nt.nodes.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value, t.inputs["Detail"].default_value = scale, 7
        c = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(c.outputs["Object"], t.inputs["Vector"])
        r = nt.nodes.new("ShaderNodeMapRange")
        for k, v in (("From Min", .3), ("From Max", .7), ("To Min", max(.03, rough-noise)), ("To Max", rough+noise)): r.inputs[k].default_value = v
        nt.links.new(t.outputs[0], r.inputs["Value"]); nt.links.new(r.outputs[0], b.inputs["Roughness"])
        if bump:
            q = nt.nodes.new("ShaderNodeBump"); q.inputs["Strength"].default_value, q.inputs["Distance"].default_value = bump, .004
            nt.links.new(t.outputs[0], q.inputs["Height"]); nt.links.new(q.outputs[0], b.inputs["Normal"])
    return m


def glow(name, color, power, group):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); m["group"] = group
    e, o = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeOutputMaterial")
    e.inputs[0].default_value, e.inputs[1].default_value = (*color, 1), power; nt.links.new(e.outputs[0], o.inputs[0]); return m


def put(o, m):
    o.data.materials.clear(); o.data.materials.append(m)
    if "group" in m:
        o.lightgroup = slot_places.group(m["group"]); o.visible_diffuse = o.visible_shadow = False; m.cycles.emission_sampling = "NONE"
    return o


def box(x0, x1, y0, y1, z0, z1, m, bev=.004, rot=None):
    me = bpy.data.meshes.new("box"); hx, hy, hz = (x1-x0)/2, (y1-y0)/2, (z1-z0)/2
    v = [(sx*hx, sy*hy, sz*hz) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    me.from_pydata(v, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    o = bpy.data.objects.new("box", me); bpy.context.scene.collection.objects.link(o); o.location = ((x0+x1)/2, (y0+y1)/2, (z0+z1)/2)
    if rot: o.rotation_euler = rot
    if bev:
        b = o.modifiers.new("b", "BEVEL"); b.width, b.segments = min(bev, hx*.9, hy*.9, hz*.9), 3; b.limit_method = "ANGLE"
        me.shade_smooth(); b.harden_normals = True
    return put(o, m)


def lathe(prof, m, at=(0, 0, 0), n=72):
    """prof: (radius, height) from bottom to top"""
    v = [(r*math.cos(2*math.pi*i/n), r*math.sin(2*math.pi*i/n), z) for r, z in prof for i in range(n)]
    f = [(k*n+i, k*n+(i+1) % n, (k+1)*n+(i+1) % n, (k+1)*n+i) for k in range(len(prof)-1) for i in range(n)]
    f += [tuple(range(n))[::-1], tuple((len(prof)-1)*n+i for i in range(n))]
    me = bpy.data.meshes.new("lathe"); me.from_pydata(v, [], f); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(40))
    o = bpy.data.objects.new("lathe", me); bpy.context.scene.collection.objects.link(o); o.location = at; return put(o, m)


def model(name, at, rot=0., scale=1.):
    p = ASSETS/"models"/name/f"{name}.gltf"
    if not p.exists(): print("missing", p); return []
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str(p)); new = [o for o in bpy.data.objects if o not in old]
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e)
    for o in new:
        if o.parent is None: o.parent = e
    e.location, e.rotation_euler, e.scale = at, (0, 0, rot), (scale,)*3; return e


def tiles(a, b, size=.305):
    """checker of waxed vinyl tiles, every tile a little different, thin dark joints"""
    m = mat("floor", (1, 1, 1), .22, noise=.10, scale=5, bump=.05); nt = m.node_tree; L = nt.links.new; bs = nt.nodes["Principled BSDF"]
    c = nt.nodes.new("ShaderNodeTexCoord"); s = nt.nodes.new("ShaderNodeMapping"); s.inputs["Scale"].default_value = (1/size,)*3; L(c.outputs["Object"], s.inputs[0])
    ck = nt.nodes.new("ShaderNodeTexChecker"); ck.inputs["Scale"].default_value = 1; ck.inputs["Color1"].default_value, ck.inputs["Color2"].default_value = (*a, 1), (*b, 1)
    off = nt.nodes.new("ShaderNodeVectorMath"); off.inputs[1].default_value = (0, 0, .5); L(s.outputs[0], off.inputs[0]); L(off.outputs[0], ck.inputs[0])
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value, n.inputs["Detail"].default_value = 9, 9; L(c.outputs["Object"], n.inputs[0])
    r = nt.nodes.new("ShaderNodeMapRange"); r.inputs["From Min"].default_value, r.inputs["From Max"].default_value, r.inputs["To Min"].default_value = .3, .7, .72; L(n.outputs[0], r.inputs[0])
    fr = nt.nodes.new("ShaderNodeVectorMath"); fr.operation = "FRACTION"; L(s.outputs[0], fr.inputs[0])
    sp = nt.nodes.new("ShaderNodeSeparateXYZ"); L(fr.outputs[0], sp.inputs[0]); prev = r.outputs[0]
    for k in (0, 1):
        g = nt.nodes.new("ShaderNodeMath"); g.operation = "PINGPONG"; g.inputs[1].default_value = .5; L(sp.outputs[k], g.inputs[0])
        q = nt.nodes.new("ShaderNodeMapRange"); q.inputs["From Min"].default_value, q.inputs["From Max"].default_value, q.inputs["To Min"].default_value = .002, .007, .25; L(g.outputs[0], q.inputs[0])
        w = nt.nodes.new("ShaderNodeMath"); w.operation = "MULTIPLY"; L(prev, w.inputs[0]); L(q.outputs[0], w.inputs[1]); prev = w.outputs[0]
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type, mx.blend_type = "RGBA", "MULTIPLY"; mx.inputs["Factor"].default_value = 1
    cc = nt.nodes.new("ShaderNodeCombineColor"); [L(prev, cc.inputs[i]) for i in range(3)]
    L(ck.outputs[0], mx.inputs["A"]); L(cc.outputs[0], mx.inputs["B"]); L(mx.outputs["Result"], bs.inputs["Base Color"]); return m


def wall_tiles(name, col, size=(.15, .075)):
    m = mat(name, col, .13, coat=.3); nt = m.node_tree; L = nt.links.new; b = nt.nodes["Principled BSDF"]
    c = nt.nodes.new("ShaderNodeTexCoord"); s = nt.nodes.new("ShaderNodeSeparateXYZ"); k = nt.nodes.new("ShaderNodeCombineXYZ"); a = nt.nodes.new("ShaderNodeMath")
    L(c.outputs["Object"], s.inputs[0]); L(s.outputs[0], a.inputs[0]); L(s.outputs[1], a.inputs[1]); L(a.outputs[0], k.inputs[0]); L(s.outputs[2], k.inputs[1])
    t = nt.nodes.new("ShaderNodeTexBrick"); t.inputs["Scale"].default_value = 1; t.inputs["Brick Width"].default_value, t.inputs["Row Height"].default_value = size
    t.inputs["Mortar Size"].default_value, t.inputs["Mortar Smooth"].default_value = .0016, .4
    t.inputs["Color1"].default_value, t.inputs["Color2"].default_value, t.inputs["Mortar"].default_value = (*col, 1), (*[x*.86 for x in col], 1), (.42, .38, .32, 1)
    L(k.outputs[0], t.inputs[0]); L(t.outputs[0], b.inputs["Base Color"])
    q = nt.nodes.new("ShaderNodeBump"); q.invert = True; q.inputs["Distance"].default_value = .002; L(t.outputs[1], q.inputs["Height"]); L(q.outputs[0], b.inputs["Normal"]); return m


def bare_deck():
    """no buttons: the five small stacks need the deck"""
    import slot_machine as sm
    if hasattr(sm.Machine, "_deck_full"): return
    sm.Machine._deck_full = sm.Machine._deck
    def deck(self, K, m):
        self._deck_full(K, m)
        for o in [o for o in self.parts["deck"].children if o.name.startswith("button")]: bpy.data.objects.remove(o)
    sm.Machine._deck = deck


def build(S, spec=None):
    slot_setup.ensure([], MODELS, [("goegap_road", "2k")]); bare_deck()
    import coins, slot_machine; slot_machine.token_mesh = lambda maps=None: coins.token()
    cream, mint, coral = (.74, .62, .43), (.20, .47, .38), (.66, .13, .075)
    chrome = mat("chrome_set", (.80, .80, .79), .10, 1, noise=.05, scale=20)
    floor = tiles((.62, .55, .42), (.075, .20, .165))
    paint, mintp = mat("paint", cream, .55, noise=.1, bump=.1, scale=30), wall_tiles("tile_mint", mint)
    vinyl = mat("vinyl", coral, .30, noise=.1, scale=40, bump=.12); formica = mat("formica", (.78, .72, .58), .16, coat=.4, noise=.05)
    dark = mat("dark", (.035, .03, .028), .5); wood = mat("walnut", (.12, .055, .025), .35, coat=.3, noise=.1)
    box(-5, 5, -7, 2, -.05, 0, floor, 0)
    Y = .80                                                 # back wall, two wide windows with a tiled pier behind the machine
    zs, zt = .92, 2.30
    box(-5, 5, Y, Y+.16, 0, zs, mintp, 0); box(-5, 5, Y, Y+.16, zt, 3.0, paint, 0); box(-.62, .62, Y, Y+.16, zs, zt, mintp, 0)
    for z in (zs, 1.0, zt): box(-5, 5, Y-.03, Y+.02, z-.014, z+.014, chrome, .006)
    for x in (-3.2, 3.2): box(x-.06, x+.06, Y-.02, Y+.16, zs, zt, chrome, .01)
    for a, b in ((-5, -.62), (.62, 5)):
        box(a, b, Y-.09, Y+.16, zs-.035, zs, formica, .008)
    im = bpy.data.images.load(str(ASSETS/"hdri/goegap_road_2k.hdr"))   # the road outside, seen through both windows
    m = bpy.data.materials.new("outside"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); m["group"] = "outside"
    e, o, t, u, mp = [nt.nodes.new("ShaderNode"+k) for k in ("Emission", "OutputMaterial", "TexImage", "TexCoord", "Mapping")]
    t.image = im; t.interpolation = "Cubic"; mp.inputs["Location"].default_value = (.075, .39, 0); mp.inputs["Scale"].default_value = (.75, .30, 1)
    nt.links.new(u.outputs["UV"], mp.inputs[0]); nt.links.new(mp.outputs[0], t.inputs[0]); nt.links.new(t.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], o.inputs[0]); e.inputs[1].default_value = .55
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 9, 3.0), rotation=(math.pi/2, 0, 0)); p = bpy.context.object; p.scale = (60, 11, 1); put(p, m)
    for a, b in ((-3.1, -.72), (.72, 3.1)):                 # half drawn blinds
        for i in range(13): box(a, b, Y-.075, Y-.03, zt-.03-i*.036, zt-.028-i*.036, formica, 0, (math.radians(-28), 0, 0))
        box(a, b, Y-.08, Y-.03, zt-.51, zt-.495, chrome, .004)
        for x in (a+.3, b-.3): box(x-.002, x+.002, Y-.056, Y-.052, zt-.5, zt, dark, 0)
    # left wall with the big window the sun comes through; its slats draw the stripes
    X = -2.6
    box(X-.16, X, -7, Y, 0, .55, mintp, 0); box(X-.16, X, -7, Y, 2.55, 3, paint, 0)
    for y in (-7, -4.6, -3.0, -1.0, .35): box(X-.16, X, y, y+.14, .55, 2.55, chrome, .01)
    for i in range(29): box(X-.10, X-.03, -4.5, .33, .60+i*.069, .6025+i*.069, formica, 0, (0, math.radians(20), 0))
    # booths under the left window
    for y in (-.35, -1.75, -3.2):
        box(X+.03, X+1.02, y-.09, y+.09, .12, 1.02, vinyl, .05); box(X+.03, X+1.02, y-.42, y+.42, .32, .48, vinyl, .05); box(X+.03, X+1.02, y-.36, y+.36, .0, .32, dark, .01)
        for i in range(6): box(X+.10+i*.155, X+.105+i*.155, y-.094, y+.094, .5, .99, dark, 0)
        box(X+.02, X+1.03, y-.035, y+.035, 1.01, 1.035, chrome, .01)
    for y in (-1.05, -2.47):
        box(X+.03, X+1.0, y-.30, y+.30, .735, .77, formica, .008); box(X+.03, X+1.004, y-.304, y+.304, .742, .762, chrome, .006); lathe([(.2, 0), (.2, .015), (.035, .03), (.035, .73), (.12, .735)], chrome, (X+.55, y, 0))
        lathe([(.028, 0), (.03, .10), (.018, .13), (.018, .145)], mat("sugar", (.85, .82, .75), .2, coat=1), (X+.18, y, .77)); lathe([(.024, 0), (.026, .11), (.012, .15)], mat("ketchup", (.55, .03, .02), .2, coat=1), (X+.28, y+.05, .77))
    # counter on the right with stools, shelf wall, pendants
    box(1.75, 2.35, -6.5, .25, .08, .98, mintp, .01); box(1.68, 2.42, -6.5, .30, .98, 1.02, formica, .012); box(1.674, 2.426, -6.5, .306, .985, 1.013, chrome, .006)
    for z in (.30, .34, .38, .86): box(1.735, 1.76, -6.5, .262, z-.008, z+.008, chrome, .005)
    for y in (-.45, -1.2, -1.95, -2.7, -3.5):
        lathe([(.20, 0), (.20, .02), (.05, .05), (.035, .10), (.035, .66), (.09, .69)], chrome, (1.36, y, 0)); lathe([(.17, .69), (.185, .70), (.185, .735), (.17, .745)], chrome, (1.36, y, 0)); lathe([(.168, .74), (.182, .765), (.175, .80), (.13, .815), (.02, .82)], vinyl, (1.36, y, 0))
    box(3.2, 3.36, -7, Y, 0, 3, paint, 0)
    for z in (1.35, 1.75, 2.1): box(2.92, 3.2, -4, .3, z-.012, z+.012, wood, .004)
    rng = np.random.default_rng(3); pots = [mat(f"pot{i}", c, .15, coat=.6) for i, c in enumerate([(.75, .70, .58), (.20, .47, .38), (.62, .13, .08), (.80, .50, .12)])]
    for z in (1.362, 1.762, 2.112):
        y = .15
        while y > -3.9:
            r, h = rng.uniform(.03, .055), rng.uniform(.08, .22); lathe([(r*.8, 0), (r, h*.15), (r, h*.8), (r*.6, h)], pots[rng.integers(4)], (3.06, y, z), 32); y -= rng.uniform(.13, .24)
    bulb = glow("pendant", (1, .62, .28), 28, "pendants")
    for x, y in ((2.0, -.4), (2.0, -1.7), (2.0, -3.0), (-1.95, -1.05), (-1.95, -2.47)):
        lathe([(.17, 0), (.165, .04), (.10, .12), (.035, .17), (.03, .22)], mat("shade", coral, .2, coat=.6), (x, y, 1.98)); lathe([(.05, 0), (.06, .03), (.03, .07)], bulb, (x, y, 1.985), 24); box(x-.004, x+.004, y-.004, y+.004, 2.2, 3, dark, 0)
        S.light("pendants", (x, y, 1.97), (x, y, 0), 14, (1, .66, .34), .2, mirror=False)
    model("CashRegister_01", (2.05, -.55, 1.02), math.radians(-90)); model("potted_plant_01", (-1.12, .42, 0), 1, 1.); model("tea_set_01", (2.02, -1.5, 1.02), 1)
    box(-5, 5, -7, 2, 3.0, 3.05, paint, 0)
    # pedestal for the stack, right beside the machine
    lathe([(.17, 0), (.17, .018), (.05, .045), (.028, .08), (.028, .89), (.07, .90)], chrome, (-.64, -.30, 0)); lathe([(.098, .90), (.105, .905), (.105, .925), (.098, .93)], wood, (-.64, -.30, 0), 96)
    # light
    d = np.array([-.80, -.52, .27]); S.light("sun", tuple(d*8+np.array([0, 0, 1.2])), (0, 0, 1.2), 9, (1, .74, .46), kind="SUN", soft=.7)
    S.light("sky", (X+.05, -2.1, 1.6), (0, -1.4, 1.1), 55, (.72, .86, 1), (4.6, 1.8)); S.light("sky", (0, -6.4, 2.4), (0, 0, 1.2), 70, (1, .93, .82), (5, 1.6), mirror=False)
    S.light("sky", (2.2, Y-.1, 1.7), (1.5, -3, .6), 25, (.8, .9, 1), (2.4, 1.2))
    S.light("alarm", (1.9, -1.9, 2.3), (-.1, 0, 1.1), 55, (1, .035, .015), (.5, .5))
    S.light("spot", (-1.0, -.80, 2.7), (-.62, -.32, .95), 19, (1, .80, .52), .22, spread=24)      # finds the stack when the sun is gone
    S.neighbours = []
