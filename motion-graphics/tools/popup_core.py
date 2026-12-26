"""Ray tracer for marker drawings that stand up from a paper roll.
World in centimetres: x right, y away, z up, table and paper at z = 0. Everything is a drawn sheet (quad, hinged at its
bottom edge) or a turned object (lathe: marker, paper roll, cup). Per pixel 6 to 48 rays spread over lens and shutter:
true perspective, depth of field, motion blur, moving soft shadows of sun and lamp, contact shade, wet ink."""
import math
import numpy as np, cv2, numba as nb
from numba import njit, prange
from scipy.stats import qmc

F = np.float32
CELL, GN = 2.0, 160            # shadow grids: 320 x 320 cm around the origin
NCELL, NN, NEAR = 4.0, 80, 7.0  # contact-shade grid


# ---------- textures: one flat buffer, 8 channels (ink r g b premultiplied sqrt, cover, cut, emit, order, gloss)
class Textures:
    def __init__(s): s.bufs, s.meta, s.n, s.ids = [], [], 0, {}
    def add(s, name, lin):
        """lin: H x W x 8 float 0..1, colours linear and premultiplied, row 0 = TOP of the picture"""
        lin = lin.astype(F); row = np.zeros(2 + 14, np.int64); h, w = lin.shape[:2]; row[0], row[1] = w, h; l = 0
        while l < 13:
            e = lin.copy(); e[..., :3] = np.sqrt(np.clip(e[..., :3], 0, 1)); q = (np.clip(e, 0, 1) * 255 + .5).astype(np.uint8)
            row[2 + l] = s.n; s.bufs.append(q.reshape(-1, 8)); s.n += q.shape[0] * q.shape[1]; l += 1
            if min(lin.shape[:2]) <= 4: break
            hh, ww = max(1, lin.shape[0] // 2), max(1, lin.shape[1] // 2)
            t = lin[..., 6:7] * lin[..., 3:4]
            a = cv2.resize(lin[..., :4], (ww, hh), interpolation=cv2.INTER_AREA); b = cv2.resize(np.concatenate([lin[..., 4:6], t, lin[..., 7:8]], 2), (ww, hh), interpolation=cv2.INTER_AREA)
            lin = np.concatenate([a, b], 2); lin[..., 6] = np.where(lin[..., 3] > 1e-3, lin[..., 6] / np.maximum(lin[..., 3], 1e-3), 0)
        row[15] = l; s.ids[name] = len(s.meta); s.meta.append(row); return s.ids[name]
    def done(s): return np.concatenate(s.bufs), np.array(s.meta, np.int64)


@njit(fastmath=True, inline='always')
def samp(buf, meta, i, u, v, lod, wrap, out):
    l = int(lod) if lod > 0 else 0
    if l > meta[i, 15] - 1: l = meta[i, 15] - 1
    w = max(1, meta[i, 0] >> l); h = max(1, meta[i, 1] >> l); base = meta[i, 2 + l]
    if wrap: u -= math.floor(u); v -= math.floor(v)
    x = u * w - .5; y = v * h - .5; x0 = math.floor(x); y0 = math.floor(y); fx = x - x0; fy = y - y0; x0 = int(x0); y0 = int(y0); x1 = x0 + 1; y1 = y0 + 1
    if wrap: x0 %= w; x1 %= w; y0 %= h; y1 %= h
    else: x0 = min(max(x0, 0), w - 1); x1 = min(max(x1, 0), w - 1); y0 = min(max(y0, 0), h - 1); y1 = min(max(y1, 0), h - 1)
    a = base + y0 * w + x0; b = base + y0 * w + x1; c = base + y1 * w + x0; d = base + y1 * w + x1
    wa = (1 - fx) * (1 - fy) / 255; wb = fx * (1 - fy) / 255; wc = (1 - fx) * fy / 255; wd = fx * fy / 255
    for k in range(8): out[k] = buf[a, k] * wa + buf[b, k] * wb + buf[c, k] * wc + buf[d, k] * wd
    for k in range(3): out[k] *= out[k]


@njit(fastmath=True, inline='always')
def cutat(buf, meta, i, u, v, lod):
    l = int(lod); l = min(l, meta[i, 15] - 1); w = max(1, meta[i, 0] >> l); h = max(1, meta[i, 1] >> l)
    x = min(max(int(u * w), 0), w - 1); y = min(max(int(v * h), 0), h - 1)
    return buf[meta[i, 2 + l] + y * w + x, 4] / 255.


# ---------- candidate lists
@njit
def csr(box, n, gn):
    """box: per quad x0,x1,y0,y1 cell indices (inclusive), -1 = none"""
    cnt = np.zeros(gn * gn + 1, np.int32)
    for q in range(n):
        for y in range(box[q, 2], box[q, 3] + 1):
            for x in range(box[q, 0], box[q, 1] + 1): cnt[y * gn + x + 1] += 1
    for i in range(gn * gn): cnt[i + 1] += cnt[i]
    pos = cnt.copy(); lst = np.zeros(max(1, cnt[-1]), np.int32)
    for q in range(n):
        for y in range(box[q, 2], box[q, 3] + 1):
            for x in range(box[q, 0], box[q, 1] + 1): lst[pos[y * gn + x]] = q; pos[y * gn + x] += 1
    return cnt, lst


def cells(lo, hi, cell, gn, ok):
    b = np.zeros((len(lo), 4), np.int32)
    a = np.clip(np.floor(lo / cell + gn / 2), 0, gn - 1).astype(np.int32); c = np.clip(np.floor(hi / cell + gn / 2), 0, gn - 1).astype(np.int32)
    b[:, 0], b[:, 1], b[:, 2], b[:, 3] = a[:, 0], c[:, 0], a[:, 1], c[:, 1]; b[~ok] = (0, -1, 0, -1); return b


# ---------- lathes: profile of (height, radius) rings along an axis
@njit(fastmath=True)
def lathe_hit(ro, rd, k, i, LP, LA, LB, LR, LN, tmax, nout):
    """nearest hit with turned object i in state k: returns t, segment + fraction; nout gets the normal"""
    ox = ro[0] - LP[k, i, 0]; oy = ro[1] - LP[k, i, 1]; oz = ro[2] - LP[k, i, 2]
    ax, ay, az = LA[k, i, 0], LA[k, i, 1], LA[k, i, 2]; n = LN[i]
    # bounding sphere
    hm = LB[i, 0]; cx = ox - ax * hm; cy = oy - ay * hm; cz = oz - az * hm; b = cx * rd[0] + cy * rd[1] + cz * rd[2]; c = cx * cx + cy * cy + cz * cz - LB[i, 1] ** 2
    if c > 0 and (b > 0 or b * b - c < 0): return tmax, -1.
    da = rd[0] * ax + rd[1] * ay + rd[2] * az; oa = ox * ax + oy * ay + oz * az
    px = ox - oa * ax; py = oy - oa * ay; pz = oz - oa * az; qx = rd[0] - da * ax; qy = rd[1] - da * ay; qz = rd[2] - da * az
    dd = qx * qx + qy * qy + qz * qz; od = px * qx + py * qy + pz * qz; oo = px * px + py * py + pz * pz
    best = tmax; seg = -1.
    for s in range(n - 1):
        h0, r0, h1, r1 = LR[i, s, 0], LR[i, s, 1], LR[i, s + 1, 0], LR[i, s + 1, 1]
        if abs(h1 - h0) < 1e-5:
            if abs(da) < 1e-6: continue
            t = (h0 - oa) / da
            if t <= 1e-3 or t >= best: continue
            r2 = oo + 2 * t * od + t * t * dd; lo = min(r0, r1); hi = max(r0, r1)
            if r2 >= lo * lo and r2 <= hi * hi:
                best = t; seg = s + (math.sqrt(r2) - r0) / (r1 - r0 + 1e-9); g = -1. if da > 0 else 1.; nout[0] = g * ax; nout[1] = g * ay; nout[2] = g * az
            continue
        m = (r1 - r0) / (h1 - h0); e = r0 + m * (oa - h0); A = dd - m * m * da * da; B = od - m * da * e; C = oo - e * e
        if abs(A) < 1e-9: continue
        D = B * B - A * C
        if D < 0: continue
        D = math.sqrt(D)
        for sg in (-1., 1.):
            t = (-B + sg * D) / A
            if t <= 1e-3 or t >= best: continue
            h = oa + t * da
            if h < min(h0, h1) or h > max(h0, h1): continue
            f = (h - h0) / (h1 - h0); r = r0 + f * (r1 - r0)
            if r <= 0: continue
            best = t; seg = s + min(f, .999); nx = (px + t * qx) / r - m * ax; ny = (py + t * qy) / r - m * ay; nz = (pz + t * qz) / r - m * az; l = 1 / math.sqrt(nx * nx + ny * ny + nz * nz)
            if nx * rd[0] + ny * rd[1] + nz * rd[2] > 0: l = -l
            nout[0] = nx * l; nout[1] = ny * l; nout[2] = nz * l
    return best, seg


@njit(fastmath=True, inline='always')
def quad_t(rox, roy, roz, rdx, rdy, rdz, Q):
    d = rdx * Q[9] + rdy * Q[10] + rdz * Q[11]
    if abs(d) < 1e-7: return -1., 0., 0.
    ex = Q[0] - rox; ey = Q[1] - roy; ez = Q[2] - roz; t = (ex * Q[9] + ey * Q[10] + ez * Q[11]) / d
    if t <= 0: return -1., 0., 0.
    x = t * rdx - ex; y = t * rdy - ey; z = t * rdz - ez
    return t, x * Q[3] + y * Q[4] + z * Q[5], x * Q[6] + y * Q[7] + z * Q[8]


@njit(fastmath=True)
def blocked(px, py, pz, dx, dy, dz, tmax, k, cnt, lst, cell, Q, QT, buf, meta, self_q, LP, LA, LB, LR, LN, nl, ro, rd, nout, self_l):
    for j in range(cnt[cell], cnt[cell + 1]):
        q = lst[j]
        if q == self_q: continue
        t, s, r = quad_t(px, py, pz, dx, dy, dz, Q[k, q])
        if t < .02 or t > tmax or s < 0 or s > 1 or r < 0 or r > 1: continue
        if cutat(buf, meta, QT[q, 0], s, 1 - r, 2) > .5: return True
    if nl > 0:
        ro[0] = px; ro[1] = py; ro[2] = pz; rd[0] = dx; rd[1] = dy; rd[2] = dz
        for i in range(nl):
            if i == self_l and False: continue
            t, seg = lathe_hit(ro, rd, k, i, LP, LA, LB, LR, LN, tmax, nout)
            if seg >= 0 and t > .02: return True
    return False


@njit(fastmath=True, inline='always')
def envlook(env, x, y, z, rot, out):
    h, w = env.shape[0], env.shape[1]; u = (math.atan2(x, y) / (2 * math.pi) + rot) % 1.0; v = math.acos(max(-1., min(1., z))) / math.pi
    fx = u * w - .5; fy = v * h - .5; x0 = math.floor(fx); y0 = math.floor(fy); fx -= x0; fy -= y0; x0 = int(x0); y0 = int(y0); y1 = min(y0 + 1, h - 1); y0 = max(y0, 0); x1 = (x0 + 1) % w; x0 %= w
    for c in range(3): out[c] = (env[y0, x0, c] * (1 - fx) + env[y0, x1, c] * fx) * (1 - fy) + (env[y1, x0, c] * (1 - fx) + env[y1, x1, c] * fx) * fy


@njit(fastmath=True, inline='always')
def irr(sh, x, y, z, c):
    return max(0., sh[0, c] + sh[1, c] * x + sh[2, c] * y + sh[3, c] * z + sh[4, c] * x * y + sh[5, c] * y * z + sh[6, c] * (3 * z * z - 1) + sh[7, c] * x * z + sh[8, c] * (x * x - y * y))


@njit(parallel=True, fastmath=True, cache=True)
def trace(W, H, cam, Q, QT, QP, buf, meta, tcnt, tlst, TS, tw, scnt, slst, lcnt, llst, ncnt, nlst, LP, LA, LB, LR, LN, LC, nl, G, env, envb, sh, gobo, P, seq, lo, hi, thr, seed, alb_o, irr_o, rest_o, spp_o, coc_o):
    """cam[k]: eye3 right3 up3 fwd3 (right and up already scaled so that pixel offsets give directions) ; P: float parameters"""
    K = cam.shape[0]; ap, zf, rot = P[0], P[1], P[2]; Lx, Ly, Lz = P[3], P[4], P[5]; lam = P[12:15]; pixang = P[20]
    th = (H + TS - 1) // TS
    for ty in prange(th):
        c8 = np.zeros(8, np.float64); o8 = np.zeros(8, np.float64); k8 = np.zeros(8, np.float64); ro = np.zeros(3); rd = np.zeros(3); r2 = np.zeros(3); d2 = np.zeros(3); nn = np.zeros(3); n2 = np.zeros(3); e3 = np.zeros(3); al = np.zeros(3); ir = np.zeros(3); em = np.zeros(3)
        for tx in range(tw):
            a0 = tcnt[ty * tw + tx]; a1 = tcnt[ty * tw + tx + 1]
            for y in range(ty * TS, min(H, ty * TS + TS)):
                for x in range(tx * TS, min(W, tx * TS + TS)):
                    sA0 = 0.; sA1 = 0.; sA2 = 0.; sI0 = 0.; sI1 = 0.; sI2 = 0.; sR0 = 0.; sR1 = 0.; sR2 = 0.; m = 0.; m2 = 0.; n = 0; sc = 0.
                    hsh = (x * 73856093) ^ (y * 19349663) ^ (seed * 83492791)
                    while n < hi:
                        if n == lo:
                            var = m2 / n - (m / n) ** 2
                            if var < thr * (m / n + .05) ** 2: break
                        if n == lo * 3:
                            var = m2 / n - (m / n) ** 2
                            if var < 5 * thr * (m / n + .05) ** 2: break
                        S = seq[n]
                        h1 = (hsh * 1103515245 + 12345) & 0x7fffffff; h2 = (h1 * 1103515245 + 12345) & 0x7fffffff; h3 = (h2 * 1103515245 + 12345) & 0x7fffffff; h4 = (h3 * 1103515245 + 12345) & 0x7fffffff; h5 = (h4 * 1103515245 + 12345) & 0x7fffffff; h6 = (h5 * 1103515245 + 12345) & 0x7fffffff
                        MM = 1. / 2147483648.
                        jx = S[0]; jy = S[1]; l1 = (S[2] + h1 * MM) % 1.; l2 = (S[3] + h2 * MM) % 1.; tt = (S[4] + h3 * MM) % 1.; s1 = (S[5] + h4 * MM) % 1.; s2 = (S[6] + h5 * MM) % 1.; a_1 = (S[7] + h6 * MM) % 1.; a_2 = (S[8] + h2 * MM * 7.3) % 1.; rr = (S[9] + h4 * MM * 5.7) % 1.
                        k = int(tt * K); C = cam[k]
                        fx = x + jx - W / 2; fy = H / 2 - y - jy
                        dx = C[3] * fx + C[6] * fy + C[9]; dy = C[4] * fx + C[7] * fy + C[10]; dz = C[5] * fx + C[8] * fy + C[11]
                        rad = ap * math.sqrt(l1); an = 6.2831853 * l2; ca = rad * math.cos(an); sa = rad * math.sin(an)
                        ex = (C[12] * ca + C[15] * sa); ey = (C[13] * ca + C[16] * sa); ez = (C[14] * ca + C[17] * sa)
                        ro[0] = C[0] + ex; ro[1] = C[1] + ey; ro[2] = C[2] + ez
                        dx = dx * zf - ex; dy = dy * zf - ey; dz = dz * zf - ez; dl = 1 / math.sqrt(dx * dx + dy * dy + dz * dz); dx *= dl; dy *= dl; dz *= dl
                        rd[0] = dx; rd[1] = dy; rd[2] = dz
                        # nearest thing
                        best = 1e9; hq = -1; hs = 0.; hr = 0.; kind = 0; hseg = 0.
                        if dz < 0:
                            t = -ro[2] / dz
                            if t < 600 and ro[1] + t * dy < P[36]: best = t; kind = 1
                        for i in range(nl):
                            t, seg = lathe_hit(ro, rd, k, i, LP, LA, LB, LR, LN, best, n2)
                            if seg >= 0: best = t; kind = 3; hq = i; hseg = seg; nn[0] = n2[0]; nn[1] = n2[1]; nn[2] = n2[2]
                        for j in range(a0, a1):
                            q = tlst[j]
                            if QT[q, 2] & 1: continue
                            t, s, r = quad_t(ro[0], ro[1], ro[2], dx, dy, dz, Q[k, q])
                            if t <= 0 or t >= best or s < 0 or s > 1 or r < 0 or r > 1: continue
                            ld = math.log2(max(1e-6, t * pixang * QP[k, q, 6])) - .3
                            samp(buf, meta, QT[q, 0], s, 1 - r, ld, False, c8)
                            if c8[4] <= .02 + .96 * ((rr + j * .381) % 1.): continue
                            best = t; kind = 2; hq = q; hs = s; hr = r
                            for c in range(8): k8[c] = c8[c]
                        zz = best * (dx * C[9] + dy * C[10] + dz * C[11]) if kind else 1e5; sc += ap / pixang * abs(1 / zz - 1 / zf)
                        if kind == 0:
                            envlook(env, dx, dy, dz, rot, e3)
                            r0_ = e3[0]; r1_ = e3[1]; r2_ = e3[2]
                            r0_ = min(r0_, 6.); r1_ = min(r1_, 6.); r2_ = min(r2_, 6.)
                            sR0 += r0_; sR1 += r1_; sR2 += r2_; n += 1; q_ = min(r0_ * .3 + r1_ * .6 + r2_ * .1, 1.5); m += q_; m2 += q_ * q_; continue
                        px = ro[0] + dx * best; py = ro[1] + dy * best; pz = ro[2] + dz * best
                        nx = 0.; ny = 0.; nz = 1.; gl = 0.; wet = 0.; thin = 0.; em[0] = 0.; em[1] = 0.; em[2] = 0.; sq = -1; sl = -1; cover = 0.
                        if kind == 1:
                            pz = 0.; onp = -1
                            if px > G[0] and px < G[1] and py > G[2] and py < G[3]: onp = 0
                            if px > G[4] and px < G[5] and py > G[2] - .15 and py < G[3] + .15: onp = 1
                            if onp < 0:
                                samp(buf, meta, 1, px / 70., py / 70., math.log2(max(1e-6, best * pixang * meta[1, 0] / 70.)) - .3, True, c8)
                                al[0] = c8[0] * .8; al[1] = c8[1] * .72; al[2] = c8[2] * .7; gl = .35
                            else:
                                off = 0. if onp == 0 else 17.3
                                samp(buf, meta, 0, (px + off) / 40., (py + off) / 40., math.log2(max(1e-6, best * pixang * meta[0, 0] / 40.)) - .3, True, c8)
                                al[0] = c8[0]; al[1] = c8[1]; al[2] = c8[2]
                                if onp == 1: al[0] = min(.95, al[0] * P[37]); al[1] = min(.95, al[1] * P[38]); al[2] = min(.95, al[2] * P[39])
                                # ink lying on the sheet, in drawing order
                                for j in range(a0, a1):
                                    q = tlst[j]
                                    if not (QT[q, 2] & 1) or QT[q, 3] != onp: continue
                                    ex = px - Q[k, q, 0]; ey = py - Q[k, q, 1]; s = ex * Q[k, q, 3] + ey * Q[k, q, 4]; r = ex * Q[k, q, 6] + ey * Q[k, q, 7]
                                    if s < 0 or s > 1 or r < 0 or r > 1: continue
                                    samp(buf, meta, QT[q, 0], s, 1 - r, math.log2(max(1e-6, best * pixang * QP[k, q, 6])) - .3, False, c8)
                                    a = c8[3]; pr = QP[k, q, 0]
                                    if a > .002:
                                        if pr < 1: a *= min(1., max(0., (pr - c8[6]) * 90.))
                                        a *= QP[k, q, 4]
                                        if a > .002:
                                            f = a / c8[3]; w_ = QP[k, q, 3] * max(0., 1 - (pr - c8[6]) * QP[k, q, 5]) if pr < 3 else 0.
                                            for c in range(3): al[c] = al[c] * (1 - a) + c8[c] * f
                                            gl = gl * (1 - a) + a * c8[7] * .5; wet = max(wet * (1 - a), w_ * a); cover = max(cover, a)
                        elif kind == 2:
                            q = hq; sq = q; off = 0. if QT[q, 3] == 0 else 17.3
                            nx = Q[k, q, 9]; ny = Q[k, q, 10]; nz = Q[k, q, 11]; back = nx * dx + ny * dy + nz * dz > 0
                            if back: nx = -nx; ny = -ny; nz = -nz
                            if QT[q, 2] & 2: back = False
                            ku = (QP[k, q, 7] + hs * QP[k, q, 9] + off) / 40.; kv = (QP[k, q, 8] + hr * QP[k, q, 10] + off) / 40.
                            samp(buf, meta, 0, ku, kv, math.log2(max(1e-6, best * pixang * meta[0, 0] / 40.)) - .3, True, c8)
                            al[0] = c8[0]; al[1] = c8[1]; al[2] = c8[2]; thin = .22
                            if QT[q, 3] == 1: al[0] = min(.95, al[0] * P[37]); al[1] = min(.95, al[1] * P[38]); al[2] = min(.95, al[2] * P[39])
                            if not back:
                                pr = QP[k, q, 0]; a = k8[3]
                                if pr < 1: a *= min(1., max(0., (pr - k8[6]) * 60.))
                                if a > .002:
                                    f = a / k8[3]
                                    for c in range(3): al[c] = al[c] * (1 - a) + k8[c] * f
                                    gl = a * k8[7] * .5; cover = a; thin *= 1 - .7 * a
                                    if pr < 1: wet = max(0., 1 - (pr - k8[6]) * 6) * a
                                g = k8[5] * QP[k, q, 2]
                                em[0] = 1.0 * g; em[1] = .66 * g; em[2] = .27 * g
                                if QT[q, 1] >= 0 and QP[k, q, 1] > 0:
                                    samp(buf, meta, QT[q, 1], hs, 1 - hr, math.log2(max(1e-6, best * pixang * QP[k, q, 11])) - .3, False, o8)
                                    a = o8[3]; pr = QP[k, q, 1]
                                    if a > .002:
                                        if pr < 1: a *= min(1., max(0., (pr - o8[6]) * 90.))
                                        f = a / o8[3]; 
                                        for c in range(3): al[c] = al[c] * (1 - a) + o8[c] * f; em[c] *= 1 - a
                                        wet = max(wet, a * QP[k, q, 3]); gl = max(gl, .3 * a)
                        else:
                            i = hq; sl = i; s = int(hseg); fr = hseg - s; nx = nn[0]; ny = nn[1]; nz = nn[2]
                            al[0] = LC[i, s, 0]; al[1] = LC[i, s, 1]; al[2] = LC[i, s, 2]; gl = LC[i, s, 3]
                            if LC[i, s, 4] == 1:       # paper roll skin
                                ang = math.atan2((px - LP[k, i, 0]), pz - LP[k, i, 2]) * LR[i, s, 1]
                                samp(buf, meta, 0, (LP[k, i, 0] - ang + 17.3) / 40., (py + 17.3) / 40., math.log2(max(1e-6, best * pixang * meta[0, 0] / 40.)), True, c8); al[0] = min(.95, c8[0] * P[37]); al[1] = min(.95, c8[1] * P[38]); al[2] = min(.95, c8[2] * P[39])
                            elif LC[i, s, 4] == 2:     # end of the roll: layers of paper
                                rr_ = LR[i, s, 1] + fr * (LR[i, s + 1, 1] - LR[i, s, 1]); g = .72 + .28 * math.sin(rr_ * 42 + math.atan2(px - LP[k, i, 0], pz - LP[k, i, 2]))
                                al[0] *= g; al[1] *= g; al[2] *= g
                            elif LC[i, s, 4] == 3:     # fired clay
                                samp(buf, meta, 0, math.atan2(px - LP[k, i, 0], py - LP[k, i, 1]) * .16, pz / 13., 1., True, c8); g = .45 + 1.1 * c8[1] / .34
                                al[0] *= g; al[1] *= g; al[2] *= g
                        # light
                        ir[0] = 0.; ir[1] = 0.; ir[2] = 0.; ox = px + nx * .015; oy = py + ny * .015; oz = pz + nz * .015
                        spec = 0.
                        cs = nx * Lx + ny * Ly + nz * Lz; csb = -cs * thin if cs < 0 else 0.
                        if P[6] + P[7] + P[8] > 1e-4 and (cs > 0 or csb > 0) and Lz > .02:
                            ga = px * P[24] + py * P[25] + pz * P[26]; gb = px * P[27] + py * P[28] + pz * P[29]
                            gu = (ga / P[30] + P[31]) % 1.; gv = (gb / P[30] + P[32]) % 1.; g = gobo[int(gv * gobo.shape[0]) % gobo.shape[0], int(gu * gobo.shape[1]) % gobo.shape[1]]
                            if g > .01:
                                r_ = P[9] * math.sqrt(s1); an = 6.2831853 * s2; sx = Lx + r_ * (math.cos(an) * P[24] + math.sin(an) * P[27]); sy = Ly + r_ * (math.cos(an) * P[25] + math.sin(an) * P[28]); sz = Lz + r_ * (math.cos(an) * P[26] + math.sin(an) * P[29])
                                gx = ox - Lx * oz / Lz; gy = oy - Ly * oz / Lz; ci = int(gx / CELL + GN / 2); cj = int(gy / CELL + GN / 2); ce = GN * GN
                                if 0 <= ci < GN and 0 <= cj < GN: ce = cj * GN + ci
                                if not blocked(ox if csb == 0 else px - nx * .015, oy if csb == 0 else py - ny * .015, oz, sx, sy, sz, 200., k, scnt, slst, ce, Q, QT, buf, meta, sq, LP, LA, LB, LR, LN, nl, r2, d2, n2, sl):
                                    f = g * (cs if cs > 0 else csb)
                                    for c in range(3): ir[c] += P[6 + c] * f
                                    if gl > 0 or wet > 0:
                                        hx = Lx - dx; hy = Ly - dy; hz = Lz - dz; hl = 1 / math.sqrt(hx * hx + hy * hy + hz * hz); nh = max(0., (nx * hx + ny * hy + nz * hz) * hl)
                                        spec += g * (gl * .5 * nh ** 60 + wet * 2.5 * nh ** 220)
                        spx = spec * P[6]; spy = spec * P[7]; spz = spec * P[8]
                        if P[15] + P[16] + P[17] > 1e-4:
                            r_ = P[18] * math.sqrt(a_1); an = 6.2831853 * a_2; tx_ = lam[0] + r_ * math.cos(an); ty_ = lam[1] + r_ * math.sin(an); tz_ = lam[2]
                            ex = tx_ - ox; ey = ty_ - oy; ez = tz_ - oz; d_ = math.sqrt(ex * ex + ey * ey + ez * ez); ex /= d_; ey /= d_; ez /= d_; cl = nx * ex + ny * ey + nz * ez
                            if cl < 0: cl = -cl * thin
                            if cl > 0 and ez > .05:
                                cone = min(1., max(0., (ez - P[19]) / .25)); cone = cone * cone * (3 - 2 * cone)
                                if cone > 0:
                                    f = oz / (lam[2] - oz) if oz < lam[2] - 1 else 0.; gx = ox + (ox - lam[0]) * f; gy = oy + (oy - lam[1]) * f; ci = int(gx / CELL + GN / 2); cj = int(gy / CELL + GN / 2); ce = GN * GN
                                    if 0 <= ci < GN and 0 <= cj < GN: ce = cj * GN + ci
                                    if not blocked(ox, oy, oz, ex, ey, ez, d_ - 1, k, lcnt, llst, ce, Q, QT, buf, meta, sq, LP, LA, LB, LR, LN, nl, r2, d2, n2, sl):
                                        f = cl * cone * (lam[2] / d_) ** 2
                                        for c in range(3): ir[c] += P[15 + c] * f
                                        if gl > 0 or wet > 0:
                                            hx = ex - dx; hy = ey - dy; hz = ez - dz; hl = 1 / math.sqrt(hx * hx + hy * hy + hz * hz); nh = max(0., (nx * hx + ny * hy + nz * hz) * hl); g = cone * (gl * .4 * nh ** 50 + wet * 1.6 * nh ** 160)
                                            spx += g * P[15]; spy += g * P[16]; spz += g * P[17]
                        # sky with contact shade: one ray over the hemisphere, near things only
                        r_ = math.sqrt(s2); an = 6.2831853 * a_1; lx = r_ * math.cos(an); ly = r_ * math.sin(an); lz = math.sqrt(max(0., 1 - s2))
                        if abs(nz) < .9: bx = -ny; by = nx; bz = 0.
                        else: bx = 0.; by = nz; bz = -ny
                        bl = 1 / math.sqrt(bx * bx + by * by + bz * bz); bx *= bl; by *= bl; bz *= bl; qx = ny * bz - nz * by; qy = nz * bx - nx * bz; qz = nx * by - ny * bx
                        ax = bx * lx + qx * ly + nx * lz; ay = by * lx + qy * ly + ny * lz; az = bz * lx + qz * ly + nz * lz
                        vis = 1.
                        ci = int(ox / NCELL + NN / 2); cj = int(oy / NCELL + NN / 2); ce = NN * NN
                        if 0 <= ci < NN and 0 <= cj < NN: ce = cj * NN + ci
                        if az < 0 and oz / -az < 30: vis = .42
                        elif blocked(ox, oy, oz, ax, ay, az, NEAR, k, ncnt, nlst, ce, Q, QT, buf, meta, sq, LP, LA, LB, LR, LN, nl, r2, d2, n2, sl): vis = .3
                        bounce = P[21] * (1 - nz) * .5
                        for c in range(3): ir[c] += irr(sh, nx, ny, nz, c) * vis * P[33 + c] + bounce * (P[6 + c] * Lz + P[15 + c] * .5) * (.55 - .16 * c) * vis
                        # soft mirror of the room in gloss and wet ink
                        if gl > 0 or wet > 0:
                            dn = dx * nx + dy * ny + dz * nz; envlook(envb, dx - 2 * dn * nx, dy - 2 * dn * ny, dz - 2 * dn * nz, rot, e3); fr = .04 + .96 * (1 + min(0., dn)) ** 5; f = min(fr * (gl * .8 + wet * 2.2), .7)
                            spx += e3[0] * f * vis; spy += e3[1] * f * vis; spz += e3[2] * f * vis
                        if wet > 0:
                            for c in range(3): al[c] *= 1 - .25 * wet
                        spx = min(spx, 3.) + em[0]; spy = min(spy, 3.) + em[1]; spz = min(spz, 3.) + em[2]
                        sA0 += al[0]; sA1 += al[1]; sA2 += al[2]; sI0 += ir[0]; sI1 += ir[1]; sI2 += ir[2]
                        sR0 += spx + 0.; sR1 += spy; sR2 += spz
                        q_ = min(al[1] * (.35 + .65 * ir[1]) + spy, 1.5); m += q_; m2 += q_ * q_; n += 1
                    f = 1. / n
                    alb_o[y, x, 0] = sA0 * f; alb_o[y, x, 1] = sA1 * f; alb_o[y, x, 2] = sA2 * f; irr_o[y, x, 0] = sI0 * f; irr_o[y, x, 1] = sI1 * f; irr_o[y, x, 2] = sI2 * f
                    rest_o[y, x, 0] = sR0 * f; rest_o[y, x, 1] = sR1 * f; rest_o[y, x, 2] = sR2 * f; spp_o[y, x] = n; coc_o[y, x] = sc * f


# ---------- the room
class Room:
    def __init__(s, hdr, turn=0.0, clamp=30.):
        e = cv2.imread(str(hdr), cv2.IMREAD_UNCHANGED)[..., ::-1].astype(F); e = np.minimum(e, clamp); s.full = cv2.resize(e, (2048, 1024), interpolation=cv2.INTER_AREA); s.turn = turn
        s.small = cv2.GaussianBlur(cv2.resize(e, (256, 128), interpolation=cv2.INTER_AREA), (0, 0), 2.5)
        t = cv2.resize(e, (128, 64), interpolation=cv2.INTER_AREA).astype(np.float64); v = (np.arange(64) + .5) / 64 * np.pi; u = ((np.arange(128) + .5) / 128 - turn) * 2 * np.pi
        z = np.cos(v)[:, None] * np.ones(128); x = np.sin(v)[:, None] * np.sin(u); y = np.sin(v)[:, None] * np.cos(u); w = np.sin(v)[:, None] * (np.pi / 64) * (2 * np.pi / 128)
        A = [np.pi, 2 * np.pi / 3, np.pi / 4]; B = [(1, .282095, 0), (x, .488603, 1), (y, .488603, 1), (z, .488603, 1), (x * y, 1.092548, 2), (y * z, 1.092548, 2), (3 * z * z - 1, .315392, 2), (x * z, 1.092548, 2), (x * x - y * y, .546274, 2)]
        s.sh = np.zeros((9, 3))
        for i, (b, c, l) in enumerate(B): s.sh[i] = (t * (b * w)[..., None]).sum((0, 1)) * c * c * A[l] / np.pi


def look(eye, at, fov, roll=0., W=1080, H=1920):
    """fov: horizontal, degrees"""
    eye, at = np.array(eye, float), np.array(at, float); f = at - eye; dist = np.linalg.norm(f); f /= dist; r = np.cross(f, (0, 0, 1)); r /= np.linalg.norm(r); u = np.cross(r, f)
    if roll: a = math.radians(roll); r, u = r * math.cos(a) + u * math.sin(a), u * math.cos(a) - r * math.sin(a)
    p = 2 * math.tan(math.radians(fov) / 2) / W
    return np.concatenate([eye, r * p, u * p, f, r, u]), p, dist


SEQ = qmc.Sobol(10, seed=7).random(64).astype(np.float64)


def quad(base, w, h, yaw=0., lift=90., lean=0.):
    """sheet hinged at its bottom edge: base = middle of the hinge; lift 0 flat on the paper (top away from us), 90 upright"""
    a, l = math.radians(yaw), math.radians(lift); u = np.array([math.cos(a), math.sin(a), 0]); b = np.array([-math.sin(a), math.cos(a), 0]); v = b * math.cos(l) + np.array([0, 0, 1]) * math.sin(l)
    if lean: q = math.radians(lean); u, v = u * math.cos(q) + v * math.sin(q), v * math.cos(q) - u * math.sin(q)
    o = np.array(base, float) - u * w / 2; n = np.cross(u, v)
    return np.concatenate([o, u / w, v / h, n])


class Engine:
    """scene(t) -> dict(cam=(eye, at, fov, roll), ap, focus, items=[dict], lathes=[dict], sheet, fresh, sun, lamp, ambient, gobo)"""
    def __init__(s, tex, room, gobo, W=1080, H=1920):
        s.buf, s.meta = tex.done(); s.ids = tex.ids; s.room = room; s.gobo = gobo.astype(F); s.W, s.H = W, H

    def render(s, scene, t, shutter=.5 / 30, K=12, lo=6, hi=30, thr=.004, seed=0, scale=1.):
        W, H = int(s.W * scale), int(s.H * scale); st = [scene(t + shutter * (k / max(1, K - 1) - .5)) for k in range(K)]; S0 = st[K // 2]; st = [S if S.get('shot') == S0.get('shot') and len(S['items']) == len(S0['items']) else S0 for S in st]   # the shutter never looks across a cut
        cam = np.zeros((K, 18)); 
        for k, S in enumerate(st): cam[k], p, dist = look(*S['cam'], W=W, H=H)
        dist = S0.get('focus') or dist
        items = S0['items']; n = len(items); Q = np.zeros((K, max(1, n), 12)); QP = np.zeros((K, max(1, n), 12)); QT = np.zeros((max(1, n), 4), np.int64); M = s.meta
        for i, it in enumerate(items): QT[i] = (s.ids[it['tex']], s.ids[it['over']] if it.get('over') else -1, (1 if it.get('decal') else 0) + (2 if it.get('both') else 0), it.get('sheet', 0))
        for k, S in enumerate(st):
            assert len(S['items']) == n, 'the number of items may not change inside one frame'
            for i, it in enumerate(S['items']):
                w, h = it['size']; z = it['at'][2] if len(it['at']) > 2 else 0.; lift = 0. if it.get('decal') else it.get('lift', 90.); b = (it['at'][0], it['at'][1], z + (0 if it.get('decal') else .02 + .0015 * i * (lift < 20)))
                Q[k, i] = quad(b, w, h, it.get('yaw', 0.), lift, it.get('lean', 0.))
                ot = QT[i, 1]
                QP[k, i] = (it.get('prog', 9.), it.get('over_prog', 0.), it.get('glow', 0.), it.get('wet', 0.), it.get('alpha', 1.), it.get('dry', 6.), M[QT[i, 0], 0] / w, it.get('kx', b[0]) - w / 2, it.get('ky', b[1]), w, h, M[ot, 0] / w if ot >= 0 else 1.)
        lt = S0.get('lathes', []); nl = len(lt); R = max([len(l['rings']) for l in lt] + [2]); LP = np.zeros((K, max(1, nl), 3)); LA = np.zeros_like(LP); LB = np.zeros((max(1, nl), 2)); LR = np.zeros((max(1, nl), R, 2)); LN = np.zeros(max(1, nl), np.int64); LC = np.zeros((max(1, nl), R, 5))
        for k, S in enumerate(st):
            for i, l in enumerate(S['lathes'] if nl else []): LP[k, i] = l['at']; a = np.array(l['axis'], float); LA[k, i] = a / np.linalg.norm(a)
        for i, l in enumerate(lt):
            r = np.array([q[:2] for q in l['rings']], float); LN[i] = len(r); LR[i, :len(r)] = r; hm = (r[:, 0].min() + r[:, 0].max()) / 2; LB[i] = hm, np.sqrt(((r[:, 0] - hm) ** 2 + r[:, 1] ** 2).max()) + .01
            for j, q in enumerate(l['rings'][:-1]): LC[i, j, :len(q) - 2] = q[2:]
        # corners of every sheet in every state
        c = np.zeros((K, max(1, n), 4, 3))
        for k in range(K):
            o = Q[k, :, :3]; w = QP[k, :, 9:10]; h = QP[k, :, 10:11]; u = Q[k, :, 3:6] * w * w; v = Q[k, :, 6:9] * h * h; c[k] = np.stack([o, o + u, o + u + v, o + v], 1)
        ok = (QT[:, 2] & 1) == 0
        if n == 0: ok[:] = False
        L = np.array(S0['sun']['dir'], float); L /= np.linalg.norm(L); e1 = np.cross(L, (0, 0, 1)); e1 /= np.linalg.norm(e1); e2 = np.cross(e1, L)
        g = c[..., :2] - L[:2] / max(L[2], .02) * c[..., 2:3]; pad = .3 + c[..., 2].max((0, 2)) * S0['sun'].get('soft', .02) / max(L[2], .1) ** 2
        sc, sl = csr(cells(g.min((0, 2)) - pad[:, None], g.max((0, 2)) + pad[:, None], CELL, GN, ok), len(ok), GN); sc = np.append(sc, sc[-1])
        lp = np.array(S0['lamp']['at'], float) if S0.get('lamp') else np.array([0, 0, 50.]); lr = S0['lamp'].get('r', 3.) if S0.get('lamp') else 1.
        f = np.where(c[..., 2:3] < lp[2] - 2, c[..., 2:3] / np.maximum(lp[2] - c[..., 2:3], 2), 30.); g = c[..., :2] + (c[..., :2] - lp[:2]) * f; pad = .5 + lr * np.minimum(f.max((0, 2))[:, 0], 3) 
        lc, ll = csr(cells(g.min((0, 2)) - pad[:, None], g.max((0, 2)) + pad[:, None], CELL, GN, ok), len(ok), GN); lc = np.append(lc, lc[-1])
        nc, nll = csr(cells(c[..., :2].min((0, 2)) - NEAR, c[..., :2].max((0, 2)) + NEAR, NCELL, NN, ok), len(ok), NN); nc = np.append(nc, nc[-1])
        TS = 24; tw, th = (W + TS - 1) // TS, (H + TS - 1) // TS; gn = max(tw, th); box = np.zeros((len(ok), 4), np.int32); box[:] = (0, -1, 0, -1); ap = S0.get('ap', .3)
        for i in range(n):
            lo_, hi_ = np.array([1e9, 1e9]), np.array([-1e9, -1e9])
            for k in range(0, K, max(1, (K - 1) // 3)):
                C = cam[k]; d = c[k, i] - C[:3]; zz = d @ C[9:12]; X = d @ C[12:15]; Y = d @ C[15:18]; near = .6; pts = []
                for a in range(4):
                    b = (a + 1) % 4
                    if zz[a] >= near: pts.append((X[a], Y[a], zz[a]))
                    if (zz[a] >= near) != (zz[b] >= near): q = (near - zz[a]) / (zz[b] - zz[a]); pts.append((X[a] + q * (X[b] - X[a]), Y[a] + q * (Y[b] - Y[a]), near))
                for a, b, z_ in pts:
                    coc = ap / p * abs(1 / z_ - 1 / dist) + 3; sx, sy = a / z_ / p + W / 2, H / 2 - b / z_ / p; lo_ = np.minimum(lo_, (sx - coc, sy - coc)); hi_ = np.maximum(hi_, (sx + coc, sy + coc))
            if hi_[0] < 0 or hi_[1] < 0 or lo_[0] >= W or lo_[1] >= H: continue
            box[i] = (max(0, int(lo_[0] // TS)), min(tw - 1, int(min(hi_[0], 1e6) // TS)), max(0, int(lo_[1] // TS)), min(th - 1, int(min(hi_[1], 1e6) // TS)))
        cc, tl = csr(box, len(ok), gn)
        cnt = np.zeros(tw * th + 1, np.int32); lst = []   # repack gn x gn into tw x th
        for y in range(th):
            for x in range(tw): a = tl[cc[y * gn + x]:cc[y * gn + x + 1]]; lst.append(a); cnt[y * tw + x + 1] = cnt[y * tw + x] + len(a)
        lst = np.concatenate(lst).astype(np.int32) if cnt[-1] else np.zeros(1, np.int32)
        P = np.zeros(40); P[0], P[1], P[2] = ap, dist, S0.get('turn', s.room.turn); P[3:6] = L; P[6:9] = np.array(S0['sun']['col'], float); P[9] = S0['sun'].get('soft', .02); P[12:15] = lp
        if S0.get('lamp'): P[15:18] = S0['lamp']['col']; P[18] = lr; P[19] = S0['lamp'].get('cone', .35)
        P[20] = p; P[21] = S0.get('bounce', .8); P[24:27] = e1; P[27:30] = e2; gb = S0.get('gobo', (120., 0., 0.)); P[30], P[31], P[32] = gb; am = np.array(S0.get('ambient', (1, 1, 1)), float); P[33:36] = am; P[36] = S0.get('table', 78.); P[37:40] = S0.get('fresh_tint', (1.18, 1.34, 1.62))
        a0, b0 = S0.get('sheet', ((-60, 60), (-30, 60))); fr = S0.get('fresh', (1, 0)); G = np.array([*a0, *b0, *fr], float)
        bg = np.array(S0.get('backdrop', am), F); alb = np.zeros((H, W, 3), F); ir = np.zeros_like(alb); rest = np.zeros_like(alb); spp = np.zeros((H, W), np.int32); coc = np.zeros((H, W), F)
        trace(W, H, cam, Q, QT, QP, s.buf, s.meta, cnt, lst, TS, tw, sc, sl, lc, ll, nc, nll, LP, LA, LB, LR, LN, LC, nl, G, s.room.full * bg, s.room.small * bg, s.room.sh, s.gobo, P, SEQ, lo, hi, thr, seed, alb, ir, rest, spp, coc)
        ir = calm(ir, alb, spp); s.spp = float(spp.mean())
        return soften(alb * ir + rest, coc), S0


def soften(img, coc):
    """what the lens blurs anyway loses its sampling grain: a small extra blur that grows with the blur disc and never reaches sharp things"""
    c = cv2.GaussianBlur(coc, (0, 0), 1.); out = img.copy(); lg = np.log1p(img)
    for lo, hi, s in ((1.6, 4, 1.0), (4, 9, 1.8), (9, 20, 3.2), (20, 1e9, 5.)):
        w = np.clip((c - lo * .55) / (lo * .45), 0, 1); k = np.clip((c - lo * .8) / (lo * .5), 0, 1)[..., None]
        if k.max() <= 0: break
        a = cv2.GaussianBlur(lg * w[..., None], (0, 0), s); b = cv2.GaussianBlur(w, (0, 0), s)[..., None]; out = out * (1 - k) + np.expm1(a / np.maximum(b, 1e-3)) * k
    return out


def calm(ir, alb, spp):
    """smooths the light only, never the drawing: joint bilateral, guided by the drawing"""
    g = np.sqrt(np.clip(alb, 0, 1)); l = np.log1p(ir * 4); o = cv2.ximgproc.jointBilateralFilter(g, l, 7, .06, 2.) if hasattr(cv2, 'ximgproc') else cv2.bilateralFilter(l, 5, .28, 1.6)
    return np.expm1(o) / 4


def develop(img, look):
    """exposure, bloom, curve, vignette -> uint8 BGR"""
    H, W = img.shape[:2]; s = W / 1080; img = img * look.get('exposure', 1.)
    sm = cv2.resize(np.maximum(img - look.get('knee', .9), 0), (W // 4, H // 4), interpolation=cv2.INTER_AREA); b = cv2.GaussianBlur(sm, (0, 0), 4 * s) * .5 + cv2.GaussianBlur(sm, (0, 0), 16 * s) * .35 + cv2.GaussianBlur(sm, (0, 0), 50 * s) * .15
    img = img + cv2.resize(b, (W, H), interpolation=cv2.INTER_LINEAR) * look.get('bloom', .35)
    img = img * np.array(look.get('tint', (1, 1, 1)), F)
    y, x = np.mgrid[0:H, 0:W].astype(F); r = ((x / W - .5) ** 2 * .8 + (y / H - .47) ** 2 * 1.1); img *= (1 - look.get('vignette', .55) * r)[..., None]
    a, b_, c, d, e = 2.51, .03, 2.43, .59, .14; x = np.maximum(img * .72, 0); v = np.clip(x * (a * x + b_) / (x * (c * x + d) + e), 0, 1)
    sat = look.get('sat', 1.06); g = (v @ np.array([.2126, .7152, .0722], F))[..., None]; v = np.clip(g + (v - g) * sat, 0, 1)
    v = np.where(v <= .0031308, v * 12.92, 1.055 * np.power(np.maximum(v, 1e-6), 1 / 2.4) - .055)
    return (v[..., ::-1] * 255 + .5).astype(np.uint8)
