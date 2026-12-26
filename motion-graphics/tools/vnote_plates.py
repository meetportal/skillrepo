"""Blender step: for every camera place of every view the empty set, one layer per lamp group and per light cell, plus depth and the table mask.
python tools/vnote_plates.py <id> [--views a,b] [--quality look|draft|good|best] [--threads 4] [--force]"""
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
import vnote_core as vc  # noqa: E402

import bpy  # noqa: E402
import OpenEXR  # noqa: E402
import pyoidn  # noqa: E402

#           size, samples, noise threshold
QUALITY = {"look": (0.34, 12, 0.3), "draft": (0.5, 40, 0.1), "good": (1.0, 40, 0.06), "best": (1.0, 160, 0.03)}
OVER = 1.10


def group(name):
    vl = bpy.context.scene.view_layers[0]
    if name not in vl.lightgroups:
        vl.lightgroups.add(name=name)
    return name


def setup(threads, thr):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device, c.use_denoising, c.use_adaptive_sampling = "CPU", False, True
    c.adaptive_threshold = thr
    c.use_light_tree = False           # a third faster in the tea stall, same picture
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 6, 2, 3, 6, 6
    c.sample_clamp_indirect, c.sample_clamp_direct = 3.0, 0
    c.caustics_reflective = c.caustics_refractive = False
    c.blur_glossy = 0.6
    sc.render.threads_mode, sc.render.threads = "FIXED", threads
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = "Raw"
    s = sc.render.image_settings
    s.media_type = "MULTI_LAYER_IMAGE"
    s.file_format = "OPEN_EXR_MULTILAYER"
    s.color_depth, s.exr_codec = "32", "NONE"
    v = sc.view_layers[0]
    v.cycles.denoising_store_passes = True
    v.use_pass_z = True
    a = v.aovs.add()
    a.name, a.type = "coat", "VALUE"
    return sc


def world(k):
    """the sky of a place: T.sky = {"hdri", "strength", "tint", "rot"}, in the light group `sky`"""
    if not k:
        return
    w = bpy.data.worlds.new("sky")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg, env, mul = nt.nodes["Background"], nt.nodes.new("ShaderNodeTexEnvironment"), nt.nodes.new("ShaderNodeMix")
    mp, co = nt.nodes.new("ShaderNodeMapping"), nt.nodes.new("ShaderNodeTexCoord")
    env.image = bpy.data.images.load(str(vc.CACHE / "hdri" / f"{k['hdri']}.hdr"), check_existing=True)
    mp.inputs["Rotation"].default_value = (0, 0, math.radians(k.get("rot", 0)))
    mul.data_type, mul.blend_type = "RGBA", "MULTIPLY"
    mul.inputs["Factor"].default_value = 1
    mul.inputs["B"].default_value = (*k.get("tint", (1, 1, 1)), 1)
    for a, b in ((co.outputs["Generated"], mp.inputs[0]), (mp.outputs[0], env.inputs[0]), (env.outputs[0], mul.inputs["A"]), (mul.outputs["Result"], bg.inputs[0])):
        nt.links.new(a, b)
    bg.inputs[1].default_value = k.get("strength", 1.0)
    w.lightgroup = group("sky")


def set_camera(cam):
    from mathutils import Matrix
    sc = bpy.context.scene
    if not sc.camera:
        d = bpy.data.cameras.new("cam")
        o = bpy.data.objects.new("cam", d)
        sc.collection.objects.link(o)
        sc.camera = o
    o, d = sc.camera, sc.camera.data
    right, down, fwd = cam.R
    m = np.eye(4)
    m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = right, -down, -fwd, cam.pos
    o.matrix_world = Matrix(m.tolist())
    d.sensor_fit, d.sensor_width = "HORIZONTAL", 36.0
    d.lens = cam.f * 36.0 / cam.w
    d.clip_start, d.clip_end = 0.01, 400
    d.dof.use_dof = False
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = cam.w, cam.h, 100


def add_cells(cs):
    """glowing rods the camera does not see, but glasses, metal and wood do"""
    objs = []
    for i, c in enumerate(cs):
        v, f = [], []
        for p0, p1, r in c["rods"]:
            d = (p1 - p0) / np.linalg.norm(p1 - p0)
            u = np.cross(d, [0.3, 1, 0.2])
            u /= np.linalg.norm(u)
            w = np.cross(d, u)
            k = len(v)
            for j in range(8):
                a = 2 * math.pi * j / 8
                o = (u * math.cos(a) + w * math.sin(a)) * r
                v += [tuple(p0 + o), tuple(p1 + o)]
            f += [(k + 2 * j, k + 2 * j + 1, k + 2 * ((j + 1) % 8) + 1, k + 2 * ((j + 1) % 8)) for j in range(8)]
        me = bpy.data.meshes.new(f"cell{i}")
        me.from_pydata(v, [], f)
        m = bpy.data.materials.new(f"cell{i}")
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.clear()
        e, o = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeOutputMaterial")
        e.inputs[1].default_value = 10.0                 # stored ten times too bright, against noise clamping; the developer knows
        nt.links.new(e.outputs[0], o.inputs[0])
        me.materials.append(m)
        ob = bpy.data.objects.new(f"cell{i}", me)
        ob.visible_camera = False
        ob.visible_shadow = False
        ob.lightgroup = group(f"cell{i}")
        bpy.context.scene.collection.objects.link(ob)
        objs.append(ob)
    return objs


