"""Films reel 166 frame by frame in Blender: a real camera, real flaps with printed faces, real lamps, moving props.
The timing (which flap is where) comes from tools/flap_core.py, the print from tools/flap_film.py, the plan from plan.py."""
import argparse
import math
import pathlib
import sys
import tempfile
import time

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path[:0] = [str(ROOT / "tools"), str(HERE)]
import cv2  # noqa: E402
import numpy as np  # noqa: E402

import bpy  # noqa: E402
import OpenEXR  # noqa: E402
import pyoidn  # noqa: E402

import flap_core as fc  # noqa: E402
import flap_film as ff  # noqa: E402
import flap_plates as pl  # noqa: E402
import studio_set  # noqa: E402

OUT = ROOT / "out/flap/166-hinglish-split-flap"
COLS = 5
SHUT = 0.5            # shutter, share of a frame


class Rig:
    """five giant modules"""

    def __init__(self, theme):
        self.art = ff.Print(theme)
        self.theme = theme
        self.root = bpy.data.objects.new("board", None)
        bpy.context.scene.collection.objects.link(self.root)
        R = self.root
        frame = pl.painted("frame", theme["frame"])
        dark = pl.principled("inside", (0.006, 0.006, 0.006), 0.8)[0]
        steel = pl.painted("steelb", {"color": [0.40, 0.36, 0.30], "rough": 0.34, "metal": 1.0, "dust": 0.3}, 4)
        self.edge = pl.principled("edge", (0.06, 0.055, 0.05), 0.5)[0]
        pl.sheet(COLS, 1, frame, R)
        w, h = COLS * fc.PW, fc.PH
        pl.box("back", (0, 0.05, 0), (w, 0.01, h), dark, R)
        for c in range(COLS + 1):
            pl.box(f"wall{c}", ((c - COLS / 2) * fc.PW, 0.028, 0), (0.0025, 0.055, h), dark, R)
        for z in (-h / 2, h / 2):
            pl.box("shelf", (0, 0.028, z), (w, 0.055, 0.003), dark, R)
        for c in range(COLS):
            cx, _ = fc.cell_centre(c, 0, COLS, 1)
            for sx in (-1, 1):
                pl.cylinder("spool", (cx + sx * (fc.FW / 2 + 0.0022), 0.0125, 0), 0.0118, 0.0014, dark, "X", R, 36)
                pl.cylinder("pin", (cx + sx * (fc.FW / 2 - 0.0005), -0.0001, 0), 0.0009, 0.0080, steel, "X", R, 12)
        self.mats = {}
        self.plain = self.face(" ", 0, (0, 9), None)
        self.top, self.bot, self.air = [], [], []
        for c in range(COLS):
            ta, ba = fc.rest_angles(0, c)
            for k in range(1, 6):                 # the pack behind
                self.flap(c, ta - 2.3 * k, 0.0022 * k)
                self.flap(c, ba + 1.5 * k, 0.0016 * k, long=0.0007 * k * (0.4 + fc.h01("j", c, k)))
            self.top.append(self.flap(c, ta, 0.0006))
            self.bot.append(self.flap(c, ba, 0.0003))
            self.air.append([self.flap(c, ta, 0) for _ in range(4)])

    def flap(self, c, deg, back, long=0.0):
        w, l0, l1, t = fc.FW / 2, fc.R0, fc.R0 + fc.FL + long, fc.TH / 2
        # thin plate with cut free corners; front face looks to -y while standing
        k = 0.0035
        P = [(-w, l0), (w, l0), (w, l1 - k), (w - k, l1), (-w + k, l1), (-w, l1 - k)]
        n = len(P)
        v = [(x, -t, z) for x, z in P] + [(x, t, z) for x, z in P]
        f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
        me = bpy.data.meshes.new("flap")
        me.from_pydata(v, [], f)
        for m in (self.plain, self.plain, self.edge):
            me.materials.append(m)
        uv = me.uv_layers.new(name="uv")
        for p in me.polygons:
            p.material_index = min(p.index, 2)
            for li in p.loop_indices:
                q = me.vertices[me.loops[li].vertex_index].co
                uv.data[li].uv = ((q.x + w) / (2 * w), (q.z - l0) / fc.FL)
        me.update()
        o = bpy.data.objects.new("flap", me)
        bpy.context.scene.collection.objects.link(o)
        o.parent = self.root
        o.location = (fc.cell_centre(c, 0, COLS, 1)[0], back, 0)
        o.rotation_euler[0] = math.radians(deg)
        for s in o.material_slots:
            s.link = "OBJECT"
        for i, m in enumerate((self.plain, self.plain, self.edge)):
            o.material_slots[i].material = m
        return o

    def face(self, ch, low, key, ink):
        k = (ch, low, key, tuple(ink or ()))
        if k in self.mats:
            return self.mats[k]
        a = self.art.half(ch, low, key, ink)
        h, w = a.shape[:2]
        im = bpy.data.images.new(f"f{len(self.mats)}", w, h, float_buffer=True, alpha=False)
        im.colorspace_settings.name = "Non-Color"
        im.pixels.foreach_set(np.dstack([a, np.ones((h, w), np.float32)]).astype(np.float32).ravel())
        im.update()
        im.pack()
        m, nt, b = pl.principled(f"face{len(self.mats)}", (0, 0, 0), self.theme["flap"]["rough"], 0, 0.22)
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image, t.extension = im, "EXTEND"
        nt.links.new(t.outputs[0], b.inputs["Base Color"])
        self.mats[k] = m
        return m

    def put(self, sol, t, times):
        """flaps for the frame that starts at t; times: moments inside the shutter"""
        for c in range(COLS):
            mod = sol["mods"][0, c]
            _, ba = fc.rest_angles(0, c)
            ta, _ = fc.rest_angles(0, c)
            top, _, _ = fc.shown(mod, times[-1])
            bottom, _, _ = None, None, None
            _, bottom, air0 = fc.shown(mod, times[0])
            _, _, air1 = fc.shown(mod, times[-1])
            ti, bi = ink_of(sol, c, top, times[-1]), ink_of(sol, c, bottom, times[0])
            self.top[c].material_slots[0].material = self.face(top, 0, (0, c), ti)
            self.bot[c].material_slots[1].material = self.face(bottom, 1, (0, c), bi)
            air = {f["t0"]: f for f in air0 + air1}
            fl = sorted(air.values(), key=lambda f: f["t0"])[-4:]
            for i, o in enumerate(self.air[c]):
                on = i < len(fl)
                o.hide_render = not on
                if not on:
                    continue
                f = fl[i]
                o.location[1] = -0.0002 * (len(fl) - i)
                o.material_slots[0].material = self.face(f["a"], 0, (0, c), f.get("ia"))
                o.material_slots[1].material = self.face(f["b"], 1, (0, c), f.get("ib"))
                o.animation_data_clear()
                for j, ts in enumerate(times):
                    o.rotation_euler[0] = math.radians(max(ta, angle_of(f, ts, ba)))
                    o.keyframe_insert("rotation_euler", index=0, frame=100 + SHUT * j / (len(times) - 1))
                linear(o)


