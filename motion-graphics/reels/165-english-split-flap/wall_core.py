"""The picture wall and its hall, traced ray by ray on the processor (numba). One flat wall of thousands of small split flaps, a concrete
hall made of boxes, one person made of rounded shapes. Every sample has its own moment in the open shutter and its own place on the lens,
so falling flaps blur, throw shadows and show their back as they do in front of a camera. Metres; x right, y into the wall, z up;
the flaps lie in the plane y = 0 and look to negative y."""
import collections
import math

import numpy as np
from numba import njit, prange

COLS, ROWS, P = 64, 88, 0.14                # modules and pitch
X0, ZT = -COLS * P / 2, 0.50 + ROWS * P     # left edge and top edge of the flap field
HW = 0.0664                                 # half width of a flap and its length from the hinge
WF, WR = 0.020, 0.012                       # front of the frame and plane of the resting flaps, towards the viewer
WMAX = 0.080
FALL, REST = 0.150, 0.245                   # seconds a flap falls, and until it has stopped bouncing
LM = 0.25                                   # metres per light map texel
INF = 1e9

Scene = collections.namedtuple("Scene", "lo hi mat off nu nv tex texh texw texoff flo flh")
# light: lms = light maps [texel, 3] already mixed for this frame, pr = probe light [z, y, x, 4, 3], wp = light on the wall [z, x, 4, 3]
Light = collections.namedtuple("Light", "lms pr wp sundir sun sky spos sdir scos scol haze ground")
Flaps = collections.namedtuple("Flaps", "t0 ct cb i0 act shade tilt pal")
Man = collections.namedtuple("Man", "pos cs joints bmin bmax cols on")

fm = dict(fastmath=True, cache=True, nogil=True, error_model="numpy")


# ------------------------------------------------------------------ random numbers
@njit(**fm)
def rnd(s):
    s[0] = s[0] * np.uint64(6364136223846793005) + np.uint64(1442695040888963407)
    x = s[0]
    x ^= x >> np.uint64(33)
    x *= np.uint64(0xff51afd7ed558ccd)
    x ^= x >> np.uint64(33)
    return (x >> np.uint64(40)) * (1.0 / 16777216.0)


# ------------------------------------------------------------------ boxes
@njit(**fm)
def hit_boxes(lo, hi, ox, oy, oz, ix, iy, iz, tmax):
    """nearest box: distance, box, axis, side"""
    best, bi, ba, bs = tmax, -1, 0, 0
    for b in range(lo.shape[0]):
        t1, t2 = (lo[b, 0] - ox) * ix, (hi[b, 0] - ox) * ix
        if t1 > t2: t1, t2 = t2, t1
        ax = 0
        u1, u2 = (lo[b, 1] - oy) * iy, (hi[b, 1] - oy) * iy
        if u1 > u2: u1, u2 = u2, u1
        if u1 > t1: t1 = u1; ax = 1
        if u2 < t2: t2 = u2
        if t1 > t2: continue
        u1, u2 = (lo[b, 2] - oz) * iz, (hi[b, 2] - oz) * iz
        if u1 > u2: u1, u2 = u2, u1
        if u1 > t1: t1 = u1; ax = 2
        if u2 < t2: t2 = u2
        if t1 > t2 or t1 < 1e-4 or t1 >= best: continue
        best, bi, ba = t1, b, ax
    if bi >= 0:
        d = ix if ba == 0 else (iy if ba == 1 else iz)
        bs = 0 if d > 0 else 1
    return best, bi, ba, bs


@njit(**fm)
def block_boxes(lo, hi, ox, oy, oz, ix, iy, iz, tmax):
    for b in range(lo.shape[0]):
        t1, t2 = (lo[b, 0] - ox) * ix, (hi[b, 0] - ox) * ix
        if t1 > t2: t1, t2 = t2, t1
        u1, u2 = (lo[b, 1] - oy) * iy, (hi[b, 1] - oy) * iy
        if u1 > u2: u1, u2 = u2, u1
        t1 = max(t1, u1); t2 = min(t2, u2)
        if t1 > t2: continue
        u1, u2 = (lo[b, 2] - oz) * iz, (hi[b, 2] - oz) * iz
        if u1 > u2: u1, u2 = u2, u1
        t1 = max(t1, u1); t2 = min(t2, u2)
        if t1 <= t2 and t1 < tmax and t2 > 1e-4 and t1 > 1e-4: return True
    return False


@njit(**fm)
def inv(v):
    return 1.0 / v if abs(v) > 1e-9 else (1e9 if v >= 0 else -1e9)


@njit(**fm)
def lm_at(S, m, b, ax, sd, x, y, z):
    """bilinear light map lookup"""
    f = ax * 2 + sd
    n, k = S.nu[b, f], S.nv[b, f]
    if ax == 0: u, v = (y - S.lo[b, 1]) / (S.hi[b, 1] - S.lo[b, 1]), (z - S.lo[b, 2]) / (S.hi[b, 2] - S.lo[b, 2])
    elif ax == 1: u, v = (x - S.lo[b, 0]) / (S.hi[b, 0] - S.lo[b, 0]), (z - S.lo[b, 2]) / (S.hi[b, 2] - S.lo[b, 2])
    else: u, v = (x - S.lo[b, 0]) / (S.hi[b, 0] - S.lo[b, 0]), (y - S.lo[b, 1]) / (S.hi[b, 1] - S.lo[b, 1])
    u = min(max(u * n - 0.5, 0.0), n - 1.001) if n > 1 else 0.0
    v = min(max(v * k - 0.5, 0.0), k - 1.001) if k > 1 else 0.0
    i, j = int(u), int(v)
    a, c = u - i, v - j
    o = S.off[b, f]
    i2, j2 = min(i + 1, n - 1), min(j + 1, k - 1)
    r0 = r1 = r2 = 0.0
    for ii, jj, w in ((i, j, (1 - a) * (1 - c)), (i2, j, a * (1 - c)), (i, j2, (1 - a) * c), (i2, j2, a * c)):
        q = o + jj * n + ii
        r0 += w * m[q, 0]; r1 += w * m[q, 1]; r2 += w * m[q, 2]
    return r0, r1, r2


@njit(**fm)
def tex_at(S, k, u, v, foot):
    """texture k (value, bump x, bump y, rough) at metres/size coordinates, mip level from the footprint in tiles"""
    lev = 0
    w = S.texw[k, 0]
    f = foot * w
    while f > 1.4 and lev < S.texw.shape[1] - 1:
        f *= 0.5; lev += 1
    w, h, o = S.texw[k, lev], S.texh[k, lev], S.texoff[k, lev]
    u = (u - math.floor(u)) * w - 0.5; v = (v - math.floor(v)) * h - 0.5
    i, j = int(math.floor(u)), int(math.floor(v))
    a, b = u - i, v - j
    i0, i1, j0, j1 = i % w, (i + 1) % w, j % h, (j + 1) % h
    T = S.tex
    r = np.empty(4)
    for c in range(4):
        r[c] = (1 - b) * ((1 - a) * T[o + j0 * w + i0, c] + a * T[o + j0 * w + i1, c]) + b * ((1 - a) * T[o + j1 * w + i0, c] + a * T[o + j1 * w + i1, c])
    return r[0], r[1], r[2], r[3]


