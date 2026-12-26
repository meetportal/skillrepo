#!/usr/bin/env python3
"""Vehicles and props for the driving film, exported as shaded triangle meshes.

    python tools/drive_models.py [name ...]           build all or some models
    python tools/drive_models.py --sheet [name ...]   only render preview sheets

Needs bpy (Blender as a module), numpy, shapely; Pillow for the sheets.
Units metres, x right, y forward, z up, origin on the ground.

How a body is made: a side profile is swept across x with rounded edges, then
bent by a smooth function (crown, tumblehome, bow of the nose). Outlines drawn
in side, rear, front or top view are cut into that skin, so panel gaps, doors,
windows and arches follow the real surface and keep its smooth normals.
"""
import math, os, sys
import numpy as np
import bpy  # noqa: brings mathutils
import shapely
from shapely.geometry import Polygon, LineString, Point, box, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import delaunay_2d_cdt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "out", "drive", "models")
A = np.array
X, Y, Z = A([1., 0, 0]), A([0, 1., 0]), A([0, 0, 1.])


def unit(v):
    v = np.asarray(v, float)
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------ geometry

class G:
    """Triangle soup with shared smooth normals. fix=True turns triangles so
    that they agree with their normals."""

    def __init__(s, V, N, T, UV=None, fix=True):
        s.V = np.asarray(V, float).reshape(-1, 3)
        s.N = unit(np.asarray(N, float).reshape(-1, 3))
        s.T = np.asarray(T, int).reshape(-1, 3)
        s.UV = np.zeros((len(s.V), 2)) if UV is None else np.asarray(UV, float)
        if fix and len(s.T):
            a, b, c = (s.V[s.T[:, i]] for i in range(3))
            g = np.cross(b - a, c - a)
            ok = np.linalg.norm(g, axis=1) > 1e-10
            s.T, g = s.T[ok], g[ok]
            bad = (g * s.N[s.T].sum(1)).sum(1) < 0
            s.T[bad] = s.T[bad][:, ::-1]

    def copy(s):
        return G(s.V.copy(), s.N.copy(), s.T.copy(), s.UV.copy(), False)

    def move(s, x=0, y=0, z=0):
        s.V = s.V + A([x, y, z]); return s

    def at(s, p):
        s.V = s.V + np.asarray(p, float); return s

    def rot(s, axis, deg, c=(0, 0, 0)):
        a = math.radians(deg); k = unit(A(axis, float)); c = A(c, float)
        K = A([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
        R = np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K
        s.V = (s.V - c) @ R.T + c; s.N = s.N @ R.T; return s

    def frame(s, o, u, v, w):
        R = np.stack([unit(u), unit(v), unit(w)])
        s.V = s.V @ R + np.asarray(o, float); s.N = s.N @ R
        if np.linalg.det(R) < 0: s.T = s.T[:, ::-1]
        return s

    def scale(s, x=1, y=1, z=1):
        k = A([x, y, z], float)
        s.V = s.V * k; s.N = unit(s.N / k)
        if x * y * z < 0: s.T = s.T[:, ::-1]
        return s

    def mx(s):
        return s.copy().scale(-1, 1, 1)

    def flip(s):
        s.N = -s.N; s.T = s.T[:, ::-1]; return s


def join(gs):
    gs = [g for g in gs if len(g.V)]
    o = np.cumsum([0] + [len(g.V) for g in gs])
    return G(np.concatenate([g.V for g in gs]), np.concatenate([g.N for g in gs]),
             np.concatenate([g.T + k for g, k in zip(gs, o)]),
             np.concatenate([g.UV for g in gs]), False)


def warp(g, f, e=1e-4):
    """Bend a mesh by the function f(V)->V and carry its normals along."""
    V = g.V
    J = np.stack([(f(V + d * e) - f(V - d * e)) / (2 * e) for d in (X, Y, Z)], 2)
    N = np.einsum("nij,nj->ni", np.linalg.inv(J).transpose(0, 2, 1), g.N)
    return G(f(V), N, g.T, g.UV)


def grid_tris(n, m, cu=False, cv=False):
    i, j = np.meshgrid(np.arange(n if cu else n - 1), np.arange(m if cv else m - 1), indexing="ij")
    a = i * m + j; b = ((i + 1) % n) * m + j
    c = ((i + 1) % n) * m + (j + 1) % m; d = i * m + (j + 1) % m
    return np.concatenate([np.stack([a, b, c], -1).reshape(-1, 3), np.stack([a, c, d], -1).reshape(-1, 3)])


def sheet(P, N=None, UV=None, cu=False, cv=False):
    """Grid of points (n,m,3) as a surface."""
    P = np.asarray(P, float); n, m = P.shape[:2]
    if UV is None:
        u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m), indexing="ij")
        UV = np.stack([u, v], -1)
    if N is None:
        N = unit(np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)))
    return G(P.reshape(-1, 3), np.asarray(N).reshape(-1, 3), grid_tris(n, m, cu, cv), UV.reshape(-1, 2))


def rbox(sx, sy, sz, r=.01, seg=1, c=(0, 0, 0)):
    """Box with rounded edges, centred on c. Faces have uv 0..1."""
    h = A([sx, sy, sz]) / 2; r = min(r, h.min() * .999)
    seg = min(seg, 2)
    if seg == 1 or r < .04: return bevelbox(h, r).at(c)
    ang = np.radians(np.linspace(0, 45, seg + 1))
    t = np.concatenate([-np.tan(ang[::-1]), np.tan(ang)])
    sg = np.concatenate([-np.ones(seg + 1), np.ones(seg + 1)])
    out = []
    for ax in range(3):
        a, b = (ax + 1) % 3, (ax + 2) % 3
        for s in (1, -1):
            U, W = np.meshgrid(range(len(t)), range(len(t)), indexing="ij")
            n = np.zeros(U.shape + (3,)); core = np.zeros_like(n)
            n[..., ax] = s; n[..., a] = t[U]; n[..., b] = t[W]; n = unit(n)
            core[..., ax] = s * (h[ax] - r); core[..., a] = sg[U] * (h[a] - r); core[..., b] = sg[W] * (h[b] - r)
            P = core + n * r
            uv = np.stack([P[..., a] / (2 * h[a]) + .5, P[..., b] / (2 * h[b]) + .5], -1)
            out.append(sheet(P, n, uv))
    return join(out).at(c)


def bevelbox(h, r):
    """Box with one flat bevel, normals blended from face to face."""
    V, N, UV, T = [], [], [], []; ids = {}
    for ax in range(3):
        a, b = (ax + 1) % 3, (ax + 2) % 3
        for s in (1, -1):
            for u in (1, -1):
                for v in (1, -1):
                    p = np.zeros(3); n = np.zeros(3); n[ax] = s; p[ax] = s * h[ax]; p[a] = u * (h[a] - r); p[b] = v * (h[b] - r); sg = [0, 0, 0]; sg[ax], sg[a], sg[b] = s, u, v
                    ids[ax, tuple(sg)] = len(V); V.append(p); N.append(n); UV.append((u * .5 + .5, v * .5 + .5))
            q = [];
            for u, v in ((1, 1), (-1, 1), (-1, -1), (1, -1)): sg = [0, 0, 0]; sg[ax], sg[a], sg[b] = s, u, v; q.append(ids[ax, tuple(sg)])
            T += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
    for ax in range(3):                                               # edges along ax, between faces a and b
        a, b = (ax + 1) % 3, (ax + 2) % 3
        for u in (1, -1):
            for v in (1, -1):
                g = lambda f, w: ids[f, tuple({ax: w, a: u, b: v}[i] for i in range(3))]
                T += [(g(a, 1), g(b, 1), g(b, -1)), (g(a, 1), g(b, -1), g(a, -1))]
    T += [tuple(ids[ax, (x, y, z)] for ax in range(3)) for x in (1, -1) for y in (1, -1) for z in (1, -1)]
    return G(V, N, T, UV)


def lines(P, closed=False, thresh=38):
    """Polyline to (points, outward normals, segments), split at sharp corners.
    Outward is to the right of the walking direction."""
    P = np.asarray(P, float); n = len(P)
    m = n if closed else n - 1
    d = unit(P[(np.arange(m) + 1) % n] - P[:m]); sn = np.stack([d[:, 1], -d[:, 0]], 1)
    pts, nrm, seg = [], [], []
    ct = math.cos(math.radians(thresh)); end = {}; start = {}
    for i in range(n):
        a = i - 1 if (i > 0 or closed) else None
        b = i if (i < m) else None
        a = a % m if a is not None else None
        if a is not None and b is not None and sn[a] @ sn[b] > ct:
            pts.append(P[i]); nrm.append(unit(sn[a] + sn[b])); end[a] = start[b] = len(pts) - 1
        else:
            if a is not None: pts.append(P[i]); nrm.append(sn[a]); end[a] = len(pts) - 1
            if b is not None: pts.append(P[i]); nrm.append(sn[b]); start[b] = len(pts) - 1
    return A(pts), A(nrm), A([[start[i], end[i]] for i in range(m)])


def lathe(P, n=32, thresh=38, closed=False):
    """Turn profile (x, r) about the x axis. Walk so that outside is right."""
    p, q, seg = lines(P, closed, thresh)
    a = np.linspace(0, 2 * np.pi, n + 1); c, s = np.cos(a), np.sin(a); k = len(p)
    V = np.stack([np.repeat(p[:, 0][:, None], n + 1, 1), p[:, 1][:, None] * c, p[:, 1][:, None] * s], -1)
    N = np.stack([np.repeat(q[:, 0][:, None], n + 1, 1), q[:, 1][:, None] * c, q[:, 1][:, None] * s], -1)
    UV = np.stack([np.repeat((np.arange(k) / k)[:, None], n + 1, 1), np.repeat((a / 2 / np.pi)[None], k, 0)], -1)
    j = np.arange(n); T = []
    for i0, i1 in seg:
        A0, B0 = i0 * (n + 1) + j, i1 * (n + 1) + j
        T += [np.stack([A0, B0, B0 + 1], 1), np.stack([A0, B0 + 1, A0 + 1], 1)]
    return G(V.reshape(-1, 3), N.reshape(-1, 3), np.concatenate(T), UV.reshape(-1, 2))


def rail_frames(path, normal=None, closed=False):
    P = np.asarray(path, float)
    if closed: t = unit(np.roll(P, -1, 0) - np.roll(P, 1, 0))
    else:
        d = unit(np.diff(P, axis=0)); t = unit(np.vstack([d[:1], d[:-1] + d[1:], d[-1:]]))
    if normal is None:
        n = np.zeros_like(P); k = X if abs(t[0][0]) < .8 else Z
        n[0] = unit(np.cross(t[0], k))
        for i in range(1, len(P)): n[i] = unit(n[i - 1] - t[i] * (n[i - 1] @ t[i]))
    else:
        n = np.broadcast_to(np.asarray(normal, float), P.shape); n = unit(n - t * (n * t).sum(1, keepdims=True))
    return P, t, n, np.cross(t, n)


def sweep(path, prof, normal=None, closed=False, cap=True, thresh=38, miter=False):
    """Closed profile [(b, n)] along a path. n points along `normal`."""
    P, t, n, b = rail_frames(path, normal, closed)
    pr = np.asarray(prof, float)
    ar = .5 * np.sum(pr[:, 0] * np.roll(pr[:, 1], -1) - pr[:, 1] * np.roll(pr[:, 0], -1))
    if ar < 0: pr = pr[::-1]
    p, q, seg = lines(pr, True, thresh); k = len(p); m = len(P)
    V = P[:, None] + b[:, None] * p[None, :, :1] + n[:, None] * p[None, :, 1:]
    N = b[:, None] * q[None, :, :1] + n[:, None] * q[None, :, 1:]
    i = np.arange(m if closed else m - 1); i2 = (i + 1) % m; T = []
    for s0, s1 in seg:
        T += [np.stack([i * k + s0, i2 * k + s0, i2 * k + s1], 1), np.stack([i * k + s0, i2 * k + s1, i * k + s1], 1)]
    out = [G(V.reshape(-1, 3), N.reshape(-1, 3), np.concatenate(T))]
    if cap and not closed:
        v, T2 = fill2(Polygon(pr))
        for e, s in ((0, -1), (-1, 1)):
            C = P[e] + b[e] * v[:, :1] + n[e] * v[:, 1:]
            out.append(G(C, np.tile(t[e] * s, (len(C), 1)), T2))
    return join(out)


def rrect2(w, h, r, k=3):
    """Rounded rectangle outline, points."""
    k = 1 if r < .013 else min(k, 2)
    out = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (r - w / 2, h / 2 - r, 90), (r - w / 2, r - h / 2, 180), (w / 2 - r, r - h / 2, 270)):
        for a in np.radians(np.linspace(a0, a0 + 90, k + 1)): out.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return A(out)


def tube(path, r, n=8, closed=False, normal=None):
    n = min(n, 5 if r < .012 else 6 if r < .025 else 8 if r < .05 else n); a = np.arange(n) * 2 * np.pi / n
    return sweep(path, np.stack([np.cos(a), np.sin(a)], 1) * r, normal, closed, thresh=80)


def bend(pts, r=.1, k=4, closed=False):
    """Round the corners of a 3D polyline."""
    P = [A(p, float) for p in pts]; out = [] if closed else [P[0]]; m = len(P)
    for i in range(0 if closed else 1, m if closed else m - 1):
        a, p, b = P[i - 1], P[i], P[(i + 1) % m]
        u, v = unit(a - p), unit(b - p); d = min(r, .49 * np.linalg.norm(a - p), .49 * np.linalg.norm(b - p))
        for t in np.linspace(0, 1, k + 1): out.append((1 - t) ** 2 * (p + u * d) + 2 * t * (1 - t) * p + t * t * (p + v * d))
    if not closed: out.append(P[-1])
    return A(out)


# ---------------------------------------------------------------- 2D outlines

def rr(x0, y0, x1, y1, r=.05, q=4):
    r = min(r, .499 * abs(x1 - x0), .499 * abs(y1 - y0)); q = min(q, 2 if r < .05 else 3)
    return box(min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)).buffer(-r).buffer(r, quad_segs=q)


def rpoly(pts, r=.05, q=4):
    p = Polygon(pts)
    return p.buffer(-r, join_style=2).buffer(2 * r, quad_segs=q).buffer(-r, quad_segs=q).simplify(.0008)


def disc(x, y, r, n=32):
    a = np.arange(n) * 2 * np.pi / n
    return Polygon(np.stack([x + r * np.cos(a), y + r * np.sin(a)], 1))


def polys(p):
    if p.is_empty: return []
    return [q for q in (p.geoms if hasattr(p, "geoms") else [p]) if q.geom_type == "Polygon" and q.area > 1e-8]


def rings(p):
    return [A(r.coords)[:-1] for q in polys(p) for r in [q.exterior, *q.interiors]]


def densify(P, step):
    out = []
    for a, b in zip(P, np.roll(P, -1, 0)):
        k = max(1, int(math.ceil(np.linalg.norm(b - a) / step)))
        out += [a + (b - a) * i / k for i in range(k)]
    return A(out)


def fill2(p, grid=None):
    """Triangulate a shapely polygon; optional inner grid points."""
    V, E = [], []
    for r in rings(p):
        o = len(V); V += list(r); E += [(o + i, o + (i + 1) % len(r)) for i in range(len(r))]
    if grid:
        x0, y0, x1, y1 = p.bounds
        gx = np.linspace(x0, x1, max(2, int((x1 - x0) / grid) + 2))[1:-1]; gy = np.linspace(y0, y1, max(2, int((y1 - y0) / grid) + 2))[1:-1]
        q = np.stack(np.meshgrid(gx, gy, indexing="ij"), -1).reshape(-1, 2)
        q = q[shapely.contains_xy(p.buffer(-grid * .3), q[:, 0], q[:, 1])] if len(q) else q
        V += list(q)
    r = delaunay_2d_cdt([Vector(v) for v in V], E, [], 0, 1e-7, False)
    v = A([tuple(a) for a in r[0]]); t = A(r[2]); c = v[t].mean(1)
    return v, t[shapely.contains_xy(p, c[:, 0], c[:, 1])]


def plate(p, h=.02, b=.004, seg=2, back=False, dome=0, grid=None):
    """Extrude a 2D outline in local z from 0 to h with rounded front edges."""
    out = []; seg = 1 if b < .007 else min(seg, 2)
    for q in polys(p):
        q = shapely.geometry.polygon.orient(q); rs = []
        for r in [q.exterior, *q.interiors]:
            P = A(r.coords)[:-1]; P = P[np.linalg.norm(P - np.roll(P, 1, 0), axis=1) > 1e-6]
            d0 = unit(P - np.roll(P, 1, 0)); d1 = unit(np.roll(P, -1, 0) - P)
            n0 = np.stack([d0[:, 1], -d0[:, 0]], 1); n1 = np.stack([d1[:, 1], -d1[:, 0]], 1); n = unit(n0 + n1)
            miter = 1 / np.maximum((n * n1).sum(1), .5)
            sharp = (n0 * n1).sum(1) < .75
            idx = []; 
            for i in range(len(P)): idx += [(i, 0), (i, 1)] if sharp[i] else [(i, 2)]
            nn = A([[n0, n1, n][k][i] for i, k in idx]); ii = A([i for i, _ in idx])
            PP, off = P[ii], (n * miter[:, None])[ii]
            prof = [(0, 0, 0.)] + [(b * (1 - math.cos(a)), h - b + b * math.sin(a), a) for a in np.linspace(0, math.pi / 2, seg + 1)]
            V = A([np.c_[PP - off * i, np.full(len(PP), z)] for i, z, a in prof])
            N = A([np.c_[nn * math.cos(a), np.full(len(PP), math.sin(a))] for i, z, a in prof])
            out.append(sheet(V, N, cv=True)); rs.append(P - n * miter[:, None] * b)
        c = Polygon(rs[0], rs[1:]).buffer(0)
        if c.is_empty: continue
        v, t = fill2(c, grid)
        x0, y0, x1, y1 = p.bounds; uv = (v - [x0, y0]) / [x1 - x0, y1 - y0]
        g = G(np.c_[v, np.full(len(v), h)], np.tile(Z, (len(v), 1)), t, uv)
        if dome:
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; ax, ay = (x1 - x0) / 2, (y1 - y0) / 2
            f = lambda V: np.c_[V[:, :2], V[:, 2] + dome * (1 - np.clip(((V[:, 0] - cx) / ax) ** 2, 0, 1)) * (1 - np.clip(((V[:, 1] - cy) / ay) ** 2, 0, 1))]
            g = warp(g, f)
        out.append(g)
        if back:
            v, t = fill2(q); out.append(G(np.c_[v, np.zeros(len(v))], np.tile(-Z, (len(v), 1)), t))
    return join(out)


