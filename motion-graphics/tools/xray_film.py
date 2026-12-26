"""Developer step: x-ray frames, the scan bar over real frames, graphics, grade. Writes out/xray/<id>/frames/f0000.jpg one by one, resumable."""
import argparse
import hashlib
import json
import math
import multiprocessing as mp
import os
import pathlib
import subprocess
import sys
import time

for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "NUMBA_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(k, "1")
import cv2  # noqa: E402
import numpy as np  # noqa: E402

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import xray_core as xc  # noqa: E402
import xray_props as xp  # noqa: E402
import xray_ray as xr  # noqa: E402

cv2.setNumThreads(1)
W, H, FPS = xc.W, xc.H, xc.FPS
CH = {m: i for i, m in enumerate(xc.MATTER)}


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.power(x, 1 / 2.4) - 0.055)


def lin(x):
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


_LUT = lin(np.arange(256) / 255).astype(np.float32)


def draws(f, scene, t, only=None, skip=()):
    """what the ray counter must add up at second t"""
    out = []
    for th in scene.things:
        if not th.xray or not th.visible(t) or th in skip or (only is not None and th not in only):
            continue
        m = th.world(t)
        name, amount, dens = th.tint(t)
        k = (th.prop, id(th.args))
        if k not in _MESH:                                             # reading the cache is slow, do it once
            _MESH[k] = xp.cached(th.prop, th.args, f)
        for p in _MESH[k]:
            solid = p["solid"] >= 0
            w = (p["solid"] if solid else 1.0) * dens
            a = amount if name else 0.0
            out.append(dict(v=p["v"], n=p["n"], t=p["t"], m=m, solid=solid, skin=p["skin"], ch=CH[p["matter"]], w=w * (1 - a), ch2=CH[name] if name else 0, w2=w * a * 0.9))
    return out


_MESH = {}
JIT = [((i * 0.754877666 + 0.13) % 1 - 0.5, (i * 0.569840291 + 0.37) % 1 - 0.5) for i in range(64)]


def looks(f, frame, scene, subs, shutter=0.5, size=(W, H)):
    """how many moments a frame needs: about one for every three pixels the fastest visible thing travels, or its edges show double"""
    if subs < 8 or shutter <= 0:
        return subs
    far = 0.0
    for th in scene.things:
        if th.xray and th.visible(frame / FPS):
            p = []
            for d in (-0.5, 0.5):
                m, c = th.world((frame + d * shutter) / FPS), f.camera(frame, d * shutter)
                p.append([xc.project(c, m[:3, :3] @ q + m[:3, 3]) for q in np.array([[0, 0, 0], [0.12, 0, 0.12], [-0.12, 0, 0.12], [0, 0.28, 0], [0, -0.28, 0]])])
            p = np.array(p)
            ok = (p[:, :, 2] > 0.1).all(0) & (np.abs(p[0, :, 0] - W / 2) < W) & (np.abs(p[0, :, 1] - H / 2) < H)
            if ok.any():
                far = max(far, float(np.linalg.norm(p[1, ok, :2] - p[0, ok, :2], axis=1).max()))
    return int(np.clip(math.ceil(far * size[0] / W / 2.5), subs, 28))


def through(f, s, frame, scene, subs=8, shutter=0.5, plane=None, keep=0, only=None, skip=(), size=(W, H), cam=None):
    """optical depth of the scene in this frame"""
    buf = np.zeros((size[1], size[0], 6), np.float32)
    if cam is None:
        subs = looks(f, frame, scene, subs, shutter, size)
    for i in range(subs):
        off = ((i + 0.5) / subs - 0.5) * shutter
        t = (frame + off) / FPS
        c = cam or f.camera(frame, off)
        b = xc.basis(c)
        ds = draws(f, scene, t, only, skip)
        pl = plane(t) if plane else None
        xr.count(ds, b, c["eye"], size, size[0] / W, JIT[i], pl, keep, near=0.004, buf=buf)
    return np.maximum(buf / subs, 0)


def scan_x(s, t):
    return xc.track(s["scan"], t)


_GRAIN = {}


