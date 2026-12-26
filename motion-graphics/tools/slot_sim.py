"""Tokens with real physics (Bullet inside Blender), baked once to out/slot/<id>/coins/<name>.npz with every contact for the sound.

film.json "coins": [{"name", "at": when it starts in the film, "kind", "n", "secs", "roll": seconds already run when it starts, "seed", ...}]
kinds: jackpot (pours out of the tray, fills the bowl, spills over), feed (a stream thrown at the coin slot; `in`: how many get in, the rest
bounces off), slots (one calm token into each of the five slots), rain (falls from above), full (the bowl is full from the first frame, `n` more drop in)."""
import argparse
import json
import math
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import slot_core as sc  # noqa: E402

K = 10.0                      # Bullet likes things that are not tiny: the scene is simulated ten times larger, gravity too
R, TH = 0.0225, 0.0040


def simulate(c, machine):
    import bpy
    from mathutils import Quaternion
    from slot_machine import M
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    n, kind = c.get("n", 120), c["kind"]
    fr = round(c["secs"] * sc.FPS) + 1
    rng = np.random.default_rng(c.get("seed", 3))
    if kind == "slots":
        return slots(c, machine, fr)
    bpy.ops.rigidbody.world_add()
    w = s.rigidbody_world
    s.gravity = (0, 0, -9.81 * K)
    w.substeps_per_frame, w.solver_iterations = 24, 24
    s.render.fps = sc.FPS
    pre = round(c.get("settle", 1.6 if kind == "full" else 0) * sc.FPS)
    w.point_cache.frame_start, w.point_cache.frame_end = 1, pre + fr + 5
    s.frame_start, s.frame_end = 1, pre + fr + 5

    def solid(name, at, size, rot=(0, 0, 0), fr_=0.45, rest=0.25):
        bpy.ops.mesh.primitive_cube_add(size=1, location=[x * K for x in at], rotation=rot)
        o = bpy.context.object
        o.name, o.scale = name, [x * K for x in size]
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        bpy.ops.rigidbody.object_add(type="PASSIVE")
        b = o.rigid_body
        b.collision_shape, b.friction, b.restitution, b.use_margin, b.collision_margin = "BOX", fr_, rest, True, 0.002
        return o
    t, p, d = M["tray"], M["panel"], M["deck"]
    zb = t["z"] - t["h"] / 2 - 0.005
    w2 = t["w"] / 2 + 0.03
    solid("floor", (0, 0, -0.05), (8, 8, 0.1), rest=0.4)
    solid("front-low", (0, 0.05, zb / 2 - 0.004), (M["W"], 0.1, zb), rest=0.3)
    solid("ramp", (0, 0.10, t["z"] - 0.066), (t["w"] + 0.06, 0.26, 0.02), (math.radians(12), 0, 0), 0.2)
    solid("bowl", (0, -0.085, zb + 0.004), (2 * w2, 0.19, 0.014))
    # the bent front sheet, as a plane just inside of it
    a = math.atan2(0.076, 0.084)
    solid("bowl-front", (0, -0.128 - 0.008 * math.cos(a), zb + 0.050 - 0.008 * math.sin(a)), (2 * w2, 0.014, 0.125), (a, 0, 0))
    for sx in (-1, 1):
        solid(f"cheek{sx}", (sx * (w2 + 0.004), -0.08, zb + 0.05), (0.012, 0.20, 0.10))
        solid(f"mouth{sx}", (sx * (t["w"] / 2 + 0.09), 0.05, t["z"]), (0.18, 0.1, 0.24))
    solid("tray-back", (0, 0.22, t["z"] + 0.05), (t["w"] + 0.1, 0.02, 0.4))
    top = p["z"] - p["h"] / 2 - 0.012
    solid("panel", (0, 0.03, p["z"]), (M["W"], 0.105, p["h"] + 0.03), rest=0.35)
    solid("over-mouth", (0, 0.03, (top + t["z"] + t["h"] / 2 + 0.015) / 2), (M["W"], 0.1, max(top - t["z"] - t["h"] / 2 - 0.015, 0.004)))
    solid("deck", (0, -d["out"] / 2 + 0.03, d["z"]), (M["W"], d["out"] + 0.06, d["h"]))
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=R * K, depth=TH * K, location=(0, 0, -300))
    proto = bpy.context.object.data
    bpy.data.objects.remove(bpy.context.object)
    span = c.get("pour", c["secs"] * 0.75)
    coins, born = [], []
    full = c.get("fill", 110) if kind == "full" else 0
    for i in range(n + full):
        o = bpy.data.objects.new("coin", proto)
        s.collection.objects.link(o)
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        v = np.zeros(3)
        if i < full:                                      # the heap that is there already
            at = [rng.uniform(-0.29, 0.29), rng.uniform(-0.15, -0.03), 0.62 + 0.0022 * i]
            f0 = 1
            at[2] = zb + 0.05 + 0.010 * (i // 5)
        else:
            k = (i - full) / max(n - 1, 1)
            f0 = 1 + pre + int(span * sc.FPS * k ** c.get("rush", 0.8))
            if kind in ("jackpot", "full"):
                at = [rng.uniform(-0.24, 0.24), rng.uniform(0.02, 0.09), t["z"] + rng.uniform(0.0, 0.05)]
                pw = c.get("power", 1.0)
                v = np.array([rng.normal(0, 0.30), -rng.uniform(0.5, 1.7), rng.uniform(0.3, 1.7)]) * pw if kind == "jackpot" else np.array([rng.normal(0, 0.1), -0.45, 0.1])
            elif kind == "feed":
                side = c.get("side", -1)
                at = [side * rng.uniform(0.30, 0.75), -rng.uniform(0.40, 0.85), p["z"] + rng.uniform(-0.05, 0.22)]
                goal = np.array([rng.normal(0, 0.05), -0.03, p["z"] + p["slot"] + rng.normal(0, 0.025)])
                T = rng.uniform(0.26, 0.36)
                v = (goal - at) / T + np.array([0, 0, 0.5 * 9.81 * T])
            else:
                at = [rng.uniform(-0.6, 0.6), rng.uniform(-0.9, -0.2), 2.3]
                v = np.array([0, 0, -1.0])
        rot = rng.uniform(-math.pi, math.pi, 3) if kind != "feed" else np.array([math.pi / 2 + rng.normal(0, 0.25), rng.normal(0, 0.3), rng.uniform(-0.6, 0.6)])
        bpy.ops.rigidbody.object_add(type="ACTIVE")
        b = o.rigid_body
        b.collision_shape, b.mass, b.friction, b.restitution = "CYLINDER", 1.0, 0.42, 0.32
        b.use_margin, b.collision_margin, b.linear_damping, b.angular_damping = True, 0.0015, 0.02, 0.08
        dt = 1 / sc.FPS
        at = np.array(at)
        w_ = rng.normal(0, 9, 3) * dt if kind != "feed" else rng.normal(0, 2, 3) * dt
        # held by the animation until its frame, then thrown with the speed of the last step
        o.location, o.rotation_euler = [0, 0, -300 - 0.5 * i], rot
        if f0 > 2:
            o.keyframe_insert("location", frame=1)
            o.location = [x * K for x in at - 2 * v * dt] if False else [0, 0, -300 - 0.5 * i]
            o.keyframe_insert("location", frame=max(f0 - 2, 1))
        for j in (-1, 0, 1):
            o.location = [x * K for x in at + v * dt * j]
            o.rotation_euler = rot + w_ * j
            if f0 + j >= 1:
                o.keyframe_insert("location", frame=f0 + j)
                o.keyframe_insert("rotation_euler", frame=f0 + j)
        b.kinematic = True
        b.keyframe_insert("kinematic", frame=1)
        b.keyframe_insert("kinematic", frame=f0)
        b.kinematic = False
        b.keyframe_insert("kinematic", frame=f0 + 1)
        o.select_set(False)
        coins.append(o)
        born.append(f0)
    for a in bpy.data.actions:
        from slot_plates import curves
        for cu in curves(a):
            for q in cu.keyframe_points:
                q.interpolation = "LINEAR"
    N = len(coins)
    loc, rot = np.zeros((pre + fr, N, 3), np.float32), np.zeros((pre + fr, N, 4), np.float32)
    for f in range(1, pre + fr + 1):
        s.frame_set(f)
        for i, o in enumerate(coins):
            mw = o.matrix_world
            loc[f - 1, i] = np.array(mw.translation) / K
            q = mw.to_quaternion()
            if f > 1 and np.dot(q, rot[f - 2, i]) < 0:
                q = Quaternion([-x for x in q])
            rot[f - 1, i] = q
        for i in range(N):
            if f < born[i] - 1:
                loc[f - 1, i] = (0, 0, -99)
    loc, rot = loc[pre:], rot[pre:]
    if full:                                               # tokens of the heap that came to rest somewhere else
        z0 = t["z"] - 0.09
        out = (loc[0, :full, 2] > t["z"] + 0.06) | (loc[0, :full, 2] < z0) | (loc[0, :full, 1] < -0.185)
        loc[:, np.nonzero(out)[0]] = (0, 0, -99)
    if kind == "feed":                                     # the first few find the slot and are gone
        gin = 0
        for i in range(N):
            f = born[i] + round(0.30 * sc.FPS)
            if gin < c.get("in", 4) and f < len(loc):
                loc[f:, i] = (0, 0, -99)
                gin += 1
    return loc, rot, contacts(loc)


def contacts(loc):
    """moments where a token changes its mind: [t, index, speed change, x, z]"""
    ev = []
    v = np.diff(loc, axis=0) * sc.FPS
    a = np.linalg.norm(np.diff(v, axis=0) + np.array([0, 0, 9.81 / sc.FPS]), axis=2)
    ok = (loc[:-2, :, 2] > -50) & (loc[2:, :, 2] > -50)
    for f, i in zip(*np.nonzero((a > 0.55) & ok)):
        if f and a[f - 1, i] > a[f, i] or f + 1 < len(a) and a[f + 1, i] > a[f, i]:
            continue
        ev.append([round((f + 1) / sc.FPS, 3), int(i), round(float(a[f, i]), 2), round(float(loc[f + 1, i, 0]), 3), round(float(loc[f + 1, i, 2]), 3)])
    return ev


def slots(c, machine, fr):
    """one token for each slot, in an arc, turned flat to the slot, slipping in on its moment"""
    from mathutils import Euler
    from slot_machine import M
    p = M["panel"]
    loc, rot = np.full((fr, 5, 3), -99.0, np.float32), np.zeros((fr, 5, 4), np.float32)
    ev = []
    step, fly = c.get("step", 0.13), c.get("fly", 0.42)
    for i in range(5):
        x = (i - 2) * 0.135
        t_in = c.get("first", 0.45) + step * i
        for f in range(fr):
            q = (f / sc.FPS - (t_in - fly)) / fly
            if not 0 <= q < 1.12:
                continue
            e = min(q, 1.0)
            y = -0.028 - 0.36 * (1 - e) ** 1.6 + (0.05 * (q - 1) / 0.12 if q > 1 else 0)
            z = p["z"] + p["slot"] + 0.30 * (1 - e) ** 1.3 * (0.6 + e)
            loc[f, i] = (x + 0.10 * (1 - e) ** 2 * (1 if i % 2 else -1), y, z)
            a = math.pi / 2 * 0 + (1 - e) ** 1.5 * 5.5
            rot[f, i] = Euler((a, 0, (1 - e) * 0.5), "XYZ").to_quaternion()
            if f and np.dot(rot[f, i], rot[f - 1, i]) < 0:
                rot[f, i] *= -1
        ev.append([round(t_in, 3), i, 1.0, x, 0.76])
    return loc, rot, ev


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--film", default="film.json")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args(sys.argv[1:])
    spec = sc.load(a.id, a.film)
    d = sc.OUT / a.id / "coins"
    d.mkdir(parents=True, exist_ok=True)
    for c in spec.get("coins", []):
        p = d / f"{c['name']}.npz"
        key = json.dumps({k: v for k, v in c.items() if k not in ("at",)}, sort_keys=True)
        if p.exists() and not a.force and str(np.load(p)["key"]) == key:
            continue
        loc, rot, ev = simulate(c, spec.get("machine", {}))
        np.savez(p, loc=loc, rot=rot, contacts=np.array(ev, dtype=np.float32).reshape(-1, 5), key=key)
        print(f"{c['name']}: {loc.shape[1]} tokens, {len(loc)} frames, {len(ev)} contacts, seen {int((loc[..., 2] > -50).any(0).sum())}")


if __name__ == "__main__":
    main()