# --------------------------------------------------------------------- shell

def fillet(pts, step=.15, k=6):
    """[(y,z,r)] closed, to dense points with exact normals. Either direction."""
    P = A([p[:2] for p in pts], float); R = [p[2] for p in pts]; m = len(P)
    ar = .5 * np.sum(P[:, 0] * np.roll(P[:, 1], -1) - P[:, 1] * np.roll(P[:, 0], -1))
    if ar < 0: P, R = P[::-1], R[::-1]
    segs = []
    for i in range(m):
        p = P[i]; u, v = unit(P[i - 1] - p), unit(P[(i + 1) % m] - p)
        half = math.acos(np.clip(u @ v, -1, 1)) / 2; d = R[i] / math.tan(half)
        c = p + unit(u + v) * R[i] / math.sin(half)
        a0 = p + u * d - c; a1 = p + v * d - c
        t0 = math.atan2(a0[1], a0[0]); t1 = math.atan2(a1[1], a1[0]); dt = (t1 - t0 + math.pi) % (2 * math.pi) - math.pi
        kk = max(2, int(round(k * abs(dt) / (math.pi / 2) + 1)))
        th = t0 + dt * np.linspace(0, 1, kk + 1); dr = np.stack([np.cos(th), np.sin(th)], 1)
        segs.append((c + dr * R[i], dr * (1 if dt > 0 else -1)))
    Q, N = [], []
    for i in range(m):
        q, n = segs[i]; Q += list(q); N += list(n)
        a, b = q[-1], segs[(i + 1) % m][0][0]; L = np.linalg.norm(b - a); kk = max(1, int(L / step))
        for j in range(1, kk): Q.append(a + (b - a) * j / kk); N.append(n[-1])
    return A(Q), A(N)


class Skin:
    """Closed smooth shell which outlines can be cut into."""

    def __init__(s, prof, W, edge, bendf=None, step=.15, nx=10, K=5, grid=.16):
        q, n = fillet(prof, step); r = edge(q[:, 0], q[:, 1]) if callable(edge) else np.full(len(q), edge)
        th = np.linspace(0, math.pi / 2, K + 1); rows, nrm = [], []
        for i in range(len(q)):
            x, d, a = [], [], []
            for t in th[::-1]: x.append(-(W - r[i] + r[i] * math.sin(t))); d.append(r[i] * (1 - math.cos(t))); a.append((-math.sin(t), math.cos(t)))
            for u in np.linspace(-1, 1, nx + 1)[1:-1]: x.append(u * (W - r[i])); d.append(0); a.append((0, 1))
            for t in th: x.append(W - r[i] + r[i] * math.sin(t)); d.append(r[i] * (1 - math.cos(t))); a.append((math.sin(t), math.cos(t)))
            x, d, a = A(x), A(d)[:, None], A(a); p = q[i] - n[i] * d
            rows.append(np.c_[x, p]); nrm.append(np.c_[a[:, :1], n[i] * a[:, 1:]])
        P, N = A(rows), A(nrm); gs = [sheet(P, N, cu=True)]
        cap = Polygon(P[:, 0, 1:])
        v, t = fill2(cap, grid)
        for sx in (-1, 1): gs.append(G(np.c_[np.full(len(v), sx * W), v], np.tile(X * sx, (len(v), 1)), t))
        g = join(gs)
        if bendf: g = warp(g, bendf)
        s.set(g); s.b = BVHTree.FromPolygons(s.V.tolist(), s.T.tolist()); s.V0, s.N0, s.T0 = s.V, s.N, s.T

    def set(s, g, lab=None):
        key = np.round(g.V / 2e-5).astype(np.int64)
        _, i, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
        s.V, s.T = g.V[i], inv[g.T]; n = np.zeros_like(s.V); np.add.at(n, inv, g.N); s.N = unit(n)
        T = s.T; ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); s.T = T[ok]
        if lab is None: s.names = ["body"]; lab = np.zeros(len(T), int)
        s.lab = lab[ok]

    def ray(s, o, d):
        """Hit point and smooth normal of the uncut shell."""
        d = unit(d); p, _, i, _ = s.b.ray_cast(Vector(o), Vector(d))
        if p is None: return None, None
        t = s.T0[i]; a, b, c = s.V0[t]; q = A(p); g = np.cross(b - a, c - a); g2 = max(g @ g, 1e-20)
        w = np.clip([np.cross(b - q, c - q) @ g / g2, np.cross(c - q, a - q) @ g / g2, np.cross(a - q, b - q) @ g / g2], 0, 1)
        return A(p), unit(w @ s.N0[t])

    def on(s, side, u, v):
        """Point in a view: 'r' 'l' side (y,z), 'b' rear, 'f' front (x,z), 't' top (x,y)."""
        o, d = {"r": ((9, u, v), -X), "l": ((-9, u, v), X), "b": ((u, -9, v), Y), "f": ((u, 9, v), -Y), "t": ((u, v, 9), -Z)}[side]
        return s.ray(o, d)

    AX = {"r": (X, 1, 2), "l": (-X, 1, 2), "b": (-Y, 0, 2), "f": (Y, 0, 2), "t": (Z, 0, 1), "u": (-Z, 0, 1)}

    def _tn(s):
        a, b, c = (s.V[s.T[:, i]] for i in range(3)); return unit(np.cross(b - a, c - a))

    def cut(s, side, shapes, lim=.12):
        d, i, j = s.AX[side]; f = s._tn() @ d > lim
        q = s.V[s.T][..., [i, j]]; lo, hi = q.min(1), q.max(1); near = np.zeros(len(f), bool)      # leave what no outline comes near
        for x0, y0, x1, y1 in (h.bounds for h in shapes): near |= (hi[:, 0] > x0) & (lo[:, 0] < x1) & (hi[:, 1] > y0) & (lo[:, 1] < y1)
        f &= near; T = s.T[f]
        us = np.unique(T); mp = np.full(len(s.V), -1); mp[us] = np.arange(len(us)); T2 = mp[T]
        P2 = s.V[us][:, [i, j]]
        a, b, c = (P2[T2[:, k]] for k in range(3))
        ccw = ((b - a)[:, 0] * (c - a)[:, 1] - (b - a)[:, 1] * (c - a)[:, 0]) > 0
        T2 = np.where(ccw[:, None], T2, T2[:, ::-1])
        ee = np.unique(np.sort(np.concatenate([T2[:, [0, 1]], T2[:, [1, 2]], T2[:, [2, 0]]]), 1), axis=0)
        V = [Vector(p) for p in P2]; E = ee.tolist()
        for sh in shapes:
            for r in rings(sh):
                o = len(V); V += [Vector(p) for p in r]; E += [(o + k, o + (k + 1) % len(r)) for k in range(len(r))]
        res = delaunay_2d_cdt(V, E, [], 0, 1e-6, False)
        v, t = A([tuple(q) for q in res[0]]), A(res[2]); flat = BVHTree.FromPolygons(np.c_[P2, 0 * P2[:, 0]].tolist(), T2.tolist())
        c = v[t].mean(1); of = A([-1 if h is None else h for h in (flat.ray_cast(Vector((x, y, 1)), Vector((0, 0, -1)))[2] for x, y in c)])
        nt, of = t[of >= 0], of[of >= 0]
        lon = lambda q: np.linalg.norm(q - np.roll(q, 1, 1), axis=2).max(1)          # hull slivers just outside the patch are longer than their parent
        ok = lon(v[nt]) <= lon(P2[T2[of]]) * 1.01 + 1e-5; nt, of = nt[ok], of[ok]
        own = np.zeros(len(v), int); own[nt.ravel()] = np.repeat(of, 3)
        a, b, c = (P2[T2[own, k]] for k in range(3)); e1, e2, e = b - a, c - a, v - a
        D = e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]; D = np.where(abs(D) < 1e-14, 1, D)
        w1 = (e[:, 0] * e2[:, 1] - e[:, 1] * e2[:, 0]) / D; w2 = (e1[:, 0] * e[:, 1] - e1[:, 1] * e[:, 0]) / D
        w = np.clip(np.stack([1 - w1 - w2, w1, w2], 1), 0, 1); w /= w.sum(1, keepdims=True); src = us[T2[own]]
        V3 = np.einsum("nk,nkd->nd", w, s.V[src]); N3 = np.einsum("nk,nkd->nd", w, s.N[src])
        rest = s.T[~f]
        g = G(np.r_[s.V, V3], np.r_[s.N, N3], np.r_[rest, nt + len(s.V)], None, False)
        q0, q1, q2 = (g.V[g.T[:, k]] for k in range(3)); bad = (np.cross(q1 - q0, q2 - q0) * g.N[g.T].sum(1)).sum(1) < 0; g.T[bad] = g.T[bad][:, ::-1]
        s.set(g, np.r_[s.lab[~f], s.lab[f][of]]); return s

    def label(s, side, name, shape, only=("body",), lim=.12):
        """Name the triangles inside an outline."""
        d, i, j = s.AX[side]
        if name not in s.names: s.names.append(name)
        c = s.V[s.T].mean(1); ok = (s._tn() @ d > lim) & np.isin(s.lab, [s.names.index(o) for o in only if o in s.names])
        ok &= shapely.contains_xy(shape, c[:, i], c[:, j]); s.lab[ok] = s.names.index(name); return s

    def tris(s, names):
        return np.isin(s.lab, [s.names.index(n) for n in names if n in s.names])

    def emit(s, M, mats, part="body", rim=.02, b=.003, off=0., rimdir=None, rimmat=None, uvbox=None, fine=True):
        """Add labelled regions as one panel with rolled edges. mats {label: material}."""
        T = s.T[s.tris(mats)]; L = s.lab[s.tris(mats)]
        if not len(T): return
        V = s.V + s.N * off
        for nme, mt in mats.items():
            if nme not in s.names: continue
            t = T[L == s.names.index(nme)]
            if len(t):
                uv = None
                if uvbox: i, j, u0, v0, u1, v1 = uvbox; uv = np.stack([(V[:, i] - u0) / (u1 - u0), (V[:, j] - v0) / (v1 - v0)], 1)
                M.add(G(V, s.N, t, uv), mt, part)
        if not rim: return
        e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); el = np.tile(L, 3)
        k = np.sort(e, 1); _, inv, cnt = np.unique(k, axis=0, return_inverse=True, return_counts=True)
        ob = (cnt[inv.ravel()] == 1) & (s.N[e][:, :, 2].min(1) > -.6); e, el = e[ob], el[ob]
        out = unit(np.cross(V[e[:, 1]] - V[e[:, 0]], s.N[e[:, 0]] + s.N[e[:, 1]]))
        t = np.zeros_like(V); np.add.at(t, e[:, 0], out); np.add.at(t, e[:, 1], out); t = unit(t)
        n = s.N; dv = -n if rimdir is None else np.broadcast_to(A(rimdir, float), n.shape)
        R = [(V, n), (V + t * b - n * b, t + n * .15), (V + t * b - n * b + dv * rim, t)]
        if not fine: R = [(V, t + n), R[2]]
        for lb in np.unique(el):
            ee = e[el == lb]; mt = rimmat or mats[s.names[lb]]; m = len(V)
            Tn = [np.r_[np.c_[ee[:, 0] + i * m, ee[:, 1] + i * m, ee[:, 1] + (i + 1) * m], np.c_[ee[:, 0] + i * m, ee[:, 1] + (i + 1) * m, ee[:, 0] + (i + 1) * m]] for i in range(len(R) - 1)]
            M.add(G(np.concatenate([r[0] for r in R]), np.concatenate([r[1] for r in R]), np.concatenate(Tn)), mt, part)

    def patch(s, side, u0, v0, u1, v1, nu=6, nv=4, lift=.004, uv=(0, 0, 1, 1)):
        """Decal lying on the skin. uv corners go with (u0,v0) (u1,v1)."""
        P = []; N = []
        for u in np.linspace(u0, u1, nu + 1):
            for v in np.linspace(v0, v1, nv + 1): p, n = s.on(side, u, v); P.append(p + n * lift); N.append(n)
        a, b = np.meshgrid(np.linspace(uv[0], uv[2], nu + 1), np.linspace(uv[1], uv[3], nv + 1), indexing="ij")
        return sheet(A(P).reshape(nu + 1, nv + 1, 3), A(N).reshape(nu + 1, nv + 1, 3), np.stack([a, b], -1))

    def ring(s, z, a0, a1, n=24, c=(0, 0), off=0.):
        """Walk round the shell at height z, plan angles in degrees (90 is front)."""
        P, N = [], []
        for a in np.radians(np.linspace(a0, a1, n)):
            d = A([math.cos(a), math.sin(a), 0]); p, q = s.ray(A([c[0], c[1], z]) + d * 12, -d)
            q = unit(q * [1, 1, 0]); P.append(p + q * off); N.append(q)
        return A(P), A(N)

    def along(s, side, pts, off=0.):
        r = [s.on(side, *p) for p in pts]; return A([p + n * off for p, n in r]), A([n for _, n in r])

    def mount(s, g, side, u, v, off=0., up=Z, flat=False):
        """Set a part built in local x,y with z outward onto the skin."""
        p, n = s.on(side, u, v)
        if flat: n = s.AX[side][0]
        if side == "t": up = Y
        r = unit(np.cross(up, n)); return g.copy().frame(p + n * off, r, np.cross(n, r), n)


# --------------------------------------------------------------------- model

def clear_arch(sk, ys, r, zmax):
    """Take away the rolled lower edge of the shell where the arches open."""
    sk.cut("u", [box(-9, y - r, 9, y + r) for y in ys], .3); c = sk.V[sk.T].mean(1); n = sk._tn(); k = np.zeros(len(c), bool)
    for y in ys: k |= (abs(c[:, 1] - y) < r - .001) & (c[:, 2] < zmax) & (n[:, 2] < .5)
    q = sk.V[sk.T]; a, b = q[..., 1].min(1), q[..., 1].max(1)          # leftover slivers that span an opening
    for y in ys: k |= (np.minimum(b, y + r - .01) > np.maximum(a, y - r + .01)) & (q[..., 2].max(1) < zmax)
    k |= n[:, 2] < -.97                                               # flat underside, the chassis plate covers it
    for o in ("body", "sill"):
        if o in sk.names: sk.lab[k & (sk.lab == sk.names.index(o))] = sk.names.index("arch")


def bulkhead(M, sk, y, zc, mat="inside", inset=.03):
    """Wall across the inside of the shell, facing forward."""
    P = []
    for t in np.linspace(0, 2 * np.pi, 33)[:-1]: d = A([math.cos(t), 0, math.sin(t)]); p, _ = sk.ray((0, y, zc), d); P.append(p - d * inset)
    M.add(G(np.r_[A(P), [[0, y, zc]]], np.tile(Y, (33, 1)), [(i, (i + 1) % 32, 32) for i in range(32)]), mat)


class Model:
    def __init__(s, name):
        s.name = name; s.ch = []; s.mats = []; s.parts = ["body"]; s.pivot = {"body": (0, 0, 0)}; s.info = {}

    def part(s, name, pivot):
        s.parts.append(name); s.pivot[name] = tuple(float(v) for v in pivot)

    def add(s, g, mat, part="body"):
        if not len(g.T): return
        if mat not in s.mats: s.mats.append(mat)
        u, inv = np.unique(g.T, return_inverse=True)
        s.ch.append((g.V[u], g.N[u], g.UV[u], inv.reshape(-1, 3), s.mats.index(mat), s.parts.index(part)))

    def both(s, g, mat, part="body"):
        s.add(g, mat, part); s.add(g.mx(), mat, part)

    def save(s, ao_dist=2., rays=64):
        n = [len(c[0]) for c in s.ch]; o = np.cumsum([0] + n)
        pos = np.concatenate([c[0] for c in s.ch]); nrm = np.concatenate([c[1] for c in s.ch]); uv = np.concatenate([c[2] for c in s.ch])
        mat = np.repeat([c[4] for c in s.ch], n); part = np.repeat([c[5] for c in s.ch], n)
        tri = np.concatenate([c[3] + k for c, k in zip(s.ch, o)])
        k = np.c_[np.round(pos / 1e-5), np.round(nrm * 500), np.round(uv * 4000), mat, part].astype(np.int64)
        _, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
        pos, nrm, uv, mat, part, tri = pos[i], nrm[i], uv[i], mat[i], part[i], inv[tri]
        a, b, c = (pos[tri[:, j]] for j in range(3)); ar = np.linalg.norm(np.cross(b - a, c - a), axis=1) > 2e-9
        tri = tri[ar]
        ao = bake(pos, nrm, tri, part, mat, s, ao_dist, rays)
        os.makedirs(OUT, exist_ok=True); f = os.path.join(OUT, s.name + ".npz"); tmp = os.path.join(OUT, "." + s.name + ".tmp.npz")
        np.savez(tmp, pos=pos.astype("f4"), nrm=unit(nrm).astype("f4"), uv=uv.astype("f4"), mat=mat.astype("i4"), ao=ao.astype("f4"),
                 tri=tri.astype("i4"), part=part.astype("i4"), mats=A(s.mats), parts=A(s.parts), pivot=A([s.pivot[p] for p in s.parts], "f4"),
                 **{k: A(v, "f4") for k, v in s.info.items()})
        os.replace(tmp, f); lo, hi = pos.min(0), pos.max(0)
        print(f"{s.name:9s} tris {len(tri):6d} verts {len(pos):6d}  size {np.round(hi - lo, 2)}  z {lo[2]:.2f}..{hi[2]:.2f}  {' '.join(s.mats)}", flush=True)


