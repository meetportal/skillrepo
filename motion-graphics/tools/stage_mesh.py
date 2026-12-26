"""Shapes for the stage, in metres, as {pos, nrm, uv, idx}. uv -1 means: no print here."""
import hashlib
import pathlib

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
LIB = ROOT / "out/stage/lib"


def mesh(pos, idx, nrm=None, uv=None, angle=38):
    pos, idx = np.asarray(pos, float), np.asarray(idx, int).reshape(-1, 3)
    if nrm is None:
        return smooth(pos, idx, uv, angle)
    return {"pos": pos, "nrm": np.asarray(nrm, float), "uv": np.full((len(pos), 2), -1.0) if uv is None else np.asarray(uv, float), "idx": idx.ravel()}


def smooth(pos, tri, uv=None, angle=38):
    """normals smoothed over edges flatter than angle degrees"""
    a, b, c = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
    fn = np.cross(b - a, c - a)
    keep = np.linalg.norm(fn, axis=1) > 1e-12
    tri, fn = tri[keep], fn[keep]
    un = fn / np.linalg.norm(fn, axis=1, keepdims=True)
    key = np.round(pos * 1e5).astype(np.int64)
    _, w = np.unique(key, axis=0, return_inverse=True)
    w = w.ravel()[tri].ravel()
    f = np.repeat(np.arange(len(tri)), 3)
    order = np.argsort(w, kind="stable")
    n = np.zeros((len(w), 3))
    cut = np.flatnonzero(np.diff(w[order])) + 1
    ca = np.cos(np.radians(angle))
    for g in np.split(order, cut):
        u = un[f[g]]
        n[g] = ((u @ u.T) > ca).astype(float) @ fn[f[g]]
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
    uv = np.full((len(pos), 2), -1.0) if uv is None else np.asarray(uv, float)
    return {"pos": pos[tri.ravel()], "nrm": n, "uv": uv[tri.ravel()], "idx": np.arange(len(w))}


def weld(m):
    """one vertex where place, normal and print agree: the renderer pays per vertex"""
    k = np.concatenate([np.round(m["pos"] * 2e4), np.round(m["nrm"] * 60), np.round(m["uv"] * 4e3)], 1).astype(np.int32)
    _, first, inv = np.unique(np.ascontiguousarray(k).view([("", k.dtype)] * 8).ravel(), return_index=True, return_inverse=True)
    idx = inv.ravel()[m["idx"]]
    used, idx = np.unique(idx, return_inverse=True)
    first = first[used]
    # order as the triangles use them: kinder to the vertex cache
    seen, order = np.unique(idx, return_index=True)
    rank = np.empty(len(seen), int)
    o = np.argsort(order)
    rank[o] = np.arange(len(o))
    return {"pos": m["pos"][first][o], "nrm": m["nrm"][first][o], "uv": m["uv"][first][o], "idx": rank[idx.ravel()]}


def grid_idx(n, m, flip=False):
    i = np.arange(n - 1)[:, None] * m + np.arange(m - 1)[None]
    i = i.ravel()
    t = np.stack([i, i + m, i + m + 1, i, i + m + 1, i + 1], 1)
    return (t[:, ::-1] if flip else t).reshape(-1, 3)


def move(m, M):
    M = np.asarray(M, float)
    A = M[:3, :3]
    N = np.linalg.inv(A).T
    n = m["nrm"] @ N.T
    r = dict(m)
    r["pos"] = m["pos"] @ A.T + M[:3, 3]
    r["nrm"] = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
    if np.linalg.det(A) < 0:
        r["idx"] = m["idx"].reshape(-1, 3)[:, ::-1].ravel()
    return r


def merge(ms):
    k, idx = 0, []
    for m in ms:
        idx.append(m["idx"] + k)
        k += len(m["pos"])
    return {**{q: np.concatenate([m[q] for m in ms]) for q in ("pos", "nrm", "uv")}, "idx": np.concatenate(idx)}


def box(a, b, c, r=0.02, seg=3, uv_face=None):
    """rounded box around the origin; uv_face '-y', '+z'... gets print coordinates"""
    r = min(r, a / 2 - 1e-4, b / 2 - 1e-4, c / 2 - 1e-4)
    h = np.array([a, b, c]) / 2
    out = []
    for ax in range(3):
        for s in (-1, 1):
            u, v = (ax + 1) % 3, (ax + 2) % 3
            th = np.linspace(0, np.pi / 4, seg + 1)

            def line(q):
                e = h[q] - r + r * np.tan(th)
                return np.concatenate([-e[::-1], e])
            gu, gv = np.meshgrid(line(u), line(v), indexing="ij")
            p = np.zeros(gu.shape + (3,))
            p[..., ax], p[..., u], p[..., v] = s * h[ax], gu, gv
            inner = np.clip(p, -(h - r), h - r)
            d = p - inner
            n = d / np.linalg.norm(d, axis=-1, keepdims=True)
            q = inner + n * r
            uv = np.full(gu.shape + (2,), -1.0)
            name = "-+"[s > 0] + "xyz"[ax]
            if name == uv_face:
                hx, hz = {0: (1, 2), 1: (0, 2), 2: (0, 1)}[ax]
                sx = -1 if name in ("+y", "-x", "-z") else 1
                uv[..., 0], uv[..., 1] = q[..., hx] * sx / (2 * h[hx]) + 0.5, 0.5 - q[..., hz] / (2 * h[hz])
            k = gu.shape[0]
            out.append(mesh(q.reshape(-1, 3), grid_idx(k, gu.shape[1], s < 0), n.reshape(-1, 3), uv.reshape(-1, 2)))
    return merge(out)


