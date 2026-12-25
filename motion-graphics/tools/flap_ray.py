"""The ray caster of the split-flap film: every pixel that shows a flap is followed through the lens to the flap it meets, at several moments
while the shutter is open. Compiled with numba; used by flap_film.py only."""
import math

import numpy as np
from numba import njit

import flap_core as fc

CURVE = fc._A.astype(np.float64)       # hinge angle against share of the fall


def lens_points(n):
    """n well spread points: x, y on the unit disc, subpixel x, y in -0.5..0.5"""
    i = np.arange(n) + 0.5
    r, a = np.sqrt(i / n), i * 2.399963
    g = 1.32471795724
    j = np.arange(n)
    return np.stack([r * np.cos(a), r * np.sin(a), (0.5 + j / g) % 1 - 0.5, (0.5 + j / g / g) % 1 - 0.5], 1).astype(np.float64)


@njit(cache=True, fastmath=True)
def angle(t, t0, t1, hold, rest):
    """hinge angle in degrees at time t; a flap that sticks waits at 64 degrees with a small shiver"""
    fall = t1 - t0 - hold
    s = t - t0
    if hold > 0:
        k = 0.0
        while k < 0.98 and CURVE[int(k * (len(CURVE) - 1))] < 64.0:
            k += 0.005
        ts = k * fall
        if s > ts:
            if s < ts + hold:
                q = (s - ts)
                left = ts + hold - s
                return 64.0 + 3.5 * math.exp(-q * 14) * math.sin(q * 70) + 5.0 * math.exp(-left * 22)
            s -= hold
    if s <= 0:
        return 0.0
    if s < fall:
        x = s / fall * (len(CURVE) - 1)
        i = min(int(x), len(CURVE) - 2)
        f = x - i
        return min(CURVE[i] * (1 - f) + CURVE[i + 1] * f, rest)
    s -= fall
    if s < 0.060:
        return rest - 9.0 * 4 * (s / 0.060) * (1 - s / 0.060)
    s -= 0.060
    if s < 0.038:
        return rest - 2.7 * 4 * (s / 0.038) * (1 - s / 0.038)
    return rest


SETTLE = fc.SETTLE


@njit(cache=True)
def state(i, t, at, t0, t1, kind, a, b, air):
    """top face, bottom face and the flaps in the air of module i at time t; air gets their numbers"""
    top = bot = 0
    n = 0
    for e in range(at[i], at[i + 1]):
        if t0[e] > t + (1e-6 if kind[e] == 0 else 0.0):
            break
        if kind[e] == 0:
            top = bot = b[e]
            n = 0
        else:
            top = b[e]
            if t >= t1[e] + SETTLE:
                bot = b[e]
            elif n < len(air):
                air[n] = e
                n += 1
    return top, bot, n


@njit(cache=True)
def classify(ta, tb, at, t0, t1, kind, a, b, out, busy):
    """what every module rests on; busy = 1 where a flap is in the air or changes while the shutter is open"""
    air = np.zeros(8, np.int64)
    for i in range(len(at) - 1):
        p, q, n = state(i, ta, at, t0, t1, kind, a, b, air)
        p2, q2, n2 = state(i, tb, at, t0, t1, kind, a, b, air)
        busy[i] = 1 if n or n2 or p != p2 or q != q2 else 0
        out[i, 0], out[i, 1] = p2, q2


@njit(cache=True, fastmath=True)
def tex(T, off, w, h, fc_, va, u, v, lev, out):
    """bilinear in the picture of a flap, blended between two sizes; u across, v from the hinge"""
    L = off.shape[0]
    l0 = min(max(int(lev), 0), L - 1)
    f = lev - l0
    if f < 0 or l0 == L - 1:
        f = 0.0
    out[0] = out[1] = out[2] = 0.0
    for k in range(2):
        g = f if k else 1 - f
        if g <= 0.001:
            continue
        l = l0 + k
        ww, hh = w[l, fc_], h[l, fc_]
        x, y = u * ww - 0.5, v * hh - 0.5
        x0, y0 = math.floor(x), math.floor(y)
        fx, fy = x - x0, y - y0
        xa, xb = min(max(int(x0), 0), ww - 1), min(max(int(x0) + 1, 0), ww - 1)
        ya, yb = min(max(int(y0), 0), hh - 1), min(max(int(y0) + 1, 0), hh - 1)
        o = off[l, fc_, va]
        for c in range(3):
            out[c] += g * ((T[o + ya * ww + xa, c] * (1 - fx) + T[o + ya * ww + xb, c] * fx) * (1 - fy) + (T[o + yb * ww + xa, c] * (1 - fx) + T[o + yb * ww + xb, c] * fx) * fy)


