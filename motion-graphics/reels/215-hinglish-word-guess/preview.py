"""python preview.py OUTDIR WxH SPP frames...   (a-b/step allowed)"""
import sys, os, world as W, film as F, cyc as C
out, size, spp = sys.argv[1], tuple(map(int, sys.argv[2].split('x'))), int(sys.argv[3]); os.makedirs(out, exist_ok=True)
fr = []
for a in sys.argv[4:]:
    if '-' in a: r, *st = a.split('/'); x, y = map(int, r.split('-')); fr += range(x, y+1, int(st[0]) if st else 1)
    else: fr.append(int(a))
C.scene(W.build(), W.MATS); c = C.bpy.context.scene.cycles; c.max_bounces, c.diffuse_bounces, c.glossy_bounces = 3, 1, 1; movers = [n for n in C.OB if n[0] != '#' and n in W.build() and W.build()[n].get('mover')] if False else [n for n, o in C.OB.items() if o.matrix_world.translation.z < -400]
for f in fr:
    p = f'{out}/{f:04d}.jpg'
    if os.path.exists(p): continue
    t = f/F.FPS; po = F.pose(t); eye, to, fov, roll, ap, fo = F.cam(t); sun, sky, L, ex = F.light(t); m = {n: po.get(n, C.HID) for n in movers}
    L = [(l[0], tuple(map(float, l[1])), float(l[2]), tuple(map(float, l[3])), float(l[4]), *l[5:]) for l in L]
    C.shot(p, eye, to, fov, m, sun, sky, L, roll, ap, fo, size, spp, ex)
