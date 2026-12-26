"""The two rooms of film 203: a bedside at dawn and an office desk in the sun. Plain bpy, metres, table top at z = 0.
Every lamp belongs to a Cycles light group, so its strength and colour are chosen after rendering."""
import math
import pathlib

import bpy
import mathutils
import numpy as np

ASSETS = pathlib.Path("/opt/w/a")
V = mathutils.Vector


def set_assets(p):
    global ASSETS
    ASSETS = pathlib.Path(p)


# ------------------------------------------------------------ materials
def mat(name, color=(.5, .5, .5), rough=.5, metal=0., spec=.5, emit=None, power=0., sss=0., coat=0.):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Specular IOR Level"].default_value = spec
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = .15
    if sss:
        b.inputs["Subsurface Weight"].default_value = sss
        b.inputs["Subsurface Radius"].default_value = (.01, .007, .004)
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = power
    return m


def scan(name, tex, scale=1., tint=(1, 1, 1), rough=(0, 1), bump=1., turn=0., axis=None, wear=.0):
    """a Poly Haven scan, box projected in object space; `rough` maps the scanned gloss into a range"""
    m = mat(name)
    nt, L = m.node_tree, m.node_tree.links.new
    b = nt.nodes["Principled BSDF"]
    co = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1 / scale,) * 3
    mp.inputs["Rotation"].default_value = axis or (0, 0, turn)
    L(co.outputs["Object"], mp.inputs["Vector"])

    def img(k, data):
        p = ASSETS / "tex" / f"{tex}_{k}_4k.jpg"             # tables are seen from very near
        if not p.exists():
            p = ASSETS / "tex" / f"{tex}_{k}_2k.jpg"
        if not p.exists():
            return None
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(str(p), check_existing=True)
        if data:
            t.image.colorspace_settings.name = "Non-Color"
        t.projection, t.projection_blend = "BOX", .15
        L(mp.outputs[0], t.inputs["Vector"])
        return t
    d = img("diff", False)
    mx = nt.nodes.new("ShaderNodeMix")
    mx.data_type, mx.blend_type = "RGBA", "MULTIPLY"
    mx.inputs["Factor"].default_value = 1
    L(d.outputs["Color"], mx.inputs["A"])
    mx.inputs["B"].default_value = (*tint, 1)
    L(mx.outputs["Result"], b.inputs["Base Color"])
    r = img("rough", True)
    if r:
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = rough
        L(r.outputs["Color"], mr.inputs["Value"])
        val = mr.outputs[0]
        if wear:                                   # fingers and dust: large soft patches of other gloss
            n = nt.nodes.new("ShaderNodeTexNoise")
            n.inputs["Scale"].default_value, n.inputs["Detail"].default_value = 9, 6
            L(co.outputs["Object"], n.inputs["Vector"])
            a = nt.nodes.new("ShaderNodeMath")
            a.operation, a.inputs[2].default_value = "MULTIPLY_ADD", -wear / 2
            a.inputs[1].default_value = wear
            L(n.outputs[0], a.inputs[0])
            s = nt.nodes.new("ShaderNodeMath")
            s.use_clamp = True
            L(a.outputs[0], s.inputs[0])
            L(val, s.inputs[1])
            val = s.outputs[0]
        L(val, b.inputs["Roughness"])
    if bump:
        # height from the picture itself: the scan's normal map does not survive box projection
        bw = nt.nodes.new("ShaderNodeRGBToBW")
        L(d.outputs["Color"], bw.inputs[0])
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = .35 * bump, .001
        L(bw.outputs[0], bp.inputs["Height"])
        L(bp.outputs[0], b.inputs["Normal"])
    return m


# ------------------------------------------------------------ shapes
def mesh(name, v, f, m, at=(0, 0, 0), rot=(0, 0, 0), smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(p) for p in v], [], f)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.location, o.rotation_euler = at, rot
    if m:
        me.materials.append(m)
    if smooth:
        me.shade_smooth()
    return o


def box(name, at, size, m, bevel=.002, rot=(0, 0, 0), seg=3):
    x, y, z = (s / 2 for s in size)
    v = [(-x, -y, -z), (x, -y, -z), (x, -y, z), (-x, -y, z), (-x, y, -z), (x, y, -z), (x, y, z), (-x, y, z)]
    o = mesh(name, v, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m, at, rot)
    if bevel:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.harden_normals = bevel, seg, True
        o.data.shade_smooth()
    return o


