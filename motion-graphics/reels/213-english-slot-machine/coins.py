"""Coins of this film: the token, and two physics runs (Bullet, ten times real size so small parts stay stable).
fall  : one tall tower on the pedestal topples when the machine jolts
build : a safe short stack plus five small stacks on the deck are thrown off; the film plays it backwards, so the coins fly home
    python coins.py fall|build out.npy     -> array [frame, coin, 7] position + quaternion, real metres, 120 frames per second"""
import math, sys
import numpy as np
import bpy

R, T = 0.030, 0.0052                      # token: radius, thickness
PED = (-0.60, -0.30, 0.93)                # pedestal top beside the machine
PED_R = 0.105
DECK_Z, DECK_Y = 1.072, -0.135            # five small stacks, one under each drum
DRUM_X = [-0.28, -0.14, 0.0, 0.14, 0.28]
FPS = 120


def token(name="token", seg=96):
    """reeded edge, raised rim, raised envelope; one mesh for all coins"""
    import bmesh
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    prof = [(0.0, .0021), (.0225, .0021), (.0232, .0026), (.0288, .0026), (.0297, .0022), (.0300, .0016)]
    rings = []
    for sgn in (1, -1):
        rr = []
        for r, z in prof:
            if r == 0:
                rr.append([bm.verts.new((0, 0, sgn*z))]); continue
            ring = []
            for i in range(seg*2):
                a = math.pi*i/seg; q = r - (.00055 if r > .0296 and i % 4 < 2 else 0)
                ring.append(bm.verts.new((q*math.cos(a), q*math.sin(a), sgn*z)))
            rr.append(ring)
        rings.append(rr)
    n = seg*2
    for k, rr in enumerate(rings):
        for a, b in zip(rr, rr[1:]):
            for i in range(n):
                j = (i+1) % n
                f = [a[0], b[i], b[j]] if len(a) == 1 else [a[i], b[i], b[j], a[j]]
                bm.faces.new(f if k == 0 else f[::-1])
    for i in range(n):
        j = (i+1) % n
        bm.faces.new([rings[0][-1][i], rings[1][-1][i], rings[1][-1][j], rings[0][-1][j]])

    def bar(x0, y0, x1, y1, w, sgn, h=.0009):
        d = np.array([x1-x0, y1-y0]); L = np.hypot(*d); d = d/L; p = np.array([-d[1], d[0]])*w/2; e = d*w/2
        pts = [np.array([x0, y0])-e-p, np.array([x1, y1])+e-p, np.array([x1, y1])+e+p, np.array([x0, y0])-e+p]
        z0, z1 = .0018, .0021+h
        lo = [bm.verts.new((*q, sgn*z0)) for q in pts]
        c = sum(pts)/4; hi = [bm.verts.new((*(q+(c-q)*np.minimum(.0005/np.maximum(abs(c-q), 1e-9), .3)), sgn*z1)) for q in pts]
        fs = [hi] + [[lo[i], lo[(i+1) % 4], hi[(i+1) % 4], hi[i]] for i in range(4)]
        for f in fs: bm.faces.new(f if sgn > 0 else f[::-1])
    W, H = .0135, .0092
    for s in (1, -1):
        for l in ((-W, -H, W, -H), (W, -H, W, H), (W, H, -W, H), (-W, H, -W, -H), (-W, H, 0, -.001), (0, -.001, W, H)):
            bar(*l, .0021, s)
    bm.normal_update(); bm.to_mesh(me); bm.free()
    me.shade_smooth() if hasattr(me, "shade_smooth") else None
    me.set_sharp_from_angle(angle=math.radians(28))
    return me


def tower(n, x, y, z, rng, jitter=.0011, lean=(0, 0)):
    """n coins as a hand would stack them"""
    out = []; dx = dy = 0
    for i in range(n):
        dx, dy = .75*dx+rng.normal(0, jitter), .75*dy+rng.normal(0, jitter)
        out.append((x+dx+lean[0]*i*T, y+dy+lean[1]*i*T, z+T*(i+.5), rng.uniform(0, 6.28)))
    return out


def layouts():
    rng = np.random.default_rng(5)
    fall = tower(66, *PED, rng)
    build = tower(26, *PED, rng, .0008)
    for x in DRUM_X:
        build += tower(8, x, DECK_Y, DECK_Z, rng, .0006)
    return {"fall": fall, "build": build}


