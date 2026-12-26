"""Blender step. For every shot on a tripod: one plate (its lamps in layers, depth), and for every frame in which something moves the rectangle around it, traced with its true
shadow. Shots with "trace": true are traced whole. Files are named after what is in them, so a changed plan renders only what changed, and a stopped run goes on.
  python tools/tier_render.py <id> [--size 1080] [--only plates|crops|trace] [--frames 0-90,120] [--shots 2,3] [--list]"""
import argparse
import hashlib
import json
import math
import os
import pathlib
import sys
import time

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import tier_core as tc  # noqa: E402
import tier_machine as tm  # noqa: E402
import tier_parts as tp  # noqa: E402

OVER = 1.035                                               # the plate is a little wider than the frame, so the camera can breathe
SHUTTER = 0.45
VERSION = 3


def frames_of(s, n):
    out = []
    for p in (s or f"0-{n - 1}").split(","):
        a, _, b = p.partition("-")
        out += range(int(a), int(b or a) + 1)
    return [f for f in out if 0 <= f < n]


class Stage:
    def __init__(self, film, size):
        self.film, self.size = film, size
        tp.PRINTS = film.out / "prints"
        self.T = tm.build(film.spec, tc.own(film, "place"))
        kinds = dict(tp.KINDS)
        mine = tc.own(film, "items")
        self.obj = dict(self.T.movers)
        for n, it in film.items.items():
            f = getattr(mine, it["kind"], None) if mine else None
            f = f or kinds.get(it["kind"])
            if f is None:
                raise SystemExit(f"items: kind '{it['kind']}' of '{n}' is not known; there is {' '.join(kinds)}")
            self.obj[n] = f(n, it)
            for p in (".flag", ".door"):
                if n + p in film.x:
                    self.obj[n + p] = bpy.data.objects[n + p]
        self.cam = tm.rig()
        self.meshes = {}
        for n, o in self.obj.items():
            o.rotation_mode = "XYZ"
            self.meshes[n] = [c for c in [o, *o.children_recursive] if c.type == "MESH"]
        self.rest = {}
        for n in film.items:
            if any(e.get("item") == n and e["do"] == "crush" for e in film.spec.get("play", [])):
                bpy.context.view_layer.update()
                inv = self.obj[n].matrix_world.inverted()
                for c in self.meshes[n]:
                    v = np.empty(len(c.data.vertices) * 3, np.float32)
                    c.data.vertices.foreach_get("co", v)
                    self.rest[c.name] = (np.array(inv @ c.matrix_world, float), v.reshape(-1, 3).astype(float))
        self.shut = {}
        for n in film.x:
            if n.startswith("shutter."):
                me = self.obj[n].data
                v = np.empty(len(me.vertices) * 3, np.float32)
                me.vertices.foreach_get("co", v)
                self.shut[n] = v.reshape(-1, 3).copy()
        self.k = {}

    def form(self, n, k):
        """shapes that change: crushed metal, a shutter that is partly rolled up"""
        if self.k.get(n) == round(k, 5):
            return
        if n in self.shut:
            v = self.shut[n].copy()
            h = v[:, 2].max()
            z = v[:, 2] + k * h
            v[:, 1] = np.where(z > h, 0.03, v[:, 1])
            v[:, 2] = np.minimum(z, h)
            self.obj[n].data.vertices.foreach_set("co", v.astype(np.float32).reshape(-1))
            self.obj[n].data.update()
        elif any(c.name in self.rest for c in self.meshes.get(n, [])):
            hh = tc.height(self.film.items[n])
            for c in self.meshes[n]:
                M, v = self.rest[c.name]
                w = v @ M[:3, :3].T + M[:3, 3]
                w = tp.crumple(w, k, 0.0, 3, hh)
                v2 = (w - M[:3, 3]) @ np.linalg.inv(M[:3, :3]).T
                c.data.vertices.foreach_set("co", v2.astype(np.float32).reshape(-1))
                c.data.update()
        self.k[n] = round(k, 5)

    def put(self, f, blur=True):
        """every mover to frame f; movers that move get three keys, so the shutter sees them move"""
        F = self.film
        t = f / tc.FPS
        for n, o in self.obj.items():
            vis = F.visible(n, t) if "." not in n or n in F.seen and not n.endswith((".flag", ".door")) or n.startswith("door.") else True
            p = [F.pose(n, max(0, (f + d) / tc.FPS)) for d in (-1, 0, 1)]
            for m in self.meshes[n]:
                if n.endswith((".flag", ".door")) and not n.startswith("door."):
                    break
                m.hide_render = not vis
            if o.animation_data:
                o.animation_data_clear()
            if not vis:
                continue
            if not n.endswith((".flag", ".door")):
                self.form(n, float(p[1][6]))
            own = n.endswith((".flag", ".door")) and not n.startswith("door.")

            def set_(q):
                if not own:
                    o.location = q[:3]
                o.rotation_euler = [math.radians(v) for v in q[3:6]]
            jump = F.visible(n, max(0, (f - 1) / tc.FPS)) != vis or np.abs(p[0][:3] - p[1][:3]).max() > 0.6
            if jump:
                p[0] = p[1]
            if blur and max(np.abs(p[0] - p[1]).max(), np.abs(p[2] - p[1]).max()) > 1e-4:
                for d, q in zip((-1, 0, 1), p):
                    set_(q)
                    if not own:
                        o.keyframe_insert("location", frame=f + d)
                    o.keyframe_insert("rotation_euler", frame=f + d)
                linear(o)
            else:
                set_(p[1])

    def look(self, s, f, blur=False):
        c = self.cam
        if c.animation_data:
            c.animation_data_clear()
        if c.data.animation_data:
            c.data.animation_data_clear()
        v = self.film.camera(s, f)
        if s.get("trace") and blur:
            for d in (-1, 0, 1):
                tm.aim(c, self.film.camera(s, min(max(f + d, s["f0"]), s["f1"] - 1)))
                c.keyframe_insert("location", frame=f + d)
                c.keyframe_insert("rotation_quaternion", frame=f + d)
            linear(c)
        tm.aim(c, v)
        over = 1.0 if s.get("trace") else OVER
        c.data.sensor_width = 24 * over
        c.data.shift_x, c.data.shift_y = c.data.shift_x / over, c.data.shift_y / over
        return v

    def bounds(self, n, view_proj):
        """rectangle of a mover on the picture, 0..1 from the lower left, with room for its shadow"""
        pts = []
        for m in self.meshes[n]:
            if m.hide_render:
                continue
            M = np.array(m.matrix_world)
            c = np.array(m.bound_box) @ M[:3, :3].T + M[:3, 3]
            pts.append(c)
        if not pts:
            return None
        c = np.concatenate(pts)
        lo, hi = c.min(0), c.max(0)
        g = min(1.0, float(np.linalg.norm(hi - lo)) / 0.35)     # a small thing throws a small shadow
        lo, hi = lo - np.array((0.07, 0.06, 0.09)) * g, hi + np.array((0.07, 0.05, 0.05)) * g
        q = np.array([(x, y, z, 1) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]) @ view_proj.T
        near, cut = 0.05, []                              # the part behind the lens is cut off
        for i in range(8):
            if q[i, 3] > near:
                cut.append(q[i])
            for j in (i ^ 1, i ^ 2, i ^ 4):
                if j > i and (q[i, 3] > near) != (q[j, 3] > near):
                    cut.append(q[i] + (q[j] - q[i]) * (near - q[i, 3]) / (q[j, 3] - q[i, 3]))
        if not cut:
            return None
        q = np.array(cut)
        w = q[:, 3]
        u = 0.5 + 0.5 * q[:, 0] / w
        v = 0.5 + 0.5 * q[:, 1] / w
        r = (max(0, u.min()), max(0, v.min()), min(1, u.max()), min(1, v.max()))
        return r if r[2] - r[0] > 0.004 and r[3] - r[1] > 0.004 else None

    def view_proj(self):
        s = bpy.context.scene
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()
        P = self.cam.calc_matrix_camera(dg, x=s.render.resolution_x, y=s.render.resolution_y)
        return np.array(P @ self.cam.matrix_world.inverted())


