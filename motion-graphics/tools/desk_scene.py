"""The desk for motion-raw: scanned wood, a real room's light, a window, and paper with thickness, curl and weight.

One unit is 10 cm. Everything here is setup; a reel's own script moves the objects.
"""
import math
import pathlib

import bpy
import numpy as np
from mathutils import Matrix, Vector

A4 = (2.10, 2.97)


def reset(assets: pathlib.Path, width: int, height: int, samples: int) -> bpy.types.Scene:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.06
    s.cycles.use_denoising = True
    s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.denoising_prefilter = "FAST"
    s.cycles.denoising_quality = "BALANCED"
    s.cycles.max_bounces = 4
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y = width, height
    s.render.resolution_percentage = 100
    s.render.fps = 30
    s.render.use_motion_blur = True
    s.render.motion_blur_shutter = 0.2  # a phone in daylight; longer turns printed dots into barcodes
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    s.render.image_settings.file_format = "PNG"
    return s


def image(path: pathlib.Path, data: bool = False) -> bpy.types.Image:
    img = bpy.data.images.load(str(path.resolve()), check_existing=True)
    if data:
        img.colorspace_settings.name = "Non-Color"
    return img


def room(assets: pathlib.Path, hdri: str, strength: float, turn: float, cool: float = 0.0) -> None:
    w = bpy.data.worlds.new("room")
    bpy.context.scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    env = n.new("ShaderNodeTexEnvironment")
    env.image = image(assets / f"{hdri}.hdr")
    m = n.new("ShaderNodeMapping")
    m.inputs["Rotation"].default_value[2] = math.radians(turn)
    c = n.new("ShaderNodeTexCoord")
    l.new(c.outputs["Generated"], m.inputs[0])
    l.new(m.outputs[0], env.inputs[0])
    grey = n.new("ShaderNodeHueSaturation")
    grey.inputs["Saturation"].default_value = 0.45
    l.new(env.outputs[0], grey.inputs["Color"])
    sky = n.new("ShaderNodeMix")
    sky.data_type = "RGBA"
    sky.blend_type = "MULTIPLY"
    sky.inputs["Factor"].default_value = cool
    l.new(grey.outputs[0], sky.inputs["A"])
    sky.inputs["B"].default_value = (0.62, 0.82, 1.15, 1)
    l.new(sky.outputs["Result"], n["Background"].inputs[0])
    n["Background"].inputs[1].default_value = strength


