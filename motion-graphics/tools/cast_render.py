"""The Blender step. Builds the film's place once and then writes light, not pictures: linear half-float EXR files.

    cast_render.py <id> plates [shot ...]   per tripod shot: one clean picture for each light state, position and normal of every pixel, and
                                            probes: the panorama a ball sees at given points
    cast_render.py <id> frames [shot ...]   soft layers of moving people, and every frame of a dolly shot
    cast_render.py <id> look <moment> ...   a quick whole picture without what is live
Every file that exists is skipped: a stopped run goes on where it was. --draft: small and rough, a whole film in about ten minutes; --range a-b: film frames"""
import argparse
import importlib.util
import json
import math
import os
import pathlib
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

import cast_core as cc  # noqa: E402


class Truck:
    def __init__(self, rid, draft=False, tag=""):
        self.film = F = cc.Film(rid); self.draft = draft; F.scale = .42 if draft else 1.0
        spec = importlib.util.spec_from_file_location("place", F.dir / "place.py"); self.place = importlib.util.module_from_spec(spec)
        sys.path.insert(0, str(F.dir)); spec.loader.exec_module(self.place)
        t = time.time(); self.S = self.place.build(F); self.scene = s = bpy.context.scene
        self.cd = bpy.data.cameras.new("cam"); self.cam = bpy.data.objects.new("cam", self.cd); s.collection.objects.link(self.cam); s.camera = self.cam
        self.cd.dof.use_dof = True; self.cd.sensor_fit = "VERTICAL"; self.cd.sensor_height = 36.0; self.cd.clip_start = 0.004; self.cd.dof.aperture_blades = 9
        r = s.render; r.engine = "CYCLES"; c = s.cycles; c.device = "CPU"; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.denoising_prefilter = "FAST"
        c.denoising_input_passes = "RGB_ALBEDO_NORMAL"; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transparent_max_bounces = 12; c.transmission_bounces = 2
        c.sample_clamp_indirect = 4.0; c.sample_clamp_direct = 0; c.caustics_reflective = c.caustics_refractive = False; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02
        c.use_light_tree = False; r.use_persistent_data = True; r.film_transparent = False
        r.image_settings.file_format = "OPEN_EXR"; r.image_settings.color_depth = "16"; r.image_settings.exr_codec = "DWAA"; r.image_settings.color_mode = "RGB"
        s.view_settings.view_transform = "Raw" if "Raw" in [v.name for v in type(s.view_settings).bl_rna.properties["view_transform"].enum_items] else "Standard"
        print(f"built in {time.time() - t:.0f} s, {len(bpy.data.objects)} objects", flush=True)

    def lens(self, c):
        """our pinhole camera into Blender's"""
        self.cd.type = "PERSP"; self.cd.dof.use_dof = True; self.scene.render.resolution_x, self.scene.render.resolution_y = c.w, c.h; self.scene.render.resolution_percentage = 100
        self.cd.lens = c.mm; self.cd.dof.aperture_fstop = c.f; self.cd.dof.focus_distance = c.focus
        return Matrix([[*c.B[i], c.at[i]] for i in range(3)] + [[0, 0, 0, 1]])

    def pose(self, s, t):
        if hasattr(self.place, "animate"): self.place.animate(self.S, self.film, s, t)
        self.S.light(*self.film.light_at(t, s))

    def group(self, names):
        """objects of the named groups (S.groups) or single objects"""
        out = []
        for n in names: out += self.S.groups[n] if n in self.S.groups else [self.S.obj[n]]
        return out

    def shoot(self, path, samples, box=None, h=None):
        r = self.scene.render; self.scene.cycles.samples = max(4, samples // 2) if self.draft else samples
        if box:
            w, hh = r.resolution_x, r.resolution_y; r.use_border = r.use_crop_to_border = True
            r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = box[0] / w, box[2] / w, 1 - box[3] / hh, 1 - box[1] / hh
        else:
            r.use_border = r.use_crop_to_border = False
        tmp = path.with_name("tmp_" + path.name); r.filepath = str(tmp); r.use_file_extension = False
        so = os.dup(1); null = os.open(os.devnull, os.O_WRONLY); os.dup2(null, 1)
        try: bpy.ops.render.render(write_still=True)
        finally: os.dup2(so, 1); os.close(so); os.close(null)
        tmp.rename(path)

    def folder(self, s):
        d = self.film.out / ("draft" if self.draft else "light") / s["name"]; d.mkdir(parents=True, exist_ok=True); return d

    def data(self, p, full=True):
        """position and normal of every pixel, without lens blur: for shadows and for what stands in front"""
        r, c, v = self.scene.render, self.scene.cycles, bpy.context.view_layer; im = r.image_settings
        old = (c.samples, c.use_denoising, c.filter_width, c.use_adaptive_sampling, self.cd.dof.use_dof, c.max_bounces)
        v.use_pass_position = v.use_pass_normal = True; im.media_type = "MULTI_LAYER_IMAGE"; im.file_format = "OPEN_EXR_MULTILAYER"; im.color_depth = "32"; im.exr_codec = "ZIP"
        c.use_denoising = False; c.filter_width = 0.01; c.use_adaptive_sampling = False; self.cd.dof.use_dof = False; c.max_bounces = 0; d, self.draft = self.draft, False
        self.shoot(p, 1); self.draft = d; c.use_denoising, c.filter_width, c.use_adaptive_sampling, self.cd.dof.use_dof, c.max_bounces = old[1:]
        v.use_pass_position = v.use_pass_normal = False; im.media_type = "IMAGE"; im.file_format = "OPEN_EXR"; im.color_depth = "16"; im.exr_codec = "DWAA"; im.color_mode = "RGB"

    def plates(self, names, what=("data", "plate", "probe")):
        for s in self.film.shots:
            if names and s["name"] not in names: continue
            d = self.folder(s); mid = (s["t0"] + s["t1"]) / 2; hid = self.group([l["of"] for l in s.get("layers", [])] + s.get("hide", []))
            for o in hid: o.hide_render = True
            if s["mode"] == "tripod":
                c = self.film.master(s); new = json.dumps(dict(at=c.at.tolist(), B=c.B.tolist(), mm=c.mm, w=c.w, h=c.h, f=c.f, focus=c.focus))
                if (d / "master.json").exists() and (d / "master.json").read_text() != new:      # the camera has changed: what was traced for the old one is worth nothing
                    for q in d.glob("*.exr"): q.unlink()
                (d / "master.json").write_text(new); self.cam.matrix_world = self.lens(c); self.pose(s, mid)
                if not (d / "data.exr").exists() and s.get("live", True): self.data(d / "data.exr")
                for q in self.film.states_of(s):
                    p = d / f"plate_{q}.exr"
                    if p.exists(): continue
                    t = time.time(); self.S.light(q); self.shoot(p, s.get("spp", 28)); print(f"plate {s['name']} {q} {c.w}x{c.h} {time.time() - t:.0f} s", flush=True)
            for n, at in enumerate(s.get("probes", [])):
                for q in self.film.states_of(s):
                    p = d / f"probe_{n}_{q}.exr"
                    if p.exists(): continue
                    t = time.time(); self.S.light(q); self.pano(at); self.shoot(p, 28); self.cd.type = "PERSP"; print(f"probe {s['name']} {n} {q} {time.time() - t:.0f} s", flush=True)
            for o in hid: o.hide_render = False

    def pano(self, at):
        self.cd.type = "PANO"; self.cd.panorama_type = "EQUIRECTANGULAR"; self.cd.dof.use_dof = False; self.scene.render.resolution_x, self.scene.render.resolution_y = 1024, 512; self.scene.render.resolution_percentage = 100
        self.cam.matrix_world = Matrix([[1, 0, 0, at[0]], [0, 0, -1, at[1]], [0, 1, 0, at[2]], [0, 0, 0, 1]])

    def frames(self, names, rng=None):
        """soft layers (a moving crowd out of focus, rendered small, with alpha) and the frames of a true camera move ('dolly')"""
        r = self.scene.render; r.use_motion_blur = False
        for s in self.film.shots:
            if names and s["name"] not in names: continue
            d = self.folder(s); M = None if s["mode"] == "dolly" else self.film.master(s); jobs = [dict(l) for l in s.get("layers", [])] + ([dict(name="cam", of=None, scale=s.get("scale", .5), spp=s.get("spp", 16))] if s["mode"] == "dolly" else [])
            for l in jobs:
                mine = set(o.name for o in self.group([l["of"]])) if l["of"] else None; vis = {}
                if mine is not None:
                    for o in bpy.data.objects:
                        if o.type == "MESH" and o.name not in mine: vis[o.name] = o.is_holdout; o.is_holdout = True       # they still hide and light the people
                    r.film_transparent = True; r.image_settings.color_mode = "RGBA"
                gone = [o for o in self.group(s.get("hide", [])) if not mine or o.name not in mine]
                for o in gone: o.hide_render = True
                todo = [f for f in range(s["f0"], s["f1"]) if not (d / f"{l['name']}_{f:05d}.exr").exists() and not (rng and not rng[0] <= f <= rng[1])]
                if s["mode"] == "dolly": todo.sort(key=lambda f: (bin(f)[::-1].index("1") if f else 9) * -1)       # coarse first, so a stopped run still shows the whole move
                for f in todo:
                    t = time.time(); self.pose(s, f / cc.FPS); self.cam.matrix_world = self.lens(self.film.cam(s, f / cc.FPS) if s["mode"] == "dolly" else M); r.resolution_percentage = round(l.get("scale", .4) * 100 * (1 if s["mode"] != "dolly" or not self.draft else .5))
                    b = l.get("box"); b = [b[0] * r.resolution_x, b[1] * r.resolution_y, b[2] * r.resolution_x, b[3] * r.resolution_y] if b else None
                    if s["mode"] == "dolly":
                        if s.get("live", True): self.data(d / f"data_{f:05d}.exr")
                        for k, fr in ((-.25, 0), (.25, 2), (0, 1)):                    # the camera moves while the shutter is open
                            self.cam.matrix_world = self.lens(self.film.cam(s, (f + k) / cc.FPS)); self.cam.keyframe_insert("location", frame=fr); self.cam.keyframe_insert("rotation_euler", frame=fr)
                        self.scene.frame_set(1); r.resolution_percentage = round(l.get("scale", .4) * 100 * (.5 if self.draft else 1)); r.use_motion_blur = True; r.motion_blur_shutter = 1.9; r.motion_blur_position = "CENTER"
                    self.shoot(d / f"{l['name']}_{f:05d}.exr", l.get("spp", 12), b); print(f"{s['name']} {l['name']} {f} {time.time() - t:.1f} s", flush=True)
                    if s["mode"] == "dolly": self.cam.animation_data_clear(); r.use_motion_blur = False
                for n, v in vis.items(): bpy.data.objects[n].is_holdout = v
                r.film_transparent = False; r.image_settings.color_mode = "RGB"
                for o in gone: o.hide_render = False

    def look(self, t, scale=0.5, spp=24, path=None):
        s = self.film.shot_at(t); gone = self.group(s.get('hide', [])); self.scene.render.use_motion_blur = False
        self.pose(s, t); self.cam.matrix_world = self.lens(self.film.cam(s, t)); self.scene.render.resolution_percentage = int(scale * 100)
        d = self.film.out / "look"; d.mkdir(exist_ok=True); p = path or d / f"{t:06.2f}.exr"; q = time.time(); self.draft = False
        for o in gone: o.hide_render = True
        self.shoot(p, spp)
        for o in gone: o.hide_render = False
        import cv2
        import cast_dev
        im = cast_dev.show(cast_dev.read(p)); cv2.imwrite(str(p.with_suffix(".png")), im); print(f"look {t:.2f} {s['name']} {time.time() - q:.1f} s  {p.with_suffix('.png')}", flush=True); return p


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("id"); ap.add_argument("what"); ap.add_argument("args", nargs="*"); ap.add_argument("--draft", action="store_true"); ap.add_argument("--range"); ap.add_argument("--scale", type=float, default=0.5); ap.add_argument("--spp", type=int, default=24)
    a = ap.parse_args(); T = Truck(a.id, a.draft); rng = [int(x) for x in a.range.split("-")] if a.range else None
    if a.what == "plates": T.plates(a.args)
    elif a.what == "frames": T.frames(a.args, rng)
    elif a.what == "all": T.plates(a.args); T.frames(a.args, rng)
    elif a.what == "look":
        for t in a.args: T.look(T.film.t(json.loads(t)), a.scale, a.spp)