@njit(cache=True, fastmath=True)
def grid(a, q, m, s, u, v, out):
    """bilinear in the light map of one flap face, a[angle q, module m, side s] -> [v, u, 3]"""
    hh, ww = a.shape[3], a.shape[4]
    x, y = min(max(u * ww - 0.5, 0.0), ww - 1.001), min(max(v * hh - 0.5, 0.0), hh - 1.001)
    i, j = int(x), int(y)
    fx, fy = x - i, y - j
    i2, j2 = min(i + 1, ww - 1), min(j + 1, hh - 1)
    for c in range(3):
        out[c] = (a[q, m, s, j, i, c] * (1 - fx) + a[q, m, s, j, i2, c] * fx) * (1 - fy) + (a[q, m, s, j2, i, c] * (1 - fx) + a[q, m, s, j2, i2, c] * fx) * fy


# G: numbers of the geometry in one array, so the functions stay short
# 0 PW 1 PH 2 FW 3 FL 4 R0 5 TH 6 WIN_W 7 WIN_H 8 RECESS 9 cols 10 rows
def geo(cols, rows):
    return np.array([fc.PW, fc.PH, fc.FW, fc.FL, fc.R0, fc.TH, fc.WIN_W, fc.WIN_H, fc.RECESS, cols, rows], np.float64)


@njit(cache=True, fastmath=True)
def ray(px, py, lx, ly, cam, o, d):
    """cam: 0-2 position, 3-11 rows of R, 12 f, 13 cx, 14 cy, 15 zf, 16 aperture radius"""
    x, y = (px - cam[13]) / cam[12], (py - cam[14]) / cam[12]
    ax, ay = lx * cam[16], ly * cam[16]
    zf = cam[15]
    dx, dy = x - ax / zf, y - ay / zf
    for i in range(3):
        o[i] = cam[i] + cam[3 + i] * ax + cam[6 + i] * ay
        d[i] = cam[3 + i] * dx + cam[6 + i] * dy + cam[9 + i]


@njit(cache=True, fastmath=True)
def rest_colour(X, Z, i, top, bot, G, rest, T, off, tw, th, lev, alb0, out):
    """change of albedo because of print at a point of the resting board, in module i; False where there is no flap"""
    cols, rows = int(G[9]), int(G[10])
    r, c = i // cols, i % cols
    cx, cz = (c - (cols - 1) / 2) * G[0], ((rows - 1) / 2 - r) * G[1]
    u = (X - cx) / G[2] + 0.5
    z = Z - cz
    low = z < 0
    k = abs(math.cos(rest[i, 1 if low else 0] * 0.017453293))
    v = (abs(z) / k - G[4]) / G[3]
    if u < 0 or u > 1 or v < 0 or v > 1:
        return False
    f = (bot if low else top) * 2 + (1 if low else 0)
    tex(T, off, tw, th, f, i % off.shape[2], u, v, lev, out)
    for q in range(3):
        out[q] -= alb0[q]
    return True


