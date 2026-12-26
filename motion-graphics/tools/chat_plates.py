"""Blender step of a chat-story: for every view it traces the room with black screens, every lamp and every screen's glow as a layer of its own.
Still views get one picture (two for a longer creep), paths a row of pictures along the way, runs one picture per frame. Letters are never traced here.
A stopped job goes on where it was."""
import argparse
import hashlib
import importlib.util
import json
import math
import os
import pathlib
import sys
import tempfile
import time

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import chat_core as cc  # noqa: E402
import chat_props as cp  # noqa: E402

import bpy  # noqa: E402
import OpenEXR  # noqa: E402
import pyoidn  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

Q = {"look": (10, 0.4), "draft": (18, 0.5), "good": (14, 1.0), "best": (40, 1.0)}
RUN = {"look": 4, "draft": 5, "good": 3, "best": 10}
OVER = 1.08                          # plates are a little wider than the film, so a living hand never shows an edge


def scene(threads):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device, c.use_denoising, c.use_adaptive_sampling = "CPU", False, True
    c.adaptive_threshold, c.adaptive_min_samples = 0.03, 12
    c.use_light_tree = False
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 4, 2, 3, 2, 6
    c.sample_clamp_indirect, c.sample_clamp_direct = 3.0, 0
    c.caustics_reflective = c.caustics_refractive = False
    c.sampling_pattern = "TABULATED_SOBOL"      # twice as fast as the default here
    c.seed = 7                       # the same grain in every frame: what does not move does not crawl
    sc.render.threads_mode, sc.render.threads = "FIXED", threads
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = "Raw"
    s = sc.render.image_settings
    s.media_type = "MULTI_LAYER_IMAGE"
    s.file_format, s.color_depth, s.exr_codec = "OPEN_EXR_MULTILAYER", "32", "NONE"
    v = sc.view_layers[0]
    v.cycles.denoising_store_passes = True
    v.use_pass_mist = True
    a = v.aovs.add()
    a.name, a.type = "glass", "VALUE"
    return sc


def set_camera(c, scale, over, dof=True):
    sc = bpy.context.scene
    if not sc.camera:
        d = bpy.data.cameras.new("cam")
        o = bpy.data.objects.new("cam", d)
        sc.collection.objects.link(o)
        sc.camera = o
    o, d = sc.camera, sc.camera.data
    o.matrix_world = Matrix(cc.mat4(c.R, c.pos).tolist())
    d.sensor_fit, d.sensor_width = "HORIZONTAL", 36.0
    d.lens = 18.0 / math.tan(math.radians(c.fov) / 2) / over
    d.shift_x, d.shift_y = -c.shift[0] / cc.W / over, c.shift[1] / cc.W / over
    d.clip_start, d.clip_end = 0.004, 60
    d.dof.use_dof, d.dof.focus_distance = dof, c.focus
    lens = 18.0 / math.tan(math.radians(c.fov) / 2)
    d.dof.aperture_fstop = c.fstop * (d.lens / lens)
    d.dof.aperture_blades = 9
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = int(round(cc.W * over * scale / 2)) * 2, int(round(cc.H * over * scale / 2)) * 2, 100


def shoot(spp, clean=True, mix=None):
    """mix: strengths {lamp: rgb}; then all lamps are added up before cleaning, one layer instead of many (runs)"""
    sc = bpy.context.scene
    sc.cycles.samples = spp
    with tempfile.TemporaryDirectory() as td:
        sc.render.filepath = f"{td}/p"
        t0 = time.time()
        bpy.ops.render.render(write_still=True)
        t1 = time.time()
        ex = OpenEXR.File(str(next(pathlib.Path(td).iterdir())), separate_channels=True)
        ch = {k: np.array(v.pixels, np.float32) for part in ex.parts for k, v in part.channels.items()}

    def get(p, names="RGB"):
        ks = [next(k for k in ch if k.endswith(f"{p}.{n}")) for n in names]
        return np.ascontiguousarray(np.stack([ch[k] for k in ks], -1))
    names = [g.name for g in sc.view_layers[0].lightgroups]
    out = {"names": names, "Z": ch[next(k for k in ch if "Mist" in k)]}
    if clean:
        alb, nrm = np.clip(get("Denoising Albedo"), 0, 1), get("Denoising Normal", "XYZ")
        G = []
        if mix is not None:
            x = sum(get(f"Combined_{g}") * np.asarray(mix.get(g, (1, 1, 1)), np.float32) for g in names)
            G.append(pyoidn.denoise(np.ascontiguousarray(x.astype(np.float32)), albedo=alb, normal=nrm, hdr=True).clip(0))
            out["names"], names = ["all"], []
        for g in names:
            x = get(f"Combined_{g}")
            G.append(np.zeros_like(x) if x.max() < 2e-3 else pyoidn.denoise(x, albedo=alb, normal=nrm, hdr=True).clip(0))
        out["G"] = np.stack(G)
        out["M"] = ch[next(k for k in ch if ".glass" in k)]
        if mix is not None:                  # few samples: the edge of a fast thing over the glass must not sparkle
            m = np.ascontiguousarray(np.repeat(out["M"][..., None], 3, 2))
            out["M"] = pyoidn.denoise(m, albedo=alb, normal=nrm, hdr=False)[..., 0]
    out["t"] = (t1 - t0, time.time() - t1)
    return out


