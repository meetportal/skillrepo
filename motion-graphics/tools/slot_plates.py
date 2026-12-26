"""Blender step: every picture the developer step needs, light by light.

A *request* describes one picture: camera, where the parts are, coins, what is hidden, which lamp groups burn, the window to render, quality.
Its hash is the file name, so nothing is ever rendered twice and a stopped job goes on where it was."""
import argparse
import hashlib
import json
import math
import pathlib
import sys
import tempfile
import time

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import slot_core as sc  # noqa: E402

QUAL = {  # samples: still view, key of a camera path, moving patch, fully traced frame
    "look": dict(still=12, key=8, patch=8, trace=6, thr=0.1),
    "draft": dict(still=12, key=8, patch=5, trace=4, thr=0.06),
    "mid": dict(still=16, key=10, patch=6, trace=5, thr=0.05),
    "good": dict(still=24, key=12, patch=8, trace=6, thr=0.035),
    "best": dict(still=96, key=32, patch=24, trace=20, thr=0.015),
}
SCREENS = ("drums", "marquee", "pay")


def coins_at(spec, shot, t):
    """[file, frame] of the coin cache, or None"""
    for c in spec.get("coins", []):
        t0 = round(sc.when(spec, c["at"]) * sc.FPS) / sc.FPS
        if t0 <= t + 1e-6 and t < shot["t1"] + 1e-6 and shot["t0"] <= t0 + c.get("roll", 0) + 1e-6 and t0 < shot["t1"]:
            return [c["name"], max(0, round((t - t0 + c.get("roll", 0)) * sc.FPS))]
    return None


def groups_on(spec, shot):
    """lamp groups that are ever above zero in this shot"""
    on = set()
    for t in np.arange(shot["t0"], shot["t1"] + 0.02, 1 / 15):
        on |= {k for k, v in sc.lamps(spec, t).items() if np.max(v) > 0.002}
    return sorted(on)


def steady(spec, shot):
    """lamps that keep one level through a shot: moving pictures store them as one sum, which saves most of the denoising"""
    ts = np.arange(shot["t0"], shot["t1"] - 0.001, 1 / 30)
    L = [sc.lamps(spec, t) for t in ts]
    return {g: np.round(L[0][g], 4).tolist() for g in groups_on(spec, shot) if g not in ("marquee", "pay") and all(np.abs(x[g] - L[0][g]).max() < 1e-3 for x in L)}


def made(spec):
    """changes with the machines, the art style and the film's own room, so old plates are never used for a new machine"""
    p = pathlib.Path(spec.get("dir", ".")) / "place.py"
    t = json.dumps([spec.get("machines"), spec.get("machine"), spec.get("art_style"), spec.get("asleep")], sort_keys=True) + (p.read_text() if p.exists() else "")
    return hashlib.sha1(t.encode()).hexdigest()[:8]


def request(spec, shot, t, kind, border=None):
    cam = sc.view_at(spec, shot, t)
    v = spec["views"][shot["view"]]
    r = {"cam": {k: np.round(cam[k], 5).tolist() for k in cam if k in (*sc.KEYS, "at", "px", "focus")}, "parts": sc.parts_at(spec, t), "coins": coins_at(spec, shot, t),
         "hide": sorted(shot.get("hide", v.get("hide", []))), "groups": groups_on(spec, shot), "border": border, "kind": kind, "variant": shot.get("variant", v.get("variant", 0)),
         "rev": spec.get("rev", 0), "room": spec["place"], "made": made(spec)}
    if kind != "still":
        r["steady"] = steady(spec, shot)
    if kind == "trace" or kind == "patch":
        r["vel"] = [sc.parts_at(spec, t - 0.25 / sc.FPS), sc.parts_at(spec, t + 0.25 / sc.FPS)] if sc.moving(spec, t - 0.02, t + 0.02) else None
        if r["vel"]:                                             # a part that is put somewhere at once must not smear
            a, b = r["vel"]
            for n in set(a) | set(b):
                p, q = a.get(n, [0] * 6), b.get(n, [0] * 6)
                if abs(p[2] - q[2]) > 5 or np.abs(np.subtract(p[:3], q[:3])).max() > 0.5:
                    a[n] = b[n] = r["parts"].get(n, [0] * 6)
    return r


