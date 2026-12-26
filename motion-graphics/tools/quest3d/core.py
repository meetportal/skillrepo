"""Pixel ray tracer: real space, light and shadow, drawn on a 216 x 384 pixel grid with hand-picked colour ramps.

Everything is data: a scene is a table of primitives, an optional stepwell (a height field) and a few lights.
Colours never blend freely: light picks a step on the ramp of the material, so every frame stays pixel art.
"""
import math

import numpy as np
from numba import njit, prange

W, H, U = 216, 384, 5
BOX, ELL, CAP, CYL, TXT = 0, 1, 2, 3, 4
NC = 28
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], np.float64) + .5) / 16 - .5


@njit(cache=True, fastmath=True, inline="always")
def loc(q, px, py, pz):
    x, y, z = px - q[1], py - q[2], pz - q[3]
    return q[8] * x + q[9] * y + q[10] * z, q[11] * x + q[12] * y + q[13] * z, q[14] * x + q[15] * y + q[16] * z


@njit(cache=True, fastmath=True)
def dprim(q, T, px, py, pz):
    ty = int(q[0])
    if ty == CAP:
        ax, ay, az = q[1], q[2], q[3]
        bx, by, bz = q[4] - ax, q[5] - ay, q[6] - az
        x, y, z = px - ax, py - ay, pz - az
        h = (x * bx + y * by + z * bz) / (bx * bx + by * by + bz * bz + 1e-9)
        h = min(1.0, max(0.0, h))
        x -= bx * h; y -= by * h; z -= bz * h
        return math.sqrt(x * x + y * y + z * z) - (q[7] + (q[20] - q[7]) * h)
    x, y, z = loc(q, px, py, pz)
    if ty == BOX:
        r = q[7]
        a, b, c = abs(x) - q[4] + r, abs(y) - q[5] + r, abs(z) - q[6] + r
        o = math.sqrt(max(a, 0.) ** 2 + max(b, 0.) ** 2 + max(c, 0.) ** 2)
        return o + min(max(a, max(b, c)), 0.) - r
    if ty == ELL:
        a, b, c = x / q[4], y / q[5], z / q[6]
        k0 = math.sqrt(a * a + b * b + c * c)
        a /= q[4]; b /= q[5]; c /= q[6]
        k1 = math.sqrt(a * a + b * b + c * c)
        d = k0 * (k0 - 1) / (k1 + 1e-9) if k0 > 1e-6 else -min(q[4], q[5], q[6])
        return max(d, -y) if q[20] > 0 else d
    if ty == CYL:
        a, b = math.sqrt(x * x + z * z) - q[4], abs(y) - q[5]
        return math.sqrt(max(a, 0.) ** 2 + max(b, 0.) ** 2) + min(max(a, b), 0.)
    # TXT: extruded lettering from a signed distance picture, q[21] picture, q[22] units per texel
    k = int(q[21]); s = q[22]
    hh, ww = T.shape[1], T.shape[2]
    fx, fy = x / s + ww * .5, hh * .5 - y / s
    cx, cy = min(ww - 1.01, max(0., fx)), min(hh - 1.01, max(0., fy))
    i, j = int(cy), int(cx)
    u, v = cx - j, cy - i
    d = (T[k, i, j] * (1 - u) + T[k, i, j + 1] * u) * (1 - v) + (T[k, i + 1, j] * (1 - u) + T[k, i + 1, j + 1] * u) * v
    d = (d + math.hypot(fx - cx, fy - cy)) * s
    b = abs(z) - q[6]
    return math.sqrt(max(d, 0.) ** 2 + max(b, 0.) ** 2) + min(max(d, b), 0.)


@njit(cache=True, fastmath=True)
def dall(Q, T, act, n, px, py, pz):
    res, best, grp, gid, gb, gr = 1e9, -1, 1e9, -1.0, -1, 1e9
    for a in range(n):
        q = Q[act[a]]
        d = dprim(q, T, px, py, pz)
        k = q[19]
        if k > 0 and q[18] == gid:
            h = max(k - abs(grp - d), 0.) / k
            m = min(grp, d) - h * h * k * .25
            if d < gr:
                gr = d; gb = act[a]
            grp = m
        else:
            if grp < res:
                res = grp; best = gb
            grp = d; gid = q[18]; gb = act[a]; gr = d
    if grp < res:
        res = grp; best = gb
    return res, best