# ------------------------------------------------------------------ flaps
@njit(**fm)
def flap_angle(s):
    """angle of a falling flap in radians, s seconds after its release: a plate tipping over its hinge, two small bounces"""
    if s < FALL:
        q = s / FALL
        return 3.106 * (0.10 * q + 0.90 * q * q * (1.55 - 0.55 * q))
    s -= FALL
    if s < 0.058:
        k = s / 0.058
        return 3.106 - 0.155 * 4 * k * (1 - k)
    s -= 0.058
    if s < 0.037:
        k = s / 0.037
        return 3.106 - 0.045 * 4 * k * (1 - k)
    return 3.106


@njit(**fm)
def cell_state(F, c, r, t):
    """colour of the standing top half and of the bottom half, then up to two flaps in the air: angle, front colour, back colour"""
    k = F.i0[r, c]
    top, bot = F.ct[r, c, k], F.cb[r, c, k]
    n = 0
    a0 = a1 = 0.0
    f0 = b0 = f1 = b1 = 0
    if F.act[r, c]:
        for j in range(k + 1, min(k + 5, F.t0.shape[2])):
            s = t - F.t0[r, c, j]
            if s < 0: break
            if s >= REST:
                top, bot = F.ct[r, c, j], F.cb[r, c, j]
                n = 0
                continue
            if n == 0: a0, f0, b0 = flap_angle(s), top, F.cb[r, c, j]
            elif n == 1: a1, f1, b1 = flap_angle(s), top, F.cb[r, c, j]
            top = F.ct[r, c, j]
            n = min(n + 1, 2)
    return top, bot, n, a0, f0, b0, a1, f1, b1


@njit(**fm)
def flap_quad(u, v, w, du, dv, dw, ang):
    """ray against a flap hinged at v = 0, w = WR; returns distance or INF"""
    s, c = math.sin(ang), math.cos(ang)
    # normal of the plate in (v, w): (-s, c)
    dn = -s * dv + c * dw
    if abs(dn) < 1e-7: return INF
    t = (s * v - c * (w - WR)) / dn
    if t < 1e-5: return INF
    if abs(u + du * t) > HW: return INF
    q = (v + dv * t) * c + (w + dw * t - WR) * s
    return t if 0.001 < q < HW else INF


@njit(**fm)
def hit_wall(F, ox, oy, oz, dx, dy, dz, tmax, t, fast):
    """the wall of flaps: distance, colour (-1 frame, -2 gap), normal angle kind, column, row. Local axes: u right, v up, w to the viewer"""
    none = (INF, 0, 0.0, 0, 0, 0)
    w0, dw = -oy, -dy
    if dw >= 0 and w0 > WMAX: return none
    ts = 0.0
    if w0 > WMAX:
        ts = (WMAX - w0) / dw
        if fast: ts = (WF - w0) / dw
    if ts >= tmax: return none
    te = INF if dw >= 0 else (WR - w0) / dw          # where the ray reaches the plane of the resting flaps
    if dw >= 0: te = (WMAX - w0) / max(dw, 1e-7)
    tf = INF if dw >= 0 else (WF - w0) / dw
    x, z = ox + dx * ts, oz + dz * ts
    c, r = int(math.floor((x - X0) / P)), int(math.floor((ZT - z) / P))
    # walk through the cells until the ray meets the resting plane
    sx, sr = (1 if dx > 0 else -1), (-1 if dz > 0 else 1)
    idx, idz = inv(dx), inv(dz)
    for _ in range(400):
        inside = 0 <= c < COLS and 0 <= r < ROWS
        nx = X0 + (c + (1 if sx > 0 else 0)) * P
        nz = ZT - (r + (1 if sr > 0 else 0)) * P
        tx, tz = (nx - ox) * idx, (nz - oz) * idz
        tn = min(tx, tz)
        if inside:
            uc, vc = X0 + (c + 0.5) * P, ZT - (r + 0.5) * P
            if F.act[r, c] and not fast:
                top, bot, n, a0, f0, b0, a1, f1, b1 = cell_state(F, c, r, t)
                bt, bk = INF, 0
                if n > 0:
                    q = flap_quad(ox - uc, oz - vc, w0, dx, dz, dw, a0)
                    if q < bt: bt, bk = q, 1
                    if n > 1:
                        q = flap_quad(ox - uc, oz - vc, w0, dx, dz, dw, a1)
                        if q < bt: bt, bk = q, 2
                if bt < te and bt < tmax:
                    a, f, b = (a0, f0, b0) if bk == 1 else (a1, f1, b1)
                    front = (-math.sin(a) * dz + math.cos(a) * dw) < 0       # do we see the old front or the new back
                    return (bt, f if front else b, a, 1 if front else 2, c, r)
            if dw < 0 and tf < tn + 1e-9 and tf >= ts - 1e-6 and tf > 1e-5:
                u, v = ox + dx * tf - uc, oz + dz * tf - vc
                if abs(u) <= P / 2 + 1e-6 and abs(v) <= P / 2 + 1e-6 and (abs(u) > HW or abs(v) > HW):
                    return (tf, -1, 0.0, 0, c, r) if tf < tmax else none
            if dw < 0 and te < tn + 1e-9 and te > 1e-5:
                u, v = ox + dx * te - uc, oz + dz * te - vc
                if te >= tmax: return none
                if abs(u) > HW or abs(v) > HW or abs(v) < 0.0014: return (te, -2, 0.0, 0, c, r)
                top, bot, n, a0, f0, b0, a1, f1, b1 = cell_state(F, c, r, t)
                return (te, top if v > 0 else bot, 0.0 if v > 0 else 3.106, 3 if v > 0 else 4, c, r)
        if tn > te or tn > tmax: return none
        if tx < tz: c += sx
        else: r += sr
        if (c < 0 and sx < 0) or (c >= COLS and sx > 0) or (r < 0 and sr < 0) or (r >= ROWS and sr > 0): return none
    return none


# ------------------------------------------------------------------ person
@njit(**fm)
def smin(a, b, k):
    h = max(k - abs(a - b), 0.0) / k
    return min(a, b) - h * h * k * 0.25


@njit(**fm)
def cone(px, py, pz, J, a, b, ra, rb, sy):
    """rounded cone between joints a and b, squeezed in y"""
    ax, ay, az = J[a, 0], J[a, 1], J[a, 2]
    bx, by, bz = J[b, 0] - ax, J[b, 1] - ay, J[b, 2] - az
    qx, qy, qz = px - ax, py - ay, pz - az
    h = min(max((qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz + 1e-9), 0.0), 1.0)
    ex, ey, ez = qx - bx * h, (qy - by * h) * sy, qz - bz * h
    return math.sqrt(ex * ex + ey * ey + ez * ez) - (ra + (rb - ra) * h)


