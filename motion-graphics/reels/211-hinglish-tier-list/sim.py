"""Rigid envelopes: the tied list hits the cellar floor and bursts. Kept as poses per 1/60 s."""
import bpy, math, sys, random, numpy as np
from mathutils import Euler, Matrix, Vector
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent)); import godown as g
def stack():
    R = random.Random(5); P = []
    for k in range(270):
        lay, q = divmod(k, 6); x = (q % 3 - 1) * .885 + R.uniform(-.015, .015); y = .72 + (q // 3) * .66 + R.uniform(-.02, .02); P.append((x, y, .024 + lay * .0445, R.gauss(0, .02) + (math.pi if R.random() < .3 else 0), 0 if R.random() < .5 else math.pi))
    return P
def run(out):
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    s = bpy.context.scene; s.render.fps = 60; bpy.ops.rigidbody.world_add(); w = s.rigidbody_world; w.substeps_per_frame = 14; w.solver_iterations = 24; w.point_cache.frame_end = 170
    col = bpy.data.collections.new("rb"); s.collection.children.link(col); w.collection = col; m = bpy.data.materials.new("x")
    def add(o, kind, **k):
        s.collection.objects.unlink(o); col.objects.link(o); b = o.rigid_body; b.type = kind; b.collision_shape = "BOX"; b.use_margin = True; b.collision_margin = .001
        for a, v in k.items(): setattr(b, a, v)
    walls = [((0, 0, -.25), (30, 30, .5)), ((0, 3.62, 3), (3.6, .3, 9)), ((-1.62, 1.5, 3), (.2, 4.4, 9)), ((1.62, 1.5, 3), (.2, 4.4, 9)), ((-3.25, .55, 3), (3.0, .5, 9)), ((3.2, 1.0, .35), (2.6, 1.8, .7))]
    for c, d in walls: add(g.box(c, d, m), "PASSIVE", friction=.9, restitution=.05)
    v, f, uv = g.envelope_mesh(); me = g.mesh("e", v, f, m).data; bpy.data.objects.remove(bpy.data.objects["e"]); obs = []; R = random.Random(3)
    for k, (x, y, z, a, fl) in enumerate(stack()):
        o = bpy.data.objects.new("e", me); s.collection.objects.link(o); add(o, "ACTIVE", mass=.12, friction=.6, restitution=.08, linear_damping=.3, angular_damping=.35); obs.append(o); o.rotation_mode = "XYZ"
        # frame 1 to 3 driven: thrown down, the pile opens towards the camera
        lay = z / 2; vx, vy, vz = x * (.6 + 1.2 * lay) + R.gauss(0, .3), -(.5 + 1.2 * lay) + R.gauss(0, .3), -7.5 + 3 * lay
        rot = (fl, 0, a); b = o.rigid_body; b.kinematic = True; b.keyframe_insert("kinematic", frame=1); b.keyframe_insert("kinematic", frame=3); b.kinematic = False; b.keyframe_insert("kinematic", frame=4)
        for fr in (1, 4): t = (fr - 1) / 60; o.location = (x + vx * t, y + vy * t, z + .42 + vz * t); o.rotation_euler = (fl + R.gauss(0, .004) * (fr - 1), R.gauss(0, .004) * (fr - 1), a + R.gauss(0, .05) * (fr - 1)); o.keyframe_insert("location", frame=fr); o.keyframe_insert("rotation_euler", frame=fr)
    for x, y, f0, top in ((-.85, .9, 4, 1.1), (.15, .7, 6, .7), (.9, 1.0, 5, 1.0), (-.35, 1.35, 9, .8), (.5, 1.3, 11, 1.1)):      # the floor gives back the blow: hidden pistons under the pile
        o = g.cyl((0, 0, -.45), (0, 0, .45), .3, m, 14, r2=.12); add(o, "PASSIVE", friction=.3, restitution=.3); o.rigid_body.collision_shape = "CONVEX_HULL"; o.rigid_body.kinematic = True
        for fr, z in ((1, -.6), (f0, -.6), (f0 + 17, top * .22 - .45), (f0 + 40, -.6)): o.location = (x, y, z); o.keyframe_insert("location", frame=fr)
    A = np.zeros((165, 270, 7), "f4")
    for fr in range(1, 166):
        s.frame_set(fr); dg = bpy.context.evaluated_depsgraph_get()
        for k, o in enumerate(obs): M = o.evaluated_get(dg).matrix_world; A[fr - 1, k, :3] = M.translation; A[fr - 1, k, 3:] = M.to_quaternion()
    np.save(out, A); print("moving at end", np.abs(A[-1, :, :3] - A[-10, :, :3]).max(), "lowest", A[-1, :, 2].min(), "front", A[-1, :, 1].min(), "top", A[-1, :, 2].max())
if __name__ == "__main__": run("/opt/work/burst.npy")
