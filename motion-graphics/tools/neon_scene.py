"""Builds a neon sign on a wet brick wall in Blender and renders its plates: one picture per camera pose, with the light of every tube in its own layer.

Light adds up, so a sign that flickers, dies or warms up is only a different sum of the same layers. tools/neon_comp.py does that sum for every frame.
out/neon/venv/bin/python tools/neon_scene.py <reel id> [--shots wide,row] [--scale 1] [--samples 160] [--resume] [--out folder]
"""
import argparse
import math
import pathlib
import runpy
import sys
import time

import bpy
import numpy as np
import OpenEXR
from mathutils import Matrix
from PIL import Image, ImageDraw, ImageFont
from shapely.geometry import LineString
from shapely.ops import unary_union

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import neon_type as nt  # noqa: E402

ASSETS = ROOT / "studio/public/neon"  # CC0, polyhaven.com
TUBE = 0.0068  # radius: 13.6 mm glass
W, H, OVER = 1080, 1920, 1.10
GROUND = .24  # the pavement; the sign is measured from below it, so it mirrors in the wet
GLOW = 24.0  # radiance of a lit tube, against a wall that sits near 0.1 to 1


class Stage:
    def __init__(self, film, name, cache):
        self.film, self.cache, self.groups = film, cache, []
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.scene = bpy.context.scene
        self.layer = self.scene.view_layers[0]
        self.mats = {}
        self.metal = self.scan("enamel", "blue_metal_plate", 1.3, tint=(.30, .42, .50), gain=.85, rough=.75, coat=.35)
        self.grey = self.scan("box", "rusty_painted_metal", .9, tint=(.62, .70, .66), gain=.75, rough=1.0, gray=.82)
        self.tray = self.plain("tray", (.50, .47, .42), rough=.5)
        self.black = self.plain("black", (.012, .012, .013), rough=.38)
        self.steel = self.plain("steel", (.55, .55, .56), rough=.32, metal=1)
        self.china = self.plain("china", (.70, .66, .58), rough=.12, coat=.6)
        self.room()
        film["build"](self, name)

    # ---- materials
    def group(self, ob, name):
        if name not in self.groups:
            self.layer.lightgroups.add(name=name)
            self.groups.append(name)
        ob.lightgroup = name

    def plain(self, name, color, rough=.5, metal=0.0, coat=0.0):
        m = bpy.data.materials.new(name)
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*color, 1)
        b.inputs["Roughness"].default_value, b.inputs["Metallic"].default_value, b.inputs["Coat Weight"].default_value = rough, metal, coat
        return m

    def scan(self, name, folder, size, tint=(1, 1, 1), gain=1.0, rough=1.0, coat=0.0, gray=0.0, bump=1.0, wet=False):
        """A photo-scanned surface laid on by world position, so bricks keep their real size."""
        m = bpy.data.materials.new(name)
        t, b = m.node_tree, m.node_tree.nodes["Principled BSDF"]
        n = t.nodes.new
        geo, scale = n("ShaderNodeNewGeometry"), n("ShaderNodeMapping")
        scale.inputs["Scale"].default_value = (1 / size,) * 3
        t.links.new(geo.outputs["Position"], scale.inputs["Vector"])
        flat = n("ShaderNodeMapping")
        flat.inputs["Rotation"].default_value = (0, 0, 0) if wet else (-math.pi / 2, 0, 0)
        t.links.new(scale.outputs[0], flat.inputs[0])

        def tex(kind, raw):
            i = n("ShaderNodeTexImage")
            i.image = bpy.data.images.load(str(ASSETS / folder / f"{kind}.jpg"), check_existing=True)
            i.image.colorspace_settings.name = "Non-Color" if raw else "sRGB"
            t.links.new(flat.outputs[0], i.inputs[0])
            return i.outputs[0]

        def calc(op, a, c):
            x = n("ShaderNodeMath")
            x.operation = op
            for k, v in enumerate((a, c)):
                if isinstance(v, (int, float)):
                    x.inputs[k].default_value = v
                else:
                    t.links.new(v, x.inputs[k])
            return x.outputs[0]

        hsv, mul = n("ShaderNodeHueSaturation"), n("ShaderNodeMix")
        hsv.inputs["Saturation"].default_value, hsv.inputs["Value"].default_value = 1 - gray, gain
        t.links.new(tex("Diffuse", False), hsv.inputs["Color"])
        mul.data_type, mul.blend_type, mul.inputs[0].default_value = "RGBA", "MULTIPLY", 1
        t.links.new(hsv.outputs[0], mul.inputs[6])
        mul.inputs[7].default_value = (*tint, 1)
        color, rgh = mul.outputs[2], calc("MULTIPLY", tex("Rough", True), rough)
        # large soft dirt, so a repeated scan does not read as a repeat
        dirt = n("ShaderNodeTexNoise")
        dirt.inputs["Scale"].default_value, dirt.inputs["Detail"].default_value = 1.7, 5
        t.links.new(geo.outputs["Position"], dirt.inputs["Vector"])
        shade = n("ShaderNodeMix")
        shade.data_type, shade.blend_type = "RGBA", "MULTIPLY"
        shade.inputs[7].default_value = (.36, .34, .33, 1)
        t.links.new(calc("MULTIPLY", calc("SUBTRACT", dirt.outputs[0], .38), 2.4), shade.inputs[0])
        t.links.new(color, shade.inputs[6])
        color = shade.outputs[2]
        nor = n("ShaderNodeNormalMap")
        nor.inputs["Strength"].default_value = bump
        t.links.new(tex("nor_gl", True), nor.inputs["Color"])
        if wet:  # standing water where the ground is low: flat, dark and mirror smooth
            low = n("ShaderNodeTexNoise")
            low.inputs["Scale"].default_value, low.inputs["Detail"].default_value = 1.15, 4
            t.links.new(geo.outputs["Position"], low.inputs["Vector"])
            ramp = n("ShaderNodeMapRange")
            ramp.inputs["From Min"].default_value, ramp.inputs["From Max"].default_value = .43, .53
            t.links.new(low.outputs[0], ramp.inputs[0])
            pool = ramp.outputs[0]
            rgh = calc("ADD", calc("MULTIPLY", rgh, calc("SUBTRACT", 1.0, pool)), .015)
            t.links.new(calc("ADD", calc("MULTIPLY", calc("SUBTRACT", 1.0, pool), bump), .02), nor.inputs["Strength"])
        t.links.new(color, b.inputs["Base Color"])
        t.links.new(rgh, b.inputs["Roughness"])
        t.links.new(nor.outputs[0], b.inputs["Normal"])
        b.inputs["Coat Weight"].default_value, b.inputs["Coat Roughness"].default_value = coat, .12
        return m

    def glass(self, color):
        """Coated neon glass: milky when dark, a colour when lit, a little darker towards the rim where the gas is thin."""
        key = ("glass", color)
        if key not in self.mats:
            m = self.plain("glass", (.55, .53, .50), rough=.07, coat=1)
            t, b = m.node_tree, m.node_tree.nodes["Principled BSDF"]
            face, ramp = t.nodes.new("ShaderNodeLayerWeight"), t.nodes.new("ShaderNodeMapRange")
            face.inputs[0].default_value = .5
            ramp.inputs["To Min"].default_value, ramp.inputs["To Max"].default_value = GLOW, GLOW * .22
            t.links.new(face.outputs["Facing"], ramp.inputs[0])
            t.links.new(ramp.outputs[0], b.inputs["Emission Strength"])
            b.inputs["Emission Color"].default_value = (*color, 1)
            self.mats[key] = m
        return self.mats[key]

    def picture(self, name, size, draw):
        img = Image.new("RGB", size)
        draw(ImageDraw.Draw(img), lambda px, wt=800: self.font(px, wt), img)
        path = self.cache / f"{name}.png"
        img.save(path)
        m = self.plain(name, (1, 1, 1), rough=.5, coat=.08)
        i = m.node_tree.nodes.new("ShaderNodeTexImage")
        i.image = bpy.data.images.load(str(path))
        m.node_tree.links.new(i.outputs[0], m.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
        return m

    @staticmethod
    def font(px, weight):
        f = ImageFont.truetype(str(ROOT / "studio/public/fonts/r6-Geist-Variable.ttf"), px)
        f.set_variation_by_axes([weight])
        return f

    # ---- shapes
    def add(self, name, data, mat, at=(0, 0, 0), smooth=False):
        ob = bpy.data.objects.new(name, data)
        self.scene.collection.objects.link(ob)
        ob.location = at
        if mat:
            data.materials.append(mat)
        if smooth and hasattr(data, "polygons"):
            data.shade_smooth()
        return ob

    def path(self, pts, r, mat, sides=6, cyclic=False):
        c = bpy.data.curves.new("path", "CURVE")
        c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = "3D", r, sides, True
        s = c.splines.new("POLY")
        s.points.add(len(pts) - 1)
        s.points.foreach_set("co", np.array([(*p, 1) for p in pts], np.float32).ravel())
        s.use_cyclic_u, s.use_smooth = cyclic, True
        return self.add("path", c, mat)

    def box(self, size, at, mat, bevel=.004):
        me = bpy.data.meshes.new("box")
        x, y, z = (v / 2 for v in size)
        me.from_pydata([(sx * x, sy * y, sz * z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
        ob = self.add("box", me, mat, at)
        if bevel:
            b = ob.modifiers.new("b", "BEVEL")
            b.width, b.segments = bevel, 3
        return ob

    def disc(self, r, depth, at, mat, axis="y", sides=28):
        me = bpy.data.meshes.new("disc")
        ring = [(math.cos(2 * math.pi * i / sides) * r, math.sin(2 * math.pi * i / sides) * r) for i in range(sides)]
        put = (lambda a, b, d: (a, d, b)) if axis == "y" else (lambda a, b, d: (a, b, d))
        me.from_pydata([put(a, b, s * depth / 2) for s in (-1, 1) for a, b in ring], [], [tuple(range(sides)), tuple(range(2 * sides - 1, sides - 1, -1))] + [(i, (i + 1) % sides, sides + (i + 1) % sides, sides + i) for i in range(sides)])
        ob = self.add("disc", me, mat, at)
        b = ob.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method = min(r, depth) * .2, 2, "ANGLE"
        return ob

    def quad(self, w, h, at, mat):
        me = bpy.data.meshes.new("quad")
        me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)])
        me.uv_layers.new().data.foreach_set("uv", [0, 0, 1, 0, 1, 1, 0, 1])
        return self.add("quad", me, mat, at)

    # ---- neon
    def tube(self, pts, x, z, base, color, group, lift=.036, r=TUBE):
        """One bent tube. Both ends turn back into the wall, painted black there, the way benders hide the electrodes."""
        y = base - lift
        front = [(x + a, y, z + b) for a, b in pts]
        lit = self.path(front, r, self.glass(color))
        self.group(lit, group)
        for end, near in ((front[0], front[1]), (front[-1], front[-2])):
            d = np.array(end) - np.array(near)
            d = d / (np.linalg.norm(d) + 1e-9)
            turn = [tuple(np.array(end) + d * .011 * math.sin(k) + np.array([0, .011 * (1 - math.cos(k)), 0])) for k in np.linspace(0, math.pi / 2, 6)]
            self.path(turn + [(turn[-1][0], base + .01, turn[-1][2])], r * 1.12, self.black, 4)
            self.disc(r * 2.0, .008, (turn[-1][0], base - .003, turn[-1][2]), self.china)
        # clear glass posts hold a long run off the wall
        run, last = 0.0, front[0]
        for p in front[1:-1]:
            run += math.dist(p, last)
            last = p
            if run > .17:
                run = 0.0
                self.disc(.0032, lift - r, (p[0], base - (lift - r) / 2, p[2]), self.china, sides=10)
                self.path([(p[0] + math.cos(k) * r * 1.12, p[1], p[2] + math.sin(k) * r * 1.12) for k in np.linspace(0, 2 * math.pi, 12)], .0009, self.steel, 2)

    def trough(self, strokes, x, z, base, reach, depth=.034):
        """The open metal letter behind a tube: it catches the light, and still shows the letter when the tube is dead."""
        shape = unary_union([LineString(s).buffer(reach, 12) for s in strokes])
        for poly in getattr(shape, "geoms", [shape]):
            c = bpy.data.curves.new("floor", "CURVE")
            c.dimensions, c.fill_mode, c.extrude = "2D", "BOTH", .0006
            for ring in [poly.exterior, *poly.interiors]:
                pts = list(ring.coords)[:-1]
                s = c.splines.new("POLY")
                s.points.add(len(pts) - 1)
                s.points.foreach_set("co", np.array([(a, b, 0, 1) for a, b in pts], np.float32).ravel())
                s.use_cyclic_u = True
                me, k = bpy.data.meshes.new("wall"), len(pts)
                me.from_pydata([(x + a, base - d, z + b) for d in (0, depth) for a, b in pts], [], [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)])
                wall = self.add("wall", me, self.tray)
                sol = wall.modifiers.new("s", "SOLIDIFY")
                sol.thickness, sol.offset = .0022, 0
            floor = self.add("floor", c, self.tray, (x, base - .001, z))
            floor.rotation_euler = (math.pi / 2, 0, 0)

    def text(self, words, cap, x, z, base, color, group, gap=.24, trough=0.0, r=TUBE, center=False, each=True):
        letters, width = nt.line(words, cap, gap)
        x = x - width / 2 if center else x
        for i, (_, strokes) in enumerate(letters):
            if trough:
                self.trough(strokes, x, z, base, trough)
            for s in strokes:
                self.tube(s, x, z, base, color, f"{group}{i}" if each else group, r=r)
        return width

    def cable(self, a, b, sag=.05, r=.0048, bow=.0):
        a, b = np.array(a, float), np.array(b, float)
        pts = [tuple(a + (b - a) * (3 * t * t - 2 * t ** 3 if bow else t) + np.array([bow * math.sin(math.pi * t), -sag * math.sin(math.pi * t), 0])) for t in np.linspace(0, 1, 28)]
        self.path(pts, r, self.black, 4)

    def transformer(self, x, z, w, h, label, name, group, lamp):
        d = .13
        self.box((w, d, h), (x, -d / 2 - .012, z), self.grey, .010)
        self.box((w + .016, d * .5, .022), (x, -d / 2 - .02, z + h / 2 - .004), self.grey, .006)
        front = -d - .012
        def plate(dr, font, img):
            iw, ih = img.size
            dr.rectangle((0, 0, iw, ih), fill=(226, 221, 206))
            dr.rounded_rectangle((14, 14, iw - 14, ih - 14), 26, outline=(24, 26, 30), width=9)
            size = 400
            while max(dr.textlength(t, font=font(size)) for t in label) > iw * .84 or size * len(label) * .98 > ih * .84:
                size -= 4
            for k, t in enumerate(label):
                dr.text((iw / 2, ih / 2 + (k - (len(label) - 1) / 2) * size * .94), t, font=font(size), fill=(20, 22, 26), anchor="mm")
        pw, ph = w * .84, h * .52
        self.box((pw + .006, .004, ph + .006), (x, front - .001, z - h * .10), self.steel, .001)
        self.quad(pw, ph, (x, front - .0036, z - h * .10), self.picture(name, (1100, round(1100 * ph / pw)), plate))
        for sx in (-1, 1):
            for sz in (-1, 1):
                self.disc(.0042, .004, (x + sx * (pw / 2 - .011), front - .005, z - h * .10 + sz * (ph / 2 - .011)), self.steel, sides=12)
        self.disc(.015, .012, (x + w * .34, front - .004, z + h * .33), self.steel)
        lens = self.disc(.0105, .016, (x + w * .34, front - .008, z + h * .33), self.glass(lamp))
        self.group(lens, group)
        for sx in (-.26, 0, .26):
            for k in range(3):
                self.disc(.0135 - .002 * k, .012, (x + sx * w, -d * .5, z + h / 2 + .014 + .013 * k), self.china, "z", 20)
        return [(x + sx * w, -d * .5, z + h / 2 + .05) for sx in (-.26, 0, .26)]

    # ---- the street
    def room(self):
        wall = self.scan("brick", "red_brick_03", 1.0, tint=(.80, .74, .74), gain=.72, rough=.72, bump=1.5)
        ground = self.scan("ground", "concrete_pavement", 1.6, tint=(.55, .57, .62), gain=.42, rough=.34, bump=.55, wet=True)
        me = bpy.data.meshes.new("wall")
        me.from_pydata([(-6, 0, -.1), (6, 0, -.1), (6, 0, 7), (-6, 0, 7)], [], [(0, 1, 2, 3)])
        self.add("wall", me, wall)
        me = bpy.data.meshes.new("ground")
        me.from_pydata([(-6, -9, GROUND), (6, -9, GROUND), (6, 0, GROUND), (-6, 0, GROUND)], [], [(0, 1, 2, 3)])
        self.add("ground", me, ground)
        self.box((12, .05, .11), (0, -.025, GROUND + .055), self.plain("kerb", (.05, .05, .052), rough=.3), .008)
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(ASSETS / "modular_metal_gutter/modular_metal_gutter.gltf"))
        new = [o for o in bpy.data.objects if o not in before]
        for o in new:
            if o.name.startswith("modular_metal_gutter_section"):
                for k in range(5):
                    c = o.copy()
                    c.location, c.scale = (-1.21, -.075, GROUND + .30 + k * .72), (.72,) * 3
                    self.scene.collection.objects.link(c)
        for o in new:
            bpy.data.objects.remove(o)
        world = bpy.data.worlds.new("night")
        self.scene.world = world
        env = world.node_tree.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(str(ASSETS / "cobblestone_street_night.hdr"))
        bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
        bg.inputs[1].default_value = .35
        world.node_tree.links.new(env.outputs[0], bg.inputs[0])
        self.layer.lightgroups.add(name="amb")
        self.groups.append("amb")
        world.lightgroup = "amb"
        lamp = bpy.data.lights.new("street", "AREA")
        lamp.energy, lamp.size, lamp.color = 260, .7, (.62, .76, 1)
        ob = self.add("street", lamp, None, (-3.6, -3.4, 5.2))
        ob.rotation_euler = (Matrix.Rotation(math.radians(0), 3, "Z") @ Matrix(((1, 0, 0), (0, 1, 0), (0, 0, 1)))).to_euler()
        ob.rotation_euler = (mathutils_look((-3.6, -3.4, 5.2), (0, 0, 1.2))).to_euler()
        self.group(ob, "street")

    def flash(self, at, group="arc", energy=3.0, color=(.62, .74, 1)):
        light = bpy.data.lights.new(group, "POINT")
        light.energy, light.shadow_soft_size, light.color = energy, .004, color
        self.group(self.add(group, light, None, at), group)