class Stage:
    def __init__(self, spec, room, threads):
        self.spec, self.room = spec, room
        self.sc = scene(threads)
        self.corners = {}
        S = self.S = cp.Set(spec)
        own = cc.ROOT / "reels" / spec["id"] / "place.py"
        S.own = None
        if own.exists():
            sp = importlib.util.spec_from_file_location("place", own)
            S.own = importlib.util.module_from_spec(sp)
            sp.loader.exec_module(S.own)
        base = spec.get("rooms", {}).get(room, {}).get("base", room)
        (getattr(S.own, base, None) or cp.ROOMS[base])(S)
        for n, p in spec["phones"].items():
            if p["room"] == room:
                S.phone(n, p)
        for n, a in cc.expand(spec).items():
            if a["room"] == room:
                S.actor(n, a)

    def pose(self, t, run=False):
        """everything where it is at a moment; in a run also half a frame later, so fast things blur as on film
        (never together with persistent data: Blender then drops black frames)"""
        self.sc.render.use_persistent_data = not run
        self.sc.render.use_motion_blur = run
        self.sc.render.motion_blur_shutter, self.sc.render.motion_blur_position = 0.5, "START"
        self.sc.frame_set(0)
        for n, (o, a) in self.S.actors.items():
            m = cc.pose_matrix(self.spec, n, a, t)
            hide = ("from" in a and t < cc.when(self.spec, a["from"])) or ("until" in a and t >= cc.when(self.spec, a["until"]))
            for q in [o, *o.children_recursive]:
                q.hide_render = hide
            if run and not hide:
                self.keys(o, [m, cc.pose_matrix(self.spec, n, a, t + 1 / cc.FPS)])
            else:
                o.animation_data_clear()
                o.matrix_world = Matrix(m.tolist())
        for n, o in self.S.phones.items():
            p = self.spec["phones"][n]
            if p.get("track"):
                M = [cc.phone_matrix(p, t), cc.phone_matrix(p, t + 1 / cc.FPS)]
                if run:
                    self.keys(o, M)
                else:
                    o.animation_data_clear()
                    o.matrix_world = Matrix(M[0].tolist())
        for part in ("head", "wheel"):       # the guard's head turns, the wheel of the vault spins
            o = getattr(self.S, part, None)
            if o:
                r = track(self.spec, part, t)
                o.rotation_euler = [math.radians(x) for x in r]
        if self.S.own and hasattr(self.S.own, "drive"):
            self.S.own.drive(self.S, self.room, t)

    @staticmethod
    def keys(o, M):
        o.animation_data_clear()
        o.rotation_mode = "QUATERNION"
        last = None
        for i, m in enumerate(M):
            p, q, k = Matrix(m.tolist()).decompose()
            if last is not None and last.dot(q) < 0:
                q.negate()
            last = q
            o.location, o.rotation_quaternion, o.scale = p, q, k
            for c in ("location", "rotation_quaternion", "scale"):
                o.keyframe_insert(c, frame=i)
        for fc in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
            for k in fc.keyframe_points:
                k.interpolation = "LINEAR"

    def boxes(self, t):
        """corners of every visible actor at a moment"""
        out = {}
        for n, (o, a) in self.S.actors.items():
            if ("from" in a and t < cc.when(self.spec, a["from"])) or ("until" in a and t >= cc.when(self.spec, a["until"])):
                continue
            if n not in self.corners:
                inv = o.matrix_world.inverted()
                bpy.context.view_layer.update()
                inv = o.matrix_world.inverted()
                P = np.array([(inv @ q.matrix_world @ Vector(c))[:] for q in o.children_recursive if q.type == "MESH" for c in q.bound_box])
                lo, hi = P.min(0), P.max(0)
                self.corners[n] = np.array([[x, y, z, 1] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])])
            m = cc.pose_matrix(self.spec, n, a, t)
            extra = json.dumps([track(self.spec, "head", t).round(3).tolist()]) if a["prop"] == "guard" else json.dumps([track(self.spec, "wheel", t).round(3).tolist()]) if a["prop"] == "vault" else ""
            out[n] = ((self.corners[n] @ m.T)[:, :3], m.round(5).tolist(), extra)
        for n in self.S.phones:
            p = self.spec["phones"][n]
            if p.get("track"):
                m = cc.phone_matrix(p, t)
                c = np.array([[x * cc.PW / 2, y * cc.PH / 2, z, 1] for x in (-1, 1) for y in (-1, 1) for z in (0, cc.PD)])
                out[f"phone {n}"] = ((c @ m.T)[:, :3], m.round(5).tolist(), "")
        return out

    def region(self, cam, t, t0):
        """the part of the picture that differs from the still background at t0: things that moved, and their shadows from the strongest lamps"""
        A, B, C = self.boxes(t), self.boxes(t0), self.boxes(t + 0.5 / cc.FPS)
        P = []
        L = cc.light_at(self.spec, t)
        lamps = [np.array(o.location) for o in bpy.data.objects if o.type == "LIGHT" and not o.parent and o.data.energy * float(np.max(L.get(o.lightgroup, 1))) > 8 and not (o.data.type == "AREA" and o.data.size > 0.4)]
        for n in set(A) | set(B):
            if n in A and n in B and A[n][1:] == B[n][1:] == C.get(n, A[n])[1:]:
                continue
            for Q in (A, B, C):
                if n in Q:
                    q = Q[n][0]
                    if q[:, 2].max() < -0.0005:
                        continue
                    P.append(q)
                    for l in lamps:
                        if q[:, 2].min() > 0.05:         # high above the table a shadow is only a breath
                            continue
                        if l[2] > q[:, 2].max() + 0.02:
                            k = np.clip(q[:, 2:] / (l[2] - q[:, 2:]), 0, 1.0)
                            s = q + (q - l) * k
                            d = np.linalg.norm(s[:, :2] - q[:, :2], axis=1, keepdims=True)
                            P.append(np.where(d > 0.06, q + (s - q) * 0.06 / np.maximum(d, 1e-6), s))
        if not P:
            return None
        P = np.concatenate(P)
        q, d = cam.project(P)
        q = q[d > 0.02]
        W2, H2 = cc.W * OVER, cc.H * OVER
        u = (q - [cc.W / 2, cc.H / 2]) + [W2 / 2, H2 / 2]
        x0, y0 = np.maximum(u.min(0) - 44, 0)
        x1, y1 = np.minimum(u.max(0) + 44, [W2, H2])
        if (d <= 0.02).any():
            x0, x1, y1 = 0, W2, H2
        return None if x1 - x0 < 4 or y1 - y0 < 4 else (x0 / W2, y0 / H2, x1 / W2, y1 / H2)

    def depth(self, cam, scale, over):
        """distance along the view, without lens blur"""
        c, ms = self.sc.cycles, self.sc.world.mist_settings
        ms.start, ms.depth, ms.falloff = 0.0, 8.0, "LINEAR"
        keep = c.max_bounces, c.use_adaptive_sampling
        c.max_bounces, c.use_adaptive_sampling = 0, False
        set_camera(cam, scale, over, False)
        z = shoot(1, False)["Z"] * 8.0
        c.max_bounces, c.use_adaptive_sampling = keep
        return z


