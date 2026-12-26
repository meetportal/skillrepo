"""The attic bedroom of film B, plain bpy. Metres, desk top z = 0, window behind the desk (y = 0.42), bed behind the camera."""
import math, pathlib
import bpy, numpy as np
from mathutils import Vector
CACHE = pathlib.Path(__file__).resolve().parents[2] / "out/vnote/cache"
GROUPS = {}                                                   # name -> [("light", obj, energy) | ("mat", socket, strength)]


def surf(name, scan=None, scale=1., tint=(1, 1, 1), color=(.5, .5, .5), rough=None, bump=1., metal=0., coat=0., sheen=0., rot=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Metallic"].default_value = metal; b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .12
    b.inputs["Sheen Weight"].default_value = sheen
    if scan is None:
        b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = .5 if rough is None else rough
        return m
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); nt.links.new(tc.outputs["Object"], mp.inputs[0])
    mp.inputs["Scale"].default_value = (1 / scale,) * 3; mp.inputs["Rotation"].default_value = (0, 0, rot)

    def img(kind, cs):
        n = nt.nodes.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(str(CACHE / f"tex/{scan}_{kind}.jpg"), check_existing=True)
        n.image.colorspace_settings.name = cs; n.projection = "BOX"; n.projection_blend = .15; nt.links.new(mp.outputs[0], n.inputs[0]); return n
    d = img("diff", "sRGB"); mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1
    nt.links.new(d.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1); nt.links.new(mx.outputs[2], b.inputs["Base Color"])
    r = img("rough", "Non-Color")
    if rough is None: nt.links.new(r.outputs[0], b.inputs["Roughness"])
    else:
        mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs[3].default_value = rough * .7; mr.inputs[4].default_value = rough * 1.35
        nt.links.new(r.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], b.inputs["Roughness"])
    bw = nt.nodes.new("ShaderNodeBump"); bw.inputs["Strength"].default_value = .35 * bump; bw.inputs["Distance"].default_value = .004
    nt.links.new(d.outputs[0], bw.inputs["Height"]); nt.links.new(bw.outputs[0], b.inputs["Normal"])
    return m


def emit(name, color, power, group, image=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new("ShaderNodeEmission"); o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], o.inputs[0])
    e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = power
    if image:                                                 # clear apart from its own light, so that night and dawn can lie on top of each other
        a = nt.nodes.new("ShaderNodeAddShader"); c = nt.nodes.new("ShaderNodeBsdfTransparent"); nt.links.new(e.outputs[0], a.inputs[0]); nt.links.new(c.outputs[0], a.inputs[1]); nt.links.new(a.outputs[0], o.inputs[0])
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(str(image)); t.extension = "EXTEND"; nt.links.new(t.outputs[0], e.inputs[0])
    GROUPS.setdefault(group, []).append(("mat", m.name, power)); m["g"] = group; return m


def add(me, name, mat, loc=(0, 0, 0), rot=(0, 0, 0), smooth=False, bevel=0., seg=3):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    if mat: me.materials.append(mat)
    if smooth: me.shade_smooth()
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = seg; b.limit_method = "ANGLE"; me.shade_smooth()
    return o


def box(name, c, s, mat, rot=(0, 0, 0), bevel=.004):
    x, y, z = (v / 2 for v in s); me = bpy.data.meshes.new(name)
    v = [(a * x, b * y, d * z) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]
    me.from_pydata(v, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    return add(me, name, mat, c, rot, bevel=bevel)


def grid(name, fn, nu, nv, mat, thick=0., loc=(0, 0, 0), rot=(0, 0, 0)):
    v = [fn(i / (nu - 1), j / (nv - 1)) for j in range(nv) for i in range(nu)]
    f = [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu - 1)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); o = add(me, name, mat, loc, rot, True)
    if thick: o.modifiers.new("s", "SOLIDIFY").thickness = thick
    return o


def lathe(name, prof, mat, loc, n=72):
    def p(u, w):
        k = w * (len(prof) - 1); i = min(int(k), len(prof) - 2); t = k - i
        r, z = (prof[i][q] * (1 - t) + prof[i + 1][q] * t for q in (0, 1)); return r * math.cos(u * math.tau), r * math.sin(u * math.tau), z
    return grid(name, p, n, (len(prof) - 1) * 4 + 1, mat, loc=loc)


def tube(name, pts, r, mat):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.resolution_u = 10
    s = cu.splines.new("BEZIER"); s.bezier_points.add(len(pts) - 1)
    for b, p in zip(s.bezier_points, pts): b.co = p; b.handle_left_type = b.handle_right_type = "AUTO"
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o); cu.materials.append(mat); return o


