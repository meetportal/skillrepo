"""Blender step: the real pictures of the shots of kind trace and split, one png per frame, resumable. `--look` gives quick small views."""
import argparse
import math
import os
import pathlib
import sys
import time

import bpy  # noqa: I001
import numpy as np
from mathutils import Matrix

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import xray_core as xc  # noqa: E402
import xray_props as xp  # noqa: E402
import xray_trace_box as xc_box  # noqa: E402

PLAIN = {"steel": ((0.52, 0.53, 0.55), 0.30, 1.0), "chrome": ((0.72, 0.73, 0.75), 0.10, 1.0), "alu": ((0.66, 0.67, 0.69), 0.34, 1.0), "brass": ((0.70, 0.46, 0.16), 0.26, 1.0),
         "grey": ((0.35, 0.36, 0.37), 0.5, 0.0)}


def material(spec):
    """name or (kind, colour, roughness)"""
    if isinstance(spec, str):
        kind, (col, rough, metal) = spec, PLAIN.get(spec, PLAIN["grey"])
    else:
        kind, col = spec[0], spec[1]
        rough = spec[2] if len(spec) > 2 else {"paint": 0.32, "rubber": 0.62, "plastic": 0.38, "paper": 0.85, "cloth": 0.95, "glass": 0.03, "emit": 1.0}.get(kind, 0.5)
        metal = 0.0
    key = f"{kind}-{tuple(round(c, 4) for c in col)}-{rough}"
    m = bpy.data.materials.get(key)
    if m:
        return m
    m = bpy.data.materials.new(key)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if kind == "emit":
        b.inputs["Emission Color"].default_value = (*col, 1)
        b.inputs["Emission Strength"].default_value = spec[2] if len(spec) > 2 else 3
        b.inputs["Roughness"].default_value = 0.4
        return m
    if kind == "glass":
        b.inputs["Transmission Weight"].default_value = 1.0
        return m
    if kind == "paint":
        b.inputs["Coat Weight"].default_value = 0.5
        b.inputs["Coat Roughness"].default_value = 0.10
    # hands have touched it: uneven gloss, fine scratches
    tc = nt.nodes.new("ShaderNodeTexCoord")
    n1 = nt.nodes.new("ShaderNodeTexNoise")
    n1.inputs["Scale"].default_value, n1.inputs["Detail"].default_value = 9, 6
    n2 = nt.nodes.new("ShaderNodeTexNoise")
    n2.inputs["Scale"].default_value, n2.inputs["Detail"].default_value = 420 if kind != "paper" else 260, 2
    r = nt.nodes.new("ShaderNodeMapRange")
    r.inputs["From Min"].default_value, r.inputs["From Max"].default_value = 0.3, 0.7
    r.inputs["To Min"].default_value, r.inputs["To Max"].default_value = max(0.02, rough * 0.72), min(1, rough * 1.35)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = {"paint": 0.10, "plastic": 0.22, "rubber": 0.25, "paper": 0.16, "cloth": 0.5}.get(kind, 0.05)
    bump.inputs["Distance"].default_value = 0.0004
    L = nt.links.new
    L(tc.outputs["Object"], n1.inputs["Vector"])
    L(tc.outputs["Object"], n2.inputs["Vector"])
    L(n1.outputs["Fac"], r.inputs["Value"])
    L(r.outputs["Result"], b.inputs["Roughness"])
    L(n2.outputs["Fac"], bump.inputs["Height"])
    L(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    if sc.world is None:
        sc.world = bpy.data.worlds.new("w")
    return sc


class Stage:
    """one scene of the film in Blender: place, things, lamps, belt, curtains, camera"""

    def __init__(self, film, scene):
        self.f, self.s = film, scene
        self.sc = reset()
        self.place = None
        if scene.place:
            own = film.dir / "place.py"
            args = dict(scene.args)
            if own.exists():
                m = xc.load_module(own, "xray_own_place")
                if hasattr(m, "build"):
                    self.place = m.build(scene.place, args)
            if self.place is None:
                import xray_places
                self.place = xray_places.build(scene.place, args)
        self.things = {}
        for th in scene.things:
            if not th.real:
                continue
            emp = bpy.data.objects.new(th.name, None)
            self.sc.collection.objects.link(emp)
            obs = []
            for p in xp.build(th.prop, th.args, film):
                o = p["ob"]
                if o.name not in self.sc.collection.objects:
                    self.sc.collection.objects.link(o)
                o.parent = emp
                if p["real"] is not None:
                    o.data.materials.clear()
                    o.data.materials.append(material(p["real"]))
                obs.append(o)
            self.things[th] = (emp, obs, _span(obs))
        cam = bpy.data.cameras.new("cam")
        self.cam = bpy.data.objects.new("cam", cam)
        self.sc.collection.objects.link(self.cam)
        self.sc.camera = self.cam
        cam.sensor_fit = "HORIZONTAL"
        cam.clip_start = 0.01

    def pose(self, t, hide=(), lamps=None):
        boxes = []
        for th, (emp, obs, span) in self.things.items():
            m = th.world(t)
            emp.matrix_world = Matrix([list(r) for r in m])
            vis = th.visible(t) and th not in hide
            for o in obs:
                o.hide_render = not vis
            if vis and th.args.get("curtain", True) and span is not None and th.parent is None:
                c = np.array([[span[i][0], span[j][1], span[k][2], 1] for i in (0, 1) for j in (0, 1) for k in (0, 1)]) @ m.T
                if c[:, 2].min() < 0.4 and np.ptp(c[:, 2]) > 0.05:
                    boxes.append((c[:, 0].min(), c[:, 0].max(), c[:, 1].min(), c[:, 1].max(), c[:, 2].max()))
        if self.place is not None:
            if self.s.curtains and hasattr(self.place, "curtains"):
                self.place.curtains(boxes)
            if hasattr(self.place, "belt"):
                self.place.belt(self.s.belt_at(t))
            lv = self.s.levels(t if lamps is None else lamps)
            if lv:
                self.place.set_lights({k: (float(v) if np.ndim(v) == 0 else [float(x) for x in v]) for k, v in lv.items()})

    def look(self, c, shot):
        r, u, f, _ = xc.basis(c)
        m = np.eye(4)
        m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = r, u, -f, c["eye"]
        self.cam.matrix_world = Matrix([list(x) for x in m])
        d = self.cam.data
        d.angle = math.radians(c["fov"])
        ap = shot.get("aperture", 0)                                     # millimetres of lens opening
        d.dof.use_dof = ap > 0
        if ap:
            fo = shot.get("focus")
            dist = float(np.linalg.norm(c["look"] - c["eye"])) if fo is None else (fo if np.ndim(fo) == 0 else abs(xc.project(c, fo)[2]))
            d.dof.focus_distance = dist
            d.dof.aperture_fstop = max(0.05, d.lens / ap)


def _span(obs):
    pts = [np.array(o.bound_box) for o in obs]
    if not pts:
        return None
    p = np.concatenate(pts)
    return np.stack([p.min(0), p.max(0)])


def settings(sc, size, spp, blur, threads):
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device = "CPU"
    c.samples, c.use_adaptive_sampling, c.adaptive_threshold, c.adaptive_min_samples = spp, True, 0.04, 6
    c.use_denoising, c.denoiser, c.denoising_input_passes, c.denoising_prefilter, c.denoising_quality = True, "OPENIMAGEDENOISE", "RGB_ALBEDO_NORMAL", "FAST", "HIGH"
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 3, 1, 2, 2, 6
    c.use_light_tree = False                                            # few lamps: measured faster without
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect, c.sample_clamp_direct, c.blur_glossy = 3, 12, 0.6
    r = sc.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = size[0], size[1], 100
    r.threads_mode, r.threads = "FIXED", threads
    r.use_persistent_data = False                                       # with blur it flashes black
    r.use_motion_blur = blur
    r.motion_blur_shutter = 0.5
    r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.color_depth, r.image_settings.compression = "PNG", "RGB", "8", 30
    sc.view_settings.view_transform = "AgX"
    looks = [i.identifier for i in sc.view_settings.bl_rna.properties["look"].enum_items] or []
    try:
        sc.view_settings.look = "AgX - Medium High Contrast"
    except TypeError:
        print("looks", looks)
    sc.view_settings.exposure = 0


def main():
    ap = argparse.ArgumentParser(description="Trace the real shots of an x-ray film")
    ap.add_argument("id")
    ap.add_argument("--shot")
    ap.add_argument("--look", help="seconds or frames of the film as f12,f40: small quick pictures into out/xray/<id>/look")
    ap.add_argument("--spp", type=int, default=0, help="0: 10 for moving frames, 40 for plates")
    ap.add_argument("--threads", type=int, default=4)
    ap.add_argument("--scale", type=float, default=1.0)
    ap.add_argument("--only", help="one layer: full clean key key-lit depth")
    ap.add_argument("--patch", help="name of a thing that changed: trace only the picture around it again and lay it into the frames that exist")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--part", default="0/1", help="for a second worker: 1/2 takes every second frame")
    a = ap.parse_args()
    f = xc.load(a.id)
    look = [int(x.strip("f")) if x.startswith("f") else round(float(x) * 30) for x in a.look.split(",")] if a.look else None
    jobs = []
    for s, x, y in f.spans():
        if s["kind"] == "xray" or (a.shot and s["name"] not in a.shot.split(",")):
            continue
        fr = [x] if s.get("still") else range(x, y)
        if look:
            jobs += [(s, x, i, "full") for i in look if x <= i < y]
            continue
        if s.get("plates"):                                             # still world, flying camera: a few good plates with depth, then only depth
            at = sorted({x + round((y - 1 - x) * u) for u in np.linspace(0, 1, s["plates"])}) if isinstance(s["plates"], int) else [round(t * 30) for t in s["plates"]]
            at = sorted({*at, *(round(t * 30) for t in s.get("more_plates", []))})
            jobs += [(s, x, i, k) for i in at for k in (["key", "key-lit"] if s.get("lit") else ["key"])]
            jobs += [(s, x, i, "depth") for i in range(x, y)]
            continue
        if s.get("crop"):                                               # still camera: one good empty plate, then only what moves
            jobs.append((s, x, x, "clean"))
        for i in fr:
            lay = ["full", "clean"] if s["kind"] == "split" and s.get("ghost") else ["full"]
            if s.get("still") and s.get("lit"):
                lay += [k + "-lit" for k in lay]
            jobs += [(s, x, i, k) for k in lay]
    if a.only:
        jobs = [j for j in jobs if j[3] == a.only]
    p, q = (int(v) for v in a.part.split("/"))
    jobs = jobs[p::q]
    stage, last, t0 = None, None, time.time()
    n = 0
    for s, x, i, layer in jobs:
        out = xc.OUT / a.id / (f"look/{s['name']}-{i:04d}.png" if look else f"trace/{s['name']}/{layer}{i - x:04d}.{'npy' if layer == 'depth' else 'png'}")
        patch = next((th for th in s["scene"].things if th.name == a.patch), None) if a.patch else None
        if a.patch and (patch is None or layer != "full" or not out.exists()):
            continue
        if out.exists() and not a.force and not look and not patch:
            continue
        if last is not s["scene"]:
            stage, last = Stage(f, s["scene"]), s["scene"]
        size = (540, 960) if look and a.scale == 1 else (int(1080 * a.scale), int(1920 * a.scale))
        still = s.get("still", False)
        good = still or layer.startswith("key") or (layer == "clean" and s.get("crop"))
        spp = 10 if look else 1 if layer == "depth" else (a.spp or (s.get("spp") or (30 if good else 9)))
        settings(stage.sc, size, spp, not good and layer != "depth" and s.get("blur", True), a.threads)
        _depth(stage.sc, layer.startswith("key") or layer == "depth", layer == "depth")
        stage.sc.view_settings.exposure = s.get("stops", 0.0)
        stage.sc.cycles.seed = i * 7 % 10007
        hide = [k for th in (s.get("inside") or s.get("crop") or []) for k in s["scene"].kids(th)] if layer.startswith("clean") else []
        t = i / xc.FPS
        lamps = s["lit"][-1][0] if layer.endswith("-lit") else None
        b0, b1 = f.spans()[[z[0] is s for z in f.spans()].index(True)][1:]
        for k, d in ((0, -0.5), (1, 0.0), (2, 0.5)):                     # keys half a frame before and after, for the blur
            stage.sc.frame_set(10 + k)
            stage.pose(t + d / xc.FPS * 2 * 0.5, hide)
            c = f.camera(min(max(i, b0), b1 - 1), d)
            stage.look(c, s)
            if stage.sc.render.use_motion_blur:
                _key(stage, 10 + k)
        stage.sc.frame_set(11)
        if not stage.sc.render.use_motion_blur:
            stage.pose(t, hide, lamps)
            stage.look(f.camera(i), s)
        else:
            stage.sc.render.motion_blur_shutter = 1.0 * 0.5
        box = None
        if layer == "full" and s.get("crop") and not look:
            box = xc_box.crop(f, s, i)
        if patch:
            box = xc_box.crop(f, s, i, [patch], 56)
            if box[2] - box[0] < 8 or box[3] - box[1] < 8:
                continue
        r = stage.sc.render
        r.use_border = r.use_crop_to_border = False
        if box:
            r.use_border = True                                          # border counts from the lower left
            r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = box[0] / xc.W, box[2] / xc.W, 1 - box[3] / xc.H, 1 - box[1] / xc.H
        if s.get("plates") and s["scene"].screens and not look:
            for name in s["scene"].screens:                             # the picture is put on later, here only its light
                stage.place.screens[name](str(_grey()))
        elif s["scene"].screens and stage.place is not None:
            import xray_film
            for name in s["scene"].screens:
                stage.place.screens[name](str(xray_film.feed_file(f, s, name, i)))
        out.parent.mkdir(parents=True, exist_ok=True)
        tmp = out.with_suffix(".part.png")
        stage.sc.render.filepath = str(tmp)
        t1 = time.time()
        if layer == "depth" or layer.startswith("key"):
            _render_depth(stage.sc, out, layer == "depth")
        else:
            bpy.ops.render.render(write_still=True)
            if patch:
                _paste(tmp, out, box)
            else:
                os.replace(tmp, out)
        n += 1
        print(f"{s['name']} {layer} frame {i} {time.time() - t1:.1f}s", flush=True)
    print(f"traced {n} in {time.time() - t0:.0f}s")


def _paste(new, old, b):
    import cv2
    im, pt = cv2.imread(str(old)).astype(np.float32), cv2.imread(str(new)).astype(np.float32)
    pt = pt[b[1]:b[3], b[0]:b[2]] if pt.shape == im.shape else pt
    h, w = pt.shape[:2]
    m = np.zeros((h, w), np.float32)
    e = 14
    m[e * (b[1] > 0):h - e * (b[3] < im.shape[0]), e * (b[0] > 0):w - e * (b[2] < im.shape[1])] = 1
    m = cv2.GaussianBlur(m, (0, 0), 4)[..., None]
    x = im[b[1]:b[1] + h, b[0]:b[0] + w]
    im[b[1]:b[1] + h, b[0]:b[0] + w] = x * (1 - m) + pt * m
    cv2.imwrite(str(old), np.clip(im + 0.5, 0, 255).astype(np.uint8))
    new.unlink()


def _grey():
    p = xc.CACHE / "grey.png"
    if not p.exists():
        import cv2
        cv2.imwrite(str(p), np.full((32, 18, 3), 0, np.uint8) + np.array([205, 208, 200], np.uint8))
    return p


def _depth(sc, on, only):
    vl = sc.view_layers[0]
    vl.use_pass_z = on
    if only:
        sc.cycles.use_denoising, sc.cycles.max_bounces, sc.cycles.diffuse_bounces, sc.cycles.glossy_bounces, sc.cycles.pixel_filter_type = False, 0, 0, 0, "BOX"
        sc.cycles.filter_width = 0.01
    else:
        sc.cycles.pixel_filter_type, sc.cycles.filter_width = "BLACKMAN_HARRIS", 1.5


def _render_depth(sc, out, only):
    """multilayer file, depth taken out as numpy (metres along the view axis); the picture through the normal png path"""
    im = sc.render.image_settings
    exr = out.with_suffix(".tmp.exr")
    old = im.media_type if hasattr(im, "media_type") else None
    if old is not None:
        im.media_type = "MULTI_LAYER_IMAGE"
    im.file_format, im.color_depth = "OPEN_EXR_MULTILAYER", "32"
    sc.render.filepath = str(exr)
    bpy.ops.render.render(write_still=True)
    import OpenEXR
    with OpenEXR.File(str(exr)) as fl:
        ch = {k: v.pixels for part in fl.parts for k, v in part.channels.items()}
    z = next(v for k, v in ch.items() if ".Depth" in k or k.endswith("Z"))
    np.save(out.with_suffix(".npy"), np.asarray(z if z.ndim == 2 else z[..., 0], np.float32))
    exr.unlink()
    if not only:
        img = bpy.data.images.get("Render Result")
        if old is not None:
            im.media_type = "IMAGE"
        im.file_format, im.color_mode, im.color_depth = "PNG", "RGB", "8"
        tmp = str(out) + ".part.png"
        img.save_render(tmp, scene=sc)
        os.replace(tmp, out)
    elif old is not None:
        im.media_type = "IMAGE"


def _key(stage, fr):
    obs = [stage.cam] + [e for e, _, _ in stage.things.values()]
    for o in obs:
        for ch in ("location", "rotation_euler", "scale"):
            o.keyframe_insert(ch, frame=fr)
        ad = o.animation_data
        if ad and ad.action:
            for fc in _curves(ad.action):
                for k in fc.keyframe_points:
                    k.interpolation = "LINEAR"


def _curves(act):
    if hasattr(act, "fcurves"):
        return act.fcurves
    return [fc for l in act.layers for st in l.strips for bag in st.channelbags for fc in bag.fcurves]


if __name__ == "__main__":
    main()
