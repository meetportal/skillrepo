"""The ray counter. For every pixel it adds up how much matter the ray passes, per kind of matter, for closed solids by entry and exit distance
and for thin skins by thickness over the cosine. No sorting, no light, order does not matter: that is what an x-ray is. Numba, one thread per frame."""
import math

import cv2
import numpy as np
from numba import njit

SUB = 256


@njit(cache=True, fastmath=False, nogil=True)
def _tri(buf, W, H, px, py, iz, nx, ny, nz, sign, skin, ch, w, ch2, w2, k, ox, oy, plane, keep, band):
    """one triangle that lies wholly in front of the lens. px, py int64 sub pixels, iz = 1/depth, plane = (a,b,c,d) in camera space"""
    x0, x1, x2, y0, y1, y2 = px[0], px[1], px[2], py[0], py[1], py[2]
    area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
    if area == 0:
        return
    s = sign
    i1, i2 = 1, 2
    if area < 0:
        x1, x2, y1, y2 = x2, x1, y2, y1
        i1, i2 = 2, 1
        area = -area
        s = -sign
    xa = max(0, min(x0, x1, x2) // SUB)
    xb = min(W - 1, max(x0, x1, x2) // SUB + 1)
    ya = max(band[0], min(y0, y1, y2) // SUB)
    yb = min(band[1] - 1, max(y0, y1, y2) // SUB + 1)
    if xa > xb or ya > yb:
        return
    # edge functions with the top-left rule, so that neighbours never share or miss a pixel
    A0, B0 = -(y2 - y1), x2 - x1
    A1, B1 = -(y0 - y2), x0 - x2
    A2, B2 = -(y1 - y0), x1 - x0
    b0 = 0 if (A0 > 0 or (A0 == 0 and B0 > 0)) else -1
    b1 = 0 if (A1 > 0 or (A1 == 0 and B1 > 0)) else -1
    b2 = 0 if (A2 > 0 or (A2 == 0 and B2 > 0)) else -1
    inv = 1.0 / area
    z0, z1, z2 = iz[0], iz[i1], iz[i2]
    n0x, n1x, n2x = nx[0], nx[i1], nx[i2]
    n0y, n1y, n2y = ny[0], ny[i1], ny[i2]
    n0z, n1z, n2z = nz[0], nz[i1], nz[i2]
    half = SUB // 2
    for y in range(ya, yb + 1):
        cy = y * SUB + half
        e0 = A0 * (xa * SUB + half - x1) + B0 * (cy - y1) + b0
        e1 = A1 * (xa * SUB + half - x2) + B1 * (cy - y2) + b1
        e2 = A2 * (xa * SUB + half - x0) + B2 * (cy - y0) + b2
        lo, hi = 0, xb - xa                                            # exact span of this row: long thin triangles cost nothing outside
        for e, A in ((e0, A0 * SUB), (e1, A1 * SUB), (e2, A2 * SUB)):
            if A > 0:
                if e < 0:
                    lo = max(lo, (-e + A - 1) // A)
            elif A < 0:
                hi = min(hi, e // -A) if e >= 0 else -1
            elif e < 0:
                hi = -1
        if lo > hi:
            continue
        e0 += lo * A0 * SUB
        e1 += lo * A1 * SUB
        e2 += lo * A2 * SUB
        ry = (y + 0.5 - oy) / k
        for x in range(xa + lo, xa + hi + 1):
            if e0 >= 0 and e1 >= 0 and e2 >= 0:
                l0, l1, l2 = e0 * inv, e1 * inv, e2 * inv
                q = l0 * z0 + l1 * z1 + l2 * z2
                if q < 1e-9:                                           # a sliver smaller than a sub pixel
                    q = z0
                z = 1.0 / q
                rx = (x + 0.5 - ox) / k
                L = math.sqrt(1.0 + rx * rx + ry * ry)
                ok = True
                if keep != 0:
                    g = plane[0] * rx + plane[1] * ry + plane[2]       # plane value along the ray: g * z + d
                    side = (g * z + plane[3]) * keep
                    if side < 0:
                        if skin > 0:
                            ok = False
                        else:
                            zp = -plane[3] / g if abs(g) > 1e-9 else -1.0
                            if zp > 0:
                                z = zp
                            else:
                                z = 0.0 if s < 0 else z                # the ray never enters the kept half
                                ok = False
                if ok:
                    if skin > 0:
                        a = l0 * n0x + l1 * n1x + l2 * n2x
                        b = l0 * n0y + l1 * n1y + l2 * n2y
                        c = l0 * n0z + l1 * n1z + l2 * n2z
                        m = math.sqrt(a * a + b * b + c * c) + 1e-12
                        co = abs(a * rx + b * ry + c) / (m * L)
                        v = skin / (co + 0.055)
                    else:
                        v = s * z * L
                    buf[y, x, ch] += v * w
                    if w2 != 0:
                        buf[y, x, ch2] += v * w2
            e0 += A0 * SUB
            e1 += A1 * SUB
            e2 += A2 * SUB


@njit(cache=True, nogil=True)
def _draw(buf, V, N, T, solid, skin, ch, w, ch2, w2, k, ox, oy, near, plane, keep, band):
    H, W = buf.shape[0], buf.shape[1]
    px, py = np.empty(3, np.int64), np.empty(3, np.int64)
    iz, nx, ny, nz = np.empty(3), np.empty(3), np.empty(3), np.empty(3)
    P = np.empty((4, 6))
    Q = np.empty((3, 6))
    for t in range(T.shape[0]):
        n = 0
        for i in range(3):
            j = T[t, i]
            for c in range(3):
                Q[i, c] = V[j, c]
                Q[i, c + 3] = N[j, c]
            if Q[i, 2] > near:
                n += 1
        if n == 0:
            continue
        m = 0
        if n == 3:
            P[:3] = Q
            m = 3
        else:                                                          # cut at the lens
            for i in range(3):
                a, b = i, (i + 1) % 3
                if Q[a, 2] > near:
                    P[m] = Q[a]
                    m += 1
                if (Q[a, 2] > near) != (Q[b, 2] > near):
                    u = (near - Q[a, 2]) / (Q[b, 2] - Q[a, 2])
                    P[m] = Q[a] + (Q[b] - Q[a]) * u
                    m += 1
        for f in range(1, m - 1):
            far = False
            for q in range(3):
                i = 0 if q == 0 else f + q - 1
                z = P[i, 2]
                X, Y = P[i, 0] / z * k + ox, P[i, 1] / z * k + oy
                if abs(X) > 3e6 or abs(Y) > 3e6:
                    far = True
                    break
                px[q], py[q] = int(math.floor(X * SUB + 0.5)), int(math.floor(Y * SUB + 0.5))
                iz[q], nx[q], ny[q], nz[q] = 1.0 / z, P[i, 3], P[i, 4], P[i, 5]
            if not far:
                _tri(buf, W, H, px, py, iz, nx, ny, nz, 1.0 if solid else 0.0, 0.0 if solid else skin, ch, w, ch2, w2, k, ox, oy, plane, keep, band)


def count(parts, cam_basis, eye, size, scale=1.0, jitter=(0.0, 0.0), plane=None, keep=0, near=0.02, buf=None):
    """parts: list of dict(v, n, t, m 4x4, solid, skin, ch, w, ch2, w2). cam_basis from xray_core.basis. plane (normal, distance) in the world"""
    w, h = size
    r, u, f, k = cam_basis
    k = k * scale
    R = np.stack([r, -u, f])                                           # x right, y down, z forward
    if buf is None:
        buf = np.zeros((h, w, 6), np.float32)
    pl = np.zeros(4)
    if plane is not None and keep:
        nrm, d = np.asarray(plane[0], float), float(plane[1])
        pl[:3] = R @ nrm
        pl[3] = nrm @ eye - d
    band = np.array([0, h], np.int64)
    ox, oy = w / 2 + jitter[0], h / 2 + jitter[1]
    for p in parts:
        M = R @ p["m"][:3, :3]
        v = p["v"] @ M.T + R @ (p["m"][:3, 3] - eye)
        z = v[:, 2]
        if z.max() < near:
            continue
        if z.min() > near:                                             # quick look whether it is in the picture at all
            X, Y = v[:, 0] / z * k, v[:, 1] / z * k
            if X.min() > w / 2 + 2 or X.max() < -w / 2 - 2 or Y.min() > h / 2 + 2 or Y.max() < -h / 2 - 2:
                continue
        n = p["n"] @ M.T
        mirror = np.linalg.det(p["m"][:3, :3]) < 0
        _draw(buf, v, n, p["t"], p["solid"], p["skin"], p["ch"], (-1 if mirror and p["solid"] else 1) * p["w"], p["ch2"], p["w2"], k, ox, oy, near, pl, keep, band)
    return buf


# ---------- colours ----------
# how strongly each kind of matter eats red, green and blue light, per metre (positive picture)
EAT = np.array([[0.16, 0.72, 1.90],       # organic: orange, brown when thick
                [1.25, 0.30, 0.95],       # mixed: green
                [1.55, 0.78, 0.22],       # metal: blue, black when thick
                [0.10, 1.95, 1.60],       # alarm: red
                [1.75, 0.22, 1.15],       # good: strong green
                [0.02, 0.62, 2.40]],      # warm: amber
               np.float32)
GLOW = np.array([[1.00, 0.46, 0.10], [0.25, 1.00, 0.45], [0.22, 0.58, 1.00], [1.00, 0.07, 0.06], [0.12, 1.00, 0.42], [1.00, 0.62, 0.12]], np.float32)


def crisp(buf, px=2.2, much=0.55):
    """scanners sharpen: a thin light line outside and a dark one inside every edge"""
    return np.maximum(0, buf + much * (buf - cv2.GaussianBlur(buf, (0, 0), px)) + 0.25 * much * (buf - cv2.GaussianBlur(buf, (0, 0), px * 5)))


def positive(buf, paper=(0.93, 0.955, 0.97), power=1.0):
    """linear light of a white scanner picture"""
    d = np.tensordot(buf, EAT * power, (2, 0))
    total = d.mean(2, keepdims=True)
    d = d + 0.10 * total ** 1.6                                         # thick things go to black whatever they are
    return np.exp(-d) * np.array(paper, np.float32)


def negative(buf, power=1.0, base=(0.004, 0.007, 0.012)):
    """black picture, matter glows. Thick matter saturates slowly, so shapes stay readable inside each other"""
    d = np.maximum(buf, 0) * power
    total = d.sum(2, keepdims=True)
    lum = 0.95 * (1 - np.exp(-0.50 * total)) * (0.55 + 0.45 * total / (total + 1.6))
    share = d ** 1.25
    share[:, :, 3:] *= 3.2                                              # signal colours stay pure over everything
    share = share / (share.sum(2, keepdims=True) + 1e-6)                # the heavier matter wins the colour
    col = np.tensordot(share, GLOW, (2, 0))
    white = np.clip((total - 2.4) / 7, 0, 0.42) * (1 - 0.8 * d[:, :, 3:].sum(2, keepdims=True) / (total + 1e-6)) ** 2
    return (lum * (col * (1 - white) + white) + np.array(base, np.float32)).astype(np.float32)