def linear(o):
    act = o.animation_data.action
    for la in act.layers:
        for st in la.strips:
            for bag in st.channelbags:
                for fc in bag.fcurves:
                    for k in fc.keyframe_points:
                        k.interpolation = "LINEAR"


def digest(*a):
    return hashlib.sha1(json.dumps(a, sort_keys=True, default=lambda v: np.round(np.asarray(v, float), 4).tolist()).encode()).hexdigest()[:12]


def plan(film, size=tc.W):
    """what has to be rendered: per shot its reference pose and lamps, per frame its state. Pure arithmetic, the developer uses the same list"""
    names = list(film.x)
    eps = np.array([2e-4] * 3 + [0.03] * 3 + [5e-4])
    look = digest(film.spec.get("machine"), film.spec.get("place"), VERSION, size, *[pathlib.Path(film.dir / f).read_text() for f in ("place.py", "items.py") if (film.dir / f).exists()])

    look0, made = look, {**{n: it for n, it in film.items.items()}, **{f"shutter.{s['tier']}": s for s in film.spec.get("shutters", [])}}

    def look(state):                                      # only what is in the picture counts
        return look0 + digest([[n, made[n]] for n in names if n in made and state[n] is not None])

    def state(f):
        t = f / tc.FPS
        return {n: (np.round(film.pose(n, t), 4) if film.visible(n if n in film.seen else n, t) else None) for n in names}
    S = {}

    def st(f):
        f = min(max(f, 0), film.frames)
        if f not in S:
            S[f] = state(f)
        return S[f]

    def differ(a, b):
        out = []
        for n in names:
            p, q = a[n], b[n]
            if (p is None) != (q is None) or (p is not None and (np.abs(p - q) > eps).any()):
                out.append(n)
        return out
    P = {"shots": [], "frames": {}}
    for i, s in enumerate(film.shots):
        fs = range(s["f0"], s["f1"])
        groups = {g: [film.weights(f / tc.FPS).get(g, 0.0) for f in fs] for g in film.lamp}
        const = {g: round(w[0], 4) for g, w in groups.items() if max(w) - min(w) < 1e-3 and w[0] > 0}
        vary = sorted(g for g, w in groups.items() if max(w) - min(w) >= 1e-3)
        if s.get("trace"):
            for f in fs:
                key = digest(look(st(f)), "trace", film.camera(s, f), film.camera(s, min(f + 1, s["f1"] - 1)), film.weights(f / tc.FPS), [[n, st(f)[n]] for n in names if st(f)[n] is not None], [[n, st(f + 1)[n]] for n in differ(st(f), st(f + 1))], film.spec.get("samples", {}).get("trace", 5))
                P["frames"][f] = {"kind": "trace", "key": key, "shot": i}
            P["shots"].append({"trace": True})
            continue
        moving = {f: bool(differ(st(f - 1) if f > s["f0"] else st(f), st(f)) or differ(st(f), st(f + 1) if f + 1 < s["f1"] else st(f))) for f in fs}
        best = None                                       # the rest pose that is seen longest is the plate
        for r in [f for f in fs if not moving[f]] or [s["f0"]]:
            if best and not differ(st(r), st(best[1])):
                best = (best[0] + 1, best[1], best[2])
                continue
            c = sum(1 for f in fs if not moving[f] and not differ(st(f), st(r)))
            if best is None or c > best[2]:
                best = (0, r, c)
        r = best[1]
        pk = digest(look(st(r)), "plate", s["spec"], const, vary, [[n, st(r)[n]] for n in names if st(r)[n] is not None], film.spec.get("samples", {}).get("plate", 20))
        P["shots"].append({"plate": pk, "ref": r, "const": const, "vary": vary})
        for f in fs:
            d = differ(st(f), st(r))
            if not d and not moving[f]:
                P["frames"][f] = {"kind": "still", "shot": i}
            elif not moving[f]:
                P["frames"][f] = {"kind": "hold", "shot": i, "movers": d, "key": digest(pk, "hold", look(st(f)), [[n, st(f)[n]] for n in d])}
            else:
                near = sorted(set(d) | set(differ(st(f - 1), st(f)) if f > s["f0"] else []) | set(differ(st(f), st(f + 1)) if f + 1 < s["f1"] else []))
                P["frames"][f] = {"kind": "move", "shot": i, "movers": near, "key": digest(pk, "move", look(st(f)), film.weights(f / tc.FPS), [[n, st(q)[n]] for q in (f - 1, f, f + 1) for n in near], film.spec.get("samples", {}).get("crop", 6))}
    return P


