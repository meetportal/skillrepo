"""The place: an old goods building cut open. Six floors are the six tiers, a lift runs through them,
S is the roof terrace with a hoarding of turning slats, F is the brick cellar. Metres, z up, camera on -y."""
import bpy, math, pathlib, random
import numpy as np
from mathutils import Vector, Euler, Matrix
C = pathlib.Path("/opt/work/cache"); PR = pathlib.Path("/opt/work/prints"); HERE = pathlib.Path(__file__).resolve().parent
H = 3.0; TIERS = "FDCBAS"
O = {}      # everything that moves or is switched, by name
LAMP = {}   # name -> (light data, full power)
GLOW = {}   # name -> (emission node, full strength)
rnd = random.Random(7)

def new_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; return m, n, m.node_tree.links, n["Principled BSDF"]
IMG = {}
def img(p, data=False):
    k = str(p)
    if k not in IMG:
        i = bpy.data.images.load(k); IMG[k] = i
        if data: i.colorspace_settings.name = "Non-Color"
    return IMG[k]
MATS = {}
def scan(key, tex, tint=(1, 1, 1), scale=.4, sat=.35, gain=1.6, rough=1.0, bump=.6, wear=.5, spec=.4, metal=0):
    """a photographed surface in box projection, painted in a colour, with stains so it never repeats"""
    if key in MATS: return MATS[key]
    m, n, l, b = new_mat(key); g = n.new("ShaderNodeNewGeometry"); mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale,) * 3; l.new(g.outputs["Position"], mp.inputs[0])
    if key.startswith("obj"): tc = n.new("ShaderNodeTexCoord"); l.new(tc.outputs["Object"], mp.inputs[0])
    def t(s, data):
        e = n.new("ShaderNodeTexImage"); e.image = img(C / "tex" / f"{tex}_{s}_2k.jpg", data); e.projection = "BOX"; e.projection_blend = .2; l.new(mp.outputs[0], e.inputs[0]); return e.outputs[0]
    hs = n.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = sat; hs.inputs["Value"].default_value = gain; l.new(t("diff", False), hs.inputs["Color"])
    mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1; l.new(hs.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1)
    nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = .9; nz.inputs["Detail"].default_value = 7; nz.inputs["Roughness"].default_value = .65; l.new(g.outputs["Position"], nz.inputs["Vector"])
    r = n.new("ShaderNodeMapRange"); r.inputs[1].default_value = .35; r.inputs[2].default_value = .7; r.inputs[3].default_value = 1 - wear; r.inputs[4].default_value = 1.12; l.new(nz.outputs[0], r.inputs[0])
    m2 = n.new("ShaderNodeMix"); m2.data_type = "RGBA"; m2.blend_type = "MULTIPLY"; m2.inputs[0].default_value = 1; l.new(mx.outputs[2], m2.inputs[6]); l.new(r.outputs[0], m2.inputs[7]); l.new(m2.outputs[2], b.inputs["Base Color"])
    rr = n.new("ShaderNodeMath"); rr.operation = "MULTIPLY"; rr.inputs[1].default_value = rough; l.new(t("rough", True), rr.inputs[0]); l.new(rr.outputs[0], b.inputs["Roughness"])
    bw = n.new("ShaderNodeRGBToBW"); l.new(hs.outputs[0], bw.inputs[0]); bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .02; l.new(bw.outputs[0], bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
    b.inputs["Metallic"].default_value = metal; b.inputs["Specular IOR Level"].default_value = spec; MATS[key] = m; return m
def paint(key, col, rough=.45, metal=0, emit=0, chip=0, coat=0, wob=.12):
    if key in MATS: return MATS[key]
    m, n, l, b = new_mat(key); b.inputs["Metallic"].default_value = metal; b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .15
    tc = n.new("ShaderNodeTexCoord"); nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 6; nz.inputs["Detail"].default_value = 8; l.new(tc.outputs["Object"], nz.inputs["Vector"])
    mr = n.new("ShaderNodeMapRange"); mr.inputs[1].default_value = .3; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = rough - wob; mr.inputs[4].default_value = rough + wob; l.new(nz.outputs[0], mr.inputs[0]); l.new(mr.outputs[0], b.inputs["Roughness"])
    cr = n.new("ShaderNodeMix"); cr.data_type = "RGBA"; l.new(nz.outputs[0], cr.inputs[0]); cr.inputs[6].default_value = (*[c * .72 for c in col], 1); cr.inputs[7].default_value = (*[min(1, c * 1.15) for c in col], 1); l.new(cr.outputs[2], b.inputs["Base Color"])
    if chip:      # painted on a wall: flakes away
        n2 = n.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 9; n2.inputs["Detail"].default_value = 10; n2.inputs["Roughness"].default_value = .75; g = n.new("ShaderNodeNewGeometry"); l.new(g.outputs["Position"], n2.inputs["Vector"])
        s = n.new("ShaderNodeMapRange"); s.inputs[1].default_value = .30 + chip * .12; s.inputs[2].default_value = .36 + chip * .12; l.new(n2.outputs[0], s.inputs[0]); l.new(s.outputs[0], b.inputs["Alpha"])
    if emit:
        b.inputs["Emission Color"].default_value = (*col, 1); b.inputs["Emission Strength"].default_value = emit; GLOW[key] = (b.inputs["Emission Strength"], emit)
    MATS[key] = m; return m
def printed(key, file, rough=.7, emit=0, bump=0):
    if key in MATS: return MATS[key]
    m, n, l, b = new_mat(key); t = n.new("ShaderNodeTexImage"); t.image = img(PR / file); t.interpolation = "Cubic"; l.new(t.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough; b.inputs["Specular IOR Level"].default_value = .3
    if emit: l.new(t.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emit; GLOW[key] = (b.inputs["Emission Strength"], emit)
    MATS[key] = m; return m

def mesh(name, v, f, mat, loc=(0, 0, 0), uv=None, parent=None, smooth=False, coll=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f); me.update()
    if uv:
        u = me.uv_layers.new(); [setattr(u.data[i], "uv", q) for i, q in enumerate(uv)]
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); ob.location = loc
    for q in (mat if isinstance(mat, (list, tuple)) else [mat]): me.materials.append(q)
    if smooth: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if parent: ob.parent = parent
    return ob
def bevel(ob, w=.02, seg=2):
    b = ob.modifiers.new("b", "BEVEL"); b.width = w; b.segments = seg; b.limit_method = "ANGLE"; ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons)); w = ob.modifiers.new("n", "WEIGHTED_NORMAL"); return ob