@njit(**fm)
def cone_z(x, y, z, r0, r1, h):
    """upright crown with a rounded top"""
    q = math.sqrt(x * x + (y * 0.86) ** 2)
    r = r0 + (r1 - r0) * min(max(z / h, 0.0), 1.0)
    a, b = q - r + 0.02, z - h + 0.02
    return math.sqrt(max(a, 0.0) ** 2 + max(b, 0.0) ** 2) + min(max(a, b), 0.0) - 0.02


@njit(**fm)
def ellip(px, py, pz, cx, cy, cz, rx, ry, rz):
    x, y, z = (px - cx) / rx, (py - cy) / ry, (pz - cz) / rz
    k = math.sqrt(x * x + y * y + z * z)
    return (k - 1.0) * min(rx, ry, rz)


@njit(**fm)
def man_sdf(M, x, y, z):
    """distance and part: 0 coat, 1 skin, 2 hair, 3 trousers and shoes, 4 letter. Local frame: the person looks to +y.
    joints: 0 hip, 1 chest, 2 neck, 3 head, 4/5 shoulders, 6/7 elbows, 8/9 hands, 10/11 knees, 12/13 ankles, 14/15 toes, 16 hem, 17 letter,
    18 letter direction across, 19 letter direction up"""
    J = M.joints
    qx, qy, qz = x - M.pos[0], y - M.pos[1], z - M.pos[2]
    px, py, pz = qx * M.cs[0] + qy * M.cs[1], -qx * M.cs[1] + qy * M.cs[0], qz
    # coat: chest, waist, wide hem, shoulders, sleeves
    d = cone(px, py, pz, J, 1, 0, 0.150, 0.142, 1.42)
    d = smin(d, cone(px, py, pz, J, 0, 16, 0.150, 0.215, 1.30), 0.12)
    d = max(d, (J[16, 2] - 0.03) - pz + 0.10 * px * px)
    d = smin(d, cone(px, py, pz, J, 4, 5, 0.060, 0.060, 1.0), 0.13)
    d = smin(d, cone(px, py, pz, J, 1, 2, 0.085, 0.056, 1.1), 0.07)          # collar
    for a, e, h in ((4, 6, 8), (5, 7, 9)):
        s = min(cone(px, py, pz, J, a, e, 0.060, 0.049, 1.0), cone(px, py, pz, J, e, h, 0.049, 0.036, 1.0))
        d = smin(d, s, 0.045)
    # folds of the cloth
    d += 0.004 * math.sin(px * 38 + math.sin(pz * 9) * 1.3) * min(max((1.15 - pz) * 2.2, 0.0), 1.0)
    part = 0
    hx, hy, hz = J[3, 0], J[3, 1], J[3, 2]
    s = ellip(px, py, pz, hx, hy + 0.012, hz, 0.072, 0.088, 0.112)
    s = smin(s, cone(px, py, pz, J, 2, 3, 0.050, 0.046, 1.0), 0.03)
    s = smin(s, ellip(px, py, pz, hx, hy + 0.102, hz - 0.012, 0.014, 0.020, 0.022), 0.02)      # nose
    for q in (-0.030, 0.030): s = -smin(-s, ellip(px, py, pz, hx + q, hy + 0.108, hz + 0.018, 0.020, 0.018, 0.013), 0.02)
    if s < d: d, part = s, 1
    s = ellip(px, py, pz, hx, hy - 0.018, hz + 0.022, 0.086, 0.098, 0.112)
    s = smin(s, ellip(px, py, pz, hx, hy - 0.052, hz - 0.045, 0.078, 0.062, 0.085), 0.05)
    s = max(s, (py - hy) * 0.8 - 0.035 + (hz + 0.03 - pz) * 0.55)                              # the face stays free
    if s < d: d, part = s, 2
    # a felt hat: brim and crown, tipped with the head
    tz = pz - hz - 0.062 + 0.16 * (py - hy)
    q = math.sqrt((px - hx) ** 2 + ((py - hy + 0.004) * 0.88) ** 2)
    s = max(q - 0.140, abs(tz - 0.9 * (px - hx) ** 2) - 0.0045) * 0.9
    k = max(cone_z(px - hx, py - hy + 0.008, tz, 0.097, 0.078, 0.128), -tz)
    k = -smin(-k, ellip(px, py, pz, hx, hy - 0.004, hz + 0.205, 0.022, 0.085, 0.030), 0.03)        # the crease along the top
    s = smin(s, k, 0.015)
    if s < d: d, part = s, (6 if 0.006 < tz < 0.036 and q > 0.088 and q < 0.112 else 5)
    for h in (8, 9):
        s = ellip(px, py, pz, J[h, 0], J[h, 1] + 0.008, J[h, 2] - 0.045, 0.030, 0.040, 0.060)
        if s < d: d, part = s, 1
    for k, a, t in ((10, 12, 14), (11, 13, 15)):
        s = min(cone(px, py, pz, J, 0, k, 0.085, 0.068, 1.0), cone(px, py, pz, J, k, a, 0.066, 0.050, 1.0))
        s = min(s, cone(px, py, pz, J, a, t, 0.047, 0.036, 1.0))
        s = max(s, max(0.0 - pz, pz - 0.70))
        if s < d: d, part = s, 3
    if J[17, 2] > 0:
        ax, ay, az = px - J[17, 0], py - J[17, 1], pz - J[17, 2]
        u = abs(ax * J[18, 0] + ay * J[18, 1] + az * J[18, 2]) - 0.155
        v = abs(ax * J[19, 0] + ay * J[19, 1] + az * J[19, 2]) - 0.105
        nx, ny, nz = J[18, 1] * J[19, 2] - J[18, 2] * J[19, 1], J[18, 2] * J[19, 0] - J[18, 0] * J[19, 2], J[18, 0] * J[19, 1] - J[18, 1] * J[19, 0]
        w = abs(ax * nx + ay * ny + az * nz) - 0.007
        s = math.sqrt(max(u, 0) ** 2 + max(v, 0) ** 2 + max(w, 0) ** 2) + min(max(u, v, w), 0.0)
        if s < d: d, part = s, 4
    return d, part


@njit(**fm)
def hit_man(M, ox, oy, oz, dx, dy, dz, tmax, tol):
    if not M.on: return INF, 0
    t1, t2 = 0.0, tmax
    for o, d, a, b in ((ox, dx, M.bmin[0], M.bmax[0]), (oy, dy, M.bmin[1], M.bmax[1]), (oz, dz, M.bmin[2], M.bmax[2])):
        i = inv(d)
        p, q = (a - o) * i, (b - o) * i
        if p > q: p, q = q, p
        t1 = max(t1, p); t2 = min(t2, q)
        if t1 > t2: return INF, 0
    t = t1 + 1e-4 if tol != 0.004 else max(t1, 0.03)
    for _ in range(70):
        d, part = man_sdf(M, ox + dx * t, oy + dy * t, oz + dz * t)
        if d < tol: return t, part
        t += max(d * 0.85, tol * 0.8)
        if t > t2: return INF, 0
    return INF, 0