@njit(cache=True, fastmath=True)
def cull(Q, ox, oy, oz, dx, dy, dz, act, grow, tmax):
    n = 0; t0 = 1e9; t1 = 0.
    for i in range(Q.shape[0]):
        q = Q[i]
        r = q[26] + grow
        x, y, z = q[23] - ox, q[24] - oy, q[25] - oz
        b = x * dx + y * dy + z * dz
        c = x * x + y * y + z * z - b * b
        if c > r * r:
            continue
        s = math.sqrt(r * r - c)
        if b + s < 0 or b - s > tmax:
            continue
        if n < act.shape[0]:
            act[n] = i; n += 1
            t0 = min(t0, b - s); t1 = max(t1, b + s)
    return n, max(t0, 0.), t1


@njit(cache=True, fastmath=True)
def well(G, x, z):
    """Height of the stepwell at a plan position. G: on, x half width, z half width, tier height, tier depth,
    flight length, steps per flight, tiers, front wall removed, stair depth, floor height."""
    if G[0] == 0:
        return -1e9
    ax, az = abs(x) - G[1], abs(z) - G[2]
    if G[8] > 0 and z > 0:
        az = -1e9
    d, u = (ax, z) if ax > az else (az, x)
    if d < -G[9]:
        return G[10]
    k = math.floor((d + G[9]) / G[4])
    if k >= G[7]:
        return G[10] + G[7] * G[3]
    f = d + G[9] - k * G[4]
    base = G[10] + k * G[3]
    if f < G[9]:
        w = u / G[5] + .5 * (int(k) & 1)
        tri = abs((w - math.floor(w)) * 2 - 1)
        # a landing in the middle of every flight pair
        s = math.floor(min(1., max(0., tri * 1.25 - .12)) * G[6]) / G[6]
        return base + s * G[3]
    return base + G[3] if d >= k * G[4] else base


@njit(cache=True, fastmath=True)
def trace_well(G, ox, oy, oz, dx, dy, dz, tmax, stp):
    if G[0] == 0:
        return -1., 0., 0., 0.
    top = G[10] + G[7] * G[3] + .01
    t = 0.
    if oy > top:
        if dy >= 0:
            return -1., 0., 0., 0.
        t = (top - oy) / dy
    lo = t
    if oy + dy * t < well(G, ox + dx * t, oz + dz * t):
        return -1., 0., 0., 0.
    while t < tmax:
        gap = oy + dy * t - well(G, ox + dx * t, oz + dz * t)
        if gap < 0:
            hi = t
            for _ in range(12):
                m = .5 * (lo + hi)
                if oy + dy * m < well(G, ox + dx * m, oz + dz * m):
                    hi = m
                else:
                    lo = m
            ax, ay, az = ox + dx * lo, oy + dy * lo, oz + dz * lo
            bx, by, bz = ox + dx * hi, oy + dy * hi, oz + dz * hi
            if by < well(G, ax, az) + 1e-9:
                return hi, 0., 1., 0.
            if by < well(G, bx, az):
                return hi, -1. if dx > 0 else 1., 0., 0.
            return hi, 0., 0., -1. if dz > 0 else 1.
        lo = t
        t += min(stp * 3, max(stp, gap * .3))
        if dy > 0 and oy + dy * t > top:
            return -1., 0., 0., 0.
    return -1., 0., 0., 0.


@njit(cache=True, fastmath=True)
def hash2(a, b):
    v = math.sin(a * 127.1 + b * 311.7) * 43758.5453
    return v - math.floor(v)


