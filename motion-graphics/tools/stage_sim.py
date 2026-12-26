"""Physics with Blender's rigid bodies, kept in out/stage/sim. Bodies are boxes; walls and pushers may move along keys."""
import hashlib
import json
import pathlib

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
FPS = 60


def run(bodies, solids, secs, seed_note=""):
    """bodies: [{size, at, rot (degrees), v, w, start (s), mass, friction}]; solids: [{size, at, rot, keys: [(t, [x,y,z])]}].
    Returns (frames, n, 4, 4) at 60 per second. A body stands still until its start."""
    key = hashlib.md5(json.dumps([bodies, solids, secs, seed_note, 4], sort_keys=True, default=lambda a: np.asarray(a).round(5).tolist()).encode()).hexdigest()[:16]
    f = ROOT / "out/stage/sim" / f"{key}.npy"
    if f.exists():
        return np.load(f)
    import bpy
    old = bpy.context.scene
    sc = bpy.data.scenes.new("sim")
    bpy.context.window.scene = sc if bpy.context.window else sc
    sc.render.fps = FPS
    n = int(secs * FPS) + 1
    sc.frame_start, sc.frame_end = 1, n
    with bpy.context.temp_override(scene=sc, view_layer=sc.view_layers[0]):
        bpy.ops.rigidbody.world_add()
        w = sc.rigidbody_world
        w.collection = bpy.data.collections.new("rb")
        sc.collection.children.link(w.collection)
        w.substeps_per_frame, w.solver_iterations = 8, 20
        w.point_cache.frame_start, w.point_cache.frame_end = 1, n

        def cube(size, at, rot):
            h = np.asarray(size) / 2
            v = [(x * h[0], y * h[1], z * h[2]) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
            me = bpy.data.meshes.new("b")
            me.from_pydata(v, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
            o = bpy.data.objects.new("b", me)
            o.location, o.rotation_euler = at, np.radians(rot)
            w.collection.objects.link(o)
            return o
        rb = []
        for s in solids:
            o = cube(s["size"], s["at"], s.get("rot", (0, 0, 0)))
            r = o.rigid_body
            if r is None:
                with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o]):
                    bpy.ops.rigidbody.object_add()
                r = o.rigid_body
            r.type, r.collision_shape, r.friction, r.restitution = "PASSIVE", "BOX", s.get("friction", 0.6), 0.05
            r.use_margin, r.collision_margin = True, 0.004
            if s.get("keys"):
                r.kinematic = True
                for t, p in s["keys"]:
                    o.location = p
                    o.keyframe_insert("location", frame=1 + t * FPS)
                for fc in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
                    for k in fc.keyframe_points:
                        k.interpolation = "LINEAR"
        for b in bodies:
            o = cube(b["size"], b["at"], b.get("rot", (0, 0, 0)))
            r = o.rigid_body
            if r is None:
                with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o]):
                    bpy.ops.rigidbody.object_add()
                r = o.rigid_body
            r.type, r.collision_shape, r.mass, r.friction, r.restitution = "ACTIVE", "BOX", b.get("mass", 0.2), b.get("friction", 0.5), b.get("bounce", 0.12)
            r.use_margin, r.collision_margin, r.linear_damping, r.angular_damping = True, 0.004, b.get("drag", 0.12), 0.25
            st = b.get("start", 0)
            a = max(int(round(1 + st * FPS)), 3)
            v, om = np.asarray(b.get("v", (0, 0, 0)), float) / FPS, np.radians(b.get("w", (0, 0, 0))) / FPS
            r.kinematic = True
            r.keyframe_insert("kinematic", frame=1)
            r.keyframe_insert("kinematic", frame=a)
            r.kinematic = False
            r.keyframe_insert("kinematic", frame=a + 1)
            p, q = np.asarray(b["at"], float), np.radians(b.get("rot", (0, 0, 0)))
            for k in (-2, 0):
                o.location, o.rotation_euler = p + v * k, q + om * k
                o.keyframe_insert("location", frame=a + k)
                o.keyframe_insert("rotation_euler", frame=a + k)
            for layer in o.animation_data.action.layers:
                for fc in layer.strips[0].channelbags[0].fcurves:
                    for k in fc.keyframe_points:
                        k.interpolation = "LINEAR"
            rb.append(o)
        out = np.zeros((n, len(rb), 4, 4), "f4")
        for i in range(n):
            sc.frame_set(i + 1)
            dg = bpy.context.evaluated_depsgraph_get()
            for j, o in enumerate(rb):
                out[i, j] = np.array(o.evaluated_get(dg).matrix_world)
    bpy.data.scenes.remove(sc)
    f.parent.mkdir(parents=True, exist_ok=True)
    np.save(f, out)
    return out


def sample(sim, t):
    """matrices at t seconds; between two steps the turn is mixed and made square again"""
    x = min(max(t * FPS, 0), len(sim) - 1.001)
    i = int(x)
    m = sim[i] * (1 - x + i) + sim[i + 1] * (x - i)
    a = m[:, :3, 0] / (np.linalg.norm(m[:, :3, 0], axis=1, keepdims=True) + 1e-9)
    b = m[:, :3, 1] - a * (a * m[:, :3, 1]).sum(1, keepdims=True)
    b /= np.linalg.norm(b, axis=1, keepdims=True) + 1e-9
    m = m.copy()
    m[:, :3, 0], m[:, :3, 1], m[:, :3, 2] = a, b, np.cross(a, b)
    return m
