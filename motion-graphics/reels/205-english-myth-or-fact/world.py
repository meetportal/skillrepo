"""Film B: a daylight test hall. Blender builders in real metres; the press stands at the origin and looks to -y."""
import math, os, random
import bpy, bmesh
from mathutils import Matrix, Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CACHE = os.path.join(ROOT, "out/verdict")
V = Vector
_m = {}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _m.clear(); _mesh.clear()


def mat(name, color, rough=.5, metal=0., tex=None, scale=1., bump=.25, coat=0., noise=.12, emit=0., sss=0., tint=1., dirt=0.):
    """Principled surface. tex: Poly Haven scan, box mapped in metres; noise breaks up colour and gloss so nothing is flat."""
    if name in _m: return _m[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; N, L = n.nodes, n.links
    b = N["Principled BSDF"]; b.inputs["Metallic"].default_value = metal; b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .12
    co = N.new("ShaderNodeTexCoord"); src = co.outputs["Object"]
    rgb = N.new("ShaderNodeRGB"); rgb.outputs[0].default_value = (*color, 1); col = rgb.outputs[0]
    def mix(a, bb, f, mode="MULTIPLY"):
        x = N.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = mode; x.clamp_result = False
        if hasattr(f, "is_output"): L.new(f, x.inputs[0])
        else: x.inputs[0].default_value = f
        for s, k in ((a, 6), (bb, 7)):
            if hasattr(s, "is_output"): L.new(s, x.inputs[k])
            else: x.inputs[k].default_value = (*s, 1)
        return x.outputs[2]
    if tex:
        geo = N.new("ShaderNodeNewGeometry"); mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1 / scale,) * 3
        L.new(geo.outputs["Position"], mp.inputs[0])
        def im(s, nc):
            p = f"{CACHE}/tex/{tex}_{s}.jpg"
            if not os.path.exists(p): return None
            t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(p, check_existing=True); t.projection = "BOX"; t.projection_blend = .1
            if nc: t.image.colorspace_settings.name = "Non-Color"
            L.new(mp.outputs[0], t.inputs[0]); return t.outputs[0]
        col = mix(im("diff", 0), col, tint)
        r = im("rough", 1)
        if r:
            ma = N.new("ShaderNodeMath"); ma.operation = "MULTIPLY"; ma.inputs[1].default_value = rough * 2; L.new(r, ma.inputs[0]); L.new(ma.outputs[0], b.inputs["Roughness"])
        nr = im("nor", 1)
        if nr and bump:
            rg = N.new("ShaderNodeRGBToBW"); L.new(nr, rg.inputs[0]); bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .01
            L.new(rg.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], b.inputs["Normal"])
    if noise:
        t = N.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = 2.3; t.inputs["Detail"].default_value = 6; L.new(src, t.inputs["Vector"])
        mr = N.new("ShaderNodeMapRange"); mr.inputs[1].default_value = .3; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = 1 - noise * 2; mr.inputs[4].default_value = 1 + noise * .6
        L.new(t.outputs[0], mr.inputs[0]); cb = N.new("ShaderNodeCombineColor")
        for i in range(3): L.new(mr.outputs[0], cb.inputs[i])
        col = mix(col, cb.outputs[0], 1.)
        if not tex:
            t2 = N.new("ShaderNodeTexNoise"); t2.inputs["Scale"].default_value = 9; t2.inputs["Detail"].default_value = 8; L.new(src, t2.inputs["Vector"])
            m2 = N.new("ShaderNodeMapRange"); m2.inputs[1].default_value = .3; m2.inputs[2].default_value = .7; m2.inputs[3].default_value = rough * .7; m2.inputs[4].default_value = min(1, rough * 1.35)
            L.new(t2.outputs[0], m2.inputs[0]); L.new(m2.outputs[0], b.inputs["Roughness"])
    if dirt:
        t3 = N.new("ShaderNodeTexNoise"); t3.inputs["Scale"].default_value = 14; t3.inputs["Detail"].default_value = 10; L.new(src, t3.inputs["Vector"])
        r3 = N.new("ShaderNodeValToRGB"); r3.color_ramp.elements[0].position = .60; r3.color_ramp.elements[1].position = .66; L.new(t3.outputs[0], r3.inputs[0])
        g = N.new("ShaderNodeMath"); g.operation = "MULTIPLY"; g.inputs[1].default_value = dirt; L.new(r3.outputs[0], g.inputs[0]); col = mix(col, (.05, .045, .04), g.outputs[0], "MIX")
    L.new(col, b.inputs["Base Color"])
    if sss: b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = (.08, .02, .015)
    if emit: b.inputs["Emission Color"].default_value = (*color, 1); b.inputs["Emission Strength"].default_value = emit
    _m[name] = m; return m


