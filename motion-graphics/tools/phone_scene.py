"""Films a phone on a desk: photo-scanned oak, a real room's light, a sun through a window, and a phone whose glass is smudged.
Renders only the room, with the phone's screen black. The screen is laid on afterwards by tools/phone_comp.py, so it can change without rendering again.

out/desk/venv/bin/python tools/phone_scene.py <reel id> [--shots a,b] [--part 1/2] [--test] [--threads 8]
"""
import argparse
import math
import os
import pathlib
import runpy
import sys
import time

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import phone_cam as pc

ROOT = pathlib.Path(__file__).resolve().parent.parent
ASSETS = ROOT / "out/phone/assets"
OVER = 1.12  # plates are larger than the picture, for the moves between them


def image(path, data=False):
    img = bpy.data.images.load(str(pathlib.Path(path).resolve()), check_existing=True)
    if data:
        img.colorspace_settings.name = "Non-Color"
    return img


class Mat:
    """A principled material with short names for the few nodes used here."""

    def __init__(self, name, colour=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, coat=0.0, spec=0.5):
        self.m = bpy.data.materials.new(name)
        self.m.use_nodes = True
        self.n, self.l = self.m.node_tree.nodes, self.m.node_tree.links
        self.b = self.n["Principled BSDF"]
        for k, v in (("Base Color", (*colour, 1)), ("Roughness", rough), ("Metallic", metal), ("Coat Weight", coat), ("Specular IOR Level", spec)):
            self.b.inputs[k].default_value = v

    def add(self, kind, **values):
        k = self.n.new("ShaderNode" + kind)
        for name, v in values.items():
            k.inputs[name].default_value = v
        return k

    def coord(self, kind="Object", scale=(1, 1, 1), turn=0.0, move=(0, 0, 0)):
        c, k = self.add("TexCoord"), self.add("Mapping")
        k.inputs["Scale"].default_value, k.inputs["Location"].default_value = scale, move
        k.inputs["Rotation"].default_value[2] = math.radians(turn)
        self.l.new(c.outputs[kind], k.inputs[0])
        return k.outputs[0]

    def noise(self, scale, detail=4, at=None, distortion=0.0, rough=0.5):
        t = self.add("TexNoise", Scale=scale, Detail=detail, Distortion=distortion, Roughness=rough)
        if at:
            self.l.new(at, t.inputs["Vector"])
        return t.outputs[0]

    def ramp(self, x, *stops):
        r = self.add("ValToRGB")
        e = r.color_ramp.elements
        while len(e) < len(stops):
            e.new(0.5)
        for k, (p, v) in zip(e, stops):
            k.position, k.color = p, (*(v if isinstance(v, tuple) else (v,) * 3), 1)
        self.l.new(x, r.inputs[0])
        return r.outputs[0]

    def mix(self, fac, a, b, kind="MIX"):
        k = self.add("Mix")
        k.data_type, k.blend_type = "RGBA", kind
        for socket, v in ((k.inputs["Factor"], fac), (k.inputs[6], a), (k.inputs[7], b)):
            if isinstance(v, (int, float)):
                socket.default_value = v if socket.name == "Factor" else (v, v, v, 1)
            elif isinstance(v, tuple):
                socket.default_value = (*v, 1)
            else:
                self.l.new(v, socket)
        return k.outputs[2]

    def bump(self, height, strength=0.3, distance=0.01, after=None):
        k = self.add("Bump", Strength=strength, Distance=distance)
        self.l.new(height, k.inputs["Height"])
        if after:
            self.l.new(after, k.inputs["Normal"])
        return k.outputs[0]

    def to(self, socket, value):
        self.l.new(value, self.b.inputs[socket])
        return self