# ------------------------------------------------------------------ light
@njit(**fm)
def sh_eval(C, nx, ny, nz):
    """light arriving on a surface with this normal from four stored numbers a colour"""
    r = np.empty(3)
    for k in range(3):
        r[k] = max(C[0, k] + nx * C[1, k] + ny * C[2, k] + nz * C[3, k], 0.12 * C[0, k])
    return r[0], r[1], r[2]


@njit(**fm)
def wall_probe(L, x, z, out):
    W = L.wp
    u = min(max((x - X0) / (COLS * P), 0.0), 1.0) * (W.shape[1] - 1.001)
    v = min(max((ZT - z) / (ROWS * P), 0.0), 1.0) * (W.shape[0] - 1.001)
    i, j = int(u), int(v)
    a, b = u - i, v - j
    for q in range(4):
        for k in range(3):
            out[q, k] = (1 - b) * ((1 - a) * W[j, i, q, k] + a * W[j, i + 1, q, k]) + b * ((1 - a) * W[j + 1, i, q, k] + a * W[j + 1, i + 1, q, k])


@njit(**fm)
def room_probe(L, x, y, z, out):
    """probe grid: x -8..8 in 2 m, y -30..0 in 2 m, z 0..3 in 1 m"""
    W = L.pr
    u, v, w = min(max((x + 8) / 2, 0.0), W.shape[2] - 1.001), min(max((y + 30) / 2, 0.0), W.shape[1] - 1.001), min(max(z - 0.3, 0.0), W.shape[0] - 1.001)
    i, j, h = int(u), int(v), int(w)
    a, b, c = u - i, v - j, w - h
    out[:] = 0
    for hh, wc in ((h, 1 - c), (h + 1, c)):
        for jj, wb in ((j, 1 - b), (j + 1, b)):
            for ii, wa in ((i, 1 - a), (i + 1, a)):
                g = wa * wb * wc
                for q in range(4):
                    for k in range(3):
                        out[q, k] += g * W[hh, jj, ii, q, k]


@njit(**fm)
def blocked(S, F, M, ox, oy, oz, dx, dy, dz, tmax, t, tol):
    if block_boxes(S.lo, S.hi, ox, oy, oz, inv(dx), inv(dy), inv(dz), tmax): return True
    if hit_man(M, ox, oy, oz, dx, dy, dz, tmax, tol)[0] < tmax: return True
    return False


@njit(**fm)
def spots(S, F, M, L, x, y, z, nx, ny, nz, t, rng, out, nowall):
    """direct light of the theatre lamps"""
    for k in range(L.spos.shape[0]):
        if L.scol[k, 0] + L.scol[k, 1] + L.scol[k, 2] < 1e-4: continue
        dx, dy, dz = L.spos[k, 0] - x + (rnd(rng) - .5) * .25, L.spos[k, 1] - y, L.spos[k, 2] - z + (rnd(rng) - .5) * .25
        r = math.sqrt(dx * dx + dy * dy + dz * dz)
        dx /= r; dy /= r; dz /= r
        c = nx * dx + ny * dy + nz * dz
        if c <= 0: continue
        a = -(dx * L.sdir[k, 0] + dy * L.sdir[k, 1] + dz * L.sdir[k, 2])
        g = min(max((a - L.scos[k, 1]) / (L.scos[k, 0] - L.scos[k, 1]), 0.0), 1.0)
        if g <= 0: continue
        g = g * g * (3 - 2 * g) * c / (r * r)
        if block_boxes(S.flo, S.flh, x, y, z, inv(dx), inv(dy), inv(dz), r - 0.3): continue      # the shell of the hall never stands in between
        if hit_man(M, x, y, z, dx, dy, dz, r - 0.3, 0.004)[0] < r - 0.3: continue
        if nowall and hit_wall(F, x, y, z, dx, dy, dz, 0.4, t, False)[0] < 0.4: continue
        out[0] += g * L.scol[k, 0]; out[1] += g * L.scol[k, 1]; out[2] += g * L.scol[k, 2]


@njit(**fm)
def sky_col(L, dx, dy, dz):
    if dz < -0.01: return L.ground[0], L.ground[1], L.ground[2]
    g = 1.0 - 0.25 * min(max(dz, 0.0), 1.0)
    return L.sky[0] * g, L.sky[1] * g, L.sky[2] * g


@njit(**fm)
def man_shadow(M, x, y, z):
    """how much of the soft light the person takes from a point on the floor"""
    if not M.on: return 1.0
    o = 1.0
    for h, r in ((0.10, 0.17), (0.55, 0.20), (1.05, 0.21)):
        ax, ay, az = M.pos[0] - x, M.pos[1] - y, M.pos[2] + h - z
        d2 = ax * ax + ay * ay + az * az
        o *= 1.0 - min(0.75, r * r / d2 * min(1.0, max(az, 0.05) / math.sqrt(d2) + 0.25))
    return o