def bake(pos, nrm, tri, part, mat, M, D, rays):
    k = np.c_[np.round(pos / 2e-3), np.round(nrm * 6), part, mat].astype(np.int64)
    _, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    g = (np.arange(rays) + .5) / rays; ph = np.arange(rays) * 2.399963
    r = np.sqrt(g); H = np.stack([r * np.cos(ph), r * np.sin(ph), np.sqrt(1 - g)], 1)
    n = unit(nrm[i]); up = np.where(abs(n[:, 2:]) < .9, Z, X); u = unit(np.cross(up, n)); v = np.cross(n, u)
    d = np.einsum("rk,nkd->nrd", H, np.stack([u, v, n], 1)); o = pos[i] + n * 2e-3
    load = M.parts.index("load") if "load" in M.parts else -9
    doors = [M.parts.index(p) for p in ("door_l", "door_r") if p in M.parts]
    ins = [M.mats.index(p) for p in ("inside",) if p in M.mats]
    decal = [M.mats.index(p) for p in ("emblem",) if p in M.mats]      # proud decals cast nothing
    def tree(skip):
        t = tri[~np.isin(part[tri[:, 0]], skip) & ~np.isin(mat[tri[:, 0]], decal)]; return BVHTree.FromPolygons(pos.tolist(), t.tolist()) if len(t) else None
    full, noload, open_ = tree([]), tree([load]) if load > 0 else None, tree(doors + [load]) if doors else None
    if noload is None: noload = full
    pi, mi = part[i], mat[i]; ao = np.zeros(len(i)); L, Ds = o.tolist(), d.tolist()
    gz = np.where(d[..., 2] < -1e-6, np.maximum(o[:, None, 2], 0) / np.maximum(-d[..., 2], 1e-6), D)
    gz = np.minimum(gz, D).tolist()
    for a in range(len(i)):
        b = open_ if (open_ and mi[a] in ins) else (full if pi[a] == load else noload)
        s = 0.; oo = L[a]; rc = b.ray_cast
        for dd, m in zip(Ds[a], gz[a]):
            h = rc(oo, dd, m)[3]; s += (h if h is not None else m)
        ao[a] = s / (rays * D)
    ao = np.clip(ao * 1.04, 0, 1) ** .9; leaf = [M.mats.index(p) for p in ("needles", "leaves") if p in M.mats]
    ao = np.where(np.isin(mi, leaf), .18 + .82 * ao ** .5, ao)            # cards are mostly holes
    return ao[inv]


# ------------------------------------------------------------ vehicle pieces

def wheel(M, part, c, R, w, side, style, rim_r, detail=1):
    """Wheel with its axle at c; side +1 has the outside at +x."""
    M.part(part, c); h = w / 2; out = []
    n = {2: 26, 1: 20, 0: 18}[detail]; tr = .008 if detail else .006; sh = R - .012
    P = [(-h * .80, rim_r - .004), (-h, rim_r + (R - rim_r) * .52), (-h * .95, R - (R - rim_r) * .22), (-h * .84, sh), (-h * .72, R)]
    gr = [-.22, .22] if detail else []
    for g in gr: P += [(h * (g - .05), R), (h * (g - .035), R - tr), (h * (g + .035), R - tr), (h * (g + .05), R)]
    P += [(-x, r) for x, r in P[:6][::-1]]
    tyre = lathe(P, n, 30)
    tyre = G(tyre.V, tyre.N * A([1, 1, 1]), tyre.T, tyre.UV)
    # orientation: outward normals point away from the tyre body
    mid = A([0, 0, 0]); rad = np.c_[tyre.V[:, 0] * .6, tyre.V[:, 1:] - unit(np.c_[tyre.V[:, 0] * 0, tyre.V[:, 1:]])[:, 1:] * (rim_r + .6 * (R - rim_r))]
    if (rad * tyre.N).sum() < 0: tyre = G(tyre.V, -tyre.N, tyre.T, tyre.UV)
    M.add(tyre.copy().at(c), "rubber", part)
    if detail:   # shoulder tread blocks
        nb = 24 if detail == 2 else 18
        for sx in (-1, 1):
            for i in range(nb):
                b = block(h * .30, .55 * 2 * math.pi * R / nb, .012, 3)
                b.rot(Z, 12 * sx).rot(Y, -sx * 10).move(sx * h * .80, 0, R - .009).rot(X, (i + (.5 if sx > 0 else 0)) * 360 / nb); out.append(b)
        M.add(join(out).at(c), "rubber", part)
    q = lambda P: orient_x(lathe(P, n, 34), 1)
    lip = h * .86
    # rim barrel and flange
    prof = [(lip, rim_r + .006), (lip + .008, rim_r + .002), (lip + .008, rim_r - .012), (lip - .004, rim_r - .018), (lip - .02, rim_r - .03), (-h * .5, rim_r - .045)]
    bar = lathe(prof, n, 40); bar = inward(bar, lip); g = [bar]
    if style == "steel":
        d0, d1 = h * .30, h * .62
        f = lambda r: d0 + (d1 - d0) * ss(.45, .72, r / rim_r) - .035 * ss(.78, 1., r / rim_r)
        k = 8; hol = unary_union([affinity.rotate(affinity.scale(disc(rim_r * .73, 0, rim_r * .105, 9), 1, 1.35), 360 / k * i, (0, 0)) for i in range(k)])
        dsc = disc(0, 0, rim_r - .028, n).difference(hol); g.append(disk_plate(dsc, f, .012, rim_r, .11))
    else:
        k = 5; d0, d1 = h * .55, h * .80
        f = lambda r: d0 + (d1 - d0) * ss(.25, 1., r / rim_r)
        a = math.radians(360 / k / 2); hol = []
        for i in range(k):
            t = 2 * math.pi * i / k; r0, r1 = rim_r * .33, rim_r * .89
            if style == "alloy":
                w0, w1 = a * .55, a * .80
                ps = [(r0, t - w0), (r1, t - w1), (r1 * 1.0, t - w1 * .5), (r1, t), (r1, t + w1 * .5), (r1, t + w1), (r0, t + w0)]
                hol.append(rpoly([(r * math.cos(b), r * math.sin(b)) for r, b in ps], .008, 3 if detail else 1))
            else:   # rounded petals for the friendly one
                hol.append(affinity.rotate(affinity.scale(disc(rim_r * .60, 0, rim_r * .235, 11), 1.0, .92), 360 / k * i, (0, 0)))
        dsc = disc(0, 0, rim_r - .02, n).difference(unary_union(hol)); g.append(disk_plate(dsc, f, .022, rim_r, .09, 1))
    G_ = join(g); hub = f(A([rim_r * .1]))[0]
    if side < 0: G_ = G_.mx()
    M.add(G_.at(c), "rim", part)
    H = [(hub, rim_r * .27), (hub + .022, rim_r * .24), (hub + .03, 0)] if style != "steel" else \
        [(hub - .002, rim_r * .30), (hub + .03, rim_r * .285), (hub + .042, rim_r * .22), (hub + .047, 0)]
    cap = orient_x(lathe(H, 14, 50), 1); nuts = []
    if detail:
        kn = 8 if style == "steel" else 5
        for i in range(kn): nuts.append(orient_x(lathe([(0, .012), (.016, .010), (.018, 0)], 5, 30), 1).move(f(A([rim_r * .4]))[0], 0, rim_r * .4).rot(X, 360 / kn * (i + .5)))
    ca = join([cap] + nuts); back = lathe([(-h * .35, rim_r - .03), (-h * .35, 0)], 14)
    back = G(back.V, np.tile(X, (len(back.V), 1)), back.T); br = orient_x(lathe([(-h * .2, rim_r * .78), (-h * .05, rim_r * .78), (-h * .05, 0)], 14), 1)
    if side < 0: ca, back, br = ca.mx(), back.mx(), br.mx()
    M.add(ca.at(c), "chrome", part); M.add(back.at(c), "black", part); M.add(br.at(c), "black" if style == "steel" else "chrome", part)


def block(x, y, z, faces=0):
    """Sharp box without its underside; faces=3 keeps the top and the two y sides."""
    x, y, z = x / 2, y / 2, z / 2; g = []
    for n, u, v in ((Z, X * x, Y * y), (X, Y * y, Z * z), (-X, Y * y, Z * z), (Y, X * x, Z * z), (-Y, X * x, Z * z)):
        if faces and abs(n[0]) > .5: continue
        o = n * A([x, y, z]); g.append(G([o - u - v, o + u - v, o + u + v, o - u + v], [n] * 4, [(0, 1, 2), (0, 2, 3)]))
    return join(g)


def orient_x(g, s):
    if (g.N[:, 0] * s).sum() < 0: g = G(g.V, -g.N, g.T, g.UV)
    return g


def inward(g, lip):
    r = unit(np.c_[g.V[:, 0] * 0, g.V[:, 1:]]); m = g.V[:, 0] < lip - .01
    if ((r * g.N).sum(1)[m]).sum() > 0: g = G(g.V, -g.N, g.T, g.UV)
    return g


def disk_plate(p, f, b, rim_r, grid, seg=1):
    """Flat outline in (y,z) with holes, dished by x=f(radius)."""
    g = plate(p, .03, b * .6, seg, grid=grid)
    V = np.c_[g.V[:, 2] - .03, g.V[:, 0], g.V[:, 1]]; N = np.c_[g.N[:, 2], g.N[:, 0], g.N[:, 1]]
    return warp(G(V, N, g.T, g.UV), lambda V: np.c_[V[:, 0] + f(np.hypot(V[:, 1], V[:, 2])), V[:, 1:]])