def box(c, s, mat, bv=0, parent=None, rot=None, name="box"):
    x, y, z = (q / 2 for q in s); v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    ob = mesh(name, v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, c, parent=parent)
    if rot: ob.rotation_euler = rot
    return bevel(ob, bv) if bv else ob
def cyl(a, b, r, mat, n=20, parent=None, r2=None, name="cyl"):
    a, b = Vector(a), Vector(b); d = b - a; q = d.to_track_quat("Z", "Y").to_matrix(); r2 = r if r2 is None else r2; v = []; f = []
    for k in range(n): t = 2 * math.pi * k / n; e = Vector((math.cos(t), math.sin(t), 0)); v += [a + q @ (e * r), b + q @ (e * r2)]
    f = [(2 * k, (2 * k + 2) % (2 * n), (2 * k + 3) % (2 * n), 2 * k + 1) for k in range(n)] + [tuple(range(0, 2 * n, 2))[::-1], tuple(range(1, 2 * n, 2))]
    ob = mesh(name, v, f, mat, parent=parent); ob.data.polygons.foreach_set("use_smooth", [len(p.vertices) == 4 for p in ob.data.polygons]); return ob
def tube(pts, r, mat, parent=None, name="tube", cyclic=False, n=3):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = n; s = cu.splines.new("POLY"); s.points.add(len(pts) - 1); s.use_cyclic_u = cyclic
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_smooth = True; ob = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(ob); cu.materials.append(mat)
    if parent: ob.parent = parent
    return ob
def empty(name, loc=(0, 0, 0)):
    ob = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(ob); ob.location = loc; O[name] = ob; return ob
FN = {}
def text(s, w, h, mat, loc, font="big", depth=0., bv=0, parent=None, rot=(math.pi / 2, 0, 0), name=None):
    """a word filled into w x h metres, centred on loc, facing the camera"""
    p = HERE / "fonts" / {"big": "BigShoulders-Bold.ttf", "fat": "EricaOne-Regular.ttf"}[font]
    if font not in FN: FN[font] = bpy.data.fonts.load(str(p))
    cu = bpy.data.curves.new("t", "FONT"); cu.body = s; cu.font = FN[font]; cu.resolution_u = 8; o = bpy.data.objects.new("t", cu); bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); co = np.array([v.co for v in me.vertices]); lo, hi = co.min(0), co.max(0); bpy.data.meshes.remove(me)
    k = h / (hi[1] - lo[1]); cu.size = k; cu.extrude = depth / 2; cu.bevel_depth = bv; cu.bevel_resolution = 2; cu.offset = -bv
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); co = np.array([v.co for v in me.vertices]); lo, hi = co.min(0), co.max(0)
    co -= (lo + hi) / 2; co[:, 0] *= w / (hi[0] - lo[0]); me.vertices.foreach_set("co", co.ravel()); me.materials.clear(); me.materials.append(mat); me.update()
    ob = bpy.data.objects.new(name or "text " + s, me); bpy.context.scene.collection.objects.link(ob); ob.location = loc; ob.rotation_euler = rot
    if parent: ob.parent = parent
    return ob
MODEL = {}
def model(k, loc, height=None, turn=0, tilt=(0, 0)):
    """a scanned object standing on loc; instances share their mesh"""
    if k not in MODEL:
        before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str(C / "models" / k / f"{k}.gltf")); new = [o for o in bpy.data.objects if o not in before]; bpy.context.view_layer.update(); parts = []
        for o in new:
            if o.type == "MESH":
                me = o.data.copy(); me.transform(o.matrix_world); parts.append(me)
        co = np.concatenate([np.array([v.co for v in m.vertices]) for m in parts]); [bpy.data.objects.remove(o) for o in new]; MODEL[k] = parts, co.min(0), co.max(0)
    parts, lo, hi = MODEL[k]; s = height / (hi[2] - lo[2]) if height else 1; c = Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]))
    M = Matrix.Translation(loc) @ Euler((tilt[0], tilt[1], turn)).to_matrix().to_4x4() @ Matrix.Scale(s, 4) @ Matrix.Translation(-c)
    for me in parts: o = bpy.data.objects.new(k, me); bpy.context.scene.collection.objects.link(o); o.matrix_world = M