def track(s, part, t):
    """turns of a named part over time: tracks: {"head": [{"at", "secs", "rot"}]}"""
    r = np.zeros(3)
    for e in s.get("tracks", {}).get(part, []):
        a, d = cc.when(s, e["at"]), e.get("secs", 0.4)
        if t < a - d:
            break
        r = r + (np.array(e["rot"], float) - r) * cc.EASE[e.get("ease", "inout")]((t - a + d) / max(d, 1e-6))
    return r


def stamp(spec, v, room, t):
    """changes with everything this picture shows: tools, own props, phones, and only those actors that are there at the time"""
    src = "".join((cc.ROOT / "tools" / f).read_text() for f in ("chat_props.py",))
    own = cc.ROOT / "reels" / spec["id"] / "place.py"
    ph = {n: {k: x for k, x in p.items() if k not in ("chat", "wakes", "sleeps")} for n, p in spec["phones"].items() if p["room"] == room}
    cast = {n: a for n, a in spec.get("cast", {}).items() if a["room"] == room and not ("from" in a and t < cc.when(spec, a["from"])) and not ("until" in a and t >= cc.when(spec, a["until"]))}
    return hashlib.md5(json.dumps([src, own.read_text() if own.exists() else "", ph, cast, spec.get("rooms", {}).get(room)], sort_keys=True).encode()).hexdigest()