def mathutils_look(eye, to):
    from mathutils import Vector
    return (Vector(to) - Vector(eye)).to_track_quat("-Z", "Y")


def render(stage, shot, u, path, scale, samples):
    s = stage.scene
    eye, to, focal = shot.pose(u)
    cam = bpy.data.cameras.new("cam")
    ob = bpy.data.objects.new("cam", cam)
    s.collection.objects.link(ob)
    ob.location, ob.rotation_euler = eye, mathutils_look(eye, to).to_euler()
    cam.sensor_fit, cam.sensor_height, cam.clip_start = "VERTICAL", 36, .02
    cam.lens = focal * 36 / OVER
    s.camera = ob
    s.render.engine = "CYCLES"
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = round(W * OVER * scale), round(H * OVER * scale), 100
    c, v = s.cycles, stage.layer
    c.device, c.use_denoising, c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = "CPU", False, 7, 3, 4, 4
    c.sample_clamp_indirect, c.blur_glossy, c.caustics_reflective = 12, .3, False
    s.render.film_transparent = False
    c.use_adaptive_sampling = False
    s.render.use_compositing = True
    folder, stem = path.parent, path.stem

    def run(name, wire, depth="16", codec="ZIP", batch=None):
        """One pass through the compositor. wire(tree, out) adds the nodes; with no render layers among them nothing is rendered again."""
        tree = bpy.data.node_groups.new("comp", "CompositorNodeTree")
        out = tree.nodes.new("CompositorNodeOutputFile")
        out.format.media_type = "MULTI_LAYER_IMAGE"
        out.format.color_depth, out.format.exr_codec = depth, codec
        out.directory, out.file_name = str(folder), name
        wire(tree, out)
        s.compositing_node_group = tree
        bpy.ops.render.render(write_still=False)
        made = max(folder.glob(f"{name}*.exr"), key=lambda p: p.stat().st_mtime)
        s.compositing_node_group = None
        bpy.data.node_groups.remove(tree)
        return made

    def save(out, tree, kind, name, socket):
        out.file_output_items.new(kind, name)
        tree.links.new(socket, out.inputs[name])

    # the light, layer by layer, as it comes out of the renderer
    cam.dof.use_dof = bool(shot.stop)
    if shot.stop:
        cam.dof.aperture_fstop, cam.dof.focus_distance, cam.dof.aperture_blades = shot.stop, math.dist(eye, shot.focus(u)), 9
    c.samples, c.filter_width = samples, 1.5
    v.use_pass_z = False
    v.cycles.denoising_store_passes = True

    def raw(tree, out):
        layers = tree.nodes.new("CompositorNodeRLayers")
        for g in stage.groups:
            save(out, tree, "RGBA", g, layers.outputs[f"Combined_{g}"])
        save(out, tree, "RGBA", "albedo", layers.outputs["Denoising Albedo"])
        save(out, tree, "RGBA", "normal", layers.outputs["Denoising Normal"])

    noisy = run(f"raw_{stem}", raw)
    # the distances, sharp, so the picture can be moved to where the camera is between two plates
    v.use_pass_z, cam.dof.use_dof, c.samples, c.filter_width = True, False, 1, .01
    v.cycles.denoising_store_passes = False
    far = run(f"far_{stem}", lambda tree, out: save(out, tree, "FLOAT", "z", tree.nodes.new("CompositorNodeRLayers").outputs["Depth"]), "32")
    # noise goes in small batches: all layers at once would need more memory than a laptop has
    img = bpy.data.images.load(str(noisy))
    done = {}
    for k in range(0, len(stage.groups), 4):
        batch = stage.groups[k:k + 4]

        def clean(tree, out):
            src = tree.nodes.new("CompositorNodeImage")
            src.image = img
            for g in batch:
                d = tree.nodes.new("CompositorNodeDenoise")
                if samples < 40:  # a draft
                    d.inputs["Prefilter"].default_value, d.inputs["Quality"].default_value = "None", "Fast"
                elif samples < 100:
                    d.inputs["Prefilter"].default_value = "Fast"
                for name, layer in (("Image", g), ("Albedo", "albedo"), ("Normal", "normal")):
                    tree.links.new(src.outputs[layer], d.inputs[name])
                save(out, tree, "RGBA", g, d.outputs[0])

        made = run(f"clean_{stem}", clean)
        for part in OpenEXR.File(str(made)).parts:
            for name, ch in part.channels.items():
                done[name.split(".")[0]] = np.asarray(ch.pixels)[..., :3].astype(np.float16)
        made.unlink()
    bpy.data.images.remove(img)
    missing = set(stage.groups) - set(done)
    if missing:
        raise SystemExit(f"layers lost while cleaning {stem}: {sorted(missing)}")
    OpenEXR.File({"compression": OpenEXR.DWAA_COMPRESSION, "type": OpenEXR.scanlineimage}, {f"{g}.RGB": done[g] for g in stage.groups}).write(str(path) + ".part")
    noisy.unlink()
    far.rename(path.with_name(stem + "_z.exr"))
    pathlib.Path(str(path) + ".part").rename(path)
    bpy.data.objects.remove(ob)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("reel")
    p.add_argument("--shots", default="")
    p.add_argument("--scale", type=float, default=1)
    p.add_argument("--samples", type=int, default=160)
    p.add_argument("--first", action="store_true", help="only the first pose of each shot, for a look")
    p.add_argument("--resume", action="store_true")
    p.add_argument("--threads", type=int, default=0)
    p.add_argument("--part", default="1/1", help="every second view with 1/2 and 2/2, to run two at once")
    p.add_argument("--out", type=pathlib.Path)
    a = p.parse_args()
    film = runpy.run_path(str(ROOT / "reels" / a.reel / "film.py"))
    out = (a.out or ROOT / "out/neon" / a.reel / "plates").resolve()
    out.mkdir(parents=True, exist_ok=True)
    want, built = a.shots.split(",") if a.shots else list(film["VIEWS"]), None
    turn, of = map(int, a.part.split("/"))
    want = sorted(want, key=lambda n: film["VIEWS"][n].stage)
    want = want[(turn - 1) * len(want) // of:turn * len(want) // of]
    for name in want:
        view = film["VIEWS"][name]
        for k, u in enumerate(view.plates()[:1] if a.first else view.plates()):
            path = out / f"{name}_{k}.exr"
            if a.resume and path.exists():
                continue
            if built is None or built[0] != view.stage:
                built = (view.stage, Stage(film, view.stage, out))
                if a.threads:
                    built[1].scene.render.threads_mode, built[1].scene.render.threads = "FIXED", a.threads
            t = time.time()
            render(built[1], view, u, path, a.scale, a.samples)
            print(f"PLATE {path.name} {time.time() - t:.0f}s", flush=True)


if __name__ == "__main__":
    main()