def lamp(name, kind, loc, power, col, size=.3, aim=None, parent=None, spot=None):
    d = bpy.data.lights.new(name, kind); d.energy = power; d.color = col; o = bpy.data.objects.new(name, d); bpy.context.scene.collection.objects.link(o); o.location = loc
    if kind == "AREA": d.size = size
    elif kind == "SUN": d.angle = size
    else: d.shadow_soft_size = size
    if spot: d.spot_size = spot; d.spot_blend = .6
    if aim is not None: o.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    if parent: o.parent = parent
    LAMP.setdefault(name, []).append((d, power)); O.setdefault("lamp:" + name, o); return o

WARM = (1, .66, .34)
def envelope_mesh():
    w, d, h = .425, .3, .02; v = [(-w, -d, 0), (w, -d, 0), (w, d, 0), (-w, d, 0), (-w, -d, h), (w, -d, h), (w, d, h), (-w, d, h)]
    f = [(4, 5, 6, 7), (0, 3, 2, 1), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    uv = [(0, .5), (1, .5), (1, 1), (0, 1)] + [(0, 0), (0, .5), (1, .5), (1, 0)] + [(.3, .03), (.32, .03), (.32, .05), (.3, .05)] * 4; v = [(a, b, c - h / 2) for a, b, c in v]; return v, f, uv
def envelopes(n, name="env"):
    v, f, uv = envelope_mesh(); base = [mesh(f"{name}m{i}", v, f, printed(f"env{i}", f"env{i}.png", .8), uv=uv).data for i in range(4)]
    for i in range(4): bpy.data.objects.remove(bpy.data.objects[f"{name}m{i}"])
    out = []
    for i in range(n): o = bpy.data.objects.new(f"{name}{i}", base[rnd.choice((0, 0, 1, 2, 3))]); bpy.context.scene.collection.objects.link(o); out.append(o)
    return out
def sheet(name, file, w, h, curl=.12, parent=None):
    nx, ny = 14, 18; v = []; uv = []
    for j in range(ny + 1):
        for i in range(nx + 1): a, b = i / nx - .5, j / ny - .5; v.append((a * w, curl * (b * b * 1.6 - .1 + .5 * a * b) + .03 * math.sin(a * 5), b * h))
    f = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    for q in f: uv += [(q[0] % (nx + 1) / nx, q[0] // (nx + 1) / ny), (q[1] % (nx + 1) / nx, q[1] // (nx + 1) / ny), (q[2] % (nx + 1) / nx, q[2] // (nx + 1) / ny), (q[3] % (nx + 1) / nx, q[3] // (nx + 1) / ny)]
    ob = mesh(name, v, f, printed(file, file, .75), uv=uv, smooth=True, parent=parent); O[name] = ob; return ob

def building():
    brick = scan("brick", "red_brick_03", (.8, .7, .66), .42, .8, .9, wear=.55); slab = scan("slab", "concrete_floor_worn_001", (.92, .88, .8), .33, .2, 1.3); floor = scan("floor", "concrete_floor_worn_001", (.8, .76, .7), .3, .4, 1.2)
    trim = scan("trim", "worn_plaster_wall", (.95, .9, .78), .5, .2, 1.4); steel = paint("steel", (.05, .06, .065), .42, .7); brass = paint("brass", (.83, .56, .2), .26, 1)
    pl = [("red_brick_03", (.55, .45, .43)), ("red_plaster_weathered", (.78, .3, .18)), ("damaged_plaster", (.92, .5, .56)), ("painted_plaster_wall", (.12, .36, .75)), ("worn_plaster_wall", (.08, .56, .47)), ("yellow_plaster", (1, .62, .1))]
    ink = [paint("let0", (.85, .05, .03), .3, coat=.6, emit=0.02), paint("let1", (.95, .82, .6), .35, coat=.5), paint("let2", (.42, .04, .1), .35, coat=.5), paint("let3", (1, .76, .16), .35, coat=.5), paint("let4", (.97, .93, .82), .35, coat=.5), paint("let5", (.72, .05, .08), .28, coat=.8)]
    for i, l in enumerate(TIERS):
        z = i * H; tex, tint = pl[i]; wall = scan(f"wall{i}", tex, tint, .36, .25 if i else .8, 1.75 if i else .75, wear=.45, bump=.5)
        top = i == 5
        box((-3.2, .55, z + 1.5), (2.9, .5, 3), wall); text(l, 1.75, 2.1, ink[i], (-3.22, .2, z + 1.42), "fat", .2, .025)      # letter bay
        box((-3.2, .26, z + .12), (2.9, .16, .22), trim, .02)
        if not top:
            box((3.2, 3.9, z + 1.5), (2.9, .3, 3), wall); box((4.72, 2, z + 1.5), (.24, 4, 3), wall); box((-1.86, 2, z + 1.5), (.2, 3.4, 3), brick); box((1.86, 2.2, z + 1.5), (.2, 3.4, 3), wall)
            box((0, 3.7, z + 1.5), (3.6, .3, 3), brick)
        box((3.2, 1.9, z - .12), (3.0, 4.2, .3), slab); box((-3.2, 1.9, z - .12), (3.0, 4.2, .3), slab)
        for x, w in ((-3.2, 3.02), (3.2, 3.02)): box((x, -.1, z - .1), (w, .34, .36), trim, .03); box((x, -.18, z + .1), (w + .06, .42, .07), trim, .02)
        for x in (-4.72, -1.72, 1.72, 4.72): box((x, .02, z + 1.5), (.26, .5, 2.72), trim, .03) if not top or x in (-4.72, -1.72) else None
        if not top:      # room lamp and letter lamp
            cyl((3.2, 1.4, z + 2.75), (3.2, 1.4, z + 2.25), .012, steel); cyl((3.2, 1.4, z + 2.05), (3.2, 1.4, z + 2.3), .26, paint("shade", (.05, .18, .15), .3, coat=.5), 28, r2=.05)
            b = paint(f"bulb{i}", (1, .72, .4) if i else (1, .3, .15), .3, emit=30.); s = cyl((3.2, 1.4, z + 1.99), (3.2, 1.4, z + 2.1), .07, b, 16)
            lamp(f"room{i}", "POINT", (3.2, 1.2, z + 1.88), 120, WARM if i else (1, .35, .2), .09)
        cyl((-3.2, .3, z + 2.86), (-3.2, -.42, z + 2.9), .02, steel); cyl((-3.2, -.42, z + 2.72), (-3.2, -.42, z + 2.92), .17, paint("shade", (.05, .18, .15), .3), 24, r2=.05)
        lamp(f"room{i}", "SPOT", (-3.2, -.45, z + 2.7), 190 if i else 110, WARM if i else (1, .2, .1), .08, aim=(-3.2, .4, z + .9), spot=2.3)
        lamp("shaft", "AREA", (0, -.6, z + 2.6), 60, (.8, .86, 1), .8, aim=(0, 3.5, z + 1.2))
    for x in (-1.6, 1.6):
        box((x, 1.5, 9), (.07, .1, 18.6), steel); [box((x, 1.66, z), (.2, .3, .08), steel) for z in np.arange(1.5, 18, 1.5)]
    # neighbours and street
    nb = [scan("nb0", "worn_plaster_wall", (.62, .5, .42), .3, .3, 1.3), scan("nb1", "damaged_plaster", (.3, .45, .55), .3, .3, 1.4)]
    for s in (-1, 1):
        box((s * 8.4, 2.6, 7.2), (7, 4.6, 14.6), nb[s > 0])
        for k in range(5):
            for q in (0, 1): box((s * (6.4 + q * 2.4), .28, 1.6 + k * 2.9), (1.15, .12, 1.7), paint("shut" + str(s), (.06, .2, .2) if s < 0 else (.33, .12, .07), .5), .02); box((s * (6.4 + q * 2.4), .2, .68 + k * 2.9), (1.5, .3, .1), trim, .02)
    box((0, -8, -.35), (60, 17, .3), scan("street", "concrete_floor_worn_001", (.55, .5, .46), .22, .3, 1)); box((0, 1.7, -.16), (3.6, 4, .3), floor)
    haze = [paint(f"far{k}", c, .9) for k, c in enumerate(((.42, .33, .33), (.5, .4, .36), (.36, .32, .38), (.55, .46, .4)))]
    dark = paint("farwin", (.24, .22, .29), .3); lit = paint("farlit", (1, .62, .25), .4, emit=2.5); V, Fc, Mi = [], [], []
    for k in range(70):
        y = rnd.uniform(16, 95); x = rnd.uniform(-1, 1) * (12 + y * .55); h = rnd.uniform(8, 15) + y * .05; w = rnd.uniform(4, 9); m = rnd.choice(haze); box((x, y, h / 2 - 2), (w, 6, h), m); box((x, y, h - 1.9), (w + .5, 6.4, .25), m)
        nx = int(w // 1.5)
        for a in range(nx):
            for b in range(5):
                if rnd.random() < .82: X = x - w / 2 + (a + .5) * w / nx; Z = h - 3.6 - b * 2.1; i0 = len(V); V += [(X - .34, y - 3.03, Z - .55), (X + .34, y - 3.03, Z - .55), (X + .34, y - 3.03, Z + .55), (X - .34, y - 3.03, Z + .55)]; Fc.append((i0, i0 + 1, i0 + 2, i0 + 3)); Mi.append(int(rnd.random() < .22))
        box((x + w * .2, y - 1, h - 1.4), (w * .3, 2, 1.8), m)
        if k % 2: cyl((x - w * .25, y - 1, h - 2), (x - w * .25, y - 1, h - .4), .8, haze[2], 14)
    ob = mesh("farwindows", V, Fc, [dark, lit]); ob.data.polygons.foreach_set("material_index", Mi)
    # rooms: things that stand there, each floor its own trade
    def put(k, x, y, i, *a, **q): model(k, (x, y, i * H + .035), *a, **q)
    put("wooden_barrels_01", 3.4, 2.9, 0, 1.1, .4); put("metal_trash_can", 2.3, 1.2, 0, .8, .2); put("compost_bags", 4.0, 1.4, 0, .5, 1.); put("cement_bag", 2.5, 2.6, 0, .35, .3)
    put("old_military_crate", 3.5, 2.8, 1, .75, .1); put("cardboard_box_01", 2.5, 1.5, 1, .6, .5); put("wooden_ladder", 4.3, 3.2, 1, 2.1, .2); put("cardboard_box_01", 3.3, 1.7, 1, .5, -.4); put("wicker_basket_01", 4.1, 1.2, 1, .5)
    put("steel_frame_shelves_01", 3.3, 3.3, 2, 2.0, 0); put("wooden_crate_01", 2.5, 1.3, 2, .6, .3); put("wooden_stool_01", 4.0, 1.4, 2, .6, .3); put("wooden_crate_02", 3.5, 1.8, 2, .5, -.2)
    put("metal_tool_chest", 2.7, 3.0, 3, 1.1, 0); put("plastic_monobloc_chair_01", 4.0, 1.6, 3, .85, -.5); put("vintage_suitcase", 2.6, 1.3, 3, .55, .3); put("wooden_crate_01", 3.7, 3.0, 3, .7, .1)
    put("painted_wooden_bench", 3.3, 2.9, 4, .85, 0); put("potted_plant_01", 4.2, 1.5, 4, 1.2, 0); put("brass_pot_01", 2.6, 1.3, 4, .45, 0); put("wicker_basket_01", 3.4, 1.3, 4, .5, .6)
    put("potted_plant_04", 2.6, 1.2, 5, 1.0, .3); put("planter_pot_clay", 4.3, .9, 5, .55); put("potted_plant_01", 4.1, 2.4, 5, 1.35, 1); put("wooden_stool_01", 3.4, 1.5, 5, .55, .3)
    # terrace parapet, bunting, bulbs
    for k in range(12): box((2.0 + k * .235, .0, 15.42), (.1, .12, .62), trim, .02)
    box((3.25, .0, 15.78), (2.95, .24, .12), trim, .02); box((1.86, .0, 15.5), (.24, .3, .95), trim, .02); box((4.72, .0, 15.5), (.24, .3, .95), trim, .02)
    # headframe with its wheel
    for x in (-1.6, 1.6):
        for y in (.5, 2.3): cyl((x, y, 15), (x * .55, 1.4, 19.05), .07, steel, 12)
    box((0, 1.4, 19.05), (2.2, .3, .22), steel, .02)
    w = empty("wheel", (0, 1.4, 18.55)); tube([(math.cos(a) * .46, 0, math.sin(a) * .46) for a in np.linspace(0, 2 * math.pi, 49)[:-1]], .05, brass, w, cyclic=True)
    for k in range(5): a = k * math.pi * .4; cyl((0, 0, 0), (math.cos(a) * .46, 0, math.sin(a) * .46), .03, brass, 10, w)
    cyl((0, -.12, 0), (0, .12, 0), .09, brass, 20, w)

def blank(key):
    m = MATS[key]; n, l = m.node_tree.nodes, m.node_tree.links; t = n["Image Texture"]; mx = n.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.inputs[0].default_value = 0; l.new(t.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.012, .11, .12, 1); l.new(mx.outputs[2], n["Principled BSDF"].inputs["Base Color"]); O["blank:" + key] = mx.inputs[0]
def hoarding():
    steel = MATS["steel"]; W, Hh, N, z0, y = 7.2, 5.76, 24, 19.6, 3.4; p = W / N; r = p / math.sqrt(3) * .985; mats = [printed(f"board{k}", f"board{k}.png", .85) for k in range(3)] + [paint("slatend", (.1, .1, .1), .5)]
    [blank(f"board{k}") for k in range(3)]
    for i in range(N):
        v = []; uv = []
        for z in (0, Hh): v += [(r * math.sin(a), -r * math.cos(a), z) for a in (-math.pi / 3, math.pi / 3, math.pi)]
        f = [(0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5), (2, 1, 0), (3, 4, 5)]
        for k in range(3): uv += [(i / N, 0), ((i + 1) / N, 0), ((i + 1) / N, 1), (i / N, 1)]
        uv += [(0, 0)] * 6; ob = mesh(f"slat{i}", v, f, mats, (-W / 2 + p * (i + .5), y, z0), uv=uv); O[f"slat{i}"] = ob
        for k, q in enumerate(ob.data.polygons): q.material_index = min(k, 3)
    for x in (-W / 2 - .14, W / 2 + .14): box((x, y, z0 + Hh / 2), (.2, .5, Hh + .6), MATS["trimred"] if "trimred" in MATS else paint("trimred", (.62, .05, .06), .35, coat=.5), .02)
    for z in (z0 - .16, z0 + Hh + .16): box((0, y, z), (W + .54, .54, .24), paint("trimred", (.62, .05, .06), .35, coat=.5), .02)
    box((0, y + .32, z0 + Hh / 2), (W, .06, Hh), paint("backing", (.03, .05, .05), .8))      # no sky between the slats
    for x in (-3.2, -1.1, 1.1, 3.2): cyl((x, y + .1, 15), (x, y + .1, z0), .08, steel, 12); cyl((x, y + 2.4, 15), (x, y + .2, z0 + Hh * .7), .06, steel, 10)
    for x in (-2.8, -.95, .95, 2.8):
        cyl((x, y, z0 + Hh + .3), (x, y - 1.3, z0 + Hh + .75), .03, steel, 10); cyl((x, y - 1.3, z0 + Hh + .5), (x, y - 1.3, z0 + Hh + .8), .22, MATS["shade"], 20, r2=.06)
        lamp("board", "SPOT", (x, y - 1.35, z0 + Hh + .45), 420, (1, .85, .62), .1, aim=(x, y, z0 + 2.2), spot=2.2)
    b = paint("fest", (1, .7, .35), .3, emit=26.)      # festoon in front of the terrace
    for k in range(3):
        a, c = Vector((-4.7, -.2 + k * .1, 19.0 + .1 * k)), Vector((4.7, 0, 18.6)); pts = [a.lerp(c, t) - Vector((0, 0, (1.0 + .3 * k) * 4 * t * (1 - t) * .5)) for t in np.linspace(0, 1, 40)]
        if k == 0: tube(pts, .012, steel); [cyl(p, p - Vector((0, 0, .1)), .045, b, 10) for p in pts[1:-1:2]]
    cols = [paint(f"flag{k}", c, .7) for k, c in enumerate(((.9, .3, .05), (.95, .7, .08), (.08, .5, .42), (.72, .06, .2)))]
    a, c = Vector((-4.9, -.5, 14.86)), Vector((4.9, -.5, 14.86))
    for k in range(34):
        t = (k + .5) / 34; p = a.lerp(c, t) - Vector((0, 0, .35 * (4 * t * (1 - t)))); e = empty(f"flag{k}", p); mesh("f", [(-.12, 0, 0), (.12, 0, 0), (0, 0, -.3)], [(0, 1, 2)], cols[k % 4], parent=e)
    tube([a.lerp(c, t) - Vector((0, 0, .35 * (4 * t * (1 - t)))) for t in np.linspace(0, 1, 40)], .01, steel)

def cage():
    e = empty("cage"); g = scan("obj cage", "green_metal_rust", (.55, .95, .78), .6, .5, 1.3, wear=.3); brass = MATS["brass"]; pl = scan("obj plank", "brown_planks_05", (1, .85, .7), .5, .8, 1.1)
    box((0, 1.4, -.06), (2.96, 2.3, .12), pl, .01, e); box((0, .24, -.1), (3.0, .08, .26), paint("lip", (.98, .68, .08), .35, coat=.5), .015, e)
    for k in range(10): mesh("chev", [(-1.4 + k * .29, 0, -.12), (-1.27 + k * .29, 0, -.12), (-1.15 + k * .29, 0, .12), (-1.28 + k * .29, 0, .12)], [(0, 1, 2, 3)], paint("lip2", (.6, .04, .06), .35, coat=.5), (0, .196, -.1), parent=e)
    for x in (-1.42, 1.42):
        for y in (.32, 2.45): box((x, y, 1.35), (.1, .1, 2.7), g, .012, e)
        box((x, 1.4, 2.7), (.12, 2.3, .14), g, .012, e); [box((x, 1.4, z), (.05, 2.1, .05), g, 0, e) for z in (.5, 1.0)]
    for y in (.32, 2.45): box((0, y, 2.7), (2.94, .12, .16), g, .012, e)
    for k in range(13): cyl((-1.32 + k * .22, 2.45, 0), (-1.32 + k * .22, 2.45, 2.66), .014, brass, 8, e)
    box((0, 1.4, 2.82), (.5, .3, .22), brass, .02, e); cyl((0, 1.4, 2.72), (0, 1.4, 2.6), .1, paint("cagebulb", (1, .75, .42), .3, emit=26.), 18, e); lamp("cage", "POINT", (0, .9, 2.5), 60, WARM, .1, parent=e)
    c = cyl((0, 0, 0), (0, 0, 1), .035, paint("cable", (.16, .13, .1), .5, .5), 12, name="cable"); O["cable"] = c
def rope_band(e, x0, x1, z0, z1, y, mat): tube([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], .03, mat, e, cyclic=True)
def bundle():
    """the whole list, tied up: columns of envelopes, two ropes, one board"""
    e = empty("bundle"); jute = scan("obj jute", "fabric_pattern_05", (.6, .42, .22), 3, .5, 1) if (C / "tex/fabric_pattern_05_diff_2k.jpg").exists() else paint("jute", (.5, .33, .16), .9)
    for x in (-.87, .0, .87): tube([(x, .33, .0), (x, 2.0, .0), (x, 2.0, 2.02), (x, .33, 2.02)], .028, jute, e, cyclic=True)
    b = empty("listboard"); b.parent = e; b.location = (0, .24, 1.05); wood = scan("obj board", "wood_planks_grey", (.55, .12, .08), .8, .1, 1.6, wear=.2)
    box((0, 0, 0), (2.5, .06, 1.42), wood, .02, b); text("POORI", 2.2, .56, paint("cream", (1, .93, .75), .5, chip=.25), (0, -.04, .33), "big", .012, parent=b); text("LIST", 2.2, .56, MATS["cream"], (0, -.04, -.33), "big", .012, parent=b)
def trunk():
    e = empty("trunk"); blue = scan("obj enamel", "red_plaster_weathered", (.5, .02, .05), .5, .1, 1.7, rough=.55, wear=.25, spec=.6, bump=.15); br = MATS["brass"]
    box((0, 0, .8), (2.6, 1.3, 1.5), blue, .05, e)
    n = 14; v = []; 
    for x in (-1.32, 1.32): v += [(x, -.68 * math.cos(a), 1.56 + .34 * math.sin(a)) for a in np.linspace(0, math.pi, n)]
    lid = mesh("lid", v, [(k, k + n, k + n + 1, k + 1) for k in range(n - 1)] + [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1)), (0, n - 1, 2 * n - 1, n)], blue, parent=e); lid.data.polygons.foreach_set('use_smooth', [len(q.vertices) == 4 and i < n - 1 for i, q in enumerate(lid.data.polygons)]); lid.modifiers.new('e', 'EDGE_SPLIT').split_angle = .6
    for x in (-1.24, 1.24): box((x, 0, .8), (.16, 1.36, 1.56), br, .02, e); tube([(x, -.69 * math.cos(a), 1.56 + .35 * math.sin(a)) for a in np.linspace(0, math.pi, 20)], .05, br, e)
    for z in (.1, 1.5): box((0, -.655, z), (2.6, .06, .13), br, .015, e)
    for x in (-1.24, 1.24):
        for z in (.1, 1.5): cyl((x, -.66, z), (x, -.74, z), .05, br, 14, e)
    text("MAIN", 2.06, .56, br, (0, -.68, 1.12), "big", .05, .008, e); text("DOMAIN", 2.06, .56, br, (0, -.68, .47), "big", .05, .008, e)
    for x in (-.8, .8): box((x, 0, .025), (.3, 1.1, .05), br, 0, e)
def houses():
    """three small shops, each an address of its own, each on its own rope"""
    cols = [(.03, .42, .44), (.96, .52, .04), (.72, .06, .3)]; br = MATS["brass"]; cream = paint("cream", (1, .93, .75), .5)
    for i, c in enumerate(cols):
        e = empty(f"post{i}"); m = scan(f"obj house{i}", "painted_plaster_wall", c, .8, .2, 1.8, wear=.3, bump=.3); tin = scan(f"obj tin{i}", "green_metal_rust", [(.9, .5, .3), (.35, .75, .7), (.95, .75, .3)][i], .7, .2, 1.5, wear=.3); q = scan("obj plank", "brown_planks_05", (1, .85, .7), .5, .8, 1.1)
        box((0, 0, -.05), (1.02, 1.0, .1), q, .015, e); W = .88
        for x in (-W / 2 + .03, W / 2 - .03): box((x, 0, .6), (.06, .74, 1.2), m, .01, e)
        box((0, .36, .6), (W, .05, 1.2), m, 0, e); box((0, -.36, .19), (W, .05, .38), m, .01, e); box((0, -.36, 1.08), (W, .05, .24), m, .01, e)
        box((0, -.42, .4), (W + .04, .2, .05), br, .012, e)      # counter
        w = paint(f"window{i}", (1, .60, .24), .4, emit=.9); box((0, .30, .67), (W - .12, .04, .54), w, 0, e)
        v_, f_, uv_ = envelope_mesh()
        for k in range(3): q_ = mesh("post", v_, f_, printed(f"env{k}", f"env{k}.png", .8), (-.24 + .23 * k, .12 - .05 * k, .55), uv=uv_, parent=e); q_.rotation_euler = (1.25, 0, (-.12, .1, -.05)[k]); q_.scale = (.52,) * 3
        for k in range(8):      # awning
            x = -.47 + k * .1343; mesh("aw", [(x, -.38, 1.13), (x + .1343, -.38, 1.13), (x + .1343, -.72, .93), (x, -.72, .93), (x + .1343, -.73, .84), (x + .067, -.735, .80), (x, -.73, .84)], [(0, 3, 2, 1), (3, 6, 5, 4, 2)], cream if k % 2 else paint(f"aw{i}", c, .6), parent=e)
        v = [(-.56, -.5, 1.16), (.56, -.5, 1.16), (.56, .5, 1.16), (-.56, .5, 1.16), (-.56, 0, 1.62), (.56, 0, 1.62)]; mesh("roof", v, [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (0, 3, 2, 1)], tin, parent=e)
        for k in range(12): x = -.55 + k * .1; cyl((x, -.5, 1.17), (x, 0, 1.63), .016, tin, 8, e)
        cyl((-.58, 0, 1.63), (.58, 0, 1.63), .03, br, 12, e); cyl((0, 0, 1.6), (0, 0, 1.8), .05, br, 14, e)
        lamp(f"post{i}", "POINT", (0, -.1, .8), 16, WARM, .1, parent=e)
        O[f"cable{i}"] = cyl((0, 0, 0), (0, 0, 1), .022, MATS["cable"], 10, name=f"cable{i}")
def dial():
    e = Vector((50, 0, 10)); wall = MATS["wall3"]; box(e + Vector((0, .3, 0)), (8, .2, 10), wall)
    n = 72; br = MATS["brass"]; uv = [(.5 + .5 * math.cos(2 * math.pi * k / n), .5 + .5 * math.sin(2 * math.pi * k / n)) for k in range(n)]
    box(e + Vector((0, .1, -.02)), (2.36, .2, 1.72), MATS["obj enamel"], .06)
    mesh("face", [(-1.08, 0, -.72), (1.08, 0, -.72), (1.08, 0, .72), (-1.08, 0, .72)], [(0, 1, 2, 3)], printed("dial", "dial.png", .4), e + Vector((0, -.012, 0)), uv=[(0, .1), (1, .1), (1, .1 + 2 / 3), (0, .1 + 2 / 3)])
    for a, b in (((-1.12, 0, -.76), (1.12, 0, -.76)), ((-1.12, 0, .76), (1.12, 0, .76)), ((-1.12, 0, -.76), (-1.12, 0, .76)), ((1.12, 0, -.76), (1.12, 0, .76))): cyl(e + Vector(a) + Vector((0, -.03, 0)), e + Vector(b) + Vector((0, -.03, 0)), .055, br, 16)
    # texture row 1340 of 2000 -> height
    pz = -.72 + (((1 - 1340 / 2000) - .1) / (2 / 3)) * 1.44; nd = empty("needle", e + Vector((0, -.09, pz))); red = paint("needle", (.75, .03, .03), .25, coat=.8)
    mesh("n", [(-.18, 0, -.05), (-.18, 0, .05), (.48, 0, .035), (.48, 0, .09), (.68, 0, 0), (.48, 0, -.09), (.48, 0, -.035)] + [(-.18, .03, -.05), (-.18, .03, .05), (.48, .03, .035), (.48, .03, .09), (.68, .03, 0), (.48, .03, -.09), (.48, .03, -.035)], [(0, 1, 2, 3, 4, 5, 6)[::-1]] + [(k, (k + 1) % 7, (k + 1) % 7 + 7, k + 7) for k in range(7)], red, parent=nd)
    cyl((0, -.05, 0), (0, .08, 0), .1, br, 32, nd); O["dialcentre"] = e
    lamp("dial", "AREA", e + Vector((-1.6, -2.2, 2.2)), 150, (1, .8, .55), .5, aim=e); lamp("dialred", "AREA", e + Vector((1.8, -1.6, -1.4)), 120, (1, .05, .02), .6, aim=e)
def fray():
    """the rope from very near: seven strands, each lets go on its own"""
    e = Vector((80, 0, 18)); m = scan("obj strand", "brown_planks_05", (.62, .5, .36), 9, .3, 1.5, bump=.35); R = random.Random(2)
    for s in range(7):
        for half in (-1, 1):
            pts = []; curl = []; a0 = s * 2 * math.pi / 6; rad = .062 if s < 6 else 0; dx, dy = R.uniform(-1, 1), R.uniform(-1, .3); q = math.hypot(dx, dy) or 1; dx /= q; dy /= q; L = R.uniform(.35, .75)
            for k in range(61):
                z = half * (k / 60 * 1.6 - .012); a = a0 + z * 7; p = Vector((rad * math.cos(a), rad * math.sin(a), z)); pts.append(p); g = max(0, 1 - abs(z) / L) ** 1.7; curl.append(p + Vector((dx * .42 * g, dy * .42 * g, half * (.16 + .3 * g * g))))
            for g_ in range(4):      # hairs of the strand
                off = [Vector((.022 * math.cos(g_ * 1.57 + half * k * .5), .022 * math.sin(g_ * 1.57 + half * k * .5), 0)) for k in range(61)]
                ob = tube([p + o for p, o in zip(pts, off)], .021, m, name="st", n=2); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob)
                mo = bpy.data.objects.new(f"strand{s}{half}{g_}", me); bpy.context.scene.collection.objects.link(mo); mo.location = e; mo.shape_key_add(name="B"); sk = mo.shape_key_add(name="c"); n = len(me.vertices) // 61
                sp = 1 + .5 * R.random()
                for i, v in enumerate(me.vertices):
                    k = min(60, int(round(abs(v.co.z) / 1.6 * 60))); sk.data[i].co = v.co + (curl[k] - pts[k]) * sp
                me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); O[f"strand{s}{half}{g_}"] = mo