def lights(s, room, t):
    """strength of every lamp and of every screen at a moment, for runs, where the light is mixed while tracing"""
    import chat_ui as ui
    L = cc.light_at(s, t)
    g = {"screen": 1.0, **s.get("grade", {}), **s.get("rooms", {}).get(room, {}).get("grade", {})}
    for n, p in s["phones"].items():
        if p["room"] == room:
            L[f"scr_{n}"] = ui.mean_light(s, n, t) * g["screen"] * p.get("bright", 1.0) * p.get("spill", 1.0)
    return L


def path_keys(s, v):
    """so many pictures that between two of them the angle changes under 3.5 degrees and the place by under a tenth of the distance"""
    C = [cc.path_cam(s, v, k) for k in np.linspace(0, 1, 40)]
    turn = sum(math.degrees(math.acos(min(1, float(a.R[:, 2] @ b.R[:, 2])))) for a, b in zip(C, C[1:]))
    way = sum(np.linalg.norm(b.pos - a.pos) / a.focus for a, b in zip(C, C[1:]))
    return int(v.get("keys") or np.clip(math.ceil(max(turn / 3.5, way / 0.10)) + 1, 3, 24))


def base_time(sh, v):
    """the still background of a run is its last moment (or its first: "base": "start")"""
    return (sh["f0"] if v.get("base") == "start" else sh["f1"] - 1) / cc.FPS