@njit(**fm)
def shade_seen(S, F, M, L, ox, oy, oz, dx, dy, dz, t, rng, depth, spread, out):
    """the same as shade, for what a reflection sees (no further reflection)"""
    ix, iy, iz = inv(dx), inv(dy), inv(dz)
    best, b, ax, sd = hit_boxes(S.lo, S.hi, ox, oy, oz, ix, iy, iz, INF)
    kind = 1 if b >= 0 else 0
    w = hit_wall(F, ox, oy, oz, dx, dy, dz, best, t, depth > 1)
    if w[0] < best: best, kind = w[0], 2
    mt, part = hit_man(M, ox, oy, oz, dx, dy, dz, best, max(0.0012, 0.0006 * min(best, 30)))
    if mt < best: best, kind = mt, 3
    if kind == 0:
        out[0], out[1], out[2] = sky_col(L, dx, dy, dz)
        return 60.0
    x, y, z = ox + dx * best, oy + dy * best, oz + dz * best
    e = np.zeros(3)
    refl, rrough, tintr = 0.0, 0.0, 1.0
    nx = ny = nz = 0.0
    sx, sy, sz = L.sundir[0], L.sundir[1], L.sundir[2]
    if kind == 1:
        s = 1.0 if sd == 1 else -1.0
        if ax == 0: nx = s
        elif ax == 1: ny = s
        else: nz = s
        m = S.mat[b]
        foot = best * spread / max(0.15, abs(nx * dx + ny * dy + nz * dz)) ** 0.7
        if m == 1:                                   # floor
            v, bx, by, ro = tex_at(S, 1, x / 3.1, y / 3.1, foot / 3.1)
            v2, _, _, r2 = tex_at(S, 1, x / 11.3 + .37, y / 11.3 + .11, foot / 11.3)
            a = 0.215 * (0.45 + 0.55 * v) * (0.55 + 0.45 * v2)
            jx, jy = abs((x / 4.0) % 1.0 - .5) * 4.0, abs((y / 4.0) % 1.0 - .5) * 4.0
            if jx > 1.996 or jy > 1.996: a *= 0.45
            al0, al1, al2 = a, a * 0.985, a * 0.95
            nx, ny = nx - 0.10 * bx, ny - 0.10 * by
            refl, rrough = 1.0, 0.020 + 0.055 * min(max(0.5 * ro + 0.5 * r2, 0.0), 1.0)
        elif m == 3:                                 # dark steel
            al0, al1, al2 = 0.045, 0.046, 0.050
            refl, rrough = 0.5, 0.12
        elif m == 4:                                 # wooden bench
            v = 0.5 + 0.5 * math.sin(x * 2.0 + math.sin(y * 90) * .6 + y * 60)
            al0, al1, al2 = 0.20 + .06 * v, 0.125 + .035 * v, 0.07 + .02 * v
        else:                                        # cast concrete
            if ax == 0: u, q = y, z
            elif ax == 1: u, q = x, z
            else: u, q = x, y
            v, bx, by, ro = tex_at(S, 0, u / 4.8, q / 4.8, foot / 4.8)
            v2, _, _, _ = tex_at(S, 1, u / 14.0 + .2, q / 9.0, foot / 9.0)
            a = 0.33 * (1.45 * v - 0.45 if v > 0.5 else 0.55 * v) * (0.45 + 0.55 * v2)
            al0, al1, al2 = a, a * 0.985, a * 0.955
            if ax == 0: ny, nz = ny - 0.5 * bx, nz - 0.5 * by
            elif ax == 1: nx, nz = nx - 0.5 * bx, nz - 0.5 * by
        x += (s if ax == 0 else 0) * 2e-4; y += (s if ax == 1 else 0) * 2e-4; z += (s if ax == 2 else 0) * 2e-4
        r0, r1, r2_ = lm_at(S, L.lms, b, ax, sd, x, y, z)
        g = man_shadow(M, x, y, z) if (m == 1 and depth < 2) else 1.0
        shp = 1.0 - 0.9 * (bx * 0.5 + by) if m not in (1, 3, 4) else 1.0
        e[0] = r0 * g * shp; e[1] = r1 * g * shp; e[2] = r2_ * g * shp
    elif kind == 2:
        col, ang, fk, c, r = w[1], w[2], w[3], w[4], w[5]
        if col == -1:
            al0, al1, al2 = 0.050, 0.051, 0.055; ny = -1.0
        elif col == -2:
            al0 = al1 = al2 = 0.006; ny = -1.0
        else:
            if fk == 1 or fk == 3: ny, nz = -math.cos(ang), -math.sin(ang)
            else: ny, nz = math.cos(ang), math.sin(ang)
            if fk == 2: ny, nz = math.cos(ang), math.sin(ang)
            hsel = 0 if (fk == 1 or fk == 3) else 1
            nx = F.tilt[r, c, hsel, 0]; nz += F.tilt[r, c, hsel, 1]
            q = 1.0 / math.sqrt(nx * nx + ny * ny + nz * nz); nx *= q; ny *= q; nz *= q
            g = F.shade[r, c, hsel]
            al0, al1, al2 = F.pal[col, 0] * g, F.pal[col, 1] * g, F.pal[col, 2] * g
            u = abs(x - (X0 + (c + .5) * P)); v = abs(z - (ZT - (r + .5) * P))
            lv = abs(v)
            if fk < 3: lv = 0.03
            if lv < 0.0085 and HW - u < 0.0045: al0 *= .12; al1 *= .12; al2 *= .12        # the notch at the hinge pin
            if best < 3.0:                           # close by: scuffs, dust, edges rubbed by years of falling
                qv = tex_at(S, 1, x * 1.7 + F.shade[r, c, 0] * 9, z * 1.7 + F.shade[r, c, 1] * 7, best * spread * 1.7)
                q = 0.72 + 0.28 * qv[0] ** 1.6
                wx = max(0.0, 1.0 - (HW - u) / (0.0016 + 0.0016 * qv[3])) + (max(0.0, 1.0 - (HW - lv) / (0.0020 + 0.0026 * qv[3])) if fk >= 3 else 0.0)
                wx = min(wx, 1.0) * (0.075 if col == 0 else -0.10)
                al0 = al0 * q + wx * (1 if col == 0 else al0); al1 = al1 * q + wx * (1 if col == 0 else al1); al2 = al2 * q + wx * (1 if col == 0 else al2)
            elif HW - u < 0.0022 or (fk >= 3 and HW - v < 0.0022): al0 *= .8; al1 *= .8; al2 *= .8
            refl, rrough = 0.40, 0.18
        x += nx * 3e-4; y += ny * 3e-4; z += nz * 3e-4
        C = np.empty((4, 3)); wall_probe(L, x, z, C)
        e[0], e[1], e[2] = sh_eval(C, nx, ny, nz)
        if depth < 2 and col > -2:                   # soft light that neighbours take away
            u1, u2 = rnd(rng), rnd(rng)
            rr, ph = math.sqrt(u1), 6.2831853 * u2
            tx, ty, tz = (1.0, 0.0, 0.0)
            q = nx; tx, ty, tz = 1 - q * nx, -q * ny, -q * nz
            q = 1.0 / math.sqrt(tx * tx + ty * ty + tz * tz); tx *= q; ty *= q; tz *= q
            bx, by, bz = ny * tz - nz * ty, nz * tx - nx * tz, nx * ty - ny * tx
            ca, sa, cc = rr * math.cos(ph), rr * math.sin(ph), math.sqrt(max(0.0, 1 - u1))
            if hit_wall(F, x, y, z, tx * ca + bx * sa + nx * cc, ty * ca + by * sa + ny * cc, tz * ca + bz * sa + nz * cc, 0.45, t, False)[0] < 0.45:
                e *= 0.22
    else:
        h = 0.002
        d0 = man_sdf(M, x, y, z)[0]
        nx, ny, nz = man_sdf(M, x + h, y, z)[0] - d0, man_sdf(M, x, y + h, z)[0] - d0, man_sdf(M, x, y, z + h)[0] - d0
        q = 1.0 / math.sqrt(nx * nx + ny * ny + nz * nz + 1e-18); nx *= q; ny *= q; nz *= q
        al0, al1, al2 = M.cols[part, 0], M.cols[part, 1], M.cols[part, 2]
        x += nx * 0.014; y += ny * 0.014; z += nz * 0.014
        C = np.empty((4, 3)); room_probe(L, x, y, z, C)
        e[0], e[1], e[2] = sh_eval(C, nx, ny, nz)
        ao = min(max(man_sdf(M, x + nx * .08, y + ny * .08, z + nz * .08)[0] / .085, 0.25), 1.0)
        e *= ao
    # sun
    c = nx * sx + ny * sy + nz * sz
    if c > 0 and L.sun[0] > 1e-4:
        jx, jy, jz = sx + (rnd(rng) - .5) * .016, sy + (rnd(rng) - .5) * .016, sz + (rnd(rng) - .5) * .016
        ok = not blocked(S, F, M, x, y, z, jx, jy, jz, INF, t, 0.004)
        if ok and kind == 2: ok = hit_wall(F, x, y, z, jx, jy, jz, 0.8, t, False)[0] >= 0.8
        if ok: e[0] += c * L.sun[0]; e[1] += c * L.sun[1]; e[2] += c * L.sun[2]
    spots(S, F, M, L, x, y, z, nx, ny, nz, t, rng, e, kind == 2)
    out[0], out[1], out[2] = al0 * e[0] * 0.31831, al1 * e[1] * 0.31831, al2 * e[2] * 0.31831
    return best


