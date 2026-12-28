"""The two vehicles of film B, modelled in Blender and written as plain meshes by material. usage: python make_vans.py out.npz
Metres, faces +y, wheels touch z=0. Groups: body, trim, glass, tyre, rim, head, tail, blinkL, blinkR, mail"""
import sys, bpy, bmesh, math, numpy as np
from mathutils import Vector
OUT = {}

def grab(name, group, bevel=0, seg=2, smooth=35, xf=None):
    o = bpy.data.objects[name]
    if bevel:
        m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(30)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(o.matrix_world)
    me.calc_loop_triangles(); co = np.array([v.co[:] for v in me.vertices]); t = np.array([x.vertices[:] for x in me.loop_triangles]); fn = np.array([x.normal[:] for x in me.loop_triangles])
    # smooth normals inside a crease angle, one vertex per corner
    near = [[] for _ in co]
    ar = np.linalg.norm(np.cross(co[t[:, 1]] - co[t[:, 0]], co[t[:, 2]] - co[t[:, 0]]), axis=1)
    for i, f in enumerate(t):
        for a in f: near[a].append(i)
    c = math.cos(math.radians(smooth)); nn = np.zeros((len(t), 3, 3))
    for i, f in enumerate(t):
        for k, a in enumerate(f):
            j = [q for q in near[a] if fn[q] @ fn[i] > c]; v = (fn[j] * ar[j, None]).sum(0); nn[i, k] = v / (np.linalg.norm(v) + 1e-9)
    OUT.setdefault(CUR + '_' + group, []).append(np.concatenate([co[t].reshape(-1, 3), nn.reshape(-1, 3)], 1)); bpy.data.objects.remove(o)