def name(r, qual):
    return hashlib.sha1(json.dumps([r, qual], sort_keys=True).encode()).hexdigest()[:16]


def recipe(spec, shot, qual, bbox=None):
    """what a shot is made of: {"mode", "base": request or None, "frames": {frame: ...}}"""
    v = spec["views"][shot["view"]]
    f0, f1 = round(shot["t0"] * sc.FPS), round(shot["t1"] * sc.FPS)
    path = "path" in v
    lively = [f for f in range(f0, f1) if sc.moving(spec, (f - 0.6) / sc.FPS, (f + 0.6) / sc.FPS) - set(shot.get("ignore", [])) or (coins_at(spec, shot, f / sc.FPS) and not coins_still(spec, shot, f))]
    if path and lively or v.get("trace"):
        ev = v.get("every", 1)
        fs = sorted(set(range(f0, f1, ev)) | {f1 - 1})
        return {"mode": "trace" if ev == 1 else "path", "keys": {f: request(spec, shot, f / sc.FPS, "trace") for f in fs}}
    if path:
        ev = v.get("every", 4)
        fs = sorted(set(range(f0, f1, ev)) | {f1 - 1})
        return {"mode": "path", "keys": {f: request(spec, shot, f / sc.FPS, "key") for f in fs}}
    out = {"mode": "still", "base": request(spec, shot, f0 / sc.FPS, "still"), "patches": {}}
    if lively and not shot.get("frozen"):                        # "frozen": tokens and parts stay as the shot finds them
        b = shot.get("patch") or bbox
        for f in lively + ([lively[-1] + 1] if lively[-1] + 1 < f1 else []):
            out["patches"][f] = request(spec, shot, f / sc.FPS, "patch", b)
    return out


_still = {}


def coins_still(spec, shot, f):
    c = coins_at(spec, shot, f / sc.FPS)
    if not c:
        return True
    if c[0] not in _still:
        z = np.load(sc.OUT / spec["id"] / "coins" / f"{c[0]}.npz")["loc"]
        mv = np.abs(np.diff(z, axis=0)).max((1, 2)) > 2e-4
        _still[c[0]] = int(np.nonzero(mv)[0].max()) + 1 if mv.any() else 0
    return c[1] >= _still[c[0]]