@njit(**fm)
def shade(S, F, M, L, ox, oy, oz, dx, dy, dz, t, rng, depth, spread, out):
    """light coming back along a ray; returns the distance of what it met. depth 0: camera ray, 1: seen in a reflection"""
    ix, iy, iz = inv(dx), inv(dy), inv(dz)
    best, b, ax, sd = hit_boxes(S.lo, S.hi, ox, oy, oz, ix, iy, iz, INF)
    kind = 1 if b >= 0 else 0
    w = hit_wall(F, ox, oy, oz, dx, dy, dz, best, t, depth > 1)
    if w[0] < best: best, kind = w[0], 2
    mt, part = hit_man(M, ox, oy, oz, dx, dy, dz, best, max(0.0012, 0.0006 * min(best, 30)))
    if mt < best: best, kind = mt, 3
    if kind == 0:
        out[0], out[1], out[2] = sky_col(L, dx, dy, dz)
        return 60.0
    x, y, z = ox + dx * best, oy + dy * best, oz + dz * best
    e = np.zeros(3)
    refl, rrough, tintr = 0.0, 0.0, 1.0
    nx = ny = nz = 0.0
    sx, sy, sz = L.sundir[0], L.sundir[1], L.sundir[2]
    if kind == 1:
        s = 1.0 if sd == 1 else -1.0
        if ax == 0: nx = s
        elif ax == 1: ny = s
        else: nz = s
        m = S.mat[b]
        foot = best * spread / max(0.15, abs(nx * dx + ny * dy + nz * dz)) ** 0.7
        if m == 1:                                   # floor
            v, bx, by, ro = tex_at(S, 1, x / 3.1, y / 3.1, foot / 3.1)
            v2, _, _, r2 = tex_at(S, 1, x / 11.3 + .37, y / 11.3 + .11, foot / 11.3)
            a = 0.215 * (0.45 + 0.55 * v) * (0.55 + 0.45 * v2)
            jx, jy = abs((x / 4.0) % 1.0 - .5) * 4.0, abs((y / 4.0) % 1.0 - .5) * 4.0
            if jx > 1.996 or jy > 1.996: a *= 0.45
            al0, al1, al2 = a, a * 0.985, a * 0.95
            nx, ny = nx - 0.10 * bx, ny - 0.10 * by
            refl, rrough = 1.0, 0.020 + 0.055 * min(max(0.5 * ro + 0.5 * r2, 0.0), 1.0)
        elif m == 3:                                 # dark steel
            al0, al1, al2 = 0.045, 0.046, 0.050
            refl, rrough = 0.5, 0.12
        elif m == 4:                                 # wooden bench
            v = 0.5 + 0.5 * math.sin(x * 2.0 + math.sin(y * 90) * .6 + y * 60)
            al0, al1, al2 = 0.20 + .06 * v, 0.125 + .035 * v, 0.07 + .02 * v
        else:                                        # cast concrete
            if ax == 0: u, q = y, z
            elif ax == 1: u, q = x, z
            else: u, q = x, y
            v, bx, by, ro = tex_at(S, 0, u / 4.8, q / 4.8, foot / 4.8)
            v2, _, _, _ = tex_at(S, 1, u / 14.0 + .2, q / 9.0, foot / 9.0)
            a = 0.33 * (1.45 * v - 0.45 if v > 0.5 else 0.55 * v) * (0.45 + 0.55 * v2)
            al0, al1, al2 = a, a * 0.985, a * 0.955
            if ax == 0: ny, nz = ny - 0.5 * bx, nz - 0.5 * by
            elif ax == 1: nx, nz = nx - 0.5 * bx, nz - 0.5 * by
        x += (s if ax == 0 else 0) * 2e-4; y += (s if ax == 1 else 0) * 2e-4; z += (s if ax == 2 else 0) * 2e-4
        r0, r1, r2_ = lm_at(S, L.lms, b, ax, sd, x, y, z)
        g = man_shadow(M, x, y, z) if (m == 1 and depth < 2) else 1.0
        shp = 1.0 - 0.9 * (bx * 0.5 + by) if m not in (1, 3, 4) else 1.0
        e[0] = r0 * g * shp; e[1] = r1 * g * shp; e[2] = r2_ * g * shp
    elif kind == 2:
        col, ang, fk, c, r = w[1], w[2], w[3], w[4], w[5]
        if col == -1:
            al0, al1, al2 = 0.050, 0.051, 0.055; ny = -1.0
        elif col == -2:
            al0 = al1 = al2 = 0.006; ny = -1.0
        else:
            if fk == 1 or fk == 3: ny, nz = -math.cos(ang), -math.sin(ang)
            else: ny, nz = math.cos(ang), math.sin(ang)
            if fk == 2: ny, nz = math.cos(ang), math.sin(ang)
            hsel = 0 if (fk == 1 or fk == 3) else 1
            nx = F.tilt[r, c, hsel, 0]; nz += F.tilt[r, c, hsel, 1]
            q = 1.0 / math.sqrt(nx * nx + ny * ny + nz * nz); nx *= q; ny *= q; nz *= q
            g = F.shade[r, c, hsel]
            al0, al1, al2 = F.pal[col, 0] * g, F.pal[col, 1] * g, F.pal[col, 2] * g
            u = abs(x - (X0 + (c + .5) * P)); v = abs(z - (ZT - (r + .5) * P))
            lv = abs(v)
            if fk < 3: lv = 0.03
            if lv < 0.0085 and HW - u < 0.0045: al0 *= .12; al1 *= .12; al2 *= .12        # the notch at the hinge pin
            if best < 3.0:                           # close by: scuffs, dust, edges rubbed by years of falling
                qv = tex_at(S, 1, x * 1.7 + F.shade[r, c, 0] * 9, z * 1.7 + F.shade[r, c, 1] * 7, best * spread * 1.7)
                q = 0.72 + 0.28 * qv[0] ** 1.6
                wx = max(0.0, 1.0 - (HW - u) / (0.0016 + 0.0016 * qv[3])) + (max(0.0, 1.0 - (HW - lv) / (0.0020 + 0.0026 * qv[3])) if fk >= 3 else 0.0)
                wx = min(wx, 1.0) * (0.075 if col == 0 else -0.10)
                al0 = al0 * q + wx * (1 if col == 0 else al0); al1 = al1 * q + wx * (1 if col == 0 else al1); al2 = al2 * q + wx * (1 if col == 0 else al2)
            elif HW - u < 0.0022 or (fk >= 3 and HW - v < 0.0022): al0 *= .8; al1 *= .8; al2 *= .8
            refl, rrough = 0.40, 0.18
        x += nx * 3e-4; y += ny * 3e-4; z += nz * 3e-4
        C = np.empty((4, 3)); wall_probe(L, x, z, C)
        e[0], e[1], e[2] = sh_eval(C, nx, ny, nz)
        if depth < 2 and col > -2:                   # soft light that neighbours take away
            u1, u2 = rnd(rng), rnd(rng)
            rr, ph = math.sqrt(u1), 6.2831853 * u2
            tx, ty, tz = (1.0, 0.0, 0.0)
            q = nx; tx, ty, tz = 1 - q * nx, -q * ny, -q * nz
            q = 1.0 / math.sqrt(tx * tx + ty * ty + tz * tz); tx *= q; ty *= q; tz *= q
            bx, by, bz = ny * tz - nz * ty, nz * tx - nx * tz, nx * ty - ny * tx
            ca, sa, cc = rr * math.cos(ph), rr * math.sin(ph), math.sqrt(max(0.0, 1 - u1))
            if hit_wall(F, x, y, z, tx * ca + bx * sa + nx * cc, ty * ca + by * sa + ny * cc, tz * ca + bz * sa + nz * cc, 0.45, t, False)[0] < 0.45:
                e *= 0.22
    else:
        h = 0.002
        d0 = man_sdf(M, x, y, z)[0]
        nx, ny, nz = man_sdf(M, x + h, y, z)[0] - d0, man_sdf(M, x, y + h, z)[0] - d0, man_sdf(M, x, y, z + h)[0] - d0
        q = 1.0 / math.sqrt(nx * nx + ny * ny + nz * nz + 1e-18); nx *= q; ny *= q; nz *= q
        al0, al1, al2 = M.cols[part, 0], M.cols[part, 1], M.cols[part, 2]
        x += nx * 0.014; y += ny * 0.014; z += nz * 0.014
        C = np.empty((4, 3)); room_probe(L, x, y, z, C)
        e[0], e[1], e[2] = sh_eval(C, nx, ny, nz)
        ao = min(max(man_sdf(M, x + nx * .08, y + ny * .08, z + nz * .08)[0] / .085, 0.25), 1.0)
        e *= ao
    # sun
    c = nx * sx + ny * sy + nz * sz
    if c > 0 and L.sun[0] > 1e-4:
        jx, jy, jz = sx + (rnd(rng) - .5) * .016, sy + (rnd(rng) - .5) * .016, sz + (rnd(rng) - .5) * .016
        ok = not blocked(S, F, M, x, y, z, jx, jy, jz, INF, t, 0.004)
        if ok and kind == 2: ok = hit_wall(F, x, y, z, jx, jy, jz, 0.8, t, False)[0] >= 0.8
        if ok: e[0] += c * L.sun[0]; e[1] += c * L.sun[1]; e[2] += c * L.sun[2]
    spots(S, F, M, L, x, y, z, nx, ny, nz, t, rng, e, kind == 2)
    out[0], out[1], out[2] = al0 * e[0] * 0.31831, al1 * e[1] * 0.31831, al2 * e[2] * 0.31831
    if refl > 0 and depth < 1:
        # mirror direction with a little spread
        rx, ry, rz = dx, dy, dz
        n0, n1, n2 = nx, ny, nz
        if kind == 1:
            q = 1.0 / math.sqrt(nx * nx + ny * ny + nz * nz); n0, n1, n2 = nx * q, ny * q, nz * q
        u1, u2 = rnd(rng), rnd(rng)
        g = rrough * math.sqrt(-2 * math.log(1e-6 + 0.999998 * u1)); ph = 6.2831853 * u2
        g1, g2 = g * math.cos(ph), g * math.sin(ph)
        if abs(n2) > 0.7: n0 += g1; n1 += g2
        else: n0 += g1; n2 += g2
        q = 1.0 / math.sqrt(n0 * n0 + n1 * n1 + n2 * n2); n0 *= q; n1 *= q; n2 *= q
        c = -(n0 * dx + n1 * dy + n2 * dz)
        if c > 0.01:
            fr = 0.045 + 0.955 * (1 - c) ** 5
            if kind != 1: fr = min(fr, 0.35)
            if kind == 1 and S.mat[b] == 1: fr = min(1.35 * fr + 0.02, 0.8)
            rx, ry, rz = dx + 2 * c * n0, dy + 2 * c * n1, dz + 2 * c * n2
            if (kind == 1 and rz > 0) or (kind == 2 and ry < 0) or (kind == 1 and S.mat[b] != 1):
                o2 = np.zeros(3)
                shade_seen(S, F, M, L, x, y, z, rx, ry, rz, t, rng, depth + 1 if kind == 1 else 2, spread * 3, o2)
                k = refl * fr
                for q in range(3): out[q] = out[q] * (1 - k) + k * min(o2[q], 6.0)
    return best


