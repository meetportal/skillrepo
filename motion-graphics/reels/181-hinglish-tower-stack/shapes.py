"""The heavy weight: a turned wooden toy kettlebell. Units are u (one cube = 1). Origin = centre of its box."""
import math
RB, HB, HT = 2.35, 4.1, 6.3            # body radius, body height, total height

def _body(n=96):
    prof = [(0, 0), (1.35, 0), (1.5, .05), (1.56, .16)]
    for i in range(1, 27):
        a = -math.pi*.40 + i/26*(math.pi*.40+math.pi*.415)
        prof.append((RB*math.cos(a)**.92, 2.12+2.1*math.sin(a)))
    top = prof[-1]; prof += [(top[0]*.6, HB+.02), (0, HB+.03)]
    v, f = [], []
    for r, z in prof:
        for k in range(n):
            t = 2*math.pi*k/n; v.append((r*math.cos(t), r*math.sin(t), z-HT/2))
    for i in range(len(prof)-1):
        for k in range(n):
            a, b = i*n+k, i*n+(k+1) % n
            f.append((a, b, b+n, a+n))
    return v, f, prof

def _path(m=60):
    """The handle: out of the shoulders, up, and over with a flat grip."""
    p = []
    for i in range(m+1):
        a = math.pi*(1-i/m); c, s = math.cos(a), max(0, math.sin(a))
        x = 1.62*(abs(c)**.62)*(1 if c > 0 else -1); z = 3.35+(HT-.36-3.35)*(s**.55)
        p.append((x, z))
    return p

def _handle(n=28):
    p = _path(); v, f = [], []
    for i, (x, z) in enumerate(p):
        x0, z0 = p[max(0, i-1)]; x1, z1 = p[min(len(p)-1, i+1)]
        dx, dz = x1-x0, z1-z0; L = math.hypot(dx, dz) or 1; nx, nz = -dz/L, dx/L
        for k in range(n):
            t = 2*math.pi*k/n; a, b = .36*math.cos(t), .42*math.sin(t)
            v.append((x+nx*a, b, z+nz*a-HT/2))
    for i in range(len(p)-1):
        for k in range(n):
            a, b = i*n+k, i*n+(k+1) % n
            f.append((a, a+n, b+n, b))
    return v, f

def kettlebell():
    """verts, faces, parts (point clouds of convex pieces for the simulation), face groups"""
    v, f, _ = _body(); hv, hf = _handle(); o = len(v)
    parts = [[tuple(p) for p in v[::3]]]
    path = _path(); step = 10
    for i in range(0, len(path)-1, step):
        seg = hv[i*28:(min(i+step, len(path)-1)+1)*28:4]; parts.append([tuple(p) for p in seg])
    groups = {"body": range(0, len(f)), "handle": range(len(f), len(f)+len(hf))}
    return v+hv, f+[tuple(a+o for a in q) for q in hf], parts, groups
