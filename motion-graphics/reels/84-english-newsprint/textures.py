import os
import subprocess
import sys

import numpy as np

OUT = sys.argv[1]
TMP = os.path.join(OUT, "_raw")
os.makedirs(TMP, exist_ok=True)
rng = np.random.default_rng(84)


def save(name, arr, alpha=None):
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    h, w = arr.shape[:2]
    if arr.ndim == 2:
        arr = np.stack([arr] * 3, -1)
    if alpha is not None:
        a = np.clip(alpha, 0, 255).astype(np.uint8)
        data = np.concatenate([arr, a[..., None]], -1)
        fmt = "rgba"
    else:
        data = arr
        fmt = "rgb24"
    raw = os.path.join(TMP, name + ".raw")
    data.tofile(raw)
    dst = os.path.join(OUT, name)
    args = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", fmt, "-s", f"{w}x{h}", "-i", raw]
    if name.endswith(".jpg"):
        args += ["-q:v", "2", "-pix_fmt", "yuvj444p"]
    else:
        args += ["-pix_fmt", "rgba" if alpha is not None else "rgb24"]
    subprocess.run(args + [dst], check=True)
    os.remove(raw)


def freq(h, w):
    fy = np.fft.fftfreq(h)[:, None]
    fx = np.fft.fftfreq(w)[None, :]
    return fy, fx


def blur(img, sigma):
    h, w = img.shape
    fy, fx = freq(h, w)
    k = np.exp(-2 * (np.pi * sigma) ** 2 * (fx**2 + fy**2))
    return np.real(np.fft.ifft2(np.fft.fft2(img) * k))


def band(h, w, sigma, seed):
    r = np.random.default_rng(seed)
    n = blur(r.standard_normal((h, w)), sigma)
    return n / (n.std() + 1e-9)


def streaks(h, w, along, across, angle, seed):
    r = np.random.default_rng(seed)
    fy, fx = freq(h, w)
    c, s = np.cos(angle), np.sin(angle)
    u = fx * c + fy * s
    v = -fx * s + fy * c
    k = np.exp(-2 * np.pi**2 * ((u * along) ** 2 + (v * across) ** 2))
    n = np.real(np.fft.ifft2(np.fft.fft2(r.standard_normal((h, w))) * k))
    return n / (n.std() + 1e-9)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def paper():
    s = 1024
    lum = np.ones((s, s))
    lum += band(s, s, 90, 1) * 0.022 + band(s, s, 22, 2) * 0.014 + band(s, s, 3, 3) * 0.012 + band(s, s, 0.8, 4) * 0.018
    for k in range(7):
        st = streaks(s, s, 26, 0.9, rng.uniform(0, np.pi), 10 + k)
        lum -= np.clip(st - 2.6, 0, None) * 0.05
        lum += np.clip(-st - 2.8, 0, None) * 0.03
    specks = (rng.random((s, s)) > 0.99993).astype(float)
    lum -= np.clip(blur(specks, 0.8) * 3, 0, 0.18)
    base = np.array([238, 231, 214], float)
    save("paper.jpg", base[None, None, :] * lum[..., None])


def ink():
    s = 512
    cover = 0.93 + band(s, s, 14, 21) * 0.035 + band(s, s, 2.2, 22) * 0.03
    voids = band(s, s, 1.1, 23)
    cover -= smooth(2.1, 2.9, voids) * 0.55
    grain = band(s, s, 0.6, 24)
    cover -= smooth(1.6, 2.6, grain) * 0.25
    a = np.clip(cover, 0, 1) * 255
    save("ink.png", np.full((s, s), 255.0), a)


def stamp():
    s = 512
    c = 0.8 + band(s, s, 18, 31) * 0.18 + band(s, s, 4, 32) * 0.12
    holes = band(s, s, 2.4, 33)
    c -= smooth(1.0, 2.2, holes) * 0.9
    c -= smooth(1.3, 2.4, band(s, s, 0.8, 34)) * 0.5
    st = streaks(s, s, 60, 1.5, 0.15, 35)
    c -= smooth(1.4, 2.6, st) * 0.4
    a = np.clip(c, 0, 1) * 255
    save("stamp.png", np.full((s, s), 255.0), a)


def wood():
    s = 1024
    y, x = np.mgrid[0:s, 0:s] / s
    plank = np.floor(y * 4)
    v = y * 4 - plank
    pid = np.sin(plank * 12.9898) * 43758.5453
    pid = pid - np.floor(pid)
    warp = band(s, s, 60, 41) * 0.06 + band(s, s, 14, 42) * 0.015
    ring = np.sin((v * 3.2 + warp * 9 + pid * 7 + x * 0.6) * np.pi * 2) * 0.5 + 0.5
    fine = streaks(s, s, 90, 0.7, 0.0, 43)
    seam = smooth(0.0, 0.012, np.minimum(v, 1 - v))
    t = (0.86 + pid * 0.1 + ring * 0.07 + fine * 0.035 + band(s, s, 40, 44) * 0.03) * (0.55 + 0.45 * seam)
    col = np.array([198, 150, 104], float)
    save("wood.jpg", col[None, None, :] * t[..., None])


