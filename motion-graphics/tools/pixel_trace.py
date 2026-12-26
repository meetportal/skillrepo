"""Ray caster of the pixel stage: signed distance objects, hard shadows, contact shade, sea, mirror, at the size of the pixel grid."""
import numpy as np
from numba import njit, prange

BOX, BALL, CAP, CYL, RING, GLYPH, CONE = range(7)
UNION, SMOOTH, CUT, SMOOTHCUT, BOTH = range(5)
PATTERNS = ["flat", "blocks", "planks", "envelope", "rock", "metal", "lines", "stripes", "mossy", "eye", "tiles", "bark", "cloth", "bricks"]
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], np.float32) + 0.5) / 16
J = dict(fastmath=True, cache=True)


@njit(inline="always", **J)
def h3(x, y, z):
    n = (int(x) * 374761393 + int(y) * 668265263 + int(z) * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    n = ((n ^ (n >> 15)) * 2246822519) & 0xFFFFFFFF
    return np.float32((n ^ (n >> 16)) & 0xFFFFFF) / np.float32(16777216.0)


@njit(**J)
def vnoise(x, y, z):
    xi, yi, zi = np.floor(x), np.floor(y), np.floor(z)
    u, v, w = x - xi, y - yi, z - zi
    u, v, w = u * u * (3 - 2 * u), v * v * (3 - 2 * v), w * w * (3 - 2 * w)
    s = np.float32(0)
    for i in range(2):
        for j in range(2):
            for k in range(2):
                s += (u if i else 1 - u) * (v if j else 1 - v) * (w if k else 1 - w) * h3(xi + i, yi + j, zi + k)
    return s


@njit(**J)
def prim_dist(P, i, x, y, z, A):
    q = P[i]
    x -= q[13]; y -= q[14]; z -= q[15]
    a = q[4] * x + q[5] * y + q[6] * z
    b = q[7] * x + q[8] * y + q[9] * z
    c = q[10] * x + q[11] * y + q[12] * z
    t = int(q[0])
    if t == BOX:
        r = q[19]
        u, v, w = abs(a) - q[16] + r, abs(b) - q[17] + r, abs(c) - q[18] + r
        mu, mv, mw = max(u, 0), max(v, 0), max(w, 0)
        return np.sqrt(mu * mu + mv * mv + mw * mw) + min(max(u, max(v, w)), 0) - r
    if t == BALL:
        u, v, w = a / q[16], b / q[17], c / q[18]
        k0 = np.sqrt(u * u + v * v + w * w)
        u /= q[16]; v /= q[17]; w /= q[18]
        k1 = np.sqrt(u * u + v * v + w * w)
        return k0 * (k0 - 1) / (k1 + 1e-6)
    if t == CAP:
        h, r1, r2 = q[16], q[17], q[18]
        f = np.sqrt(a * a + c * c)
        m = (r1 - r2) / h
        n = np.sqrt(max(0.0, 1 - m * m))
        k = -m * f + n * b
        if k < 0:
            return np.sqrt(f * f + b * b) - r1
        if k > n * h:
            return np.sqrt(f * f + (b - h) ** 2) - r2
        return f * n + b * m - r1
    if t == CYL:
        r = q[18]
        u, v = np.sqrt(a * a + c * c) - q[16] + r, abs(b) - q[17] + r
        mu, mv = max(u, 0), max(v, 0)
        return min(max(u, v), 0) + np.sqrt(mu * mu + mv * mv) - r
    if t == RING:
        u = np.sqrt(a * a + c * c) - q[16]
        return np.sqrt(u * u + b * b) - q[17]
    if t == CONE:
        h, r1, r2 = q[16], q[17], q[18]
        f = np.sqrt(a * a + c * c)
        s = min(max((b + h) / (2 * h), 0), 1)
        m = (r1 - r2) / (2 * h)
        side = (f - (r1 + (r2 - r1) * (b + h) / (2 * h))) / np.sqrt(1 + m * m)
        return max(side, abs(b) - h)
    hw, hh, hd = q[16], q[17], q[18]
    u, v = abs(a) - hw, abs(b) - hh
    mu, mv = max(u, 0), max(v, 0)
    out = np.sqrt(mu * mu + mv * mv)
    W, H = int(q[20]), int(q[21])
    px = min(max((a / hw + 1) * 0.5 * W - 0.5, 0), W - 1.001)
    py = min(max((1 - b / hh) * 0.5 * H - 0.5, 0), H - 1.001)
    ix, iy = int(px), int(py)
    fx, fy = px - ix, py - iy
    o = int(q[19]) + iy * W + ix
    d = ((A[o] * (1 - fx) + A[o + 1] * fx) * (1 - fy) + (A[o + W] * (1 - fx) + A[o + W + 1] * fx) * fy) * (2 * hw / W)
    d = d + out if out > 0 else d
    w = abs(c) - hd
    mu, mv = max(d, 0), max(w, 0)
    return min(max(d, w), 0) + np.sqrt(mu * mu + mv * mv)


@njit(**J)
def obj_dist(O, P, A, i, x, y, z):
    o = O[i]
    a = o[0] * x + o[1] * y + o[2] * z + o[3]
    b = o[4] * x + o[5] * y + o[6] * z + o[7]
    c = o[8] * x + o[9] * y + o[10] * z + o[11]
    s = int(o[17])
    d, best, near = np.float32(1e9), np.float32(1e9), s
    for k in range(s, s + int(o[18])):
        e = prim_dist(P, k, a, b, c, A)
        op = int(P[k, 1])
        if op == UNION:
            if e < d:
                d = e
            if e < best:
                best = e; near = k
        elif op == SMOOTH:
            r = P[k, 2]
            h = max(r - abs(d - e), 0) / r
            d = min(d, e) - h * h * r * 0.25
            if e < best:
                best = e; near = k
        elif op == CUT:
            if -e > d:
                d = -e; near = k
        elif op == SMOOTHCUT:
            r = P[k, 2]
            h = max(r - abs(d + e), 0) / r
            if -e > d:
                near = k
            d = max(d, -e) + h * h * r * 0.25
        else:
            if e > d:
                d = e; near = k
    if o[20] > 0:
        f = o[21]
        d += o[20] * (vnoise(a * f + o[27], b * f, c * f) + 0.5 * vnoise(a * f * 2.3, b * f * 2.3 + o[27], c * f * 2.3) - 0.75)
    return d * o[12], near


@njit(**J)
def march(O, P, A, i, px, py, pz, dx, dy, dz, t0, t1, eps):
    o = O[i]
    cx, cy, cz = o[13] - px, o[14] - py, o[15] - pz
    b = cx * dx + cy * dy + cz * dz
    c = cx * cx + cy * cy + cz * cz - o[16] * o[16]
    q = b * b - c
    if q <= 0:
        return np.float32(-1), 0
    q = np.sqrt(q)
    t, end = max(t0, b - q), min(t1, b + q)
    if t >= end:
        return np.float32(-1), 0
    k = np.float32(0.72) if o[20] > 0 else np.float32(0.97)
    for _ in range(90):
        d, near = obj_dist(O, P, A, i, px + dx * t, py + dy * t, pz + dz * t)
        if d < eps * (1 + t):
            return t, near
        t += d * k
        if t >= end:
            break
    return np.float32(-1), 0


@njit(**J)
def nearest(O, P, A, px, py, pz, dx, dy, dz, t0, t1, mask, skip):
    best, bo, bp = np.float32(t1), -1, 0
    for i in range(len(O)):
        if int(O[i, 22]) & mask == 0 or i == skip:
            continue
        t, near = march(O, P, A, i, px, py, pz, dx, dy, dz, t0, best, np.float32(0.0006))
        if t > 0 and t < best:
            best, bo, bp = t, i, near
    return best, bo, bp


@njit(**J)
def normal(O, P, A, i, x, y, z, e):
    a = obj_dist(O, P, A, i, x + e, y - e, z - e)[0]
    b = obj_dist(O, P, A, i, x - e, y - e, z + e)[0]
    c = obj_dist(O, P, A, i, x - e, y + e, z - e)[0]
    d = obj_dist(O, P, A, i, x + e, y + e, z + e)[0]
    nx, ny, nz = a - b - c + d, -a - b + c + d, -a + b - c + d
    s = 1 / (np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-9)
    return nx * s, ny * s, nz * s


@njit(**J)
def open_space(O, P, A, x, y, z, reach, mask):
    d = np.float32(reach)
    for i in range(len(O)):
        o = O[i]
        if int(o[22]) & mask == 0:
            continue
        cx, cy, cz = o[13] - x, o[14] - y, o[15] - z
        r = o[16] + d
        if cx * cx + cy * cy + cz * cz < r * r:
            e = obj_dist(O, P, A, i, x, y, z)[0]
            if e < d:
                d = e
    return d


@njit(**J)
def pattern(m, x, y, z, nx, ny, nz, seed):
    """Drawing on a material in the prim's own space. Gives a change of tone and which ramp to use."""
    kind, s = int(m[0]), m[1]
    if kind == 0:
        return np.float32(0), 0
    ax, ay, az = abs(nx), abs(ny), abs(nz)
    if ay > ax and ay > az:
        u, v, side = x, z, 1
    elif ax > az:
        u, v, side = z, y, 0
    else:
        u, v, side = x, y, 2
    if kind in (1, 13):
        w = 2.1 if kind == 13 else 1.55
        row = np.floor(v * s)
        c = u * s / w + (row % 2) * 0.5 + (0 if kind == 13 else (h3(row, seed, 3) - 0.5) * 0.4)
        col = np.floor(c)
        fu, fv = (c - col) * w, v * s - row
        g = 0.09
        r = h3(col, row, seed + side * 7)
        if fu < g or fv < g:
            return np.float32(-0.34), 0
        dv = (r - 0.5) * 0.22
        if fv > 1 - g * 1.6 or fu < g * 2.4:
            dv += 0.13
        elif fv < g * 2.4 or fu > w - g * 1.5:
            dv -= 0.1
        if h3(np.floor(u * s * 6), np.floor(v * s * 6), seed) > 0.93:
            dv -= 0.12
        return np.float32(dv), 0
    if kind == 10:
        cu, cv = np.floor(u * s), np.floor(v * s)
        fu, fv = u * s - cu, v * s - cv
        if fu < 0.06 or fv < 0.06:
            return np.float32(-0.28), 0
        dv = (h3(cu, cv, seed) - 0.5) * 0.14 + (0.1 if (fu < 0.14 or fv > 0.92) else 0)
        return np.float32(dv), int((cu + cv) % 2) if m[3] >= 0 else 0
    if kind == 2:
        c = np.floor(u * s)
        f = u * s - c
        if f < 0.1:
            return np.float32(-0.32), 0
        return np.float32((h3(c, seed, 1) - 0.5) * 0.2 + (0.12 if f < 0.24 else 0) - (0.13 if vnoise(c * 7 + f * 3, v * s * 0.6, seed) > 0.68 else 0)), 0
    if kind == 3:
        if az < 0.7:
            return np.float32(0), 0
        X, Y = x * s, y * s
        fold = 0.52 - 0.72 * (1 - abs(X))
        if nz < 0:
            fold = -0.62 + 0.62 * (1 - abs(X)) - 0.1
            return np.float32(-0.3 if abs(Y - fold) < 0.07 else -0.05 if Y < fold else 0), 0
        if abs(Y - fold) < 0.045:
            return np.float32(-0.26), 0
        if Y < fold and Y > fold - 0.13:
            return np.float32(-0.1), 0
        return np.float32(0.05 if Y > fold else 0), 0
    if kind == 4:
        q = vnoise(x * s + seed, y * s * 1.6, z * s)
        r = vnoise(x * s * 3.1, y * s * 4.2 + seed, z * s * 3.1)
        return np.float32((q - 0.5) * 0.42 + (-0.2 if r > 0.7 else 0.08 if r < 0.28 else 0)), 0
    if kind == 5:
        cu, cv = np.floor(u * s), np.floor(v * s)
        fu, fv = u * s - cu, v * s - cv
        if fu < 0.05 or fv < 0.05:
            return np.float32(-0.3), 0
        ru, rv = min(fu, 1 - fu) - 0.16, min(fv, 1 - fv) - 0.16
        if ru * ru + rv * rv < 0.0035:
            return np.float32(0.24 if rv > -0.01 else -0.2), 0
        scr = vnoise(u * s * 2 + v * s * 9, v * s * 1.2, seed + cu * 3)
        return np.float32((h3(cu, cv, seed) - 0.5) * 0.16 + (0.1 if fu < 0.1 or fv > 0.93 else 0) - (0.12 if scr > 0.74 else 0)), 0
    if kind == 6:
        if az < 0.6:
            return np.float32(0), 0
        X, Y = x * s, y * s
        if Y > 0.52:
            return np.float32(0.1), 1
        r = np.floor((Y + 1) * 5.5)
        f = (Y + 1) * 5.5 - r
        if abs(X) < 0.74 and f > 0.38 and f < 0.72 and X < -0.1 + 0.8 * h3(r, seed, 5):
            return np.float32(-0.36), 0
        return np.float32(0), 0
    if kind == 7:
        return np.float32(0), int(np.floor((x + y * 0.7 + z * 0.4) * s)) & 1
    if kind == 8:
        n = vnoise(x * s * 1.4 + seed, y * s, z * s * 1.4)
        if ny > 0.55 + (n - 0.5) * 0.7:
            g = h3(np.floor(x * s * 5), np.floor(z * s * 5), seed)
            return np.float32((g - 0.45) * 0.3), 1
        return np.float32((n - 0.5) * 0.36), 0
    if kind == 9:
        return np.float32(0), 0
    if kind == 11:
        q = vnoise(np.arctan2(z, x) * 3 * s, y * s * 0.6, seed)
        return np.float32(-0.3 if q > 0.62 else (q - 0.4) * 0.35), 0
    if kind == 12:
        return np.float32(0.1 * np.sin((x * 0.8 + y * 0.35) * s * 6.28)), 0
    return np.float32(0), 0


@njit(**J)
def tone(ramp, v, d):
    x = min(max(v, 0), 0.999) * 6
    i = int(x)
    f = min(max((x - i - 0.34) / 0.32, 0), 1)
    if f > d and i < 5:
        i += 1
    return 4 + 3 * i


@njit(**J)
def sky_at(sky, dens, yaw0, dx, dy, dz):
    H, W = sky.shape[:2]
    az = np.arctan2(-dx, dz) - yaw0
    el = np.arcsin(min(max(dy, -1), 1))
    x = int(np.floor(az * dens + W * 0.5)) % W
    y = int(np.floor(H * 0.72 - el * dens))
    y = min(max(y, 0), H - 1)
    return sky[y, x, 0], sky[y, x, 1], sky[y, x, 2]


@njit(**J)
def light(O, P, A, M, L, G, i, k, x, y, z, nx, ny, nz, px, py, full):
    """Colour of a hit. L: rows of point lights. G: the global numbers of the frame."""
    o = O[i]
    m = M[int(P[k, 3]) if o[26] < 0 else int(o[26])]
    a = o[0] * x + o[1] * y + o[2] * z + o[3] - P[k, 13]
    b = o[4] * x + o[5] * y + o[6] * z + o[7] - P[k, 14]
    c = o[8] * x + o[9] * y + o[10] * z + o[11] - P[k, 15]
    q = P[k]
    lx, ly, lz = q[4] * a + q[5] * b + q[6] * c, q[7] * a + q[8] * b + q[9] * c, q[10] * a + q[11] * b + q[12] * c
    a = o[0] * nx + o[1] * ny + o[2] * nz
    b = o[4] * nx + o[5] * ny + o[6] * nz
    c = o[8] * nx + o[9] * ny + o[10] * nz
    s = 1 / (np.sqrt(a * a + b * b + c * c) + 1e-9)
    a *= s; b *= s; c *= s
    dv, alt = pattern(m, lx, ly, lz, q[4] * a + q[5] * b + q[6] * c, q[7] * a + q[8] * b + q[9] * c, q[10] * a + q[11] * b + q[12] * c, o[27])
    if m[0] > 0:
        ux, uy, uz = x - G[27], y - G[28], z - G[29]
        r = np.sqrt(ux * ux + uy * uy + uz * uz) + 1e-6
        foot = r * G[30] / max(0.04, abs(ux * nx + uy * ny + uz * nz) / r)
        dv *= min(1, max(0, 1.35 - foot * m[1] * 3.2))
    if alt:
        m = M[int(m[3])]
    d = BAYER[py & 3, px & 3]
    d = 0.5 + (d - 0.5) * G[20]
    if m[2] > 0:
        j = tone(m, min(0.999, m[2] * o[25] + dv), d)
        return m[j], m[j + 1], m[j + 2], np.float32(1), m
    occ = np.float32(1)
    if full:
        r1 = np.float32(0.5) * G[21]
        e = open_space(O, P, A, x + nx * r1, y + ny * r1, z + nz * r1, r1, 2)
        occ = 0.45 + 0.55 * min(max(e / r1, 0), 1)
    amb = G[3] * (0.62 + 0.38 * ny) * occ
    cr, cg, cb, w = G[4] * amb, G[5] * amb, G[6] * amb, amb
    ndl = nx * G[7] + ny * G[8] + nz * G[9]
    if ndl > 0 and G[10] > 0:
        lit = np.float32(1)
        if full:
            for j in range(len(O)):
                if int(O[j, 22]) & 2 and march(O, P, A, j, x + nx * 0.03, y + ny * 0.03, z + nz * 0.03, G[7], G[8], G[9], np.float32(0.02), np.float32(90), np.float32(0.001))[0] > 0:
                    lit = np.float32(0); break
        e = min(ndl * 1.25, 1) * G[10] * lit
        cr += G[11] * e; cg += G[12] * e; cb += G[13] * e; w += e
    for j in range(len(L)):
        ux, uy, uz = L[j, 0] - x, L[j, 1] - y, L[j, 2] - z
        r2 = ux * ux + uy * uy + uz * uz
        if r2 > L[j, 7] ** 2:
            continue
        r = np.sqrt(r2) + 1e-5
        ndl = (nx * ux + ny * uy + nz * uz) / r
        if ndl <= 0:
            continue
        f = 1 - r / L[j, 7]
        e = L[j, 6] * f * f * min(1, ndl * 1.4)
        if full and L[j, 8] > 0:
            for n in range(len(O)):
                if int(O[n, 22]) & 2 and march(O, P, A, n, x + nx * 0.03, y + ny * 0.03, z + nz * 0.03, ux / r, uy / r, uz / r, np.float32(0.02), r - 0.1, np.float32(0.001))[0] > 0:
                    e = np.float32(0); break
        cr += L[j, 3] * e; cg += L[j, 4] * e; cb += L[j, 5] * e; w += e
    v = min(w, 1.25) * 0.86 + dv * (0.35 + 0.65 * min(w, 1)) + (0.0 if occ > 0.7 else -0.05)
    j = tone(m, v, d)
    k3 = 3 / (cr + cg + cb + 1e-6)
    t = G[22]
    r, g, b = m[j] * (1 - t + t * cr * k3), m[j + 1] * (1 - t + t * cg * k3), m[j + 2] * (1 - t + t * cb * k3)
    if o[25] < 0:
        f = min(-o[25], 1)
        r, g, b = r + (1.0 - r) * f, g + (0.98 - g) * f, b + (0.94 - b) * f
    return r, g, b, np.float32(0), m


@njit(**J)
def sea_wave(x, z, t, s):
    return vnoise(x * s + t * 0.35, z * s * 1.0, t * 0.3) + 0.5 * vnoise(x * s * 2.1 - t * 0.5, z * s * 2.1 + 9, t * 0.45)


@njit(parallel=True, **J)
def trace(O, P, A, M, L, G, sky, cam, W, H):
    """cam: position, right, up, forward, tan(half height), first pixel. Gives colour, depth, object, prim, glow, normal."""
    col = np.zeros((H, W, 3), np.float32)
    dep = np.full((H, W), np.float32(1e6))
    own = np.full((H, W), -1, np.int32)
    prm = np.zeros((H, W), np.int32)
    glo = np.zeros((H, W), np.float32)
    nor = np.zeros((H, W, 3), np.float32)
    ex, ey, ez = cam[0], cam[1], cam[2]
    sea, now = G[14], G[0]
    for py in prange(H):
        for px in range(W):
            u = (px + 0.5 - cam[13] - W * 0.5) / (H * 0.5) * cam[12]
            v = (H * 0.5 - py - 0.5 + cam[14]) / (H * 0.5) * cam[12]
            dx = cam[9] + cam[3] * u + cam[6] * v
            dy = cam[10] + cam[4] * u + cam[7] * v
            dz = cam[11] + cam[5] * u + cam[8] * v
            s = 1 / np.sqrt(dx * dx + dy * dy + dz * dz)
            dx *= s; dy *= s; dz *= s
            far = np.float32(G[31])
            ts = np.float32(1e6)
            if G[15] > 0 and dy < -1e-4 and ey > sea:
                ts = (sea - ey) / dy
            t, i, k = nearest(O, P, A, ex, ey, ez, dx, dy, dz, np.float32(0.05), min(far, ts), 1, -1)
            d = BAYER[py & 3, px & 3]
            if i >= 0:
                x, y, z = ex + dx * t, ey + dy * t, ez + dz * t
                nx, ny, nz = normal(O, P, A, i, x, y, z, np.float32(max(0.002, 0.0007 * t)))
                r, g, b, e, m = light(O, P, A, M, L, G, i, k, x, y, z, nx, ny, nz, px, py, True)
                if m[22] > 0:
                    q = 2 * (dx * nx + dy * ny + dz * nz)
                    rx, ry, rz = dx - q * nx, dy - q * ny, dz - q * nz
                    t2, i2, k2 = nearest(O, P, A, x + nx * 0.02, y + ny * 0.02, z + nz * 0.02, rx, ry, rz, np.float32(0.02), np.float32(60), 1, i)
                    if i2 >= 0:
                        x2, y2, z2 = x + rx * t2, y + ry * t2, z + rz * t2
                        n2 = normal(O, P, A, i2, x2, y2, z2, np.float32(0.004))
                        r2, g2, b2, _, _ = light(O, P, A, M, L, G, i2, k2, x2, y2, z2, n2[0], n2[1], n2[2], px, py, False)
                    else:
                        r2, g2, b2 = sky_at(sky, G[1], G[2], rx, ry, rz)
                    f = m[22] * (0.35 + 0.65 * min(1, max(0, 1 + (dx * nx + dy * ny + dz * nz)) ** 2 * 1.6))
                    r, g, b = r + (r2 - r) * f, g + (g2 - g) * f, b + (b2 - b) * f
                dep[py, px] = t; own[py, px] = i; prm[py, px] = k; glo[py, px] = e
                nor[py, px, 0] = nx; nor[py, px, 1] = ny; nor[py, px, 2] = nz
            elif ts < far:
                t = ts
                x, z = ex + dx * t, ez + dz * t
                m = M[int(G[15]) - 1]
                n = sea_wave(x, z, now, G[16])
                e = 0.16
                nx = -(sea_wave(x + e, z, now, G[16]) - n) * G[17]
                nz = -(sea_wave(x, z + e, now, G[16]) - n) * G[17]
                s = 1 / np.sqrt(nx * nx + 1 + nz * nz)
                nx *= s; ny = s; nz *= s
                q = 2 * (dx * nx + dy * ny + dz * nz)
                rx, ry, rz = dx - q * nx, max(0.02, dy - q * ny), dz - q * nz
                t2, i2, k2 = nearest(O, P, A, x, sea + 0.02, z, rx, ry, rz, np.float32(0.02), np.float32(70), 4, -1)
                if i2 >= 0:
                    x2, y2, z2 = x + rx * t2, sea + ry * t2, z + rz * t2
                    n2 = normal(O, P, A, i2, x2, y2, z2, np.float32(0.004))
                    r2, g2, b2, _, _ = light(O, P, A, M, L, G, i2, k2, x2, y2, z2, n2[0], n2[1], n2[2], px, py, False)
                else:
                    r2, g2, b2 = sky_at(sky, G[1], G[2], rx, ry, rz)
                w = 0.5 + 0.5 * np.sin(n * 9.0)
                val = 0.16 + 0.5 * w * w + 0.12 * (n - 0.7)
                foam = open_space(O, P, A, x, sea, z, np.float32(1.1), 4)
                fw = 0.22 + 0.18 * np.sin(now * 3.1 + n * 7)
                if foam < fw:
                    val = 0.97
                elif foam < fw + 0.3 and foam > fw + 0.16:
                    val += 0.3
                for j in range(len(L)):
                    ux, uy, uz = L[j, 0] - x, L[j, 1] - sea, L[j, 2] - z
                    q = np.sqrt(ux * ux + uy * uy + uz * uz)
                    if q < L[j, 7]:
                        val += L[j, 6] * (1 - q / L[j, 7]) ** 2 * 0.4
                j = tone(m, val, d)
                f = m[22] * (0.25 + 0.75 * min(1, (1 + dy) ** 3 * 1.3)) if val < 0.9 else np.float32(0)
                r, g, b = m[j] + (r2 - m[j]) * f, m[j + 1] + (g2 - m[j + 1]) * f, m[j + 2] + (b2 - m[j + 2]) * f
                dep[py, px] = t; own[py, px] = -2; nor[py, px, 1] = 1
                glo[py, px] = m[2] * (1 if val > 0.55 else 0)
            else:
                r, g, b = sky_at(sky, G[1], G[2], dx, dy, dz)
                col[py, px, 0] = r; col[py, px, 1] = g; col[py, px, 2] = b
                continue
            f = min(1, max(0, t - G[18]) / max(1, G[19] - G[18])) ** 0.8 * G[23]
            f = np.floor(f * 7 + d) / 7
            f = min(f, 1)
            if glo[py, px] > 0.5:
                f *= 0.4
            r2, g2, b2 = G[24], G[25], G[26]
            col[py, px, 0] = r + (r2 - r) * f; col[py, px, 1] = g + (g2 - g) * f; col[py, px, 2] = b + (b2 - b) * f
    return col, dep, own, prm, glo, nor


@njit(parallel=True, **J)
def edges(col, dep, own, prm, glo, nor, line, M, ink, rim, rimw, sx, sy):
    """Ink outside a shape, a lit pixel on the side of the light, a dark pixel where one part passes in front of another."""
    H, W = dep.shape
    out = col.copy()
    for y in prange(1, H - 1):
        for x in range(1, W - 1):
            i, t = own[y, x], dep[y, x]
            inked = False
            for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                j = own[y + b, x + a]
                if j >= 0 and j != i and line[j] > 0 and dep[y + b, x + a] < t - 0.12 - (0.02 * t if t < 200 else 0):
                    inked = True
                    break
            if inked:
                k = 0.86
                for c in range(3):
                    out[y, x, c] = out[y, x, c] * (1 - k) + ink[c] * k
                continue
            if i < 0 or line[i] <= 0 or glo[y, x] > 0.5:
                continue
            j = own[y - sy, x - sx] if 0 <= y - sy < H and 0 <= x - sx < W else i
            if j != i and dep[y - sy, x - sx] > t + 0.3:
                for c in range(3):
                    out[y, x, c] = min(1, out[y, x, c] * (1 - rimw * 0.5) + rim[c] * rimw * 0.8)
                continue
            for a, b in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                if own[y + b, x + a] == i and prm[y + b, x + a] != prm[y, x] and dep[y + b, x + a] < t - 0.05:
                    for c in range(3):
                        out[y, x, c] = out[y, x, c] * 0.62 + ink[c] * 0.1
                    break
    return out


@njit(**J)
def dots(col, dep, glo, pts, rgb, g):
    """Particles in the picture: x, y, depth, width, height in pixels."""
    H, W = dep.shape
    for n in range(len(pts)):
        x0, y0 = int(np.floor(pts[n, 0] - pts[n, 3] * 0.5 + 0.5)), int(np.floor(pts[n, 1] - pts[n, 4] * 0.5 + 0.5))
        for y in range(max(0, y0), min(H, y0 + max(1, int(pts[n, 4])))):
            for x in range(max(0, x0), min(W, x0 + max(1, int(pts[n, 3])))):
                if pts[n, 2] < dep[y, x]:
                    a = rgb[n, 3]
                    if a < 1 and a <= BAYER[y & 3, x & 3]:
                        continue
                    col[y, x, 0] = rgb[n, 0]; col[y, x, 1] = rgb[n, 1]; col[y, x, 2] = rgb[n, 2]
                    glo[y, x] = max(glo[y, x], g[n])


@njit(parallel=True, **J)
def snap(img, lut):
    H, W = img.shape[:2]
    out = np.empty((H, W, 3), np.uint8)
    n = lut.shape[0] - 1
    for y in prange(H):
        for x in range(W):
            d = (BAYER[y & 3, x & 3] - 0.5) * 0.022
            i, j, k = (int(min(max(img[y, x, 0] + d, 0), 1) * n + 0.5), int(min(max(img[y, x, 1] + d, 0), 1) * n + 0.5), int(min(max(img[y, x, 2] + d, 0), 1) * n + 0.5))
            out[y, x, 0] = lut[i, j, k, 0]; out[y, x, 1] = lut[i, j, k, 1]; out[y, x, 2] = lut[i, j, k, 2]
    return out