def lathe(profile, n=64, angle=38, arc=360.0):
    """a turned part around z: profile is a list of (radius, z)"""
    p = np.asarray(profile, float)
    q = np.roll(p, -1, 0)
    if (p[:, 0] * q[:, 1] - q[:, 0] * p[:, 1]).sum() < 0:      # always outside out, whichever way the profile was written
        p = p[::-1]
    a = np.radians(np.linspace(0, arc, n + 1))
    P = np.stack([p[:, None, 0] * np.cos(a), p[:, None, 0] * np.sin(a), np.repeat(p[:, None, 1], n + 1, 1)], -1)
    return smooth(P.reshape(-1, 3), grid_idx(len(p), n + 1, True), None, angle)


def ball(r=1.0, n=32, top=0.0, bottom=180.0):
    t = np.radians(np.linspace(top, bottom, n))
    a = np.linspace(0, 2 * np.pi, 2 * n + 1)
    N = np.stack([np.sin(t)[:, None] * np.cos(a), np.sin(t)[:, None] * np.sin(a), np.repeat(np.cos(t)[:, None], len(a), 1)], -1).reshape(-1, 3)
    return mesh(N * r, grid_idx(n, 2 * n + 1), N)


def shell(r, thick, bottom=90.0, n=22):
    """an eyelid: half a hollow ball, open below"""
    t = np.radians(np.linspace(0, bottom, n))
    o = [((r + thick) * np.sin(x), (r + thick) * np.cos(x)) for x in t]
    i = [(r * np.sin(x), r * np.cos(x)) for x in t[::-1]]
    return lathe(o + i, 64, 50)


def tube(path, r, n=12, closed=False):
    p = np.asarray(path, float)
    d = np.gradient(p, axis=0) if not closed else np.roll(p, -1, 0) - np.roll(p, 1, 0)
    d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-12
    ref = np.array([0, 1.0, 0]) if abs(d[:, 1]).max() < 0.9 else np.array([0.13, 0.2, 1.0])
    u = np.cross(d, ref)
    u /= np.linalg.norm(u, axis=1, keepdims=True) + 1e-12
    v = np.cross(d, u)
    a = np.linspace(0, 2 * np.pi, n + 1)
    N = (u[:, None] * np.cos(a)[None, :, None] + v[:, None] * np.sin(a)[None, :, None])
    P = p[:, None] + N * r
    k = len(p)
    idx = grid_idx(k, n + 1, True)
    if closed:
        b = (k - 1) * (n + 1) + np.arange(n)
        c = np.arange(n)
        idx = np.concatenate([idx, np.stack([b, c + 1, c, b, b + 1, c + 1], 1).reshape(-1, 3)])
    return mesh(P.reshape(-1, 3), idx, N.reshape(-1, 3))


def sheet(w, h, nx=8, ny=8, thick=0.004, uv=(0, 0, 1, 1), both=False):
    """paper lying in xy, face up (+z); uv = left, top, right, bottom of the print"""
    x, y = np.linspace(-w / 2, w / 2, nx + 1), np.linspace(-h / 2, h / 2, ny + 1)
    X, Y = np.meshgrid(x, y, indexing="ij")
    U = uv[0] + (X / w + 0.5) * (uv[2] - uv[0])
    V = uv[3] - (Y / h + 0.5) * (uv[3] - uv[1])
    P = np.stack([X, Y, np.full_like(X, thick / 2)], -1).reshape(-1, 3)
    N = np.tile([0, 0, 1.0], (len(P), 1))
    T = np.stack([U, V], -1).reshape(-1, 2)
    a = mesh(P, grid_idx(nx + 1, ny + 1), N, T)
    b = mesh(P * [1, 1, -1], grid_idx(nx + 1, ny + 1, True), -N, T * [1, 1] if both else None)
    return merge([a, b])