def light():
    w, h = 1100, 900
    y, x = np.mgrid[0:h, 0:w].astype(float)
    u = x + (y - 450) * 0.42
    lit = smooth(120, 260, u) * (1 - smooth(980, 1120, u)) * smooth(-40, 120, y) * (1 - smooth(820, 960, y))
    bar_v = np.exp(-(((u - 560) / 22) ** 2))
    bar_h = np.exp(-(((y - 430 + (x - 550) * 0.08) / 20) ** 2))
    m = lit * (1 - 0.55 * np.maximum(bar_v, bar_h))
    m = blur(m, 22)
    m = np.clip(m, 0, 1)
    grad = 1 - smooth(0, 1400, x + y) * 0.08
    val = (0.76 + 0.24 * m) * grad
    warm = np.stack([val * 255, val * 250, val * 241 + (1 - m) * 6], -1)
    save("light.png", warm)


def shade():
    w, h = 600, 1100
    y, x = np.mgrid[0:h, 0:w].astype(float)
    g = band(h, w, 70, 51) * 0.06 + band(h, w, 26, 52) * 0.03
    fold = h / 2 + np.sin(x / w * 3.1) * 3
    d = y - fold
    g += -0.22 * np.exp(-((d / 2.2) ** 2)) + 0.12 * np.exp(-(((d - 6) / 6) ** 2)) - 0.06 * np.exp(-(((d + 16) / 22) ** 2))
    g += 0.05 * (1 - smooth(0, 160, x)) * np.sin(y / 60) * 0
    val = 128 + g * 255
    save("shade.png", val)


def normals(height, strength):
    gy, gx = np.gradient(height)
    nx, ny, nz = -gx * strength, -gy * strength, np.ones_like(height)
    l = np.sqrt(nx**2 + ny**2 + nz**2)
    return nx / l, ny / l, nz / l


LIGHT = np.array([-0.45, -0.55, 0.7])
LIGHT = LIGHT / np.linalg.norm(LIGHT)
HALF = LIGHT + np.array([0, 0, 1.0])
HALF = HALF / np.linalg.norm(HALF)


def lit(nx, ny, nz, albedo, spec=0.0, power=40, amb=0.42):
    d = np.clip(nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2], 0, 1)
    sp = np.clip(nx * HALF[0] + ny * HALF[1] + nz * HALF[2], 0, 1) ** power * spec
    return albedo * (amb + (1 - amb) * d)[..., None] + sp[..., None] * 255