def signs():
    """words painted on the walls"""
    m = paint("spamword", (1., .045, .02), .5, emit=.35, chip=.2); o = text("SPAM", 3.05, 1.5, m, (0, 3.5, 4.85), "fat", .02); O["spam"] = o
def build():
    s = bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    building(); hoarding(); cage(); bundle(); trunk(); houses(); dial(); fray(); signs()
    O["env"] = envelopes(270); O["fly"] = envelopes(26, "fly")
    for k in range(7): sheet(f"inv{k}", "invoice.png", 1.0, 1.3, .1)
    sheet("reply", "reply.png", 1.72, 1.26, .08)
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links; bg = n["Background"]; t = n.new("ShaderNodeTexEnvironment"); t.image = img(C / "hdri/sky2k.hdr"); mp = n.new("ShaderNodeMapping"); tc = n.new("ShaderNodeTexCoord"); l.new(tc.outputs["Generated"], mp.inputs[0]); l.new(mp.outputs[0], t.inputs[0])
    gm = n.new("ShaderNodeMix"); gm.data_type = "RGBA"; gm.blend_type = "MULTIPLY"; gm.inputs[0].default_value = 1; l.new(t.outputs[0], gm.inputs[6]); l.new(gm.outputs[2], bg.inputs[0]); O["skytint"] = gm.inputs[7]; O["sky"] = bg.inputs[1]; O["skyrot"] = mp.inputs["Rotation"]
    lamp("sun", "SUN", (-10, -14, 20), 4.0, (1, .74, .45), .02, aim=(0, 0, 8.5)); lamp("fill", "AREA", (4, -20, 12), 2600, (.6, .74, 1), 9, aim=(0, 0, 9))
    c = bpy.data.cameras.new("cam"); o = bpy.data.objects.new("cam", c); s.collection.objects.link(o); s.camera = o; c.sensor_fit = "HORIZONTAL"; c.sensor_width = 36; c.clip_end = 500; c.dof.use_dof = True; O["cam"] = o
    return O
