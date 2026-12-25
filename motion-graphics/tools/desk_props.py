"""Things a hand works with on the desk, modelled in units of 10 cm: a ballpoint, a rubber stamp, a receipt printer. Each comes back as one mesh."""
import math
import pathlib

import bpy
from mathutils import Matrix, Vector


def stuff(name, colour, rough=0.4, metal=0.0, coat=0.0, glow=0.0, grain=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*colour, 1)
    b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value, b.inputs["Coat Weight"].default_value = rough, metal, coat
    if glow:
        b.inputs["Emission Color"].default_value, b.inputs["Emission Strength"].default_value = (*colour, 1), glow
    if grain:  # moulded plastic and worn wood are never mirror smooth
        t, u = n.new("ShaderNodeTexNoise"), n.new("ShaderNodeBump")
        t.inputs["Scale"].default_value, t.inputs["Detail"].default_value = 60, 6
        u.inputs["Strength"].default_value, u.inputs["Distance"].default_value = grain, 0.01
        l.new(t.outputs[0], u.inputs["Height"])
        l.new(u.outputs[0], b.inputs["Normal"])
    return m


def wood(name, colour=(0.42, 0.2, 0.08)):
    m = stuff(name, colour, 0.35, coat=0.35)
    n, l = m.node_tree.nodes, m.node_tree.links
    c, k, t, r = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeMapping"), n.new("ShaderNodeTexNoise"), n.new("ShaderNodeValToRGB")
    k.inputs["Scale"].default_value = (1.2, 16, 16)
    t.inputs["Scale"].default_value, t.inputs["Detail"].default_value, t.inputs["Distortion"].default_value = 2.2, 8, 0.6
    r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = (*(v * 0.42 for v in colour), 1), (*(min(1, v * 1.35) for v in colour), 1)
    r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0.32, 0.68
    l.new(c.outputs["Object"], k.inputs[0])
    l.new(k.outputs[0], t.inputs["Vector"])
    l.new(t.outputs[0], r.inputs[0])
    l.new(r.outputs[0], n["Principled BSDF"].inputs["Base Color"])
    return m


def _done(o, mat, bevel=0.0, segments=3):
    o.data.materials.append(mat)
    if bevel:
        b = o.modifiers.new("edge", "BEVEL")
        b.width, b.segments, b.limit_method = bevel, segments, "ANGLE"
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    return o


def box(size, at, mat, bevel=0.01, segments=3, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=rot)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _done(o, mat, bevel, segments)


def turned(profile, mat, axis="X", at=(0, 0, 0), sides=64):
    """A lathe: profile is [(distance along the axis, radius)]."""
    v, f = [], []
    for i, (x, r) in enumerate(profile):
        for k in range(sides):
            a = 2 * math.pi * k / sides
            p = (x, r * math.cos(a), r * math.sin(a))
            v.append(p if axis == "X" else (p[1], p[2], p[0]))
            if i:
                j = (i - 1) * sides
                f.append((j + k, j + (k + 1) % sides, j + sides + (k + 1) % sides, j + sides + k))
    f += [tuple(range(sides))[::-1], tuple(range((len(profile) - 1) * sides, len(profile) * sides))]
    me = bpy.data.meshes.new("turned")
    me.from_pydata(v, [], f)
    me.validate()
    o = bpy.data.objects.new("turned", me)
    o.location = at
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    return _done(o, mat)


def whole(name, parts):
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join()
    o = bpy.context.object
    o.name = name
    bpy.context.scene.cursor.location = (0, 0, 0)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    return o


def pen(name="pen", colour=(0.55, 0.012, 0.016)):
    """Tip at the origin, barrel along +X."""
    steel, body, grip = stuff("steel", (0.2, 0.2, 0.22), 0.28, 1), stuff("barrel", colour, 0.2, coat=0.6), stuff("grip", (0.012, 0.012, 0.014), 0.55)
    parts = [
        turned([(0, 0.004), (0.012, 0.009), (0.05, 0.013), (0.055, 0.02), (0.2, 0.046), (0.215, 0.05)], steel),
        turned([(0.215, 0.05), (0.225, 0.056)] + [p for i in range(9) for p in ((0.24 + i * 0.036, 0.056), (0.25 + i * 0.036, 0.0515), (0.262 + i * 0.036, 0.0515), (0.268 + i * 0.036, 0.056))] + [(0.575, 0.056), (0.58, 0.052)], grip),
        turned([(0.58, 0.05), (0.59, 0.054), (1.0, 0.056), (1.01, 0.053)], body),
        turned([(1.01, 0.056), (1.018, 0.059), (1.04, 0.059), (1.048, 0.056)], steel),
        turned([(1.048, 0.054), (1.36, 0.052), (1.4, 0.044), (1.405, 0.03)], body),
        turned([(1.4, 0.024), (1.49, 0.024), (1.505, 0.02), (1.51, 0.008)], steel),
        box((0.42, 0.03, 0.01), (1.17, 0, 0.084), steel, 0.004),
        box((0.03, 0.03, 0.04), (1.37, 0, 0.066), steel, 0.004),
        turned([(-0.02, 0.012), (-0.008, 0.017), (0.008, 0.017), (0.02, 0.012)], steel, at=(0.97, 0, 0.076)),
    ]
    return whole(name, parts)


