"""The fast parts of the developer step, in numba: mixing light, carrying plates to another camera, tubes, lens blur, tone."""
import math

import numpy as np
from numba import njit

J = dict(cache=True, fastmath=True, nogil=True)


@njit(**J)
def add_group(out, g, r, gr, b):
    h, w, _ = g.shape
    for y in range(h):
        for x in range(w):
            out[y, x, 0] += g[y, x, 0] * r
            out[y, x, 1] += g[y, x, 1] * gr
            out[y, x, 2] += g[y, x, 2] * b


@njit(**J)
def splat(Z, M, t, w, h, out):
    """depth of one picture carried into another camera (X' = M (x z, y z, z) + t in pixels); nearest wins"""
    out[:] = 1e9
    hh, ww = Z.shape
    for y in range(hh):
        for x in range(ww):
            z = Z[y, x]
            X, Y = (x + 0.5) * z, (y + 0.5) * z
            zz = M[2, 0] * X + M[2, 1] * Y + M[2, 2] * z + t[2]
            if zz <= 0.01:
                continue
            u, v = (M[0, 0] * X + M[0, 1] * Y + M[0, 2] * z + t[0]) / zz - 0.5, (M[1, 0] * X + M[1, 1] * Y + M[1, 2] * z + t[1]) / zz - 0.5
            a, b = int(math.floor(u)), int(math.floor(v))
            for j in range(b, b + 2):
                for i in range(a, a + 2):
                    if 0 <= i < w and 0 <= j < h and zz < out[j, i]:
                        out[j, i] = zz


@njit(**J)
def lookup(Zt, Zk, M, t, mx, my, wt):
    """for every target pixel: where it lies in the source picture, and whether the source really saw it"""
    h, w = Zt.shape
    hh, ww = Zk.shape
    for y in range(h):
        for x in range(w):
            z = Zt[y, x]
            X, Y = (x + 0.5) * z, (y + 0.5) * z
            zz = M[2, 0] * X + M[2, 1] * Y + M[2, 2] * z + t[2]
            if zz <= 0.01:
                mx[y, x] = my[y, x] = -9
                wt[y, x] = 0
                continue
            u, v = (M[0, 0] * X + M[0, 1] * Y + M[0, 2] * z + t[0]) / zz - 0.5, (M[1, 0] * X + M[1, 1] * Y + M[1, 2] * z + t[1]) / zz - 0.5
            mx[y, x], my[y, x] = u, v
            i, j = int(u + 0.5), int(v + 0.5)
            if i < 0 or j < 0 or i >= ww or j >= hh:
                wt[y, x] = 0.0
                continue
            r = abs(zz - Zk[j, i]) / zz
            e = min(max(min(min(u, ww - u), min(v, hh - v)) / (0.05 * ww), 0.02), 1.0)
            wt[y, x] = e * max(0.0, min(1.0, 1 - (r - 0.012) * 50))


