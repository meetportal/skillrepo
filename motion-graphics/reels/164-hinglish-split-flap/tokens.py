"""Rigid body run of the brass tokens that pour into the tray at the jackpot. Writes tokens.npz (small, kept in git)."""
import math
import pathlib
import sys

import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parents[1] / "tools"), str(HERE)]
import bpy  # noqa: E402
import place  # noqa: E402
import plan  # noqa: E402

NT, SECS, RATE = 330, 4.2, 60
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = RATE
sc.frame_end = int(SECS * RATE)
bpy.ops.rigidbody.world_add()
rw = sc.rigidbody_world
rw.substeps_per_frame, rw.solver_iterations = 12, 25
rw.point_cache.frame_end = sc.frame_end
rw.collection = bpy.data.collections.new("rb")
K = 10.0                      # Bullet dislikes things of a few millimetres, so the run happens ten times larger
sc.gravity = (0, 0, -9.81 * K * .8)


def wall(c, s):
    bpy.ops.mesh.primitive_cube_add(size=1, location=[x * K for x in c])
    o = bpy.context.object
    o.scale = [x * K for x in s]
    bpy.ops.object.transform_apply(location=False, scale=True)
    rw.collection.objects.link(o)
    o.rigid_body.type, o.rigid_body.collision_shape = "PASSIVE", "BOX"
    o.rigid_body.friction, o.rigid_body.restitution, o.rigid_body.use_margin, o.rigid_body.collision_margin = .5, .25, True, .002


wall((0, -.13, .344), (.84, .34, .10))            # tray floor
wall((0, -.292, .42), (.84, .05, .095))           # lip
wall((0, .05, .5), (.9, .06, .6))
for s in (-1, 1):
    wall((s * .418, -.12, .47), (.05, .36, .24))
wall((0, -2, -.05), (6, 5, .1))                   # floor of the arcade
wall((0, .05, .17), (2, .15, .34))
# the envelope of the reply pushes the tokens aside on its way and then leans among them
bpy.ops.mesh.primitive_cube_add(size=1)
env = bpy.context.object
env.data.transform(__import__("mathutils").Matrix.Translation((0, 0, .5)))
env.scale = (.34 * K, .016 * K, .225 * K)
rw.collection.objects.link(env)
env.rigid_body.type, env.rigid_body.collision_shape, env.rigid_body.kinematic = "PASSIVE", "BOX", True
env.rigid_body.use_margin, env.rigid_body.collision_margin, env.rigid_body.friction = True, .002, .4
env.location = (0, 80, 0)
env.keyframe_insert("location", frame=1)
for f in range(1, sc.frame_end + 1):
    r = plan.reply(plan.JACKPOT + .02 + (f - 1) / RATE)
    if r is None:
        env.keyframe_insert("location", frame=f)
        continue
    env.location = (.02 * K, r[0] * K, r[1] * K)
    env.rotation_euler = (math.radians(r[2]), 0, math.radians(r[3]))
    env.keyframe_insert("location", frame=f)
    env.keyframe_insert("rotation_euler", frame=f)
rng = np.random.default_rng(8)
objs, born = [], []
for i in range(NT):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=.034 * K, depth=.0096 * K)
    o = bpy.context.object
    b = 2 + int((SECS - 2.4) * RATE * (i / NT) ** 1.25)
    p = np.array([rng.uniform(-.33, .33), rng.uniform(-.17, -.055), rng.uniform(.60, .64)]) * K
    o.location, o.rotation_euler = p, rng.uniform(0, 6.28, 3)
    rw.collection.objects.link(o)
    r = o.rigid_body
    r.mass, r.friction, r.restitution, r.collision_shape = .1, .45, .32, "CYLINDER"
    r.use_margin, r.collision_margin, r.linear_damping, r.angular_damping = True, .003, .02, .08
    r.kinematic = True
    r.keyframe_insert("kinematic", frame=1)
    o.location = p + np.array([0, 0, 20.0 + 1.2 * i])   # wait far above, out of the way
    o.keyframe_insert("location", frame=1); o.keyframe_insert("location", frame=max(1, b - 2))
    v = np.array([rng.normal(0, .25), rng.uniform(-.10, .03), rng.uniform(-.5, .1)]) * K / RATE
    o.location = p
    o.keyframe_insert("location", frame=b - 1)
    o.location = p + v
    o.keyframe_insert("location", frame=b)
    r.keyframe_insert("kinematic", frame=b)
    r.kinematic = False
    r.keyframe_insert("kinematic", frame=b + 1)
    objs.append(o); born.append(b)
loc, rot = [], []
for f in range(1, sc.frame_end + 1):
    sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    m = [o.evaluated_get(dg).matrix_world for o in objs]
    loc.append([[x / K for x in q.translation] for q in m])
    rot.append([list(q.to_quaternion()) for q in m])
t0 = plan.JACKPOT + .02
loc = np.array(loc, np.float32)
bad = [i for i in range(NT) if loc[born[i] + 1:, i, 2].max() > .9]
e = loc[-1]                   # nothing may rest on an edge the picture does not show
bad += [i for i in range(NT) if not (e[i, 2] < .06 or (abs(e[i, 0]) < .40 and e[i, 1] > -.285 and e[i, 2] < .50))]
loc = np.delete(loc, bad, 1)
rot = np.delete(np.array(rot, np.float32), bad, 1)
born = [b for i, b in enumerate(born) if i not in bad]
NT = len(born)
np.savez_compressed(HERE / "tokens.npz", loc=np.array(loc, np.float32), rot=np.array(rot, np.float32), born=np.array([t0 + (b - 1) / RATE for b in born]), t0=t0, rate=RATE)
L = np.array(loc)
print("wild", [i for i in range(NT) if L[born[i] + 1:, i, 2].max() > .9])
print("in the tray", int(((L[-1, :, 2] > .36) & (L[-1, :, 2] < .60)).sum()), "on the floor", int((L[-1, :, 2] < .1).sum()), "highest", L[-1, :, 2].max())