@njit(parallel=True, **fm)
def render(S, F, M, L, cam, W, H, spp, seed, t0, shutter, y0, y1, img):
    """cam: 0-2 position, 3-5 right, 6-8 down, 9-11 forward, 12 focal length in pixels, 13 cx, 14 cy, 15 lens radius, 16 focus distance;
    17-33 the same at the end of the shutter"""
    nh = 2
    for j in prange(y0, y1):
        rng = np.zeros(1, np.uint64)
        o = np.zeros(3)
        c = np.empty(17)
        for i in range(W):
            rng[0] = np.uint64((j * 1973 + i * 9277 + seed * 26699) * 7919 + 1)
            for _ in range(3): rnd(rng)
            r0 = r1 = r2 = 0.0
            ou, ov, ot, ol = rnd(rng), rnd(rng), rnd(rng), rnd(rng)
            for k in range(spp):
                fu, fv = (ou + k * 0.7548776662) % 1.0, (ov + k * 0.5698402910) % 1.0
                tt = (ot + k * 0.6180339887) % 1.0
                for q in range(17): c[q] = cam[q] + (cam[17 + q] - cam[q]) * tt
                px, py = i + (fu - .5) * 1.25 + .5, j + (fv - .5) * 1.25 + .5
                a, b = (px - c[13]) / c[12], (py - c[14]) / c[12]
                dx, dy, dz = c[9] + a * c[3] + b * c[6], c[10] + a * c[4] + b * c[7], c[11] + a * c[5] + b * c[8]
                lr = c[15] * math.sqrt(((ol + k * 0.819172513) % 1.0)); lp = 6.2831853 * ((ot * 7.3 + k * 0.671043606) % 1.0)
                lx, ly = lr * math.cos(lp), lr * math.sin(lp)
                ox, oy, oz = c[0] + lx * c[3] + ly * c[6], c[1] + lx * c[4] + ly * c[7], c[2] + lx * c[5] + ly * c[8]
                dx = c[0] + dx * c[16] - ox; dy = c[1] + dy * c[16] - oy; dz = c[2] + dz * c[16] - oz
                q = 1.0 / math.sqrt(dx * dx + dy * dy + dz * dz); dx *= q; dy *= q; dz *= q
                t = t0 + shutter * tt
                d = shade(S, F, M, L, ox, oy, oz, dx, dy, dz, t, rng, 0, 1.0 / c[12], o)
                # light caught by the air
                dm = min(d, 40.0)
                s = rnd(rng) * dm
                x, y, z = ox + dx * s, oy + dy * s, oz + dz * s
                g = L.haze[0] * dm
                h0, h1, h2 = L.haze[1] * L.sky[0], L.haze[1] * L.sky[1], L.haze[1] * L.sky[2]
                if L.sun[0] > 1e-3 and x > -9.3:
                    if not block_boxes(S.lo, S.hi, x, y, z, inv(L.sundir[0]), inv(L.sundir[1]), inv(L.sundir[2]), INF):
                        h0 += L.haze[2] * L.sun[0]; h1 += L.haze[2] * L.sun[1]; h2 += L.haze[2] * L.sun[2]
                for q in range(L.spos.shape[0]):
                    if L.scol[q, 0] + L.scol[q, 1] < 1e-4: continue
                    ax, ay, az = x - L.spos[q, 0], y - L.spos[q, 1], z - L.spos[q, 2]
                    rr = math.sqrt(ax * ax + ay * ay + az * az) + 1e-6
                    u = (ax * L.sdir[q, 0] + ay * L.sdir[q, 1] + az * L.sdir[q, 2]) / rr
                    u = min(max((u - L.scos[q, 1]) / (L.scos[q, 0] - L.scos[q, 1]), 0.0), 1.0)
                    if u > 0:
                        if hit_man(M, x, y, z, -ax / rr, -ay / rr, -az / rr, rr, .01)[0] < rr: continue
                        u = u * L.haze[3] / (rr * rr + 1.5)
                        h0 += u * L.scol[q, 0]; h1 += u * L.scol[q, 1]; h2 += u * L.scol[q, 2]
                r0 += min(o[0], 12.0) + g * h0; r1 += min(o[1], 12.0) + g * h1; r2 += min(o[2], 12.0) + g * h2
            img[j - y0, i, 0] = r0 / spp; img[j - y0, i, 1] = r1 / spp; img[j - y0, i, 2] = r2 / spp