@njit(cache=True, fastmath=True)
def draw_rest(delta, which, todo, boxes, faces, cam, G, rest, T, off, tw, th, levs, alb0, P):
    """print the letters of resting modules into `delta` (albedo change); `todo` lists the modules, `which` marks all that rest"""
    o, d, col = np.zeros(3), np.zeros(3), np.zeros(3)
    cols, rows = int(G[9]), int(G[10])
    n = len(P)
    for i in todo:
        x0, y0, x1, y1 = boxes[i]
        for y in range(y0, y1):
            for x in range(x0, x1):
                # whose pixel is it: the module met by the straight ray
                ray(x + 0.5, y + 0.5, 0.0, 0.0, cam, o, d)
                t = -o[1] / d[1]
                c, r = int(math.floor((o[0] + d[0] * t) / G[0] + cols / 2)), int(math.floor(rows / 2 - (o[2] + d[2] * t) / G[1]))
                if c < 0 or r < 0 or c >= cols or r >= rows or r * cols + c != i:
                    continue
                a0 = a1 = a2 = 0.0
                for k in range(n):
                    ray(x + 0.5 + P[k, 2], y + 0.5 + P[k, 3], P[k, 0], P[k, 1], cam, o, d)
                    t = -o[1] / d[1]
                    X, Z = o[0] + d[0] * t, o[2] + d[2] * t
                    cc, rr = int(math.floor(X / G[0] + cols / 2)), int(math.floor(rows / 2 - Z / G[1]))
                    if cc < 0 or rr < 0 or cc >= cols or rr >= rows:
                        continue
                    j = rr * cols + cc
                    if not which[j]:
                        continue
                    if rest_colour(X, Z, j, faces[j, 0], faces[j, 1], G, rest, T, off, tw, th, levs[j], alb0, col):
                        a0 += col[0]
                        a1 += col[1]
                        a2 += col[2]
                delta[y, x, 0], delta[y, x, 1], delta[y, x, 2] = a0 / n, a1 / n, a2 / n