def simulate(kind, secs):
    S = 10.0
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.fps = FPS; sc.gravity = (0, 0, -9.81*S)
    bpy.ops.rigidbody.world_add(); w = sc.rigidbody_world
    w.substeps_per_frame, w.solver_iterations = 12, 40
    n = int(secs*FPS); sc.frame_end = n; w.point_cache.frame_end = n

    def body(o, typ, shape, fr, re, mass=1.0, kin=False):
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.select_all(action="DESELECT"); o.select_set(True)
        bpy.ops.rigidbody.object_add(type=typ); b = o.rigid_body
        b.collision_shape, b.friction, b.restitution, b.mass, b.kinematic = shape, fr, re, mass, kin
        b.use_margin, b.collision_margin = True, .002
        return b

    def box(x0, x1, y0, y1, z0, z1, **k):
        bpy.ops.mesh.primitive_cube_add(size=1, location=[S*(a+b)/2 for a, b in ((x0, x1), (y0, y1), (z0, z1))])
        o = bpy.context.object; o.scale = [S*(b-a) for a, b in ((x0, x1), (y0, y1), (z0, z1))]
        bpy.ops.object.transform_apply(location=False); body(o, "PASSIVE", "BOX", .5, .25, **k); return o
    box(-6, 6, -6, 2, -.2, 0)                                # floor
    box(-.37, .37, 0, .55, 0, 1.75)                          # cabinet
    deck = box(-.37, .37, -.21, 0, .96, DECK_Z, kin=True)    # deck
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=PED_R*S, depth=.03*S, location=(PED[0]*S, PED[1]*S, (PED[2]-.015)*S))
    ped = bpy.context.object; body(ped, "PASSIVE", "CONVEX_HULL", .5, .2, kin=True)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.03*S, depth=.88*S, location=(PED[0]*S, PED[1]*S, .45*S))
    body(bpy.context.object, "PASSIVE", "CONVEX_HULL", .5, .2)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.17*S, depth=.03*S, location=(PED[0]*S, PED[1]*S, .015*S))
    body(bpy.context.object, "PASSIVE", "CONVEX_HULL", .5, .2)

    def jolt(o, keys):
        p = o.location.copy()
        for f, dx, dy in keys:
            o.location = (p.x+dx*S, p.y+dy*S, p.z); o.keyframe_insert("location", frame=f)
    if kind == "fall":   # the machine kicks the pedestal twice, the tower whips towards the lens
        jolt(ped, [(1, 0, 0), (10, 0, 0), (17, -.030, .035), (27, .020, -.020), (40, 0, 0)])
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=R*S, depth=T*S); proto = bpy.context.object.data
    coins = []
    for x, y, z, a in layouts()[kind]:
        o = bpy.data.objects.new("c", proto); sc.collection.objects.link(o)
        o.location = (x*S, y*S, z*S); o.rotation_euler = (0, 0, a); coins.append(o)
    bpy.data.objects.remove(bpy.data.objects[[o.name for o in bpy.data.objects if o.data == proto and o not in coins][0]])
    for o in coins:
        b = body(o, "ACTIVE", "CONVEX_HULL", .32, .28, .02); b.linear_damping, b.angular_damping = .02, .06
        b.collision_margin = .0005*S/10
    if kind == "build":  # played backwards: every coin is thrown off its stack, the top one first, and lands on the floor
        rng = np.random.default_rng(8); lay = layouts()[kind]
        for i, o in enumerate(coins):
            big = i < 26; k = i if big else (i-26) % 8; col = 0 if big else (i-26)//8
            rel = 6+int((25-k)*3.6) if big else 14+(7-k)*11+col*5          # frame of release
            v = np.array([rng.normal(-.25 if big else (col-2)*.18, .22), rng.uniform(-1.25, -.55), rng.uniform(1.2, 2.3)])/FPS*S
            tilt = rng.normal(0, .035, 2); p = np.array(o.location); r = o.rotation_euler.z
            o.rigid_body.kinematic = True
            for f, m in ((1, 0), (rel, 0), (rel+4, 4)):
                o.location = p+v*m; o.rotation_euler = (tilt[0]*m, tilt[1]*m, r); o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_euler", frame=f)
            for f, q in ((1, True), (rel+3, True), (rel+4, False)):
                o.rigid_body.kinematic = q; o.rigid_body.keyframe_insert("kinematic", frame=f)
            an = o.animation_data.action
            for fc in an.layers[0].strips[0].channelbags[0].fcurves:
                for kp in fc.keyframe_points: kp.interpolation = "CONSTANT" if "kinematic" in fc.data_path else "LINEAR"
    dg = bpy.context.evaluated_depsgraph_get(); A = np.zeros((n, len(coins), 7))
    for f in range(1, n+1):
        sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
        for i, o in enumerate(coins):
            m = o.evaluated_get(dg).matrix_world; A[f-1, i, :3] = np.array(m.translation)/S; A[f-1, i, 3:] = m.to_quaternion()
    return A


if __name__ == "__main__":
    A = simulate(sys.argv[1], {"fall": 2.2, "build": 2.6}[sys.argv[1]]); np.save(sys.argv[2], A.astype(np.float32))
    for f in range(0, len(A), 24):
        z = A[f, :, 2]; print(f, "floor", int((z < .08).sum()), "top", round(float(z.max()), 3), "spread x", A[f, :, 0].min().round(2), A[f, :, 0].max().round(2), "y", A[f, :, 1].min().round(2))