def mesh(name, v, f, mat, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.validate()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    me.materials.append(mat.m if isinstance(mat, Mat) else mat)
    if smooth:
        me.shade_smooth()
    return o


def slab(name, w, h, r, z0, z1, mat, bevel=0.0, seg=4, arc=14):
    """A rounded rectangle with thickness: every flat part of the phone."""
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(arc + 1):
            a = math.radians(a0 + 90 * i / arc)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    n = len(pts)
    o = mesh(name, [(x, y, z) for z in (z0, z1) for x, y in pts], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, False)
    if bevel:
        b = o.modifiers.new("edge", "BEVEL")
        b.width, b.segments, b.limit_method, b.angle_limit = bevel, seg, "ANGLE", math.radians(50)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    o.select_set(False)
    return o


def lathe(name, profile, mat, sides=128, at=(0, 0, 0)):
    v, f = [], []
    for i, (r, z) in enumerate(profile):
        for k in range(sides):
            a = 2 * math.pi * k / sides
            v.append((r * math.cos(a), r * math.sin(a), z))
            if i:
                j = (i - 1) * sides
                f.append((j + k, j + (k + 1) % sides, j + sides + (k + 1) % sides, j + sides + k))
    o = mesh(name, v, f, mat)
    o.location = at
    return o


def tube(name, pts, r, mat, fill=True):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u, c.use_fill_caps = "3D", r, 8, 24, fill
    s = c.splines.new("BEZIER")
    s.bezier_points.add(len(pts) - 1)
    for p, q in zip(s.bezier_points, pts):
        p.co, p.handle_left_type, p.handle_right_type = q, "AUTO", "AUTO"
    o = bpy.data.objects.new(name, c)
    bpy.context.collection.objects.link(o)
    c.materials.append(mat.m)
    return o


def scan(name, x, y, rz, scale=10, z=0.0, only=None):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str((ASSETS / name / f"{name}.gltf").resolve()))
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)
    for o in new:
        if only and o.type == "MESH" and only not in o.name:
            o.hide_render = True
        if o.parent is None:
            o.parent = root
    root.scale, root.location = (scale,) * 3, (x, y, z)
    root.rotation_euler[2] = math.radians(rz)
    return root


def desk():
    m = Mat("oak")
    size, tile = 16, 5.0
    at = m.coord("UV", (size / tile,) * 3, 90)
    tex = {}
    for k in ("Diffuse", "Rough", "nor_gl"):
        t = m.add("TexImage")
        t.image = image(ASSETS / f"white_oak_veneer/{k}.jpg", k != "Diffuse")
        m.l.new(at, t.inputs[0])
        tex[k] = t.outputs[0]
    warm = m.add("HueSaturation", Saturation=1.12, Value=1.22)
    m.l.new(tex["Diffuse"], warm.inputs["Color"])
    # a desk that is used: worn patches, faint scratches, the ring of yesterday's mug
    obj = m.coord("Object")
    wear = m.ramp(m.noise(1.1, 5, obj), (0.36, 0.82), (0.66, 1.05))
    base = m.mix(1.0, warm.outputs[0], wear, "MULTIPLY")
    ring = m.add("VectorMath")
    ring.operation = "DISTANCE"
    ring.inputs[1].default_value = (0.83, -0.35, 0)
    m.l.new(obj, ring.inputs[0])
    edge = m.ramp(ring.outputs["Value"], (0.375, 0.0), (0.388, 1.0), (0.402, 0.75), (0.416, 0.0))
    patchy = m.mix(1.0, edge, m.ramp(m.noise(3.2, 3, obj), (0.40, 0.0), (0.62, 0.55)), "MULTIPLY")
    m.to("Base Color", m.mix(patchy, base, (0.20, 0.105, 0.05)))
    fine = m.ramp(m.noise(7, 8, m.coord("Object", (1, 26, 1), 24), 0.3), (0.62, 0.0), (0.68, 1.0))
    rough = m.mix(0.5, tex["Rough"], m.ramp(m.noise(2.3, 6, obj), (0.3, 0.32), (0.7, 0.62)))
    m.to("Roughness", m.mix(m.mix(0.75, fine, 0.0), rough, 0.3))
    nm = m.add("NormalMap", Strength=0.8)
    m.l.new(tex["nor_gl"], nm.inputs["Color"])
    m.to("Normal", nm.outputs[0])
    bpy.ops.mesh.primitive_plane_add(size=size)
    bpy.context.object.data.materials.append(m.m)


