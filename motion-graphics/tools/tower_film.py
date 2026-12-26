"""Films the cache: one Blender scene for the whole film, every frame a pure lookup, written one by one as linear EXR (a stopped render goes on).
  python tools/tower_film.py <id> [--frames 0,45,90-99] [--size 1080] [--samples 0] [--out folder] [--threads 0] [--step 1] [--again]"""
import argparse
import importlib.util
import os
import pathlib
import sys
import time
from concurrent.futures import ProcessPoolExecutor

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import tower_blocks as tb  # noqa: E402
import tower_core as tc  # noqa: E402

SHUTTER = 0.5


def frames_of(text, n):
    out = []
    for p in text.split(","):
        a, _, b = p.partition("-")
        out += range(int(a), int(b or a) + 1)
    return [f for f in out if 0 <= f < n]


def lineage(film):
    """take -> the take its blocks were first put up in"""
    out = {}
    for t in tc.order(film):
        f = film.spec["takes"][t].get("from")
        out[t] = out[f] if f else t
    return out


def cast(film):
    """every block that exists once, with its colour and marks -> {(root, id): block}"""
    P, roots, B = film.paint_spec, lineage(film), {}
    names = P.get("colours") or tb.PALETTE[P["style"]]
    same = film.spec.get("paint_as", {})                      # {"one": "fall"}: the blocks of take one look like those of take fall
    for t, root in sorted(roots.items(), key=lambda x: x[0] in same):
        used = {r["take"] for r in film.runs}
        if t not in used and not any(film.spec["takes"][x].get("from") == t for x in used):
            continue
        k = film.take(t)
        for i, b in enumerate(k.blocks):
            if (root, b["id"]) in B:
                continue
            style = b.get("style") or P["style"]
            solid = b.get("colour") is not None
            if solid and style == "natural":
                style = "painted"
            c = b.get("colour")
            if c is None:                                      # neighbours differ
                near = [o["colour"] for (r, _), o in B.items() if r == root and np.linalg.norm(np.array(o["pos"]) - b["pos"]) < 1.7]
                order = sorted(names, key=lambda n: (near.count(n), tc.h01(film.id, root, b["id"], n)))
                c = order[0]
            twin = B.get((same.get(t), b["id"]))
            if twin is not None:
                c = twin["colour"]
            B[root, b["id"]] = {**b, "key": twin["key"] if twin is not None else f"{film.id}|{root}|{b['id']}", "colour": "wood" if c == "bare" else c, "style": style, "wear": b.get("wear", P["wear"]), "font": P["font"], "marks": {},
                                "ink": c if c in tb.INK else ["red", "blue", "green"][int(tc.h01(b["id"]) * 3)], "framed": P.get("frames", True)}
    for p in film.paint:
        if p["take"] not in roots:
            continue
        for a in p["letters"]:
            b = B.get((roots[p["take"]], a["block"]))
            if b is not None:
                b["marks"][a["face"]] = {"text": a["char"], "turn": a["turn"], "ink": p.get("ink") or "red"}
    for w in film.spec.get("words", []):
        if "block" not in w or w["take"] not in roots:
            continue
        b = B.get((roots[w["take"]], w["block"]))
        if b is None:
            continue
        f = w.get("face", "front")
        for k in (range(6) if f == "all" else [tc.FACES.index(f)]):
            painted = b["style"] != "natural"
            m = {"turn": w.get("quarter", 0), "ink": w.get("ink") or ("cream" if painted and b["colour"] not in ("cream", "white", "yellow", "wood") else "red"), "field": bool(w.get("field", False))}
            b["marks"][k] = {**m, **({"print": w["print"]} if "print" in w else {"text": w["text"]})}
    for w in film.spec.get("words", []):
        if "share" not in w:
            continue
        quiet = set()                                          # nothing competes with a word: faces the camera sees while it reads stay plain
        for p in film.paint:
            k = film.take(p["take"])
            pos, q = k.pose(p["when"])
            cam = tc.word_view(film, p, pos, p["az"], p.get("el"))
            R = tc.rotm(q)
            quiet |= {(roots[p["take"]], k.names[i], f) for i in range(len(pos)) for f in range(6) if (R[i] @ tc.NORMAL[f]) @ -cam.fwd > 0.25}
        for (root, id_), b in B.items():
            if b["shape"] != "cube" or w.get("take") and roots.get(w["take"]) != root:
                continue
            for f in range(6):
                if f not in b["marks"] and (same.get(root, root), id_, f) not in quiet and tc.h01("print", w["print"], b["key"], f) < w["share"]:
                    b["marks"][f] = {"print": w["print"], "turn": int(4 * tc.h01(b["key"], f)) if f > 3 else 0, "ink": w.get("ink") or b["ink"]}
    return B, roots