def linear(o):
    act = o.animation_data.action
    cs = act.fcurves if hasattr(act, "fcurves") else [c for l in act.layers for s in l.strips for b in s.channelbags for c in b.fcurves]
    for c in cs:
        for k in c.keyframe_points:
            k.interpolation = "LINEAR"


def ink_of(sol, c, ch, t):
    """the ink of the flap that rests in module c at time t"""
    ink = sol["ink0"][c]
    for e in sol["inks"][c]:
        if e[0] <= t + 1e-6:
            ink = e[1]
    return ink


def angle_of(f, t, ba):
    """fall of one flap; a flap with `stick` stops half way, trembles, and lets go in time to land on its moment"""
    st = f.get("stick")
    if not st:
        return float(fc.flap_angle(t - f["t0"], f["t1"] - f["t0"], ba))
    a0, secs, fall = st["angle"], st["secs"], f["fall"]
    t_hold0 = f["t0"] + 0.55 * fall
    t_go = f["t1"] - 0.075
    if t < t_hold0:
        p = np.clip((t - f["t0"]) / (0.55 * fall), 0, 1)
        return 2 + (a0 - 2) * p ** 2
    if t < t_go:
        s = t - t_hold0
        creep = 9 * ((t - t_hold0) / max(1e-3, t_go - t_hold0)) ** 2
        return a0 + 7 * math.exp(-s * 5) * math.sin(s * 30) + 1.2 * math.sin(s * 41) * (0.4 + 0.6 * math.sin(s * 5.1) ** 2) + creep
    if t < f["t1"]:
        p = (t - t_go) / (f["t1"] - t_go)
        return a0 + 9 + (ba - a0 - 9) * p ** 1.7
    return float(fc.flap_angle(t - f["t1"] + 1.0, 1.0, ba, 9.0)) if t - f["t1"] < 0.12 else ba


# ---------------------------------------------------------------- pictures
def setup(threads):
    sc = pl.setup_scene(threads)
    c = sc.cycles
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces = 4, 2, 2
    c.adaptive_threshold = 0.05
    c.sample_clamp_direct, c.sample_clamp_indirect = 40.0, 3.0
    c.use_light_tree = True
    sc.render.use_motion_blur = True
    sc.render.motion_blur_shutter = SHUT
    c.use_light_tree = False
    c.transparent_max_bounces = 24
    sc.render.motion_blur_position = "START"
    v = sc.view_layers[0]
    v.use_pass_diffuse_direct = v.use_pass_diffuse_indirect = v.use_pass_mist = False
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.35, 0.25, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.004
    return sc