def arch(M, sk, y, z, r, flare=.03, width=.055, mat="black", depth=.34, n=15, zlo=.44, x_in=.55):
    """Flared lip and dark wheel house on both sides."""
    a0 = math.degrees(math.asin(np.clip((zlo - z) / r, -1, 1)))
    ang = np.radians(np.linspace(a0, 180 - a0, n))
    for sd, sx in (("r", 1), ("l", -1)):
        P, N = sk.along(sd, [(y + (r + width * .35) * math.cos(a), z + (r + width * .35) * math.sin(a)) for a in ang])
        pr = [(-width * .55, -.03), (-width * .55, flare * .55), (-width * .38, flare * .9), (-width * .1, flare), (width * .2, flare * .75), (width * .45, flare * .15), (width * .5, -.01)]
        b = np.cross(rail_frames(P, N)[1], N)[n // 2]
        if b[2] < 0: pr = [(-u, v) for u, v in pr]
        if mat: M.add(sweep(P, pr, N, thresh=50), mat)
        w = []
        for x in np.linspace(0, 1, 2):
            w.append([A([sx * ((1 - x) * (abs(p[0]) - .01) + x * x_in), y + (r + .004) * math.cos(a), z + (r + .004) * math.sin(a)]) for a, p in zip(ang, P)])
        nn = [[A([0, -math.cos(a), -math.sin(a)]) for a in ang]] * 2
        M.add(sheet(A(w), A(nn)), "black")
        v, t = fill2(disc(y, z, r + .01, 32).intersection(box(-9, .2, 9, 9)))
        M.add(G(np.c_[np.full(len(v), sx * x_in), v], np.tile(X * sx, (len(v), 1)), t), "black")


def round_lamp(r, mat, M, place, bezel="chrome", dome=.35, part="body", n=28, depth=.02):
    """Lens plus bezel ring; place(g) puts local z-outward geometry."""
    q = lambda P: G(*(lambda g: (g.V[:, [1, 2, 0]], g.N[:, [1, 2, 0]], g.T, g.UV))(orient_x(lathe(P, n, 50), 1)))
    n = max(12, int(n * .7)); lens = [(depth + r * dome * (1 - t * t), r * t) for t in np.linspace(1, 0, 4)]
    M.add(place(q(lens)), mat, part)
    if bezel:
        w = r * .16; a = np.linspace(0, np.pi, 4)
        n = max(12, int(n * .7)); ring = lathe([(-.01, r + w)] + [(depth + .012 * math.sin(t) + .002, r + w / 2 + w / 2 * math.cos(t)) for t in a] + [(depth - .01, r)], n, 60)
        g = G(ring.V[:, [1, 2, 0]], ring.N[:, [1, 2, 0]], ring.T); 
        if g.N[:, 2].sum() < 0: g = G(g.V, -g.N, g.T)
        M.add(place(g), bezel, part)


def gapring(p, w=.006):
    return p.buffer(w, join_style=2).difference(p.buffer(-w, join_style=2))


def quad(w, h):
    return G([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [Z] * 4, [(0, 1, 2), (0, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)])


def rear_doors(M, sk, D, seam, wins, em, lock, hinge_z, tunnel_y, thick=.045, seal=.028):
    """Cut and build two rear doors, their opening, cargo room and emblem."""
    x0, z0, x1, z1 = D.bounds; big = box(-9, -9, 0, 9)
    ring_ = gapring(D, seam); slit = box(-seam, z0, seam, z1)
    shp = [ring_, slit]; sub = []
    for w in wins: shp += [w, w.buffer(-.028)]; sub += [w]
    sk.cut("b", shp)
    sk.label("b", "gap", ring_); sk.label("b", "slit", slit)
    for w in wins: sk.label("b", "dglass", w.buffer(-.028)).label("b", "dseal", w)
    for sd, side in (("l", big), ("r", affinity.scale(big, -1, 1, origin=(0, 0)))):
        for base in ("body", "dglass", "dseal"): sk.label("b", base + sd, D.intersection(side), only=(base,))
        s = -1 if sd == "l" else 1; p, _ = sk.on("b", s * x1, (z0 + z1) / 2)
        M.part("door_" + sd, (s * x1, p[1] - .012, (z0 + z1) / 2)); part = "door_" + sd
        sk.emit(M, {"body" + sd: "paint"}, part, thick)
        sk.emit(M, {"dseal" + sd: "black"}, part, .014, .004, -.001, fine=False)
        sk.emit(M, {"dglass" + sd: "glass"}, part, 0, 0, -.010)
        t = sk.T[sk.tris(["body" + sd, "dseal" + sd])]; M.add(G(sk.V - sk.N * thick, -sk.N, t), "inside", part)
        t = sk.T[sk.tris(["dglass" + sd])]; M.add(G(sk.V - sk.N * (thick - .01), -sk.N, t), "glass", part)
        # pressed inner frame of the door
        ib = box(*D.bounds).buffer(-.07).intersection(side).buffer(-.05); fr = ib.difference(ib.buffer(-.05))
        for w in wins: fr = fr.difference(w.buffer(.02))
        y = p[1] + thick
        g = plate(fr, .018, .006); M.add(G(np.c_[g.V[:, 0], g.V[:, 2] + y - .004, g.V[:, 1]], np.c_[g.N[:, 0], g.N[:, 2], g.N[:, 1]], g.T), "inside", part)
        # emblem half, continuous uv
        ew, e0, e1 = em
        if s < 0: M.add(sk.patch("b", -ew, e0, -seam - .004, e1, 4, 5, .004, (0, 0, .5 - (seam + .004) / 2 / ew, 1)), "emblem", part)
        else: M.add(sk.patch("b", seam + .004, e0, ew, e1, 4, 5, .004, (.5 + (seam + .004) / 2 / ew, 0, 1, 1)), "emblem", part)
        for z in hinge_z:
            q, _ = sk.on("b", s * x1, z)
            M.add(tube([q + [0, -.012, -.05], q + [0, -.012, .05]], .012, 10), "black", part)
            M.add(rbox(.11, .010, .06, .004, 1, (s * (x1 - .06), q[1] - .006, z)), "black", part)
            M.add(rbox(.05, .012, .07, .004, 1, (s * (x1 + .024), q[1] - .004, z)), "black")
    # opening: jamb, seal behind the gap, room
    sk.emit(M, {"gap": "black"}, "body", 0, 0, -seal)
    t = sk.T[sk.tris(["slit"])]; M.add(G(sk.V - sk.N * seal, sk.N, t), "black", "door_r")
    op = D.buffer(-.018); r = rings(op)[0]
    if Polygon(r).exterior.is_ccw: r = r[::-1]
    d = unit(np.roll(r, -1, 0) - np.roll(r, 1, 0)); nn = np.stack([d[:, 1], -d[:, 0]], 1)
    if ((A([(x0 + x1) / 2, (z0 + z1) / 2]) - r) * nn).sum() < 0: nn = -nn
    yb = sk.on("b", 0, (z0 + z1) / 2)[0][1] + seal + .02
    y0 = A([sk.on("b", *q)[0][1] + seal - .002 for q in r])
    V = A([np.c_[r[:, 0], y0 * (1 - t) + tunnel_y * t, r[:, 1]] for t in np.linspace(0, 1, 7)]); N = np.broadcast_to(np.c_[nn[:, 0], 0 * nn[:, 0], nn[:, 1]], V.shape)
    M.add(sheet(V, N, cv=True), "inside")
    v, t = fill2(op, .3); M.add(G(np.c_[v[:, 0], np.full(len(v), tunnel_y), v[:, 1]], np.tile(-Y, (len(v), 1)), t), "inside")
    jr = D.buffer(.012).difference(op); v, t = fill2(jr); y0 = A([sk.on("b", *q)[0][1] + seal + .001 for q in v]); M.add(G(np.c_[v[:, 0], y0, v[:, 1]], np.tile(-Y, (len(v), 1)), t), "black")
    L = tunnel_y - yb; xi = -op.bounds[0]
    for i in range(7): M.add(block(.03, L - .02, .012).move((i - 3) * .25 * xi, yb + L / 2, op.bounds[1] + .004), "inside")
    for z in np.linspace(op.bounds[1] + .35, op.bounds[3] - .3, 3):
        for s in (-1, 1): M.add(rbox(.024, L - .02, .07, .006, 1, (s * (xi - .008), yb + L / 2, z)), "inside")
    # latch
    q, _ = sk.on("b", .1, lock); y = q[1]
    M.add(rbox(.17, .014, .085, .006, 2, (.115, y - .006, lock)), "black", "door_r")
    M.add(rbox(.125, .022, .026, .009, 2, (.115, y - .026, lock + .008)), "chrome", "door_r")
    M.add(rbox(.05, .014, .06, .005, 2, (-.045, y - .006, lock)), "black", "door_l")


def bar(M, sk, z, h, a0, a1, off, th, mat, c=(0, 0), n=36, r=None, ylim=0):
    """Horizontal strip that hugs the body: bumper or rub rail."""
    P, N = sk.ring(z, a0, a1, n, c, off); k = abs(P[:, 1]) > ylim; P, N = P[k], N[k]; r = r or min(h, th) * .4
    p = rrect2(h, th, r, 3); p[:, 1] += th / 2 - .01
    M.add(sweep(P, p, N, thresh=60), mat)


def seats(M, xs, y, z, w=.46):
    for x in xs:
        M.add(rbox(w, .46, .16, .05, 2, (x, y, z)), "black")
        M.add(rbox(w, .13, .62, .05, 2).rot(X, 10).move(x, y - .24, z + .36), "black")
        M.add(rbox(w * .55, .09, .17, .035, 2).rot(X, 6).move(x, y - .31, z + .77), "black")


def steering(M, x, y, z, r=.2):
    a = np.linspace(0, 2 * np.pi, 15)[:-1]; g = [tube(np.c_[r * np.cos(a), r * np.sin(a), 0 * a], .014, 8, True)]
    for t in (90, 210, 330): g.append(rbox(.03, r, .015, .005, 1, (0, r / 2, 0)).rot(Z, t))
    M.add(join(g).rot(X, 55).move(x, y, z), "black")


def mirror(M, root, head, size, arms, part="body"):
    """Outside mirror, right hand side, copied to the left."""
    root, head = A(root, float), A(head, float); w, d, h = size
    shell = rbox(w, d, h, min(w, d, h) * .42, 2); f = lambda V: np.c_[V[:, 0], V[:, 1] * (1 - .25 * (2 * V[:, 2] / h) ** 2), V[:, 2]]
    M.both(warp(shell, f).rot(Z, -8).at(head), "black", part)
    face = plate(rr(-w / 2 + .012, -h / 2 + .015, w / 2 - .012, h / 2 - .015, .03), .006, .003).frame((0, 0, 0), X, Z, -Y).move(0, -d / 2 + .002, 0).rot(Z, -8).at(head)
    M.both(face, "chrome", part)
    for a, b, r in arms: M.both(tube(bend([root + a, root + a + (head - root + b - a) * [.7, .1, .4], head + b], .1), r, 8), "black", part)


# ----------------------------------------------------------------------- van

def van():
    M = Model("van"); W = 1.08
    prof = [(-2.90, .44, .07), (-2.90, 2.56, .15), (1.74, 2.56, .34), (2.30, 1.43, .20), (2.78, 1.27, .21), (2.83, .44, .10)]
    edge = lambda y, z: .045 + .075 * ss(.5, .75, z) + .06 * ss(1.7, 2.5, y) * ss(.6, 1., z)

    def f(V):
        x, y, z = V.T; u = x / W
        k = 1 - .035 * ss(1.35, 2.6, z) + .012 * np.sin(np.clip((z - .4) / 2.1, 0, 1) * np.pi) - .10 * ss(1.55, 3.1, y) ** 1.2
        yy = y - .17 * u ** 2 * ss(1.4, 2.5, y) + .02 * u ** 2 * (1 - ss(-2.9, -2.2, y)) + .035 * (1 - ss(1.2, 2.56, z)) * 0
        zz = z - .035 * u ** 2 * ss(1.2, 2.5, z) + .02 * (1 - ((y + .6) / 2.4) ** 2) * ss(2.2, 2.56, z)
        return np.stack([x * k, yy, zz], 1)
    sk = Skin(prof, W, edge, f, .42, 6, 3, .50)
    ya, yr, R, ra = 1.90, -1.74, .39, .485
    ar = [disc(y, R, ra, 40).union(box(y - ra, 0, y + ra, R)) for y in (ya, yr)]
    door = rr(.42, .54, 1.32, 2.34, .07); dw = rr(.52, 1.40, 1.23, 2.24, .07)
    qw = rpoly([(1.44, 1.46), (1.44, 2.24), (1.74, 2.24), (2.045, 1.46)], .05)
    stripe = Polygon([(-3, .985), (2.46, .985), (2.38, 1.095), (-3, 1.095)]); pin = Polygon([(-3, .945), (2.489, .945), (2.475, .965), (-3, .965)])
    seams = [box(.245, .4, .257, 2.5), box(-2.70, .4, -2.688, 2.5)]
    fuel = rr(-.62, .62, -.42, .82, .03)
    for sd in "rl":
        gaps = [gapring(door, .006)] + seams + ([gapring(fuel, .004)] if sd == "l" else [])
        sk.cut(sd, ar + gaps + [dw, dw.buffer(-.03), qw, qw.buffer(-.03), stripe, pin])
        for a in ar: sk.label(sd, "arch", a)
        for g in gaps: sk.label(sd, "gap", g)
        for w in (dw, qw): sk.label(sd, "glass", w.buffer(-.03)).label(sd, "seal", w)
        sk.label(sd, "stripe", stripe).label(sd, "stripe", pin)
    ws = rpoly([(-.90, 1.53), (.90, 1.53), (.84, 2.36), (-.84, 2.36)], .09)
    gr = rpoly([(-.50, .80), (.50, .80), (.46, 1.10), (-.46, 1.10)], .06)
    hl = [rpoly([(s * .575, .82), (s * .90, .84), (s * .90, 1.10), (s * .55, 1.12)], .055) for s in (1, -1)]
    fstripe = [box(s * .92, .985, s * 1.2, 1.095) if s > 0 else box(-1.2, .985, -.92, 1.095) for s in (1, -1)]
    sk.cut("f", [ws, ws.buffer(-.035), gr] + hl)
    sk.label("f", "glass", ws.buffer(-.035)).label("f", "seal", ws).label("f", "grille", gr)
    for h in hl: sk.label("f", "lampbay", h)
    hood = rpoly([(-.80, 2.37), (.80, 2.37), (.74, 2.9), (-.74, 2.9)], .06); hr = gapring(hood, .006)
    sk.cut("t", [hr], .3); sk.label("t", "gap", hr, lim=.3)
    clear_arch(sk, (ya, yr), ra, .55)
    D = rr(-.86, .72, .86, 2.32, .07)
    wins = [rr(s * .10, 1.80, s * .74, 2.20, .06) for s in (1, -1)]
    rear_doors(M, sk, D, .006, wins, (.58, 1.00, 1.70), .875, (.92, 1.52, 2.14), .25)
    sk.emit(M, {"body": "paint", "stripe": "paint2"}, rim=.03, fine=False)
    sk.emit(M, {"seal": "black"}, rim=.016, b=.004, off=-.002, fine=False); sk.emit(M, {"glass": "glass"}, rim=0, off=-.010)
    sk.emit(M, {"gap": "black"}, rim=0, off=-.028)
    sk.emit(M, {"grille": "black"}, rim=0, off=-.045); sk.emit(M, {"lampbay": "black"}, rim=0, off=-.05)
    arch(M, sk, ya, R, ra, .035, .06); arch(M, sk, yr, R, ra, .035, .06, x_in=.77)

    # sides: rub rails, handles, vents, emblem, marker lamps
    for sd, s in (("r", 1), ("l", -1)):
        for y0, y1 in ((yr + ra + .10, .22), (-2.66, yr - ra - .10)):
            P, N = sk.along(sd, [(y, .80) for y in np.linspace(y0, y1, 3)])
            M.add(sweep(P, rrect2(.085, .035, .012, 2) + [0, .008], N), "black")
        P, N = sk.along(sd, [(y, 2.36) for y in np.linspace(-2.66, .2, 3)]); M.add(sweep(P, rrect2(.035, .024, .008, 2) + [0, .006], N), "paint")
        P, N = sk.along(sd, [(y, 2.40) for y in np.linspace(.40, 1.36, 3)]); M.add(sweep(P, rrect2(.03, .035, .01, 2) + [0, .012], N), "black")
        M.add(sk.mount(rbox(.17, .05, .035, .014, 3, (0, 0, .02)), sd, .56, 1.22), "black")
        M.add(sk.mount(plate(rr(-.11, -.045, .11, .045, .03), .004, .002), sd, .56, 1.22, -.001), "black")
        c = -1.225; w, h = .84, .525; zc = 1.72
        e = sk.patch(sd, c + s * -w, zc - h, c + s * w, zc + h, 6, 6, .004); M.add(e, "emblem")
        for y in (-2.60, -.15): M.add(sk.mount(plate(rr(-.045, -.018, .045, .018, .016), .014, .006, 3), sd, y, .885), "amber")
        M.add(sk.mount(plate(rr(-.05, -.028, .05, .028, .024), .02, .01, 3), sd, 1.40 + .02, 1.18), "amber")
        P, N = sk.along(sd, [(y, .50) for y in np.linspace(yr + ra + .10, ya - ra - .12, 4)]); M.add(sweep(P, rrect2(.12, .03, .012, 2) + [0, .006], N), "black")
        M.add(rbox(.24, .74, .03, .01, 2, (s * .97, .87, .455)), "black")   # cab step

    # front
    for i, z in enumerate(np.linspace(.845, 1.055, 4)):
        P, N = sk.along("f", [(x, z) for x in np.linspace(-.47 + i * .008, .47 - i * .008, 7)], -.022); M.add(sweep(P, rrect2(.030, .03, .010, 2), N), "chrome" if i == 3 else "black")
    P, N = sk.along("f", [(x, .95) for x in np.linspace(-.13, .13, 5)], -.004); M.add(sweep(P, rrect2(.11, .03, .014, 3), N), "paint2")
    for s in (1, -1):
        M.add(sk.mount(plate(rr(-.135, -.105, .135, .105, .05), .03, .012, 3), "f", s * .715, .975, -.05), "chrome")
        M.add(sk.mount(plate(rr(-.115, -.088, .115, .088, .042), .02, .012, 4, dome=.018, grid=.05), "f", s * .705, .975, -.024), "head")
        M.add(sk.mount(plate(rr(-.026, -.105, .026, .105, .02), .024, .010, 3), "f", s * .868, .97, -.036), "amber")
        M.add(sk.mount(plate(rr(-.06, -.032, .06, .032, .028), .02, .008, 3), "f", s * .70, .60, .085), "head")
        # wipers
        a, na = sk.on("f", s * .10 - .32, 1.50); b, nb = sk.on("f", s * .10 + .22, 1.60)
        M.add(tube(A([a + na * .02, (a + b) / 2 + na * .035 + [0, 0, -.01], b + nb * .022]), .008, 6), "black")
        M.add(sweep(*(lambda q: (q[0], rrect2(.012, .02, .003, 1), q[1]))(sk.along("f", [(x, 1.60 + .03 * t) for t, x in zip(np.linspace(-1, 1, 7), np.linspace(s * .10 - .05, s * .10 + .47, 7))], .012))), "black")
        for x in (.18, .62): M.add(sk.mount(plate(rr(-.05, -.016, .05, .016, .014), .022, .008, 3), "f", s * x, 2.47, -.002), "amber")
    bar(M, sk, .56, .24, 2, 178, .0, .085, "black", (0, 2.0), 22, .035, ya + ra + .045)
    bar(M, sk, .665, .035, 5, 175, .062, .03, "chrome", (0, 2.0), 22, .01, ya + ra + .07)
    P, N = sk.along("f", [(x, 1.445) for x in np.linspace(-.82, .82, 13)], .002); M.add(sweep(P, rrect2(.07, .012, .004, 1), N), "black")
    P, N = sk.along("f", [(x, 2.42) for x in np.linspace(-.86, .86, 15)], .03)                      # sun visor
    M.add(sweep(P, [(-.075, .075), (-.068, .088), (0, .055), (.05, 0), (.05, -.035), (.03, -.035), (-.01, .03)], N), "black")

    # rear: lamps, bumper with step, plate, camera, marker lamps
    for s in (1, -1):
        zc = 1.20
        M.add(sk.mount(plate(rr(-.062, -.36, .062, .36, .032), .030, .010, 3), "b", s * .955, zc, -.004, flat=True), "black")
        for z0, z1, mt in ((.05, .335, "tail"), (-.115, .035, "amber"), (-.215, -.13, "head"), (-.335, -.23, "tail")):
            M.add(sk.mount(plate(rr(-.049, z0, .049, z1, .022), .028, .011, 4, dome=.006, grid=.05), "b", s * .955, zc, .014, flat=True), mt)
        M.add(sk.mount(plate(rr(-.05, -.016, .05, .016, .014), .022, .008, 3), "b", s * .70, 2.425, -.006), "tail")
        M.add(rbox(.32, .02, .34, .008, 1, (s * .92, yr - ra - .08, .33)), "rubber")      # mud flaps
        q, n = sk.on("b", s * .955, 1.68); M.add(tube(bend([q + [0, .01, -.09], q + [0, -.05, -.09], q + [0, -.05, .12], q + [0, .01, .12]], .03, 4), .011, 8), "black")
    M.add(sk.mount(plate(rr(-.30, -.022, .30, .022, .02), .022, .008, 2), "b", 0, 2.405, -.004), "black")
    M.add(sk.mount(plate(rr(-.28, -.014, .28, .014, .012), .012, .005, 3), "b", 0, 2.405, .015), "brake")
    p = sk.on("b", 0, .56)[0][1]
    M.add(rbox(2.06, .16, .20, .035, 3, (0, p - .045, .555)), "black")
    M.add(rbox(1.50, .10, .012, .004, 1, (0, p - .06, .660)), "chrome")
    for i in range(24): M.add(block(.028, .07, .006).rot(Z, 40 if i % 2 else -40).move(-.69 + i * .06, p - .06, .668), "black")
    M.add(plate(rr(-.29, -.075, .29, .075, .02), .010, .005).frame((0, p - .123, .55), X, Z, -Y), "chrome")
    M.add(plate(rr(-.26, -.055, .26, .055, .012), .004, .002).frame((0, p - .133, .55), X, Z, -Y), "plate")
    for s in (1, -1):
        M.add(plate(disc(s * .42, 0, .03, 16), .012, .006, 3).frame((0, p - .124, .55), X, Z, -Y), "tail")
        M.add(rbox(.16, .02, .03, .008, 2, (s * .12, p - .13, .632)), "black")
        M.add(rbox(.10, .5, .10, .01, 1, (s * .42, -2.55, .42)), "black")

    # roof rack
    zt = 2.70; ys = np.linspace(-2.66, .62, 9)
    for s in (1, -1):
        M.add(tube(bend([(s * .90, -2.74, zt), (s * .90, .52, zt), (s * .90, .76, 2.60)], .1), .021, 10), "black")
        for y in ys[::2]:
            h = sk.on("t", s * .86, y)[0][2]
            M.add(block(.045, .07, zt - h + .01).move(s * .885, y, (zt + h) / 2), "black"); M.add(block(.10, .12, .012).move(s * .87, y, h + .006), "black")
    for y in ys: M.add(rbox(1.80, .045, .028, .008, 1, (0, y, zt)), "black")
    M.add(tube([(-.9, -2.74, zt), (.9, -2.74, zt)], .021, 10), "black")
    h = sk.on("t", 0, 1.25)[0][2]; M.add(rbox(.62, .42, .06, .025, 3, (0, 1.12, h + .02)), "paint")      # roof hatch
    # mirrors
    q, _ = sk.on("r", 1.98, 1.72)
    mirror(M, q, (1.235, 2.05, 1.76), (.21, .10, .40), [((-.02, 0, .16), (0, 0, .17), .013), ((-.02, 0, -.20), (0, 0, -.17), .013)])
    M.both(rbox(.17, .08, .13, .034, 2).move(1.235, 2.05, 1.47), "black")
    # cab and chassis
    bulkhead(M, sk, .36, 1.4)
    M.add(rbox(1.9, 1.7, .04, .01, 1, (0, 1.2, .80)), "black"); M.add(rbox(1.66, .42, .34, .08, 3, (0, 2.02, 1.28)), "black")
    seats(M, (-.45, .45), .92, 1.10); steering(M, -.45, 1.66, 1.42, .21)
    for s in (1, -1): M.add(rbox(.13, 1.06, .24, .02, 2, (s * .80, yr, .81)), "inside")      # wheel boxes in the cargo room
    load(M, zt + .015)
    chassis(M, ya, yr, R, .95, -2.8, 2.6, .43, .40)
    for part, x, y, s in (("wheel_fl", -.93, ya, -1), ("wheel_fr", .93, ya, 1), ("wheel_rl", -.93, yr, -1), ("wheel_rr", .93, yr, 1)):
        wheel(M, part, (x, y, R), R, .24, s, "steel", .235, 2)
    M.info = {"wheel_radius": [R], "head": [(s * .705, 2.70, .975) for s in (-1, 1)], "tail": [(s * .955, -2.92, 1.39) for s in (-1, 1)], "brake": [(0, -2.90, 2.405)]}
    return M


def chassis(M, ya, yr, R, xw, y0, y1, zt, zu):
    for s in (1, -1): M.add(rbox(.09, y1 - y0, .13, .01, 1, (s * .42, (y0 + y1) / 2, zt - .02)), "black")
    M.add(G([(-xw, y0, zt + .05), (xw, y0, zt + .05), (xw, y1, zt + .05), (-xw, y1, zt + .05)], [-Z] * 4, [(0, 1, 2), (0, 2, 3)]), "black")
    M.add(lathe([(-xw + .15, 0), (-xw + .15, .045), (-.14, .05), (-.10, .10), (0, .13), (.10, .10), (.14, .05), (xw - .15, .045), (xw - .15, 0)][::-1], 14, 50).move(0, yr, R), "black")
    M.add(tube([(-xw + .15, ya, R), (xw - .15, ya, R)], .035, 8), "black")
    M.add(tube(bend([(.28, ya - .4, zu - .08), (.28, yr + .5, zu - .08), (.55, yr - .3, zu - .06), (.55, y0 + .05, zu - .10)], .15), .03, 10), "chrome")
    M.add(lathe([(-.3, 0), (-.3, .09), (.3, .09), (.3, 0)][::-1], 14).rot(Z, 90).move(.28, 0, zu - .08), "black")


# ---------------------------------------------------------------------- mini

def mini():
    M = Model("mini"); W = .74
    prof = [(-1.60, .30, .09), (-1.55, 1.88, .27), (.56, 1.90, .44), (1.20, 1.06, .34), (1.56, .97, .24), (1.60, .29, .11)]
    edge = lambda y, z: .05 + .075 * ss(.35, .6, z) + .055 * ss(.2, 1.1, y) * ss(.45, .8, z) + .05 * ss(1.4, 1.8, z)

    def f(V):
        x, y, z = V.T; u = x / W
        k = 1 - .085 * ss(.9, 1.9, z) + .02 * np.sin(np.clip((z - .3) / 1.1, 0, 1) * np.pi) - .10 * ss(.6, 1.8, y)
        yy = y - .16 * u ** 2 * ss(.4, 1.4, y) + .05 * u ** 2 * (1 - ss(-1.6, -.9, y))
        zz = z - .03 * u ** 2 * ss(1.2, 1.85, z)
        return np.stack([x * k, yy, zz], 1)
    sk = Skin(prof, W, edge, f, .34, 6, 3, .46)
    ya, yr, R, ra = 1.06, -1.04, .285, .355
    ar = [disc(y, R, ra, 36).union(box(y - ra, 0, y + ra, R)) for y in (ya, yr)]
    door = Polygon([(-.20, .40), (-.20, 1.66), (.42, 1.66), (.88, 1.08), (.92, .92), (.92, .40)]).difference(ar[0].buffer(.045, quad_segs=7))
    door = door.buffer(-.05, quad_segs=3).buffer(.05, quad_segs=3).simplify(.0015)
    dw = rpoly([(-.11, 1.07), (-.11, 1.58), (.385, 1.58), (.79, 1.07)], .06, 3)
    sill = box(-2, .2, 2, .40)
    belt = box(-1.7, .965, -.26, .985)
    port = disc(-.0, 0, .01)
    for sd in "rl":
        gaps = [gapring(door, .005)]
        flap = disc(-1.36, .80, .065, 24)
        if sd == "l": gaps.append(gapring(flap, .0035))
        sk.cut(sd, ar + gaps + [dw, dw.buffer(-.022), sill])
        for a in ar: sk.label(sd, "arch", a)
        for g in gaps: sk.label(sd, "gap", g)
        sk.label(sd, "glass", dw.buffer(-.022)).label(sd, "seal", dw).label(sd, "sill", sill)
    ws = rpoly([(-.585, 1.12), (.585, 1.12), (.53, 1.69), (-.53, 1.69)], .10, 4)
    mask = rpoly([(-.60, .60), (.60, .60), (.60, .90), (-.60, .90)], .145, 5); mr = gapring(mask, .0035)
    lo = rr(-.40, .42, .40, .53, .05, 5)
    sk.cut("f", [ws, ws.buffer(-.028), mr, mask, lo]); sk.label("f", "glass", ws.buffer(-.028)).label("f", "seal", ws)
    sk.label("f", "gap", mr).label("f", "mask", mask).label("f", "grille", lo)
    hood = rpoly([(-.50, 1.16), (.50, 1.16), (.46, 1.445), (-.46, 1.445)], .06); hr = gapring(hood, .005)
    sk.cut("t", [hr], .3); sk.label("t", "gap", hr, lim=.3)
    clear_arch(sk, (ya, yr), ra, .41)
    D = rr(-.545, .47, .545, 1.60, .10, 4)
    wins = [rr(s * .065, 1.13, s * .455, 1.50, .075, 4) for s in (1, -1)]
    rear_doors(M, sk, D, .005, wins, (.37, .615, 1.065), .545, (.66, 1.33), -.24, .04, .024)
    sk.emit(M, {"body": "paint", "mask": "paint2", "sill": "black"}, rim=.024, b=.0025, fine=False)
    sk.emit(M, {"seal": "black"}, rim=.014, b=.004, off=-.002, fine=False); sk.emit(M, {"glass": "glass"}, rim=0, off=-.009)
    sk.emit(M, {"gap": "black"}, rim=0, off=-.022); sk.emit(M, {"grille": "black"}, rim=0, off=-.035)
    arch(M, sk, ya, R, ra, .022, .045, zlo=.32, x_in=.36, n=15); arch(M, sk, yr, R, ra, .022, .045, zlo=.32, x_in=.538, n=15)
    for sd, s in (("r", 1), ("l", -1)):
        P, N = sk.along(sd, [(y, 1.70) for y in np.linspace(-1.36, -.24, 5)])
        M.add(sweep(P, rrect2(.022, .016, .006, 2), N), "black")
        M.add(sk.mount(rbox(.15, .032, .028, .012, 3, (0, 0, .022)), sd, -.09, .97), "chrome")
        M.add(sk.mount(plate(rr(-.085, -.028, .085, .028, .024), .004, .002), sd, -.09, .97, -.001), "black")
        c = -.88; w, h = .50, .3125; zc = 1.265
        M.add(sk.patch(sd, c - s * w, zc - h, c + s * w, zc + h, 6, 6, .004), "emblem")
        round_lamp(.024, "amber", M, lambda g: sk.mount(g, sd, .80, .82), "black", .3, n=14, depth=.004)
        P, N = sk.along(sd, [(y, .355) for y in np.linspace(yr + ra + .07, ya - ra - .08, 8)]); M.add(sweep(P, rrect2(.09, .03, .012, 2) + [0, .004], N), "black")
    # face
    for s in (1, -1):
        round_lamp(.098, "head", M, lambda g: sk.mount(g, "f", s * .435, .752), "chrome", .28, n=36, depth=.016)
        a = np.linspace(0, 2 * np.pi, 23)[:-1]; P, N = sk.along("f", [(s * .435 + .126 * math.cos(t), .752 + .126 * math.sin(t)) for t in a])
        M.add(sweep(P, rrect2(.014, .012, .004, 2), N, closed=True), "black")
        M.add(sk.mount(plate(rr(-.05, -.018, .05, .018, .017), .014, .007, 3), "f", s * .50, .475, .002), "amber")
    P, N = sk.along("f", [(x, .752) for x in np.linspace(-.19, .19, 9)]); M.add(sweep(P, rrect2(.022, .012, .005, 2), N), "chrome")
    for z in (.452, .475, .498): P, N = sk.along("f", [(x, z) for x in np.linspace(-.38, .38, 9)], -.02); M.add(sweep(P, rrect2(.010, .02, .003, 1), N), "black")
    bar(M, sk, .355, .13, 2, 178, 0, .06, "black", (0, 1.0), 24, .028, ya + ra + .03)
    for s in (1, -1):
        a, na = sk.on("f", s * .06 - .16, 1.10); q = sk.along("f", [(x, 1.155 + .02 * t) for t, x in zip(np.linspace(-1, 1, 7), np.linspace(s * .06 - .18, s * .06 + .24, 7))], .010)
        M.add(sweep(q[0], rrect2(.010, .016, .003, 1), q[1]), "black"); M.add(tube([a + na * .012, q[0][3] + na * .012], .006, 6), "black")
    P, N = sk.along("f", [(x, 1.07) for x in np.linspace(-.52, .52, 11)], .001); M.add(sweep(P, rrect2(.045, .01, .003, 1), N), "black")
    # rear
    for s in (1, -1):
        for z, r, mt in ((.99, .050, "tail"), (.855, .050, "tail"), (.735, .036, "amber")):
            round_lamp(r, mt, M, lambda g: sk.mount(g, "b", s * .622, z), "chrome", .32, n=22, depth=.012)
    M.add(sk.mount(plate(rr(-.20, -.020, .20, .020, .018), .018, .007, 2), "b", 0, 1.665, -.003), "black")
    M.add(sk.mount(plate(rr(-.185, -.012, .185, .012, .011), .010, .005, 3), "b", 0, 1.665, .013), "brake")
    P, N = sk.along("b", [(x, 1.745) for x in np.linspace(-.52, .52, 11)]); M.add(sweep(P, [(-.02, -.02), (-.02, .075), (-.012, .085), (.0, .078), (.03, -.02)], N, thresh=60), "paint")
    bar(M, sk, .375, .15, 182, 358, 0, .07, "black", (0, -1.1), 24, .03, -yr + ra + .03)
    p = sk.on("b", 0, .385)[0][1] - .061
    M.add(plate(rr(-.20, -.058, .20, .058, .014), .008, .004).frame((0, p, .385), X, Z, -Y), "chrome")
    M.add(plate(rr(-.18, -.045, .18, .045, .010), .004, .002).frame((0, p - .007, .385), X, Z, -Y), "plate")
    for s in (1, -1):
        M.add(rbox(.07, .02, .02, .006, 2, (s * .09, p - .008, .455)), "black")
        M.add(plate(disc(0, 0, .022, 14), .012, .005, 3).frame((s * .36, p + .012, .385), X, Z, -Y), "tail")
    # roof details
    for s in (1, -1):
        P, N = sk.along("t", [(s * .50, y) for y in np.linspace(-1.25, .30, 6)]); M.add(sweep(P, rrect2(.022, .018, .007, 2), N), "black")
    h, _ = sk.on("t", 0, -1.0); M.add(tube([h, h + [0, -.10, .16]], .004, 6), "black"); M.add(rbox(.05, .07, .02, .009, 2).at(h), "black")
    q, _ = sk.on("r", .78, 1.10)
    mirror(M, q, (.835, .86, 1.17), (.155, .10, .135), [((-.03, 0, .0), (-.03, 0, -.04), .016)])
    bulkhead(M, sk, -.22, 1.1)
    M.add(rbox(1.25, 1.2, .03, .01, 1, (0, .4, .45)), "black"); M.add(rbox(1.16, .36, .26, .08, 3, (0, .98, .95)), "black")
    seats(M, (-.32, .32), .20, .68, .42); steering(M, -.32, .68, 1.06, .17)
    chassis(M, ya, yr, R, .62, -1.5, 1.4, .31, .34)
    for part, x, y, s in (("wheel_fl", -.63, ya, -1), ("wheel_fr", .63, ya, 1), ("wheel_rl", -.63, yr, -1), ("wheel_rr", .63, yr, 1)):
        wheel(M, part, (x, y, R), R, .165, s, "petal", .185, 1)
    M.info = {"wheel_radius": [R], "head": [(s * .435, 1.52, .752) for s in (-1, 1)], "tail": [(s * .622, -1.58, .99) for s in (-1, 1)], "brake": [(0, -1.57, 1.665)]}
    return M


# --------------------------------------------------------------------- props

def zlathe(P, n=20, thresh=38):
    """Turn (radius, z) about z, outside normals."""
    g = lathe([(z, r) for r, z in P], n, thresh); g = G(g.V[:, [1, 2, 0]], g.N[:, [1, 2, 0]], g.T, g.UV)
    return g


def zout(P, n=20, thresh=38):
    g = zlathe(P, n, thresh); r = g.V * [1, 1, 0]
    if (r * g.N).sum() < 0: g = G(g.V, -g.N, g.T, g.UV)
    return g


def lamp():
    M = Model("lamp")
    M.add(zout([(0, 0), (.19, 0), (.19, .05), (.14, .09), (.125, .14), (.125, .95), (.115, 1.0), (.082, 1.06), (.078, 1.10), (.055, 7.2)], 20), "black")
    M.add(rbox(.11, .012, .34, .004, 1, (0, -.124, .55)), "black")
    M.add(zout([(.10, 1.13), (.10, 1.17), (.08, 1.18)], 18), "black")
    a = np.linspace(0, math.pi / 2, 9); P = [(0, 0, 7.1), (0, 0, 7.35)] + [(.55 - .55 * math.cos(t), 0, 7.35 + .55 * math.sin(t)) for t in a[1:]] + [(1.30, 0, 7.97)]
    M.add(tube(P, .042, 12, normal=Y), "black"); M.add(zout([(.06, 7.12), (.066, 7.14), (.066, 7.2), (.05, 7.24)], 16), "black")
    h = rbox(.74, .27, .11, .05, 3); h = warp(h, lambda V: np.c_[V[:, 0], V[:, 1] * (1 - .35 * ss(.1, -.37, V[:, 0])), V[:, 2] * (1 - .3 * ss(.05, .37, V[:, 0])) + .012])
    M.add(h.move(1.52, 0, 8.0), "black")
    M.add(rbox(.12, .10, .10, .03, 2, (1.18, 0, 7.985)), "black")
    M.add(plate(rr(-.23, -.10, .23, .10, .04), .018, .006, 2).frame((1.60, 0, 7.965), X, Y, -Z), "bulb")
    M.info = {"bulb": [(1.60, 0, 7.945)]}
    return M


def truss(M, a, b, side, up, w, h, n, r=.05, rd=.028, mat="rim"):
    """Box truss from a to b; w along side, h along up."""
    a, b, side, up = (A(v, float) for v in (a, b, side, up)); d = b - a
    c = [a + side * s * w / 2 + up * t * h / 2 for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    for p in c: M.add(tube([p, p + d], r, 10), mat)
    for i in range(n + 1):
        for k in range(4): M.add(tube([c[k] + d * i / n, c[(k + 1) % 4] + d * i / n], rd, 6), mat)
    for i in range(n):
        for k in range(4):
            j = (k + 1) % 4; p, q = (k, j) if i % 2 else (j, k); M.add(tube([c[p] + d * i / n, c[q] + d * (i + 1) / n], rd, 6), mat)


def gantry():
    M = Model("gantry"); z0, z1 = 5.72, 6.92
    truss(M, (-6.75, 0, (z0 + z1) / 2), (6.75, 0, (z0 + z1) / 2), Y, Z, .9, z1 - z0 - .12, 12, .055, .028)
    for s in (1, -1):
        truss(M, (s * 7, 0, .35), (s * 7, 0, 7.1), X, Y, .42, .9, 8, .07, .03)
        M.add(rbox(.9, 1.5, .34, .03, 1, (s * 7, 0, .17)), "wall"); M.add(rbox(.72, 1.2, .04, .01, 1, (s * 7, 0, .36)), "rim")
        M.add(rbox(.6, 1.1, .04, .01, 1, (s * 7, 0, 7.12)), "rim")
        for y in (-.45, .45): M.add(rbox(.5, .06, .5, .01, 1, (s * 6.78, y, z0 + .02)), "rim")
    M.add(rbox(13.2, .34, .025, .005, 1, (0, 0, z0 + .10)), "rim")
    for x in np.linspace(-6, 6, 9): M.add(rbox(.05, .10, 1.5, .01, 1, (x, -.52, (z0 + z1) / 2)), "rim")
    return M


def envelope():
    M = Model("envelope"); w, h = .24, .17
    bz = lambda x, y: .020 * (x / .12) ** 2 + .006 * np.sin(x * 22 + y * 9) + .004 * (y / .085) * (x / .12)
    x, y = np.meshgrid(np.linspace(-w / 2, w / 2, 7), np.linspace(-h / 2, h / 2, 3), indexing="ij"); zz = bz(x, y); mn = zz.min()
    P = np.stack([x, y, zz - mn + .0010], -1)
    uv = np.stack([x / w + .5, y / h + .5], -1)
    N = unit(np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)))
    M.add(sheet(P + N * .0008, N, uv), "paper"); M.add(sheet(P - N * .0008, -N, np.stack([1 - uv[..., 0], uv[..., 1]], -1)), "paper")
    # flap: a raised triangle, with a slightly turned normal so its fold line reads
    pt = [(-w / 2 + .002, h / 2 - .001), (-.055, .036), (0, -.012), (.055, .036), (w / 2 - .002, h / 2 - .001), (0, h / 2 - .001)]
    V = A([(a, b, bz(a, b) - mn + (.0034 if b < .08 else .0022)) for a, b in pt]); n = [unit((a * -.3, -.22 if b < .08 else .1, 1)) for a, b in pt]
    M.add(G(V, n, [(5, 0, 1), (5, 1, 2), (5, 2, 3), (5, 3, 4)], [(a / w + .5, b / h + .5) for a, b in pt]), "paper")
    lo = V[[0, 1, 2, 3, 4]]; b2 = lo - [0, .0022, .0021]
    M.add(sheet(np.stack([lo, b2], 1), np.tile(unit(A([0, -1, .15])), (5, 2, 1))), "paper")
    return M


def leafcards(M, mat, items):
    """items: (base, dir along card, across, length, width, normal). Quads, uv v from stem to tip."""
    B, D, S, L, Wd, N = (A(q, float) for q in zip(*items)); L, Wd = L[:, None], Wd[:, None]
    V = np.stack([B - S * Wd / 2, B + S * Wd / 2, B + D * L + S * Wd / 2, B + D * L - S * Wd / 2], 1)
    V[..., 2] = np.maximum(V[..., 2], .03); n = np.repeat(unit(N)[:, None], 4, 1); k = len(B); T = (np.arange(k)[:, None, None] * 4 + A([[0, 1, 2], [0, 2, 3]])).reshape(-1, 3)
    M.add(G(V.reshape(-1, 3), n.reshape(-1, 3), T, np.tile(A([(0, 0), (1, 0), (1, 1), (0, 1)]), (k, 1)), False), mat)


def fir():
    M = Model("fir"); g = np.random.default_rng(4); H = 9.
    M.add(zout([(.24, 0), (.17, .25), (.14, 1.), (.02, 8.6)], 9, 60), "bark"); it = []; z = .95; k = 0
    while z < H - .35:
        t = z / H; L = (2.05 * (1 - t) ** .85 + .16) * g.uniform(.90, 1.08); m = max(4, int(round(12 * (1 - t) + 3.5)))
        for i in range(m):
            a = 2 * math.pi * (i + g.uniform(-.25, .25)) / m + k * 2.4; l = L * g.uniform(.78, 1.12)
            r = A([math.cos(a), math.sin(a), 0]); s = A([-math.sin(a), math.cos(a), 0])
            dr = -.34 + .70 * t + g.uniform(-.10, .10); b = A([0, 0, z + g.uniform(-.09, .09)]) + r * .03
            d1 = unit(r + Z * (dr + .12)); d2 = unit(r + Z * (dr - .22)); w = .80 * l ** .75 * g.uniform(.85, 1.15) + .06
            mid = b + d1 * l * .52; n = unit(r * .85 + Z * .55)
            roll = unit(s + Z * g.uniform(-.35, .35))
            it += [(b, d1, roll, l * .56, w, n), (mid - d2 * .06, d2, roll, l * .52, w * .92, unit(r + Z * .35))]
            if t < .93: it.append((b + d1 * l * .22, unit(r * .9 + Z * (dr - .30)), unit(s * .55 + Z * .8), l * .72, w * .55, unit(r + s * .35 + Z * .1)))
        z += (.40 - .20 * t) * g.uniform(.9, 1.1); k += 1
    for i in range(4): a = i * math.pi / 4; it.append((A([0, 0, H - .85]), Z, A([math.cos(a), math.sin(a), 0]), .9, .34, unit(A([-math.sin(a), math.cos(a), .4]))))
    it = [q if q[0][2] + min(q[1][2], 0) * q[3] > .06 else (q[0], unit(A([q[1][0], q[1][1], (.06 - q[0][2]) / q[3]])), *q[2:]) for q in it]; leafcards(M, "needles", it); return M


# -------------------------------------------------------------- mail and load

def sackg(L, w, h, seed=0, n=16, m=12):
    """Full mail bag lying along x, neck at +x: (cloth, strap)."""
    g = np.random.default_rng(seed); f = g.uniform(0, 6.28, 8); a = np.arange(n) * 2 * np.pi / n; neck = .17
    t = np.r_[np.linspace(0, .8, m - 4), .84, .87, .93, 1.]
    r = np.where(t <= .8, np.sin(np.clip(t / .8 * .84 + .02, 0, 1) * np.pi) ** .42, np.interp(t, [.8, .84, .87, .93, 1.], [.7, .30, neck, .27, .36]))
    x = np.interp(t, [0, .06, .8, .87, 1], [-.5, -.485, .34, .39, .52]) * L; P = []
    for q in a:
        k = 1 + (.07 * np.sin(3 * q + f[0] + 5 * t) + .05 * np.sin(5 * q + f[1] - 8 * t) + .04 * np.sin(9 * t + f[2] + 2 * q)) * (t < .85) + .16 * math.cos(q * n / 4) * (t > .8)
        c, s = math.cos(q), math.sin(q); c = math.copysign(abs(c) ** .75, c); s = math.copysign(abs(s) ** .75, s)
        P.append(np.stack([x + .02 * np.sin(2 * q + f[3]), c * r * k * w / 2, s * r * k * h / 2 + .03 * h * np.sin(3 * t + f[4])], -1))
    P = A(P); c0 = P[:, :1].mean(0, keepdims=True) - [[[.004, 0, 0]]]; c1 = P[:, -1:].mean(0, keepdims=True) - [[[.05 * L, 0, 0]]]
    P = np.concatenate([np.repeat(c0, n, 0), P, np.repeat(c1, n, 0)], 1)
    N = np.cross(np.roll(P, -1, 0) - np.roll(P, 1, 0), np.gradient(P, axis=1))
    if ((P - P.mean((0, 1))) * N)[:, 2:-5].sum() < 0: N = -N
    N[:, 0] = [-1, 0, 0]; N[:, -1] = [1, 0, 0]; i = int(np.argmin(abs(t - .87))) + 1; c = P[:, i].mean(0); q = np.linspace(0, 2 * np.pi, 2 + n // 2)[:-1]
    tie = tube(c + np.stack([0 * q, np.cos(q) * neck * w * .56, np.sin(q) * neck * h * .56], 1), .016 * (w / .5), 4, True)
    return sheet(P, unit(N), cu=True), tie


def parcelg(x, y, z):
    """Carton with tape and labels: list of (geometry, material)."""
    out = [(rbox(x, y, z, .012, 1), "card"), (block(.052, y + .002, z + .002, 3), "sack")]
    out.append((quad(min(.18, x * .32), min(.12, y * .3)).move(-x * .25, -y * .18, z / 2 + .0028), "paper"))
    for u, w, a, b in ((X, -Y, x, y), (Y, X, y, x), (-Y, -X, y, x)):
        out.append((quad(min(.17, a * .36), min(.12, z * .42)).frame(w * (b / 2 + .0018) + u * a * .24 + Z * z * .08, u, Z, w), "paper"))
    return out


def bundleg(w, d, h, seed=0):
    """Stack of letters tied with two straps."""
    g = np.random.default_rng(seed); out = []; n = max(4, int(h / .036)); t = h / n
    for i in range(n): out.append((block(w * g.uniform(.94, 1), d * g.uniform(.94, 1), t * .82).rot(Z, g.uniform(-3, 3)).move(g.uniform(-.006, .006), g.uniform(-.006, .006), -h / 2 + t * (i + .5)), "paper"))
    return out + [(block(.03, d + .012, h + .010), "strap"), (block(w + .012, .03, h + .010), "strap")]


def load(M, z0):
    """Towering roof load, its own part with the pivot on the rack."""
    g = np.random.default_rng(11); M.part("load", (0, -1.05, z0)); items = []
    def put(gs, p, yaw=0, tilt=(0, 0)):
        for q, m in gs: items.append([q.rot(Z, yaw).rot(X, tilt[0]).rot(Y, tilt[1]).move(*p), m])
    def bag(L, w, h, sd): a, b = sackg(L, w, h, sd, 11, 8); return [(a, "sack"), (b, "strap")]
    k = 0
    for iy, y in enumerate(np.linspace(-2.36, .26, 5)):              # cartons at the bottom
        for ix, x in enumerate((-.56, 0, .56)):
            h = g.uniform(.34, .48); k += 1
            if (iy, ix) in ((1, 0), (3, 2), (4, 1)): put(bag(.74, .62, .50, k), (x * 1.04, y, .235), 90 + g.uniform(-14, 14))
            else: put(parcelg(g.uniform(.50, .57), g.uniform(.52, .64), h), (x * 1.02, y, h / 2), g.uniform(-5, 5))
    for i, (x, y, yaw, sz) in enumerate([(-.50, -2.18, 80, 1), (.44, -2.22, 170, 1), (0, -1.62, 8, 1.1), (-.60, -1.10, 95, 1), (.56, -1.02, 262, 1.06), (.02, -.62, 188, 1), (-.52, -.12, 100, 1.05), (.46, .02, 5, 1), (.62, -1.72, 90, .9)]):
        put(bag(.92 * sz, .60 * sz, .46 * sz, 40 + i), (x, y, .60 + g.uniform(-.02, .05)), yaw, (g.uniform(-9, 9), g.uniform(-9, 9)))
    for i, (x, y, w, d, h, yaw) in enumerate([(-.38, -2.08, .56, .46, .34, 8), (.30, -2.02, .50, .52, .28, -14), (.36, -1.38, .62, .44, .38, 6), (-.36, -1.36, .48, .60, .30, -9), (-.02, -.78, .60, .50, .36, 17), (.44, -.52, .44, .46, .30, -8), (-.46, -.46, .52, .44, .32, 5), (.05, -.12, .46, .40, .26, 24)]):
        put(parcelg(w, d, h), (x, y, .82 + h / 2 + g.uniform(-.02, .02)), yaw, (g.uniform(-5, 5), g.uniform(-6, 6)))
    for i, (x, y, z, yaw) in enumerate([(-.70, -1.74, .88, 12), (.74, -2.06, .86, 80), (.74, -.92, .92, -10), (-.72, -.80, .90, 95), (-.02, -1.72, 1.12, 30), (.10, .24, .90, 5), (-.10, -2.44, .90, 4), (.62, .28, .56, 86), (-.72, .26, .56, 92)]):
        put(bundleg(.30, .22, .20, i), (x, y, z), yaw, (g.uniform(-8, 8), g.uniform(-8, 8)))
    for i, (x, y, yaw) in enumerate([(-.22, -1.86, 100), (.26, -1.58, 15), (-.24, -1.02, 200), (.24, -.72, 80), (-.05, -.36, 170)]):
        put(bag(.84, .56, .44, 80 + i), (x, y, 1.24 + g.uniform(-.03, .04)), yaw, (g.uniform(-12, 12), g.uniform(-12, 12)))
    put(parcelg(.44, .36, .26), (-.10, -1.42, 1.50), 22, (5, -7)); put(parcelg(.34, .30, .20), (.20, -.98, 1.50), -30, (-6, 8)); put(bundleg(.28, .20, .16, 93), (.02, -1.80, 1.50), 50, (8, 4))
    lean = lambda V: np.c_[V[:, 0] + .17 * (np.maximum(V[:, 2], 0) / 1.6) ** 1.5, V[:, 1] - .07 * (V[:, 2] / 1.6) ** 2, V[:, 2] + z0]
    pts = []; done = []
    for q, m in items: q = warp(q, lean); done.append((q, m)); pts.append(q.V); M.add(q, m, "load")
    P = np.concatenate(pts)

    def loop(sel, a, b, c, lo, hi):                                  # strap pulled tight over everything
        S = P[sel]; hull = shapely.MultiPoint(np.r_[S[:, [a, 2]], [(lo, z0 - .02), (hi, z0 - .02)]]).convex_hull.buffer(.006)
        r = densify(A(hull.exterior.simplify(.02).coords)[:-1], .5); d = unit(np.roll(r, -1, 0) - np.roll(r, 1, 0)); n = np.stack([d[:, 1], -d[:, 0]], 1); n = n * np.sign(((r - r.mean(0)) * n).sum())
        Q = np.zeros((len(r), 3)); N = Q.copy(); Q[:, a], Q[:, 2], Q[:, b] = r[:, 0], r[:, 1], c; N[:, a], N[:, 2] = n[:, 0], n[:, 1]
        M.add(sweep(Q, [(-.026, -.004), (.026, -.004), (.026, .004), (-.026, .004)], N, closed=True), "strap", "load"); return Q, N
    for y in (-2.20, -1.45, -.70, .06):
        Q, N = loop(abs(P[:, 1] - y) < .13, 0, 1, y, -.88, .88); i = int(np.argmin(np.where(Q[:, 0] < 0, abs(Q[:, 2] - z0 - .30), 9)))
        n = N[i]; t = unit(Q[(i + 1) % len(Q)] - Q[i - 1]); M.add(rbox(.10, .075, .03, .008, 1).frame(Q[i] + n * .012, t, np.cross(n, t), n), "chrome", "load")
    for x in (-.30, .34): loop(abs(P[:, 0] - x) < .12, 1, 0, x, -2.66, .60)
    al = join([G(A(q[0].V), q[0].N, q[0].T, q[0].UV, False) for q in done]); tr = BVHTree.FromPolygons(al.V.tolist(), al.T.tolist())
    for i in range(22):                                               # loose letters lying on the pile
        y = [-2.20, -1.45, -.70, .06][i % 4] + g.uniform(-.22, .22); h = tr.ray_cast(Vector((g.uniform(-.75, .80), y, 9)), Vector((0, 0, -1)))
        if h[0] is None or h[1][2] < .75: continue
        n = A(h[1]); t = unit(np.cross(n, unit(A([*g.normal(size=2), 0.])))); M.add(block(.24, .165, .005).frame(A(h[0]) + n * .006, t, np.cross(n, t), n), "paper", "load")


# ----------------------------------------------------------------------- car

CAR_PROF = [(-1.98, .23, .10), (-2.04, .84, .15), (-1.60, 1.45, .22), (-.10, 1.49, .9), (.92, .955, .45), (1.90, .80, .26), (2.05, .24, .16)]
CAR_EDGE = lambda y, z: .06 + .05 * ss(.3, .6, z)


def car_bend(W):
    def f(V):
        x, y, z = V.T; u = np.abs(x / W) ** 2.6
        k = 1 - .245 * np.clip((z - .90) / .59, 0, 1.2) ** 1.15 + .03 * np.sin(np.clip((z - .23) / .75, 0, 1) * np.pi) - .10 * ss(1.0, 2.1, y) - .06 * (1 - ss(-2.1, -1.2, y))
        return np.stack([x * k, y - .26 * u * ss(.7, 1.9, y) + .15 * u * (1 - ss(-1.9, -1.1, y)), z - .03 * (x / W) ** 2 * ss(.95, 1.4, z)], 1)
    return f


def car():
    M = Model("car"); W = .885
    sk = Skin(CAR_PROF, W, CAR_EDGE, car_bend(W), .26, 6, 3, .28)
    ya, yr, R, ra = 1.30, -1.28, .318, .365; ar = [disc(y, R, ra, 24).union(box(y - ra, 0, y + ra, R)) for y in (ya, yr)]
    dr = lambda P, a, m: Polygon(P).difference(a.buffer(m, quad_segs=6)).buffer(-.03, quad_segs=2).buffer(.03, quad_segs=2).simplify(.002)
    fd = dr([(.80, .36), (.80, .90), (.70, .965), (.06, 1.385), (-.36, 1.405), (-.36, .36)], ar[0], .04)
    rd = dr([(-.36, .36), (-.36, 1.405), (-1.02, 1.385), (-1.24, .95), (-1.24, .36)], ar[1], .05)
    fw = rpoly([(.60, .975), (-.02, 1.345), (-.32, 1.36), (-.32, .965)], .03, 2); rw = rpoly([(-.40, .965), (-.40, 1.36), (-.98, 1.335), (-1.40, 1.09), (-1.42, .985)], .03, 2)
    dlo = rpoly([(.68, .945), (-.02, 1.37), (-.32, 1.385), (-.99, 1.362), (-1.46, 1.10), (-1.50, .955)], .03, 2); sill = box(-3, .1, 3, .33)
    for sd in "rl":
        gp = [gapring(w, .004) for w in (fd, rd)]; sk.cut(sd, ar + gp + [fw, rw, dlo, sill])
        for a in ar: sk.label(sd, "arch", a)
        for w in (fw, rw): sk.label(sd, "glass", w)
        sk.label(sd, "seal", dlo)
        for w in gp: sk.label(sd, "gap", w)
        sk.label(sd, "sill", sill)
    ws = rpoly([(-.66, 1.00), (.66, 1.00), (.555, 1.40), (-.555, 1.40)], .05, 3); gr = rpoly([(-.62, .30), (.62, .30), (.50, .47), (-.50, .47)], .03, 2); slot = rr(-.36, .60, .36, .645, .02, 2)
    hl = [rpoly([(s * .40, .635), (s * .79, .735), (s * .80, .66), (s * .46, .575)], .02, 2) for s in (1, -1)]
    chin = box(-.64, .1, .64, .315); sk.cut("f", [ws, ws.buffer(-.02), gr, slot, chin] + hl); sk.label("f", "glass", ws.buffer(-.02)).label("f", "seal", ws).label("f", "grille", gr).label("f", "grille", slot).label("f", "sill", chin)
    for h in hl: sk.label("f", "headl", h)
    hood = gapring(rpoly([(-.70, 1.02), (.70, 1.02), (.60, 1.80), (-.60, 1.80)], .08, 2), .004); sk.cut("t", [hood], .4); sk.label("t", "gap", hood, lim=.4)
    bw = rpoly([(-.60, .975), (.60, .975), (.53, 1.355), (-.53, 1.355)], .06, 3); hatch = gapring(rpoly([(-.655, .56), (.655, .56), (.655, .95), (.60, 1.405), (-.60, 1.405), (-.655, .95)], .05, 2), .004)
    tl = [rpoly([(s * .47, .775), (s * .47, .86), (s * .86, .91), (s * .86, .735)], .02, 2) for s in (1, -1)]; pl = rr(-.29, .60, .29, .73, .02, 2); lb = rpoly([(-.72, .1), (.72, .1), (.62, .41), (-.62, .41)], .03, 2)
    sk.cut("b", [bw, bw.buffer(-.02), hatch, pl, lb] + tl); sk.label("b", "glass", bw.buffer(-.02)).label("b", "seal", bw)
    for t in tl: sk.label("b", "taill", t)
    sk.label("b", "gap", hatch).label("b", "seal", pl).label("b", "sill", lb); clear_arch(sk, (ya, yr), ra, .33)
    sk.emit(M, {"body": "paint", "sill": "black"}, rim=.02, b=.003, fine=False)
    for l, m, o in (("seal", "black", -.003), ("glass", "glass", -.005), ("gap", "black", -.018), ("grille", "black", -.02), ("headl", "head", -.004), ("taill", "tail", .002)): sk.emit(M, {l: m}, rim=0, off=o)
    for y in (ya, yr): arch(M, sk, y, R, ra, .010, .03, "black", .3, 14, .33, .45)
    for sd in "rl":
        for y in (-.20, -1.02): M.add(sk.mount(rbox(.17, .028, .03, .011, 1, (0, 0, .016)), sd, y, .83), "paint")
    for z in (.35, .40): P, N = sk.along("f", [(x, z) for x in np.linspace(-.52, .52, 5)], -.012); M.add(sweep(P, rrect2(.012, .014, .003, 1), N), "rim")
    pp = plate(rr(-.26, -.055, .26, .055, .01, 1), .008, .002, 1); M.add(sk.mount(pp, "b", 0, .665), "plate"); M.add(sk.mount(pp, "f", 0, .52), "plate")
    P, N = sk.along("b", [(x, 1.40) for x in np.linspace(-.52, .52, 7)]); M.add(sweep(P, [(-.02, -.02), (-.025, .07), (-.005, .085), (.04, .05), (.05, -.02)], N, thresh=60), "paint")
    M.add(sk.mount(rbox(.36, .014, .02, .005, 1), "b", 0, 1.372, .055), "brake")
    for s in (1, -1): M.add(sk.mount(plate(rr(-.05, -.012, .05, .012, .01, 1), .006, .002, 1), "b", s * .60, .47), "tail")
    q, _ = sk.on("r", .60, .96); M.both(rbox(.19, .09, .125, .04, 2, (q[0] + .12, .60, 1.00)), "paint")
    M.both(quad(.15, .09).frame((q[0] + .12, .553, 1.00), X, Z, -Y), "chrome"); M.both(rbox(.10, .05, .03, .01, 1, (q[0] + .03, .60, .955)), "black")
    for x in (-.32, .12): q = sk.along("f", [(x + t, 1.025 + .02 * t) for t in np.linspace(-.22, .30, 5)], .008); M.add(sweep(q[0], rrect2(.012, .014, .003, 1), q[1]), "black")
    M.add(G([(-.72, -1.9, .24), (.72, -1.9, .24), (.72, 1.8, .24), (-.72, 1.8, .24)], [-Z] * 4, [(0, 1, 2), (0, 2, 3)]), "black")
    for part, x, y, s in (("wheel_fl", -.765, ya, -1), ("wheel_fr", .765, ya, 1), ("wheel_rl", -.765, yr, -1), ("wheel_rr", .765, yr, 1)): wheel(M, part, (x, y, R), R, .20, s, "alloy", .225, 0)
    M.info = {"wheel_radius": [R], "head": [(s * .62, 1.86, .655) for s in (-1, 1)], "tail": [(s * .67, -1.93, .82) for s in (-1, 1)], "brake": [(0, -1.70, 1.41)]}
    return M


def car_low():
    """The same car for parked traffic: one part, flush panels, simple wheels."""
    M = Model("car_low"); W = .885
    sk = Skin(CAR_PROF, W, CAR_EDGE, car_bend(W), .5, 4, 2, .45)
    ya, yr, R, ra = 1.30, -1.28, .318, .365; ar = [disc(y, R, ra, 12).union(box(y - ra, 0, y + ra, R)) for y in (ya, yr)]; sill = box(-3, .1, 3, .33)
    fw = Polygon([(.60, .975), (-.02, 1.345), (-.32, 1.36), (-.32, .965)]); rw = Polygon([(-.40, .965), (-.40, 1.36), (-.98, 1.335), (-1.38, 1.10), (-1.41, .985)])
    dlo = Polygon([(.68, .945), (-.02, 1.37), (-.32, 1.385), (-.99, 1.362), (-1.46, 1.11), (-1.50, .955)]); gp = [box(x - .005, .33, x + .005, .945) for x in (-.36, .76)] + [box(-1.005, .69, -.995, .945)]
    for sd in "rl":
        sk.cut(sd, ar + gp + [fw, rw, dlo, sill])
        for a in ar: sk.label(sd, "arch", a)
        for w in (fw, rw): sk.label(sd, "glass", w)
        sk.label(sd, "seal", dlo).label(sd, "sill", sill)
        for w in gp: sk.label(sd, "seal", w)
    ws = Polygon([(-.65, 1.00), (.65, 1.00), (.55, 1.40), (-.55, 1.40)]); gr = Polygon([(-.62, .1), (.62, .1), (.62, .30), (.50, .47), (-.50, .47), (-.62, .30)]); slot = box(-.36, .60, .36, .645)
    hl = [Polygon([(s * .40, .635), (s * .79, .735), (s * .80, .66), (s * .46, .575)]) for s in (1, -1)]; tl = [Polygon([(s * .47, .775), (s * .47, .86), (s * .86, .91), (s * .86, .735)]) for s in (1, -1)]
    sk.cut("f", [ws, gr, slot] + hl); sk.label("f", "glass", ws).label("f", "sill", gr).label("f", "seal", slot)
    bw = rpoly([(-.60, .975), (.60, .975), (.53, 1.355), (-.53, 1.355)], .05, 1); lb = Polygon([(-.72, .1), (.72, .1), (.62, .41), (-.62, .41)]); hg = box(-.655, .556, .655, .564)
    sk.cut("b", [bw, bw.buffer(-.02), lb, hg] + tl); sk.label("b", "glass", bw.buffer(-.02)).label("b", "seal", bw).label("b", "sill", lb).label("b", "seal", hg)
    for h in hl: sk.label("f", "headl", h)
    for t in tl: sk.label("b", "taill", t)
    clear_arch(sk, (ya, yr), ra, .33)
    sk.emit(M, {"body": "paint", "sill": "black", "seal": "black", "glass": "glass", "headl": "head", "taill": "tail"}, rim=0)
    for y in (ya, yr): arch(M, sk, y, R, ra, 0, 0, None, .3, 9, .33, .45)
    pp = quad(.52, .11); M.add(sk.mount(pp, "b", 0, .665, .012), "plate"); M.add(sk.mount(pp, "f", 0, .52, .015), "plate")
    P, N = sk.along("b", [(x, 1.40) for x in np.linspace(-.52, .52, 4)]); M.add(sweep(P, [(-.02, -.02), (-.025, .07), (-.005, .085), (.05, -.02)], N, thresh=60), "paint"); M.add(sk.mount(quad(.36, .02), "b", 0, 1.372, .063), "brake")
    q, _ = sk.on("r", .60, .96); M.both(rbox(.19, .09, .125, .035, 1, (q[0] + .11, .60, 1.00)), "paint"); M.both(quad(.13, .08).frame((q[0] + .11, .553, 1.00), X, Z, -Y), "chrome")
    for sd in "rl":
        for y in (-.20, -.97): M.add(sk.mount(block(.17, .028, .026), sd, y, .83, .012), "paint")
    M.add(G([(-.72, -1.9, .24), (.72, -1.9, .24), (.72, 1.8, .24), (-.72, 1.8, .24)], [-Z] * 4, [(0, 1, 2), (0, 2, 3)]), "black")
    for y in (ya, yr):
        t = lathe([(.02, .235), (.086, .235), (.10, .27), (.082, .31), (.06, R), (-.10, R)], 14, 44); r = unit(np.c_[t.V[:, 0] * 0, t.V[:, 1:]])
        if (t.N * (r + X * .3)).sum() < 0: t = G(t.V, -t.N, t.T, t.UV)
        M.both(t.move(.765, y, R), "rubber"); d = orient_x(lathe([(.080, .238), (.070, .215), (.066, .07), (.078, .05), (.080, 0)], 14, 50), 1); M.both(d.move(.765, y, R), "rim")
        H = [G(A([(.0735, r_ * math.cos(b), r_ * math.sin(b)) for r_, b in ((.075, c), (.205, c - .40), (.212, c), (.205, c + .40))]), [X] * 4, [(0, 1, 2), (0, 2, 3)]) for c in np.arange(5) * 2 * math.pi / 5 + math.pi / 2]
        M.both(join(H).move(.765, y, R), "black")
    M.info = {"wheel_radius": [R], "head": [(s * .62, 1.82, .655) for s in (-1, 1)], "tail": [(s * .67, -1.90, .82) for s in (-1, 1)], "brake": [(0, -1.77, 1.372)]}
    return M


# --------------------------------------------------------------- street props

def signal():
    M = Model("signal"); L = 4.6; M.add(zout([(0, 0), (.24, 0), (.24, .06), (.15, .10), (.13, .16), (.13, 1.), (.10, 1.05), (.075, 6.2), (.08, 6.22), (0, 6.26)], 16), "black")
    M.add(tube([(0, 0, 5.85), (1.5, 0, 6.02), (3.2, 0, 6.12), (L + .15, 0, 6.15)], .05, 10, normal=Y), "black"); M.add(tube([(0, 0, 5.2), (1.35, 0, 6.0)], .026, 8), "black")
    heads = [(L, -.14, 5.72), (0, -.24, 3.0)]
    for j, c in enumerate(heads):
        c = A(c, float); M.add(rbox(.34, .20, 1.02, .045, 2).at(c), "black")
        if not j: M.add(plate(rr(-.29, -.64, .29, .64, .08), .015, .004, 2, True).frame(c + [0, .06, 0], X, Z, -Y), "black")
        for i, m in enumerate(("sig_r", "sig_y", "sig_g")):
            p = c + [0, -.10, .32 - .32 * i]; round_lamp(.112, m, M, lambda g: g.copy().frame(p, X, Z, -Y), "black", .22, n=24, depth=.012)
            a = np.radians(np.linspace(-25, 205, 13)); dp = -.20 * np.sin(np.linspace(0, np.pi, 13)) ** .5 - .015; e = A([(math.cos(t), 0, math.sin(t)) for t in a])
            for r, sg in ((.132, 1), (.128, -1)): V = A([p + e * r, p + e * r + np.c_[0 * dp, dp, 0 * dp - .012]]); M.add(sheet(V, A([e * sg] * 2)), "black")
    for z in (2.7, 3.3): M.add(rbox(.05, .16, .05, .01, 1, (0, -.12, z)), "black")
    M.info = {"lamp_centres": [(c[0], c[1] - .13, c[2] + .32 - .32 * i) for c in heads for i in range(3)]}; return M


def parcel():
    M = Model("parcel")
    for g, m in parcelg(.46, .34, .28): M.add(g.move(0, 0, .142), m)
    return M


def sack():
    M = Model("sack"); a, b = sackg(.95, .60, .46, 5, 24, 18); z = -a.V[:, 2].min() - .03
    M.add(warp(a, lambda V: np.c_[V[:, :2], np.where(V[:, 2] + z > .01, V[:, 2] + z, .01 + .1 * (V[:, 2] + z - .01))]), "sack"); M.add(b.move(0, 0, z), "strap"); return M


def bin():
    M = Model("bin"); M.add(zout([(0, .02), (.20, .02), (.21, .05), (.21, .08), (.225, .84), (.25, .86), (.25, .90), (.215, .91)], 28), "black"); M.add(zlathe([(.215, .91), (.205, .60), (0, .60)], 28), "black")
    for i in range(22): M.add(rbox(.014, .036, .70, .005, 1, (.226, 0, .46)).rot(Z, i * 360 / 22), "black")
    M.add(zout([(0, 1.075), (.255, 1.075), (.265, 1.085), (.262, 1.10), (.22, 1.16), (.12, 1.20), (0, 1.21)], 28), "black"); M.add(zout([(.17, 0), (.17, .03)], 20), "black")
    for i in range(3): M.add(rbox(.02, .035, .24, .005, 1, (.225, 0, .99)).rot(Z, i * 120 + 30), "rim")
    M.add(zout([(.236, .70), (.240, .704), (.240, .776), (.236, .78)], 28, 20), "paint2"); return M


def hydrant():
    M = Model("hydrant"); M.add(zout([(0, 0), (.17, 0), (.17, .035), (.155, .045), (.115, .05), (.11, .08), (.105, .50), (.115, .52), (.15, .525), (.15, .56), (.125, .565), (.125, .60), (.11, .66), (.075, .71), (.035, .73), (.035, .775), (0, .78)], 26), "paint")
    for i in range(6): M.add(rbox(.028, .028, .03, .005, 1, (.138, 0, .045)).rot(Z, i * 60), "rim"); M.add(rbox(.022, .022, .06, .005, 1, (.135, 0, .543)).rot(Z, i * 60 + 30), "rim")
    for ax, r, L in ((0, .055, .185), (180, .055, .185), (-90, .075, .20)):
        g = lathe([(.08, r), (L - .05, r), (L - .05, r * 1.28), (L, r * 1.28), (L + .012, r * 1.1), (L + .012, .02), (L + .04, .02), (L + .04, 0)][::-1], 18, 40); M.add(orient_x(g, 1).rot(Z, ax).move(0, 0, .40), "paint2" if ax == -90 else "paint")
    return M


def bench():
    M = Model("bench")
    for i in range(4): M.add(rbox(1.80, .095, .038, .010, 2, (0, -.17 + i * .112, .45)), "wood")
    for i in range(3): M.add(rbox(1.80, .036, .095, .010, 2).rot(X, -12).move(0, .245 + i * .026, .57 + i * .118), "wood")
    for x in (-.72, .72):
        for P, r in (([(x, -.20, 0), (x, -.20, .42), (x, .20, .42), (x, .305, .88)], .08), ([(x, .10, .42), (x, .22, .30), (x, .24, 0)], .1), ([(x, -.20, .40), (x, -.22, .66), (x, .24, .68)], .1)): M.add(sweep(bend(P, r), rrect2(.022, .05, .006, 2)[:, ::-1], X), "black")
        for y in (-.20, .24): M.add(rbox(.09, .11, .014, .004, 1, (x, y, .007)), "black")
    return M


def barrier():
    M = Model("barrier"); L, h = 2.0, .25
    for z in (.88, .50):
        b = rr(-L / 2, -h / 2, L / 2, h / 2, .03); st = unary_union([Polygon([(x, -h), (x + .20, -h), (x + .20 + 2 * h, h), (x + 2 * h, h)]) for x in np.arange(-1.6, 1.4, .40)])
        M.add(plate(b, .03, .006, 2, True).frame((0, .015, z), X, Z, -Y), "paint2"); v, t = fill2(b.buffer(-.007).intersection(st))
        for sd in (1, -1): M.add(G(np.c_[v[:, 0], np.full(len(v), -sd * .0165), v[:, 1] + z], np.tile(-Y * sd, (len(v), 1)), t), "paint")
    for x in (-.82, .82):
        M.add(rbox(.05, .04, 1.05, .008, 1, (x, .037, .555)), "rim"); M.add(rbox(.13, .74, .10, .03, 2, (x, .03, .05)), "rubber"); M.add(rbox(.09, .06, .05, .01, 1, (x, .035, 1.07)), "black"); M.add(rbox(.17, .07, .17, .034, 3, (x, .035, 1.17)), "amber")
    return M


def crown(M, seed, c, rad, n, size, mat):
    """Leaf cards on a cloud of lobes."""
    g = np.random.default_rng(seed); it = []; c, rad = A(c, float), A(rad, float); lob = [(c, rad * .84)] * 3 + [(c + Z * rad * .45, rad * .52)]
    for i in range(11): z = g.uniform(-.55, .75); q = math.sqrt(1 - z * z * .8); lob.append((c + A([math.cos(i * 2.4) * q, math.sin(i * 2.4) * q, z]) * rad * .62, rad * g.uniform(.34, .50)))
    while len(it) < n:
        lc, lr = lob[g.integers(len(lob))]; d = unit(unit(g.normal(size=3)) + [0, 0, .15]); p = lc + d * lr * g.uniform(.72, 1.02); q = (p - c) / rad
        if np.linalg.norm(q) < .55: continue
        t = unit(unit(np.cross(d, unit(g.normal(size=3)))) + d * .35 - Z * .15); w = unit(np.cross(t, d + .5 * unit(g.normal(size=3)))); sz = size * g.uniform(.75, 1.3)
        it.append((p - t * sz / 2, t, w, sz, sz, unit(d * .6 + unit(q) * .8 + Z * .15)))
    leafcards(M, mat, it); return lob


def tree():
    M = Model("tree"); lob = crown(M, 7, (0, 0, 4.75), (2.25, 2.25, 2.2), 1000, .62, "leaves"); T = A([0, 0, 2.3])
    M.add(zout([(.30, 0), (.21, .18), (.17, .6), (.14, 2.1), (.10, 3.2)], 12, 60), "bark")
    for i, (c, r) in enumerate(lob[4:12]): M.add(tube(bend([T + Z * .3 * (i % 3), T * .6 + c * .4 + Z * .25, c], .5, 3), .05, 6), "bark")
    return M


def bush():
    M = Model("bush"); crown(M, 9, (0, 0, .50), (.95, .85, .60), 360, .34, "leaves"); return M


def band(p, z0, z1):
    r = rings(p)[0]; n = unit(r - r.mean(0)); return sheet(A([np.c_[r, np.full(len(r), z)] for z in (z0, z1)]), A([np.c_[n, 0 * n[:, 0]]] * 2), cv=True)


def post():
    M = Model("post"); o = affinity.scale(disc(0, 0, .06, 20), 1, .75); M.add(plate(o, 1.02, .012, 2), "wall"); M.add(band(o.buffer(.002), .70, .92), "black")
    for s in (1, -1): M.add(plate(rr(-.022, -.08, .022, .08, .01), .006, .003).frame((0, -s * .0455, .81), X * s, Z, -Y * s), "head" if s > 0 else "amber")
    M.info = {"reflector": [(0, -.052, .81), (0, .052, .81)]}; return M


def rail():
    M = Model("rail"); pr = [(-.155, .0), (-.15, .02), (-.10, .078), (-.055, .08), (-.02, .012), (.02, .012), (.055, .08), (.10, .078), (.15, .02), (.155, 0)]; pr = pr + [(a, b - .006) for a, b in pr[::-1]]
    M.add(sweep([(0, -2, .60), (0, 0, .60), (0, 2, .60)], pr, X, thresh=50), "rim")
    for y in (-1, 1):
        M.add(sweep([(-.13, y, 0), (-.13, y, .76)], [(-.06, -.05), (-.06, .05), (-.045, .05), (-.045, -.035), (.045, -.035), (.045, .05), (.06, .05), (.06, -.05)], X), "rim"); M.add(rbox(.10, .10, .22, .008, 1, (-.05, y, .60)), "rim"); M.add(rbox(.03, .03, .03, .008, 1, (.015, y, .60)), "chrome")
    M.add(rbox(.012, .05, .09, .003, 1, (.022, 0, .60)), "amber"); return M


def house():
    M = Model("house"); x0, x1, y0, y1, he, hr = -4.5, 4.5, -4., 4., 5.5, 8.3; T = .24
    gar = box(-4.05, -.1, -.65, 3.05); dr = box(1.05, -.1, 2.10, 2.25)
    wf = [(-2.95, 4.35, 1.1, 1.25), (0, 4.35, .95, 1.25), (2.95, 4.35, 1.1, 1.25), (3.35, 1.55, 1.1, 1.25)]; wb = [(-2.8, 4.35, 1.1, 1.25), (0, 4.35, 1.1, 1.25), (2.8, 4.35, 1.1, 1.25), (2.2, 1.5, 1.6, 1.3)]; ws = [(-1.9, 4.35, 1., 1.25), (1.9, 4.35, 1., 1.25), (2.0, 1.55, 1.1, 1.25)]
    sq = lambda w: box(w[0] - w[2] / 2, w[1] - w[3] / 2, w[0] + w[2] / 2, w[1] + w[3] / 2)

    def wall(p, o, u, w, wins):
        o, u, w = A(o, float), A(u, float), A(w, float)
        for q in wins: p = p.difference(sq(q))
        M.add(plate(p, T, .012, 1, grid=1.).frame(o - w * T, u, Z, w), "wall")
        for cx, cz, a, b in wins:
            c = o + u * cx + Z * cz; M.add(quad(a, b).frame(c - w * .15, u, Z, w), "window"); fr = sq((0, 0, a, b)).buffer(.02, join_style=2)
            cr = unary_union([fr.difference(sq((0, 0, a - .12, b - .12))), box(-.022, -b / 2, .022, b / 2), box(-a / 2, b * .12 - .02, a / 2, b * .12 + .02)])
            M.add(plate(cr, .07, .008, 1).frame(c - w * .15, u, Z, w), "paper"); M.add(rbox(a + .22, .16, .05, .012, 1).frame(c - Z * (b / 2 + .04) + w * .04, u, w, Z), "wall")
            for s in (-1, 1):
                h = c + u * s * (a / 2 + .27); M.add(plate(rr(-.24, -b / 2, .24, b / 2, .01, 1), .035, .008, 1).frame(h, u, Z, w), "wood")
                for k in range(7): M.add(block(.36, .05, .02).rot(X, 25).frame(h + Z * ((k - 3) * b * .125) + w * .042, u, Z, w), "wood")
    wall(box(x0 + .012, 0, x1 - .012, he).difference(gar).difference(dr), (0, y0, 0), X, -Y, wf); wall(box(x0 + .012, 0, x1 - .012, he), (0, y1, 0), -X, Y, wb)
    gb = Polygon([(-3.988, 0), (3.988, 0), (3.988, he), (0, hr), (-3.988, he)]); wall(gb, (x1, 0, 0), Y, X, ws); wall(gb, (x0, 0, 0), -Y, -X, ws[:2])
    L = math.hypot(hr - he, 4) + .62; ov = .45; k = 17; o = A([0, 0, hr + .13])
    for s in (-1, 1):
        d = unit(A([0, s * 4, he - hr])); n = unit(A([0, s * (hr - he), 4.])); M.add(rbox(9 + 2 * ov, L, .10, .01, 1).frame(o + d * L / 2 - n * .03, X, d, n), "wood")
        for i in range(k): M.add(rbox(9.04 + 2 * ov, L / k * 1.12, .045, .012, 1).rot(X, 4.).frame(o + d * (L * (i + .5) / k) + n * .055, X, d, n), "roof")    # rows of tiles
        e = o + d * (L + .05) - n * .06; M.add(tube([e - X * (4.5 + ov), e + X * (4.5 + ov)], .065, 10), "black"); x = -s * 4.38
        M.add(tube([(x, s * 4.06, 0), (x, s * 4.06, he - .45), (x, e[1], e[2])], .045, 8), "black")
    M.add(tube([(-4.5 - ov, 0, hr + .20), (4.5 + ov, 0, hr + .20)], .10, 10), "roof"); M.add(rbox(.8, .62, 1.9, .02, 1, (2.6, 1.0, 8.25)), "wall"); M.add(rbox(.94, .76, .10, .02, 1, (2.6, 1., 9.2)), "roof"); M.add(zout([(.13, 9.2), (.12, 9.5), (.09, 9.5)], 14).move(2.6, 1., 0), "roof")
    # garage, open to the front
    gx0, gx1, gy1, gz = -4.24, -.40, 2.9, 3.15; q = [(gx0, .012), (gx1, .012), (gx1, gz), (gx0, gz)]; nn = [(0, 1), (-1, 0), (0, -1), (1, 0)]
    for i in range(4):
        a, b = A(q[i]), A(q[(i + 1) % 4]); P = A([[((a + (b - a) * u)[0], y, (a + (b - a) * u)[1]) for u in np.linspace(0, 1, 7)] for y in np.linspace(y0 + .01, gy1, 10)]); M.add(sheet(P, np.broadcast_to(A([nn[i][0], 0., nn[i][1]]), P.shape)), "inside")
    v, t = fill2(box(gx0, .012, gx1, gz), .6); M.add(G(np.c_[v[:, 0], np.full(len(v), gy1), v[:, 1]], np.tile(-Y, (len(v), 1)), t), "inside")
    v, t = fill2(box(gx0, 0, gx1, gz).difference(gar)); M.add(G(np.c_[v[:, 0], np.full(len(v), y0 + T), v[:, 1]], np.tile(Y, (len(v), 1)), t), "inside")
    M.add(plate(box(-4.18, 0, -.52, 3.18).difference(gar), .06, .012, 1).frame((0, y0, 0), X, Z, -Y), "paper")
    for i in range(4): M.add(rbox(3.36, .56, .035, .01, 1, (-2.35, y0 + .55 + i * .60, 3.08)), "paper")           # door rolled up under the ceiling
    for x in (-3.98, -.72): M.add(rbox(.04, 2.8, .05, .008, 1, (x, y0 + 1.5, 3.09)), "rim")
    M.add(rbox(2.2, .55, .06, .01, 1, (-2.3, 2.6, .92)), "wood")
    for x in (-3.3, -1.3):
        for y in (2.40, 2.80): M.add(rbox(.07, .07, .9, .01, 1, (x, y, .45)), "wood")
    for z in (1.6, 2.1): M.add(rbox(2.6, .30, .035, .008, 1, (-2.3, 2.74, z)), "wood")
    for x, z, w in ((-3.2, 1.62, .4), (-2.6, 1.62, .3), (-1.6, 1.62, .45), (-2.9, 2.12, .5), (-1.9, 2.12, .35), (-2.0, .95, .4)):
        for g, m in parcelg(w, .26, .24): M.add(g.move(x, 2.72, z + .12), m)
    lx, ly = -2.35, -.6; up = .28; M.add(zout([(.02, 2.85), (.02, 2.82), (.06, 2.80), (.17, 2.70), (.165, 2.69), (.05, 2.785)], 20, 60).move(lx, ly, up), "black"); M.add(zout([(0, 2.62), (.04, 2.635), (.055, 2.675), (.04, 2.73), (.02, 2.78)], 12, 80).move(lx, ly, up), "bulb")
    # front door with canopy, lamp and step
    F = lambda g, d=0.: g.frame((0, y0 - d, 0), X, Z, -Y); M.add(F(plate(box(1.05, .12, 2.10, 2.25), .05, .01, 1), -.16), "wood")
    for z in (.55, 1.05): M.add(F(plate(rr(1.20, z - .19, 1.95, z + .19, .01), .02, .01, 1), -.112), "wood")
    M.add(quad(.66, .55).frame((1.575, y0 + .105, 1.72), X, Z, -Y), "window"); M.add(F(plate(box(1.20, 1.40, 1.95, 2.04).difference(box(1.26, 1.46, 1.89, 1.98)).union(box(1.56, 1.42, 1.59, 2.02)), .03, .008, 1), -.112), "paper")
    M.add(F(plate(box(.95, 0, 2.20, 2.35).difference(dr), .05, .01, 1)), "paper"); M.add(rbox(.03, .06, .14, .01, 1, (2.0, y0 + .07, 1.12)), "chrome"); M.add(rbox(1.7, .9, .13, .02, 1, (1.575, y0 - .42, .065)), "wall")
    M.add(rbox(1.8, .85, .06, .015, 1).rot(X, 14).move(1.575, y0 - .40, 2.98), "roof")
    for x in (.80, 2.35): M.add(rbox(.05, .68, .05, .01, 1).rot(X, -40).move(x, y0 - .28, 2.72), "wood")
    M.add(rbox(.10, .05, .14, .01, 1, (1.575, y0 - .02, 2.62)), "black"); M.add(tube([(1.575, y0 - .02, 2.66), (1.575, y0 - .16, 2.70)], .012, 6), "black"); M.add(zout([(.10, 2.64), (.02, 2.71), (0, 2.71)], 14).move(1.575, y0 - .16, 0), "black"); M.add(zout([(0, 2.46), (.05, 2.47), (.065, 2.55), (.05, 2.64)], 14, 80).move(1.575, y0 - .16, 0), "bulb")
    M.info = {"bulb": [(lx, ly, 2.96), (1.575, y0 - .16, 2.55)], "garage": [(-4.05, y0, 0), (-.65, gy1, 3.05)]}; return M


# -------------------------------------------------------------------- sheets

COL = dict(paint=(.75, .10, .06), paint2=(.93, .86, .70), glass=(.01, .013, .016), rubber=(.018, .018, .02), rim=(.55, .56, .58), chrome=(.8, .8, .82), black=(.022, .023, .026),
           tail=(.55, .01, .01), brake=(.75, .02, .02), head=(.9, .9, .85), amber=(.9, .30, .02), plate=(.8, .8, .75), inside=(.42, .42, .40), paper=(.86, .83, .76), card=(.50, .33, .18),
           sack=(.45, .40, .30), strap=(.05, .12, .35), bulb=(1, .85, .6), bark=(.12, .08, .05), needles=(.05, .12, .05), leaves=(.10, .20, .05), wall=(.62, .58, .50), roof=(.22, .10, .07),
           wood=(.28, .17, .09), window=(.9, .7, .4), sig_r=(.8, .02, .02), sig_y=(.8, .5, .02), sig_g=(.02, .6, .2), emblem=(.95, .93, .88), steel=(.4, .4, .42))
VIEWS = {"van": [(200, 12, 1), (180, 5, 1), (90, 6, 1), (35, 10, 1), (0, 6, 1), (0, 80, 1.25), (215, 6, .42, (.6, -2.6, 1.1)), (28, 6, .42, (.5, 2.4, 1.1)), "open"],
         "car_low": [(205, 12, 1), (180, 5, 1), (90, 6, 1), (35, 10, 1), (0, 6, 1), (0, 80, 1.25)],
         "load": [(205, 14, .55, (0, -1, 3.4)), (90, 4, .55, (0, -1, 3.4)), (30, 10, .55, (0, -1, 3.4)), (0, 60, .55, (0, -1, 3.4))],
         "garage": [(180, 2, .5, (-2.3, -4, 1.6)), (195, 4, .42, (1.6, -4, 1.7))],
         "mini": [(205, 12, 1), (180, 5, 1), (90, 6, 1), (35, 10, 1), (0, 6, 1), (0, 80, 1.25), (215, 6, .45, (.4, -1.4, .8)), (28, 6, .45, (.3, 1.2, .8)), "open"],
         "car": [(205, 12, 1), (180, 5, 1), (90, 6, 1), (35, 10, 1), (0, 6, 1), (0, 80, 1)]}


def sheets(names, only=None):
    import bpy
    from PIL import Image
    tmp = os.path.join(OUT, ".sheet"); os.makedirs(tmp, exist_ok=True)
    for name in names:
        d = np.load(os.path.join(OUT, {"load": "van", "garage": "house"}.get(name, name) + ".npz")); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
        sc.render.engine = "CYCLES"; sc.cycles.samples = 12; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 48; sc.render.threads_mode = "FIXED"; sc.render.threads = 2
        sc.render.resolution_x, sc.render.resolution_y = 480, 360; sc.view_settings.view_transform = "AgX"
        w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.55, .65, .8, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .8
        mats = []
        for m in d["mats"]:
            m = str(m); q = bpy.data.materials.new(m); q.use_nodes = True; b = q.node_tree.nodes["Principled BSDF"]; c = COL.get(m, (.5, .5, .5))
            b.inputs["Base Color"].default_value = (*c, 1); b.inputs["Roughness"].default_value = {"paint": .28, "paint2": .3, "glass": .05, "chrome": .12, "rim": .3, "tail": .15, "head": .1}.get(m, .55)
            b.inputs["Metallic"].default_value = 1. if m in ("chrome", "rim") else 0.
            if m in ("bulb", "head", "sig_r", "sig_g"): b.inputs["Emission Color"].default_value = (*c, 1); b.inputs["Emission Strength"].default_value = .8
            if m in ("emblem", "needles", "leaves"):
                yy, xx = np.mgrid[0:128, 0:128] / 127.; im = bpy.data.images.new(m, 128, 128, alpha=True)
                if m == "emblem": al = (np.minimum(np.minimum(xx, 1 - xx) * 1.6, np.minimum(yy, 1 - yy)) < .07) | (abs(yy - (.35 + .55 * abs(2 * xx - 1))) < .045)
                elif m == "needles": al = (abs(xx - .5) < .03) | ((abs(xx - .5) < .5 * (1 - yy) ** .6) & ((((yy - abs(xx - .5) * .7) * 16) % 1) < .55))
                else: al = sum(((xx - a) ** 2 + (yy - b) ** 2 * .6 < .011).astype(int) for a, b in np.random.default_rng(1).uniform(.12, .88, (17, 2))) > 0
                px = np.ones((128, 128, 4)); px[..., 3] = al; im.pixels = px.ravel().tolist(); t = q.node_tree.nodes.new("ShaderNodeTexImage"); t.image = im
                q.node_tree.links.new(t.outputs["Alpha"], b.inputs["Alpha"])
            mats.append(q)
        obs = {}
        for i, pn in enumerate(d["parts"]):
            t = d["tri"][d["part"][d["tri"][:, 0]] == i]
            if not len(t): continue
            u, inv = np.unique(t, return_inverse=True); t = inv.reshape(-1, 3); me = bpy.data.meshes.new(str(pn))
            pv = d["pivot"][i]; me.from_pydata((d["pos"][u] - pv).tolist(), [], t.tolist()); uvl = me.uv_layers.new(); uvl.data.foreach_set("uv", d["uv"][u][t.ravel()].ravel())
            for q in mats: me.materials.append(q)
            me.polygons.foreach_set("material_index", d["mat"][u][t[:, 0]]); me.polygons.foreach_set("use_smooth", np.ones(len(t), bool)); me.update()
            me.normals_split_custom_set_from_vertices(d["nrm"][u].tolist())
            o = bpy.data.objects.new(str(pn), me); o.location = pv; sc.collection.objects.link(o); obs[str(pn)] = o
        me = bpy.data.meshes.new("gr"); s = 60; me.from_pydata([(-s, -s, -.002), (s, -s, -.002), (s, s, -.002), (-s, s, -.002)], [], [(0, 1, 2, 3)]); q = bpy.data.materials.new("gr"); q.use_nodes = True
        q.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.16, .16, .17, 1); me.materials.append(q); sc.collection.objects.link(bpy.data.objects.new("gr", me))
        for ang, e, sz in (((50, 0, 40), 2.6, .08), ((62, 0, 215), 1.4, .3)):
            l = bpy.data.lights.new("s", "SUN"); l.energy = e; l.angle = sz; o = bpy.data.objects.new("s", l); o.rotation_euler = [math.radians(a) for a in ang]; sc.collection.objects.link(o)
        cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co; cam.lens = 60
        lo, hi = d["pos"].min(0), d["pos"].max(0); ctr = (lo + hi) / 2; rad = np.linalg.norm(hi - lo) / 2; fs = []
        vs = VIEWS.get(name, [(205, 12, 1), (90, 5, 1), (35, 20, 1), (0, 5, 1)])
        for k, v in enumerate(vs):
            if only is not None and k not in only: continue
            if v == "open":
                for pn, a in (("door_l", -115), ("door_r", 115)): obs[pn].rotation_euler[2] = math.radians(a)
                v = (190, 9, .8, (0, lo[1] * .7, hi[2] * .45))
            az, el, zoom = v[:3]; c = A(v[3]) if len(v) > 3 else ctr; az, el = math.radians(az), math.radians(el)
            dr = A([math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)]); co.location = c + dr * rad * (3.35 if name in VIEWS else 4.4) * zoom
            co.location[2] = max(co.location[2], .15); co.rotation_euler = (Vector(c) - co.location).to_track_quat("-Z", "Y").to_euler()
            f = os.path.join(tmp, f"{name}{k}.png"); sc.render.filepath = f; bpy.ops.render.render(write_still=True); fs.append(f)
        nc = 3 if len(fs) > 4 else 2 if len(fs) > 1 else 1; nr = -(-len(fs) // nc); S = Image.new("RGB", (480 * nc, 360 * nr))
        for k, f in enumerate(fs): S.paste(Image.open(f).convert("RGB"), (k % nc * 480, k // nc * 360)); os.remove(f)
        S.save(os.path.join(OUT, f"sheet_{name}.png"))


ALL = ["van", "mini", "lamp", "fir", "gantry"] + [n for n in "car car_low signal parcel sack bin hydrant bench barrier tree bush post rail house".split() if n in globals()]


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    names = a or ALL
    only = next(([int(i) for i in x[8:].split(",")] for x in sys.argv if x.startswith("--views=")), None)
    if "--sheet" in sys.argv: sheets(names, only)
    else:
        for n in names:
            m = globals()[n](); big = n in ("house", "gantry", "fir", "tree"); m.save(3. if big else 1.6 if n in ("van", "mini", "car", "car_low") else 1.)