# ------------------------------------------------------------------ bake
@njit(parallel=True, **fm)
def bake(S, alb, P0, Nn, E0, mode, rays, seed, out, dirs4):
    """light on every point P0 with normal Nn (or, with dirs4, four directional numbers a point): what the open sky (mode 0) sends plus what
    the walls send back from E0"""
    for i in prange(P0.shape[0]):
        rng = np.zeros(1, np.uint64)
        rng[0] = np.uint64(i * 7919 + seed * 104729 + 17)
        for _ in range(4): rnd(rng)
        a = np.zeros((4, 3))
        nx, ny, nz = Nn[i, 0], Nn[i, 1], Nn[i, 2]
        u0, v0 = rnd(rng), rnd(rng)
        for k in range(rays):
            u1, u2 = (u0 + (k + .5) / rays) % 1.0, (v0 + k * 0.6180339887) % 1.0
            if dirs4:
                z = 2 * u1 - 1; r = math.sqrt(max(0.0, 1 - z * z)); ph = 6.2831853 * u2
                dx, dy, dz = r * math.cos(ph), r * math.sin(ph), z
            else:
                r = math.sqrt(u1); ph = 6.2831853 * u2; z = math.sqrt(max(0.0, 1 - u1))
                p, q = r * math.cos(ph), r * math.sin(ph)
                if abs(nx) > .5: dx, dy, dz = nx * z, p, q
                elif abs(ny) > .5: dx, dy, dz = p, ny * z, q
                else: dx, dy, dz = p, q, nz * z
            t, b, ax, sd = hit_boxes(S.lo, S.hi, P0[i, 0], P0[i, 1], P0[i, 2], inv(dx), inv(dy), inv(dz), INF)
            if b < 0:
                g = (1.0 - 0.25 * max(dz, 0.0)) if dz > -0.01 else 0.30
                if mode != 0: g = 0.0 if dz > -0.01 else 0.12
                c0 = c1 = c2 = g
            else:
                if dy > 0 and S.mat[b] == 2: c0 = c1 = c2 = 0.0
                x, y, z = P0[i, 0] + dx * t, P0[i, 1] + dy * t, P0[i, 2] + dz * t
                c0, c1, c2 = lm_at(S, E0, b, ax, sd, x, y, z)
                g = alb[S.mat[b]] * 0.31831
                c0 *= g; c1 *= g; c2 *= g
            for q in range(4):
                w = (0.25 if q == 0 else 0.5 * (dx if q == 1 else (dy if q == 2 else dz))) if dirs4 else (1.0 if q == 0 else 0.0)
                a[q, 0] += w * c0; a[q, 1] += w * c1; a[q, 2] += w * c2
        # irradiance: pi * mean for cosine samples; for the sphere the first two bands (pi L00 + 2 pi/3 L1 with 4 pi / N weights)
        for q in range(4):
            for k in range(3): out[i, q, k] = a[q, k] / rays * (12.56637 if dirs4 else 3.14159265)


@njit(parallel=True, **fm)
def sun_direct(S, P0, Nn, sd, out):
    for i in prange(P0.shape[0]):
        c = Nn[i, 0] * sd[0] + Nn[i, 1] * sd[1] + Nn[i, 2] * sd[2]
        n = 0
        if c > 0:
            for a in range(4):
                for b in range(4):
                    p, q = (a - 1.5) * .06, (b - 1.5) * .06
                    x, y, z = P0[i, 0], P0[i, 1], P0[i, 2]
                    if abs(Nn[i, 0]) > .5: y += p; z += q
                    elif abs(Nn[i, 1]) > .5: x += p; z += q
                    else: x += p; y += q
                    if not block_boxes(S.lo, S.hi, x, y, z, inv(sd[0]), inv(sd[1]), inv(sd[2]), INF): n += 1
        out[i] = max(c, 0.0) * n / 16


@njit(parallel=True, **fm)
def form(P0, Nn, C, area, out):
    """share of the light leaving each patch of the flap wall that arrives on each point"""
    for i in prange(P0.shape[0]):
        for j in range(C.shape[0]):
            dx, dy, dz = C[j, 0] - P0[i, 0], -0.02 - P0[i, 1], C[j, 1] - P0[i, 2]
            r2 = dx * dx + dy * dy + dz * dz
            r = math.sqrt(r2)
            a = (Nn[i, 0] * dx + Nn[i, 1] * dy + Nn[i, 2] * dz) / r
            b = dy / r
            out[i, j] = max(a, 0.0) * max(b, 0.0) * area / (3.14159 * (r2 + area * .3)) if P0[i, 1] < 0 else 0.0
