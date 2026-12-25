"""Render the frames of reel 164 as linear pictures: python render.py --frames 0-866 --spp 24 --out <dir> [--scale .5] [--part k/n]"""
import argparse
import math
import pathlib
import sys
import tempfile
import time

import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parents[1] / "tools"), str(HERE)]
import bpy  # noqa: E402
import OpenEXR  # noqa: E402
import pyoidn  # noqa: E402
from mathutils import Matrix  # noqa: E402
import flap_core as fc  # noqa: E402
import place  # noqa: E402
import plan  # noqa: E402

POWER = dict(key=70, fill=26, rimr=14, riml=22, alarm=85, gold=26, tray=3.2, row_m=4.6, row_b=4.0, drum=3.0)


def scene(threads):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device, c.use_denoising, c.use_adaptive_sampling = "CPU", False, True
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = 3, 1, 2, 0
    c.sample_clamp_indirect, c.sample_clamp_direct = 3.0, 0
    c.caustics_reflective = c.caustics_refractive = False
    c.use_light_tree = False
    sc.render.threads_mode, sc.render.threads = "FIXED", threads
    sc.render.use_persistent_data = True
    sc.render.use_motion_blur, sc.render.motion_blur_shutter, sc.render.motion_blur_position = True, 1.0, "START"
    sc.view_settings.view_transform = "Raw"
    s = sc.render.image_settings
    s.media_type = "MULTI_LAYER_IMAGE"
    s.file_format, s.color_depth, s.exr_codec = "OPEN_EXR_MULTILAYER", "32", "NONE"
    v = sc.view_layers[0]
    v.cycles.denoising_store_passes = True
    v.use_pass_mist = True
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (.020, .012, .022, 1)
    w.mist_settings.start, w.mist_settings.depth, w.mist_settings.falloff = 0, 20, "LINEAR"
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    sc.camera = cam
    return sc