@njit(cache=True, fastmath=True)
def draw_busy(im, al, C, D, M, todo, boxes, t, shutter, cam, G, rest, ev, t0, t1, hold, kind, fa, fb, T, off, tw, th, levs, alb0, LA, Lm, Gm, meet, SA, Sm, Pall, counts, edge):
    """modules with a flap in the air: many moments and lens points per pixel, everything met in true order.
    im, al: picture so far (premultiplied); C, D, M: light of the blank board, diffuse light, flap mask, in the same picture"""
    cols, rows = int(G[9]), int(G[10])
    o, d, col, li, lj, gl, gm, acc = np.zeros(3), np.zeros(3), np.zeros(3), np.zeros(3), np.zeros(3), np.zeros(3), np.zeros(3), np.zeros(3)
    air = np.zeros(8, np.int64)
    nA, nS = len(LA), len(SA)
    Ls, Lc = np.zeros((64, 8)), np.zeros((64, 8))
    ang = np.zeros((64, 8))
    num, top, bot = np.zeros(64, np.int64), np.zeros(64, np.int64), np.zeros(64, np.int64)
    ids = np.zeros((64, 8), np.int64)
    for i in todo:
        x0, y0, x1, y1 = boxes[i]
        r, c = i // cols, i % cols
        cx, cz = (c - (cols - 1) / 2) * G[0], ((rows - 1) / 2 - r) * G[1]
        P = Pall[counts[i]].copy()
        n = 0
        while n < P.shape[0] and P[n, 0] < 9:
            n += 1
        for k in range(64):                         # 64 moments while the shutter is open; every pixel takes its own n of them
            ts = t + shutter * (k + 0.5) / 64
            top[k], bot[k], m = state(i, ts, ev, t0, t1, kind, fa, fb, air)
            num[k] = m
            for q in range(m):
                e = air[q]
                ids[k, q] = e
                w = angle(ts, t0[e], t1[e], hold[e], rest[i, 1])
                ang[k, q] = w
                Ls[k, q], Lc[k, q] = math.sin(w * 0.017453293), math.cos(w * 0.017453293)
        # the part of the patch where a flap can be met at all; elsewhere only its shadow moves and a third of the rays will do
        fx0, fy0, fx1, fy1 = 1e9, 1e9, -1e9, -1e9
        for k in range(0, 64, 3):
            for q in range(num[k]):
                for e in range(4):
                    v = G[4] if e < 2 else G[4] + G[3]
                    X, Y, Z = cx + (G[2] / 2 if e % 2 else -G[2] / 2), -Ls[k, q] * v, cz + Lc[k, q] * v
                    X, Y, Z = X - cam[0], Y - cam[1], Z - cam[2]
                    zz = cam[9] * X + cam[10] * Y + cam[11] * Z
                    u = cam[13] + cam[12] * (cam[3] * X + cam[4] * Y + cam[5] * Z) / zz
                    v = cam[14] + cam[12] * (cam[6] * X + cam[7] * Y + cam[8] * Z) / zz
                    g = 6 + cam[12] * cam[16] * abs(1 / cam[15] - 1 / zz)
                    fx0, fy0, fx1, fy1 = min(fx0, u - g), min(fy0, v - g), max(fx1, u + g), max(fy1, v + g)
        g = 0.03 * max(fx1 - fx0, fy1 - fy0)
        fx0, fy0, fx1, fy1 = fx0 - g, fy0 - g, fx1 + g, fy1 + g
        full = n
        for y in range(y0, y1):
            for x in range(x0, x1):
                stride = 1 if full < 12 or (fx0 < x < fx1 and fy0 < y < fy1) else 3
                n = (full + stride - 1) // stride
                acc[0] = acc[1] = acc[2] = 0.0
                aa = 0.0
                hit_any = False
                b0, b1, b2, ba = im[y, x, 0], im[y, x, 1], im[y, x, 2], al[y, x]
                dith = (52.9829189 * ((0.06711056 * x + 0.00583715 * y) % 1.0)) % 1.0
                for kk in range(n):
                    j = kk * stride
                    ray(x + 0.5 + P[j, 2], y + 0.5 + P[j, 3], P[j, 0], P[j, 1], cam, o, d)
                    k = int(64 * ((kk * 0.6180339887 + 0.31 + dith / n * 1.6) % 1.0))
                    # nearest flap in the air
                    best, bq, bf, bu, bv = 1e18, -1, 0, 0.0, 0.0
                    ox, oy, oz = o[0] - cx, o[1], o[2] - cz
                    for q in range(num[k]):
                        s, cs = Ls[k, q], Lc[k, q]
                        # flap frame: v along (0,-s,cs), n out of its front (0,-cs,-s)
                        ov, on = -s * oy + cs * oz, -cs * oy - s * oz
                        dv, dn = -s * d[1] + cs * d[2], -cs * d[1] - s * d[2]
                        ta, tb, fc_ = -1e18, 1e18, -1
                        for ax in range(3):
                            if ax == 0:
                                p0, dd, lo, hi = ox, d[0], -G[2] / 2, G[2] / 2
                            elif ax == 1:
                                p0, dd, lo, hi = ov, dv, G[4], G[4] + G[3]
                            else:
                                p0, dd, lo, hi = on, dn, -G[5] / 2, G[5] / 2
                            if abs(dd) < 1e-12:
                                if p0 < lo or p0 > hi:
                                    ta = 1e18
                                continue
                            h0, h1 = (lo - p0) / dd, (hi - p0) / dd
                            f_ = ax * 2
                            if h0 > h1:
                                h0, h1 = h1, h0
                                f_ += 1
                            if h0 > ta:
                                ta, fc_ = h0, f_
                            if h1 < tb:
                                tb = h1
                        if ta < tb and ta > 0 and ta < best:
                            yy = oy + d[1] * ta
                            if yy > -G[8]:          # behind the front sheet: seen only through a window
                                tw_ = (-G[8] - oy) / d[1]
                                wx, wz = ox + d[0] * tw_, oz + d[2] * tw_
                                if abs(wx) > G[6] / 2 or abs(wz) > G[7] / 2:
                                    continue
                            best, bq, bf = ta, q, fc_
                            bu, bv = (ox + d[0] * ta) / G[2] + 0.5, (ov + dv * ta - G[4]) / G[3]
                    if bq >= 0:
                        hit_any = True
                        w = ang[k, bq]
                        e = ids[k, bq]
                        back = bf == 4              # entered through the lower side of n: we look at its back
                        side = 1 if back else 0
                        q0 = 0
                        while q0 < nA - 2 and LA[q0 + 1] < w:
                            q0 += 1
                        fr = min(max((w - LA[q0]) / (LA[q0 + 1] - LA[q0]), 0.0), 1.0)
                        grid(Lm, q0, i, side, bu, bv, li)
                        grid(Lm, q0 + 1, i, side, bu, bv, lj)
                        grid(Gm, q0, i, side, bu, bv, gl)
                        grid(Gm, q0 + 1, i, side, bu, bv, gm)
                        mt, mb = min(max((32 - w) / 28, 0.0), 1.0), min(max((w - 146) / 28, 0.0), 1.0)
                        dim = 1.0
                        for q in range(num[k]):     # another flap close in front of it takes light away
                            if q != bq and ang[k, q] > w:
                                dim = min(dim, 0.62 + 0.38 * min(1.0, (ang[k, q] - w) / 60))
                        if bf >= 4:
                            f = (fb[e] if back else fa[e]) * 2 + side
                            tex(T, off, tw, th, f, i % off.shape[2], bu, bv, levs[i], col)
                        else:
                            col[0] = col[1] = col[2] = edge
                        for q in range(3):
                            L = li[q] * (1 - fr) + lj[q] * fr
                            gg = max(gl[q] * (1 - fr) + gm[q] * fr - L * alb0[q], 0.0)
                            me = 1 + (meet[i, 0, q] - 1) * mt + (meet[i, 1, q] - 1) * mb
                            acc[q] += (col[q] * L + gg) * dim * me
                        aa += 1.0
                        continue
                    # the resting halves
                    tt = -o[1] / d[1]
                    X, Z = o[0] + d[0] * tt, o[2] + d[2] * tt
                    if abs(X - cx) > G[0] / 2 or abs(Z - cz) > G[1] / 2:
                        acc[0] += b0
                        acc[1] += b1
                        acc[2] += b2
                        aa += ba
                        continue
                    hit_any = True
                    sh = 1.0
                    for q in range(num[k]):
                        w = ang[k, q]
                        q0 = 0
                        while q0 < nS - 2 and SA[q0 + 1] < w:
                            q0 += 1
                        fr = min(max((w - SA[q0]) / (SA[q0 + 1] - SA[q0]), 0.0), 1.0)
                        hh, ww = Sm.shape[2], Sm.shape[3]
                        fx, fy = ((X - cx) / G[0] + 0.5) * ww - 0.5, (0.5 - (Z - cz) / G[1]) * hh - 0.5
                        fx, fy = min(max(fx, 0.0), ww - 1.001), min(max(fy, 0.0), hh - 1.001)
                        ii, jj = int(fx), int(fy)
                        fx -= ii
                        fy -= jj
                        i2, j2 = min(ii + 1, ww - 1), min(jj + 1, hh - 1)
                        s0 = (Sm[q0, i, jj, ii] * (1 - fx) + Sm[q0, i, jj, i2] * fx) * (1 - fy) + (Sm[q0, i, j2, ii] * (1 - fx) + Sm[q0, i, j2, i2] * fx) * fy
                        s1 = (Sm[q0 + 1, i, jj, ii] * (1 - fx) + Sm[q0 + 1, i, jj, i2] * fx) * (1 - fy) + (Sm[q0 + 1, i, j2, ii] * (1 - fx) + Sm[q0 + 1, i, j2, i2] * fx) * fy
                        sh *= s0 * (1 - fr) + s1 * fr
                    # a shadow fades out before the border of the module, so no seam can show
                    eg = min(G[0] / 2 - abs(X - cx), G[1] / 2 - abs(Z - cz)) / (0.055 * G[0])
                    eg = min(max(eg, 0.0), 1.0)
                    sh = 1 - (1 - sh) * eg * eg * (3 - 2 * eg)
                    ok = rest_colour(X, Z, i, top[k], bot[k], G, rest, T, off, tw, th, levs[i], alb0, col)
                    for q in range(3):
                        v = C[y, x, q]
                        if ok:
                            v += col[q] * D[y, x, q] * M[y, x]
                        acc[q] += v * sh
                    aa += al[y, x] if al[y, x] > ba else ba
                if hit_any:
                    im[y, x, 0], im[y, x, 1], im[y, x, 2] = acc[0] / n, acc[1] / n, acc[2] / n
                    al[y, x] = aa / n


@njit(cache=True, fastmath=True)
def mix_groups(A, w, out):
    """sum of the light groups A [g, h, w, 3] with strengths w [g, 3]"""
    g, hh, ww, _ = A.shape
    for y in range(hh):
        for x in range(ww):
            for c in range(3):
                s = 0.0
                for k in range(g):
                    s += A[k, y, x, c] * w[k, c]
                out[y, x, c] = s