@njit(cache=True, fastmath=True)
def surface(G, q, hitwell, px, py, pz, nx, ny, nz, tm):
    """Ramp, step offset and own light of a surface point: bricks, scales, paper, wood, eyes."""
    if hitwell:
        k = math.floor((py - G[10] - 1e-4) / G[3])
        if ny > .5:
            j = hash2(math.floor(px * 1.1), math.floor(pz * 1.1))
            return 0, .55 + (.35 if j > .8 else 0.), 0.
        u = pz if abs(nx) > .5 else px
        v = py - G[10]
        # carved niches with a pointed arch in the riser of the tiers
        row = math.floor(v / .5)
        bu = u / 1.1 + .5 * (int(row) & 1)
        e = 0.
        fu, fv = bu - math.floor(bu), v / .5 - row
        if fv < .13 or fu < .06:
            e = -.95
        elif fv > .84:
            e = .3
        r = hash2(math.floor(bu), row)
        if r > .86:
            e -= .5
        elif r < .1:
            e += .4
        d = max(abs(px) - G[1], abs(pz) - G[2])
        w = u / G[5] + .5 * (int(k) & 1)
        a = w - math.floor(w) - .5
        back = d + G[9] - math.floor((d + G[9] - .02) / G[4]) * G[4]
        back = d + G[9] - math.floor((d + G[9] - .02) / G[4]) * G[4]
        if back < .1:  # front of the stairs: smooth pale stone with a line under every tread
            tri = min(1., max(0., abs(a) * 2 * 1.25 - .12)) * G[6]
            fy = v / G[3] - k
            under = math.floor(tri) / G[6] - fy
            if under < .07:
                return 1, .9, 0.
            if tri - math.floor(tri) < .12:
                return 1, -1.6, 0.
            return 1, -.7 - 1.2 * min(1., under * 1.2), 0.
        if back > G[9] - .1:
            fy = v / G[3] - k
            au = abs(a) * G[5]
            if fy > .9:
                return 1, .5, 0.
            top = .62 - .5 * (au / .75) ** 2
            if au < .75 and fy < top and G[11] > 0:
                if au > .6 or fy > top - .09:
                    return 1, .4, 0.
                return 2, -2.2 + fy * 1.2, 0.
        return 0, e, 0.
    m = int(q[17])
    if m == 10:  # snake: u along the body, angle around it
        bx, by, bz = q[4] - q[1], q[5] - q[2], q[6] - q[3]
        L = math.sqrt(bx * bx + by * by + bz * bz) + 1e-9
        bx /= L; by /= L; bz /= L
        h = min(1., max(0., ((px - q[1]) * bx + (py - q[2]) * by + (pz - q[3]) * bz) / L))
        s = q[21] + (q[22] - q[21]) * h
        sx, sy, sz = q[8], q[9], q[10]
        c = nx * sx + ny * sy + nz * sz
        tx, ty, tz = by * sz - bz * sy, bz * sx - bx * sz, bx * sy - by * sx
        w = math.atan2(nx * tx + ny * ty + nz * tz, c)
        if c < -.25:
            f = s * 2.6 - math.floor(s * 2.6)
            return 11, .4 if f > .3 else -1.1, 0.
        a, b = s * 2.2 + w * 1.6, s * 2.2 - w * 1.6
        g = min(a - math.floor(a), b - math.floor(b))
        dia = abs((s * .42 - math.floor(s * .42)) * 2 - 1) + abs(w) * .55
        if dia < .42:
            return 12, .4 if g > .2 else -.7, 0.
        if dia < .62:
            return 11, .2, 0.
        return 10, .3 if g > .2 else -.9, 0.
    x, y, z = loc(q, px, py, pz)
    if m == 20:  # letter hero: front with flap folds
        if abs(z) > q[6] - .03:
            fx, fy = abs(x) / q[4], y / q[5]
            s = 1. if z > 0 else -1.
            edge = fy - (1. - 1.15 * (1 - fx))
            if s > 0 and abs(edge) < .10:
                return 20, -1.15, 0.
            if s > 0 and edge > 0:
                return 20, .5, 0.
            if s < 0 and abs(fy + .1) < .06:
                return 20, -1.3, 0.
            return 20, 0., 0.
        return 20, -.5, 0.
    if m == 21:  # eye with a slit, looks along local z
        if z > 0 and abs(x) < q[4] * (.20 + q[22] * .4) and abs(y) < q[5] * .85:
            return 3, -9., 0.
        if z > 0 and x < -q[4] * .3 and y > q[5] * .28:
            return 22, 9., 1.
        return 21, 1.2 + q[21], q[21] * .3
    if m == 9:  # snake head: scales, a gold stripe down the nose, pale lips
        if y < -.45 * q[5] and q[21] < 1:
            return 11, .1, 0.
        if abs(x) < .1 * q[4] + .03 and z > -.2:
            return 11, .3, 0.
        a, b = z * 4.5 + x * 4.5, z * 4.5 - x * 4.5
        g = min(a - math.floor(a), b - math.floor(b))
        return (11, .2, 0.) if q[21] >= 1 else (10, .4 if g > .16 else -.8, 0.)
    if m == 13:  # wood
        a = x if abs(x) > abs(z) else z
        f = math.sin(y * 9 + a * 25) + math.sin(y * 3.1)
        return 13, -.7 if f > 1.2 else 0., 0.
    if m == 23:  # hood with two rings and a loop
        fx, fy = abs(x) / q[4], y / q[5]
        r = math.sqrt(((fx - .42) / .24) ** 2 + ((fy - .12) / .17) ** 2)
        if z < 0:
            r = 9.
        f = y * 5.2 - math.floor(y * 5.2)
        if z > 0 and fx < .17 and fy < .3:
            return 11, .3 if f > .3 else -1., 0.
        if r < .55:
            return 3, -4., 0.
        if r < 1.05:
            return 12, .8, 0.
        a, b = y * 5 + x * 5, y * 5 - x * 5
        g = min(a - math.floor(a), b - math.floor(b))
        return 10, .2 if g > .2 else -.8, 0.
    if m == 24:  # lamp flame and other lights
        h = (py - q[2]) / (q[5] - q[2] + 1e-6)
        c = max(0., -(nz * -1.))  # bright heart, orange rim and tip
        return 24, -1. - 5. * max(0., h) - (3. if abs(nx) > .75 else 0.), 1.
    if m == 25:  # cloth with stripe
        f = y * 6 - math.floor(y * 6)
        return 14, .4 if f > .35 else -.6, 0.
    if m == 26:  # dome with ribs
        w = math.atan2(z, x) / math.pi * 6
        return 1, -.9 if w - math.floor(w) < .16 else .1, 0.
    if m == 27:  # lit lettering
        return 27, 1.5 if z > 0 else -1.5, .45
    if m == 28:
        return 28, 1.2 if abs(z) > q[6] - .04 else -1.2, 0.
    if m == 29:  # plaster box with bricks
        a = x if abs(nx * q[8] + ny * q[9] + nz * q[10]) < .5 else z
        row = math.floor(y / .45)
        bu = a / .95 + .5 * (int(row) & 1)
        e = -.9 if (y / .45 - row < .13 or bu - math.floor(bu) < .06) else 0.
        return 0, e if abs(ny) < .7 else .5, 0.
    return m, 0., 0.