def render(spp):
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
        return np.ascontiguousarray(np.stack([ch[next(k for k in ch if k.endswith(f"{p}.{n}"))] for n in names], -1))
    alb, nrm = np.clip(get("Denoising Albedo"), 0, 1), get("Denoising Normal", "XYZ")
    names = [g.name for g in sc.view_layers[0].lightgroups]
    G = np.stack([pyoidn.denoise(get(f"Combined_{g}"), albedo=alb, normal=nrm, hdr=True) for g in names]).clip(0, 60000)
    z = ch[next(k for k in ch if k.endswith("Depth.Z") or k.endswith("Depth.V") or k.endswith(".Z") and "Depth" in k)]
    coat = ch[next(k for k in ch if ".coat" in k)]
    print(f"  {sc.render.resolution_x}x{sc.render.resolution_y} {spp} spp, {len(names)} layers: traced {t1 - t0:.0f} s, cleaned {time.time() - t1:.0f} s", flush=True)
    return names, G, np.minimum(z, 300).astype(np.float32), coat, nrm


def flat_depth(z, cam):
    """Cycles' depth pass is already along the axis for a perspective camera"""
    return z


def dress(spec, view):
    """the set for one view: a view may hide props and bring its own phones and props"""
    v = spec["views"][view]
    return dict(spec, hide=spec.get("hide", []) + v.get("hide", []), phones=spec.get("phones", []) + v.get("phones", []), props=spec.get("props", []) + v.get("props", []), view=view)


def sign_of(spec, view, quality, k):
    src = b"".join((pathlib.Path(__file__).parent / n).read_bytes() for n in ("vnote_places.py", "vnote_plates.py"))
    own = pathlib.Path(spec["_dir"]) / "place.py"
    src += own.read_bytes() if own.exists() else b""
    cs = vc.cells(spec, view)
    d = [spec["views"][view]["path"], quality, k, spec.get("place"), spec.get("set"), *[dress(spec, view)[x] for x in ("phones", "hide", "props")], [[c["name"], c["a"], c["b"], [[list(map(float, p)) for p in r[:2]] for r in c["rods"]]] for c in cs]]
    return hashlib.sha1(src + json.dumps(d, sort_keys=True).encode()).hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--views")
    ap.add_argument("--quality", default="good")
    ap.add_argument("--threads", type=int, default=4)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--loose", action="store_true", help="keep plates whose set or code changed, make only missing ones")
    a = ap.parse_args()
    spec = vc.load_spec(a.id)
    scale, spp, thr = QUALITY[a.quality]
    out = vc.OUT / a.id / "plates" / a.quality
    out.mkdir(parents=True, exist_ok=True)
    used = [v for v in spec["views"] if any(s["view"] == v for s in spec["shots"])]
    todo = []
    for name in a.views.split(",") if a.views else used:
        v = spec["views"][name]
        ks = vc.view_keys(v)
        if a.quality in ("look",) and len(ks) > 1:
            ks = [0.5] if vc.path_length(v) < 0.45 else [0.0, 0.5, 1.0]
        for i, s in enumerate(ks):
            f, sg = out / f"{name}-{i:02d}.npz", sign_of(spec, name, a.quality, s)
            if f.exists() and not a.force:
                old = str(np.load(f)["sign"])
                if old == sg or a.loose:
                    continue
            todo.append((name, i, s, f, sg))
        (out / f"{name}.json").write_text(json.dumps(ks))
    if not todo:
        print("all plates are there")
        return
    print(f"{len(todo)} plates to make", flush=True)
    import vnote_places as vp
    last = None
    for n, (name, i, s, f, sg) in enumerate(todo):
        t0 = time.time()
        if last != name:                                 # light layers cannot be taken away again, so every view starts clean
            setup(a.threads, thr)
            T = vp.build(spec.get("place", "tapri"), dress(spec, name), spec["_dir"])
            world(T.sky)
            cs = vc.cells(spec, name)
            add_cells(cs)
            last = name
        v = spec["views"][name]
        cam = vc.view_cam(v, s, over=OVER).scaled(scale)
        set_camera(cam)
        names, G, Z, coat, nrm = render(int(spp * v.get("spp", 1)))
        tmp = f.with_name("." + f.name)
        np.savez(tmp, G=G.astype(np.float16), Z=Z, coat=coat.astype(np.float16), names=json.dumps(names), s=s, scale=scale, sign=sg,
                 screens=json.dumps({k: [list(map(float, p)) for p in c] for k, c in T.screens.items()}), table=json.dumps(getattr(T, "table", [])),
                 cells=json.dumps([dict(c, rods=[[list(map(float, p0)), list(map(float, p1)), float(r)] for p0, p1, r in c["rods"]]) for c in cs]))
        tmp.rename(f)
        print(f"{n + 1}/{len(todo)} {f.name} {time.time() - t0:.0f} s", flush=True)


if __name__ == "__main__":
    main()