def stamp(name="stamp", w=1.7, d=0.62, label: pathlib.Path | None = None):
    """The rubber at z = 0, the handle above it."""
    oak, dark, rubber, brass = wood("oak", (0.5, 0.25, 0.1)), wood("knob", (0.2, 0.055, 0.02)), stuff("rubber", (0.32, 0.02, 0.02), 0.7), stuff("brass", (0.75, 0.52, 0.2), 0.3, 1)
    knob = turned([(0.3, 0.13), (0.33, 0.135), (0.36, 0.1), (0.46, 0.075), (0.62, 0.085), (0.74, 0.13), (0.86, 0.165), (0.96, 0.16), (1.03, 0.12), (1.07, 0.05), (1.075, 0.005)], dark, "Z")
    parts = [box((w - 0.08, d - 0.08, 0.05), (0, 0, 0.025), rubber, 0.006), box((w, d, 0.24), (0, 0, 0.17), oak, 0.035, 5), turned([(0.285, 0.17), (0.3, 0.175), (0.315, 0.15)], brass, "Z"), knob]
    if label:
        parts.append(picture(label, (0.5, 0.326), (-w * 0.31, 0, 0.2915), 0, 300 * 1080 / 460 / 1920))
    return whole(name, parts)


def picture(file: pathlib.Path, size, at, glow=0.0, crop=1.0):
    """A flat label or a lit screen: the top `crop` of a print."""
    m = stuff(file.stem, (1, 1, 1), 0.5)
    n, l = m.node_tree.nodes, m.node_tree.links
    c, k, t = n.new("ShaderNodeTexCoord"), n.new("ShaderNodeMapping"), n.new("ShaderNodeTexImage")
    k.inputs["Scale"].default_value, k.inputs["Location"].default_value = (1, crop, 1), (0, 1 - crop, 0)
    t.image = bpy.data.images.load(str(file.resolve()))
    l.new(c.outputs["UV"], k.inputs[0])
    l.new(k.outputs[0], t.inputs[0])
    b = n["Principled BSDF"]
    l.new(t.outputs[0], b.inputs["Base Color"])
    if glow:
        l.new(t.outputs[0], b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = glow
    bpy.ops.mesh.primitive_plane_add(size=1, location=at)
    o = bpy.context.object
    o.scale = (*size, 1)
    o.data.materials.append(m)
    return o


def printer(name="printer", w=2.0, d=1.35, h=0.62, paper=1.4, screen: pathlib.Path | None = None):
    """Lies with its slot towards +Y; the slot is the origin. The paper comes out at z = 0.3."""
    shell, lid, dark = stuff("shell", (0.012, 0.013, 0.015), 0.5, grain=0.25), stuff("lid", (0.022, 0.024, 0.028), 0.38, grain=0.15), stuff("slot", (0.004, 0.004, 0.005), 0.8)
    steel, green, key, glass = stuff("teeth", (0.75, 0.76, 0.78), 0.25, 1), stuff("led", (0.05, 1.0, 0.35), 0.3, glow=9), stuff("key", (0.075, 0.08, 0.09), 0.5), stuff("window", (0.015, 0.018, 0.024), 0.08, coat=1)
    parts = [
        box((w, d, h * 0.62), (0, -d / 2 - 0.05, h * 0.31), shell, 0.09, 6),
        box((w - 0.1, d - 0.28, h * 0.5), (0, -d / 2 - 0.14, h * 0.72), lid, 0.11, 7),
        box((w - 0.02, 0.2, h * 0.34), (0, -0.09, h * 0.56), shell, 0.05, 5),
        box((paper + 0.12, 0.05, 0.075), (0, 0.0, 0.32), dark, 0.01),
        box((0.86, 0.46, 0.02), (-0.36, -0.7, h * 0.972), glass, 0.06, 5),
        box((0.3, 0.19, 0.045), (0.6, -0.86, h * 0.975), key, 0.03, 4),
        box((0.3, 0.19, 0.045), (0.6, -0.6, h * 0.975), key, 0.03, 4),
        turned([(0, 0.03), (0.02, 0.03), (0.032, 0.022), (0.036, 0.004)], green, "Z", (0.6, -0.36, h * 0.965)),
    ]
    if screen:
        parts.append(picture(screen, (0.8, 0.42), (-0.36, -0.7, h * 0.972 + 0.0115), 0.9, 460 * 1080 / 860 / 1920))
    teeth, n = [], 46
    span = paper + 0.06
    for i in range(n):
        x = (i / n - 0.5) * span
        teeth += [(x, 0.028, 0.366), (x + span / n / 2, 0.056, 0.372), (x + span / n, 0.028, 0.366)]
    me = bpy.data.meshes.new("saw")
    v = teeth + [(-span / 2, -0.05, 0.4), (span / 2, -0.05, 0.4)]
    me.from_pydata(v, [], [tuple(range(len(teeth))) + (len(v) - 1, len(v) - 2)])
    o = bpy.data.objects.new("saw", me)
    bpy.context.collection.objects.link(o)
    solid = o.modifiers.new("thick", "SOLIDIFY")
    solid.thickness = 0.01
    parts.append(_done(o, steel))
    return whole(name, parts)


def held(tip: Vector, azimuth: float, elevation: float, roll: float = 0) -> Matrix:
    """A pen standing on its tip the way a hand holds it. azimuth 0 leans to the right, -90 towards the viewer."""
    a, e = math.radians(azimuth), math.radians(elevation)
    return Matrix.Translation(tip) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(-e, 4, "Y") @ Matrix.Rotation(math.radians(roll), 4, "X")