def phone(at):
    """Black phone in a thin rubber case. Its glass carries thumb smears, a few prints and dust, which is what gives a real one away."""
    rubber = Mat("case", (0.022, 0.026, 0.028), 0.55, spec=0.35)
    rubber.to("Normal", rubber.bump(rubber.noise(90, 3, rubber.coord()), 0.12, 0.004))
    metal = Mat("rail", (0.16, 0.165, 0.18), 0.3, 1.0)
    glass = Mat("glass", (0.0022, 0.0022, 0.0026), 0.03, spec=0.5)
    o = glass.coord("Object")
    smear = glass.ramp(glass.noise(3.4, 6, glass.coord("Object", (1, 0.42, 1), 28), 1.4), (0.46, 0.0), (0.72, 1.0))
    grease = glass.ramp(glass.noise(1.5, 3, o), (0.42, 0.0), (0.64, 1.0))
    film = glass.mix(1.0, smear, grease, "MULTIPLY")
    prints = None
    for x, y, turn, s in ((0.17, -0.42, 18, 1.0), (0.05, -0.52, -8, 1.1), (-0.2, -0.3, 34, 0.95), (0.2, 0.05, 25, 0.9)):  # where a thumb unlocks and scrolls
        w = glass.add("TexWave", Scale=34, Distortion=5.5, Detail=1.5)
        w.wave_type, w.rings_direction = "RINGS", "SPHERICAL"
        w.inputs["Detail Scale"].default_value = 0.5
        c = glass.coord("Object", (1 / s, 0.74 / s, 1), 0, (0, 0, 0))
        off = glass.add("VectorMath")
        off.operation = "SUBTRACT"
        off.inputs[1].default_value = (x / s, y * 0.74 / s, 0)
        glass.l.new(c, off.inputs[0])
        glass.l.new(off.outputs[0], w.inputs[0])
        length = glass.add("VectorMath")
        length.operation = "LENGTH"
        glass.l.new(off.outputs[0], length.inputs[0])
        blob = glass.ramp(length.outputs["Value"], (0.045, 1.0), (0.085, 0.0))
        one = glass.mix(1.0, blob, glass.ramp(w.outputs[0], (0.35, 0.15), (0.6, 0.8)), "MULTIPLY")
        prints = one if prints is None else glass.mix(1.0, prints, one, "LIGHTEN")
    dirt = glass.mix(1.0, film, prints, "LIGHTEN")
    glass.to("Roughness", glass.mix(dirt, (0.028,) * 3, (0.21,) * 3))
    dust = glass.ramp(glass.noise(210, 1, o), (0.80, 0.0), (0.83, 1.0))
    thin = glass.ramp(glass.noise(2.6, 2, o), (0.45, 0.0), (0.7, 0.5))
    glass.to("Base Color", glass.mix(glass.mix(1.0, dust, thin, "MULTIPLY"), (0.0022, 0.0022, 0.0026), (0.32, 0.31, 0.29)))
    w, h = pc.PHONE_W, pc.PHONE_H
    parts = [
        slab("case", w, h, 0.125, 0.0, pc.PHONE_T, rubber, 0.016, 5),
        slab("rail", w - 0.03, h - 0.03, 0.112, 0.05, pc.PHONE_T + 0.0006, metal, 0.004, 3),
        slab("glass", w - 0.042, h - 0.042, 0.106, 0.05, pc.GLASS_Z, glass, 0.0035, 4),
        slab("power", 0.018, 0.17, 0.008, 0.032, 0.062, rubber, 0.004),
        slab("volume", 0.018, 0.30, 0.008, 0.032, 0.062, rubber, 0.004),
    ]
    parts[3].location, parts[4].location = (w / 2 + 0.002, 0.18, 0), (-w / 2 - 0.002, 0.28, 0)
    root = bpy.data.objects.new("phone", None)
    bpy.context.collection.objects.link(root)
    for p in parts:
        p.parent = root
    root.location = (at[0], at[1], 0)
    root.rotation_euler[2] = math.radians(at[2])
    lit = Mat("screen")
    lit.b.inputs["Emission Color"].default_value, lit.b.inputs["Emission Strength"].default_value = (1, 1, 1, 1), 1.0
    lamp = slab("lit", pc.SCREEN_W, pc.SCREEN_H, 0.09, pc.GLASS_Z + 0.0002, pc.GLASS_Z + 0.0006, lit)
    lamp.parent = root
    lamp.hide_render = True
    return lamp