def sharpness(film, B, roots, scale):
    """pixels per u each block is ever seen with"""
    best = {}
    for f in range(0, film.frames, 6):
        k, s, _ = film.at(f / tc.FPS)
        cam = film.camera(f / tc.FPS)
        q = cam.project(k.pose(s)[0])
        px = cam.lens / tc.SENSOR * tc.W / np.maximum(q[:, 2], 1.0)
        near = (np.abs(q[:, 0] - 540) < 540 + px * 1.5) & (np.abs(q[:, 1] - 960) < 960 + px * 1.5) & (q[:, 2] > 0.5)
        for i in np.nonzero(near)[0]:
            key = (roots[k.name], k.names[i])
            best[key] = max(best.get(key, 0), px[i])
    return {key: int(np.clip(np.ceil(best.get(key, 0) * 1.15 / 64) * 64, 128, 960 / max(1, max(b["size"]) / 1.6))) for key, b in B.items()}


def _make(a):
    return str(tb.make(*a))


def place_of(film):
    import tower_places as tp
    f = film.home / "place.py"
    if f.exists():
        spec = importlib.util.spec_from_file_location("place", f)
        m = importlib.util.module_from_spec(spec)
        sys.path.insert(0, str(film.home))
        spec.loader.exec_module(m)
        P = m.build(film.place)
        P.update_hook = getattr(m, "update", None)
    else:
        P = tp.base(film.place["base"], film.place)
    P.finish()
    import json
    import tower_grade
    (film.out / "look.json").write_text(json.dumps({k: v for k, v in P.look.items() if k in tower_grade.LOOK and v is not None}))
    return P


def note_place(film):
    import json

    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    P = place_of(film)
    S = [{"at": [x / tc.U for x in c], "half": [x / tc.U for x in h]} for c, h in P.solids]
    (film.out / "solids.json").write_text(json.dumps(S))
    print(f"  place {film.place['base']}: {len(S)} things that blocks can hit")


def own_material(film, b):
    """shapes.py may bring its own: def material(name, block): return a bpy material"""
    m = tc._shapes(film.home / "shapes.py")
    return (m.material(b["mesh"], b) if hasattr(m, "material") else None) or tb.own_material(b)


def updater(film, P, roots):
    """place.py may have  def update(P, frame, seconds, pose): ...  called before every frame; pose(block) = its 4x4 matrix in metres, or None"""
    f = getattr(P, "update_hook", None)
    if f is None:
        return lambda fr: None
    from mathutils import Matrix, Quaternion, Vector

    def go(fr):
        k, s, _ = film.at(fr / tc.FPS)
        p, q = k.pose(s)

        def pose(name):
            if name not in k.names or not k.seen(k.names.index(name), s):
                return None
            i = k.names.index(name)
            return Matrix.Translation(Vector(p[i] * tc.U)) @ Quaternion(q[i]).to_matrix().to_4x4()
        f(P, fr, fr / tc.FPS, pose)
    return go


def curves(ob, path, size, x, V):
    import bpy
    ob.animation_data_create()
    act = ob.animation_data.action
    if act is None:
        act = ob.animation_data.action = bpy.data.actions.new(ob.name)
    V = np.asarray(V, np.float32).reshape(len(x), size)
    for i in range(size):
        fc = act.fcurve_ensure_for_datablock(ob, path, index=i)
        y = V[:, i]
        keep = np.ones(len(x), bool)                           # what does not change needs no keys
        keep[1:-1] = (np.abs(y[1:-1] - y[:-2]) > 1e-9) | (np.abs(y[1:-1] - y[2:]) > 1e-9)
        n = int(keep.sum())
        fc.keyframe_points.add(n)
        fc.keyframe_points.foreach_set("co", np.stack([x[keep], y[keep]], 1).astype(np.float32).ravel())
        fc.keyframe_points.foreach_set("interpolation", np.ones(n, np.int32))
        fc.update()