class Film:
    def __init__(self, threads):
        self.sc = scene(threads)
        self.M = place.build()
        self.F = plan.solve(self.M["tiles"])
        self.moving = set()
        self.tokens = None
        for p in plan.problems(self.F)[:20]:
            print("PROBLEM", p)
        tk = HERE / "tokens.npz"
        if tk.exists():
            z = np.load(tk)
            self.tok = {k: z[k] for k in z.files}
            self.tokens = []
            for i in range(self.tok["loc"].shape[1]):
                o = place.new_obj("token", self.M["token_mesh"])
                o.rotation_mode = "QUATERNION"
                self.tokens.append(o)

    # ---- motion inside one open shutter: frame 1 is the start, frame 2 the end
    def move(self, o, path, a, b, index=-1):
        setattr(o, path, a) if index < 0 else getattr(o, path).__setitem__(index, a)
        o.keyframe_insert(path, index=index, frame=1)
        setattr(o, path, b) if index < 0 else getattr(o, path).__setitem__(index, b)
        o.keyframe_insert(path, index=index, frame=2)
        self.moving.add(o)

    def pose(self, f, scale):
        for o in self.moving:
            o.animation_data_clear()
        self.moving.clear()
        M, F, P = self.M, self.F, plan
        t = f / P.FPS
        t1 = t + .5 / P.FPS
        tm = (t + t1) / 2
        for k, m in M["mods"].items():
            top, bot, _ = P.shown(F, k, tm)
            _, _, air = P.shown(F, k, t1)
            old = [e for e in air if t < e["t1"] + .10]
            m.put(m.top, P.shown(F, k, t)[0] if len(old) < len(air) else top, top)
            m.put(m.bot, bot, bot)
            old = old[-len(m.air_objs):]
            for o, e in zip(m.air_objs, old + [None] * 9):
                o.hide_render = e is None
                if e:
                    m.put(o, e["a"], e["b"])
                    a0, a1 = (P.angle(e, max(x, e["t0"]), m.rest) for x in (t, t1))
                    self.move(o, "rotation_euler", math.radians(a0), math.radians(a1), 0)
        L = P.lamps(tm)
        for n, o in M["lights"].items():
            g = "drum" if n.startswith("drum") else n
            o.data.energy = POWER[g] * L[g]
            if n in ("gold", "tray"):                   # before the jackpot the tray stays quiet
                o.visible_glossy = tm > P.JACKPOT - .1
            if n.startswith(("row", "drum")):
                s = L["sour"]
                o.data.color = (1.0, .80 - .02 * s, .55 - .30 * s)
        for i, u in enumerate(M["units"]):
            (x0, y0), (x1, y1) = P.unit(i, t), P.unit(i, t1)
            u.location = (x0, y0, place.DRUM_Z)
            if abs(y1 - y0) > 1e-5:
                self.move(u, "location", (x0, y0, place.DRUM_Z), (x1, y1, place.DRUM_Z))
            pm, a, b = M["paint"][i]
            q = P.painted(tm)
            pm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*[x * (1 - q) + y * q for x, y in zip(a, b)], 1)
        l0, l1 = math.radians(P.lever(t)), math.radians(P.lever(t + .5 * (t1 - t)))
        M["lever"].rotation_euler[0] = l0
        if abs(l1 - l0) > 1e-4:
            self.move(M["lever"], "rotation_euler", l0, l1, 0)
        s = L["sour"]
        for o, g, k in M["bulbs"]:
            x = P.bulb(tm, k, L) * (9 if g == "edge" else 7) + .05
            o.color = (x, x * (.62 + .10 * s), x * (.26 - .16 * s), 1)
        for g, objs in enumerate(M["house"]):
            q = L["house"]
            if P.SPAM < tm < P.MACHINE:                # the neighbours go dark one after another
                q = .75 * (1 - P.ease((tm - P.SPAM - .15 - .13 * (g * 5 % 13)) / .25)) + .012
            for o, c, gain in objs:
                o.color = (*[q * gain * x for x in c], 1)
            M["house_l"][g][0].data.energy = M["house_l"][g][1] * q
        for i, (o, c) in enumerate(M["neon"]):
            o.color = (*[14 * L["neon"] * x for x in c], 1)
        for o, i, j in M["ceil"]:
            x = 9 * L["ceil"] * (.55 + .45 * math.cos(2 * math.pi * (i / 5 + j / 9 - tm * .7)))
            o.color = (x, .60 * x, .25 * x, 1)
        if self.tokens:
            a, b = (np.clip((x - float(self.tok["t0"])) * float(self.tok["rate"]), 0, len(self.tok["loc"]) - 1) for x in (t, t1))
            on = t1 > float(self.tok["t0"])
            def at(q, i):
                j = int(q)
                k = min(j + 1, len(self.tok["loc"]) - 1)
                r0, r1 = self.tok["rot"][j, i], self.tok["rot"][k, i]
                r1 = r1 if r0 @ r1 > 0 else -r1
                r = r0 + (r1 - r0) * (q - j)
                return tuple(self.tok["loc"][j, i] + (self.tok["loc"][k, i] - self.tok["loc"][j, i]) * (q - j)), tuple(r / np.linalg.norm(r))
            for i, o in enumerate(self.tokens):
                o.hide_render = not on or t1 < float(self.tok["born"][i])
                if o.hide_render:
                    continue
                (p0, r0), (p1, r1) = at(a, i), at(b, i)
                o.location, o.rotation_quaternion = p0, r0
                if np.abs(np.subtract(p1, p0)).max() > 2e-4:
                    self.move(o, "location", p0, p1)
                    self.move(o, "rotation_quaternion", r0, r1)
        o = M["reply"]
        r0, r1 = P.reply(t), P.reply(t1)
        o.hide_render = r1 is None
        if not o.hide_render:
            e = lambda r: ((.02, r[0], r[1]), (math.radians(r[2]), 0, math.radians(r[3])))  # noqa: E731
            (p0, a0), (p1, a1) = e(r0 or r1), e(r1)
            self.move(o, "location", p0, p1)
            self.move(o, "rotation_euler", a0, a1)
        s = P.shot_of(f)
        c0, c1 = P.camera(s, t), P.camera(s, t + .35 * (t1 - t))
        cam, d = self.sc.camera, self.sc.camera.data
        def mat(c):
            m = np.eye(4)
            m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = c["right"], c["up"], -c["fwd"], c["pos"]
            return Matrix(m.tolist())
        m0, m1 = mat(c0), mat(c1)
        cam.rotation_mode = "QUATERNION"
        q0, q1 = m0.to_quaternion(), m1.to_quaternion()
        if q0.dot(q1) < 0:
            q1 = -q1
        self.move(cam, "location", m0.translation, m1.translation)
        self.move(cam, "rotation_quaternion", q0, q1)
        d.sensor_fit, d.sensor_width = "HORIZONTAL", 36.0
        d.lens = c0["f"] * 36 / 1080
        d.shift_x, d.shift_y = -(c0["px"][0] - 540) / 1080, (c0["px"][1] - 960) / 1080
        d.clip_start, d.clip_end = .02, 60
        d.dof.use_dof, d.dof.focus_distance = True, c0["zf"]
        d.dof.aperture_fstop, d.dof.aperture_blades = d.lens / 1000 / c0["ap"], 9
        r = self.sc.render
        r.resolution_x, r.resolution_y, r.resolution_percentage = int(1080 * scale / 2) * 2, int(1920 * scale / 2) * 2, 100
        self.sc.frame_set(1)

    def shoot(self, spp, thr):
        sc = self.sc
        sc.cycles.samples, sc.cycles.adaptive_threshold, sc.cycles.adaptive_min_samples = spp, thr, max(4, spp // 4)
        with tempfile.TemporaryDirectory() as td:
            sc.render.filepath = f"{td}/p"
            bpy.ops.render.render(write_still=True)
            ex = OpenEXR.File(str(next(pathlib.Path(td).iterdir())), separate_channels=True)
            ch = {k: np.array(v.pixels, np.float32) for part in ex.parts for k, v in part.channels.items()}
        get = lambda p, ns: np.ascontiguousarray(np.stack([ch[next(k for k in ch if k.endswith(f"{p}.{n}"))] for n in ns], -1))  # noqa: E731
        al, nr = np.clip(get("Denoising Albedo", "RGB"), 0, 1), get("Denoising Normal", "XYZ")
        C = pyoidn.denoise(get("Combined", "RGB"), albedo=al, normal=nr, hdr=True)
        return np.dstack([C, ch[next(k for k in ch if "Mist" in k)] * 20])


def frames(s):
    out = []
    for x in s.split(","):
        a, *b = x.split("-")
        out += range(int(a), int(b[0]) + 1) if b else [int(a)]
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--frames", default=f"0-{plan.N - 1}")
    ap.add_argument("--spp", type=int, default=24)
    ap.add_argument("--thr", type=float, default=.04)
    ap.add_argument("--scale", type=float, default=1.0)
    ap.add_argument("--threads", type=int, default=4)
    ap.add_argument("--part", default="0/1")
    ap.add_argument("--out", required=True)
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    out = pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    k, n = map(int, a.part.split("/"))
    t0 = time.time()
    film = Film(a.threads)
    print(f"set built {time.time() - t0:.0f}s, {len(bpy.data.objects)} objects", flush=True)
    for f in frames(a.frames)[k::n]:
        p = out / f"{f:04d}.npy"
        if p.exists() and not a.force:
            continue
        t0 = time.time()
        film.pose(f, a.scale)
        x = film.shoot(a.spp, a.thr)
        tmp = p.with_suffix(".tmp")
        with open(tmp, "wb") as h:
            np.save(h, x.clip(0, 6e4).astype(np.float16))
        tmp.rename(p)
        print(f"frame {f} {time.time() - t0:.1f}s", flush=True)