def mug(x, y, turn=30, fill=0.8):
    clay = Mat("stoneware", (0.62, 0.58, 0.51), 0.34, coat=0.25)
    at = clay.coord()
    speck = clay.ramp(clay.noise(46, 2, at), (0.70, 0.0), (0.735, 1.0))
    clay.to("Base Color", clay.mix(clay.mix(0.35, speck, 0.0), clay.mix(clay.noise(2.2, 4, at), (0.66, 0.62, 0.55), (0.55, 0.51, 0.44)), (0.09, 0.06, 0.04)))
    clay.to("Normal", clay.bump(clay.noise(5, 3, clay.coord("Object", (0.4, 0.4, 5))), 0.18, 0.012))
    r = 0.405
    cup = lathe("mug", [(0, 0.012), (0.30, 0.012), (0.315, 0.0), (0.35, 0.004), (0.385, 0.04), (r, 0.12), (r, 0.86), (r - 0.004, 0.893), (r - 0.016, 0.906), (r - 0.030, 0.900), (r - 0.036, 0.88), (r - 0.036, 0.16), (r - 0.07, 0.08), (0, 0.07)], clay, at=(x, y, 0))
    a = math.radians(turn)
    ear = tube("ear", [(x + math.cos(a) * d, y + math.sin(a) * d, z) for d, z in ((r - 0.01, 0.74), (r + 0.17, 0.76), (r + 0.25, 0.55), (r + 0.16, 0.30), (r - 0.01, 0.24))], 0.042, clay)
    if fill:
        drink = Mat("coffee", (0.035, 0.012, 0.004), 0.04, spec=0.4)
        rim = drink.add("VectorMath")
        rim.operation = "LENGTH"
        drink.l.new(drink.coord(), rim.inputs[0])
        foam = drink.mix(1.0, drink.ramp(rim.outputs["Value"], (0.315, 0.0), (0.362, 1.0)), drink.ramp(drink.noise(17, 5, drink.coord()), (0.42, 0.0), (0.6, 1.0)), "MULTIPLY")
        drink.to("Base Color", drink.mix(foam, (0.035, 0.012, 0.004), (0.30, 0.15, 0.065)))
        drink.to("Roughness", drink.mix(foam, 0.035, 0.45))
        lathe("coffee", [(0, 0), (0.33, 0.0), (0.358, 0.004), (0.3695, 0.014)], drink, at=(x, y, 0.09 + 0.78 * fill))
    return cup, ear


