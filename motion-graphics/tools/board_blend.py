"""Blender helpers for the pictures a marker-board place is made of: CC0 scans, simple building blocks, lamp groups, one picture per group.

A scene is built in real metres, x right, y away from the viewer, z up. Everything that shines carries a group name; `shoot` renders the same
picture once per group and saves float16 linear light, already multiplied by alpha, the way tools/board_film.py wants it."""
import json
import math
import os
import pathlib
import random
import time
import urllib.request

import bpy  # noqa: E402
import cv2  # noqa: E402
import numpy as np  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "out/board/cache"
THREADS = int(os.environ.get("BOARD_THREADS", "3"))
UA = {"User-Agent": "board-tool/1.0"}


# ---------- CC0 scans (Poly Haven) ----------
def get(url, dst=None):
    if dst and dst.exists() and dst.stat().st_size:
        return None
    for n in range(4):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180).read()
            break
        except Exception as e:  # noqa: BLE001
            if n == 3:
                raise SystemExit(f"cannot fetch {url}: {e}")
            time.sleep(2)
    if dst:
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_bytes(data)
    return data


def scan(k):
    """paths of colour, roughness and normal picture of a texture"""
    out = {s: CACHE / "tex" / f"{k}_{s}.jpg" for s in ("diff", "rough", "nor")}
    if not out["diff"].exists():
        f = json.loads(get(f"https://api.polyhaven.com/files/{k}"))
        for s, names in (("rough", ("Rough", "rough")), ("nor", ("nor_gl",)), ("diff", ("Diffuse", "diffuse", "col_1", "Color"))):
            for n in names:
                if n in f:
                    get(f[n]["2k"]["jpg"]["url"], out[s])
                    break
    return {s: p for s, p in out.items() if p.exists()}


def model_file(k):
    d = CACHE / "models" / k
    if not (d / "ok").exists():
        g = json.loads(get(f"https://api.polyhaven.com/files/{k}"))["gltf"]["1k"]["gltf"]
        get(g["url"], d / f"{k}.gltf")
        for rel, v in g["include"].items():
            p = (d / rel).resolve()
            if d.resolve() in p.parents:
                get(v["url"], p)
        (d / "ok").write_text("ok")
    return d / f"{k}.gltf"


def hdri(k, res="4k"):
    p = CACHE / "hdri" / f"{k}_{res}.hdr"
    get(f"https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/{res}/{k}_{res}.hdr", p)
    return p