def solid(pts, w, name='s', x=0):
    """side profile (y, z) pushed out to width w"""
    b = bmesh.new(); a = [b.verts.new((x - w / 2, p[0], p[1])) for p in pts]; c = [b.verts.new((x + w / 2, p[0], p[1])) for p in pts]; n = len(pts)
    b.faces.new(a); b.faces.new(c[::-1])
    for i in range(n): b.faces.new((a[i], c[i], c[(i + 1) % n], a[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(b, faces=b.faces); me = bpy.data.meshes.new(name); b.to_mesh(me); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o

def box(c, s, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=rot, scale=s); o = bpy.context.object; o.name = 's'; bpy.ops.object.transform_apply(location=False, rotation=False); return o

def cyl(c, r, d, n=40):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=c, rotation=(0, math.pi / 2, 0), vertices=n); o = bpy.context.object; o.name = 's'; return o

def van(tag, L, W, H, wheel, rack):
    global CUR; CUR = tag; r = wheel; b, f = -L / 2, L / 2; hood = 1.05 * L / 5.8; ax = (b + L * .2, f - L * .17); top = H; wz = .62 * H
    prof = [(b, .42), (b + .02, top - .12), (b + .22, top), (f - hood - .95, top + .02), (f - hood - .62, top - .1), (f - hood + .08, wz), (f - .22, wz - .2), (f, wz - .42), (f + .02, .42)]
    o = solid(prof, W)
    for y in ax:
        k = cyl((0, y, r), r * 1.24, W + 1); m = o.modifiers.new('c', 'BOOLEAN'); m.object = k; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; k.name = f'k{y}'
    grab(o.name, 'body', .07, 3)
    for y in ax: bpy.data.objects.remove(bpy.data.objects[f'k{y}'])
    box((0, 0, .62), (W - .25, L - .3, .5)); grab('s', 'trim')
    # windscreen and side glass follow the slope of the profile
    p0, p1 = Vector((0, prof[5][0], prof[5][1])), Vector((0, prof[4][0], prof[4][1])); mid = (p0 + p1) / 2; ang = math.atan2(p1.z - p0.z, p1.y - p0.y)
    box(mid + Vector((0, .012, .012)), (W - .26, (p1 - p0).length - .14, .03), (ang, 0, 0)); grab('s', 'glass', .02)
    for sx in (-1, 1):
        x = sx * (W / 2 + .002); y0 = prof[4][0] - .02; g = solid([(y0 - .62, wz + .02), (y0 - .62, top - .3), (y0 - .08, top - .3), (prof[5][0] - .16, wz + .02)], .02, 's', x); grab('s', 'glass', .008)
        box((x, y0 - .74, (top + .55) / 2), (.012, .018, top - .75)); grab('s', 'trim'); box((x, y0 - .74 - .95, (top + .55) / 2), (.012, .018, top - .75)); grab('s', 'trim')
        box((x, y0 - .62, wz - .16), (.04, .17, .035)); grab('s', 'trim', .01)
        box((x, 0, .58), (.05, ax[1] - ax[0] - 2.5 * r - .1, .13)); grab('s', 'trim', .02)
        box((sx * (W / 2 + .17), prof[5][0] - .02, wz + .22), (.2, .09, .32)); grab('s', 'trim', .035); box((sx * (W / 2 + .05), prof[5][0] - .02, wz + .1), (.16, .04, .04)); grab('s', 'trim')
        box((sx * (W / 2 - .27), f + .0, wz - .56), (.32, .1, .25)); grab('s', 'trim', .03); box((sx * (W / 2 - .27), f + .03, wz - .56), (.25, .08, .18)); grab('s', 'head', .03)
        box((sx * (W / 2 - .07), f - .02, wz - .56), (.1, .12, .18)); grab('s', 'blinkR' if sx > 0 else 'blinkL', .02)
        box((sx * (W / 2 - .13), b - .01, 1.12), (.13, .05, .34)); grab('s', 'tail', .02); box((sx * (W / 2 - .13), b - .01, .86), (.13, .05, .13)); grab('s', 'blinkR' if sx > 0 else 'blinkL', .02)
        rack and (box((sx * .06, b - .03, 1.2), (.035, .05, .5)), grab('s', 'trim', .01))
        box((sx * W * .245, b - .004, top - .62), (W * .36, .02, .46)); grab('s', 'glass', .008)
        for y in ax:
            cyl((sx * (W / 2 - .14), y, r), r, .25, 48); grab('s', 'tyre', .05, 3); cyl((sx * (W / 2 - .03), y, r), r * .6, .06, 32); grab('s', 'rim', .02)
            for q in range(5):
                a = q * 2 * math.pi / 5; box((sx * (W / 2 + .005), y + math.cos(a) * r * .34, r + math.sin(a) * r * .34), (.02, r * .13, r * .13), (a, 0, 0)); grab('s', 'tyre')
            cyl((sx * (W / 2 + .01), y, r), r * .16, .05, 20); grab('s', 'trim', .01)
    box((0, b - .003, (top + .5) / 2), (.02, .015, top - .7)); grab('s', 'trim')
    box((0, f + .02, wz - .56), (W - .95, .06, .26)); grab('s', 'trim', .03)
    for i in range(4): box((0, f + .055, wz - .65 + i * .06), (W - 1.0, .02, .018)); grab('s', 'rim')
    box((0, f + .06, .5), (W + .04, .2, .2)); grab('s', 'trim', .06, 3); box((0, b - .06, .5), (W + .02, .18, .18)); grab('s', 'trim', .05, 3)
    if rack:
        rng = np.random.default_rng(3); z = top + .22; y0, y1 = b + .3, f - hood - 1.05
        for sx in (-1, 1): box((sx * (W / 2 - .1), (y0 + y1) / 2, z), (.05, y1 - y0, .05)); grab('s', 'trim', .01)
        for y in np.linspace(y0, y1, 6): box((0, y, z - .02), (W - .2, .045, .045)); grab('s', 'trim'); [(box((sx * (W / 2 - .1), y, z - .12), (.04, .04, .22)), grab('s', 'trim')) for sx in (-1, 1)]
        # bundles of letters, stacked too high
        lay = 0; zz = z + .03
        for n in (5, 5, 4, 3):
            for i in range(n):
                for sx in (-1, 0, 1):
                    y = (y0 + y1) / 2 + (i - (n - 1) / 2) * .78 + rng.uniform(-.06, .06); h = .36 + rng.uniform(-.03, .05)
                    for s in range(6): box((sx * .6 + rng.uniform(-.03, .03), y + rng.uniform(-.02, .02), zz + h * (s + .5) / 6), (.54, .72, h / 6 - .012), (rng.uniform(-.02, .02), rng.uniform(-.02, .02), rng.uniform(-.09, .09))); grab('s', 'mail')
                    box((sx * .6, y, zz + h / 2), (.57, .05, h + .02)); grab('s', 'strap')
            zz += .4

bpy.ops.wm.read_factory_settings(use_empty=True)
van('big', 6.2, 2.15, 2.75, .43, True); van('small', 4.0, 1.72, 1.95, .34, False)
np.savez_compressed(sys.argv[1], **{k: np.concatenate(v).astype('f4') for k, v in OUT.items()}); print({k: sum(len(a) for a in v) // 3 for k, v in OUT.items()})
