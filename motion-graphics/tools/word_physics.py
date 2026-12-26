"""Tumbling things, solved once with Blender's rigid bodies and kept in out/word/<id>. All times are film seconds."""
import hashlib
import json

import numpy as np

import word_core as wc

HZ = 120


def tumble(film_id, name, bodies, walls, until, seed=1, bounce=0.25, friction=0.45):
    """bodies: [{"size": (x, y, z), "pose": 4x4, "at": seconds of release, "push": (vx, vy, vz), "spin": (ax, ay, az) degrees per second}]
    walls: [{"at": centre, "size": full size, "rot": degrees about x}]. Gives an array [body, step, 4, 4] at HZ steps a second."""
    key = hashlib.sha1(json.dumps([[b["size"], np.round(b["pose"], 5).tolist(), round(b["at"], 4), b.get("push"), b.get("spin")] for b in bodies] + [walls, until, seed, bounce, friction, 5], default=list).encode()).hexdigest()[:12]
    p = wc.OUT / film_id / f"{name}-{key}.npy"
    if p.exists():
        return np.load(p)
    import bpy
    from mathutils import Matrix
    old = bpy.context.window.scene if bpy.context.window else bpy.context.scene
    sc = bpy.data.scenes.new("sim"); sc.render.fps = HZ; n = int(until * HZ) + 2; sc.frame_start, sc.frame_end = 0, n
    with bpy.context.temp_override(scene=sc, view_layer=sc.view_layers[0]):
        bpy.ops.rigidbody.world_add(); w = sc.rigidbody_world; w.collection = bpy.data.collections.new("sim"); w.substeps_per_frame = 6; w.solver_iterations = 24; w.point_cache.frame_start, w.point_cache.frame_end = 0, n

        def cube(size, pose, kind):
            x, y, z = np.asarray(size, float) / 2; me = bpy.data.meshes.new("b")
            me.from_pydata([(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); o = bpy.data.objects.new("b", me)
            sc.collection.objects.link(o); w.collection.objects.link(o); o.rotation_mode = "QUATERNION"; o.matrix_world = Matrix(np.asarray(pose).tolist()); r = o.rigid_body; r.type = kind; r.collision_shape = "BOX"; r.restitution = bounce; r.friction = friction; r.use_margin = True; r.collision_margin = 0.0008; return o
        for q in walls:
            cube(q["size"], wc.T(*q["at"]) @ wc.R("x", q.get("rot", 0)), "PASSIVE")
        obs = []
        for b in bodies:
            o = cube(b["size"], b["pose"], "ACTIVE"); r = o.rigid_body; r.mass = 0.8; r.linear_damping = 0.02; r.angular_damping = 0.08; f = max(2, int(round(b["at"] * HZ))); obs.append(o)
            if b["at"] > 0:
                P = np.asarray(b["pose"], float); v, a = np.array(b.get("push", (0, 0, 0)), float), b.get("spin", (0, 0, 0))
                Q = P.copy(); Q[:3, 3] = 0; M = wc.T(*(P[:3, 3] + v / HZ)) @ wc.R("x", a[0] / HZ) @ wc.R("y", a[1] / HZ) @ wc.R("z", a[2] / HZ) @ Q
                r.kinematic = True
                far = wc.T(30 + 3 * len(obs), 0, 0) @ P       # waits far away: two tiles must never share a slot
                for fr, m in ((0, far), (max(1, f - 13), far), (max(2, f - 12), P), (f - 1, P), (f, M)):
                    o.matrix_world = Matrix(m.tolist()); o.keyframe_insert("location", frame=fr); o.keyframe_insert("rotation_quaternion", frame=fr)
                r.kinematic = True; r.keyframe_insert("kinematic", frame=f); r.kinematic = False; r.keyframe_insert("kinematic", frame=f + 1)
        R = np.empty((len(obs), n + 1, 4, 4))
        for f in range(n + 1):
            sc.frame_set(f); dg = sc.view_layers[0].depsgraph; dg.update()
            for i, o in enumerate(obs):
                R[i, f] = np.array(o.evaluated_get(dg).matrix_world)
    for o in list(sc.objects):
        bpy.data.objects.remove(o)
    bpy.data.scenes.remove(sc)
    p.parent.mkdir(parents=True, exist_ok=True); np.save(p, R.astype(np.float32)); return R.astype(np.float32)


def at(R, t):
    """pose between two steps"""
    x = np.clip(t * HZ, 0, len(R) - 1.001); i = int(x); k = x - i; return R[i] * (1 - k) + R[i + 1] * k


def hits(R, least=0.8):
    """moments of contact: [(seconds, strength in m/s, x)], from jumps in the speed of each body"""
    out = []
    for b in R:
        v = np.diff(b[:, :3, 3], axis=0) * HZ; a = np.linalg.norm(np.diff(v, axis=0) + np.array([0, 0, 9.81 / HZ]), axis=1); last = -99
        for i in np.where(a > least)[0]:
            if i - last > 8:
                out.append((float((i + 1) / HZ), float(a[i:i + 4].max()), float(b[i, 0, 3])))
            last = i
    return sorted(out)