def cup():
    s = 1000
    y, x = (np.mgrid[0:s, 0:s] - s / 2) / (s / 2)
    r = np.hypot(x, y)
    rs, rco, rci, rcf = 0.82, 0.5, 0.455, 0.445
    hs = np.where(r < rs, 0.02 + 0.07 * smooth(0.5, 0.78, r) - 0.07 * smooth(0.78, rs, r), 0)
    hs += np.where(r < 0.36, 0.0, 0) + 0.015 * smooth(0.34, 0.38, r) * (r < 0.5)
    nx, ny, nz = normals(hs * 120, 1.0)
    white = np.array([246, 244, 240], float)
    sauce = lit(nx, ny, nz, np.broadcast_to(white, (s, s, 3)), 0.45, 60, 0.55)
    ha = 0.42
    hu = x * np.cos(ha) + y * np.sin(ha)
    hv = -x * np.sin(ha) + y * np.cos(ha)
    handle = (hu > rco - 0.03) & (hu < 0.7) & (np.abs(hv) < 0.055 * (1 - 0.25 * smooth(0.5, 0.7, hu)))
    hw = 0.055 * (1 - 0.25 * smooth(0.5, 0.7, hu))
    hn = np.clip(hv / hw, -1, 1)
    tip = smooth(0.62, 0.7, hu)
    hz = np.sqrt(np.clip(1 - hn**2, 0, 1)) * (1 - tip * 0.6)
    hnx = np.where(handle, -np.sin(ha) * hn + np.cos(ha) * tip * 0.8, 0)
    hny = np.where(handle, np.cos(ha) * hn + np.sin(ha) * tip * 0.8, 0)
    hcol = lit(hnx, hny, np.where(handle, np.maximum(hz, 0.2), 1), np.broadcast_to(white, (s, s, 3)), 0.8, 50, 0.5)
    wall = (r >= rci) & (r < rco)
    t = (r - rci) / (rco - rci)
    wn = (t - 0.5) * 2
    wz = np.sqrt(np.clip(1 - wn**2, 0, 1))
    wcol = lit(x / (r + 1e-6) * wn, y / (r + 1e-6) * wn, wz, np.broadcast_to(white, (s, s, 3)), 1.0, 80, 0.55)
    coffee = r < rci
    crema = 0.5 + 0.5 * band(s, s, 6, 61) * 0.5 + 0.25 * band(s, s, 1.5, 62)
    edge = smooth(0.25, rci, r)
    cc = np.array([62, 36, 20], float)[None, None, :] * (1 - edge[..., None] * 0.2)
    cr = np.array([168, 116, 70], float)[None, None, :]
    mix = np.clip(edge * 0.75 * (0.6 + 0.4 * crema) + smooth(0.0, 0.1, 0.06 - np.hypot(x + 0.05, y + 0.02)) * 0.7 * crema, 0, 1)
    ccol = cc * (1 - mix[..., None]) + cr * mix[..., None]
    ccol = ccol * (1 - 0.35 * smooth(rci - 0.06, rci, r))[..., None]
    refl = smooth(0.18, 0.05, np.hypot((x + 0.16) / 1.3, (y + 0.2) / 0.8)) * 0.55
    ccol = ccol + refl[..., None] * np.array([255, 248, 236])[None, None, :] * 0.6
    sh_cup = (np.hypot(x - 0.13, y - 0.16) < rco).astype(float)
    sh_cup = blur(sh_cup, 18) * (r < rs)
    out = sauce * (1 - 0.42 * sh_cup)[..., None]
    sh_h = blur(((hu - 0.09 * np.cos(ha) > rco) & (hu < 0.78) & (np.abs(hv - 0.05) < 0.05)).astype(float), 8)
    out = out * (1 - 0.3 * sh_h * (r < rs) * (~handle))[..., None]
    out = np.where(handle[..., None], hcol, out)
    out = np.where(wall[..., None], wcol, out)
    out = np.where(coffee[..., None], ccol, out)
    body = (r < rs) | handle
    shadow = blur(((np.hypot(x - 0.12, y - 0.15) < rs) | (np.hypot(x - 0.2, y - 0.24) < rco)).astype(float), 26)
    a = np.where(body, 1.0, 0.0)
    soft = smooth(rs, rs - 0.006, r)
    a = np.maximum(np.where(handle, 1.0, soft), 0)
    sa = shadow * 0.55 * (1 - a)
    rgb = out * a[..., None] + np.array([20, 14, 10])[None, None, :] * (1 - a[..., None])
    alpha = np.clip(a + sa, 0, 1)
    rgb = np.where(alpha[..., None] > 0, (out * a[..., None] + np.array([28, 20, 14])[None, None, :] * sa[..., None]) / np.maximum(alpha, 1e-6)[..., None], 0)
    save("cup.png", rgb, alpha * 255)


def napkin():
    s = 900
    y, x = (np.mgrid[0:s, 0:s] - s / 2) / (s / 2)
    ang = np.arctan2(y, x)
    rr = 0.62 + 0.08 * np.sin(ang * 3 + 1) + 0.05 * np.sin(ang * 5 + 2) + 0.03 * np.sin(ang * 9)
    r = np.hypot(x, y)
    rr = rr + band(s, s, 12, 71) * 0.01
    inside = smooth(0.012, -0.012, r - rr)
    r2 = np.random.default_rng(85)
    h = np.zeros((s, s))
    for k in range(56):
        p = r2.uniform(-0.6, 0.6, 2)
        t = r2.uniform(0, np.pi)
        a_ = 0.9 * (0.95**k)
        d = (x - p[0]) * np.cos(t) + (y - p[1]) * np.sin(t)
        h += -np.abs(d) * a_ * r2.choice([-1, 1]) * 1.6
    h += band(s, s, 40, 88) * 0.004
    dome = np.clip(1 - (r / rr) ** 2, 0, 1) ** 0.6
    h = h * 0.5 + dome * 0.5
    h = h * inside
    nx, ny, nz = normals(h * 260, 1.0)
    ao = np.clip(1 - (blur(h, 10) - h) * 0.6, 0.6, 1.1)
    alb = np.array([247, 245, 241], float)
    col = lit(nx, ny, nz, np.broadcast_to(alb, (s, s, 3)), 0.05, 12, 0.6) * ao[..., None]
    sh = blur(smooth(0.012, -0.012, np.hypot(x - 0.06, y - 0.08) - rr), 20)
    sa = sh * 0.5 * (1 - inside)
    alpha = np.clip(inside + sa, 0, 1)
    rgb = np.where(alpha[..., None] > 0, (col * inside[..., None] + np.array([28, 20, 14])[None, None, :] * sa[..., None]) / np.maximum(alpha, 1e-6)[..., None], 0)
    save("napkin.png", rgb, alpha * 255)


