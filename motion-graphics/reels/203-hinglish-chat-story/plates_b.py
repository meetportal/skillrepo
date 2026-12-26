"""Blender step of film 203: one picture per different state of the film (room, camera, phone poses), every lamp as its own layer.
usage: plates_b.py ASSETS OUT SCALE SAMPLES ROOM [view ...]   finished states are skipped, so it can be stopped at any time"""
import json
import math
import pathlib
import sys
import time

import bpy
import cv2
import mathutils
import numpy as np
import OpenEXR
import pyoidn

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import place as P  # noqa: E402
import plan_b as B  # noqa: E402

assets, out, scale, samples, room = sys.argv[1], pathlib.Path(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
views = sys.argv[6:]
P.set_assets(assets)
out.mkdir(parents=True, exist_ok=True)
W, H = int(1080 * scale), int(1920 * scale)
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.render.engine = "CYCLES"
wd = bpy.data.worlds.new("w")
s.world = wd
wd.use_nodes = True
wd.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
if room in ("dawn", "gold"):
    P.bedroom(room == "gold")
    phones = {"phone": P.phone("phone")}
else:
    P.office()
    phones = {n: P.phone(n, glow_group="screen" if n == "hero" else "row") for n in B.STANDS}
    for n, (x, y, turn, deg) in B.STANDS.items():
        if not (n == "hero" and room == "flat"):
            P.stand(x, y, turn, deg, B.COLORS[n], "stand_" + n)
# lamps that this light mood never uses are switched off, so nothing is spent on them
OFF = {"dawn": ("gold", "goldsky"), "gold": ("dawn", "lamp"), "office": (), "flat": ()}[room]
for o in list(bpy.data.objects):
    if o.lightgroup in OFF:
        bpy.data.objects.remove(o)
groups = sorted({o.lightgroup for o in bpy.data.objects if o.lightgroup})
vl = bpy.context.view_layer
for g in [g for g in vl.lightgroups if g.name not in groups]:
    vl.active_lightgroup_index = [q.name for q in vl.lightgroups].index(g.name)
    bpy.ops.scene.view_layer_remove_lightgroup()
vl.use_pass_z = vl.use_pass_normal = True
vl.cycles.denoising_store_passes = True
c = s.cycles
c.samples, c.use_adaptive_sampling, c.adaptive_threshold, c.use_denoising = samples, True, .02, False
c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 5, 2, 3, 5, 8
c.sample_clamp_indirect, c.sample_clamp_direct, c.caustics_refractive, c.caustics_reflective, c.blur_glossy = 3, 40, False, False, .6
c.seed, c.use_light_tree = 7, False
s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = W, H, 100
s.render.image_settings.media_type = "MULTI_LAYER_IMAGE"
s.render.image_settings.file_format = "OPEN_EXR_MULTILAYER"
s.render.image_settings.color_depth = "16"
cd = bpy.data.cameras.new("cam")
co = bpy.data.objects.new("cam", cd)
s.collection.objects.link(co)
s.camera = co
cd.sensor_fit, cd.sensor_height, cd.clip_start, cd.dof.use_dof, cd.dof.aperture_blades, cd.dof.aperture_rotation = "VERTICAL", 24, .01, True, 9, .3
dev = pyoidn.Device() if hasattr(pyoidn, "Device") else None


def set_cam(v):
    at, R, _ = B.matrices(v)
    M = mathutils.Matrix([[R[0][i], -R[1][i], -R[2][i], at[i]] for i in range(3)] + [[0, 0, 0, 1]])
    co.matrix_world = M
    cd.angle_y = math.radians(v["fov"])
    cd.dof.focus_distance = float(((np.array(v["focus"]) - at) @ R.T)[2])
    cd.dof.aperture_fstop = v["stop"]


def set_pose(o, pose):
    c_, R = pose
    o.rotation_mode = "QUATERNION"
    M = mathutils.Matrix([[*map(float, R[i]), float(c_[i])] for i in range(3)] + [[0, 0, 0, 1]])
    o.location, o.rotation_quaternion = M.to_translation(), M.to_quaternion()


def render(key, view, t, blur, box=None):
    dst = out / f"{key}.npz"
    if dst.exists():
        return
    t0 = time.time()
    ps = B.poses(room, t)
    set_cam(B.camera(view, t, ps))
    for n, o in phones.items():
        o.animation_data_clear()
        if blur:                             # half a frame open shutter; the pose is keyed on both sides
            q0 = None
            for k, dt in ((0, -.5), (1, 0), (2, .5)):
                set_pose(o, B.poses(room, t + dt / B.FPS)[n])
                if q0 is not None and o.rotation_quaternion.dot(q0) < 0:
                    o.rotation_quaternion.negate()
                q0 = o.rotation_quaternion.copy()
                o.keyframe_insert("location", frame=k)
                o.keyframe_insert("rotation_quaternion", frame=k)
        else:
            set_pose(o, ps[n])
    j = int(key.split("~")[1]) if "~" in key else 0
    if room in ("office", "flat"):
        bpy.data.objects["leaves"].location = (.010 * j, .034 * j, -.022 * j)
        for o in bpy.data.objects:
            if o.type == "LIGHT" or o.lightgroup in ("sky", "screen", "row") and not o.name.endswith("_glass"):
                o.hide_render = j > 0 and o.lightgroup != "sun"
    s.render.use_motion_blur, s.render.motion_blur_shutter = bool(blur), .32
    s.frame_set(1)
    s.render.use_border = s.render.use_crop_to_border = box is not None
    if box is not None:
        x0, y0, x1, y1 = box
        s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = x0, x1, 1 - y1, 1 - y0
    tmp = out / f"_{key}.exr"
    s.render.filepath = str(tmp)
    c.samples = int(samples * (1 if "~" in key else 2 if "_" not in key else 1.4 if view == "row" else 1))      # pictures that stay get more light
    bpy.ops.render.render(write_still=True)
    t1 = time.time()
    parts = {p.name(): p.channels for p in OpenEXR.File(str(tmp), separate_channels=True).parts}

    def get(q, order="RGB"):
        ch = parts["ViewLayer." + q]
        return np.stack([ch[f"ViewLayer.{q}.{o}"].pixels for o in order], -1).astype(np.float32)
    alb, nor = get("Denoising Albedo"), get("Denoising Normal", "XYZ")
    res = {}
    for g in ("sun",) if j else groups:
        res[g] = denoise(get("Combined_" + g), alb, nor).astype(np.float16)
    res["z"] = get("Depth", "Z")[..., 0]
    if box is not None:
        res["box"] = np.array([int(W * x0 + .5), int(H * y0 + .5)])
    np.savez(out / f"_{key}.npz", **res)
    (out / f"_{key}.npz").rename(dst)
    tmp.unlink()
    print(f"DONE {key} {time.time() - t0:.1f}s (trace {t1 - t0:.1f})", flush=True)


def denoise(col, alb, nor):
    import _oidn_b
    return _oidn_b.run(col, alb, nor)


if __name__ == "__main__":
    for key, view, t, blur, box in __import__("states_b").states(room, views):
        render(key, view, t, blur, box)