@njit(cache=True, fastmath=True)
def blocked(Q, T, G, px, py, pz, lx, ly, lz, far, act, skip):
    n, t0, t1 = cull(Q, px, py, pz, lx, ly, lz, act, 0., far)
    if n:
        t = max(t0, .02); t1 = min(t1, far)
        for _ in range(48):
            if t > t1:
                break
            d, b = dall(Q, T, act, n, px + lx * t, py + ly * t, pz + lz * t)
            if d < .004:
                return True
            t += max(d * .9, .012)
    if G[0] > 0:
        h, _, _, _ = trace_well(G, px, py, pz, lx, ly, lz, min(far, 40.), .12)
        if h > 0:
            return True
    return False


@njit(cache=True, fastmath=True)
def hit(Q, T, G, ox, oy, oz, dx, dy, dz, act, tmax, stp):
    tw, wx, wy, wz = trace_well(G, ox, oy, oz, dx, dy, dz, tmax, stp)
    lim = tw if tw > 0 else tmax
    n, t0, t1 = cull(Q, ox, oy, oz, dx, dy, dz, act, 0., lim)
    if n:
        t = t0; t1 = min(t1, lim)
        for _ in range(140):
            if t > t1:
                break
            d, b = dall(Q, T, act, n, ox + dx * t, oy + dy * t, oz + dz * t)
            if d < .003 + t * .00004:
                e = .006
                x, y, z = ox + dx * t, oy + dy * t, oz + dz * t
                a1, _ = dall(Q, T, act, n, x + e, y - e, z - e)
                a2, _ = dall(Q, T, act, n, x - e, y - e, z + e)
                a3, _ = dall(Q, T, act, n, x - e, y + e, z - e)
                a4, _ = dall(Q, T, act, n, x + e, y + e, z + e)
                nx, ny, nz = a1 - a2 - a3 + a4, -a1 - a2 + a3 + a4, -a1 + a2 - a3 + a4
                l = math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-9
                return t, nx / l, ny / l, nz / l, b
            t += max(d * .85, .003)
    if tw > 0:
        return tw, wx, wy, wz, -2
    return -1., 0., 0., 0., -1