def model(name, loc, rz=0., s=1., only=None):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str(CACHE / f"models/{name}/{name}.gltf"))
    new = [o for o in bpy.data.objects if o not in before]; e = bpy.data.objects.new(name + "_at", None); bpy.context.collection.objects.link(e)
    for o in new:
        if only and not any(k in o.name for k in only): bpy.data.objects.remove(o); continue
        if o.parent is None: o.parent = e
    e.location = loc; e.rotation_euler = (0, 0, rz); e.scale = (s,) * 3; return e


def lamp(group, kind, loc, to, power, color, size=.2, size_y=None, spot=None):
    l = bpy.data.lights.new(group, kind); o = bpy.data.objects.new(group + "_l", l); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); l.energy = power; l.color = color
    if kind == "AREA": l.shape = "RECTANGLE"; l.size = size; l.size_y = size_y or size
    elif kind == "SUN": l.angle = size
    else: l.shadow_soft_size = size
    if spot: l.spot_size = spot; l.spot_blend = .6
    o.visible_camera = False; GROUPS.setdefault(group, []).append(("light", o.name, power)); return o


def fold_noise(x, y, seed):
    """ridged, bent noise: the folds of a slept-in cover"""
    rng = np.random.default_rng(seed); z = np.zeros_like(x)
    wx = x + .10 * np.sin(3.1 * y + 1) + .06 * np.sin(6.3 * x + 4 * y); wy = y + .10 * np.sin(2.7 * x + 2) + .05 * np.sin(5.1 * y - 5 * x)
    for k, a in ((3.2, 1), (5.5, .62), (9.5, .34), (17, .14)):
        for _ in range(3):
            th = rng.uniform(-.9, .9); ph = rng.uniform(0, 6.28); w = np.sin((wx * math.sin(th) + wy * math.cos(th)) * k + ph + 1.4 * np.sin(wx * k * .35 + ph * 2))
            z += a * (1 - np.abs(w)) ** 2.2 * (.5 + .5 * np.sin(wx * 2.3 + wy * 1.7 + ph * 3))
    return z


def duvet_mesh(mat):
    nu, nv = 420, 330; u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv))
    a = -1.62 + 2.74 * u; b = -3.02 + 1.75 * v                # flat cloth, then bent over the bed's edges
    def bend(p, e, sgn):
        o = np.maximum(sgn * (p - e), 0); r = .10; an = np.minimum(o / r, math.pi / 2)
        return np.where(o > 0, e + sgn * (r * np.sin(an) + .10 * np.maximum(o - r * math.pi / 2, 0)), p), r * (1 - np.cos(an)) + np.maximum(o - r * math.pi / 2, 0)
    x, d1 = bend(a, -1.20, -1); x2, d2 = bend(x, .70, 1); y, d3 = bend(b, -1.80, 1)
    n = fold_noise(a, b, 4); z = -.165 + .040 * n - np.maximum(np.maximum(d1, d2), d3)
    y = y + (d3 > .1) * .02 * n; lip = np.clip((v - .0) / .05, 0, 1); z -= .05 * (1 - lip) ** 2
    pts = np.stack([x2, y, z], -1)
    return grid("duvet", lambda p, q: tuple(pts[round(q * (nv - 1)), round(p * (nu - 1))]), nu, nv, mat, .02)