def render(path):
    r = bpy.context.scene.render
    r.image_settings.media_type = "MULTI_LAYER_IMAGE"
    r.image_settings.file_format = "OPEN_EXR_MULTILAYER"
    r.image_settings.color_depth, r.image_settings.exr_codec = "16", "ZIPS"
    tmp = path.with_name("tmp-" + path.name)
    r.filepath, r.use_file_extension = str(tmp), False
    bpy.ops.render.render(write_still=True)
    tmp.rename(path)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("id")
    a.add_argument("--size", type=int, default=tc.W)
    a.add_argument("--only")
    a.add_argument("--frames")
    a.add_argument("--shots")
    a.add_argument("--list", action="store_true")
    a = a.parse_args()
    film = tc.Film(a.id)
    P = plan(film, a.size)
    out = film.out / f"raw{a.size}"
    out.mkdir(parents=True, exist_ok=True)
    want = frames_of(a.frames, film.frames)
    if a.shots:
        ok = {int(x) for x in a.shots.split(",")}
        want = [f for f in want if P["frames"][f]["shot"] in ok]
    todo = []
    seen = set()
    for f in want:
        fr = P["frames"][f]
        sh = P["shots"][fr["shot"]]
        if not sh.get("trace") and sh["plate"] not in seen:
            seen.add(sh["plate"])
            todo.append(("plate", sh["ref"], sh["plate"], fr["shot"], None))
        if fr["kind"] != "still" and fr["key"] not in seen:
            seen.add(fr["key"])
            todo.append((fr["kind"], f, fr["key"], fr["shot"], fr.get("movers")))
    count = {k: sum(1 for x in todo if x[0] == k) for k in ("plate", "hold", "move", "trace")}
    todo = [x for x in todo if not (out / f"{x[2]}.exr").exists() and (not a.only or a.only.rstrip("s") == x[0] or (a.only == "crops" and x[0] in ("move", "hold")))]
    todo.sort(key=lambda x: ("plate", "hold", "move", "trace").index(x[0]))
    print(f"{len(want)} frames need {count}; {len(todo)} files are missing", flush=True)
    if a.list or not todo:
        return
    S = Stage(film, a.size)
    small = a.size / tc.W
    sam = {"plate": 20, "hold": 16, "move": 6, "trace": 5, **film.spec.get("samples", {})}
    if small < 0.7:
        sam = {"plate": 16, "hold": 16, "move": 8, "trace": 6}
    sam["move"] = film.spec.get("samples", {}).get("crop", sam["move"]) if small >= 0.7 else sam["move"]
    vl = bpy.context.view_layer
    vl.use_pass_z = True
    world = bpy.context.scene.world
    t00, spent = time.time(), {}
    for n, (kind, f, key, si, movers) in enumerate(todo):
        t0 = time.time()
        s, sh = film.shots[si], P["shots"][si]
        sc = tm.settings(sam[kind], a.size, 1.0 if kind == "trace" else OVER)
        r, c = sc.render, sc.cycles
        c.seed = f if kind in ("move", "trace") else 0
        r.use_motion_blur, r.motion_blur_shutter, r.motion_blur_position = kind in ("move", "trace"), SHUTTER, "CENTER"
        r.use_border = r.use_crop_to_border = False
        sc.frame_set(f)
        layered = kind in ("plate", "hold")
        for g in list(vl.lightgroups):
            vl.lightgroups.remove(g)
        for g, items in S.T.groups.items():
            for o, _, _ in items:
                o.lightgroup = ""
        if kind == "plate" or kind == "hold":
            w = {**sh["const"], **{g: 1.0 for g in sh["vary"]}}
            for g in ["const", *sh["vary"]]:
                vl.lightgroups.add(name="g_" + g)
            for g, items in S.T.groups.items():
                for o, _, _ in items:
                    o.lightgroup = "g_" + (g if g in sh["vary"] else "const")
            world.lightgroup = "g_const"
        else:
            world.lightgroup = ""
            w = film.weights(f / tc.FPS)
        S.T.set(w)
        c.use_denoising = not layered
        vl.cycles.denoising_store_passes = layered
        c.denoiser, c.denoising_prefilter, c.denoising_quality, c.denoising_input_passes = "OPENIMAGEDENOISE", "FAST", "HIGH" if small >= 0.7 else "BALANCED", "RGB_ALBEDO_NORMAL"
        S.put(f, r.use_motion_blur)
        S.look(s, f, r.use_motion_blur)
        box = None
        if movers:
            vp = S.view_proj()
            bs = [S.bounds(m, vp) for m in movers]
            S.put(sh["ref"], False)                       # and the place where they stand in the plate
            bpy.context.view_layer.update()
            bs += [S.bounds(m, vp) for m in movers]
            S.put(f, r.use_motion_blur)
            sc.frame_set(f)
            bs = [b for b in bs if b]
            if not bs:
                box = (0, 0, 0.02, 0.02)
            else:
                box = (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs))
                e = 0.012
                box = (max(0, box[0] - e), max(0, box[1] - e), min(1, box[2] + e), min(1, box[3] + e))
            r.use_border = r.use_crop_to_border = True
            r.border_min_x, r.border_min_y, r.border_max_x, r.border_max_y = box
        render(out / f"{key}.exr")
        if box:
            (out / f"{key}.json").write_text(json.dumps({"box": [round(r.border_min_x, 6), round(r.border_min_y, 6), round(r.border_max_x, 6), round(r.border_max_y, 6)], "size": [r.resolution_x, r.resolution_y]}))
        dt = time.time() - t0
        spent.setdefault(kind, []).append(dt)
        left = sum(np.mean(spent.get(x[0], [{"plate": 80, "hold": 30, "move": 7, "trace": 20}[x[0]] * small ** 2])) for x in todo[n + 1:])
        print(f"{n + 1}/{len(todo)} {kind} f{f} {s['view']} {dt:.1f} s" + (f" area {(box[2] - box[0]) * (box[3] - box[1]):.2f}" if box else "") + f"   left {left / 60:.0f} min", flush=True)
    print(f"done in {(time.time() - t00) / 60:.1f} min: " + ", ".join(f"{k} {len(v)} x {np.mean(v):.1f} s" for k, v in spent.items()), flush=True)
    sys.stdout.flush()
    os._exit(0)


if __name__ == "__main__":
    main()