def glow(m, strength, color=None):
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Emission Strength"].default_value = strength
    if color: b.inputs["Emission Color"].default_value = (*color, 1)


def obj(name, me, material=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    if material and me and not me.materials: me.materials.append(material)
    if parent: o.parent = parent
    return o


def empty(name, loc=(0, 0, 0), parent=None): return obj(name, None, None, parent, loc)


_mesh = {}


def box(name, at, size, material, bevel=.012, parent=None, seg=2, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, min(size) * .45), segments=seg, affect="EDGES", profile=.5)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=.6)
    return obj(name, me, material, parent, at, rot)


def cyl(name, at, r, h, material, parent=None, seg=48, rot=(0, 0, 0), bevel=.01, r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    if bevel: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if e.calc_face_angle(0) > 1], offset=bevel, segments=2, affect="EDGES")
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=.6)
    return obj(name, me, material, parent, at, rot)


def ball(name, at, r, material, parent=None, sub=4):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    return obj(name, me, material, parent, at)


def text(name, s, width, height, depth, material, font="anton-400", parent=None, loc=(0, 0, 0), rot=(math.pi / 2, 0, 0), bevel=.012, track=1., split=False, res=5):
    """Solid letters fitted into width x height, standing on z=0 and centred on x. split=True gives one object per letter."""
    path = f"{CACHE}/fonts/{font}.ttf"; out = []
    def curve(t):
        c = bpy.data.curves.new(name, "FONT"); c.body = t; c.font = bpy.data.fonts.load(path, check_existing=True); c.space_character = track
        c.extrude = .1; c.bevel_depth = 0; c.resolution_u = res; o = obj("tmp", c); bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); return me, c
    def ext(me): 
        X = [v.co.x for v in me.vertices]; Y = [v.co.y for v in me.vertices]; return min(X), max(X), min(Y), max(Y)
    full, _ = curve(s); x0, x1, y0, y1 = ext(full); sx, sy = width / (x1 - x0), height / (y1 - y0)
    def build(t, dx):
        c = bpy.data.curves.new(name, "FONT"); c.body = t; c.font = bpy.data.fonts.load(path, check_existing=True); c.space_character = track; c.resolution_u = res
        c.extrude = depth / 2 - bevel; c.bevel_depth = bevel; c.bevel_resolution = 1; c.offset = -bevel if bevel else 0
        o = obj("tmp", c); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
        bm = bmesh.new(); bm.from_mesh(me)
        for v in bm.verts: v.co.y = min(max(v.co.y, y0), y1)                 # sharp corners of M and N must not grow spikes
        for v in bm.verts: v.co = V(((v.co.x + dx - (x0 + x1) / 2) * sx, (v.co.y - y0) * sy, v.co.z))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-4); bmesh.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts, edges=bm.edges); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new(name + t); bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=.55); return me
    if not split: return obj(name, build(s, 0), material, parent, loc, rot)
    for i, ch in enumerate(s):
        if ch == " ": continue
        a = ext(curve(s[:i + 1])[0])[1]; b = ext(curve(ch)[0])[1]
        out.append(obj(f"{name}{i}", build(ch, a - b), material, parent, loc, rot))
    return out