@njit(cache=True, parallel=True, fastmath=True)
def render(Q, T, G, C, K, A, L, WL, tm, dith, BY, stp):
    """C camera: pos 3, right 3, up 3, forward 3, half height scale, ortho flag, tmax, screen shift x y.
    K sun: dir 3, power. A ambient: up, down, occlusion. L lamps: pos 3, power, reach, tint, shadow."""
    ramp = np.full((H, W), -1, np.int16)
    lev = np.zeros((H, W)); dep = np.full((H, W), 1e9); oid = np.zeros((H, W), np.int32)
    nor = np.zeros((H, W, 3)); emi = np.zeros((H, W)); tint = np.zeros((H, W, 4)); pos = np.zeros((H, W, 3))
    wat = np.zeros((H, W), np.uint8)
    for j in prange(H):
        act = np.zeros(400, np.int64); act2 = np.zeros(400, np.int64)
        for i in range(W):
            sx = (i + .5 + C[15] - W / 2) / (H / 2) * C[12]
            sy = (H / 2 - j - .5 + C[16]) / (H / 2) * C[12]
            if C[13] > 0:
                ox, oy, oz = C[0] + C[3] * sx + C[6] * sy, C[1] + C[4] * sx + C[7] * sy, C[2] + C[5] * sx + C[8] * sy
                dx, dy, dz = C[9], C[10], C[11]
            else:
                ox, oy, oz = C[0], C[1], C[2]
                dx, dy, dz = C[9] + C[3] * sx + C[6] * sy, C[10] + C[4] * sx + C[7] * sy, C[11] + C[5] * sx + C[8] * sy
                l = math.sqrt(dx * dx + dy * dy + dz * dz); dx /= l; dy /= l; dz /= l
            t, nx, ny, nz, b = hit(Q, T, G, ox, oy, oz, dx, dy, dz, act, C[14], stp)
            mir = 0
            if WL[0] > 0 and dy < 0:
                tw = (WL[1] - oy) / dy
                if tw > 0 and (t < 0 or tw < t) and (G[0] == 0 or well(G, ox + dx * tw, oz + dz * tw) < WL[1]):
                    x, z = ox + dx * tw, oz + dz * tw
                    # rings from up to three splashes and long quiet ripples
                    a = math.sin(z * 3.1 + tm * 2.1 + math.sin(x * 1.3 + tm)) * WL[2]
                    for s in range(3):
                        r = math.hypot(x - WL[4 + s * 3], z - WL[5 + s * 3]); age = WL[6 + s * 3]
                        if age > 0:
                            q = r - age * 3.2
                            a += math.exp(-q * q * 2.5) * math.sin(q * 6) * .35 * math.exp(-age * .9)
                    mx, my, mz = dx + a * .10, -dy, dz + a * .3
                    l = math.sqrt(mx * mx + my * my + mz * mz)
                    t, nx, ny, nz, b = hit(Q, T, G, x, WL[1] + .01, z, mx / l, my / l, mz / l, act, C[14], stp)
                    mir = 1
                    if a > .30:
                        mir = 2
                    dep[j, i] = tw; pos[j, i, 0] = x; pos[j, i, 1] = WL[1]; pos[j, i, 2] = z
                    wat[j, i] = mir
                    ox, oy, oz = x, WL[1] + .01, z
                    dx, dy, dz = mx / l, my / l, mz / l
            if t < 0:
                if mir:
                    oid[j, i] = 9000
                continue
            x, y, z = ox + dx * t, oy + dy * t, oz + dz * t
            q = Q[max(b, 0)]
            m, off, em = surface(G, q, b == -2, x, y, z, nx, ny, nz, tm)
            ex, ey, ez = x + nx * .02, y + ny * .02, z + nz * .02
            v = A[0] * (.5 + .5 * ny) + A[1] * (.5 - .5 * ny) + .12 * A[0] * nx
            if A[2] > 0:  # short occlusion probes, well and things alike
                oc = 0.
                for s in range(1, 4):
                    r = .16 * s
                    n, _, _ = cull(Q, ex, ey, ez, nx, ny, nz, act2, .5, r)
                    d = r
                    if n:
                        d, _ = dall(Q, T, act2, n, x + nx * r, y + ny * r, z + nz * r)
                    if G[0] > 0:
                        hx, hy, hz = x + nx * r * 1.6, y + ny * r * 1.6 + r * .6, z + nz * r * 1.6
                        if well(G, hx + .2 * s, hz) > hy: d -= r * .5
                        if well(G, hx - .2 * s, hz) > hy: d -= r * .5
                        if well(G, hx, hz + .2 * s) > hy: d -= r * .5
                        if well(G, hx, hz - .2 * s) > hy: d -= r * .5
                    oc += max(0., r - d) / r
                v *= max(.25, 1 - A[2] * oc / 3)
            c = nx * K[0] + ny * K[1] + nz * K[2]
            if c > 0 and K[3] > 0 and em < 1:
                if not blocked(Q, T, G, ex, ey, ez, K[0], K[1], K[2], 60., act2, b):
                    v += K[3] * min(1., c * 1.25)
                    if m in (9, 10, 11, 12, 15, 16, 23, 27, 28):  # shine
                        hx, hy, hz = K[0] - dx, K[1] - dy, K[2] - dz
                        l = math.sqrt(hx * hx + hy * hy + hz * hz)
                        s = (nx * hx + ny * hy + nz * hz) / l
                        if s > .955:
                            off += 2.2
            for s in range(L.shape[0]):
                lx, ly, lz = L[s, 0] - x, L[s, 1] - y, L[s, 2] - z
                d = math.sqrt(lx * lx + ly * ly + lz * lz) + 1e-6
                if d > L[s, 4]:
                    continue
                c = (nx * lx + ny * ly + nz * lz) / d
                c = max(0., c * .85 + .15)
                f = 1 - d / L[s, 4]
                g = L[s, 3] * c * f * f
                if g < .01:
                    continue
                if L[s, 6] > 0 and blocked(Q, T, G, ex, ey, ez, lx / d, ly / d, lz / d, d - .3, act2, b):
                    continue
                v += g
                tint[j, i, int(L[s, 5])] += g
            lv = v * 7 + off
            if em >= 1:
                lv = 7. + min(0., off)
            elif em > 0:
                lv = max(lv, 7 * em + off)
            ramp[j, i] = m
            lev[j, i] = lv - (1.1 if mir else 0.)
            emi[j, i] = em
            oid[j, i] = (int(q[18]) if b >= 0 else 1) + (5000 if mir else 0)
            nor[j, i, 0] = nx; nor[j, i, 1] = ny; nor[j, i, 2] = nz
            if not mir:
                dep[j, i] = t; pos[j, i, 0] = x; pos[j, i, 1] = y; pos[j, i, 2] = z
    return ramp, lev, dep, oid, nor, emi, tint, pos, wat