def light_state(film, P, t):
    """the light at a film second: numbers and small lists are mixed from one entry to the next"""
    def mix(a, b, u):
        if isinstance(a, dict) or isinstance(b, dict):
            a, b = (x if isinstance(x, dict) else {"power": x} for x in (a, b))
            return {k: mix(a.get(k, b.get(k)), b.get(k, a.get(k)), u) for k in {*a, *b}}
        if isinstance(a, (list, tuple)):
            return [mix(p, q, u) for p, q in zip(a, b)]
        return a + (b - a) * u
    state = {k: (dict(v) if isinstance(v, dict) else v) for k, v in P.state0.items()}
    for e in film.spec.get("light", []):
        t0, secs = film.when(e["at"]), e.get("secs", 0)
        if t < t0 - 1e-6:
            break
        u = 1.0 if secs <= 0 else tc.smooth((t - t0) / secs, e.get("ease", "inout"))
        for k, v in e["set"].items():
            old = state.get(k, 0)
            if isinstance(old, dict) and not isinstance(v, dict):
                v = {**old, "power": v}
            elif isinstance(old, dict):
                v = {**old, **v}
            state[k] = mix(old, v, u)
    return state


def build(film, frames, size, samples, threads):
    B, roots = cast(film)
    n = sharpness(film, B, roots, size / tc.W)
    folder = film.out / "wood"
    jobs = [(b, film.paint_spec, film.home, folder, n[key]) for key, b in B.items() if b["shape"] != "mesh"]
    t0 = time.time()
    with ProcessPoolExecutor(min(os.cpu_count(), 4)) as ex:       # before Blender is loaded: a fork of it would hang
        stems = dict(zip([k for k, b in B.items() if b["shape"] != "mesh"], ex.map(_make, jobs)))
    print(f"{len(B)} blocks painted in {time.time() - t0:.0f} s", flush=True)
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    P = place_of(film)
    sc = bpy.context.scene
    ob = {}
    for key, b in B.items():
        o = bpy.data.objects.new("/".join(key), tb.mesh(b, n[key]))
        o.data.materials.append(tb.material(b, stems[key]) if key in stems else own_material(film, b))
        sc.collection.objects.link(o)
        o.rotation_mode = "QUATERNION"
        ob[key] = o
    # ---- everything that moves, three moments a frame
    subs = np.array([-SHUTTER / 2, 0, SHUTTER / 2])
    X = (np.array(frames)[:, None] + subs).ravel()
    keys = list(B)
    where = {k: i for i, k in enumerate(keys)}
    pos, rot = np.zeros((len(X), len(keys), 3)), np.zeros((len(X), len(keys), 4))
    pos[:, :, 2], rot[:, :, 0] = -50, 1
    cams = []
    for j, x in enumerate(X):
        f = frames[j // 3]
        run = film.run_at(f / tc.FPS)
        k, s, _ = film.at(x / tc.FPS, run)
        p, q = k.pose(s)
        idx = [where[roots[k.name], m] for m in k.names]
        seen = np.array([k.seen(i, s) for i in range(len(k.names))])
        p = np.where(seen[:, None], p, [0, 0, -50])
        pos[j, idx], rot[j, idx] = p, q
        cams.append(film.camera(x / tc.FPS))
    # a block that is away in one of the three moments stays where it is in the others, or it would smear
    gone = pos[:, :, 2] < -20
    for j in range(0, len(X), 3):
        g = gone[j:j + 3]
        for i in np.nonzero(g.any(0) & ~g.all(0))[0]:
            good = int(np.nonzero(~g[:, i])[0][0])
            pos[j:j + 3, i], rot[j:j + 3, i] = pos[j + good, i], rot[j + good, i]
    for j in range(1, len(X)):
        flip = (rot[j] * rot[j - 1]).sum(1) < 0
        rot[j, flip] *= -1
    for i, key in enumerate(keys):
        curves(ob[key], "location", 3, X, pos[:, i] * tc.U)
        curves(ob[key], "rotation_quaternion", 4, X, rot[:, i])
    # ---- the camera
    from mathutils import Matrix
    cd = bpy.data.cameras.new("camera")
    co = bpy.data.objects.new("camera", cd)
    sc.collection.objects.link(co)
    sc.camera = co
    co.rotation_mode = "QUATERNION"
    cd.sensor_fit, cd.sensor_width, cd.clip_start, cd.clip_end = "HORIZONTAL", tc.SENSOR, 0.004, 100
    cd.dof.use_dof, cd.dof.aperture_blades = True, 0
    qs = [Matrix([[c.right[i], c.up[i], -c.fwd[i]] for i in range(3)]).to_quaternion() for c in cams]
    for a, b in zip(qs, qs[1:]):
        if a.dot(b) < 0:
            b.negate()
    curves(co, "location", 3, X, [c.eye * tc.U for c in cams])
    curves(co, "rotation_quaternion", 4, X, [list(q) for q in qs])
    curves(cd, "lens", 1, X, [c.lens for c in cams])
    curves(cd, "shift_x", 1, X, [c.shift[0] for c in cams])
    curves(cd, "shift_y", 1, X, [c.shift[1] for c in cams])
    curves(cd, "dof.focus_distance", 1, X, [c.focus_dist * tc.U for c in cams])
    curves(cd, "dof.aperture_fstop", 1, X, [c.f for c in cams])
    # ---- the light
    if film.spec.get("light"):
        last = None
        for f in frames:
            st = light_state(film, P, f / tc.FPS)
            if st != last:
                P.apply(st)
            P.key(f)
            last = st
    else:
        P.apply(P.state0)
    # ---- the renderer
    r = sc.render
    r.engine = "CYCLES"
    r.resolution_x, r.resolution_y, r.resolution_percentage = size, round(size * 16 / 9 / 2) * 2, 100
    r.fps = tc.FPS
    r.use_motion_blur, r.motion_blur_shutter, r.motion_blur_position = True, SHUTTER, "CENTER"
    r.use_persistent_data = False                       # with motion blur it lets single blocks flash black now and then
    r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.color_depth, r.image_settings.exr_codec = "OPEN_EXR", "RGB", "16", "DWAA"
    r.use_compositing = r.use_sequencer = False
    if threads:
        r.threads_mode, r.threads = "FIXED", threads
    c = sc.cycles
    c.device, c.samples = "CPU", samples
    c.use_adaptive_sampling, c.adaptive_threshold, c.adaptive_min_samples = True, 0.03, min(6, samples)
    c.use_denoising, c.denoiser, c.denoising_input_passes, c.denoising_prefilter = True, "OPENIMAGEDENOISE", "RGB_ALBEDO_NORMAL", "ACCURATE"
    c.denoising_quality = "BALANCED"
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces, c.volume_bounces = 3, 2, 2, 2, 4, 0
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect, c.sample_clamp_direct, c.blur_glossy = 4, 0, 1.0
    c.use_light_tree = True
    c.seed = 7
    sc.cycles.use_animated_seed = True
    P.before = updater(film, P, roots)
    return sc, P


def main():
    a = argparse.ArgumentParser()
    a.add_argument("id")
    a.add_argument("--frames")
    a.add_argument("--size", type=int, default=1080)
    a.add_argument("--samples", type=int, default=0)
    a.add_argument("--threads", type=int, default=0)
    a.add_argument("--step", type=int, default=1)
    a.add_argument("--out")
    a.add_argument("--again", action="store_true")
    a.add_argument("--place", action="store_true", help="only build the place and note what blocks can hit there, and its look")
    a.add_argument("--save", help="also write the scene as a .blend")
    a = a.parse_args()
    film = tc.Film(a.id)
    if a.place:
        return note_place(film)
    out = pathlib.Path(a.out) if a.out else film.out / ("frames" if a.size == tc.W else f"frames{a.size}")
    out.mkdir(parents=True, exist_ok=True)
    want = frames_of(a.frames, film.frames) if a.frames else list(range(0, film.frames, a.step))
    todo = [f for f in want if a.again or not (out / f"{f:05}.exr").exists()]
    if not todo:
        return print("nothing to do")
    samples = a.samples or film.spec.get("samples", 6)
    sc, P = build(film, todo, a.size, samples, a.threads)
    import bpy
    if a.save:
        bpy.ops.wm.save_as_mainfile(filepath=str(pathlib.Path(a.save).resolve()))
    import tower_grade
    t0 = time.time()
    for i, f in enumerate(todo):
        sc.frame_set(f)
        P.before(f)
        tmp = out / f"tmp{f:05}.exr"
        sc.render.filepath = str(tmp)
        t, c0 = time.time(), sum(os.times()[:2])
        bpy.ops.render.render(write_still=True)
        dead = int((tower_grade.read(tmp).max(-1) < 1e-5).sum())
        if dead > 0.0002 * a.size * a.size:
            print(f"! frame {f}: {dead} pixels are perfectly black; look at it", flush=True)
        tmp.rename(out / f"{f:05}.exr")
        print(f"@ frame {f}  {time.time() - t:.1f} s ({sum(os.times()[:2]) - c0:.0f} of one core)   {i + 1}/{len(todo)}, {(time.time() - t0) / (i + 1) * (len(todo) - i - 1) / 60:.0f} min to go", flush=True)


if __name__ == "__main__":
    main()