def grain(frame, w, h):
    """quantum noise: fewer rays, more noise. A few tiles that take turns, soft enough for the encoder"""
    if (w, h) not in _GRAIN:
        rng = np.random.default_rng(7)
        g = []
        for _ in range(6):
            n = cv2.GaussianBlur(rng.standard_normal((h, w)).astype(np.float32), (0, 0), 0.9 * w / W + 0.2)
            g.append(n / n.std())
        col = cv2.GaussianBlur(rng.standard_normal((1, w)).astype(np.float32), (0, 0), 0.8)
        _GRAIN[(w, h)] = (g, col / col.std())
    g, col = _GRAIN[(w, h)]
    return g[frame % 6], col


def lamp(w, h, cx=0.42, cy=0.36, r=0.95):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot((x / w - cx) * w / h, y / h - cy) / r
    return 1 / (1 + (1.15 * d) ** 2.6)


_LAMP = {}


def bloom(img, amount, px=26, over=0.75):
    if amount <= 0:
        return img
    small = cv2.resize(np.maximum(0, img - over), None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(small, (0, 0), px / 4) + 0.6 * cv2.GaussianBlur(small, (0, 0), px)
    return img + amount * cv2.resize(g, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_LINEAR)


def xray_picture(f, s, frame, buf, t):
    """the scanner picture in linear light, white or black mood"""
    h, w = buf.shape[:2]
    buf = xr.crisp(buf, 2.2 * w / W, s.get("crisp", 0.55))
    m = xc.mood(s, t)
    wipe = None
    if 0 < m < 1:                                                       # the operator inverts the picture: it runs across like a scan, never a grey mix
        edge = np.arange(w, dtype=np.float32)[None, :, None] / w * 1.1 - 0.05
        wipe = (m - 0.0, np.clip((m - edge) * w / 6, 0, 1))
        m = wipe[1]
    lo, hi = (np.min(m), np.max(m))
    if (w, h) not in _LAMP:
        _LAMP[(w, h)] = lamp(w, h)
    L = _LAMP[(w, h)][..., None]
    tone = np.array(xc.track(s.get("paper", (0.93, 0.955, 0.97)), t), np.float32)
    g, col = grain(frame, w, h)
    out = 0
    if lo < 1:
        p = xr.positive(buf, tone, s.get("power", 1.0)) * (0.60 + 0.42 * L)
        p = p * (1 + 0.012 * col[..., None]) + (0.003 + 0.009 * np.sqrt(np.clip(p, 0, 1))) * g[..., None] * s.get("noise", 1.0)
        out = out + (1 - m) * p
    if hi > 0:
        n = xr.negative(buf, s.get("power", 1.0) * s.get("glow", 1.0), s.get("base", (0.004, 0.008, 0.014)))
        n = n * (0.72 + 0.45 * L) + 0.006 * L * np.array(s.get("haze", (0.25, 0.55, 1.0)), np.float32)
        n = bloom(n, s.get("bloom", 0.35), 24 * w / W, 0.45)
        n = n * (1 + 0.02 * col[..., None]) + (0.0004 + 0.010 * np.sqrt(np.clip(n, 0, 1))) * g[..., None] * s.get("noise", 1.0)
        out = out + m * n
    if wipe:
        out = bar(out, (wipe[0] + 0.05) / 1.1 * w, 5.0, 0.9, s.get("bar_colour", (0.8, 0.95, 1.0)))
    return np.maximum(out, 0).astype(np.float32)


def real(f, s, a, frame, layer, size):
    """a traced frame in linear light"""
    k = a if s.get("still") else frame
    p = xc.OUT / f.id / "trace" / s["name"] / f"{layer}{k - a:04d}.png"
    img = cv2.imread(str(p))
    if img is None:
        raise RuntimeError(f"missing {p}: run trace")
    if (img.shape[1], img.shape[0]) != size:
        img = cv2.resize(img, size, interpolation=cv2.INTER_AREA if img.shape[1] > size[0] else cv2.INTER_CUBIC)
    img = _LUT[img[:, :, ::-1]]
    if s.get("still") and s.get("lit") and layer in ("full", "clean"):  # a second plate with the lamps of the end of the shot
        g = xc.track(s["lit"], frame / FPS)
        if g > 0:
            img = img * (1 - g) + real(f, s, a, frame, layer + "-lit", size) * g
    return img


def bar(img, x, width=5.0, gain=1.0, colour=(0.75, 0.95, 1.0), lean=0.0, y0=0.0, y1=1.0):
    """the light of the scan bar: a thin core, a halo, a wide breath. x may differ from top to bottom (lean)"""
    h, w = img.shape[:2]
    k = w / W
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    xs = x + lean * (yy - 0.5)
    d = np.abs(np.arange(w, dtype=np.float32)[None] - xs)
    a = np.clip((yy - y0) / 0.02, 0, 1) * np.clip((y1 - yy) / 0.02, 0, 1)
    c = (1.5 * np.exp(-(d / (width * k)) ** 2) + 0.42 * np.exp(-d / (22 * k)) + 0.10 * np.exp(-d / (120 * k))) * a * gain
    return img + c[..., None] * np.array(colour, np.float32)


def grade(img, s, frame, t):
    img = img * xc.track(s.get("exposure", 1.0), t)
    img = img / (1 + np.maximum(0, img - 0.82) * 0.75) if s["kind"] != "xray" else np.minimum(img, 1.0 + 0 * img)
    return srgb(img)


def warped(f, s, a, frame, size, sub=0.0):
    """a frame of a flight through a still world: colours from the two nearest plates, brought to their place by true depth; screens put on by their corners"""
    d = xc.OUT / f.id / "trace" / s["name"]
    keys = sorted(int(p.stem[3:]) for p in d.glob("key[0-9][0-9][0-9][0-9].png"))
    if not keys:
        raise RuntimeError(f"no plates for {s['name']}: run trace")
    n = frame - a
    c = f.camera(frame, sub)
    r, u, fw, k = xc.basis(c)
    z = np.load(d / f"depth{n:04d}.npy")
    c0 = f.camera(frame)                                                 # the depth belongs to the middle of the frame
    b0 = xc.basis(c0)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) + 0.5
    zz = np.minimum(cv2.medianBlur(z, 3), 60.0)
    if sub:                                                              # shifted a little for the blur: good enough within one frame
        mx, my = _to(c, _world(c0, b0, xx, yy, zz), (r, u, fw, k))[:2]
        zz = cv2.remap(zz, 2 * xx - mx - 0.5, 2 * yy - my - 0.5, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
    P = _world(c, (r, u, fw, k), xx, yy, zz)
    lit = xc.track(s["lit"], frame / FPS) if s.get("lit") else 0.0
    num, den = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)
    lo = max([q for q in keys if q <= n], default=keys[0])
    hi = min([q for q in keys if q >= n], default=keys[-1])
    order = list(dict.fromkeys([lo, hi] + sorted(keys, key=lambda q: abs(q - n))))
    for j, q in enumerate(order):
        if j >= 2 and (den < 0.05).sum() < 40:                          # farther plates only fill what both neighbours could not see
            break
        cq = f.camera(a + q)
        px, py, pz = _to(cq, P, xc.basis(cq))
        kz = _plate(d / f"key{q:04d}.npy", None)
        img = _plate(d / f"key{q:04d}.png", 1)
        if lit > 0:
            img = img * (1 - lit) + _plate(d / f"key-lit{q:04d}.png", 1) * lit
        got = cv2.remap(kz, px - 0.5, py - 0.5, cv2.INTER_NEAREST, borderMode=cv2.BORDER_CONSTANT, borderValue=1e3)
        front = cv2.remap(cv2.erode(kz, np.ones((5, 5), np.uint8)), px - 0.5, py - 0.5, cv2.INTER_NEAREST, borderMode=cv2.BORDER_CONSTANT, borderValue=1e3)
        col = cv2.remap(img, px - 0.5, py - 0.5, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        inside = (px > 1) & (px < W - 1) & (py > 1) & (py < H - 1)
        same = np.exp(-((np.minimum(got, 60) - pz) / (0.015 * pz + 0.006)) ** 2)
        clean = np.where(np.minimum(front, 60) < pz * 0.97 - 0.01, 0.004, 1.0)     # next to something nearer the plate has mixed colours
        ok = (same * clean * inside).astype(np.float32)
        if j >= 2:
            ok = ok * (den < 0.05)
        w = ok / (abs(q - n) + 0.35)
        num += col * w[..., None]
        den += w
    hole = (den < 1e-3).astype(np.uint8)
    img = np.maximum(num / np.maximum(den, 1e-6)[..., None], 0).astype(np.float32)
    if hole.any():                                                      # seen by no plate at all: grow it in from the side
        small = (np.clip(img, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)
        fill = (cv2.inpaint(small, cv2.dilate(hole, np.ones((3, 3), np.uint8)), 4, cv2.INPAINT_TELEA) / 255.0).astype(np.float32) ** 2.2
        img = np.where(hole[..., None] > 0, fill, img)
    for name in s["scene"].screens:
        img = _screen(f, s, name, frame, img, c, zz)
    return img if size == (W, H) else cv2.resize(img, size, interpolation=cv2.INTER_AREA)


def _world(c, b, xx, yy, z):
    r, u, fw, k = b
    X, Y = (xx - W / 2) / k, (H / 2 - yy) / k
    return [c["eye"][i] + z * (fw[i] + X * r[i] + Y * u[i]) for i in range(3)]


def _to(c, P, b):
    r, u, fw, k = b
    q = [P[i] - c["eye"][i] for i in range(3)]
    z = sum(q[i] * fw[i] for i in range(3))
    z = np.maximum(z, 1e-3)
    return ((W / 2 + k * sum(q[i] * r[i] for i in range(3)) / z).astype(np.float32), (H / 2 - k * sum(q[i] * u[i] for i in range(3)) / z).astype(np.float32), z.astype(np.float32))


_PL = {}


def _plate(p, colour):
    if p not in _PL:
        if len(_PL) > 14:
            _PL.clear()
        _PL[p] = np.load(p) if colour is None else _LUT[cv2.imread(str(p))[:, :, ::-1]]
    return _PL[p]


def _screen(f, s, name, frame, img, c, z):
    """the picture of a screen on its place: true corners, hidden by what stands in front, a little of the room on the glass"""
    fd = s["scene"].screens[name]
    q = fd.get("corners")                                               # left top, right top, right bottom, left bottom in the world
    pic = _LUT[cv2.imread(str(feed_file(f, s, name, frame)))[:, :, ::-1]]
    h, w = pic.shape[:2]
    dst = np.array([xc.project(c, p) for p in q])
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]) - 0.5, np.float32(dst[:, :2]) - 0.5)
    shrink = np.sqrt(abs(np.linalg.det(M[:2, :2])))
    if shrink < 0.75:
        pic = cv2.GaussianBlur(pic, (0, 0), 0.42 / max(shrink, 0.1))
    on = cv2.warpPerspective(pic, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    m = cv2.warpPerspective(np.ones((h, w), np.float32), M, (W, H), flags=cv2.INTER_LINEAR)
    n = np.cross(np.subtract(q[1], q[0]), np.subtract(q[3], q[0]))
    n = n / np.linalg.norm(n)
    r, u, fw, k = xc.basis(c)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) + 0.5
    X, Y = (xx - W / 2) / k, (H / 2 - yy) / k
    g = sum(n[i] * (fw[i] + X * r[i] + Y * u[i]) for i in range(3))
    zs = (n @ (np.array(q[0]) - c["eye"])) / g
    m = m * cv2.GaussianBlur((z > zs - 0.02).astype(np.float32), (0, 0), 0.6)
    glass = 0.94
    return img * (1 - m[..., None]) + np.maximum(on, 0) * glass * m[..., None]