# ---------------------------------------------------------------- surfaces
def surfaces():
    return dict(
        enamel=mat("enamel", (.012, .115, .135), .32, coat=.5, dirt=.35), enamel2=mat("enamel2", (.02, .17, .19), .35, coat=.4, dirt=.25),
        chrome=mat("chrome", (.72, .73, .74), .14, 1., noise=.05), steel=mat("steel", (.42, .43, .44), .34, 1., noise=.18), dark=mat("dark", (.03, .032, .035), .45, .6),
        brass=mat("brass", (.90, .56, .17), .2, 1., noise=.08), red=mat("red", (.62, .022, .014), .33, sss=.25, coat=.35, noise=.06),
        cream=mat("cream", (.86, .80, .68), .5, noise=.06), paper=mat("paper", (.88, .82, .70), .75, noise=.05), paper2=mat("paper2", (.76, .67, .52), .78, noise=.05),
        yellow=mat("yellow", (.85, .42, .02), .4, coat=.3, dirt=.45), black=mat("black", (.012, .012, .013), .3, coat=.4, noise=.05), eye=mat("eye", (.006, .006, .007), .08, coat=1, noise=0),
        wood=mat("wood", (1, .82, .66), .5, tex="oak_veneer_01", scale=1.2), blue=mat("blue", (.03, .16, .50), .16, coat=.9, noise=.06), raw=mat("raw", (.86, .80, .70), .85, noise=.1),
        white=mat("white", (.9, .88, .84), .4), rubber=mat("rubber", (.03, .03, .032), .8))


def hall(M, sun=(-46, 0, -38), floor_wet=.5):
    """Tiled test hall: floor 0, back wall y=5, window wall on the left whose bars draw on everything."""
    fl = box("floor", (0, 0, -.05), (26, 26, .1), mat("floorm", (1.25, 1.18, 1.08), floor_wet, tex="hangar_concrete_floor", scale=4.2, bump=.3), 0)
    tile = mat("tiles", (.88, .90, .86), .32, tex="long_white_tiles", scale=1.7, bump=.6, noise=.14); up = mat("upper", (1.0, .93, .80), .8, tex="concrete_wall_004", scale=5)
    trim = M["enamel2"]
    box("wallB", (0, 5.1, 1.5), (26, .2, 3), tile, 0); box("wallBu", (0, 5.16, 6), (26, .2, 6), up, 0); box("trimB", (0, 4.97, 3.04), (26, .12, .16), trim)
    box("wallR", (7.1, 0, 1.5), (.2, 26, 3), tile, 0); box("wallRu", (7.16, 0, 6), (.2, 26, 6), up, 0); box("trimR", (6.97, 0, 3.04), (.12, 26, .16), trim)
    for i in range(-3, 4):                                                    # pilasters, pipes: depth for the parallax
        box("pil", (i * 3.3 + 1.4, 4.85, 4.5), (.42, .4, 9), up, .02)
    for z, r in ((3.9, .07), (4.2, .11)): cyl("pipe", (0, 4.6, z), r, 26, M["yellow"] if r < .1 else M["steel"], rot=(0, math.pi / 2, 0))
    for a in ((-5.2, 0, 0),):                                                 # window bars left: only seen as shadows and edges
        for k in range(12): box("bar", (a[0] - 1.2, -9 + k * 1.5, 4.5), (.14, .14, 7), M["dark"], 0)
        for k in range(5): box("bar", (a[0] - 1.2, -1, 1.6 + k * 1.5), (.14, 20, .12), M["dark"], 0)