def envelope(w=1.0, h=0.68, t=0.05, fine=False):
    """face up (+z) with a raised flap; the print covers the whole face, flap included"""
    n = 10 if fine else 5
    x, y = np.linspace(-1, 1, 2 * n + 1), np.linspace(-1, 1, n + 1)
    X, Y = np.meshgrid(x, y, indexing="ij")
    def pil(X, Y):                                       # a filled envelope is a flat pillow
        e = np.minimum(1 - np.abs(X) ** 6, 1 - np.abs(Y) ** 6)
        return np.clip(e, 0, 1) ** 0.5
    Z = 0.004 + (t / 2) * pil(X, Y)
    P = np.stack([X * w / 2, Y * h / 2, Z], -1)
    U = np.stack([X * 0.5 + 0.5, 0.5 - Y * 0.5], -1).reshape(-1, 2)
    top = smooth(P.reshape(-1, 3), grid_idx(2 * n + 1, n + 1), U, 50)
    bot = smooth((P * [1, 1, -1]).reshape(-1, 3), grid_idx(2 * n + 1, n + 1, True), None, 50)
    rim = []
    e = np.concatenate([[(a, -1) for a in x], [(1, b) for b in y], [(a, 1) for a in x[::-1]], [(-1, b) for b in y[::-1]]])
    R = np.stack([np.stack([e[:, 0] * w / 2, e[:, 1] * h / 2, np.full(len(e), s * 0.004)], -1) for s in (-1, 1)])
    rim = smooth(R.reshape(-1, 3), grid_idx(2, len(e), True), None, 50)
    # flap: a triangle with a soft tip that lies on the pillow
    k = 15 if fine else 7
    s, v = np.linspace(0, 1, k), np.linspace(-1, 1, 2 * k + 1)
    S, Q = np.meshgrid(s, v, indexing="ij")
    half = (1 - S ** 1.15) * 0.985 + 0.05 * np.sqrt(np.clip(1 - S ** 2, 0, 1)) * S
    fx, fy = Q * half, 0.99 - S * 1.16
    fz = 0.004 + (t / 2) * pil(fx, fy) + 0.012
    F = np.stack([fx * w / 2, fy * h / 2, fz], -1)
    T = np.stack([fx * 0.5 + 0.5, 0.5 - fy * 0.5], -1).reshape(-1, 2)
    flap = smooth(F.reshape(-1, 3), grid_idx(k, 2 * k + 1), T, 50)
    if flap["nrm"][:, 2].mean() < 0:
        flap["idx"] = flap["idx"].reshape(-1, 3)[:, ::-1].ravel()
        flap["nrm"] = -flap["nrm"]
    edge = np.concatenate([F[:, 0], F[::-1, -1]])
    E = np.stack([edge, edge - [0, 0, 0.014]])
    side = smooth(E.reshape(-1, 3), grid_idx(2, len(edge)), None, 50)
    return merge([top, bot, rim, flap, side])


def curtain(w, h, folds=16, depth=0.16, seed=1, gather=0.0, nz=14, n=None):
    """velvet in xz, folds towards -y; gather 0..1 pulls it together at the height of a tie"""
    rng = np.random.default_rng(seed)
    n = n or folds * 14
    s = np.linspace(0, 1, n)
    ph = np.cumsum(np.interp(s, np.linspace(0, 1, folds + 1), rng.uniform(0.7, 1.3, folds + 1)))
    ph = ph / ph[-1] * folds * 2 * np.pi
    z = np.linspace(0, 1, nz)
    S, Zz = np.meshgrid(s, z, indexing="ij")
    Ph = np.repeat(ph[:, None], nz, 1)
    amp = depth * (0.55 + 0.6 * (1 - Zz)) * (1 + 0.35 * np.sin(Ph * 0.31 + seed))
    g = 1 - gather * np.exp(-((Zz - 0.42) / 0.22) ** 2)
    P = np.stack([(S - 0.5) * w * g + 0.03 * np.sin(Ph * 0.5 + Zz * 4), amp * np.sin(Ph) + 0.35 * amp * np.sin(2 * Ph + 0.8), Zz * h], -1)
    return smooth(P.reshape(-1, 3), grid_idx(n, nz), None, 80)


def arch(hw, h, n=40):
    """the line of an arch: posts of half width hw, a round top, total height h; as points in xz"""
    a = np.linspace(0, np.pi, n)
    k = max(h - hw, 0.1)
    top = np.stack([hw * np.cos(a), np.zeros(n), k + hw * np.sin(a)], -1)
    l = np.linspace(0, k, 10, endpoint=False)
    return np.concatenate([np.stack([np.full(10, hw), np.zeros(10), l], -1), top, np.stack([np.full(10, -hw), np.zeros(10), l[::-1]], -1)])


def along(path, step):
    """points at even distances on a line, with the running length"""
    p = np.asarray(path, float)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
    s = np.arange(step / 2, d[-1], d[-1] / max(round(d[-1] / step), 1))
    return np.stack([np.interp(s, d, p[:, k]) for k in range(3)], -1), s