def halftone(gray, pitch, scale, angle, ink_rgb, name, gamma=1.0):
    h, w = gray.shape
    H, W = h * scale, w * scale
    yy, xx = np.mgrid[0:H, 0:W].astype(float) / scale
    c, s_ = np.cos(angle), np.sin(angle)
    u = (xx * c + yy * s_) / pitch
    v = (-xx * s_ + yy * c) / pitch
    cu, cv = np.round(u), np.round(v)
    cx = (cu * c - cv * s_) * pitch
    cy = (cu * s_ + cv * c) * pitch
    g = blur(gray, pitch * 0.45)
    gi = g[np.clip(cy.astype(int), 0, h - 1), np.clip(cx.astype(int), 0, w - 1)]
    darkness = np.clip(1 - gi, 0, 1) ** gamma
    radius = np.sqrt(darkness / np.pi) * pitch * 1.02
    d = np.hypot(u - cu, v - cv) * pitch
    a = np.clip((radius - d) * scale + 0.5, 0, 1)
    rgb = np.broadcast_to(np.array(ink_rgb, float), (H, W, 3))
    save(name, rgb, a * 255)


def envelope_photo():
    w, h = 1100, 680
    y, x = np.mgrid[0:h, 0:w].astype(float)
    boards = np.floor((x + 30 * np.sin(y / 300)) / 150)
    fl = 0.3 + 0.05 * np.sin(boards * 7.1) + 0.04 * streaks(h, w, 1.0, 60, np.pi / 2, 91)
    mat = (np.abs(x - 560) < 380) & (np.abs(y - 380) < 230)
    coir = 0.42 + 0.08 * streaks(h, w, 3, 0.6, 0.3, 92) + 0.06 * streaks(h, w, 3, 0.6, -0.5, 93) + 0.04 * band(h, w, 0.7, 94)
    matedge = smooth(0, 14, 230 - np.abs(y - 380)) * smooth(0, 14, 380 - np.abs(x - 560))
    g = np.where(mat, coir * (0.75 + 0.25 * matedge), fl)
    g = g + (1 - matedge) * mat * 0.0
    cx, cy, ang = 560.0, 390.0, -0.12
    ca, sa = np.cos(ang), np.sin(ang)
    lx = (x - cx) * ca + (y - cy) * sa
    ly = -(x - cx) * sa + (y - cy) * ca
    ew, eh = 300.0, 190.0
    env = (np.abs(lx) < ew) & (np.abs(ly) < eh)
    shx, shy = lx - 26, ly - 30
    sh = blur(((np.abs(shx) < ew) & (np.abs(shy) < eh)).astype(float), 16)
    g = g * (1 - 0.55 * sh)
    paperv = 0.93 - 0.05 * (ly + eh) / (2 * eh)
    flap = np.abs(ly + eh - (eh * 1.15) * (1 - np.abs(lx) / ew))
    crease = np.exp(-((flap / 3) ** 2)) * 0.4
    flapzone = (ly + eh < (eh * 1.15) * (1 - np.abs(lx) / ew)).astype(float)
    lower = np.abs(ly - eh - (-eh * 0.7) * (1 - np.abs(lx) / ew) * 0)
    side = np.exp(-(((np.abs(ly - (eh - (np.abs(lx) / ew) * eh * 0.9))) / 2.5) ** 2)) * 0.08 * (ly > 0)
    stamp_ = (np.abs(lx - 220) < 46) & (np.abs(ly + 120) < 56)
    lines = sum(((np.abs(ly - (40 + k * 34)) < 4) & (lx > -150) & (lx < 120 - k * 50)).astype(float) for k in range(3))
    e = paperv - crease - side - lines * 0.42 - stamp_ * 0.4 - flapzone * 0.18
    g = np.where(env, e, g)
    spot = np.exp(-(((x - 560) / 520) ** 2 + ((y - 360) / 380) ** 2))
    g = g * (0.3 + 0.8 * spot)
    g = np.clip(g, 0, 1)
    halftone(g, 8.5, 2, np.pi / 4, (29, 26, 23), "photo-envelope.png", 0.9)


steps = sys.argv[2:] or ["paper", "ink", "stamp", "wood", "light", "shade", "cup", "napkin", "envelope_photo"]
for step in steps:
    globals()[step]()
    print("made", step, flush=True)
os.rmdir(TMP)