def light(sun=4.2, sky=520, fill=60, world=.35, warm=(1, .80, .56), elev=34, az=-68):
    sc = bpy.context.scene; w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (.72, .82, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = world
    out = {}
    l = bpy.data.lights.new("sun", "SUN"); l.energy = sun; l.color = warm; l.angle = .016; o = obj("sun", l)
    d = V((math.sin(math.radians(az)) * math.cos(math.radians(elev)), -math.cos(math.radians(az)) * math.cos(math.radians(elev)), math.sin(math.radians(elev))))
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); out["sun"] = l
    def area(n, at, to, size, e, c):
        l = bpy.data.lights.new(n, "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = e; l.color = c; o = obj(n, l, loc=at)
        o.rotation_euler = (V(at) - V(to)).to_track_quat("Z", "Y").to_euler(); o.visible_camera = False; out[n] = l; return o
    area("sky", (-6, -2.5, 4.5), (0, 0, 1.5), (7, 5), sky, (.80, .90, 1)); area("fill", (5, -6, 5), (0, 0, 1.5), (5, 5), fill, (1, .9, .78))
    out["area"] = area; return out


def lampbox(M, name, word, at, w, h, color, parent=None, depth=.16, letters=.72):
    """Verdict sign: enamel frame, dark face, solid letters that light up. Returns (root, letter material)."""
    r = empty(name, at, parent); box(name + "f", (0, 0, 0), (w, depth, h), M["enamel"], .03, r); box(name + "i", (0, -depth / 2 - .002, 0), (w - .12, .02, h - .12), M["black"], .008, r)
    m = mat(name + "glow", color, .35, noise=.03); lh = h * letters
    text(name + "t", word, w * .78, lh, .07, m, parent=r, loc=(0, -depth / 2 - .03, -lh / 2), bevel=.008)
    for sx in (-1, 1):
        for sz in (-1, 1): cyl(name + "b", (sx * (w / 2 - .055), -depth / 2 - .012, sz * (h / 2 - .055)), .022, .03, M["chrome"], r, 12, (math.pi / 2, 0, 0), .004)
    return r, m


def envelope(M, name, at, s=1., parent=None, yaw=0., tone="paper", eyes=True):
    """A small person made of paper. Returns dict(root, flap, eyes): flap.rotation x 0 = shut, 2.6 = wide open."""
    r = empty(name, at, parent); r.scale = (s,) * 3; r.rotation_euler = (0, 0, yaw)
    if "envbody" not in _mesh:
        b = box("envbody", (0, 0, .2), (.56, .07, .40), None, .02); _mesh["envbody"] = b.data; bpy.data.objects.remove(b)
        def tri(n, pts, t):
            bm = bmesh.new(); f = bm.faces.new([bm.verts.new(p) for p in pts]); e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, t, 0), verts=[g for g in e["geom"] if isinstance(g, bmesh.types.BMVert)])
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.004, segments=1, affect="EDGES"); me = bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); _mesh[n] = me
        tri("envflap", [(-.275, 0, 0), (.275, 0, 0), (.03, 0, -.235), (-.03, 0, -.235)], -.012)
        tri("envfold", [(-.275, 0, 0), (.275, 0, 0), (.02, 0, .20), (-.02, 0, .20)], -.006)
        tri("envin", [(-.255, 0, 0), (.255, 0, 0), (.0, 0, -.215)], -.006)
    def inst(n, m, at, p):
        me = _mesh[n].copy() if False else _mesh[n]; o = obj(name + n, me, None, p, at)
        if not me.materials: me.materials.append(m)
        o.material_slots[0].link = "OBJECT"; o.material_slots[0].material = m; return o
    inst("envbody", M[tone], (0, 0, .2), r); inst("envfold", M["paper2" if tone == "paper" else "paper"], (0, -.036, .004), r); inst("envin", M["paper2"], (0, -.034, .392), r)
    h = empty(name + "h", (0, -.043, .395), r); inst("envflap", M[tone], (0, 0, 0), h); ey = []
    if eyes:
        for sx in (-1, 1):
            e = ball(name + "e", (sx * .085, -.052, .142), .040, M["eye"], r, 3); e.scale = (1, .5, 1.25); ey.append(e)
    return dict(root=r, flap=h, eyes=ey, base=V(at), yaw=yaw, s=s)


def press(M, sign="MYTH", sign_color=(1., .05, .02)):
    """The machine. Platen face at z = root of 'platen'; bed top at z = 1."""
    P = {}; E = M["enamel"]
    box("bed", (0, 0, .5), (3.5, 1.5, 1.0), E, .05); box("bedtop", (0, 0, .985), (3.1, 1.3, .07), M["steel"], .015); box("foot", (0, 0, .07), (3.8, 1.8, .14), M["dark"], .03)
    for i in range(14):
        if i % 2 == 0: box("haz", (-1.625 + i * .25, -.755, .80), (.25, .012, .16), M["yellow"], .002)
        else: box("haz", (-1.625 + i * .25, -.755, .80), (.25, .012, .16), M["black"], .002)
    for sx in (-1, 1):
        for sy in (-.5, .5):
            cyl("col", (sx * 1.55, sy, 3.2), .10, 4.6, M["chrome"]); cyl("nut", (sx * 1.55, sy, 1.06), .18, .14, M["steel"], seg=6)
    box("head", (0, 0, 5.95), (3.7, 1.6, 1.1), E, .06); cyl("barrel", (0, 0, 5.2), .52, .8, M["enamel2"]); cyl("gland", (0, 0, 4.78), .42, .10, M["steel"])
    p = empty("platen", (0, 0, 3.1)); P["platen"] = p
    box("plate", (0, 0, .10), (2.72, 1.36, .20), M["steel"], .02, p); box("body", (0, .04, .62), (2.72, 1.12, .84), E, .05, p); cyl("ram", (0, 0, 2.6), .33, 3.2, M["chrome"], p); cyl("collar", (0, 0, 1.09), .46, .12, M["steel"], p)
    for sx in (-1, 1):
        for sy in (-.5, .5): box("arm", (sx * 1.46, sy, .5), (.26, .26, .3), M["enamel2"], .03, p); cyl("sleeve", (sx * 1.55, sy, .5), .165, .62, M["steel"], p)
    P["sign"], P["glow"] = lampbox(M, "sign", sign, (0, -.63, .63), 2.5, .80, sign_color, p)
    for sx in (-1, 1): cyl("hose", (sx * .62, -.35, 4.55), .045, 1.4, M["rubber"])
    return P


