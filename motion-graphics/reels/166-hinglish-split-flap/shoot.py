"""Make the pictures of reel 166. A still shot = one plate with every lamp group in its own layer + a crop of the board for each
frame in which flaps fall + a layer for the moving things; a path shot = whole frames.
  shoot.py <quality> [shot,shot] [--only plates|crops|movers|frames] [--every n]"""
import argparse
import math
import pathlib
import time

import cine
import numpy as np
import plan

import bpy
import flap_core as fc
import pyoidn

# scale, samples of a plate, of a resting crop, of a falling crop, of the moving things, of a whole frame; scale of path shots
Q = {"draft": (0.4, 10, 10, 5, 4, 4, 0.4), "still": (0.6, 16, 16, 10, 8, 8, 0.6), "good": (1.0, 28, 28, 12, 8, 8, 0.8)}
OVER = 1.07
GROUPS = ["always", "key", "house", "lens", "strip_w", "red", "green", "gold", "bulb0", "bulb1", "bulb2", "clap", "dome_r", "dome_g", "card"] + [f"name{i}" for i in range(12)]


class Maker(cine.Scene):
    def __init__(self, quality, threads, tag=None):
        super().__init__(plan, threads)
        self.q = Q[quality]
        self.out = cine.OUT / (tag or f"cine_{quality}")
        self.boxes = {}
        s = self.S
        for o in s.objs:
            if o.name.startswith("beam_"):
                o.hide_render = True
        self.mv = {"boom": [o for o in s.objs if o.name.startswith(("boom", "mic"))], "tvcam": [o for o in s.objs if o.name.startswith("tvcam")],
                   "card": [o for o in s.objs if o.name.startswith("card")] + [o for o in s.objs if o.parent == s.moving["card"]], "env": list(s.env), "cushion": [o for o in s.objs if o.name.startswith("cushion")]}
        self.vl = bpy.context.scene.view_layers[0]
        self.all = [o for o in bpy.data.objects if o.type in ("MESH", "FONT", "CURVE")]
        for g in GROUPS:
            if g not in self.vl.lightgroups:
                self.vl.lightgroups.add(name=g)

    # ---- poses
    def pose(self, fs):
        """moving things at the moments fs (frames) of one shutter"""
        for o in [self.S.moving[k] for k in ("boom", "mic", "tvcam", "card", "cushion")] + self.S.env:
            o.animation_data_clear()
        for j, f in enumerate(fs):
            key = 100 + cine.SHUT * j / max(1, len(fs) - 1)
            piv, tip = self.S.boom
            T, sw = plan.boom(f)
            T = np.array(T)
            d0, d1 = (tip - piv) / np.linalg.norm(tip - piv), (T - piv) / np.linalg.norm(T - piv)
            from mathutils import Vector
            R = Vector(d0).rotation_difference(Vector(d1)).to_matrix()
            b, m, c, k = (self.S.moving[x] for x in ("boom", "mic", "tvcam", "card"))
            b.rotation_euler = R.to_euler()
            b.location = tuple(T - np.array(R @ Vector(tip - piv)))
            m.rotation_euler = (math.radians(sw), math.radians(0.4 * sw), 0)
            a, ti = plan.tvcam(f)
            c.rotation_euler = (math.radians(ti), 0, math.radians(a))
            k.location[2] = plan.card(f)
            k.location[0] = plan.card_x(f)
            q = self.S.moving["cushion"]
            q.rotation_euler[0] = math.radians(plan.cushion(f))
            ob = [b, m, c, k, q]
            for o, e in zip(self.S.env, plan.envelopes(f)):
                if e is None:
                    continue
                o.location, o.rotation_euler = e
                ob.append(o)
            for o in ob:
                o.keyframe_insert("location", frame=key)
                o.keyframe_insert("rotation_euler", frame=key)
        if len(fs) > 1:
            for o in [self.S.moving[k] for k in ("boom", "mic", "tvcam", "card", "cushion")] + self.S.env:
                if o.animation_data and o.animation_data.action:
                    cine.linear(o)
        self.env_on = [e is not None for e in plan.envelopes(fs[0])]

    def show(self, movers, hold=False):
        """which moving things are in the picture; hold: everything else only cuts holes"""
        mine = {o.name for k in movers for o in self.mv[k]}
        every = {o.name for k in self.mv for o in self.mv[k]}
        for o in self.all:
            o.is_holdout = hold and o.name not in mine
            if o.name in every:
                on = o.name in mine
                if o in self.S.env:
                    on = on and self.env_on[self.S.env.index(o)]
                o.hide_render = not on
        for o in self.all:
            if o.name.startswith("beam_"):
                o.hide_render = True              # the beams in the air cost a third of the time and are hardly seen

    def still_movers(self, s):
        """things that never move in this shot belong to its plate"""
        mv = ["boom", "tvcam", "cushion"]
        return [m for m in mv if m not in s["movers"]]

    # ---- board
    def board(self, f, moments=3):
        times = [(f + cine.SHUT * j / (moments - 1)) / fc.FPS for j in range(moments)]
        self.rig.put(self.sol, times[0], times)

    def state(self, f):
        a = [plan.shown(m, f / fc.FPS) for m in self.sol["mods"]]
        b = [plan.shown(m, (f + cine.SHUT) / fc.FPS) for m in self.sol["mods"]]
        fly = any(x[2] or y[2] or x[:2] != y[:2] for x, y in zip(a, b))
        return None if fly else tuple(x[0][0] + "/" + x[1][0] + ("i" if x[0][1] else "") for x in a)

    def crop(self, s, cam):
        """pixels that the flaps of a shot can touch"""
        K = cine.studio_set.K
        w, h = 5 * fc.PW / 2, fc.PH / 2
        P = [(x, y, z) for x in (-w, w) for y in (0.0, -(fc.FL + fc.R0)) for z in (-h * (0.4 if y else 1), h * (0.4 if y else 1))]
        q, _ = cam.project(np.array(P))
        m = 5 * cam.w / 1080
        x0, y0, x1, y1 = q[:, 0].min() - m, q[:, 1].min() - m, q[:, 0].max() + m, q[:, 1].max() + m
        return max(0, int(x0)), max(0, int(y0)), min(cam.w, int(math.ceil(x1))), min(cam.h, int(math.ceil(y1)))

    def reach(self, movers, cam):
        """the part of the picture that the visible moving things touch while the shutter is open"""
        sc, B = bpy.context.scene, []
        for sub in (0.5, 0.0):
            sc.frame_set(100, subframe=sub)
            for o in (o for k in movers for o in self.mv[k] if not o.hide_render):
                q, z = cam.project(np.array([tuple(o.matrix_world @ __import__("mathutils").Vector(c)) for c in o.bound_box]))
                if z.max() < 0.02:
                    continue
                if z.min() < 0.02:
                    return 0, 0, cam.w, cam.h
                m = 8 + 0.5 * cam.ap * cam.f * np.abs(1 / cam.zf - 1 / z).max()
                x0, y0, x1, y1 = q[:, 0].min() - m, q[:, 1].min() - m, q[:, 0].max() + m, q[:, 1].max() + m
                if x1 > 0 and y1 > 0 and x0 < cam.w and y0 < cam.h:
                    B.append((x0, y0, x1, y1))
        if not B:
            return None
        B = np.array(B)
        b = max(0, int(B[:, 0].min())), max(0, int(B[:, 1].min())), min(cam.w, int(B[:, 2].max()) + 1), min(cam.h, int(B[:, 3].max()) + 1)
        return b if b[2] - b[0] > 7 and b[3] - b[1] > 7 else None

    # ---- pictures
    def groups(self, spp, used, crop=None):
        """one render, a layer for every lamp group at full power"""
        self.S.light({g: 1.0 for g in GROUPS})
        ch = cine.shoot_raw(spp, crop, adaptive=False)
        get = lambda p, n="RGB": np.ascontiguousarray(np.stack([ch[next(k for k in ch if k.endswith(f"{p}.{x}"))] for x in n], -1))  # noqa: E731
        alb, nrm = np.clip(get("Denoising Albedo"), 0, 1), get("Denoising Normal", "XYZ")
        return {g: pyoidn.denoise(get(f"Combined_{g}"), albedo=alb, normal=nrm, hdr=True).astype(np.float16) for g in GROUPS if g in used}

    def run(self, shots, only, every, at=None):
        self.at = at
        for s in plan.SHOTS:
            if shots and s["id"] not in shots:
                continue
            d = self.out / s["id"]
            d.mkdir(parents=True, exist_ok=True)
            t0 = time.time()
            for k, o in self.S.strips.items():
                o.hide_render = k != s["strip"]
            for o in self.S.name:
                o.hide_render = s["strip"] is not None
            for i, o in enumerate(self.S.clap):
                o.hide_render = i != (s["f0"] >= plan.S0["q_free"])
            (self.path_shot if "path" in s else self.still_shot)(s, d, only, every)
            print(f"SHOT {s['id']} {time.time() - t0:.0f}s", flush=True)

    def frames(self, s, every):
        fs = range(s["f0"], s["f1"], every)
        return [f for f in self.at if s["f0"] <= f < s["f1"]] if self.at else list(fs)

    def path_shot(self, s, d, only, every):
        if only and only != "frames":
            return
        sc = self.q[6]
        for f in self.frames(s, every):
            p = d / f"f{f:04d}.npy"
            if p.exists():
                continue
            self.camera_blur([(plan.path_view(s, f + cine.SHUT * j / 2), None, sc) for j in range(3)])
            self.pose([f, f + cine.SHUT / 2, f + cine.SHUT])
            self.show(["boom", "tvcam", "card", "env", "cushion"])
            self.board(f)
            self.S.light(plan.weights((f + 0.25) / fc.FPS))
            bpy.context.scene.frame_set(100)
            np.save(p, cine.shoot(self.q[5]).astype(np.float16))

    def still_shot(self, s, d, only, every):
        v = {**plan.VIEWS[s["view"]], "over": OVER}
        bpy.context.scene.camera and bpy.context.scene.camera.animation_data_clear()
        cam = self.camera(v, None, self.q[0])
        bare = s.get("noboard")                 # a view that does not see the board
        box = (0, 0, 8, 8) if bare else self.crop(s, cam)
        fs = self.frames(s, every)
        self.pose([s["f0"]])
        bpy.context.scene.frame_set(100)
        rest = {}
        for f in () if bare else fs:
            k = self.state(f)
            if k and k not in rest:
                rest[k] = f
        self.show(self.still_movers(s))
        used = {k for f in range(s["f0"], s["f1"]) for k in plan.weights((f + 0.25) / fc.FPS)}
        if not only or only == "plates":
            if not (d / "plate.npz").exists():
                self.board(s["f1"] - 1)
                for l in self.rig.air:
                    for o in l:
                        o.hide_render = True
                g = self.groups(self.q[1], used)
                np.savez(d / "plate.npz", rbox=np.array(box), **g)
            for i, (k, f) in enumerate(rest.items()):
                p = d / f"rest_{f:04d}.npz"
                if not p.exists():
                    self.board(f)
                    bpy.context.scene.frame_set(100)
                    np.savez(p, rk="|".join(k), **self.groups(self.q[2], used, box))
        if not only or only == "crops":
            for f in () if bare else fs:
                p = d / f"c{f:04d}.npy"
                if self.state(f) or p.exists():
                    continue
                self.board(f)
                bpy.context.scene.frame_set(100)
                self.S.light(plan.weights((f + 0.25) / fc.FPS))
                np.save(p, cine.shoot(self.q[3], box).astype(np.float16))
        if s["movers"] and (not only or only == "movers"):
            bpy.context.scene.render.film_transparent = True
            self.board(s["f1"] - 1)
            for f in fs:
                p = d / f"m{f:04d}.npz"
                if p.exists():
                    continue
                self.pose([f, f + cine.SHUT / 2, f + cine.SHUT])
                self.show(s["movers"], hold=True)
                self.S.light(plan.weights((f + 0.25) / fc.FPS))
                bpy.context.scene.frame_set(100)
                mb = self.reach(s["movers"], cam)
                if mb is None:
                    np.savez(p, none=1)
                    continue
                rgb, a = cine.shoot(self.q[4], mb, alpha=True)
                np.savez_compressed(p, mbox=np.array(mb), c=rgb.astype(np.float16), a=(a.clip(0, 1) * 255 + .5).astype(np.uint8))
            bpy.context.scene.render.film_transparent = False
            self.pose([s["f0"]])
            self.show([])


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("quality", choices=list(Q))
    ap.add_argument("shots", nargs="?", default="")
    ap.add_argument("--only")
    ap.add_argument("--every", type=int, default=1)
    ap.add_argument("--tag")
    ap.add_argument("--at", help="only these frames, for stills")
    ap.add_argument("--threads", type=int, default=4)
    a = ap.parse_args()
    Maker(a.quality, a.threads, a.tag).run(set(a.shots.split(",")) if a.shots else None, a.only, a.every, [int(x) for x in a.at.split(",")] if a.at else None)
    print("SHOOT DONE", flush=True)