def window(energy: float, azimuth: float, elevation: float, colour=(1.0, 0.83, 0.62)) -> bpy.types.Object:
    """Low sun through a window frame, so the desk gets bars of light with soft edges."""
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.data.energy = energy
    sun.data.angle = math.radians(1.1)
    sun.data.color = colour
    d = Vector((math.cos(math.radians(azimuth)) * math.cos(math.radians(elevation)), math.sin(math.radians(azimuth)) * math.cos(math.radians(elevation)), math.sin(math.radians(elevation))))
    sun.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    bpy.context.collection.objects.link(sun)
    centre = d * 14
    side = d.cross(Vector((0, 0, 1))).normalized()
    up = side.cross(d).normalized()
    black = bpy.data.materials.new("frame")
    black.diffuse_color = (0, 0, 0, 1)

    def bar(cx: float, cy: float, w: float, h: float) -> None:
        pts = [centre + side * (cx + sx * w / 2) + up * (cy + sy * h / 2) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        me = bpy.data.meshes.new("bar")
        me.from_pydata(pts, [], [(0, 1, 2, 3)])
        o = bpy.data.objects.new("bar", me)
        o.data.materials.append(black)
        o.visible_camera = o.visible_glossy = o.visible_diffuse = False
        bpy.context.collection.objects.link(o)

    bar(0, 0.05, 0.16, 9)
    bar(0, 1.35, 9, 0.16)
    bar(-6.4, 0, 9, 20)
    bar(6.0, 0, 8, 20)
    bar(0, 7.4, 20, 9)
    bar(0, -6.6, 20, 9)
    return sun


def principled(name: str):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes["Principled BSDF"]


def desk(assets: pathlib.Path, wood: str, size: float = 14, tile: float = 7, tint: float = 1.0) -> bpy.types.Object:
    bpy.ops.mesh.primitive_plane_add(size=size)
    o = bpy.context.object
    m, n, l, b = principled("desk")
    c = n.new("ShaderNodeTexCoord")
    k = n.new("ShaderNodeMapping")
    k.inputs["Scale"].default_value = (size / tile,) * 3
    k.inputs["Rotation"].default_value[2] = math.radians(91.5)
    l.new(c.outputs["UV"], k.inputs[0])

    def tex(kind: str, data: bool):
        t = n.new("ShaderNodeTexImage")
        t.image = image(assets / wood / f"{kind}.jpg", data)
        l.new(k.outputs[0], t.inputs[0])
        return t

    hsv = n.new("ShaderNodeHueSaturation")
    hsv.inputs["Value"].default_value = tint
    hsv.inputs["Saturation"].default_value = 0.86
    l.new(tex("Diffuse", False).outputs[0], hsv.inputs["Color"])
    l.new(hsv.outputs[0], b.inputs["Base Color"])
    l.new(tex("Rough", True).outputs[0], b.inputs["Roughness"])
    nm = n.new("ShaderNodeNormalMap")
    l.new(tex("nor_gl", True).outputs[0], nm.inputs["Color"])
    l.new(nm.outputs[0], b.inputs["Normal"])
    o.data.materials.append(m)
    return o


def paper_material(name: str, art: pathlib.Path | None, colour=(0.80, 0.77, 0.69), fibre: float = 0.03, crop=(0.0, 1.0), across=(0.0, 1.0)):
    m, n, l, b = principled(name)
    b.inputs["Roughness"].default_value = 0.82
    b.inputs["Specular IOR Level"].default_value = 0.25
    if art:
        uv = n.new("ShaderNodeTexCoord")
        k = n.new("ShaderNodeMapping")
        k.inputs["Scale"].default_value = (across[1] - across[0], crop[1] - crop[0], 1)
        k.inputs["Location"].default_value = (across[0], crop[0], 0)
        t = n.new("ShaderNodeTexImage")
        t.image = image(art)
        l.new(uv.outputs["UV"], k.inputs[0])
        l.new(k.outputs[0], t.inputs[0])
        rich = n.new("ShaderNodeHueSaturation")
        rich.inputs["Saturation"].default_value = 1.22
        rich.inputs["Value"].default_value = 0.88
        l.new(t.outputs[0], rich.inputs["Color"])
        l.new(rich.outputs[0], b.inputs["Base Color"])
    else:
        b.inputs["Base Color"].default_value = (*colour, 1)
    noise = n.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 26
    noise.inputs["Detail"].default_value = 9
    co = n.new("ShaderNodeTexCoord")
    l.new(co.outputs["UV"], noise.inputs["Vector"])
    bump = n.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.35
    bump.inputs["Distance"].default_value = fibre
    l.new(noise.outputs[0], bump.inputs["Height"])
    l.new(bump.outputs[0], b.inputs["Normal"])
    thin = n.new("ShaderNodeBsdfTranslucent")
    thin.inputs["Color"].default_value = (0.8, 0.72, 0.58, 1)
    mix = n.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = 0.1
    l.new(b.outputs[0], mix.inputs[1])
    l.new(thin.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], n["Material Output"].inputs["Surface"])
    return m