def bench(M, x, y, n, rows, rnd, face=0., gap=.72, s=1.15):
    """Stand with envelopes; the seat steps up away from the press."""
    out = []; r = empty("stand", (x, y, 0)); r.rotation_euler = (0, 0, face)
    for k in range(rows):
        z = .55 + k * .55; box("seat", (0, k * .62, z - .05), (n * gap + .3, .46, .09), M["wood"], .015, r)
        for sx in (-1, 1): box("leg", (sx * (n * gap / 2), k * .62, (z - .1) / 2), (.08, .4, z - .1), M["enamel2"], .01, r)
        for i in range(n):
            out.append(envelope(M, f"e{x:.0f}{k}{i}", ((i - (n - 1) / 2) * gap + rnd.uniform(-.05, .05), k * .62, z), s * rnd.uniform(.88, 1.08), r, rnd.uniform(-.2, .2), "paper" if rnd.random() < .7 else "paper2"))
    return out


def front_row(M, n, y, rnd, z=.40, s=1.3, gap=.86, x=0.):
    """Heads of the audience between the lens and the stage, seen from behind."""
    box("fseat", (x, y, z - .05), (n * gap + .3, .46, .09), M["wood"], .015)
    return [envelope(M, f"fr{i}", (x + (i - (n - 1) / 2) * gap, y + rnd.uniform(-.05, .05), z), s * rnd.uniform(.88, 1.1), None, math.pi + rnd.uniform(-.2, .2), "paper" if i % 3 else "paper2") for i in range(n)]


# ---------------------------------------------------------------- breaking things
def shatter(o, n, rnd, material_in=None, near=None, spread=.25):
    """Voronoi pieces of a closed mesh in world space. Points crowd around `near` where the blow lands."""
    o_m = o.matrix_world.copy(); base = o.data.copy(); base.transform(o_m); co = [v.co for v in base.vertices]
    lo = V([min(c[i] for c in co) for i in range(3)]); hi = V([max(c[i] for c in co) for i in range(3)]); pts = []
    for i in range(n):
        p = V([rnd.uniform(lo[k], hi[k]) for k in range(3)])
        if near is not None and rnd.random() < .5: p = V([min(hi[k], max(lo[k], near[k] + rnd.gauss(0, spread))) for k in range(3)])
        pts.append(p)
    out = []; mi = len(base.materials)
    if material_in: base.materials.append(material_in)
    for i, p in enumerate(pts):
        bm = bmesh.new(); bm.from_mesh(base)
        for q in sorted((q for j, q in enumerate(pts) if j != i), key=lambda q: (q - p).length)[:24]:
            if not bm.verts: break
            r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(p + q) / 2, plane_no=(q - p).normalized(), clear_outer=True, dist=1e-6)
            ed = [e for e in r["geom_cut"] if isinstance(e, bmesh.types.BMEdge) and e.is_valid]
            if ed:
                f = bmesh.ops.triangle_fill(bm, edges=ed, use_beauty=True, use_dissolve=False)
                for g in f["geom"]:
                    if isinstance(g, bmesh.types.BMFace): g.material_index = mi if material_in else 0; g.smooth = False
        if len(bm.verts) < 4: bm.free(); continue
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); c = sum((v.co for v in bm.verts), V()) / len(bm.verts)
        for v in bm.verts: v.co -= c
        me = bpy.data.meshes.new("shard"); bm.to_mesh(me); [me.materials.append(q) for q in base.materials]; vol = abs(bm.calc_volume()); bm.free(); s = obj("shard", me, None, None, c); s["vol"] = vol; out.append(s)
    return out