def jobs(s, name, rough=False):
    """what a view needs: list of (file name, camera, time)"""
    v = s["views"][name]
    mine = [x for x in s["shots"] if x["view"] == name]
    if v.get("run"):
        step = v.get("step", 1)
        c = cc.path_cam(s, v, 0)
        return [(f"base{sh['i']}", c, base_time(sh, v)) for sh in mine] + [(f"f{f:04d}", c, f / cc.FPS) for sh in mine for f in range(sh["f0"], sh["f1"], step)]
    t = cc.when(s, v["time"]) if "time" in v else (mine[0]["f0"] / cc.FPS + 0.01 if mine else 0)
    if "path" in v:
        n = path_keys(s, v)
        n = max(3, n // 3) if rough else n
        return [(f"k{i:02d}", cc.path_cam(s, v, i / (n - 1)), t) for i in range(n)]
    return [("k00", cc.cam_of(s, v), t)]


def main():
    ap = argparse.ArgumentParser(description="Trace the plates of a chat-story film")
    ap.add_argument("id")
    ap.add_argument("--views", default="")
    ap.add_argument("--quality", default="good", choices=list(Q))
    ap.add_argument("--threads", type=int, default=4)
    ap.add_argument("--only", default="", help="for runs: every n-th frame (n) or one place 0..1")
    a = ap.parse_args()
    s = cc.load(a.id)
    names = a.views.split(",") if a.views else list(dict.fromkeys(x["view"] for x in s["shots"]))
    spp, scale = Q[a.quality]
    base = cc.OUT / a.id / ("plates" if a.quality in ("good", "best") else a.quality)
    names.sort(key=lambda n: s["views"][n]["room"])
    st = None
    for n in names:
        v = s["views"][n]
        if st is None or st.room != v["room"]:
            st = Stage(s, v["room"], a.threads)
        d = base / n
        d.mkdir(parents=True, exist_ok=True)
        J = jobs(s, n, a.quality == "look")
        if v.get("run") and a.quality in ("look", "draft"):
            J = [j for j in J if j[0][0] == "b"] + [j for j in J if j[0][0] == "f"][:: int(a.only or 15)]
        t0, done = time.time(), 0
        k = v.get("quality", 1.0)
        for tag, cam, t in J:
            act = [cc.pose_matrix(s, m, q, t).round(6).tolist() for m, (_, q) in st.S.actors.items()] + [track(s, p, t).round(4).tolist() for p in ("head", "wheel")] + [cc.phone_matrix(s["phones"][m], t).round(6).tolist() for m in st.S.phones]
            sign0 = stamp(s, v, v["room"], t)
            sign = hashlib.md5(json.dumps([sign0, cam.R.round(7).tolist(), cam.pos.round(7).tolist(), cam.fov, cam.fstop, cam.focus, cam.shift.tolist(), act, spp * k, {q: np.round(x, 3).tolist() for q, x in lights(s, v["room"], t).items()} if tag[0] == "f" else 0, t if st.S.own and hasattr(st.S.own, "drive") else 0]).encode()).hexdigest()
            f = d / f"{tag}.npz"
            if f.exists() and n in os.environ.get("CHAT_KEEP", "").split(","):     # you know better: keep the pictures of these views
                continue
            if f.exists():
                try:
                    if str(np.load(f)["sign"]) == sign:
                        continue
                except Exception:  # noqa: BLE001
                    pass
            st.pose(t, tag[0] == "f")
            run = tag[0] == "f"
            reg = None
            if run:
                sh = next(x for x in s["shots"] if x["view"] == n and x["f0"] <= round(t * cc.FPS) < x["f1"])
                reg = st.region(cam, t, base_time(sh, v))
                if reg is None:
                    reg = (0.5, 0.5, 0.502, 0.502)
            now = lights(s, v["room"], t) if run else {}
            for o in bpy.data.objects:           # lamps that are off must not take samples from those that are on
                if o.type == "LIGHT":
                    o.hide_render = run and float(np.max(now.get(o.lightgroup, 1))) < 0.01
            z = None if run else st.depth(cam, scale / 2, OVER)
            set_camera(cam, scale, OVER)
            ms = st.sc.world.mist_settings
            ms.start, ms.depth, ms.falloff = 0.0, 8.0, "LINEAR"
            st.sc.render.use_border = st.sc.render.use_crop_to_border = run
            if run:
                rw, rh = st.sc.render.resolution_x, st.sc.render.resolution_y
                x0, y0, x1, y1 = int(reg[0] * rw) // 2 * 2, int(reg[1] * rh) // 2 * 2, int(math.ceil(reg[2] * rw / 2)) * 2, int(math.ceil(reg[3] * rh / 2)) * 2
                x1, y1 = min(max(x1, x0 + 16), rw), min(max(y1, y0 + 16), rh)
                b = st.sc.render
                b.border_min_x, b.border_max_x, b.border_min_y, b.border_max_y = (x0 + 0.01) / rw, (x1 + 0.01) / rw, (rh - y1 + 0.01) / rh, (rh - y0 + 0.01) / rh
            r = shoot(max(2, int(round(RUN[a.quality] * k))) if run else max(4, int(spp * k * (0.6 if tag[0] == "k" and "path" in v else 1))), mix=lights(s, v["room"], t) if run else None)
            box = [0, 0]
            if run:
                z = r["Z"][::2, ::2] * 8.0
                box = [x0, y0]
            tmp = d / f".{tag}.npz"
            np.savez(tmp, G=r["G"].clip(0, 6e4).astype(np.float16), M=(r["M"].clip(0, 1) * 255).astype(np.uint8), Z=z.astype(np.float16), names=json.dumps(r["names"]), sign=sign, box=np.array(box), scale=scale, over=OVER,
                     cam=json.dumps({"pos": cam.pos.tolist(), "R": cam.R.tolist(), "fov": cam.fov, "focus": cam.focus, "fstop": cam.fstop, "shift": cam.shift.tolist()}))
            tmp.rename(f)
            done += 1
            if done == 1 or done % 10 == 0:
                print(f"{n} {tag} {done}/{len(J)} trace {r['t'][0]:.1f}s clean {r['t'][1]:.1f}s, {(time.time() - t0) / done:.1f}s each", flush=True)
        print(f"VIEW {n}: {done} new of {len(J)} in {time.time() - t0:.0f}s", flush=True)


if __name__ == "__main__":
    main()