def ramp8(*hexes):
    """Eight steps from three or more hand-picked colours, dark to light."""
    c = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in hexes], float)
    x = np.linspace(0, len(c) - 1, 8)
    return np.stack([np.interp(x, range(len(c)), c[:, k]) for k in range(3)], 1)


R = np.zeros((40, 8, 3))
R[0] = ramp8("#1d1030", "#4a2140", "#8c3f45", "#c76b48", "#eba25c", "#ffd98c")   # sandstone
R[1] = ramp8("#2a1838", "#6a3350", "#b5605a", "#eba06a", "#ffd793", "#fff3cd")   # carved light stone
R[2] = ramp8("#0c0820", "#1b1038", "#33184a", "#5b2a58", "#93465c")              # deep niche
R[3] = ramp8("#0a0716", "#15102a", "#2a2140")                                    # ink
R[4] = ramp8("#2b0a1c", "#5e1026", "#a3202e", "#e0443a", "#ff8a5c")              # mouth
R[5] = ramp8("#3a2438", "#8b6a72", "#d9c3ad", "#fff6df", "#ffffff")              # fang, bone
R[9] = ramp8("#061a22", "#0a3a38", "#12694a", "#2f9e4f", "#86cf55", "#e3f58a")
R[10] = ramp8("#061a22", "#0a3a38", "#12694a", "#2f9e4f", "#86cf55", "#e3f58a")  # snake green
R[11] = ramp8("#2e1a2a", "#75452f", "#c08236", "#f0be4e", "#ffeb9a", "#fffbe0")  # snake gold
R[12] = ramp8("#1c0826", "#5a1030", "#a81f38", "#e84a3c", "#ff9160")             # snake red
R[13] = ramp8("#22122a", "#4d2733", "#8a4a35", "#c07a42", "#e9b066", "#ffe3a0")  # wood
R[14] = ramp8("#2c0a2a", "#7a1236", "#c9233f", "#f4553f", "#ff9a62")             # scarf
R[15] = ramp8("#3a1c22", "#8a4a1e", "#d68a1e", "#ffc93a", "#fff08a", "#ffffe4")  # gold metal
R[16] = ramp8("#0c1438", "#163a78", "#2470c0", "#4cb2ee", "#a8ecff", "#f4ffff")  # blue enamel
R[17] = ramp8("#0a2030", "#0f5648", "#22965a", "#66d466", "#d2ff96")             # leaf, good
R[18] = ramp8("#1a1030", "#3c2a58", "#6d5488", "#a78bb4", "#e3cfe0")             # dusk cloth
R[19] = ramp8("#3a1040", "#8a1f6a", "#d63f86", "#ff7fa0", "#ffd0c8")             # rani pink
R[20] = ramp8("#3b2348", "#7a5270", "#b98d8c", "#e8c9a4", "#fff0cf", "#fffdf2")  # paper
R[21] = ramp8("#5a2a10", "#c46a12", "#ffb31e", "#ffe84a", "#ffffb0")             # snake eye
R[22] = ramp8("#ffffff", "#ffffff")
R[24] = ramp8("#f2542a", "#ff9a2e", "#ffd75a", "#fffbe0")                                   # flame
R[27] = ramp8("#4a1430", "#b0283a", "#ff6a35", "#ffb63e", "#fff07e", "#fffbe0")  # lit letters
R[28] = ramp8("#2a1838", "#7a5270", "#e8c9a4", "#fff0cf", "#fffdf2")             # cream letters
R[30] = ramp8("#0a0a24", "#122a4a", "#1c5a72", "#3f9a9a", "#a4e6cc")             # water
TINTS = np.array([[1.25, .86, .52], [.55, .9, 1.35], [.62, 1.25, .72], [1.35, .55, .55]])