def lathe(name, prof, m, at=(0, 0, 0), n=72, rot=(0, 0, 0)):
    """turned body from (radius, height) points"""
    v, f = [], []
    for i in range(n):
        a = 2 * math.pi * i / n
        v += [(r * math.cos(a), r * math.sin(a), z) for r, z in prof]
    k = len(prof)
    for i in range(n):
        j = (i + 1) % n
        f += [(i * k + q, j * k + q, j * k + q + 1, i * k + q + 1) for q in range(k - 1)]
    o = mesh(name, v, f, m, at, rot, True)
    o.data.set_sharp_from_angle(angle=math.radians(50))
    return o


def model(name, at=(0, 0, 0), turn=0., scale=1., only=None, tint=None):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(ASSETS / "models" / name / f"{name}.gltf"))
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(root)
    for o in new:
        if o.parent is None:
            o.parent = root
    if only is not None:
        for i, o in enumerate(sorted((o for o in new if o.type == "MESH"), key=lambda o: o.name)):
            o.hide_render = i not in only
    root.location, root.rotation_euler, root.scale = at, (0, 0, turn), (scale,) * 3
    if tint:
        for o in new:
            for s in o.material_slots:
                b = s.material.node_tree.nodes.get("Principled BSDF")
                if b and b.inputs["Base Color"].links:
                    src = b.inputs["Base Color"].links[0].from_socket
                    mx = s.material.node_tree.nodes.new("ShaderNodeMix")
                    mx.data_type, mx.blend_type = "RGBA", "MULTIPLY"
                    mx.inputs["Factor"].default_value = 1
                    mx.inputs["B"].default_value = (*tint, 1)
                    s.material.node_tree.links.new(src, mx.inputs["A"])
                    s.material.node_tree.links.new(mx.outputs["Result"], b.inputs["Base Color"])
    return root


# ------------------------------------------------------------ light
def group(name):
    vl = bpy.context.view_layer
    if name not in [g.name for g in vl.lightgroups]:
        vl.lightgroups.add(name=name)
    return name


def area(name, at, to, size, power, color=(1, 1, 1), grp=None, spread=180, seen=False):
    d = bpy.data.lights.new(name, "AREA")
    d.shape, d.size, d.size_y, d.energy, d.color, d.spread = "RECTANGLE", size[0], size[1], power, color, math.radians(spread)
    o = bpy.data.objects.new(name, d)
    bpy.context.scene.collection.objects.link(o)
    o.location, o.rotation_euler = at, (V(to) - V(at)).to_track_quat("-Z", "Y").to_euler()
    o.lightgroup = group(grp or name)
    o.visible_camera = seen
    return o


def sun(name, at, to, power, color, angle=.6, grp=None):
    d = bpy.data.lights.new(name, "SUN")
    d.energy, d.color, d.angle = power, color, math.radians(angle)
    o = bpy.data.objects.new(name, d)
    bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = (V(to) - V(at)).to_track_quat("-Z", "Y").to_euler()
    o.lightgroup = group(grp or name)
    return o


def glow(name, at, size, color, power, grp, rot=(0, 0, 0), light=False):
    """a surface that shines, seen by the camera"""
    m = mat(name, (0, 0, 0), 1, emit=color, power=power)
    o = box(name, at, size, m, 0, rot)
    o.lightgroup = group(grp)
    o.visible_diffuse = light
    o.visible_shadow = False
    return o


# ------------------------------------------------------------ props
def curtain(name, x0, x1, y, z0, z1, m, folds=9, depth=.03, seed=1., sway=0.):
    nx, nz = folds * 14, 40
    v, f = [], []
    for j in range(nz + 1):
        t = j / nz
        for i in range(nx + 1):
            s = i / nx
            a = s * folds * 2 * math.pi
            w = .55 + .45 * t
            d = depth * w * (math.sin(a + .7 * math.sin(3.1 * s * seed + 2 * t)) + .35 * math.sin(2.3 * a + seed))
            v.append((x0 + (x1 - x0) * s + .012 * math.sin(a * .5 + 3 * t) + sway * t * t, y + d, z1 + (z0 - z1) * t))
    for j in range(nz):
        for i in range(nx):
            k = j * (nx + 1) + i
            f.append((k, k + 1, k + nx + 2, k + nx + 1))
    return mesh(name, v, f, m, smooth=True)