def note(at, art, w=0.76, lift=0.11):
    """A yellow sticky note: held along its top edge, coming up at the bottom."""
    m = Mat("note", rough=0.85, spec=0.2)
    t = m.add("TexImage")
    t.image = image(art)
    m.l.new(m.coord("UV"), t.inputs[0])
    m.to("Base Color", t.outputs[0])
    m.to("Normal", m.bump(m.noise(60, 8, m.coord("UV")), 0.25, 0.006))
    n = 40
    v = []
    for j in range(n + 1):
        for i in range(n + 1):
            x, y = (i / n - 0.5) * w, (j / n - 1) * w
            d = max(0, -y / w - 0.2) / 0.8
            v.append((x, y + 0.05 * lift * d * d * w, lift * d ** 1.9 * (1 + 0.25 * x / w) + 0.0035 * math.sin(6 * x + 1) * d))
    f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    o = mesh("note", v, f, m)
    uv = o.data.uv_layers.new()
    for loop in o.data.loops:
        j, i = divmod(loop.vertex_index, n + 1)
        uv.data[loop.index].uv = (i / n, j / n)
    o.location = at[:3]
    o.rotation_euler[2] = math.radians(at[3])
    return o


def cable(pts):
    white = Mat("cable", (0.62, 0.62, 0.60), 0.45, spec=0.4)
    tube("cable", pts, 0.0165, white)


class Light:
    """One moment of the day. sun: (energy, azimuth, elevation, colour); room: (strength, colour); lamp: warm light from the side."""

    def __init__(self, mirror=(0, 4, 0)):
        w = bpy.data.worlds.new("room")
        bpy.context.scene.world = w
        w.use_nodes = True
        n, l = w.node_tree.nodes, w.node_tree.links
        env, m, c, h, self.tint = (n.new("ShaderNode" + k) for k in ("TexEnvironment", "Mapping", "TexCoord", "HueSaturation", "Mix"))
        env.image = image(ASSETS / "lythwood_room.hdr")
        self.turn = m.inputs["Rotation"]
        h.inputs["Saturation"].default_value = 0.42
        self.tint.data_type, self.tint.blend_type = "RGBA", "MULTIPLY"
        self.tint.inputs["Factor"].default_value = 1
        l.new(c.outputs["Generated"], m.inputs[0])
        l.new(m.outputs[0], env.inputs[0])
        l.new(env.outputs[0], h.inputs["Color"])
        l.new(h.outputs[0], self.tint.inputs[6])
        self.bg = n["Background"]
        l.new(self.tint.outputs[2], self.bg.inputs[0])
        self.sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
        self.lamp = bpy.data.objects.new("lamp", bpy.data.lights.new("lamp", "AREA"))
        self.lamp.data.shape, self.lamp.data.size = "DISK", 1.3
        for o in (self.sun, self.lamp):
            bpy.context.collection.objects.link(o)
        self.sun.data.angle = math.radians(0.9)
        # the window as the glass sees it: a mirror image over one corner of the phone, which slides when the camera moves
        pane = Mat("pane")
        self.pane = pane.add("Emission")
        pane.l.new(self.pane.outputs[0], pane.n["Material Output"].inputs["Surface"])
        for i, (x0, x1, y0, y1) in enumerate(((-0.78, -0.05, -1.15, -0.06), (0.05, 0.78, -1.15, -0.06), (-0.78, -0.05, 0.06, 1.15), (0.05, 0.78, 0.06, 1.15))):
            o = mesh(f"pane{i}", [(x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0)], [(3, 2, 1, 0)], pane)
            o.location, o.rotation_euler[2] = (mirror[0], mirror[1], 6.0), math.radians(mirror[2])
            o.visible_camera = o.visible_diffuse = o.visible_shadow = o.visible_transmission = False
        self.bars = []

    def set(self, sun=(4.0, 150, 28, (1.0, 0.84, 0.64)), room=(0.6, (1, 1, 1)), lamp=(0.0, (1.0, 0.62, 0.32)), turn=200, window=(0.0, 0.0), glare=(0.0, (1, 1, 1))):
        self.turn.default_value[2] = math.radians(turn)
        self.bg.inputs[1].default_value = room[0]
        self.tint.inputs[7].default_value = (*room[1], 1)
        e, az, el, colour = sun
        self.sun.data.energy, self.sun.data.color = e, colour
        self.sun.hide_render = e <= 0
        az, el = math.radians(az), math.radians(el)
        d = Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el)))
        self.sun.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
        for o in self.bars:
            bpy.data.objects.remove(o)
        self.bars = []
        side = d.cross(Vector((0, 0, 1))).normalized()
        up, centre = side.cross(d).normalized(), d * 11
        for cx, cy, w, h in ((0.1, 0, 0.13, 8), (0, 1.15, 8, 0.13), (-6.0, 0, 8.4, 20), (6.1, 0, 8.4, 20), (0, 7.2, 20, 9), (0, -6.7, 20, 9)):
            cx, cy = cx + window[0], cy + window[1]
            o = mesh("bar", [centre + side * (cx + a * w / 2) + up * (cy + b * h / 2) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], Mat("frame", (0, 0, 0)))
            o.visible_camera = o.visible_glossy = o.visible_diffuse = False
            self.bars.append(o)
        self.pane.inputs["Strength"].default_value = glare[0]
        self.pane.inputs["Color"].default_value = (*glare[1], 1)
        self.lamp.data.energy, self.lamp.data.color = lamp[0], lamp[1]
        self.lamp.hide_render = lamp[0] <= 0
        self.lamp.location = (-3.4, 2.6, 2.8)
        self.lamp.rotation_euler = (Vector(self.lamp.location) - Vector((0, 0, 0))).to_track_quat("Z", "Y").to_euler()