def shoot(spp, crop=None):
    """linear RGB of the picture or of a crop (x0, y0, x1, y1) in pixels from the top left"""
    sc = bpy.context.scene
    r = sc.render
    W, H = r.resolution_x, r.resolution_y
    r.use_border = r.use_crop_to_border = bool(crop)
    if crop:
        x0, y0, x1, y1 = crop
        r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0 / W, x1 / W, 1 - y1 / H, 1 - y0 / H
    sc.cycles.samples = spp
    with tempfile.TemporaryDirectory() as td:
        r.filepath = f"{td}/p"
        bpy.ops.render.render(write_still=True)
        ex = OpenEXR.File(str(next(pathlib.Path(td).iterdir())), separate_channels=True)
        ch = {k: np.array(v.pixels, np.float32) for p in ex.parts for k, v in p.channels.items()}

    def get(p, names="RGB"):
        return np.ascontiguousarray(np.stack([ch[next(k for k in ch if k.endswith(f"{p}.{n}"))] for n in names], -1))
    C = get("Combined")
    return pyoidn.denoise(C, albedo=np.ascontiguousarray(np.clip(get("Denoising Albedo"), 0, 1)), normal=get("Denoising Normal", "XYZ"), hdr=True)


class RCam:
    """a camera in real metres of the studio: pos, to, fov (vertical), px (where `to` sits in the frame), ap (aperture, real millimetres), focus"""

    def __init__(self, v, scale=1.0, over=1.0):
        K, D = studio_set.K, studio_set.DROP
        b = lambda p: np.array([p[0] * K, p[1] * K, (p[2] - D) * K], float)  # noqa: E731
        self.pos, to = b(v["pos"]), b(v["to"])
        fwd = (to - self.pos) / np.linalg.norm(to - self.pos)
        right = np.cross(fwd, [0, 0, 1.0]); right /= np.linalg.norm(right)
        up = np.cross(right, fwd)
        a = math.radians(v.get("roll", 0))
        right, up = right * math.cos(a) + up * math.sin(a), up * math.cos(a) - right * math.sin(a)
        self.R = np.stack([right, -up, fwd])
        self.f = (fc.H / 2) / math.tan(math.radians(v["fov"]) / 2) * scale
        self.w, self.h = (int(round(q * over * scale / 2)) * 2 for q in (fc.W, fc.H))
        px = v.get("px", [540, 800])
        # the target is moved in the frame by lens shift, so upright things stay upright
        self.cx, self.cy = self.w / 2 + (px[0] - fc.W / 2) * scale, self.h / 2 + (px[1] - fc.H / 2) * scale
        self.ap = v.get("ap", 25) / 1000 * K
        self.zf = float((self.R @ (b(v.get("focus", (0, 0, D))) - self.pos))[2])

    project = fc.Cam.project


class Scene:
    def __init__(self, plan, threads=4):
        self.plan = plan
        self.sc = setup(threads)
        self.S = studio_set.build_set()
        self.S.done()
        for o in self.S.objs:                 # every emitter and lamp goes to its own light group
            for m in o.data.materials:
                if m and m.name in self.S.of_mat:
                    o.lightgroup = self.S.of_mat[m.name]
        for o, g in self.S.lamps:
            o.lightgroup = g
        self.rig = Rig(plan.THEME)
        self.sol = plan.solve() if hasattr(plan, "solve") else None

    def camera(self, v, move=None, scale=1.0):
        cam = RCam(v, scale, v.get("over", 1.0))
        pl.set_camera(cam)
        return cam

    def camera_blur(self, cams):
        """camera places at the ends of the shutter"""
        o = self.sc.camera
        o.animation_data_clear()
        for j, (v, m, s) in enumerate(cams):
            self.camera(v, m, s)
            for p in ("location", "rotation_euler"):
                o.keyframe_insert(p, frame=100 + SHUT * j / (len(cams) - 1))
        linear(o)
        self.sc.frame_set(100)


def develop(x, theme, e=0.0, f=0, film=None):
    G = theme["grade"]
    k = 2.0 ** (G["exposure"] + e)
    h, w = x.shape[:2]
    gain = np.array([k * (1 + G["temp"]), k, k * (1 - G["temp"])], np.float32)
    if film is None:
        rng = np.random.default_rng(f)
        gr = cv2.GaussianBlur(rng.standard_normal((h, w)).astype(np.float32), (0, 0), 0.75)
        gr /= gr.std()
    else:
        gr = film
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot((xx - w / 2) / (w * 1.02), (yy - h / 2) / (h * 0.573))
    vig = (1 - G["vignette"] * d ** 2.2).clip(0.2, 1).astype(np.float32)
    out = np.empty((h, w, 3), np.uint8)
    ff.expose(x.astype(np.float32), gr, vig, gain, G["contrast"], G["sat"], G["black"], G["grain"], out)
    return out