@njit(**J)
def draw_tubes(im, Z, A, B, R, C, D, pos, Rm, f, cx, cy, env, power, mirror, hgt, y0lim, y1lim):
    """glowing glass tubes, exact round ends, soft edges. mirror: draw the image in the table (z -> -z) without looking at the depth; hgt keeps its height"""
    h, w, _ = im.shape
    for k in range(len(R)):
        r = R[k]
        a0, a1, a2 = A[k, 0] - pos[0], A[k, 1] - pos[1], (-A[k, 2] if mirror else A[k, 2]) - pos[2]
        b0, b1, b2 = B[k, 0] - pos[0], B[k, 1] - pos[1], (-B[k, 2] if mirror else B[k, 2]) - pos[2]
        ax, ay, az = Rm[0, 0] * a0 + Rm[0, 1] * a1 + Rm[0, 2] * a2, Rm[1, 0] * a0 + Rm[1, 1] * a1 + Rm[1, 2] * a2, Rm[2, 0] * a0 + Rm[2, 1] * a1 + Rm[2, 2] * a2
        bx, by, bz = Rm[0, 0] * b0 + Rm[0, 1] * b1 + Rm[0, 2] * b2, Rm[1, 0] * b0 + Rm[1, 1] * b1 + Rm[1, 2] * b2, Rm[2, 0] * b0 + Rm[2, 1] * b1 + Rm[2, 2] * b2
        near = 0.02
        if az < near and bz < near:
            continue
        if az < near:
            q = (near - az) / (bz - az)
            ax, ay, az = ax + (bx - ax) * q, ay + (by - ay) * q, near
        elif bz < near:
            q = (near - bz) / (az - bz)
            bx, by, bz = bx + (ax - bx) * q, by + (ay - by) * q, near
        ra, rb = r / az * f + 2, r / bz * f + 2
        ua, va, ub, vb = ax / az * f + cx, ay / az * f + cy, bx / bz * f + cx, by / bz * f + cy
        x0, x1 = int(max(0, min(ua - ra, ub - rb))), int(min(w - 1, max(ua + ra, ub + rb)) + 1)
        y0, y1 = int(max(y0lim, min(va - ra, vb - rb))), int(min(y1lim - 1, max(va + ra, vb + rb)) + 1)
        if x0 >= x1 or y0 >= y1:
            continue
        dx, dy, dz = bx - ax, by - ay, bz - az
        dd = dx * dx + dy * dy + dz * dz
        dead = D[k]
        c0, c1, c2 = C[k, 0] * power, C[k, 1] * power, C[k, 2] * power
        lum = 0.35 * c0 + 0.5 * c1 + 0.15 * c2
        su, sv = ub - ua, vb - va
        sl = su * su + sv * sv
        rm = max(ra, rb)
        for y in range(y0, min(y1, h)):
            vy = (y + 0.5 - cy) / f
            for x in range(x0, min(x1, w)):
                if sl > 1:                               # far from the line on screen: skip early
                    pu, pv = x + 0.5 - ua, y + 0.5 - va
                    cr = pu * sv - pv * su
                    if cr * cr > rm * rm * sl:
                        continue
                vx = (x + 0.5 - cx) / f
                # nearest points of the ray s (vx, vy, 1) and the axis a + q d
                vv = vx * vx + vy * vy + 1
                vd = vx * dx + vy * dy + dz
                va_ = vx * ax + vy * ay + az
                da = dx * ax + dy * ay + dz * az
                den = vv * dd - vd * vd
                q = 0.0 if den < 1e-14 else (vd * va_ - vv * da) / den
                q = min(1.0, max(0.0, q))
                px, py, pz = ax + dx * q, ay + dy * q, az + dz * q
                s = (vx * px + vy * py + pz) / vv
                ex, ey, ez = px - vx * s, py - vy * s, pz - s
                d = math.sqrt(ex * ex + ey * ey + ez * ez)
                pix = pz / f
                if r < 0.75 * pix:                       # thinner than a pixel: keep its light, not its width
                    cov = min(1.0, max(0.0, 1.0 - d / pix)) * r / (0.75 * pix)
                else:
                    cov = min(1.0, max(0.0, (r - d) / pix + 0.5))
                if cov <= 0:
                    continue
                m = min(1.0, d / r)
                nd = math.sqrt(1 - m * m)
                zz = s - r * nd
                if not mirror and zz > Z[y, x] + 0.0015:
                    continue
                side = (ex * dy - ey * dx)
                hot = nd ** 5 * 0.42 * lum
                core = 0.34 + 0.66 * nd ** 1.4
                rim = (1 - nd) ** 3
                # glass skin: rim light, and one long highlight off centre
                hl = math.exp(-((m - 0.52) / 0.12) ** 2) if side > 0 else 0.0
                e0, e1, e2 = env[0], env[1], env[2]
                body = 0.10 + 0.9 * rim + 1.6 * hl
                i0 = c0 * core + hot + e0 * body * (0.35 + 0.65 * dead)
                i1 = c1 * core + hot * 0.93 + e1 * body * (0.35 + 0.65 * dead)
                i2 = c2 * core + hot * 0.82 + e2 * body * (0.35 + 0.65 * dead)
                # a dead tube is smoked glass: something of what lies behind stays visible
                al = cov * (1 - 0.35 * dead * nd)
                im[y, x, 0] += (i0 - im[y, x, 0]) * al
                im[y, x, 1] += (i1 - im[y, x, 1]) * al
                im[y, x, 2] += (i2 - im[y, x, 2]) * al
                if cov > 0.5:
                    if mirror:
                        hgt[y, x] = max(0.0, (A[k, 2] + (B[k, 2] - A[k, 2]) * q))
                    else:
                        Z[y, x] = zz