# ------------------------------------------------------------------ Blender side
class Stage:
    def __init__(self, spec, qual, threads=4, scale=1.0):
        import bpy
        self.bpy, self.spec, self.qual, self.scale = bpy, spec, qual, scale
        bpy.ops.wm.read_factory_settings(use_empty=True)
        s = self.scene = bpy.context.scene
        s.render.engine = "CYCLES"
        c = s.cycles
        c.device, c.use_denoising, c.use_adaptive_sampling, c.adaptive_threshold = "CPU", False, True, QUAL[qual]["thr"]
        c.adaptive_min_samples = 8
        c.use_light_tree = False
        c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 5, 2, 4, 2, 8
        c.sample_clamp_indirect, c.sample_clamp_direct = 3.0, 0.0
        c.blur_glossy = 0.6
        c.caustics_reflective = c.caustics_refractive = False
        s.render.threads_mode, s.render.threads = "FIXED", threads
        s.view_settings.view_transform = "Raw"
        q = s.render.image_settings
        q.media_type = "MULTI_LAYER_IMAGE"
        q.file_format, q.color_depth, q.exr_codec = "OPEN_EXR_MULTILAYER", "32", "NONE"
        v = s.view_layers[0]
        v.use_pass_z = True
        v.use_pass_mist = True
        v.cycles.denoising_store_passes = True
        for n in SCREENS:
            a = v.aovs.add()
            a.name, a.type = n, "COLOR"
        self.machines = {}
        import slot_machine
        import slot_places
        self.sm = slot_machine
        own = pathlib.Path(spec["dir"]) / "place.py"
        self.set = slot_places.build(str(own) if own.exists() else spec["place"], spec)
        self.w = s.world or bpy.data.worlds.new("w")
        s.world = self.w
        self.w.mist_settings.start, self.w.mist_settings.depth, self.w.mist_settings.falloff = 0, 100, "LINEAR"
        self._machines()
        for g in [m.node_tree for m in bpy.data.materials if m.node_tree] + list(bpy.data.node_groups):
            for n in g.nodes:                                    # octaves nobody sees cost a third of the time
                if n.type == "TEX_NOISE":
                    n.inputs["Detail"].default_value = min(n.inputs["Detail"].default_value, 2.5)
        self.token = None
        self.coins = []
        self.coin_cache = {}

    def _machines(self):
        bpy, spec = self.bpy, self.spec
        for i, m in enumerate(spec["machines"] if "machines" in spec else [spec.get("machine", {})]):
            coll = bpy.data.collections.new(f"machine{i}")
            self.scene.collection.children.link(coll)
            self.machines[i] = self.sm.Machine(prints(spec, m), coll)
            coll.hide_render = i > 0
        n = getattr(self.set, "neighbours", [])
        if n and spec.get("neighbours", True):
            coll = bpy.data.collections.new("asleep")            # not linked: only its copies are seen
            self.sm.Machine({**prints(spec, spec.get("machine", {})), **spec.get("asleep", {"colors": {"shell": (0.02, 0.10, 0.11), "face": (0.02, 0.10, 0.11)}})}, coll, asleep=True)
            for x, y, rot in n:
                o = bpy.data.objects.new("sleeper", None)
                o.instance_type, o.instance_collection = "COLLECTION", coll
                o.location, o.rotation_euler = (x, y, 0), (0, 0, math.radians(rot))
                self.scene.collection.objects.link(o)
        self.moved = set()

    # ---- state
    def part(self, m, n):
        if ":" in n:
            i, n = n.split(":")
            return self.machines[int(i)].parts.get(n)
        return self.machines[0].parts.get(n)                     # a plain name is the first machine

    def pose(self, m, parts):
        for n in self.moved | set(parts):
            o = self.part(m, n)
            if o is None:
                raise SystemExit(f"no part named {n}; there are: {', '.join(m.parts)}")
            v = parts.get(n, [0] * 6)
            o.location = [a + b for a, b in zip(o["home"], v[:3])]
            h = o.get("home_rot", (0, 0, 0))
            o.rotation_euler = [a + math.radians(b) for a, b in zip(h, v[3:])]
        self.moved |= set(parts)

    def apply(self, r):
        bpy, s = self.bpy, self.scene
        for i, m in self.machines.items():
            m.coll.hide_render = r["variant"] != "all" and i != r["variant"]
        m = self.m = self.machines[0 if r["variant"] == "all" else r["variant"]]
        on = set(r["groups"])
        hide = set(r["hide"])
        for o in s.objects:
            if o.lightgroup and (o.type == "LIGHT"):
                o.hide_render = o.lightgroup not in on
        far = {n for n, v in r["parts"].items() if v[2] < -50}
        for i, q in self.machines.items():
            names = {o: n for n, o in q.parts.items()}
            gone = {n for n in names.values() if n in hide or f"{i}:{n}" in hide or (n in far and i == 0) or f"{i}:{n}" in far}
            for o in q.root.children_recursive:
                if o.type == "EMPTY":
                    continue
                own, out = o, False
                while own is not None:
                    out = out or names.get(own) in gone
                    own = own.parent
                if o.type == "LIGHT":
                    o.hide_render = out or o.lightgroup not in on
                else:
                    o.hide_render = out
        anim = [o for q in self.machines.values() for o in q.parts.values()]
        for o in anim + self.coins:
            o.animation_data_clear()
        blur = bool(r.get("vel")) or bool(r["coins"] and r["kind"] in ("patch", "trace"))
        s.render.use_motion_blur = blur
        s.render.use_persistent_data = not blur
        s.render.motion_blur_shutter = 0.5 if r.get("vel") else self.shutter(r)
        s.frame_set(10)
        if r.get("vel"):
            for f, ps in ((9.75, r["vel"][0]), (10.25, r["vel"][1])):
                self.pose(m, ps)
                for n in set(r["vel"][0]) | set(r["vel"][1]):
                    for k in ("location", "rotation_euler"):
                        self.part(m, n).keyframe_insert(k, frame=f)
            linear(self.bpy)
            s.frame_set(10)
        else:
            self.pose(m, r["parts"])
        self.put_coins(r["coins"], blur)
        self.camera(sc.Cam(r["cam"], round(sc.W * self.scale), round(sc.H * self.scale)))
        b = r["border"]
        s.render.use_border = s.render.use_crop_to_border = bool(b)
        if b:
            s.render.border_min_x, s.render.border_max_x = b[0] / sc.W, b[2] / sc.W
            s.render.border_min_y, s.render.border_max_y = 1 - b[3] / sc.H, 1 - b[1] / sc.H

    def shutter(self, r):
        return next((c["shutter"] for c in self.spec.get("coins", []) if r["coins"] and c["name"] == r["coins"][0] and "shutter" in c), 0.3)

    def put_coins(self, c, blur):
        from mathutils import Quaternion
        bpy = self.bpy
        n = 0
        if c:
            if c[0] not in self.coin_cache:
                z = np.load(sc.OUT / self.spec["id"] / "coins" / f"{c[0]}.npz")
                self.coin_cache[c[0]] = (z["loc"], z["rot"])
            loc, rot = self.coin_cache[c[0]]
            n = loc.shape[1]
            if self.token is None:
                self.token = self.sm.token_mesh(self.spec.get("_token"))
            while len(self.coins) < n:
                o = bpy.data.objects.new("coin", self.token)
                o.rotation_mode = "QUATERNION"
                self.scene.collection.objects.link(o)
                self.coins.append(o)
            f = min(c[1], len(loc) - 1)
            if blur:
                for i in range(n):
                    o = self.coins[i]
                    for ff, k in ((9, max(f - 1, 0)), (10, f), (11, min(f + 1, len(loc) - 1))):
                        o.location, o.rotation_quaternion = loc[k, i], Quaternion(rot[k, i])
                        o.keyframe_insert("location", frame=ff)
                        o.keyframe_insert("rotation_quaternion", frame=ff)
                linear(bpy)
                self.scene.frame_set(10)
            else:
                for i in range(n):
                    self.coins[i].location, self.coins[i].rotation_quaternion = loc[f, i], Quaternion(rot[f, i])
        for i, o in enumerate(self.coins):
            o.hide_render = i >= n or (c and o.location.z < -50)

    def camera(self, cam):
        from mathutils import Matrix
        s = self.scene
        if not s.camera:
            o = self.bpy.data.objects.new("cam", self.bpy.data.cameras.new("cam"))
            s.collection.objects.link(o)
            s.camera = o
        o, d = s.camera, s.camera.data
        right, down, fwd = cam.R
        m = np.eye(4)
        m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = right, -down, -fwd, cam.pos
        o.matrix_world = Matrix(m.tolist())
        d.sensor_fit, d.sensor_width, d.lens = "HORIZONTAL", 36.0, cam.f * 36.0 / cam.w
        d.clip_start, d.clip_end = 0.01, 200
        d.dof.use_dof = cam.ap > 1e-5
        d.dof.focus_distance = cam.zf
        d.dof.aperture_fstop = d.lens / 1000 / max(cam.ap, 1e-5)
        d.dof.aperture_blades = 9
        s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = cam.w, cam.h, 100

    # ---- one picture
    def shoot(self, spp, groups, steady=None):
        import OpenEXR
        import pyoidn
        s = self.scene
        s.cycles.samples = spp
        s.cycles.seed = 7
        with tempfile.TemporaryDirectory() as td:
            s.render.filepath = f"{td}/p"
            t0 = time.time()
            self.bpy.ops.render.render(write_still=True)
            t1 = time.time()
            ch = {}
            for part in OpenEXR.File(str(next(pathlib.Path(td).iterdir())), separate_channels=True).parts:
                for k, v in part.channels.items():
                    ch[k] = np.array(v.pixels, np.float32)

        def get(p, names="RGB"):
            return np.ascontiguousarray(np.stack([ch[next(k for k in ch if k.endswith(f"{p}.{n}"))] for n in names], -1))
        alb, nrm = np.clip(get("Denoising Albedo"), 0, 1), get("Denoising Normal", "XYZ")
        have = [g for g in groups if g in s.view_layers[0].lightgroups]
        raw = {g: np.minimum(get(f"Combined_{g}"), 400) for g in have}
        if steady:
            raw["_steady"] = sum(raw.pop(g) * np.array(v, np.float32) for g, v in steady.items() if g in raw)
            have = list(raw)
        G = [pyoidn.denoise(np.ascontiguousarray(a, np.float32), albedo=alb, normal=nrm, hdr=True).clip(0) for a in raw.values()]
        z = ch[next(k for k in ch if "Mist" in k)] * 100
        A = {n: get(f".{n}") for n in SCREENS}
        self.times = (t1 - t0, time.time() - t1)
        return have, np.stack(G), z, A

    def bake(self, r):
        self.apply(r)
        spp = QUAL[self.qual][{"still": "still", "key": "key", "patch": "patch", "trace": "trace"}[r["kind"]]]
        dms = [q.m["drum"].node_tree.nodes["Principled BSDF"].inputs["Base Color"] for q in self.machines.values()]

        def white(v):
            for x in dms:
                x.default_value = (v, v, v, 1)
        white(0.8)
        names, G, z, A = self.shoot(spp, r["groups"], r.get("steady"))
        out = dict(names=names, G=G, z=z, **A)
        c = A["drums"][..., 2]
        if (c > 0.02).sum() > 200 and not r.get("nodrums"):      # a second picture with black drums: the difference is what ink can take away
            h, w = c.shape
            ys, xs = np.nonzero(c > 0.02)
            pad = 6 if np.ptp(xs) > 64 and np.ptp(ys) > 64 else 40
            bx = [max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad, w), min(ys.max() + pad, h)]
            s = self.scene
            old = (s.render.use_border, s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y)
            ox, oy = (r["border"][0] * self.scale, r["border"][1] * self.scale) if r["border"] else (0, 0)
            W, H = s.render.resolution_x, s.render.resolution_y
            s.render.use_border = s.render.use_crop_to_border = True
            s.render.border_min_x, s.render.border_max_x = (bx[0] + ox) / W, (bx[2] + ox) / W
            s.render.border_min_y, s.render.border_max_y = 1 - (bx[3] + oy) / H, 1 - (bx[1] + oy) / H
            white(0.0)
            t = self.times
            _, K, _, _ = self.shoot(max(spp // 2, 6), r["groups"], r.get("steady"))
            self.times = (t[0] + self.times[0], t[1] + self.times[1])
            white(0.8)
            s.render.use_border, s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = old
            s.render.use_crop_to_border = s.render.use_border
            hh, ww = K.shape[1:3]
            y0, x0 = bx[1], bx[0]
            hh, ww = min(hh, h - y0), min(ww, w - x0)
            out["K"], out["Kat"] = np.minimum(K[:, :hh, :ww], G[:, y0:y0 + hh, x0:x0 + ww]), np.array([y0, x0])
        return out


def linear(bpy):
    for a in bpy.data.actions:
        for c in curves(a):
            for k in c.keyframe_points:
                k.interpolation = "LINEAR"


def curves(a):
    if hasattr(a, "fcurves"):
        yield from a.fcurves
        return
    for l in a.layers:
        for st in l.strips:
            for cb in st.channelbags:
                yield from cb.fcurves


def prints(spec, m):
    """draws plates, dial, belly art and tokens for a machine, returns its spec with the files filled in"""
    import cv2
    import slot_art as art
    d = sc.OUT / spec["id"] / "art"
    d.mkdir(parents=True, exist_ok=True)
    m = json.loads(json.dumps(m))

    def png(a, key):
        p = d / f"{hashlib.sha1(json.dumps(key, sort_keys=True).encode()).hexdigest()[:12]}.png"
        if not p.exists():
            a = a()
            a = (np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)
            cv2.imwrite(str(p), a[..., ::-1] if a.ndim == 3 else a)
        return str(p)
    if "trim" in m:
        m["colors"] = {"trim": m["trim"], **m.get("colors", {})}
    own = lambda k: str(pathlib.Path(spec["dir"]) / m[k]) if m.get(k) else None  # noqa: E731
    st = spec.get("art_style", {})
    if m.get("plate"):                                           # the words stand in the upper part, the slots need the rest
        m["plate_png"] = high_plate(art, m["plate"], m.get("plate_look", "enamel"), d, m.get("plate_style", {}))
    if m.get("warm"):
        m["warm_png"] = art.save_plate(m["warm"], (1600, 283), m.get("plate_look", "enamel"), str(d / "warm"), m.get("plate_style", {}))
    ds = m.get("dial_style", st)
    m["dial_png"] = own("dial_file") or png(lambda: art.dial(1024, m.get("dial", "SAFE LIMIT"), ds) / 255.0, ["dial2", m.get("dial"), ds])
    bs = m.get("belly_style", st)
    m["belly_png"] = own("belly_file") or png(lambda: art.to_u8(art.belly(bs, (1360, 600))) / 255.0, ["belly2", bs])
    if "_token" not in spec:
        spec["_token"] = {"color": png(lambda: art.to_u8(art.coin_maps(512)[0]) / 255.0, "coin-c2"), "height": png(lambda: art.coin_maps(512)[1], "coin-h")}
    return m


def high_plate(art, text, look, d, style):
    """a plate for the coin panel: words in the upper two thirds, plain metal below for the slots"""
    import cv2
    W_, H_ = 1600, 454
    p = art.plate(" ", (W_, H_), look, style)                    # the empty plate, screws and border
    h = 300
    q = art.plate(text, (W_ - 90, h), look, style)
    y0, x0, cut = 12, 45, 34                                     # leave the border of the small plate behind
    for k in p:
        a = p[k]
        b = q[k][cut:h - cut, cut + 62:W_ - 90 - cut - 62]
        if k == "color":
            a, b = a.astype(np.float32), b.astype(np.float32)
        yy, xx = y0 + cut, x0 + cut + 62
        m = np.zeros(b.shape[:2], np.float32)
        m[8:-8, 8:-8] = 1
        m = cv2.GaussianBlur(m, (0, 0), 4)
        m = m[..., None] if a.ndim == 3 else m
        r = np.s_[yy:yy + b.shape[0], xx:xx + b.shape[1]]
        a[r] = a[r] * (1 - m) + b * m
        p[k] = a.astype(np.uint8) if k == "color" else a
    base = pathlib.Path(d) / f"high-{hashlib.sha1((text + look + json.dumps(style, sort_keys=True)).encode()).hexdigest()[:10]}"
    return {k: str(art.save_png(v, f"{base}-{k}.png")) for k, v in p.items()}


def save(p, d):
    p.parent.mkdir(parents=True, exist_ok=True)
    q = {k: (v.astype(np.float16) if isinstance(v, np.ndarray) and v.dtype == np.float32 and k != "z" and k not in SCREENS else v) for k, v in d.items()}
    q["names"] = np.array(q["names"])
    np.savez(p.with_suffix(".tmp.npz"), **q)
    p.with_suffix(".tmp.npz").rename(p)


def bbox(st, spec, shot, fs):
    """the part of the picture where something moves in a shot, with room for its shadow"""
    lo, hi = np.array([1e9, 1e9]), -np.array([1e9, 1e9])
    cam = sc.Cam(sc.view_at(spec, shot, shot["t0"]))
    vr = shot.get("variant", spec["views"][shot["view"]].get("variant", 0))
    m = st.machines[0 if vr == "all" else vr]
    st.m = m
    names = sc.moving(spec, shot["t0"], shot["t1"]) - set(shot.get("ignore", []))
    for f in fs[:: max(len(fs) // 12, 1)] + [fs[-1]]:
        t = f / sc.FPS
        pts = []
        if names:
            st.pose(m, sc.parts_at(spec, t))
            st.bpy.context.view_layer.update()
            for n in names:
                for o in st.part(m, n).children_recursive:
                    if o.type in ("MESH", "CURVE"):
                        pts += [list(o.matrix_world @ st.sm.Vector(c)) for c in o.bound_box]
        c = coins_at(spec, shot, t)
        if c:
            loc = np.load(sc.OUT / spec["id"] / "coins" / f"{c[0]}.npz")["loc"]
            q = loc[min(c[1], len(loc) - 1)]
            q = q[q[:, 2] > -50]
            for dx in (-0.03, 0.03):
                for dz in (-0.03, 0.03):
                    pts += (q + [dx, 0, dz]).tolist()
        if pts:
            q, z = cam.project(np.array(pts))
            q = q[z > 0.02]
            if len(q):
                lo, hi = np.minimum(lo, q.min(0)), np.maximum(hi, q.max(0))
    if hi[0] <= 0 or hi[1] <= 0 or lo[0] >= sc.W or lo[1] >= sc.H or hi[0] < lo[0]:
        return None                                              # it moves, but nobody sees it
    pad = shot.get("patch_pad", 60)
    x0, y0, x1, y1 = max(lo[0] - pad, 0), max(lo[1] - pad, 0), min(hi[0] + pad, sc.W), min(hi[1] + pad, sc.H)
    return [int(x0) // 8 * 8, int(y0) // 8 * 8, min(-(-int(x1) // 8) * 8, sc.W), min(-(-int(y1) // 8) * 8, sc.H)]


def wanted(st, spec, shot, qual):
    """recipe with file names, written beside the plates for the developer step"""
    r = recipe(spec, shot, qual, [0, 0, sc.W, sc.H])
    if r["mode"] == "still" and r["patches"] and not shot.get("patch"):
        b = bbox(st, spec, shot, sorted(r["patches"]))
        for q in r["patches"].values():
            q["border"] = b
        if b is None or b[2] - b[0] < 16 or b[3] - b[1] < 16:
            r["patches"] = {}
    return r


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--shots", default="")
    ap.add_argument("--quality", default="good")
    ap.add_argument("--threads", type=int, default=4)
    ap.add_argument("--film", default="film.json")
    ap.add_argument("--only", default="", help="frames, for a test")
    ap.add_argument("--backwards", action="store_true", help="a second worker starts at the other end")
    ap.add_argument("--plan", action="store_true", help="only write the recipes")
    a = ap.parse_args(sys.argv[1:])
    spec = sc.load(a.id, a.film)
    st = Stage(spec, a.quality, a.threads, 0.5 if a.quality == "look" else 1.0)
    pick = {int(x) for x in a.shots.split(",") if x}
    only = {int(x) for x in a.only.split(",") if x}
    d = sc.OUT / a.id / "plates"
    d.mkdir(parents=True, exist_ok=True)
    jobs = []
    for i, shot in enumerate(spec["shots"]):
        if pick and i not in pick:
            continue
        r = wanted(st, spec, shot, a.quality)
        rec = {"mode": r["mode"], "quality": a.quality}
        if r["mode"] == "still":
            rec["base"] = name(r["base"], a.quality)
            jobs.append((i, "base", r["base"]))
            rec["patches"] = {f: name(q, a.quality) for f, q in r["patches"].items()}
            rec["border"] = next(iter(r["patches"].values()))["border"] if r["patches"] else None
            jobs += [(i, f, q) for f, q in r["patches"].items() if not only or f in only]
        else:
            rec["keys"] = {f: name(q, a.quality) for f, q in r["keys"].items()}
            jobs += [(i, f, q) for f, q in r["keys"].items() if not only or f in only]
        (d / f"shot{i:02d}.{a.quality}.json").write_text(json.dumps(rec))
    if a.plan:
        for i in sorted({j[0] for j in jobs}):
            js = [j for j in jobs if j[0] == i]
            print(i, spec["shots"][i]["view"], len(js), "pictures", js[-1][2]["border"], js[0][2]["groups"])
        return
    todo = [j for j in jobs if not (d / f"{name(j[2], a.quality)}.npz").exists()]
    todo = todo[::-1] if a.backwards else todo
    print(f"{len(todo)} of {len(jobs)} pictures to make", flush=True)
    t0 = time.time()
    for n, (i, f, r) in enumerate(todo):
        p = d / f"{name(r, a.quality)}.npz"
        if p.exists():
            continue
        save(p, st.bake(r))
        print(f"shot {i} {f}: {st.times[0]:.1f}s render, {st.times[1]:.1f}s denoise | {n + 1}/{len(todo)}, {(time.time() - t0) / 60:.1f} min", flush=True)


if __name__ == "__main__":
    main()