def band(path, width, depth, r=0.0):
    """a flat band standing on a line in xz: width across the line, depth along y"""
    p = np.asarray(path, float)
    d = np.gradient(p, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    o = np.stack([d[:, 2], np.zeros(len(p)), -d[:, 0]], -1)
    prof = [(-width / 2, -depth / 2 + r), (-width / 2 + r, -depth / 2), (width / 2 - r, -depth / 2), (width / 2, -depth / 2 + r), (width / 2, depth / 2), (-width / 2, depth / 2), (-width / 2, -depth / 2 + r)]
    P = np.stack([p + o * a + np.array([0, b, 0]) for a, b in prof], 1)
    m = smooth(P.reshape(-1, 3), grid_idx(len(p), len(prof)), None, 30)
    c = P.reshape(-1, 3).mean(0)
    # turn the faces outwards when the line runs the other way
    f = m["pos"][:3].mean(0) - p[0]
    if np.dot(m["nrm"][0], f) < 0:
        m["idx"] = m["idx"].reshape(-1, 3)[:, ::-1].ravel()
        m["nrm"] = -m["nrm"]
    return m


def _advance(font, text, size):
    from PIL import ImageFont
    f = ImageFont.truetype(str(LIB / f"{font}.ttf"), 1000)
    cap = f.getbbox("H")
    ch = cap[3] - cap[1]
    xs = [f.getlength(text[:i + 1]) - f.getlength(text[i]) for i in range(len(text))]
    w = f.getlength(text)
    return [x / ch * size for x in xs], w / ch * size


def letter(font, ch, size, depth, bevel=0.03):
    """one letter, standing in xz and facing -y, left bottom at the origin; returns (face, sides). size is the height of a capital"""
    key = hashlib.md5(f"{font}|{ch}|{depth / size:.4f}|{bevel / size:.4f}|5".encode()).hexdigest()[:16]
    f = LIB / "letters" / f"{key}.npz"
    if not f.exists():
        import bpy
        from PIL import ImageFont
        p = ImageFont.truetype(str(LIB / f"{font}.ttf"), 1000)
        cap = p.getbbox("H")
        em = 1000 / (cap[3] - cap[1])
        c = bpy.data.curves.new("t", "FONT")
        c.font = bpy.data.fonts.load(str(LIB / f"{font}.ttf"), check_existing=True)
        c.body, c.size, c.resolution_u = ch, 1.0, 10
        b = bevel / size
        c.extrude, c.bevel_depth, c.bevel_resolution, c.offset = max(depth / size / 2 - b, 0.001), b, 3, -b * 0.75
        o = bpy.data.objects.new("t", c)
        bpy.context.scene.collection.objects.link(o)
        dg = bpy.context.evaluated_depsgraph_get()
        me = o.evaluated_get(dg).to_mesh()
        me.calc_loop_triangles()
        v = np.array([q.co[:] for q in me.vertices])
        t = np.array([q.vertices[:] for q in me.loop_triangles])
        # blender's size is not always the em: scale by the measured height of an H
        c.body, c.bevel_depth, c.extrude, c.offset = "H", 0, 0, 0
        dg = bpy.context.evaluated_depsgraph_get()
        hh = np.array([q.co[1] for q in o.evaluated_get(dg).to_mesh().vertices])
        k = 1 / (hh.max() - hh.min())
        v[:, :2] = v[:, :2] * k
        flat = np.array([x for x in p.getbbox(ch)], float) * em / 1000       # the bevel grows spikes on sharp corners: keep them in the letter
        base = p.getbbox("H")[3] * em / 1000
        v[:, 0] = np.clip(v[:, 0], flat[0] - 0.012, flat[2] + 0.012)
        v[:, 1] = np.clip(v[:, 1], base - flat[3] - 0.012, base - flat[1] + 0.012)
        bpy.data.objects.remove(o)
        v = np.stack([v[:, 0], -v[:, 2], v[:, 1]], -1)
        f.parent.mkdir(parents=True, exist_ok=True)
        np.savez(f, v=v, t=t)
    d = np.load(f)
    m = smooth(d["v"] * size, d["t"], None, 32)
    fr = (m["nrm"].reshape(-1, 3, 3)[:, :, 1] < -0.995).all(1)
    idx = m["idx"].reshape(-1, 3)
    P = m["pos"]
    lo, hi = P.min(0), P.max(0)
    m["uv"] = np.stack([(P[:, 0] - lo[0]) / (hi[0] - lo[0]), 1 - (P[:, 2] - lo[2]) / (hi[2] - lo[2])], -1)
    return {**m, "idx": idx[fr].ravel()}, {**m, "idx": idx[~fr].ravel()}