@njit(**J)
def lens(im, Z, big, A, zf, n, out, bleed):
    """lens blur by gathering on a golden spiral. A: f * aperture; big: the largest blur near each pixel (coarse map)"""
    h, w, _ = im.shape
    bh, bw = big.shape
    G = 2.39996323
    for y in range(h):
        for x in range(w):
            rmax = big[y * bh // h, x * bw // w]
            c0, c1, c2 = im[y, x, 0], im[y, x, 1], im[y, x, 2]
            z = Z[y, x]
            size = min(40.0, abs(A * (z - zf) / (z * zf)) * 0.5)
            if rmax < 0.6:
                out[y, x, 0], out[y, x, 1], out[y, x, 2] = c0, c1, c2
                bleed[y, x] = 0
                continue
            m_ = int(min(n, max(14, rmax * rmax * 1.3)))
            tot, nb = 1.0, 0.0
            a0 = 6.2832 * ((x * 0.7548776662 + y * 0.5698402909) % 1.0)
            for i in range(1, m_ + 1):
                rr = math.sqrt((i - 0.5) / m_) * rmax
                an = a0 + i * G
                xx, yy = x + rr * math.cos(an), y + rr * math.sin(an)
                xi, yi = int(xx + 0.5), int(yy + 0.5)
                if xi < 0 or yi < 0 or xi >= w or yi >= h:
                    xi, yi = min(max(xi, 0), w - 1), min(max(yi, 0), h - 1)
                zs = Z[yi, xi]
                sz = min(40.0, abs(A * (zs - zf) / (zs * zf)) * 0.5)
                if zs > z:
                    sz = min(sz, size * 2)
                q = rr - 0.5 
                m = min(1.0, max(0.0, sz - q))
                k0, k1, k2 = c0 / tot, c1 / tot, c2 / tot
                c0 += k0 + (im[yi, xi, 0] - k0) * m
                c1 += k1 + (im[yi, xi, 1] - k1) * m
                c2 += k2 + (im[yi, xi, 2] - k2) * m
                if zs < z - 0.004 and sz > 1:
                    nb += m
                tot += 1
            out[y, x, 0], out[y, x, 1], out[y, x, 2] = c0 / tot, c1 / tot, c2 / tot
            bleed[y, x] = min(1.0, max(nb / tot * 3, (size - 0.55) / 0.9))


@njit(**J)
def near_max(Z, A, zf, step, out):
    h, w = Z.shape
    out[:] = 0
    bh, bw = out.shape
    for y in range(h):
        for x in range(w):
            z = Z[y, x]
            s = min(40.0, abs(A * (z - zf) / (z * zf)) * 0.5)
            j, i = y * bh // h, x * bw // w
            if s > out[j, i]:
                out[j, i] = s


@njit(**J)
def tone(im, gr, gx, gy, ex, con, sat, black, grain, vig, tint, out):
    """film-like: bright colours bleach towards white, a soft shoulder, fine grain in the mids"""
    h, w, _ = im.shape
    gh, gw = gr.shape[:2]
    for y in range(h):
        fy = (y + 0.5) / h - 0.5
        for x in range(w):
            fx = (x + 0.5) / w - 0.5
            v = ex * (1 - vig * min(1.0, (fx * fx * 2.1 + fy * fy * 1.7)))
            r, g, b = im[y, x, 0] * v * tint[0], im[y, x, 1] * v * tint[1], im[y, x, 2] * v * tint[2]
            m = (r + g + b) / 3
            r, g, b = 0.90 * r + 0.10 * m, 0.90 * g + 0.10 * m, 0.90 * b + 0.10 * m
            l = 0.2126 * r + 0.7152 * g + 0.0722 * b
            r, g, b = max(0.0, l + (r - l) * sat), max(0.0, l + (g - l) * sat), max(0.0, l + (b - l) * sat)
            for c in range(3):
                q = r if c == 0 else (g if c == 1 else b)
                q = q ** con
                q = (q * (2.51 * q + 0.03)) / (q * (2.43 * q + 0.59) + 0.14)
                q = min(1.0, max(0.0, q))
                s = q ** (1 / 2.2)
                s = black + (1 - black) * s
                n = gr[(y + gy) % gh, (x + gx) % gw, c]
                s += n * grain * (0.35 + 1.3 * s * (1 - s) * 2)
                out[y, x, c] = int(min(255.0, max(0.0, s * 255 + 0.5)))