def cropped(f, s, a, frame, size):
    """still camera: the good empty plate with the moving part laid in, soft at its border"""
    d = xc.OUT / f.id / "trace" / s["name"]
    base = _plate(d / "clean0000.png", 1)
    im = cv2.imread(str(d / f"full{frame - a:04d}.png"))
    if im is None:
        raise RuntimeError(f"missing frame {frame} of {s['name']}: run trace")
    import xray_trace_box
    x0, y0, x1, y1 = xray_trace_box.crop(f, s, frame)
    new = _LUT[im[:, :, ::-1]]
    if new.shape[:2] == (H, W):
        new = new[y0:y1, x0:x1]
    c1 = f.camera(frame)
    keep, f.kicks = f.kicks, []
    c0 = f.camera(frame)
    f.kicks = keep
    if np.abs(c1["look"] - c0["look"]).max() > 1e-6:                     # traced with the blow in the camera: a pure turn, so it can be turned back exactly
        def K(c):
            r, u, fw, k = xc.basis(c)
            return np.array([[k, 0, W / 2], [0, k, H / 2], [0, 0, 1]]) @ np.stack([r, -u, fw])
        full = base.copy()
        got = np.zeros((H, W), np.float32)
        full[y0:y1, x0:x1], got[y0:y1, x0:x1] = new, 1
        M = K(c0) @ np.linalg.inv(K(c1))
        full = cv2.warpPerspective(full, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        q = np.array([[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]], float) @ M.T
        q = q[:, :2] / q[:, 2:]
        lo, hi = np.ceil(np.maximum(q[[0, 1]].min(0)[1], q[[0, 1]].max(0)[1])), np.floor(q[[2, 3]].min(0)[1])
        lf, rt = np.ceil(q[[0, 3]].max(0)[0]), np.floor(q[[1, 2]].min(0)[0])
        x0, y0 = (0 if x0 == 0 else int(max(0, lf))), (0 if y0 == 0 else int(max(0, lo)))
        x1, y1 = (W if x1 == W else int(min(W, rt))), (H if y1 == H else int(min(H, hi)))
        new = full[y0:y1, x0:x1]
    m = np.zeros((H, W), np.float32)
    e = 26
    m[(y0 + e) * (y0 > 0):H if y1 >= H else y1 - e, (x0 + e) * (x0 > 0):W if x1 >= W else x1 - e] = 1
    m = cv2.GaussianBlur(m, (0, 0), 8)[y0:y1, x0:x1, None]
    out = base.copy()
    out[y0:y1, x0:x1] = base[y0:y1, x0:x1] * (1 - m) + new * m
    amp = sum(x * math.exp(-(frame / FPS - t) / dc) * math.sin(47 * (frame / FPS - t) + 0.5) for t, x, dc in f.kicks if a / FPS <= t <= frame / FPS)
    if any(a / FPS <= t for t, _, _ in f.kicks if t < f.shot_at(frame)[2] / FPS):   # the blow reaches the camera; its small zoom holds for the whole shot, or it would blink
        M = np.float32([[1.022, 0, -0.011 * W + 7 * amp], [0, 1.022, -0.011 * H + 13 * amp]])
        out = cv2.warpAffine(out, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    return out if size == (W, H) else cv2.resize(out, size, interpolation=cv2.INTER_AREA)


def feed_file(f, s, name, frame):
    """the picture a screen shows in this frame, developed when it is asked for"""
    fd = s["scene"].screens[name]
    out = xc.OUT / f.id / "feed" / f"{s['name']}-{name}-{frame:04d}.jpg"
    if not out.exists():
        out.parent.mkdir(parents=True, exist_ok=True)
        t = frame / FPS
        a, b = fd.get("cam_from", s["at"]), fd.get("cam_to", s["at"] + 1)
        cam = fd["cam"].at((t - a) / max(1e-6, b - a), t)
        pl = (lambda q: ((1, 0, 0), scan_x(fd, q))) if fd.get("scan") else None
        buf = through(f, fd, frame, fd["scene"], 4, 0.5, pl, fd.get("keep", -1) if pl else 0, size=fd["size"], cam=cam)
        img = grade(xray_picture(f, fd, frame, buf, t), fd, frame, t)
        cv2.imwrite(str(out), (np.clip(img, 0, 1)[:, :, ::-1] * 255 + 0.5).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 96])
    return out


def _feed(job):
    k, i, name = job
    feed_file(_F, _F.shots[k], name, i)


def frame_image(f, frame, subs=8, size=(W, H)):
    s, a, b = f.shot_at(frame)
    t = frame / FPS
    kind, sc = s["kind"], s["scene"]
    if kind == "xray":
        pl = None
        keep = 0
        if s.get("scan"):
            keep = s.get("keep", -1)
            pl = lambda q: ((1, 0, 0), scan_x(s, q))  # noqa: E731
        buf = through(f, s, frame, sc, subs, s.get("shutter", 0.5), pl, keep, size=size)
        img = xray_picture(f, s, frame, buf, t)
        if s.get("sweep"):                                              # the bar passes once more and changes nothing: a last look
            sw = xc.track(s["sweep"], t)
            x0, x1 = (xc.project(f.camera(frame), (sw, s.get("front", 0.0), z))[0] * size[0] / W for z in (0.0, 0.6))
            if -200 < x0 < size[0] + 200:
                near = np.exp(-np.abs(np.arange(size[0], dtype=np.float32) - (x0 + x1) / 2) / (70 * size[0] / W))[None, :, None]
                img = bar(img * (1 - 0.22 * near), (x0 + x1) / 2, 5.0, 0.9, s.get("bar_colour", (0.55, 0.85, 1.0)))
        if s.get("scan"):
            x0 = xc.project(f.camera(frame), (scan_x(s, t), s.get("front", 0.0), 0.0))[0]
            x1 = xc.project(f.camera(frame), (scan_x(s, t), s.get("front", 0.0), 0.5))[0]
            if -100 < x0 < W + 100:
                img = img * 0.96
                img = bar(np.minimum(img, 0.90 + 0 * img) if xc.mood(s, t) < 0.5 else img, (x0 + x1) / 2 * size[0] / W, 5.0, 0.8 * xc.track(s.get("bar", 1.0), t), s.get("bar_colour", (0.55, 0.85, 1.0)), 0.0)
    elif kind == "trace":
        if s.get("plates"):
            img = sum(warped(f, s, a, frame, size, q) for q in (-0.17, 0.0, 0.17)) / 3 if s.get("blur", True) and subs > 4 else warped(f, s, a, frame, size)
        elif s.get("crop"):
            img = cropped(f, s, a, frame, size)
        else:
            img = real(f, s, a, frame, "full", size)
    else:                                                               # split: the real thing on one side of the bar, its inside on the other
        full = real(f, s, a, frame, "full", size)
        keep = s.get("keep", -1)
        c = f.camera(frame)
        if s.get("ghost"):                                              # the thing alone turns to glass, the place stays: only for dark, calm places
            clean = real(f, s, a, frame, "clean", size)
            who = [k for th in s["inside"] for k in sc.kids(th)]
            buf = xr.crisp(through(f, s, frame, sc, subs, 0.5, None, 0, only=who, size=size), 2.2 * size[0] / W, 0.55)
            power = s.get("power", 1.0)
            ray = clean * np.exp(-0.75 * buf.sum(2, keepdims=True) * power) * 0.6 + bloom(xr.negative(buf, power, (0, 0, 0)), 0.3, 24 * size[0] / W, 0.45)
        else:                                                           # the scanned side is the scanner's own picture
            ray = xray_picture(f, s, frame, through(f, s, frame, sc, subs, 0.5, size=size), t)
        sx = scan_x(s, t)
        front = s.get("front", -0.14)
        p0, p1 = xc.project(c, (sx, front, s.get("z", (0.0, 0.8))[0])), xc.project(c, (sx, front, s.get("z", (0.0, 0.8))[1]))
        k = size[0] / W
        yy = np.arange(size[1], dtype=np.float32) / k
        xs = p0[0] + (p1[0] - p0[0]) * (yy - p0[1]) / (p1[1] - p0[1] + 1e-9)
        side = (np.arange(size[0], dtype=np.float32)[None] / k - xs[:, None]) * keep
        mask = np.clip(side / 3 + 0.5, 0, 1)[..., None]
        img = full * (1 - mask) + ray * mask
        g = xc.track(s.get("bar", 1.0), t)
        if g > 0:
            on = np.clip(full.mean(2, keepdims=True) * 3, 0.15, 1)      # the bar lights what it passes
            d = np.abs(side)[..., None]
            img = img + full * (np.exp(-d / 60) * 1.8 * g) * (1 - mask) * on
            if xc.mood(s, t) < 0.5:                                     # the white side dims a little next to the bar, or nobody sees the bar
                img = img * (1 - 0.16 * np.exp(-d / 34) * mask * g)
            lean = (xs[-1] - xs[0]) * k
            img = bar(img, float(xs[len(xs) // 2]) * k, 4.5, g, s.get("bar_colour", (0.75, 0.95, 1.0)), lean)
    if s["kind"] != "xray":
        gr = grain(frame, *size)[0]
        img = np.maximum(0, img + (0.0002 + 0.0045 * np.sqrt(np.clip(img, 0, 1))) * gr[..., None])
    hook = getattr(f, "develop", None)                                  # a film may add its own last touch
    if hook:
        img = hook(f, s, frame, img)
    out = grade(img, s, frame, t)
    return (np.clip(out, 0, 1)[:, :, ::-1] * 255 + 0.5).astype(np.uint8)


_F = None


def _init(fid):
    global _F
    _F = xc.load(fid)


def _one(job):
    i, dst, subs, size, q = job
    t0 = time.time()
    img = frame_image(_F, i, subs, size)
    tmp = str(dst) + ".part.jpg"
    cv2.imwrite(tmp, img, [cv2.IMWRITE_JPEG_QUALITY, q, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
    os.replace(tmp, dst)
    return i, time.time() - t0


def warm(f):
    """build every prop once, in this process (Blender)"""
    for sc in f.scenes.values():
        for th in sc.things:
            if th.xray:
                xp.cached(th.prop, th.args, f)


def main():
    ap = argparse.ArgumentParser(description="Develop an x-ray film")
    ap.add_argument("id")
    ap.add_argument("--frames", help="0,45,90-99,120-200:10")
    ap.add_argument("--shot", help="only this shot")
    ap.add_argument("--out", help="folder for stills")
    ap.add_argument("--scale", type=float, default=1.0)
    ap.add_argument("--subs", type=int, default=8)
    ap.add_argument("--jobs", type=int, default=4)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--feeds", action="store_true", help="develop the pictures of all screens first (before the real shots are traced)")
    ap.add_argument("--video", action="store_true", help="write raw.mp4 from all frames")
    a = ap.parse_args()
    f = xc.load(a.id)
    n = round(f.duration * FPS)
    fr = xc.frames_arg(a.frames, n)
    if a.shot:
        s0 = [(x, y) for s, x, y in f.spans() if s["name"] in a.shot.split(",")]
        fr = [i for i in fr if any(x <= i < y for x, y in s0)]
    dst = pathlib.Path(a.out) if a.out else xc.OUT / a.id / "frames"
    dst.mkdir(parents=True, exist_ok=True)
    warm(f)
    if a.feeds:
        jobs = [(k, i, name) for k, (s, x, y) in enumerate(f.spans()) if s["kind"] != "xray" for name in s["scene"].screens for i in range(x, y) if i in set(fr)]
        with mp.get_context("spawn").Pool(a.jobs, _init, (a.id,)) as pool:
            for _ in pool.imap_unordered(_feed, jobs):
                pass
        print(len(jobs), "screen pictures")
        return
    size = (int(W * a.scale) // 2 * 2, int(H * a.scale) // 2 * 2)
    jobs = [(i, dst / f"f{i:04d}.jpg", a.subs, size, 97) for i in fr if a.force or a.out or not (dst / f"f{i:04d}.jpg").exists()]
    t0 = time.time()
    if jobs:
        with mp.get_context("spawn").Pool(min(a.jobs, len(jobs)), _init, (a.id,)) as pool:
            tot = 0
            for k, (i, sec) in enumerate(pool.imap_unordered(_one, jobs)):
                tot += sec
                if k % 25 == 0 or a.out:
                    print(f"frame {i} {sec:.1f}s", flush=True)
        print(f"{len(jobs)} frames in {time.time() - t0:.0f} s, {tot / len(jobs):.1f} s each on one core")
    if a.video:
        raw = xc.OUT / a.id / "raw.mp4"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", "30", "-i", str(dst / "f%04d.jpg"), "-c:v", "libx264", "-preset", "fast", "-crf", "10", "-pix_fmt", "yuv444p",
                        "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709", str(raw)], check=True)
        print(raw)


if __name__ == "__main__":
    main()