def shade(buf, BY=BAYER, fog=None, grade=None, dith=.35, outline=True, sky=None, water=30):
    """Turn light into ramp steps, draw outlines and lit edges, add coloured light and distance."""
    ramp, lev, dep, oid, nor, emi, tint, pos, wat = buf
    by = np.tile(BY, (H // 4 + 1, W // 4 + 1))[:H, :W]
    miss = ramp < 0
    lv = lev.copy()
    if outline:
        d = np.where(miss & (oid == 0), 60., np.minimum(dep, 60.))
        for ax, sh in ((0, 1), (0, -1), (1, 1), (1, -1)):
            nd, no = np.roll(d, sh, ax), np.roll(oid, sh, ax)
            nn = np.roll(nor, sh, ax)
            if ax == 0: bad = np.s_[0 if sh > 0 else -1, :]
            else: bad = np.s_[:, 0 if sh > 0 else -1]
            back = (d - nd > .12) & (no != oid)          # we sit behind another thing: its outline
            fold = (np.abs(d - nd) < .12 + d * .01) & ((nor * nn).sum(-1) < .55) & (no == oid) & ~miss
            up = (nor[..., 1] > nn[..., 1] + .3)
            back[bad] = False; fold[bad] = False
            strong = back & (no > 1) & (no < 5000) & (oid < 5000)
            lv = np.where(strong, np.minimum(lv - 2.2, 1.2), lv)
            lv = np.where(back & (no == 1), lv - .9, lv)
            lv = np.where(fold & up, lv + .8, lv)
    st = np.clip(np.floor(lv + by * dith + .5), 0, 7).astype(int)
    out = R[np.maximum(ramp, 0), st]
    s = tint.sum(-1, keepdims=True)
    if s.max() > 0:
        col = np.tensordot(tint, TINTS, 1) / (s + 1e-6)
        share = np.round(np.clip(s / .55, 0, 1) * 5 + by[..., None] * .5) / 5
        glow = (emi < 1)[..., None]
        out = np.where(glow, out * (1 + (col - 1) * share * .75), out)
    if fog is not None:
        c, near, far, top = fog
        f = np.clip((dep - near) / (far - near), 0, 1) * top
        f = np.clip(np.round(f * 7 + by * .9) / 7, 0, 1)[..., None]
        out = out * (1 - f) + np.array(c, float) * f
    if sky is not None:
        out = np.where((miss & (wat == 0))[..., None], sky, out)
    w = wat > 0
    if w.any():
        refl = np.where((miss)[..., None], (sky if sky is not None else out)[::-1] * .8, out)
        wc = R[water]
        lum = refl.mean(-1) / 255
        q = np.clip(np.floor(lum * 6 + by * .4 + .4), 0, 6).astype(int)
        out = np.where(w[..., None], wc[q] * .72 + refl * .28, out)
        out = np.where((wat == 2)[..., None], wc[np.minimum(q + 2, 7)], out)
    if grade is not None:
        lo, hi = np.array(grade[0], float), np.array(grade[1], float)
        l = out.mean(-1, keepdims=True) / 255
        out = out * (lo * (1 - l) + hi * l)
    return np.clip(out, 0, 255)


class Scene:
    def __init__(s):
        s.q, s.t, s.lamps, s.id = [], [], [], 10
        s.sun = (np.array([.4, .75, .5]), .6); s.amb = (.42, .2, .6)
        s.G = np.zeros(12); s.WL = np.zeros(14); s.bake = {}

    def new(s):
        s.id += 1
        return s.id

    def _add(s, ty, c, h, r, M, mat, k=0., e20=0., e21=0., e22=0., cen=None, bound=1.):
        q = np.zeros(NC)
        q[0] = ty; q[1:4] = c; q[4:7] = h; q[7] = r
        q[8:17] = (np.eye(3) if M is None else M.T).ravel()
        q[17] = mat; q[18] = s.id; q[19] = k; q[20] = e20; q[21] = e21; q[22] = e22
        q[23:26] = c if cen is None else cen; q[26] = bound + k
        s.q.append(q)

    def box(s, c, h, mat, M=None, r=.03, k=0.):
        s._add(BOX, c, h, min(r, min(h) * .99), M, mat, k, bound=float(np.linalg.norm(h)))

    def ell(s, c, h, mat, M=None, k=0., e21=0., e22=0., half=0.):
        s._add(ELL, c, h, 0, M, mat, k, e20=half, e21=e21, e22=e22, bound=float(max(h)) * 1.02)

    def cap(s, a, b, ra, mat, rb=None, k=0., u=(0, 0), ref=(0, 0, 1)):
        a, b = np.asarray(a, float), np.asarray(b, float)
        rb = ra if rb is None else rb
        M = np.zeros((3, 3)); M[:, 0] = ref
        s._add(CAP, a, b, ra, M, mat, k, e20=rb, e21=u[0], e22=u[1], cen=(a + b) / 2,
               bound=float(np.linalg.norm(b - a) / 2 + max(ra, rb)))

    def cyl(s, c, r, h, mat, M=None):
        s._add(CYL, c, (r, h, r), 0, M, mat, bound=math.hypot(r, h))

    def text(s, field, c, height, mat, M=None, depth=.12):
        """field: signed distance picture from words(), height: units of its full picture height."""
        if id(field) not in s.bake:
            s.bake[id(field)] = len(s.t); s.t.append(field)
        u = height / field.shape[0]
        s._add(TXT, c, (field.shape[1] * u / 2, height / 2, depth), 0, M, mat, e21=s.bake[id(field)], e22=u,
               bound=math.hypot(field.shape[1] * u / 2, height / 2) + depth)

    def lamp(s, p, power, reach, tint=0, shadow=0):
        s.lamps.append([*p, power, reach, tint, shadow])

    def render(s, cam, tm=0., dith=.35, stp=.06):
        Q = np.array(s.q) if s.q else np.zeros((1, NC)) + np.array([0, 0, -1e6, 0] + [0.] * (NC - 4))
        if s.t:
            hh, ww = max(t.shape[0] for t in s.t), max(t.shape[1] for t in s.t)
            T = np.full((len(s.t), hh, ww), 9.)
            for i, t in enumerate(s.t):
                a, b = (hh - t.shape[0]) // 2, (ww - t.shape[1]) // 2
                big = np.pad(t, ((a, hh - t.shape[0] - a), (b, ww - t.shape[1] - b)), mode="edge")
                T[i] = big
        else:
            T = np.zeros((1, 2, 2))
        d = np.array(s.sun[0], float); K = np.array([*(d / np.linalg.norm(d)), s.sun[1]])
        L = np.array(s.lamps, float) if s.lamps else np.zeros((0, 7))
        return render(Q, T, s.G, cam, K, np.array(s.amb, float), L, s.WL, tm, dith, BAYER, stp)


def camera(pos, look, fov=40., ortho=None, roll=0., tmax=80., shift=(0, 0)):
    p, l = np.array(pos, float), np.array(look, float)
    f = l - p; f /= np.linalg.norm(f)
    up = np.array([0, 1., 0]) if abs(f[1]) < .995 else np.array([0, 0, -1.])
    r = np.cross(f, up); r /= np.linalg.norm(r); u = np.cross(r, f)
    if roll:
        c, s = math.cos(roll), math.sin(roll)
        r, u = r * c + u * s, u * c - r * s
    k = ortho if ortho else math.tan(math.radians(fov) / 2)
    return np.array([*p, *r, *u, *f, k, 1. if ortho else 0., tmax, *shift], float)


def rot(yaw=0., pitch=0., roll=0.):
    cy, sy, cp, sp, cr, sr = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch), math.cos(roll), math.sin(roll)
    Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); P = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]])
    Z = np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]])
    return Y @ P @ Z