class Sheet:
    """A page that bends the way paper does: around one axis at a time, never stretching."""

    def __init__(self, name: str, material, w: float, h: float, cols: int = 24, rows: int = 34):
        self.w, self.h, self.cols, self.rows = w, h, cols, rows
        self.phase = np.random.default_rng(len(bpy.data.meshes)).uniform(0, 6.28, 3)
        self.flat = [((i / cols - 0.5) * w, (j / rows - 0.5) * h) for j in range(rows + 1) for i in range(cols + 1)]
        faces = [(j * (cols + 1) + i, j * (cols + 1) + i + 1, (j + 1) * (cols + 1) + i + 1, (j + 1) * (cols + 1) + i) for j in range(rows) for i in range(cols)]
        me = bpy.data.meshes.new(name)
        me.from_pydata([(x, y, 0) for x, y in self.flat], [], faces)
        uv = me.uv_layers.new()
        for loop in me.loops:
            x, y = self.flat[loop.vertex_index]
            uv.data[loop.index].uv = (x / w + 0.5, y / h + 0.5)
        me.shade_smooth()
        me.materials.append(material)
        self.o = bpy.data.objects.new(name, me)
        bpy.context.collection.objects.link(self.o)

    def shape(self, curl: float, axis: float, corner: float = 0.0, corner_at: tuple[float, float] = (1, 1), fold: float = 0.0, wave: float = 0.0, burn: tuple[float, float, float] | None = None, rise: float = 0.17) -> None:
        """curl: curvature in 1/units about a line at `axis` degrees. corner: how far one corner lifts.
        fold: slope of the outer thirds of a letter that was folded. wave: height of the slow unevenness every real sheet has.
        burn: (u, v, front) of a fire; paper rises just ahead of it, by `rise`."""
        x, y = np.array(self.flat).T
        ca, sa = math.cos(math.radians(axis)), math.sin(math.radians(axis))
        u, v = x * ca + y * sa, -x * sa + y * ca
        z = np.zeros_like(x)
        if abs(curl) > 1e-5:
            z = (1 - np.cos(u * curl)) / curl
            u = np.sin(u * curl) / curl
        d = np.maximum(0, (x * corner_at[0] / (self.w / 2) + y * corner_at[1] / (self.h / 2)) / 2 - 0.45)
        z = z + corner * d * d * 3.2
        z += fold * np.maximum(0, np.abs(y) - self.h / 6)
        a, b, c = self.phase
        z += wave * (np.sin(2.1 * x + 1.3 * y + a) + 0.7 * np.sin(-1.7 * x + 2.9 * y + b) + 0.4 * np.sin(5.2 * x + 3.7 * y + c))
        if burn:
            gap = np.hypot(x / self.w + 0.5 - burn[0], y / self.h + 0.5 - burn[1]) - burn[2]
            z += rise * np.exp(-np.maximum(0, gap) / 0.06)
        self.o.data.vertices.foreach_set("co", np.stack([u * ca - v * sa, u * sa + v * ca, z], 1).ravel())
        self.o.data.update()

    def place(self, x: float, y: float, z: float, rz: float, rx: float = 0, ry: float = 0) -> None:
        self.o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rz), 4, "Z") @ Matrix.Rotation(math.radians(rx), 4, "X") @ Matrix.Rotation(math.radians(ry), 4, "Y")


def prop(assets: pathlib.Path, name: str, x: float, y: float, rz: float, scale: float = 10, z: float = 0) -> bpy.types.Object:
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str((assets / name / f"{name}.gltf").resolve()))
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)
    for o in new:
        if o.parent is None:
            o.parent = root
    root.scale = (scale,) * 3
    root.location = (x, y, z)
    root.rotation_euler[2] = math.radians(rz)
    return root


def phone(eye, target, focal: float = 30, fstop: float = 5.0) -> bpy.types.Object:
    cam = bpy.data.objects.new("phone", bpy.data.cameras.new("phone"))
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = 36
    cam.data.lens = focal
    cam.data.dof.use_dof = True
    cam.data.dof.focus_distance = (Vector(eye) - Vector(target)).length
    cam.data.dof.aperture_fstop = fstop
    cam.location = eye
    cam.rotation_euler = (Vector(eye) - Vector(target)).to_track_quat("Z", "Y").to_euler()
    bpy.context.collection.objects.link(cam)
    bpy.context.scene.camera = cam
    return cam