# ---------- scene ----------
class Scene:
    """the things in front of the camera and the lamps, each lamp in a group"""

    def __init__(self, seed=1):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.S = bpy.context.scene
        self.rng = random.Random(seed)
        self.mats, self.boxes, self.glow, self.lamps, self.worlds, self.only = {}, {}, [], [], {}, {}
        self.S.world = bpy.data.worlds.new("w")
        self.S.world.use_nodes = True

    # -- materials
    def _new(self, name):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        self.mats[name] = m
        return m, m.node_tree.nodes, m.node_tree.links, m.node_tree.nodes.get("Principled BSDF")

    def plain(self, name, col, rough=0.6, metal=0.0, spec=0.5):
        if name not in self.mats:
            m, n, l, b = self._new(name)
            b.inputs["Base Color"].default_value = (*col, 1)
            b.inputs["Roughness"].default_value = rough
            b.inputs["Metallic"].default_value = metal
            b.inputs["Specular IOR Level"].default_value = spec
        return name

    def scan(self, name, tex, size=2.0, tint=(1, 1, 1), stain=0.45, rough=1.0, bump=0.7, big=0.35, sat=1.0):
        """a scanned surface, `size` metres a tile, laid on by world position; stains and slow changes of tone hide the repeat"""
        if name in self.mats:
            return name
        f = scan(tex)
        m, n, l, b = self._new(name)
        geo = n.new("ShaderNodeNewGeometry")
        wob = n.new("ShaderNodeTexNoise")
        wob.inputs["Scale"].default_value = 0.13
        add = n.new("ShaderNodeVectorMath")
        add.operation = "SCALE"
        add.inputs["Scale"].default_value = 1 / size
        l.new(geo.outputs["Position"], add.inputs[0])

        def img(path, data):
            t = n.new("ShaderNodeTexImage")
            t.image = bpy.data.images.load(str(path), check_existing=True)
            t.projection, t.projection_blend = "BOX", 0.1
            if data:
                t.image.colorspace_settings.name = "Non-Color"
            l.new(add.outputs[0], t.inputs[0])
            return t
        c = img(f["diff"], False)
        hs = n.new("ShaderNodeHueSaturation")
        hs.inputs["Saturation"].default_value = sat
        l.new(c.outputs[0], hs.inputs["Color"])
        mul = n.new("ShaderNodeMix")
        mul.data_type, mul.blend_type = "RGBA", "MULTIPLY"
        mul.inputs["Factor"].default_value = 1
        l.new(hs.outputs[0], mul.inputs["A"])
        mul.inputs["B"].default_value = (*tint, 1)
        out = mul.outputs["Result"]
        for sc, lo, hi, st in ((big, 0.35, 0.7, stain), (big * 7, 0.4, 0.75, stain * 0.5)):
            no = n.new("ShaderNodeTexNoise")
            no.inputs["Scale"].default_value = sc
            no.inputs["Detail"].default_value = 3
            sq = n.new("ShaderNodeMapping")
            sq.inputs["Scale"].default_value = (1, 1, 0.35)       # rain runs down walls
            l.new(geo.outputs["Position"], sq.inputs[0])
            l.new(sq.outputs[0], no.inputs["Vector"])
            mr = n.new("ShaderNodeMapRange")
            mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = lo, hi
            mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = 1 + st * 0.3, 1 - st
            l.new(no.outputs[0], mr.inputs[0])
            mm = n.new("ShaderNodeMix")
            mm.data_type, mm.blend_type = "RGBA", "MULTIPLY"
            mm.inputs["Factor"].default_value = 1
            l.new(out, mm.inputs["A"])
            l.new(mr.outputs[0], mm.inputs["B"])
            out = mm.outputs["Result"]
        l.new(out, b.inputs["Base Color"])
        if "rough" in f:
            r = n.new("ShaderNodeMath")
            r.operation = "MULTIPLY"
            r.inputs[1].default_value = rough
            l.new(img(f["rough"], True).outputs[0], r.inputs[0])
            l.new(r.outputs[0], b.inputs["Roughness"])
        bp = n.new("ShaderNodeBump")                               # the picture itself as relief: works on every face without tangents
        bp.inputs["Strength"].default_value = bump
        bp.inputs["Distance"].default_value = 0.012
        bw = n.new("ShaderNodeRGBToBW")
        l.new(c.outputs[0], bw.inputs[0])
        l.new(bw.outputs[0], bp.inputs["Height"])
        l.new(bp.outputs[0], b.inputs["Normal"])
        return name

    def emit(self, name, col, power, group):
        if name not in self.mats:
            m, n, l, b = self._new(name)
            b.inputs["Base Color"].default_value = (0, 0, 0, 1)
            b.inputs["Emission Color"].default_value = (*col, 1)
            b.inputs["Emission Strength"].default_value = power
            self.glow.append((b, power, group))
        return name

    def cloth(self, name, col, through=0.6):
        """curtain, lampshade, blind: light comes through"""
        if name not in self.mats:
            m, n, l, b = self._new(name)
            b.inputs["Base Color"].default_value = (*col, 1)
            b.inputs["Roughness"].default_value = 0.9
            t = n.new("ShaderNodeBsdfTranslucent")
            t.inputs[0].default_value = (*col, 1)
            x = n.new("ShaderNodeMixShader")
            x.inputs[0].default_value = through
            l.new(b.outputs[0], x.inputs[1])
            l.new(t.outputs[0], x.inputs[2])
            l.new(x.outputs[0], n.get("Material Output").inputs[0])
        return name

    def glass(self, name="pane", tint=(0.012, 0.014, 0.018)):
        """a window seen from outside when nobody has light on: dark, with the sky in it"""
        if name not in self.mats:
            self.plain(name, tint, 0.06, 0, 0.9)
        return name

    # -- things
    def box(self, c, s, mat):
        self.boxes.setdefault(mat, []).append((c[0] - s[0] / 2, c[0] + s[0] / 2, c[1] - s[1] / 2, c[1] + s[1] / 2, c[2] - s[2] / 2, c[2] + s[2] / 2))

    def span(self, x0, x1, y0, y1, z0, z1, mat):
        if x1 > x0 and y1 > y0 and z1 > z0:
            self.boxes.setdefault(mat, []).append((x0, x1, y0, y1, z0, z1))

    def wall(self, x0, x1, z0, z1, y0, y1, holes, mat):
        """a wall with rectangular openings (x0,x1,z0,z1)"""
        xs = sorted({x0, x1, *[h[0] for h in holes], *[h[1] for h in holes]})
        zs = sorted({z0, z1, *[h[2] for h in holes], *[h[3] for h in holes]})
        for a, b in zip(xs, xs[1:]):
            run = None
            for c, d in [*zip(zs, zs[1:]), (None, None)]:
                solid = c is not None and not any(h[0] <= a and b <= h[1] and h[2] <= c and d <= h[3] for h in holes)
                if solid and run is None:
                    run = [c, d]
                elif solid:
                    run[1] = d
                elif run:
                    self.span(a, b, y0, y1, run[0], run[1], mat)
                    run = None

    def mesh(self, name, verts, faces, mat, smooth=False):
        me = bpy.data.meshes.new(name)
        me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
        me.materials.append(self.mats[mat])
        if smooth:
            me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        o = bpy.data.objects.new(name, me)
        self.S.collection.objects.link(o)
        return o

    def prism(self, pts, y0, y1, mat):
        """a flat outline (x, z), counter clockwise from the viewer, with thickness"""
        n = len(pts)
        v = [(x, y0, z) for x, z in pts] + [(x, y1, z) for x, z in pts]
        f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
        return self.mesh("prism", v, f, mat)

    def tube(self, a, b, r, mat, r2=None, seg=16, caps=True):
        a, b = np.array(a, float), np.array(b, float)
        d = (b - a) / np.linalg.norm(b - a)
        p = np.cross(d, [0, 0, 1] if abs(d[2]) < 0.9 else [1, 0, 0])
        p /= np.linalg.norm(p)
        q = np.cross(d, p)
        v = [c + rr * (math.cos(t) * p + math.sin(t) * q) for c, rr in ((a, r), (b, r if r2 is None else r2)) for t in np.linspace(0, 2 * math.pi, seg, endpoint=False)]
        f = [(i, (i + 1) % seg, (i + 1) % seg + seg, i + seg) for i in range(seg)]
        if caps:
            f += [tuple(range(seg))[::-1], tuple(range(seg, 2 * seg))]
        return self.mesh("tube", v, f, mat, True)

    def ball(self, c, r, mat, squash=(1, 1, 1)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, location=c)
        o = bpy.context.object
        o.scale = [r * s for s in squash]
        o.data.materials.append(self.mats[mat])
        o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons))
        return o

    def person(self, c, height=1.72, turn=0.0, mat=None, pose="stand", seed=0):
        """a soft dark figure for lit windows; feet at c"""
        r = random.Random(seed)
        mat = mat or self.plain("figure", (0.02, 0.018, 0.02), 0.9)
        k = height / 1.72
        parts = [((0, 0, 1.58), (0.085, 0.10, 0.118)), ((0, 0, 1.44), (0.05, 0.05, 0.09)), ((0, 0, 1.24), (0.195, 0.11, 0.18)), ((0, 0, 1.05), (0.16, 0.10, 0.2)), ((0, 0, 0.88), (0.165, 0.115, 0.14))]
        limbs = [((0.09, 0, 0.85), (0.11, 0, 0.45), (0.12, 0.02, 0.04), 0.075), ((-0.09, 0, 0.85), (-0.1, 0, 0.45), (-0.11, 0.02, 0.04), 0.075)]
        arm = {"stand": [((0.2, 0, 1.33), (0.27, -0.02, 1.06), (0.2, -0.15, 0.9)), ((-0.2, 0, 1.33), (-0.27, 0, 1.06), (-0.25, -0.03, 0.82))],
               "phone": [((0.2, 0, 1.33), (0.3, -0.05, 1.12), (0.12, -0.08, 1.52)), ((-0.2, 0, 1.33), (-0.28, 0, 1.06), (-0.24, -0.05, 0.82))],
               "wave": [((0.2, 0, 1.33), (0.38, -0.05, 1.45), (0.42, -0.08, 1.75)), ((-0.2, 0, 1.33), (-0.28, 0, 1.06), (-0.24, -0.05, 0.82))]}[pose]
        limbs += [(*a, 0.048) for a in arm]
        parts.append(((0, 0.02, 1.62 + 0.01 * r.random()), (0.098, 0.112, 0.115)))
        obs = [self.ball(p, 1, mat, s) for p, s in parts]
        for a, b, d, w in limbs:
            for p, q in ((a, b), (b, d)):
                obs.append(self.tube(p, q, w, mat, w * 0.86))
                obs.append(self.ball(q, w * 0.9, mat))
        with bpy.context.temp_override(active_object=obs[0], selected_editable_objects=obs, object=obs[0], selected_objects=obs):
            bpy.ops.object.join()
        o = obs[0]
        bpy.context.view_layer.objects.active = o
        for ob in bpy.context.selected_objects:
            ob.select_set(False)
        o.select_set(True)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        rm = o.modifiers.new("r", "REMESH")
        rm.mode, rm.voxel_size, rm.use_smooth_shade = "VOXEL", 0.022, True
        sm = o.modifiers.new("s", "SMOOTH")
        sm.iterations = 5
        o.location, o.rotation_euler, o.scale = c, (0, 0, turn), (k, k, k)
        return o

    def model(self, k, at=(0, 0, 0), turn=0.0, scale=1.0, height=None, tint=None):
        """a scanned object, standing on `at`, turned round the vertical (degrees); `height` in metres scales it"""
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(model_file(k)))
        new = [o for o in bpy.data.objects if o not in before]
        bpy.context.view_layer.update()
        lo, hi = bounds(new)
        root = bpy.data.objects.new(k, None)
        self.S.collection.objects.link(root)
        for o in new:
            if o.parent is None:
                m = o.matrix_world.copy()
                o.parent = root
                o.matrix_world = m
        s = scale * (height / (hi[2] - lo[2]) if height else 1)
        a = math.radians(turn)
        cx, cy = (lo[0] + hi[0]) / 2 * s, (lo[1] + hi[1]) / 2 * s
        root.scale, root.rotation_euler = (s, s, s), (0, 0, a)
        root.location = (at[0] - cx * math.cos(a) + cy * math.sin(a), at[1] - cx * math.sin(a) - cy * math.cos(a), at[2] - lo[2] * s)
        bpy.context.view_layer.update()
        root["parts"] = [o.name for o in new]
        return root

    def fill(self, root, r, full=.85):
        """books, boxes and rolls on every board of a shelf that came in with model()"""
        from mathutils import Vector
        bpy.context.view_layer.update()
        lo, hi = bounds([bpy.data.objects[n] for n in root["parts"]])
        dg, cx, cy, z, boards = bpy.context.evaluated_depsgraph_get(), (lo[0] + hi[0]) / 2 + .03, (lo[1] + hi[1]) / 2, hi[2] + .1, []
        while z > lo[2]:
            ok, p, nrm, *_ = self.S.ray_cast(dg, Vector((cx, cy, z)), Vector((0, 0, -1)))
            if not ok or p.z < lo[2]:
                break
            if nrm.z > .7:
                boards.append(p.z)
            z = p.z - .004
        tones = [(.30, .06, .04), (.07, .12, .20), (.42, .36, .26), (.06, .14, .09), (.50, .46, .40), (.22, .11, .05), (.06, .055, .055), (.35, .22, .07)]
        for i, b in enumerate(boards):
            room = (boards[i - 1] - b - .06) if i else .34
            if room < .1:
                continue
            x, end = lo[0] + .07, hi[0] - .07
            while x < end - .05:
                k = r.random()
                if k > full:
                    x += r.uniform(.08, .3)
                elif k < .16:                                                   # a box
                    w, h = r.uniform(.2, .36), r.uniform(.4, .8) * min(room, .32)
                    if x + w < end:
                        self.box((x + w / 2, cy, b + h / 2), (w, (hi[1] - lo[1]) * .7, h), self.plain(f"case{r.randrange(3)}", [(.30, .20, .11), (.09, .10, .10), (.42, .38, .30)][r.randrange(3)], .8))
                    x += w + .03
                elif k < .24:                                                   # rolls of drawings, end on
                    for q in range(r.randrange(2, 5)):
                        self.tube((x + .04 + q * .075, cy - .15, b + .037), (x + .04 + q * .075, cy + .15, b + .037), .035, self.plain("paper", (.62, .58, .50), .85))
                    x += .36
                else:                                                           # a run of books
                    for _ in range(r.randrange(4, 12)):
                        w, h = r.uniform(.018, .05), r.uniform(.6, .92) * min(room, .32)
                        if x + w > end:
                            break
                        self.box((x + w / 2, hi[1] - .2 if hi[1] - lo[1] > .45 else cy, b + h / 2), (w * .93, .2, h), self.plain(f"bk{(q := r.randrange(8))}", tones[q], .7))
                        x += w
                    x += .02
        return boards

    # -- light
    def lamp(self, at, col, power, group, size=0.1, to=None, spot=None, shape=None):
        d = bpy.data.lights.new("l", "SPOT" if spot else "AREA" if shape else "POINT")
        d.energy, d.color = power, col
        if shape:
            d.shape, d.size, d.size_y = "RECTANGLE", *shape
        else:
            d.shadow_soft_size = size
        if spot:
            d.spot_size, d.spot_blend = math.radians(spot), 0.6
        o = bpy.data.objects.new("l", d)
        self.S.collection.objects.link(o)
        o.location = at
        if to is not None:
            from mathutils import Vector
            o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
        self.lamps.append((o, group))
        return o

    def sky(self, group, top, horizon, side=(0, 0, 0), side_dir=(-1, -0.4, 0.3), power=1.0):
        """soft light from all around: colour above, colour at the horizon, and a brighter patch in one direction"""
        self.worlds[group] = (top, horizon, side, side_dir, power)

    def _world(self, group):
        t = self.S.world.node_tree
        t.nodes.clear()
        out, bg = t.nodes.new("ShaderNodeOutputWorld"), t.nodes.new("ShaderNodeBackground")
        t.links.new(bg.outputs[0], out.inputs[0])
        if group not in self.worlds:
            bg.inputs[0].default_value = (0, 0, 0, 1)
            return
        top, hor, side, sd, power = self.worlds[group]
        g, l = t.nodes.new("ShaderNodeTexCoord"), t.links
        sep = t.nodes.new("ShaderNodeSeparateXYZ")
        l.new(g.outputs["Generated"], sep.inputs[0])
        r = t.nodes.new("ShaderNodeValToRGB")
        r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = (*hor, 1), (*top, 1)
        r.color_ramp.elements[1].position = 0.6
        l.new(sep.outputs[2], r.inputs[0])
        dot = t.nodes.new("ShaderNodeVectorMath")
        dot.operation = "DOT_PRODUCT"
        dot.inputs[1].default_value = np.array(sd) / np.linalg.norm(sd)
        l.new(g.outputs["Generated"], dot.inputs[0])
        r2 = t.nodes.new("ShaderNodeValToRGB")
        r2.color_ramp.elements[0].position, r2.color_ramp.elements[0].color = 0.3, (0, 0, 0, 1)
        r2.color_ramp.elements[1].color = (*side, 1)
        l.new(dot.outputs["Value"], r2.inputs[0])
        mx = t.nodes.new("ShaderNodeMix")
        mx.data_type, mx.blend_type = "RGBA", "ADD"
        mx.inputs["Factor"].default_value = 1
        l.new(r.outputs[0], mx.inputs["A"])
        l.new(r2.outputs[0], mx.inputs["B"])
        l.new(mx.outputs["Result"], bg.inputs[0])
        bg.inputs[1].default_value = power

    def flush(self):
        """the collected boxes become one mesh per material"""
        for mat, bs in self.boxes.items():
            v, f = [], []
            for x0, x1, y0, y1, z0, z1 in bs:
                i = len(v)
                v += [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
                f += [(i, i + 1, i + 5, i + 4), (i + 1, i + 2, i + 6, i + 5), (i + 2, i + 3, i + 7, i + 6), (i + 3, i, i + 4, i + 7), (i + 4, i + 5, i + 6, i + 7), (i + 3, i + 2, i + 1, i)]
            self.mesh("boxes_" + mat, v, f, mat)
        self.boxes = {}

    def tag(self, obs, group, show=True):
        """things that exist only in the picture of one group (show) or are missing there (show=False): panes, open windows"""
        for o in obs if isinstance(obs, (list, tuple)) else [obs]:
            self.only[o.name] = (group, show)

    # -- camera and pictures
    def view(self, x0, x1, z0, z1, px, eye=None, plane=0.0, look=1, clip=(0.05, 500)):
        """a picture that covers exactly x0..x1, z0..z1 of the plane y = plane. No eye: seen from infinitely far. look 1: towards +y, -1: towards us,
        then the picture is mirrored in x as somebody outside sees it. px pixels a metre."""
        cd = bpy.data.cameras.new("c")
        co = bpy.data.objects.new("c", cd)
        self.S.collection.objects.link(co)
        self.S.camera = co
        w, h = x1 - x0, z1 - z0
        R = self.S.render
        R.resolution_x, R.resolution_y = max(2, round(w * px)), max(2, round(h * px))
        cd.sensor_fit = "HORIZONTAL" if w >= h else "VERTICAL"
        big = max(w, h)
        cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
        co.rotation_euler = (math.pi / 2, 0, 0 if look > 0 else math.pi)
        if eye is None:
            cd.type, cd.ortho_scale = "ORTHO", big
            co.location = (cx, plane - look * 100, cz)
        else:
            d = abs(plane - eye[1])
            cd.sensor_width = cd.sensor_height = 36
            cd.lens = 36 * d / big
            cd.shift_x, cd.shift_y = (cx - eye[0]) * look / big, (cz - eye[2]) / big
            co.location = eye
        cd.clip_start, cd.clip_end = clip
        return co

    def top(self, x0, x1, y0, y1, px, z=0.0, up=50):
        """a picture of the floor from above; its first row is the far edge y1"""
        co = self.view(x0, x1, 0, y1 - y0, px)
        co.rotation_euler, co.location = (0, 0, 0), ((x0 + x1) / 2, (y0 + y1) / 2, z + up)
        return co

    def shoot(self, groups, spp=64, bounces=5, clamp=8, tmp="/tmp"):
        """-> {group: H x W x 3 float32}, alpha"""
        self.flush()
        R, C = self.S.render, self.S.cycles
        R.engine = "CYCLES"
        R.threads_mode, R.threads = "FIXED", THREADS
        R.film_transparent = True
        R.image_settings.file_format, R.image_settings.color_mode, R.image_settings.color_depth = "OPEN_EXR", "RGBA", "32"
        C.samples, C.use_adaptive_sampling, C.adaptive_threshold = spp, False, 0.04
        C.max_bounces = C.glossy_bounces = C.transmission_bounces = bounces
        C.diffuse_bounces, C.transparent_max_bounces = min(bounces, 3), 12
        C.sample_clamp_indirect, C.sample_clamp_direct = clamp, 0
        C.use_denoising, C.denoiser = True, "OPENIMAGEDENOISE"
        C.caustics_reflective = C.caustics_refractive = False
        out, al = {}, None
        for g in groups:
            t = time.time()
            for b, p, gg in self.glow:
                b.inputs["Emission Strength"].default_value = p if gg == g else 0
            for o, gg in self.lamps:
                o.hide_render = gg != g
            for name, (gg, show) in self.only.items():
                bpy.data.objects[name].hide_render = (gg == g) != show
            self._world(g)
            p = pathlib.Path(tmp) / f"bb_{os.getpid()}_{g}.exr"
            R.filepath = str(p)
            bpy.ops.render.render(write_still=True)
            im = bpy.data.images.load(str(p))
            a = np.empty(len(im.pixels), np.float32)
            im.pixels.foreach_get(a)
            a = a.reshape(im.size[1], im.size[0], 4)[::-1]
            bpy.data.images.remove(im)
            p.unlink()
            out[g] = np.maximum(a[..., :3], 0)
            al = a[..., 3] if al is None else np.maximum(al, a[..., 3])
            print(f"  {g} {R.resolution_x}x{R.resolution_y} {time.time() - t:.0f}s", flush=True)
        return out, np.clip(al, 0, 1)


def bounds(obs):
    from mathutils import Vector
    p = np.array([o.matrix_world @ Vector(c) for o in obs if o.type == "MESH" for c in o.bound_box])
    return p.min(0), p.max(0)


def noise(h, w, cell, seed=0, octaves=4):
    """soft random picture 0..1 for hand made textures"""
    r = np.random.default_rng(seed)
    out, amp, tot = np.zeros((h, w), np.float32), 1.0, 0
    for _ in range(octaves):
        a = r.random((max(2, int(h / cell) + 2), max(2, int(w / cell) + 2))).astype(np.float32)
        out += amp * cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC)
        tot += amp
        amp *= 0.5
        cell = max(1.0, cell / 2)
    return np.clip(out / tot, 0, 1)
