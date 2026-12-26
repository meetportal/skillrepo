"""What moves close to the lens, ray traced in numba on top of a plate: balls and cues (cones), with depth of field, motion blur, the real place
in their reflection (a probe: the panorama seen from where the ball is), and the shadow they really throw (probe light that they block,
at the position and normal the plate stores for every pixel). Under a second a frame, no noise that crawls."""
import math

import cv2
import numpy as np
from numba import njit, prange
from scipy.spatial.transform import Rotation


def probe_maps(env):
    """panorama (h, 2h, 3), centre = +y, up = +z -> (sharp mips, cosine light for every normal, light directions with their energy)"""
    env = np.minimum(env, 30).astype(np.float32); h, w = env.shape[:2]
    env = cv2.GaussianBlur(env, (0, 0), w / 1024 * .8); small = cv2.resize(env, (64, 32), interpolation=cv2.INTER_AREA); th = (0.5 - (np.arange(32) + .5) / 32) * math.pi; ph = ((np.arange(64) + .5) / 64 - .5) * 2 * math.pi
    P, T = np.meshgrid(ph, th); D = np.stack([np.sin(P) * np.cos(T), np.cos(P) * np.cos(T), np.sin(T)], -1).reshape(-1, 3); dw = (np.cos(T) * (math.pi / 32) * (2 * math.pi / 64)).ravel()
    E = small.reshape(-1, 3) * dw[:, None]; C = np.maximum(D @ D.T, 0) / math.pi; irr = (C @ E).reshape(32, 64, 3).astype(np.float32)
    soft = cv2.GaussianBlur(cv2.copyMakeBorder(env, 0, 0, 48, 48, cv2.BORDER_WRAP), (0, 0), w / 1024 * 11.0)[:, 48:-48]
    # directions for shadows: 384 of them, chosen by energy, stratified
    m = cv2.resize(env, (128, 64), interpolation=cv2.INTER_AREA); th = (0.5 - (np.arange(64) + .5) / 64) * math.pi; ph = ((np.arange(128) + .5) / 128 - .5) * 2 * math.pi; P, T = np.meshgrid(ph, th)
    D = np.stack([np.sin(P) * np.cos(T), np.cos(P) * np.cos(T), np.sin(T)], -1).reshape(-1, 3); e = (m.mean(-1) * np.cos(T)).ravel(); e = e * (D[:, 2] > -0.05); c = np.cumsum(e) / e.sum(); n = 384; i = np.searchsorted(c, (np.arange(n) + .5) / n).clip(0, len(c) - 1)
    rng = np.random.default_rng(3); d = D[i] + rng.normal(0, .02, (n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); col = m.reshape(-1, 3)[i]; col = col / np.maximum(col.mean(1, keepdims=True), 1e-6) * e.sum() * (math.pi / 64) * (2 * math.pi / 128) / n
    return env, soft.astype(np.float32), irr, d.astype(np.float32), col.astype(np.float32)


def mips(img):
    out = [img]
    while min(out[-1].shape[:2]) > 16: out.append(cv2.resize(out[-1], (out[-1].shape[1] // 2, out[-1].shape[0] // 2), interpolation=cv2.INTER_AREA))
    return out


@njit(fastmath=True, inline="always")
def _tex(t, u, v, wrap):
    h, w = t.shape[0], t.shape[1]; x = u * w - .5; y = v * h - .5; y = min(max(y, 0.0), h - 1.001)
    x0 = int(math.floor(x)); y0 = int(y); fx = x - x0; fy = y - y0
    if wrap: a = x0 % w; b = (x0 + 1) % w
    else: a = min(max(x0, 0), w - 1); b = min(a + 1, w - 1)
    r = (t[y0, a, 0] * (1 - fx) + t[y0, b, 0] * fx) * (1 - fy) + (t[y0 + 1, a, 0] * (1 - fx) + t[y0 + 1, b, 0] * fx) * fy
    g = (t[y0, a, 1] * (1 - fx) + t[y0, b, 1] * fx) * (1 - fy) + (t[y0 + 1, a, 1] * (1 - fx) + t[y0 + 1, b, 1] * fx) * fy
    c = (t[y0, a, 2] * (1 - fx) + t[y0, b, 2] * fx) * (1 - fy) + (t[y0 + 1, a, 2] * (1 - fx) + t[y0 + 1, b, 2] * fx) * fy
    return r, g, c


@njit(fastmath=True, inline="always")
def _env(t, x, y, z):
    return _tex(t, math.atan2(x, y) / 6.2831853 + .5, .5 - math.asin(min(1.0, max(-1.0, z))) / 3.14159265, True)


@njit(fastmath=True, inline="always")
def _cone(ox, oy, oz, dx, dy, dz, C, tmin):
    """C: tip 0:3, axis (towards the butt) 3:6, length 6, radius at tip 7, radius at butt 8 -> t, s along"""
    k = (C[8] - C[7]) / C[6]; px, py, pz = ox - C[0], oy - C[1], oz - C[2]
    da = dx * C[3] + dy * C[4] + dz * C[5]; pa = px * C[3] + py * C[4] + pz * C[5]; r0 = C[7] + k * pa
    a = 1 - da * da - k * k * da * da; b = px * dx + py * dy + pz * dz - pa * da - k * da * r0; c = px * px + py * py + pz * pz - pa * pa - r0 * r0
    q = b * b - a * c
    if q > 0 and abs(a) > 1e-9:
        t = (-b - math.sqrt(q)) / a; s = pa + t * da
        if t > tmin and 0 <= s <= C[6]: return t, s
    if da > 1e-6:                                           # the flat front of the tip
        t = -pa / da
        if t > tmin:
            x, y, z = px + t * dx, py + t * dy, pz + t * dz
            if x * x + y * y + z * z < C[7] * C[7]: return t, 0.0
    return 1e9, 0.0


@njit(parallel=True, fastmath=True, cache=True)
def _trace(x0, y0, w, h, cam, B, F, cx, cy, lens, foc, pos0, pos1, rad, rot0, rot1, tex, which, cones0, cones1, ctex, env, soft, irr, dep, n, seed, gloss, dark, cloth_z, slack):
    """-> premultiplied rgb, alpha"""
    out = np.zeros((h, w, 4), np.float32); m = len(rad); nc = len(cones0)
    for j in prange(h):
        for i in range(w):
            R = G = Bl = A = 0.0; D = dep[y0 + j, x0 + i]
            for s in range(n):
                # low discrepancy, one pattern for all pixels turned by a fixed hash: no crawl
                hsh = (52.9829189 * ((.06711056 * (x0 + i) + .00583715 * (y0 + j)) % 1.0)) % 1.0      # evenly spread over neighbours: reads as smooth, not as sand
                tt = ((s + hsh) / n) % 1.0; a1 = (s * .7548776 + hsh) % 1.0; a2 = (s * .5698402 + hsh * 1.7) % 1.0; a3 = (s * .8191725 + hsh * 2.3) % 1.0; a4 = (s * .6710436 + hsh * 3.1) % 1.0
                qx, qy = (x0 + i + a1 - cx) / F, -(y0 + j + a2 - cy) / F
                lr = lens * math.sqrt(a3); la = 6.2831853 * a4; lx, ly = lr * math.cos(la), lr * math.sin(la)
                vx, vy, vz = qx * foc - lx, qy * foc - ly, -foc; L = 1 / math.sqrt(vx * vx + vy * vy + vz * vz); vx *= L; vy *= L; vz *= L
                ox = cam[0] + B[0, 0] * lx + B[0, 1] * ly; oy = cam[1] + B[1, 0] * lx + B[1, 1] * ly; oz = cam[2] + B[2, 0] * lx + B[2, 1] * ly
                dx = B[0, 0] * vx + B[0, 1] * vy + B[0, 2] * vz; dy = B[1, 0] * vx + B[1, 1] * vy + B[1, 2] * vz; dz = B[2, 0] * vx + B[2, 1] * vy + B[2, 2] * vz
                best = 1e9; hit = -1; ss = 0.0
                for k in range(m):
                    ax = ox - (pos0[k, 0] * (1 - tt) + pos1[k, 0] * tt); ay = oy - (pos0[k, 1] * (1 - tt) + pos1[k, 1] * tt); az = oz - (pos0[k, 2] * (1 - tt) + pos1[k, 2] * tt)
                    b = ax * dx + ay * dy + az * dz; q = b * b - (ax * ax + ay * ay + az * az - rad[k] * rad[k])
                    if q > 0:
                        t = -b - math.sqrt(q)
                        if 1e-4 < t < best: best = t; hit = k
                C = np.empty(9)
                for k in range(nc):
                    for q_ in range(9): C[q_] = cones0[k, q_] * (1 - tt) + cones1[k, q_] * tt
                    t, sa = _cone(ox, oy, oz, dx, dy, dz, C, 1e-4)
                    if t < best: best = t; hit = 1000 + k; ss = sa
                if hit < 0: continue
                zc = best * (-vz)
                if zc > D + slack: continue                  # something of the set stands in front
                hx, hy, hz = ox + dx * best, oy + dy * best, oz + dz * best
                if hit < 1000:
                    cxk, cyk, czk = (pos0[hit, q_] * (1 - tt) + pos1[hit, q_] * tt for q_ in range(3)) if False else (pos0[hit, 0] * (1 - tt) + pos1[hit, 0] * tt, pos0[hit, 1] * (1 - tt) + pos1[hit, 1] * tt, pos0[hit, 2] * (1 - tt) + pos1[hit, 2] * tt)
                    nx, ny, nz = (hx - cxk) / rad[hit], (hy - cyk) / rad[hit], (hz - czk) / rad[hit]
                    M0, M1 = rot0[hit], rot1[hit]
                    ux = (M0[0, 0] * nx + M0[1, 0] * ny + M0[2, 0] * nz) * (1 - tt) + (M1[0, 0] * nx + M1[1, 0] * ny + M1[2, 0] * nz) * tt
                    uy = (M0[0, 1] * nx + M0[1, 1] * ny + M0[2, 1] * nz) * (1 - tt) + (M1[0, 1] * nx + M1[1, 1] * ny + M1[2, 1] * nz) * tt
                    uz = (M0[0, 2] * nx + M0[1, 2] * ny + M0[2, 2] * nz) * (1 - tt) + (M1[0, 2] * nx + M1[1, 2] * ny + M1[2, 2] * nz) * tt
                    l_ = math.sqrt(ux * ux + uy * uy + uz * uz) + 1e-9
                    r, g, bl = _tex(tex[which[hit]], math.atan2(uy, ux) / 6.2831853 + .5, .5 - math.asin(min(1.0, max(-1.0, uz / l_))) / 3.14159265, True); f0 = gloss; hgt = czk - rad[hit] - cloth_z
                    ao = 1 - .58 * max(0.0, -nz) ** 1.5 * math.exp(-max(0.0, hgt) / .02); dk = dark[hit]
                else:
                    k = hit - 1000
                    for q_ in range(9): C[q_] = cones0[k, q_] * (1 - tt) + cones1[k, q_] * tt
                    ex, ey, ez = hx - C[0] - ss * C[3], hy - C[1] - ss * C[4], hz - C[2] - ss * C[5]; l_ = math.sqrt(ex * ex + ey * ey + ez * ez) + 1e-9; nx, ny, nz = ex / l_, ey / l_, ez / l_
                    if ss < 1e-5: nx, ny, nz = -C[3], -C[4], -C[5]
                    # angle round the axis
                    wx, wy = -C[4], C[3]; wl = math.sqrt(wx * wx + wy * wy) + 1e-9; wx /= wl; wy /= wl; zx, zy, zz = C[4] * 0 - C[5] * wy, C[5] * wx, C[3] * wy - C[4] * wx
                    ang = math.atan2(nx * zx + ny * zy + nz * zz, nx * wx + ny * wy) / 6.2831853 + .5
                    r, g, bl = _tex(ctex[k], ss / C[6], ang, False); f0 = .04 if ss > .0085 else 0.0; ao = 1 - .45 * max(0.0, -nz) * math.exp(-max(0.0, hz - cloth_z) / .03); dk = 1.0
                ir, ig, ib = _env(irr, nx, ny, nz); c = -(dx * nx + dy * ny + dz * nz); c = min(1.0, max(0.0, c)); fr = f0 + (1 - f0) * (1 - c) ** 5 * .75 if f0 > 0 else 0.0
                r *= ir * ao * (1 - fr) * dk; g *= ig * ao * (1 - fr) * dk; bl *= ib * ao * (1 - fr) * dk
                if fr > 0:
                    rx, ry, rz = dx + 2 * c * nx, dy + 2 * c * ny, dz + 2 * c * nz; er, eg, eb = _env(soft, rx, ry, rz)
                    if hit < 1000 and c > .25:             # towards the rim a whole hall is squeezed into a few pixels: only the soft picture there
                        w_ = min(1.0, (c - .25) * 3); e0, e1, e2 = _env(env, rx, ry, rz); er += (e0 - er) * w_; eg += (e1 - eg) * w_; eb += (e2 - eb) * w_
                    # neighbours in the reflection
                    for k in range(m):
                        if k == hit: continue
                        ax, ay, az = hx - pos0[k, 0], hy - pos0[k, 1], hz - pos0[k, 2]; b = ax * rx + ay * ry + az * rz; q = b * b - (ax * ax + ay * ay + az * az - rad[k] * rad[k])
                        if q > 0 and -b > 0: er = eg = eb = .25 * (ir + ig + ib) / 3
                    for k in range(nc):
                        if k == hit - 1000: continue
                        t, sa = _cone(hx, hy, hz, rx, ry, rz, cones0[k], 1e-3)
                        if t < 1e8: er, eg, eb = _tex(ctex[k], sa / C[6] if C[6] > 0 else 0.0, .25, False); er *= ir * .8; eg *= ig * .8; eb *= ib * .8
                    if rz < 0 and hit < 1000 and hz - cloth_z > 0:                # the ball's own shadow under it
                        t = (hz - cloth_z) / -rz; qx_, qy_ = hx + rx * t - cxk, hy + ry * t - cyk; o = 1 - .7 * math.exp(-(qx_ * qx_ + qy_ * qy_) / (rad[hit] * rad[hit] * .9)) * math.exp(-max(0.0, hgt) / .03); er *= o; eg *= o; eb *= o
                    r += fr * er * dk; g += fr * eg * dk; bl += fr * eb * dk
                R += r; G += g; Bl += bl; A += 1
            out[j, i, 0] = R / n; out[j, i, 1] = G / n; out[j, i, 2] = Bl / n; out[j, i, 3] = A / n
    return out


@njit(parallel=True, fastmath=True, cache=True)
def _shadow(P, N, w, h, pos, rad, cones, dirs, col, reach):
    """share of the light that still arrives at every pixel, per colour"""
    out = np.ones((h, w, 3), np.float32); nd = len(dirs)
    for j in prange(h):
        for i in range(w):
            px, py, pz = P[j, i, 0], P[j, i, 1], P[j, i, 2]
            if px * px + py * py + pz * pz < 1e-12: continue
            near = False
            for k in range(len(rad)):
                ax, ay, az = px - pos[k, 0], py - pos[k, 1], pz - pos[k, 2]
                if ax * ax + ay * ay + az * az < (rad[k] * reach) ** 2: near = True
            for k in range(len(cones)):
                ax, ay, az = px - cones[k, 0], py - cones[k, 1], pz - cones[k, 2]; s = min(cones[k, 6], max(0.0, ax * cones[k, 3] + ay * cones[k, 4] + az * cones[k, 5]))
                bx, by, bz = ax - s * cones[k, 3], ay - s * cones[k, 4], az - s * cones[k, 5]
                if bx * bx + by * by + bz * bz < .20 ** 2: near = True
            if not near: continue
            nx, ny, nz = N[j, i, 0], N[j, i, 1], N[j, i, 2]; a0 = a1 = a2 = b0 = b1 = b2 = 0.0
            for q in range(nd):
                dx, dy, dz = dirs[q, 0], dirs[q, 1], dirs[q, 2]; c = dx * nx + dy * ny + dz * nz
                if c <= 0: continue
                e0, e1, e2 = col[q, 0] * c, col[q, 1] * c, col[q, 2] * c; a0 += e0; a1 += e1; a2 += e2; free = 1.0
                for k in range(len(rad)):
                    ax, ay, az = px + nx * 5e-4 - pos[k, 0], py + ny * 5e-4 - pos[k, 1], pz + nz * 5e-4 - pos[k, 2]; b = ax * dx + ay * dy + az * dz
                    if b < 0:
                        d2 = ax * ax + ay * ay + az * az - b * b; r = rad[k]; soft = .16 * -b + 1e-4; d = math.sqrt(max(d2, 0.0))      # every direction stands for a small patch of light
                        free *= min(1.0, max(0.0, (d - r) / soft + .5))
                for k in range(len(cones)):
                    # closest approach of the light ray and the axis
                    C = cones[k]; wx, wy, wz = px - C[0], py - C[1], pz - C[2]; b = dx * C[3] + dy * C[4] + dz * C[5]; d_ = dx * wx + dy * wy + dz * wz; e_ = C[3] * wx + C[4] * wy + C[5] * wz; den = 1 - b * b
                    if den < 1e-5: continue
                    t = (b * e_ - d_) / den; s = (e_ - b * d_) / den
                    if t > 0 and 0 < s < C[6]:
                        gx, gy, gz = wx + t * dx - s * C[3], wy + t * dy - s * C[4], wz + t * dz - s * C[5]; d = math.sqrt(gx * gx + gy * gy + gz * gz); r = C[7] + (C[8] - C[7]) * s / C[6]; free *= min(1.0, max(0.0, (d - r) / (.16 * t + 1e-4) + .5))
                b0 += e0 * free; b1 += e1 * free; b2 += e2 * free
            out[j, i, 0] = b0 / max(a0, 1e-9); out[j, i, 1] = b1 / max(a1, 1e-9); out[j, i, 2] = b2 / max(a2, 1e-9)
    return out


class Live:
    """textures: {name: float image 0..1 in linear light}. cues: {name: (picture, length, r tip, r butt)}"""
    def __init__(self, textures, cues):
        self.tex = {k: mips(v.astype(np.float32)) for k, v in textures.items()}; self.cues = {k: (v[0].astype(np.float32), *v[1:]) for k, v in cues.items()}

    def frame(self, img, cam, t0, t1, probe, P, N, depth, samples=20, reach=9.0, gloss=0.045, slack=0.004):
        """img linear plate (changed in place). t0, t1: lists of objects at shutter open and close:
        {"ball": texture, "at": xyz, "q": rotation (xyzw), "r": radius, "dark": 1} or {"cue": name, "at": tip, "dir": towards the butt}"""
        env, soft, irr, dirs, col = probe; h, w = img.shape[:2]
        b0, b1 = [o for o in t0 if "ball" in o], [o for o in t1 if "ball" in o]; c0, c1 = [o for o in t0 if "cue" in o], [o for o in t1 if "cue" in o]
        if not b0 and not c0: return img
        p0, p1 = (np.array([o["at"] for o in b], float).reshape(-1, 3) for b in (b0, b1)); rad = np.array([o.get("r", .0286) for o in b0], float); dark = np.array([o.get("dark", 1.0) for o in b0], float)
        m0, m1 = (np.array([Rotation.from_quat(o["q"]).as_matrix() for o in b], float).reshape(-1, 3, 3) for b in (b0, b1))
        px = max([2 * r * cam.F / max(.02, cam.px(p)[0, 2]) for r, p in zip(rad, p0)] + [1]); lev = lambda t: t[min(len(t) - 1, max(0, int(math.log2(max(1, t[0].shape[1] / (px * 3.14159 * 1.15))))))]  # noqa: E731
        T = tuple(lev(self.tex[o["ball"]]) for o in b0) or (np.zeros((4, 4, 3), np.float32),); mw, mh = max(t.shape[1] for t in T), max(t.shape[0] for t in T); T = tuple(t if t.shape[:2] == (mh, mw) else cv2.resize(t, (mw, mh)) for t in T); T += (T[0],) * (4 - len(T))       # always four, so the tracer is compiled once

        def cone(o): _, L, a, b = self.cues[o["cue"]]; d = np.array(o["dir"], float); return [*o["at"], *(d / np.linalg.norm(d)), L, a, b]
        k0, k1 = (np.array([cone(o) for o in c], float).reshape(-1, 9) for c in (c0, c1)); CT = tuple(self.cues[o["cue"]][0] for o in c0) or (np.zeros((4, 4, 3), np.float32),)
        # shadow
        mid = (p0 + p1) / 2; km = (k0 + k1) / 2; pts = [c + np.array(q) * r * reach * .62 for c, r in zip(mid, rad) for q in ((-1, -1, -.1), (1, -1, -.1), (-1, 1, -.1), (1, 1, -.1), (0, 0, .3))]
        for k in km: pts += [k[:3] + k[3:6] * s * k[6] + np.array(q) for s in (0, .25, .5, 1) for q in ((-.12, -.12, 0), (.12, .12, 0), (0, 0, -.12))]
        x0, y0, x1, y1 = _bounds(cam, pts, w, h, 4)
        if P is not None and x1 > x0 and y1 > y0:
            f = 2 if (x1 - x0) * (y1 - y0) > 200000 else 1
            Ps, Ns = P[y0:y1:f, x0:x1:f].astype(np.float64), N[y0:y1:f, x0:x1:f].astype(np.float64); sh = _shadow(Ps, Ns, Ps.shape[1], Ps.shape[0], mid, rad, km, dirs.astype(np.float64), col.astype(np.float64), reach)
            if f > 1: sh = cv2.resize(sh, (x1 - x0, y1 - y0), interpolation=cv2.INTER_LINEAR)
            m = np.ones(sh.shape[:2], np.float32); e = max(8, min(sh.shape[:2]) // 8)       # the darkening ends softly where we stop looking for it
            for ax, a0, a1, end in ((0, y0, y1, h), (1, x0, x1, w)):
                k = np.arange(sh.shape[ax], dtype=np.float32); q = np.ones_like(k)
                if a0 > 0: q = np.minimum(q, k / e)
                if a1 < end: q = np.minimum(q, (len(k) - 1 - k) / e)
                q = q.clip(0, 1); q = q * q * (3 - 2 * q); m *= q[:, None] if ax == 0 else q[None]
            sh = 1 - (1 - sh) * m[..., None]
            coc = getattr(cam, "lens", 0) * cam.F * abs(1 / max(.03, cam.px(mid[0])[0, 2] if len(mid) else cam.focus) - 1 / cam.focus)
            if coc > 1.2: sh = cv2.GaussianBlur(sh, (0, 0), min(coc * .5, 40))
            img[y0:y1, x0:x1] *= sh
        # the things themselves
        lens = cam.mm / cam.f / 2000.0; pts = []
        for p, r in list(zip(p0, rad)) + list(zip(p1, rad)): pts += [p + np.array(q) * r * 1.25 for q in ((-1, -1, -1), (1, -1, -1), (-1, 1, -1), (1, 1, -1), (-1, -1, 1), (1, -1, 1), (-1, 1, 1), (1, 1, 1))]
        for k in list(k0) + list(k1): pts += [k[:3] + k[3:6] * s * k[6] + np.array(q) * .02 for s in np.linspace(0, 1, 40) for q in ((-1, -1, -1), (1, 1, 1), (1, -1, 1), (-1, 1, -1))]
        P3 = np.array(pts); d = cam.px(P3); ok = d[:, 2] > .03; coc = lens * cam.F * np.abs(1 / np.maximum(d[:, 2], .03) - 1 / cam.focus)
        nb = 8 * 2 * len(rad); bb = float(coc[:nb].max()) if nb else 0.0; bl = float(coc[ok].max()) if ok.any() else 0.0
        mv = max([float(np.linalg.norm(cam.px(b)[0, :2] - cam.px(a)[0, :2])) for a, b in zip(p0, p1)] + [0]); n = min(56, int(samples * (1 + max(0, bb - 5) / 12 + max(0, mv - 6) / 12)))
        depth = depth.astype(np.float32); which = np.arange(len(T)); at, B = cam.at.astype(float), cam.B.astype(float)

        def trace(x0, y0, x1, y1, n, f=1):
            return _trace(x0 // f, y0 // f, (x1 - x0) // f, (y1 - y0) // f, at, B, float(cam.F) / f, cam.w / 2 / f, cam.h / 2 / f, lens, float(cam.focus), p0, p1, rad, m0, m1, T, which, k0, k1, CT, env, soft, irr, depth[::f, ::f] if f > 1 else depth, n, 0, gloss, dark, 0.0, slack)

        def lay(o, x0, y0, x1, y1): s = img[y0:y1, x0:x1]; s *= 1 - o[..., 3:]; s += o[..., :3]
        # sharp: the balls and the part of a cue that is nearly in focus. Far out of focus: half size with few samples, nobody can tell
        near = np.arange(len(P3)) < nb; near |= (coc < 7) & ok; x0, y0, x1, y1 = _bounds(cam, P3[near & ok], w, h, 3 + min(max(bb, 7 if (near[nb:] & ok[nb:]).any() else 0), 160)) if (near & ok).any() else (0, 0, 0, 0)
        sharp = x1 > x0 and y1 > y0
        X0, Y0, X1, Y1 = _bounds(cam, P3[ok], w, h, 3 + min(bl, 160)) if ok.any() else (0, 0, 0, 0)
        if (~near & ok).any() and X1 > X0 and Y1 > Y0:
            X0, Y0 = X0 // 2 * 2, Y0 // 2 * 2; X1, Y1 = X0 + (X1 - X0) // 2 * 2, Y0 + (Y1 - Y0) // 2 * 2; o = np.zeros((Y1 - Y0, X1 - X0, 4), np.float32); o[:] = cv2.resize(cv2.GaussianBlur(trace(X0, Y0, X1, Y1, 36, 2), (0, 0), .8), (X1 - X0, Y1 - Y0), interpolation=cv2.INTER_LINEAR)
            if sharp:
                x0, y0, x1, y1 = max(x0, X0), max(y0, Y0), min(x1, X1), min(y1, Y1); q = trace(x0, y0, x1, y1, n); m = np.ones(q.shape[:2], np.float32); e = 24      # the two meet in a soft seam
                if x0 > X0: m[:, :e] *= np.linspace(0, 1, e)[None]
                if x1 < X1: m[:, -e:] *= np.linspace(1, 0, e)[None]
                if y0 > Y0: m[:e] *= np.linspace(0, 1, e)[:, None]
                if y1 < Y1: m[-e:] *= np.linspace(1, 0, e)[:, None]
                m = m[..., None]; r = o[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0]; r *= 1 - m; r += q * m
            lay(o, X0, Y0, X1, Y1)
        elif sharp:
            o = trace(x0, y0, x1, y1, n)
            if len(p0) == 1 and (mv > 10 or bb > 10): o = cv2.GaussianBlur(o, (0, 0), min(4.0, max(mv / 16, bb / 16)))      # the fine sand of few samples in a wide blur
            lay(o, x0, y0, x1, y1)
        return img


def _bounds(cam, pts, w, h, m):
    if not len(pts): return 0, 0, 0, 0
    q = (np.array(pts, float) - cam.at) @ cam.B
    if (-q[:, 2] > .03).sum() == 0: return 0, 0, 0, 0
    d = np.maximum(-q[:, 2], .03); x, y = cam.w / 2 + cam.F * q[:, 0] / d, cam.h / 2 - cam.F * q[:, 1] / d         # points beside or behind the lens push the box outwards, they must not drop out
    return max(0, int(max(-9e6, x.min() - m))), max(0, int(max(-9e6, y.min() - m))), min(w, int(min(9e6, x.max() + m)) + 1), min(h, int(min(9e6, y.max() + m)) + 1)