def room(outside, phone=True, mark=lambda m: m):
    walnut = surf("walnut", "black_walnut_veneer_02", .8, (.95, .80, .70), rough=.27, coat=.25, rot=math.pi / 2)
    wall = surf("wall", "painted_plaster_wall", 1.6, (.30, .42, .46), rough=.8, bump=.8)
    white = surf("paint", "painted_plaster_wall", .7, (1.0, .95, .86), rough=.42, bump=.4)
    beam = surf("beam", "walnut_veneer", 1.1, (.75, .6, .5), rough=.6)
    linen = surf("linen", "rough_linen", .35, (.95, .88, .78), rough=.9, sheen=.3); floor = surf("floor", "wooden_floor_02", 1.6, (.75, .62, .5), rough=.45)
    brass = surf("brass", color=(.75, .50, .22), rough=.25, metal=1); black = surf("black", color=(.015, .016, .02), rough=.35)
    # desk
    top = walnut.copy(); top.name = "desktop"; mark(top)
    box("desk", (0, -.05, -.02), (1.72, .82, .04), top, bevel=.006)
    for x in (-.8, .8):
        for y in (-.4, .3): box("leg", (x, y, -.39), (.05, .05, .70), walnut)
    box("apron", (0, -.4, -.09), (1.6, .02, .10), walnut)
    # window wall: opening x +-0.62, z 0.10 to 1.24
    for c, s in (((-1.31, .52, .40), (1.38, .20, 2.4)), ((1.31, .52, .40), (1.38, .20, 2.4)), ((0, .52, -.34), (1.24, .20, .88)), ((0, .52, 1.48), (1.24, .20, .48))):
        box("wall", c, s, wall, bevel=0)
    box("sill", (0, .46, .095), (1.40, .26, .03), white, bevel=.008)
    for x in (-.59, .59): box("frame", (x, .55, .67), (.06, .07, 1.14), white, bevel=.008)
    for z, h in ((.14, .06), (1.21, .06), (1.0, .035)): box("frame", (0, .55, z), (1.14, .06, h), white, bevel=.006)
    box("handle", (.565, .505, .60), (.018, .02, .11), brass, bevel=.006)
    # sloped ceiling with beams
    box("slope", (0, -.72, 2.02), (4.2, 3.1, .06), wall, rot=(math.radians(-24), 0, 0), bevel=0)
    for x in (-1.05, 0, 1.05): box("beam", (x, -.74, 1.94), (.12, 3.0, .13), beam, rot=(math.radians(-24), 0, 0), bevel=.012)
    box("top", (0, -3., 2.62), (4.2, 1.9, .06), wall, bevel=0)
    for x in (-1.75, 1.75): box("side", (x, -1.6, .85), (.1, 4.4, 3.6), wall, bevel=0)
    box("back", (0, -3.75, .85), (4.2, .1, 3.6), wall, bevel=0); box("floor", (0, -1.6, -.80), (4.2, 4.6, .1), floor, bevel=0)
    # curtains
    for sgn in (-1, 1):
        def cur(u, v, sg=sgn):
            x = sg * (.64 + u * .34); return x, .385 + .028 * math.sin(u * 34 + sg) * (.5 + .5 * v) + .01 * math.sin(u * 71 + v * 3), 1.36 - v * (1.33 if sg < 0 else 1.31)
        grid("curtain", cur, 130, 24, linen, .003)
    tube("rod", [(-1.1, .37, 1.37), (0, .37, 1.37), (1.1, .37, 1.37)], .009, brass)
    # things on desk and sill
    model("desk_lamp_arm_01", (-.63, .10, .0), math.radians(155), .72)
    lamp("lamp", "SPOT", (-.52, -.03, .50), (-.36, -.10, 0), 26, (1, .56, .24), .035, spot=2.3)
    lamp("lamp", "POINT", (-.52, -.03, .46), (0, 0, 0), 2.2, (1, .55, .24), .05)
    model("book_encyclopedia_set_01", (.50, .16, 0), math.radians(-8), .8)
    model("potted_plant_04", (.44, .45, .11), .4, .85); model("ceramic_vase_02", (-.45, .46, .11), .4, .55)
    model("round_spectacles", (.40, -.26, .012), math.radians(200), .9)
    mug = surf("mug", color=(.62, .20, .11), rough=.28, coat=.4); k = 1.
    lathe("mug", [(0, .004), (.034, .002), (.040, .010), (.041, .05), (.042, .092), (.040, .095), (.038, .092), (.036, .02), (.0, .014)], mug, (.36, .02, 0))
    tube("ear", [(.400, .02, .075), (.432, .02, .070), (.434, .02, .035), (.400, .02, .024)], .0055, mug)
    lathe("tea", [(0, .078), (.0385, .078)], surf("tea", color=(.10, .03, .01), rough=.05), (.36, .02, 0))
    page = surf("page", color=(.80, .74, .62), rough=.85); box("book", (-.47, -.20, .009), (.15, .21, .018), surf("cover", color=(.05, .11, .13), rough=.5), (0, 0, .3), .003)
    box("page", (-.468, -.198, .012), (.144, .204, .017), page, (0, 0, .3), .001)
    tube("pencil", [(-.53, -.23, .025), (-.41, -.15, .025)], .0035, surf("pencil", color=(.75, .35, .05), rough=.4))
    tube("cable", [(.012, -.225, .004), (.07, -.262, .004), (.20, -.21, .004), (.24, -.08, .004), (.23, .10, .004), (.34, .30, .004)], .0022, surf("cable", color=(.7, .68, .64), rough=.5))
    # bed at the back, seen in the reverse view and lying view
    bed = box("bed", (-.25, -2.65, -.42), (2.0, 1.75, .40), surf("matt", color=(.6, .56, .5), rough=.9), bevel=.08)
    box("head", (-.25, -3.60, .02), (2.1, .06, 1.1), beam, bevel=.02); box("rail", (-.25, -2.65, -.62), (2.1, 1.85, .14), beam, bevel=.02)
    duvet = surf("duvet", "waffle_pique_cotton", .5, (.42, .52, .62), rough=.95, sheen=.4)
    duvet_mesh(duvet)
    model("throw_pillows_01", (-.35, -3.25, -.21), math.radians(180), 1.0)
    model("hanging_picture_frame_02", (1.68, -1.2, .75), math.radians(-90), 1.1)
    rng = np.random.default_rng(3); bulb = emit("bulb", (1, .50, .18), 60, "fairy")
    pts = [(-1.6 + 3.2 * i / 60, -3.66, 1.15 - .22 * abs(math.sin(i / 60 * math.pi * 3)) + .02 * rng.standard_normal()) for i in range(61)]
    tube("wire", pts[::2], .0018, black)
    for p in pts[::2]: lathe("bulb", [(0, -.012), (.008, -.008), (.010, 0), (.007, .008), (0, .012)], bulb, p, 10)
    lamp("fairy", "AREA", (0, -3.4, 1.05), (0, -2.2, -.3), 9, (1, .52, .22), 2.6, .3)
    # outside
    for n, pw in (("night", 1.0), ("dawn", 1.0)):
        me = bpy.data.meshes.new(n); me.from_pydata([(-9, 0, -6), (9, 0, -6), (9, 0, 6), (-9, 0, 6)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new()
        for l, c in zip(uv.data, ((0, 0), (1, 0), (1, 1), (0, 1))): l.uv = c
        o = add(me, "out_" + n, emit("out_" + n, (1, 1, 1), pw, n, pathlib.Path(outside) / f"outside_{n}.hdr"), (0, 9 + (n == "dawn") * .02, 1.2))
        o.visible_diffuse = o.visible_shadow = False
    lamp("night", "AREA", (0, .75, .95), (0, -1.2, -.1), 9, (.24, .42, 1.0), 1.1, .9); lamp("night", "SPOT", (1.6, 2.6, .5), (-.2, -.5, .25), 40, (1, .42, .12), .05, spot=.7)
    lamp("dawn", "AREA", (0, .75, .95), (0, -1.2, -.1), 26, (1, .72, .58), 1.1, .9)
    lamp("sun", "SUN", (1.0, 3, .95), (0, 0, .10), 9, (1, .62, .30), .012)
    lamp("rain", "AREA", (0, .50, .66), (0, -.4, .0), 3.0, (1, .70, .36), .5, .5)
    if phone: make_phone((0, -.14, 0), math.radians(6), black)


def make_phone(loc, rz, black):
    w, h, d = .076, .160, .0085
    b = box("phone", (loc[0], loc[1], d / 2), (w, h, d), surf("steel", color=(.10, .11, .13), rough=.25, metal=1), (0, 0, rz), .0035)
    box("glass", (loc[0], loc[1], d + .0002), (w - .004, h - .004, .0008), surf("glassb", color=(.004, .004, .006), rough=.04, coat=1), (0, 0, rz), .0003)


def mix(state):
    for g in ("night", "dawn"):
        if "out_" + g in bpy.data.objects: bpy.data.objects["out_" + g].hide_render = state.get(g, 0) == 0
    for g, items in GROUPS.items():
        k = state.get(g, 0)
        for kind, o, p in items:
            if kind == "light": q = bpy.data.objects[o]; q.data.energy = p * k; q.hide_render = k == 0
            else: next(n for n in bpy.data.materials[o].node_tree.nodes if n.type == "EMISSION").inputs[1].default_value = p * k


def camera(eye, at, fov, f=None, ap=0.):
    c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); bpy.context.collection.objects.link(o); o.location = eye
    o.rotation_euler = (Vector(at) - Vector(eye)).to_track_quat("-Z", "Y").to_euler(); c.sensor_fit = "VERTICAL"; c.angle = math.radians(fov); c.clip_start = .005
    if ap: c.dof.use_dof = True; c.dof.focus_distance = f or (Vector(at) - Vector(eye)).length; c.dof.aperture_fstop = c.lens / ap
    bpy.context.scene.camera = o; return o