def mirror_of(shot):
    """Where the window has to hang (at z = 6) to be seen in the upper outer corner of the glass, halfway through the shot."""
    _, eye, _ = shot.pose((shot.first + shot.last) // 2)
    side = -1 if eye[0] >= 0 else 1
    spot = shot.on_phone(0.5 + side * 0.40, 0.10)
    k = (6.0 + eye[2] - 2 * pc.GLASS_Z) / (eye[2] - pc.GLASS_Z)
    return (*(eye[i] + (spot[i] - eye[i]) * k for i in range(2)), side * -14)


def build(shot, samples, scale):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine, s.cycles.device = "CYCLES", "CPU"
    s.cycles.samples, s.cycles.use_adaptive_sampling, s.cycles.adaptive_threshold = samples, True, 0.02
    s.cycles.use_denoising, s.cycles.denoiser = True, "OPENIMAGEDENOISE"
    s.cycles.denoising_input_passes, s.cycles.denoising_prefilter = "RGB_ALBEDO_NORMAL", "ACCURATE"
    s.cycles.max_bounces, s.cycles.sample_clamp_indirect = 6, 6
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.use_persistent_data = True
    s.render.resolution_x, s.render.resolution_y = (round(v * scale * OVER / 2) * 2 for v in (pc.W, pc.H))
    s.render.resolution_percentage = 100
    s.view_layers[0].use_pass_z = True
    f = s.render.image_settings
    if hasattr(f, "media_type"):
        f.media_type = "MULTI_LAYER_IMAGE"
    f.file_format, f.color_depth, f.exr_codec = "OPEN_EXR_MULTILAYER", "16", "DWAA"
    desk()
    lamp = phone(shot.phone)
    look = shot.stage
    if look.get("mug"):
        mug(*look["mug"])
    if look.get("cable"):
        cable(look["cable"])
    for name, *where in look.get("scans", []):
        scan(name, *where)
    if look.get("note"):
        note(look["note"], ROOT / "out/phone" / look["art"])
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    bpy.context.collection.objects.link(cam)
    s.camera = cam
    cam.data.sensor_fit, cam.data.sensor_height = "VERTICAL", 36
    cam.data.dof.use_dof, cam.data.clip_start = True, 0.05
    return s, cam, lamp, Light(look.get("mirror") or mirror_of(shot))


def aim(cam, shot, f):
    r, eye, focal = shot.pose(f)
    m = Matrix([[*r[i], eye[i]] for i in range(3)] + [[0, 0, 0, 1]])
    cam.matrix_world = m
    cam.data.lens = focal / pc.H * 36 / OVER
    at = shot.on_phone(*(shot.focus or (0.5, 0.4)))
    cam.data.dof.focus_distance = float((np.asarray(eye) - at) @ r[:, 2])
    cam.data.dof.aperture_fstop = shot.fstop / OVER  # keeps the opening the same while the lens number changes with the margin


def main():
    p = argparse.ArgumentParser()
    p.add_argument("reel")
    p.add_argument("--shots")
    p.add_argument("--part", help="1/2 or 2/2, to render side by side")
    p.add_argument("--test", action="store_true", help="one small plate per shot, saved apart")
    p.add_argument("--frames", help="only these plates")
    p.add_argument("--samples", type=int, default=64)
    p.add_argument("--scale", type=float, default=1.0)
    p.add_argument("--threads", type=int, default=0)
    a = p.parse_args()
    film = runpy.run_path(str(ROOT / "reels" / a.reel / "film.py"))
    out = ROOT / "out/phone" / a.reel / ("test" if a.test else "plates")
    out.mkdir(parents=True, exist_ok=True)
    jobs = []
    for shot in film["SHOTS"]:
        if a.shots and shot.name not in a.shots.split(","):
            continue
        frames = [(shot.first + shot.last) // 2] if a.test else shot.plates()
        if a.frames:
            frames = [int(f) for f in a.frames.split(",") if shot.first <= int(f) < shot.last]
        order = {f: i for i, r in enumerate(shot.rounds()) for f in r}
        jobs += [(order.get(f, 0), shot, f) for f in frames] + [(0, shot, None)] * bool(frames and not a.test)
    jobs = [j[1:] for j in sorted(jobs, key=lambda j: j[0])]
    if a.part:
        i, n = map(int, a.part.split("/"))
        names = list(dict.fromkeys(s.name for s, _ in jobs))
        size = {k: sum(s.name == k for s, _ in jobs) for k in names}
        share = [[] for _ in range(n)]
        for k in sorted(names, key=lambda k: -size[k]):
            min(share, key=lambda s: sum(size[q] for q in s)).append(k)
        jobs = [j for j in jobs if j[0].name in share[i - 1]]
    built = None
    for shot, f in jobs:
        path = out / (f"{shot.name}_glow.exr" if f is None else f"{f:05}.exr")
        if path.exists() and not a.test:
            continue
        if built != shot.name:
            s, cam, lamp, light = build(shot, a.samples, a.scale)
            built = shot.name
            if a.threads:
                s.render.threads_mode, s.render.threads = "FIXED", a.threads
        aim(cam, shot, (shot.first + shot.last) // 2 if f is None else f)
        if f is None:  # what the lit screen alone does to the room
            light.set(sun=(0, 0, 45, (1, 1, 1)), room=(0, (1, 1, 1)))  # no window either
            lamp.hide_render = False
        else:
            light.set(**(shot.lights(f) if shot.lights else film["LIGHTS"][shot.light]))
            lamp.hide_render = True
        s.cycles.seed = f or 7
        fine = min(a.scale, 0.4) if f is None else max(a.scale, 0.8) if shot.stage.get("note") and not a.test else a.scale  # a glow is soft anyway; handwriting is not
        s.render.resolution_x, s.render.resolution_y = (round(v * fine * OVER / 2) * 2 for v in (pc.W, pc.H))
        part = out / f"part{os.getpid()}.exr"
        s.render.filepath = str(part)
        t0 = time.time()
        bpy.ops.render.render(write_still=True)
        os.replace(part, path)
        print(f"PLATE {shot.name} {path.stem} {time.time() - t0:.0f}s", flush=True)
    print("DONE", flush=True)


main()