def burnable(m, corner=(0.95, 0.02)):
    """Give a paper material a fire front. Returns set(front, lit): 0 is untouched, 1.2 is gone; put it out (lit=False) once a page covers it."""
    n, l = m.node_tree.nodes, m.node_tree.links
    out = n["Material Output"]
    paper = out.inputs["Surface"].links[0].from_socket

    def math_node(op, a, b=None, clamp=False):
        k = n.new("ShaderNodeMath")
        k.operation = op
        k.use_clamp = clamp
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                k.inputs[i].default_value = v
            else:
                l.new(v, k.inputs[i])
        return k.outputs[0]

    uv = n.new("ShaderNodeTexCoord").outputs["UV"]
    dist = n.new("ShaderNodeVectorMath")
    dist.operation = "DISTANCE"
    l.new(uv, dist.inputs[0])
    dist.inputs[1].default_value = (*corner, 0)
    rough = None
    for scale, amount in ((3.5, 0.34), (17, 0.1), (70, 0.028)):
        t = n.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = scale
        t.inputs["Detail"].default_value = 3
        l.new(uv, t.inputs["Vector"])
        part = math_node("MULTIPLY", math_node("SUBTRACT", t.outputs[0], 0.5), amount)
        rough = part if rough is None else math_node("ADD", rough, part)
    front = n.new("ShaderNodeValue")
    a = math_node("SUBTRACT", math_node("ADD", dist.outputs["Value"], rough), front.outputs[0])
    char = n.new("ShaderNodeBsdfDiffuse")
    char.inputs["Color"].default_value = (0.012, 0.008, 0.006, 1)
    scorch = n.new("ShaderNodeBsdfDiffuse")
    scorch.inputs["Color"].default_value = (0.17, 0.075, 0.025, 1)
    glow = n.new("ShaderNodeEmission")
    glow.inputs["Color"].default_value = (1.0, 0.24, 0.02, 1)
    patch = n.new("ShaderNodeTexNoise")
    patch.noise_dimensions = "4D"
    patch.inputs["Scale"].default_value = 24
    l.new(uv, patch.inputs["Vector"])
    power = n.new("ShaderNodeValue")
    alight = math_node("MULTIPLY", math_node("SUBTRACT", patch.outputs[0], 0.44), 7.0, True)
    l.new(math_node("MULTIPLY", alight, power.outputs[0]), glow.inputs["Strength"])
    gone = n.new("ShaderNodeBsdfTransparent")

    def over(top, below, lo, hi):
        """below where a > hi, top where a < lo"""
        mix = n.new("ShaderNodeMixShader")
        l.new(math_node("DIVIDE", math_node("SUBTRACT", a, lo), hi - lo, True), mix.inputs[0])
        l.new(top, mix.inputs[1])
        l.new(below, mix.inputs[2])
        return mix.outputs[0]

    x = over(scorch.outputs[0], paper, 0.02, 0.16)
    x = over(char.outputs[0], x, 0.018, 0.05)
    x = over(glow.outputs[0], x, 0.0035, 0.007)
    x = over(gone.outputs[0], x, -0.001, 0.0005)
    l.new(x, out.inputs["Surface"])

    def set_front(v: float, lit: bool = True) -> None:
        front.outputs[0].default_value = v - 0.25
        power.outputs[0].default_value = 4.0 if lit else 0.0
        patch.inputs["W"].default_value = v * 9

    return set_front


def envelope(name: str, face, back, w: float, h: float, puff: float = 0.045) -> bpy.types.Object:
    """A filled envelope: two skins meeting at a thin edge, fatter in the middle."""
    cols, rows = 14, 9
    co, faces, uvs = [], [], []
    for side in (1, -1):
        base = len(co)
        for j in range(rows + 1):
            for i in range(cols + 1):
                u, v = i / cols, j / rows
                b = (1 - (2 * u - 1) ** 4) * (1 - (2 * v - 1) ** 4)
                co.append(((u - 0.5) * w, (v - 0.5) * h, side * (0.004 + puff * b * 0.5)))
                uvs.append((u, v))
        for j in range(rows):
            for i in range(cols):
                q = [base + j * (cols + 1) + i, base + j * (cols + 1) + i + 1, base + (j + 1) * (cols + 1) + i + 1, base + (j + 1) * (cols + 1) + i]
                faces.append(q if side == 1 else q[::-1])
    me = bpy.data.meshes.new(name)
    me.from_pydata(co, [], faces)
    layer = me.uv_layers.new()
    for loop in me.loops:
        layer.data[loop.index].uv = uvs[loop.vertex_index]
    me.materials.append(face)
    me.materials.append(back)
    for p in me.polygons:
        p.material_index = 0 if p.index < cols * rows else 1
        p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o