def sheer(name, color, through=.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt, L = m.node_tree, m.node_tree.links.new
    out = nt.nodes["Material Output"]
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = .9
    tl, tr = nt.nodes.new("ShaderNodeBsdfTranslucent"), nt.nodes.new("ShaderNodeBsdfTransparent")
    tl.inputs[0].default_value = (*color, 1)
    a, c = nt.nodes.new("ShaderNodeMixShader"), nt.nodes.new("ShaderNodeMixShader")
    a.inputs[0].default_value, c.inputs[0].default_value = .6, through
    L(b.outputs[0], a.inputs[1])
    L(tl.outputs[0], a.inputs[2])
    L(a.outputs[0], c.inputs[1])
    L(tr.outputs[0], c.inputs[2])
    L(c.outputs[0], out.inputs["Surface"])
    return m


def book(at, size, color, turn=0., name="book"):
    w, d, h = size
    cov = scan(name + "_cloth", "rough_linen", .12, color, (.55, .95), 1.5)
    pap = mat(name + "_paper", (.78, .72, .6), .85)
    root = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(root)
    parts = [box(name + "a", (0, 0, .0015), (w, d, .003), cov, .0008), box(name + "b", (0, 0, h - .0015), (w, d, .003), cov, .0008),
             box(name + "s", (-w / 2 + .0015, 0, h / 2), (.003, d, h), cov, .0012), box(name + "p", (.001, 0, h / 2), (w - .008, d - .01, h - .006), pap, .0004)]
    for p in parts:
        p.parent = root
    root.location, root.rotation_euler = at, (0, 0, turn)
    return root


def tumbler(at, r=.033, h=.105, fill=.6):
    g = bpy.data.materials.new("glass")
    g.use_nodes = True
    b = g.node_tree.nodes["Principled BSDF"]
    b.inputs["Transmission Weight"].default_value, b.inputs["Roughness"].default_value, b.inputs["IOR"].default_value = 1, .01, 1.48
    lathe("tumbler", [(0, 0), (r * .86, 0), (r * .9, .002), (r, h - .001), (r - .0008, h), (r - .0016, h - .001), (r * .9 - .0016, .007), (0, .007)], g, at)
    w = g.copy()
    w.node_tree.nodes["Principled BSDF"].inputs["IOR"].default_value = 1.33
    rr = r * .9 + (r - r * .9) * fill - .0014
    lathe("water", [(0, .0072), (r * .9 - .0014, .0072), (rr, h * fill), (0, h * fill)], w, at)


def table_lamp(at, power=1.):
    """turned clay foot, linen shade, warm bulb: light group `lamp`"""
    clay = mat("lamp_clay", (.35, .13, .07), .35, coat=.4)
    brass = mat("lamp_brass", (.75, .5, .22), .28, 1)
    lathe("foot", [(0, 0), (.045, 0), (.048, .004), (.046, .012), (.03, .02), (.034, .045), (.052, .08), (.056, .105), (.045, .135), (.02, .155), (.012, .165), (0, .165)], clay, at)
    lathe("stem", [(0, .16), (.006, .16), (.006, .235), (0, .235)], brass, at)
    sh = sheer("shade", (.85, .72, .52), .0)
    lathe("shade", [(.095, .19), (.066, .345)], sh, at)
    lathe("ring", [(.0945, .188), (.0965, .19), (.0945, .192)], brass, at)
    b = bpy.data.lights.new("bulb", "POINT")
    b.energy, b.color, b.shadow_soft_size = 5 * power, (1, .56, .24), .02
    o = bpy.data.objects.new("bulb", b)
    bpy.context.scene.collection.objects.link(o)
    o.location, o.lightgroup = V(at) + V((0, 0, .255)), group("lamp")


def bed(at, w, l, m, pillow, seed=3):
    """mattress, a pressed pillow and a duvet that a cloth simulation dropped on them"""
    x, y, z = at
    base = box("mattress", (x, y, z - .1), (w, l, .2), mat("mattress", (.5, .48, .45), .9), .05, seg=5)
    p = box("pillow", (x + .02, y + l / 2 - .24, z + .075), (.62, .38, .13), pillow, .06, (math.radians(9), 0, .06), 6)
    for o in (base, p):
        o.modifiers.new("c", "COLLISION")
        o.collision.thickness_outer, o.collision.cloth_friction = .006, 25
    cache = pathlib.Path(__file__).with_name("duvet.npz")
    n = 64
    W, H = w + .5, l * .78
    v = [(W * (i / n - .5), H * (j / n - .5), .012 * math.sin(i * .19 + seed) * math.cos(j * .13) + .012 * math.sin((i + j) * .11)) for j in range(n + 1) for i in range(n + 1)]
    f = [(k, k + 1, k + n + 2, k + n + 1) for j in range(n) for k in range(j * (n + 1), j * (n + 1) + n)]
    d = mesh("duvet", v, f, m, (x, y - l * .13, z + .17), (0, 0, .07), True)
    if cache.exists():
        d.data.vertices.foreach_set("co", np.load(cache)["co"].astype(np.float32).ravel())
    else:
        c = d.modifiers.new("cloth", "CLOTH")
        c.settings.quality, c.settings.mass, c.settings.bending_stiffness, c.settings.air_damping = 6, .5, 2.2, 2
        c.settings.shrink_min = -.10                    # grows a little, so it has to fold
        c.collision_settings.collision_quality, c.collision_settings.use_self_collision, c.collision_settings.distance_min = 2, False, .004
        s = bpy.context.scene
        c.point_cache.frame_end = 70
        for fr in range(1, 66):
            s.frame_set(fr)
        dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(d.evaluated_get(dg))
        co = np.zeros(len(me.vertices) * 3, np.float32)
        me.vertices.foreach_get("co", co)
        np.savez_compressed(cache, co=co.astype(np.float16))
        d.data.vertices.foreach_set("co", co)
    d.modifiers.clear()
    d.data.update()
    t = d.modifiers.new("thick", "SOLIDIFY")
    t.thickness = .014
    d.modifiers.new("sub", "SUBSURF").render_levels = 2
    for o in (base, p):
        o.modifiers.remove(o.modifiers["c"])
    bpy.context.scene.frame_set(1)


# ------------------------------------------------------------ rooms
FLOOR = -.62


def bedroom(gold=False):
    """Nightstand at the origin, bed to its left, window behind on the right. Light groups:
    dawn (blue window), sky (seen outside), lamp, fill, gold (low sun), and the phones' own."""
    wood = scan("floor", "herringbone_parquet", 1.3, (.62, .5, .42), (.25, .75), .7, wear=.25)
    wall = scan("wall", "painted_plaster_wall", 1.6, (.50, .56, .62), (.6, 1), 1.)
    box("floor", (0, -.6, FLOOR - .02), (5, 4.4, .04), wood, 0)
    y = .42
    x0, x1, z0, z1 = .42, 1.42, -.12, 1.25              # window opening
    for a, b, c, d in ((-2.4, x0, FLOOR, 2), (x1, 2.6, FLOOR, 2), (x0, x1, FLOOR, z0), (x0, x1, z1, 2)):
        box("wall", ((a + b) / 2, y + .06, (c + d) / 2), (b - a, .12, d - c), wall, 0)
    box("wall_l", (-2.4, -.8, .7), (.1, 4, 2.8), wall, 0)
    box("wall_r", (2.6, -.8, .7), (.1, 4, 2.8), wall, 0)
    box("ceiling", (0, -.8, 2.02), (5.2, 4, .04), mat("ceil", (.6, .6, .6), .9), 0)
    white = mat("paint", (.55, .55, .53), .38)
    box("skirt", (0, y - .008, FLOOR + .05), (5, .016, .1), white, .003)
    for px in (x0 + .02, (x0 + x1) / 2, x1 - .02):
        box("frame", (px, y + .07, (z0 + z1) / 2), (.04, .05, z1 - z0), white, .004)
    for pz in (z0 + .02, z0 + .85, z1 - .02):
        box("frame", ((x0 + x1) / 2, y + .07, pz), (x1 - x0, .05, .04), white, .004)
    box("sill", ((x0 + x1) / 2, y - .02, z0 - .012), (x1 - x0 + .1, .16, .024), white, .005)
    # outside: a pale sky over dark roofs
    sk = glow("sky", (.9, 5, 1.6), (12, .02, 6), (.35, .55, 1.), 1.0, "sky")
    roof = mat("roof", (.02, .025, .035), .9)
    for i, (rx, rw, rh) in enumerate(((-.6, 1.3, .55), (.5, .9, .9), (1.5, 1.2, .45), (2.6, 1.1, 1.1), (3.8, 1.4, .6))):
        box("roof", (rx, 4.2 + .1 * i, rh - 1.6), (rw, .4, 2.4), roof, 0)
    cur = sheer("curtain", (.62, .60, .56), .12)
    curtain("curtain", x0 - .16, x0 + .20, y - .06, FLOOR + .03, 1.42, cur, 5, .026)
    curtain("curtain", x1 - .22, x1 + .18, y - .06, FLOOR + .03, 1.42, cur, 5, .026, 2.1)
    r = mat("rod", (.05, .045, .04), .4, .6)
    lathe("rod", [(0, -.75), (.009, -.75), (.009, .75), (0, .75)], r, ((x0 + x1) / 2, y - .06, 1.44), rot=(0, math.pi / 2, 0))
    model("painted_wooden_nightstand", (0, 0, FLOOR - .004))
    top = scan("tabletop", "wood_table_worn", .55, (1.40, 1.68, 2.05), (.30, .72), 1.2, wear=.2)
    box("tabletop", (0, 0, -.018), (.507, .530, .036), top, .0045, seg=4)
    linen = scan("duvet", "cotton_jersey", .5, (.55, .62, .74), (.7, 1), .6)
    pil = scan("pillow", "cotton_jersey", .4, (.86, .84, .8), (.7, 1), .6)
    bed((-.98, -.62, -.16), 1.1, 1.95, linen, pil)
    head = scan("head", "walnut_veneer", .9, (.7, .6, .52), (.3, .7), .5, turn=1.57)
    box("headboard", (-.98, y - .04, -.02), (1.24, .05, .95), head, .012)
    box("rail", (-.98 + .575, -.62, -.36), (.03, 1.98, .16), head, .006)
    rug = scan("rug", "poly_wool_herringbone", .5, (.75, .42, .3), (.8, 1), 3)
    box("rug", (.55, -.62, FLOOR + .005), (1.15, 1.3, .01), rug, .004)
    table_lamp((-.125, .13, 0))
    tumbler((.035, .165, 0))
    if gold:
        book((.17, -.03, 0), (.125, .185, .030), (.75, .22, .10), .06, "stop")
    else:
        book((-.15, -.10, 0), (.13, .19, .024), (.10, .22, .20), .22, "novel")
    # light
    area("dawn", (.92, y + .16, .56), (.5, -.8, -.2), (.95, 1.3), 26, (.42, .62, 1.0))
    area("fill", (1.5, -2.2, 1.6), (0, 0, 0), (1.6, 1.6), 9, (.5, .62, 1.))
    sun("gold", (1.55, 2.0, 1.02), (0, 0, 0), 9, (1, .62, .30), .8)
    area("goldsky", (.92, y + .16, .56), (.3, -.8, -.2), (.95, 1.3), 24, (1, .80, .58))


def office():
    """A long oak desk in the sun from the left window; shelves, plants and a chair far behind. Groups: sun, day, back, sky"""
    desk = scan("desk", "oak_veneer_01", .62, (.95, .80, .64), (.28, .62), .5, wear=.18)
    box("desk", (.1, .05, -.018), (2.3, .82, .036), desk, .004)
    leg = mat("leg", (.03, .03, .03), .45, .5)
    for px in (-.95, 1.15):
        for py in (-.28, .38):
            box("leg", (px, py, -.38), (.035, .035, .7), leg, .004)
    fl = -.74
    box("floor", (0, 1.4, fl - .02), (9, 7, .04), scan("ofloor", "wood_floor", 1.8, (.8, .72, .62), (.3, .8), .6, wear=.2), 0)
    wall = scan("owall", "white_plaster_02", 2.2, (.62, .74, .66), (.6, 1), 1.)
    box("wall", (0, 3.6, .9), (9, .1, 3.4), wall, 0)
    box("wall", (4.2, 1.4, .9), (.1, 7, 3.4), wall, 0)
    fr = mat("oframe", (.05, .05, .05), .4, .3)
    for py in (-1.2, -.1, 1.0, 2.1, 3.2):
        box("mullion", (-1.75, py, .9), (.05, .05, 3.3), fr, .004)
    for pz in (-.3, 1.0, 2.2):
        box("mullion", (-1.75, 1, pz), (.05, 4.6, .045), fr, .004)
    glow("sky", (-6, 1.5, 1.5), (.02, 14, 9), (.75, .88, 1.), 2.2, "sky")
    model("steel_frame_shelves_01", (1.0, 3.2, fl), 0, .085)
    for i, (bx, bz, c) in enumerate(((.65, .14, (.7, .2, .1)), (.80, .14, (.15, .35, .4)), (1.22, .14, (.8, .55, .15)), (.72, .5, (.2, .3, .2)), (1.3, .5, (.6, .5, .4)))):
        box("binder", (bx, 3.15, bz), (.1, .22, .28), mat(f"binder{i}", c, .6), .006)
    model("potted_plant_01", (-.75, 2.3, fl), .4, 1.25)
    model("potted_plant_01", (2.3, 1.9, fl), 2.0, 1.1)
    model("modern_arm_chair_01", (.35, 1.75, fl), 2.8)
    model("potted_plant_04", (.92, .26, 0), .5, .85)
    cup = mat("cup", (.75, .70, .62), .32, coat=.5)
    lathe("cup", [(0, .003), (.026, .003), (.030, 0), (.034, .006), (.040, .05), (.041, .088), (.0395, .09), (.038, .088), (.036, .02), (0, .012)], cup, (-.62, .24, 0))
    lathe("chai", [(0, .076), (.0375, .076)], mat("chai", (.30, .12, .04), .12), (-.62, .24, 0))
    book((.78, .10, 0), (.17, .24, .022), (.12, .25, .30), -.3, "pad")
    # branches outside throw the moving leaf pattern: a cloud of small leaves between sun and desk
    import random
    rnd = random.Random(4)
    leaf = mat("leafcard", (.03, .08, .02), .8)
    v, f = [], []
    for _ in range(260):
        c = V((-2.6 + rnd.gauss(0, .1), -.55 + rnd.gauss(0, .55), 1.75 + rnd.gauss(0, .42)))
        a, b = V([rnd.gauss(0, 1) for _ in range(3)]).normalized(), V([rnd.gauss(0, 1) for _ in range(3)]).normalized()
        s = rnd.uniform(.03, .065)
        k = len(v)
        v += [c + a * s, c + b * s * .45, c - a * s, c - b * s * .45]
        f.append((k, k + 1, k + 2, k + 3))
    lv = mesh("leaves", v, f, leaf)
    lv.visible_camera = False
    sun("sun", (-2.6, -.75, 1.75), (0, 0, 0), 10, (1, .80, .56), .7)
    area("day", (-1.65, .6, .9), (.4, .2, 0), (3.2, 2.2), 60, (.80, .90, 1.))
    area("back", (1.2, 1.6, 2.3), (.8, 3, 0), (2.2, 1.2), 45, (1, .86, .70))


# ------------------------------------------------------------ the phone
GW, GH = .0706, .1542                                   # lit glass
PW, PH, PT, PR = .0745, .1582, .0082, .0105             # body


def _ring(w, h, r, z, n=10):
    p = []
    for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            p.append((sx * (w / 2 - r) + r * math.cos(a), sy * (h / 2 - r) + r * math.sin(a), z))
    return p


def phone(name, color=(.035, .037, .042), glow_group="screen", cracked=False):
    """metal frame, black glass, camera plate on the back. Centre at the origin, glass up (+z), top of the screen at +y.
    The glass throws light into the room (group `glow_group`) but looks black to the camera; the chat is drawn on it afterwards."""
    body = mat(name + "_frame", color, .32, .85)
    back = mat(name + "_back", tuple(.8 * c for c in color), .42, .1, coat=.3)
    e = .0016
    rings = [_ring(PW - 2 * e, PH - 2 * e, PR - e, PT / 2), _ring(PW - .5 * e, PH - .5 * e, PR - .25 * e, PT / 2 - .3 * e), _ring(PW, PH, PR, PT / 2 - e),
             _ring(PW, PH, PR, -PT / 2 + e), _ring(PW - .5 * e, PH - .5 * e, PR - .25 * e, -PT / 2 + .3 * e), _ring(PW - 2 * e, PH - 2 * e, PR - e, -PT / 2)]
    n = len(rings[0])
    v = [p for r in rings for p in r]
    f = [(k * n + i, (k + 1) * n + i, (k + 1) * n + (i + 1) % n, k * n + (i + 1) % n) for k in range(5) for i in range(n)]
    f += [tuple(range(n)), tuple(reversed(range(5 * n, 6 * n)))]
    o = mesh(name, v, f, body, smooth=True)
    o.data.materials.append(back)
    o.data.polygons[-1].material_index = 1
    o.data.set_sharp_from_angle(angle=math.radians(35))
    g = mat(name + "_glass", (.004, .004, .005), .045, spec=.28)
    nt, L = g.node_tree, g.node_tree.links.new
    b = nt.nodes["Principled BSDF"]
    co, no, mr = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeTexNoise"), nt.nodes.new("ShaderNodeMapRange")
    no.inputs["Scale"].default_value, no.inputs["Detail"].default_value, no.inputs["Distortion"].default_value = 38, 5, 1.6
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = .45, .75
    mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = .035, .16           # smears of a thumb
    L(co.outputs["Object"], no.inputs["Vector"])
    L(no.outputs[0], mr.inputs["Value"])
    L(mr.outputs[0], b.inputs["Roughness"])
    lp, m1 = nt.nodes.new("ShaderNodeLightPath"), nt.nodes.new("ShaderNodeMath")
    m1.operation, m1.inputs[0].default_value = "SUBTRACT", 1
    L(lp.outputs["Is Camera Ray"], m1.inputs[1])
    m2 = nt.nodes.new("ShaderNodeMath")
    m2.operation, m2.inputs[1].default_value = "MULTIPLY", 1.0
    L(m1.outputs[0], m2.inputs[0])
    b.inputs["Emission Color"].default_value = (1, 1, 1, 1)
    L(m2.outputs[0], b.inputs["Emission Strength"])
    pts = _ring(GW + .0012, GH + .0012, .0086, 0)
    gl = mesh(name + "_glass", pts, [tuple(range(len(pts)))], g, (0, 0, PT / 2 + .00012))
    gl.parent = o
    gl.lightgroup = group(glow_group)
    lens = mat(name + "_lens", (.005, .006, .012), .06, coat=1)
    pl = box(name + "_plate", (-.019, .058, -PT / 2 - .0007), (.027, .027, .0016), back, .0007)
    pl.parent = o
    for x, y in ((-.0245, .0635), (-.0135, .0525)):
        c = lathe(name + "_cam", [(0, -.0014), (.0045, -.0014), (.0056, -.001), (.0056, .001)], lens, (x, y, -PT / 2 - .0014))
        c.parent = o
    for y, h in ((.028, .011), (.010, .018)):
        k = box(name + "_key", (PW / 2 + .0002, y, 0), (.0009, h, .0026), body, .0003)
        k.parent = o
    return o


def stand(x, y, turn, deg, color, name="stand"):
    """bent sheet metal that a phone leans on; returns the pose of the phone in it"""
    m = mat(name, color, .38, .0, coat=.25)
    r = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(r)
    a = math.radians(deg)
    up, out = V((0, math.cos(a), math.sin(a))), V((0, -math.sin(a), math.cos(a)))
    foot = V((0, 0, .0045))
    c = foot + up * (PH / 2) + out * (PT / 2)
    parts = [box(name, (0, .028, .0011), (.058, .082, .0022), m, .0009), box(name, (0, -.0125, .005), (.05, .002, .010), m, .0009),
             box(name, tuple(foot + up * .038 - out * .0014), (.058, .082, .0022), m, .0009, (a, 0, 0))]
    for p in parts:
        p.parent = r
    r.location, r.rotation_euler = (x, y, 0), (0, 0, turn)
    R = mathutils.Matrix.Rotation(turn, 3, "Z")
    return tuple(V((x, y, 0)) + R @ c), (a, 0, turn)
