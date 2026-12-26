"""The film: every pixel sends 4 to 64 rays, spread over lens and shutter, through the flat pictures of the place and through the ink.

  board_film.py <id> --frames 0,30,45-60     stills
  board_film.py <id> --at 1.5,2.0 --half     quick looks, seconds
  board_film.py <id> --film                  all frames, resumable, out/board/<id>/raw.mp4
"""
import argparse
import importlib.util
import json
import math
import pathlib
import subprocess
import sys
import time

import cv2
import numba as nb
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import board_core as bc  # noqa: E402
import board_ink as bi  # noqa: E402

GROUND = np.array([0.0, 0.0, 0.0])


# ---------------------------------------------------------------- pictures with all their smaller sizes
class Pic:
    """a picture and its mip levels in one flat uint16 array; value = raw * scale"""

    def __init__(self, m, scale, channels=None):
        self.scale = np.asarray(scale, np.float32)
        lv, off, hs, ws = [], [], [], []
        o = 0
        while True:
            h, w, c = m.shape
            lv.append(m.reshape(-1, c))
            off.append(o)
            hs.append(h)
            ws.append(w)
            o += h * w
            if min(h, w) <= 2 or len(lv) > 13:
                break
            n = np.concatenate([cv2.resize(m[..., i:i + 4].astype(np.float32), (max(1, w // 2), max(1, h // 2)), interpolation=cv2.INTER_AREA).reshape(max(1, h // 2), max(1, w // 2), -1) for i in range(0, c, 4)], -1)
            m = (n.reshape(max(1, h // 2), max(1, w // 2), c) + 0.5).astype(np.uint16)
        self.d = np.concatenate(lv)
        self.off, self.h, self.w = np.array(off), np.array(hs), np.array(ws)


def pack(a):
    """float picture to uint16 per channel"""
    s = np.maximum(1e-6, a.reshape(-1, a.shape[-1]).max(0)).astype(np.float32)
    return (np.clip(a / s, 0, 1) * 65535 + 0.5).astype(np.uint16), s / 65535


# ---------------------------------------------------------------- lens and shutter samples
def taps(n):
    """n points spread evenly over the lens disc, a shuffled place in the shutter time, and a place inside the pixel"""
    i = np.arange(n)
    r = np.sqrt((i + 0.5) / n)
    a = i * 2.399963
    t = (i * 0.754877666 + 0.5) % 1.0
    px = (i * 0.569840296 + 0.5) % 1.0 - 0.5
    py = (i * 0.324717957 + 0.25) % 1.0 - 0.5
    return np.stack([r * np.cos(a), r * np.sin(a), t, px, py], 1)


COUNTS = (5, 12, 28, 56)
TAPS = {n: taps(n) for n in COUNTS}


def homs(cams, o3, u3, v3, tp, s):
    """for every tap: 3x3 rows (s, t, w) and the depth constant. cams: function of shutter position; s: pixel scale (0.5 for half size)"""
    out = np.zeros((len(tp), 11))
    for j, (lx, ly, tt, jx, jy) in enumerate(tp):
        c = cams(tt)
        f, r, u, F = c["b"]
        D, ap = c["D"], c["ap"]
        e = c["eye"] + ap * (lx * r + ly * u)
        o, U, V = (g(tt) if callable(g) else g for g in (o3, u3, v3))
        # direction through pixel (X, Y): D * (f + x r + y u) - ap * l, x = (X/s + jx + .5 - W/2) / F
        M = np.zeros((3, 3))
        M[:, 0] = D * r / (F * s)
        M[:, 1] = -D * u / (F * s)
        M[:, 2] = D * (f + r * ((0.5 / s + jx / s * 1.0 - bc.W / 2) / F) - u * ((0.5 / s + jy / s - bc.H / 2) / F)) - ap * (lx * r + ly * u)
        n = np.cross(U, V)
        G = np.linalg.inv(np.stack([U @ U, U @ V, U @ V, V @ V]).reshape(2, 2))
        ut, vt = G[0, 0] * U + G[0, 1] * V, G[1, 0] * U + G[1, 1] * V
        k = n @ (o - e)
        nd = n @ M
        q = e - o
        hs, ht = (q @ ut) * nd + k * (ut @ M), (q @ vt) * nd + k * (vt @ M)
        sg = 1.0 if k > 0 else -1.0                       # w > 0 in front of the camera
        out[j, 0:3], out[j, 3:6], out[j, 6:9] = hs * sg, ht * sg, nd * sg
        out[j, 9] = abs(k) * D                            # depth along the axis = this / w
        out[j, 10] = tt
    return out


@nb.njit(cache=True, fastmath=True, inline="always")
def _bil(d, off, h, w, s, t, l, out, C, k):
    H, Wd = h[l], w[l]
    x, y = s * Wd - 0.5, t * H - 0.5
    x0, y0 = int(math.floor(x)), int(math.floor(y))
    fx, fy = x - x0, y - y0
    xa, xb = min(max(x0, 0), Wd - 1), min(max(x0 + 1, 0), Wd - 1)
    ya, yb = min(max(y0, 0), H - 1), min(max(y0 + 1, 0), H - 1)
    a, b, c, e = off[l] + ya * Wd + xa, off[l] + ya * Wd + xb, off[l] + yb * Wd + xa, off[l] + yb * Wd + xb
    wa, wb, wc, we = (1 - fx) * (1 - fy) * k, fx * (1 - fy) * k, (1 - fx) * fy * k, fx * fy * k
    for i in range(C):
        out[i] += wa * d[a, i] + wb * d[b, i] + wc * d[c, i] + we * d[e, i]


@nb.njit(cache=True, fastmath=True, inline="always")
def _tex(d, off, h, w, s, t, lod, out, C):
    for i in range(C):
        out[i] = 0.0
    n = len(off) - 1
    lod = 0.0 if lod < 0 else lod if lod < n else float(n)
    l = int(lod)
    f = lod - l
    if f < 0.02 or l >= n:
        _bil(d, off, h, w, s, t, l, out, C, 1.0)
    else:
        _bil(d, off, h, w, s, t, l, out, C, 1.0 - f)
        _bil(d, off, h, w, s, t, l + 1, out, C, f)


@nb.njit(cache=True, fastmath=True, inline="always")
def _foot(Hm, X, Y, tw, th):
    """texture position, depth weight and footprint of a pixel in texels: geometric mean of both directions"""
    w = Hm[6] * X + Hm[7] * Y + Hm[8]
    if w <= 1e-9:
        return 0.0, 0.0, -1.0, 0.0
    s, t = (Hm[0] * X + Hm[1] * Y + Hm[2]) / w, (Hm[3] * X + Hm[4] * Y + Hm[5]) / w
    sx, sy = (Hm[0] - s * Hm[6]) / w * tw, (Hm[1] - s * Hm[7]) / w * tw
    tx, ty = (Hm[3] - t * Hm[6]) / w * th, (Hm[4] - t * Hm[7]) / w * th
    ar = abs(sx * ty - sy * tx)
    lo = math.sqrt(min(sx * sx + tx * tx, sy * sy + ty * ty))
    return s, t, w, max(math.sqrt(ar), 0.7 * lo)


@nb.njit(cache=True, fastmath=True, inline="always")
def _wide(Hm, X, Y, tw, th, fp):
    """the longer side of the footprint, for deciding what can be skipped"""
    w = Hm[6] * X + Hm[7] * Y + Hm[8]
    if w <= 1e-9:
        return fp
    s, t = (Hm[0] * X + Hm[1] * Y + Hm[2]) / w, (Hm[3] * X + Hm[4] * Y + Hm[5]) / w
    a, b = (Hm[0] - s * Hm[6]) / w * tw, (Hm[1] - s * Hm[7]) / w * tw
    c, d = (Hm[3] - t * Hm[6]) / w * th, (Hm[4] - t * Hm[7]) / w * th
    return max(fp, math.sqrt(max(a * a + c * c, b * b + d * d)))


@nb.njit(cache=True, fastmath=True, parallel=True)
def draw_quad(img, d, off, hh, ww, scale, C, hms, coc, mix, alpha, add, cells, cg, cgeo, foc, sc):
    """one flat picture over the image. mix: C x 3 weights from channels to rgb; cells: the channels are lit windows with their own strength"""
    H, W = img.shape[:2]
    N = hms.shape[0]
    ja, jb = np.argmin(hms[:, 10]), np.argmax(hms[:, 10])
    tw, th = ww[0], hh[0]
    for Y in nb.prange(H):
        v = np.zeros(C, np.float32)
        acc = np.zeros(C + 1, np.float32)
        for X in range(W):
            s0, t0, w0, fp = _foot(hms[0], X, Y, tw, th)
            sm, tm, wm, _ = _foot(hms[ja], X, Y, tw, th)
            sn, tn, _, _ = _foot(hms[jb], X, Y, tw, th)
            if w0 <= 0 and wm <= 0:
                continue
            z = hms[0, 9] / max(w0, 1e-9)
            c = coc * abs(foc - 1 / z) * sc                # radius of the light disc in pixels
            mv = 1.1 * (abs(sn - sm) * tw + abs(tn - tm) * th) / max(fp, 1e-6)      # travel while the shutter is open, pixels
            r = 1.2 * max(c, mv * 0.5) + 1.5
            fw = _wide(hms[0], X, Y, tw, th, fp)
            es, et = r * fw / tw, r * fw / th
            if s0 < -es or s0 > 1 + es or t0 < -et or t0 > 1 + et:
                continue
            if alpha >= 0 and N > 6:                      # nothing near: skip
                _tex(d, off, hh, ww, s0, t0, math.log2(max(1.0, r * fw)) + 0.6, v, C)
                if v[alpha] * scale[alpha] < 1e-4:
                    continue
            lod = math.log2(max(1e-3, fp * max(0.85, 0.95 * math.sqrt((3.1416 * c * c + mv * c + 1) / N)))) - (0.55 if N < 6 else 0.0)
            for i in range(C + 1):
                acc[i] = 0
            for j in range(N):
                s, t, w, _ = _foot(hms[j], X, Y, tw, th)
                if w <= 0 or s < 0 or s > 1 or t < 0 or t > 1:
                    continue
                _tex(d, off, hh, ww, s, t, lod, v, C)
                k = 1.0
                if cells:
                    cx, cy = int((s - cgeo[0]) / cgeo[2]), int((t - cgeo[1]) / cgeo[3])
                    k = cg[min(max(cy, 0), int(cgeo[5]) - 1) * int(cgeo[4]) + min(max(cx, 0), int(cgeo[4]) - 1)]
                    if k <= 0:
                        continue
                for i in range(C):
                    acc[i] += v[i] * k
                acc[C] += 1
            if acc[C] == 0:
                continue
            a = 0.0 if add else (acc[alpha] * scale[alpha] if alpha >= 0 else acc[C]) / N
            a = min(a, 1.0)
            for q in range(3):
                x = 0.0
                for i in range(C):
                    x += acc[i] * scale[i] * mix[i, q]
                img[Y, X, q] = img[Y, X, q] * (1 - a) + x / N


@nb.njit(cache=True, fastmath=True, parallel=True)
def premix(d, scale, mix, alpha):
    """all lamp groups of a picture added up at their present strength: 3 channels, or 4 with alpha"""
    n, C = d.shape
    top = np.zeros(3)
    for i in range(C):
        for q in range(3):
            top[q] += 65535.0 * scale[i] * mix[i, q]
    top = np.maximum(top, 1e-9)
    out = np.empty((n, 4 if alpha >= 0 else 3), np.uint16)
    k = np.empty((C, 3), np.float32)
    for i in range(C):
        for q in range(3):
            k[i, q] = scale[i] * mix[i, q] / top[q] * 65535.0
    for p in nb.prange(n):
        for q in range(3):
            x = 0.0
            for i in range(C):
                x += d[p, i] * k[i, q]
            out[p, q] = int(min(65535.0, x + 0.5))
        if alpha >= 0:
            out[p, 3] = d[p, alpha]
    return out, top / 65535.0


@nb.njit(cache=True, fastmath=True, inline="always")
def _lum(lm, rect, x, z, out):
    H, W = lm.shape[:2]
    fx = min(max((x - rect[0]) / (rect[2] - rect[0]) * (W - 1), 0.0), W - 1.001)
    fy = min(max((rect[1] - z) / (rect[1] - rect[3]) * (H - 1), 0.0), H - 1.001)
    i, j = int(fx), int(fy)
    u, v = fx - i, fy - j
    for c in range(3):
        out[c] = (lm[j, i, c] * (1 - u) + lm[j, i + 1, c] * u) * (1 - v) + (lm[j + 1, i, c] * (1 - u) + lm[j + 1, i + 1, c] * u) * v


@nb.njit(cache=True, fastmath=True, inline="always")
def side0(nx, nz):
    return max(0.35, 1 + 0.45 * (nz * 0.8 - nx * 0.6))


@nb.njit(cache=True, fastmath=True, parallel=True)
def draw_ink(img, d, off, hh, ww, hms, coc, foc, sc, now, secs, ink, wet_tau, opa, glow, puls, eye, lamps, lm, lrect, rect, wipe, ghost, back, gsharp, tail, win):
    """a layer of ink. now: seconds since the layer began, per tap; puls: k x 5 (centre 0..1, width, r, g, b)"""
    H, W = img.shape[:2]
    N = hms.shape[0]
    ja, jb = np.argmin(hms[:, 10]), np.argmax(hms[:, 10])
    tw, th = ww[0], hh[0]
    for Y in nb.prange(win[1], win[3]):
        v = np.zeros(5, np.float32)
        L = np.zeros(3)
        rgb = np.zeros(3)
        for X in range(win[0], win[2]):
            s0, t0, w0, fp = _foot(hms[0], X, Y, tw, th)
            sm, tm, wm, _ = _foot(hms[ja], X, Y, tw, th)
            sn, tn, _, _ = _foot(hms[jb], X, Y, tw, th)
            if w0 <= 0:
                continue
            z = hms[0, 9] / w0
            c = coc * abs(foc - 1 / z) * sc
            mv = 1.1 * (abs(sn - sm) * tw + abs(tn - tm) * th) / max(fp, 1e-6)      # travel while the shutter is open, pixels
            r = 1.2 * max(c, mv * 0.5) + 1.5
            fw = _wide(hms[0], X, Y, tw, th, fp)
            es, et = r * fw / tw, r * fw / th
            if s0 < -es or s0 > 1 + es or t0 < -et or t0 > 1 + et:
                continue
            _tex(d, off, hh, ww, s0, t0, math.log2(max(1.0, r * fw)) + 0.8, v, 5)
            if v[0] < 1:
                continue
            lod = math.log2(max(1e-3, fp * max(0.85, 0.95 * math.sqrt((3.1416 * c * c + mv * c + 1) / N)))) - (0.55 if N < 6 else 0.0)
            A = 0.0
            rgb[:] = 0
            for j in range(N):
                s, t, w, _ = _foot(hms[j], X, Y, tw, th)
                if w <= 0 or s < 0 or s > 1 or t < 0 or t > 1:
                    continue
                _tex(d, off, hh, ww, s, t, lod, v, 5)
                a = v[0] / 65535
                if a < 1e-3:
                    continue
                T, sh, nx, nz = v[1] / v[0], v[2] / v[0], v[3] / v[0] * 2 - 1, v[4] / v[0] * 2 - 1
                age = now[j] - T * secs
                if age < -0.02:
                    continue
                vis = min(1.0, (age + 0.02) / 0.03)
                if tail > 0:                               # only the newest piece of the line shows: sparks, passing light
                    vis *= max(0.0, 1 - age / tail)
                    if vis <= 0:
                        continue
                x, zz = rect[0] + s * (rect[2] - rect[0]), rect[1] + t * (rect[3] - rect[1])
                if wipe[0] > 0:                             # wiped away: a straight sweep with streaks, a film of paint stays behind it
                    q = x * wipe[1] + zz * wipe[2]
                    st = 0.022 * math.sin(q * 0 + (x * wipe[2] - zz * wipe[1]) * 140) + 0.012 * math.sin((x * wipe[2] - zz * wipe[1]) * 431 + 1)
                    g = (wipe[3] - q + st) / 0.012
                    if g > 0:
                        vis *= max(wipe[4], 1 - g)
                a *= vis * opa
                wet = math.exp(-age / wet_tau)
                _lum(lm, lrect, x, zz, L)
                den = 0.66 + 0.50 * sh + 0.08 * (1 - wet)
                gl = glow * (0.25 + 1.15 * sh) * side0(nx, nz)
                em = 0.0
                er = eg = eb = 0.0
                for k in range(puls.shape[0]):
                    g = (T - puls[k, 0]) / puls[k, 1]
                    if g > 0:
                        g *= 2.2                                # sharp head, long tail behind it
                    em = math.exp(-0.5 * g * g) * (0.45 + 0.9 * sh)
                    er += puls[k, 2] * em
                    eg += puls[k, 3] * em
                    eb += puls[k, 4] * em
                # shine: lamps mirrored in the wet relief
                sp0 = sp1 = sp2 = 0.0
                if ghost == 0 and back == 0:
                    vx, vy, vz = eye[0] - x, eye[1], eye[2] - zz
                    vl = 1 / math.sqrt(vx * vx + vy * vy + vz * vz)
                    rel = 0.35 + 0.65 * wet
                    mx, my, mz = nx * rel, -1.0, nz * rel
                    ml = 1 / math.sqrt(mx * mx + 1 + mz * mz)
                    pw = 30 + 190 * wet * gsharp
                    for q in range(lamps.shape[0]):
                        lx, ly, lz = lamps[q, 0] - x, lamps[q, 1], lamps[q, 2] - zz
                        ll = 1 / math.sqrt(lx * lx + ly * ly + lz * lz)
                        hx, hy, hz = vx * vl + lx * ll, vy * vl + ly * ll, vz * vl + lz * ll
                        hl = 1 / math.sqrt(hx * hx + hy * hy + hz * hz)
                        ca = (hx * mx + hy * my + hz * mz) * hl * ml
                        if ca > 0.5:
                            g = (0.12 + 0.9 * wet) * ca ** pw
                            sp0 += g * lamps[q, 3]
                            sp1 += g * lamps[q, 4]
                            sp2 += g * lamps[q, 5]
                    side = 1 + 0.55 * (nz * 0.8 - nx * 0.6) * rel    # the relief leans to the light from the upper left
                else:
                    side = 1.0
                if back:
                    den *= 0.55
                A += a
                rgb[0] += a * (ink[0] * L[0] * den * side + ink[0] * gl + er + sp0)
                rgb[1] += a * (ink[1] * L[1] * den * side + ink[1] * gl + eg + sp1)
                rgb[2] += a * (ink[2] * L[2] * den * side + ink[2] * gl + eb + sp2)
            if A <= 0:
                continue
            a = min(1.0, A / N)
            for q in range(3):
                if ghost > 0:
                    img[Y, X, q] += ghost * rgb[q] / N
                else:
                    img[Y, X, q] = img[Y, X, q] * (1 - a) + rgb[q] / N


# ---------------------------------------------------------------- the film
INKS = {"white": (0.93, 0.91, 0.86), "red": (0.90, 0.055, 0.035), "green": (0.10, 0.78, 0.26), "amber": (1.0, 0.55, 0.06), "yellow": (0.98, 0.78, 0.10),
        "blue": (0.05, 0.22, 0.85), "sky": (0.25, 0.62, 0.95), "black": (0.018, 0.018, 0.022), "orange": (0.95, 0.26, 0.03), "pink": (0.95, 0.30, 0.42), "grey": (0.25, 0.26, 0.28)}


def load_module(path, name):
    s = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(s)
    s.loader.exec_module(m)
    return m


class Film:
    def __init__(self, film):
        self.spec = bc.prepare(bc.load_spec(film))
        self.dir = bc.out_dir(film)
        self.load_place()
        self.load_ink()
        g = self.spec.get("grade", {})
        self.grade = {"exposure": 1.0, "bloom": 0.10, "vignette": 0.25, "grain": 0.010, "toe": 0.0, "sat": 1.06, "tint": [1, 1, 1], **g}

    # ---------------------------------------------- place
    def load_place(self):
        d = bc.ROOT / "out/board/places" / self.spec["place"]
        P = json.loads((d / "place.json").read_text())
        self.place, self.groups = P, P["groups"]
        self.quads = []
        for q in P["quads"]:
            ch, mixg = [], []
            for g, f in (q.get("tex") or {}).items():
                ch.append(np.load(d / f).astype(np.float32)[..., :3])
                mixg.append(g)
            A = -1
            if q.get("alpha"):
                a = np.load(d / q["alpha"]).astype(np.float32)
                ch.append(a.reshape(*a.shape[:2], 1))
            base = {"name": q["name"], "o": np.array(q["o"], float), "u": np.array(q["u"], float), "v": np.array(q["v"], float), "add": bool(q.get("add")),
                    "gain": q.get("gain", 1.0), "side": q.get("side"), "order": q.get("order"), "groups": mixg}
            if ch:
                sh = [c.shape[:2] for c in ch]
                m = max(sh)
                ch = [c if c.shape[:2] == m else cv2.resize(c, (m[1], m[0]), interpolation=cv2.INTER_LINEAR).reshape(*m, -1) for c in ch]
                x, sc = pack(np.concatenate(ch, -1))
                A = x.shape[-1] - 1 if q.get("alpha") else -1
                self.quads.append({**base, "pic": Pic(x, sc), "alpha": A})
            if q.get("cells"):
                c = q["cells"]
                x, sc = pack(np.load(d / c["tex"]).astype(np.float32)[..., :3])
                r = c.get("rect", [0, 0, 1, 1])                # part of the picture (s0, t0, s1, t1) the cell grid covers
                geo = np.array([r[0], r[1], (r[2] - r[0]) / c["cols"], (r[3] - r[1]) / c["rows"], c["cols"], c["rows"]], float)
                self.quads.append({**base, "add": True, "pic": Pic(x, sc), "alpha": -1, "cells": geo, "of": c.get("name", q["name"].replace("_windows", "")), "n": c["cols"] * c["rows"]})
        self.lights = {g: np.load(d / f).astype(np.float32)[..., :3] for g, f in P["surface_light"].items()}
        self.lrect = np.array(P.get("surface_rect") or [P.get("surface", {}).get("rect", [-3.4, 3.5, -1.9, 2.15])[i] for i in (0, 3, 1, 2)], float)      # x0, top, x1, bottom
        self.lamps = P.get("lamps", [{"at": [-1.4, -1.5, 0.3], "color": [1.0, 0.72, 0.42], "group": "lamp", "power": 1.0}, {"at": [2.5, -2.5, 2.5], "color": [0.35, 0.5, 0.8], "group": "sky", "power": 0.6}])

    # ---------------------------------------------- ink
    def load_ink(self):
        p = bc.ROOT / "reels" / self.spec["id"] / "drawing.py"
        self.mod = load_module(p, "drawing")
        layers = self.mod.layers(self.place, self.spec)
        self.layers, self.strokes = {}, {}
        used = {e["layer"] for e in self.spec["_ink"]}
        cache = self.dir / "ink"
        cache.mkdir(exist_ok=True)
        for name in layers:
            if name not in used:
                continue
            L = layers[name]
            ss, ppm = (L["strokes"], L.get("ppm", 1400)) if isinstance(L, dict) else (L, 1400)
            key = hex(hash((ppm, tuple(round(float(x), 5) for s in ss for x in (s.p.sum(), s.r.sum(), len(s.p), s.gap, s.speed, getattr(s, "at", -1), s.dry, s.seed)), pathlib.Path(bi.__file__).stat().st_mtime)) & 0xFFFFFFFFFFFF)[2:]
            f = cache / f"{name}-{key}.npz"
            if f.exists():
                z = np.load(f)
                m, r, total = z["m"], tuple(z["r"]), float(z["t"])
                bi.layer_time(ss)
            else:
                m, r, total = bi.raster(ss, ppm)
                for o in cache.glob(f"{name}-*.npz"):
                    o.unlink()
                np.savez(f, m=m, r=np.array(r), t=total)
            self.layers[name] = {"pic": Pic(m, 1), "rect": np.array(r, float), "total": total}
            self.strokes[name] = ss
        self.write_strokes()

    def write_strokes(self):
        """what the sound needs: when and how fast every stroke runs"""
        out = []
        for e in self.spec["_ink"]:
            if e.get("silent") or e.get("t_show", -1e9) > e["t"] + e.get("secs", 1.0):
                continue
            L = self.layers[e["layer"]]
            k = e.get("secs", L["total"]) / L["total"]
            for s in self.strokes[e["layer"]]:
                t0 = e["t"] + s.t0 * k
                if t0 > self.spec["duration"] or s.secs * k < 0.02:
                    continue
                n = max(2, int(s.secs * k * 60))
                tt = np.linspace(0, s.secs, n)
                v = np.interp(tt, s.dt, s.v) * s.speed / max(k, 1e-3)
                c = bc.camera(bc.shot_at(self.spec, max(0, t0)), max(0, t0))
                x, z = bc.project(c, [s.p[len(s.p) // 2, 0], 0, s.p[len(s.p) // 2, 1]])
                out.append({"layer": e["layer"], "t0": round(t0, 3), "t1": round(t0 + s.secs * k, 3), "speed": [round(float(q), 3) for q in v], "width": s.w,
                            "pan": round(float(np.clip((x[0] - bc.W / 2) / bc.W, -1, 1)), 2), "near": round(float(np.clip(0.6 / max(abs(z), 0.15), 0.05, 1)), 2), "kind": s.kind})
        (self.dir / "strokes.json").write_text(json.dumps(out))

    # ---------------------------------------------- one frame
    def frame(self, f, half=False):
        sp, t = self.spec, f / bc.FPS
        s = 0.5 if half else 1.0
        shot = bc.shot_at(sp, t)
        img = np.zeros((int(bc.H * s), int(bc.W * s), 3), np.float32)
        shut = shot.get("shutter", 0.5) / bc.FPS
        memo = {}

        def cam(tt):
            k = round(tt, 4)
            if k not in memo:
                c = bc.camera(shot, min(t + (tt - 0.5) * shut, shot["t1"] + 0.02))
                memo[k] = {"c": c, "b": bc.basis(c), "eye": c[:3], "D": 1 / c[7], "ap": c[8]}
            return memo[k]

        c0 = cam(0.5)
        F = c0["b"][3]
        eye, foc, coc = c0["eye"], 1 / c0["D"], c0["ap"] * F
        side = "in" if eye[1] < 0 else "out"
        li = bc.light_at(sp, self.groups, t)
        ex = shot.get("exposure", 1.0)
        # the light that falls on the ink
        lm = sum(self.lights[g].astype(np.float64) * li.get(g, np.ones(3)) for g in self.lights)
        lamps = np.array([[*l["at"], *(np.array(l["color"]) * l["power"] * li.get(l["group"], np.ones(3)))] for l in self.lamps], float)

        def place(q):
            """far to near; reflections lie behind the ink but in front of the world behind the glass"""
            y = q["o"][1] + 0.5 * (q["u"][1] + q["v"][1])
            if q["order"] is not None:
                return q["order"]
            if q["add"] and "cells" not in q:
                return -0.5 if eye[1] < 0 else 1e6
            return -abs(y - eye[1]) if (y - eye[1]) * (0 - eye[1]) > 0 else 1e6

        surf = -abs(eye[1])
        todo = []
        for q in self.quads:
            if q["side"] and q["side"] != side or any(q["name"].startswith(w) for w in shot.get("without", [])):
                continue
            k = place(q)
            if q["add"] and "cells" not in q:
                k = surf - 0.0005
            todo.append((k, 0, q))
        for i, e in enumerate(sp["_ink"]):
            if t < e.get("t_show", e["t"] - 0.02) - 1e-6 or t > e.get("t_end", 1e9) - 1e-3:
                continue
            todo.append((surf + 1e-6 * (i + e.get("z", 0)), 1, e))
        todo.sort(key=lambda x: x[0])

        def count(o, u, v):
            """how many rays this picture needs: from blur and movement at its corners"""
            m = 0
            z0 = 1e9
            a, b = cam(0.0)["c"], cam(1.0)["c"]
            seen = False
            for su in (0, 0.25, 0.5, 0.75, 1):
                for sv in (0, 0.25, 0.5, 0.75, 1):
                    p = o + su * u + sv * v
                    x, z = bc.project(c0["c"], p)
                    if z < 0.02:
                        seen = True
                        continue
                    if -500 < x[0] < bc.W + 500 and -700 < x[1] < bc.H + 700:
                        seen = True
                        z0 = min(z0, z)
                        m = max(m, coc * abs(foc - 1 / z))
                        m = max(m, 0.5 * np.hypot(*(bc.project(a, p)[0] - bc.project(b, p)[0])))
                    elif np.linalg.norm(u) > z * 0.3 or np.linalg.norm(v) > z * 0.3:
                        seen = True
                        m = max(m, coc * abs(foc - 1 / z)) if z < 60 else m
            if not seen:
                return 0
            m *= s
            return COUNTS[0] if m < 0.8 else COUNTS[1] if m < 4 else COUNTS[2] if m < 11 else COUNTS[3]

        zero = np.zeros(6)
        # a far world that is well out of focus holds no fine detail: half size is enough and four times as fast
        full, small = img, not half and eye[1] < 0 and coc * (foc - 1 / 15) > 6.5
        if small:
            s = 0.5
            img = np.zeros((bc.H // 2, bc.W // 2, 3), np.float32)
        for _, kind, q in todo:
            if small and (kind == 1 or q["o"][1] < 3):
                small, s = False, 1.0
                full[:] = np.maximum(cv2.resize(img, (bc.W, bc.H), interpolation=cv2.INTER_CUBIC), 0)
                img = full
            if kind == 0:
                n = count(q["o"], q["u"], q["v"])
                if not n:
                    continue
                P = q["pic"]
                C = P.d.shape[1]
                mix = np.zeros((C, 3))
                if "cells" in q:
                    mix[:3] = np.eye(3)
                    cg = bc.cells_at(sp, q["n"], q["of"], t)
                    if cg.max() <= 0.001:
                        continue
                else:
                    for i, g in enumerate(q["groups"]):
                        mix[3 * i: 3 * i + 3] = np.diag(li.get(g, np.ones(3)))
                    cg = zero
                mix *= q["gain"] * ex
                if mix.max() <= 1e-4 and q["add"]:
                    continue
                hm = homs(cam, q["o"], q["u"], q["v"], TAPS[n], s)
                if n >= 56 and not half and not q["add"] and q["alpha"] < 0 and False:
                    pass
                D, sca, al = P.d, P.scale, q["alpha"]
                if "cells" not in q and len(q["groups"]) > 1:      # one sum instead of every lamp on its own, kept until the light changes
                    key = tuple(np.round(mix[:-1 if al >= 0 else None].max(1), 4)) if al >= 0 else tuple(np.round(mix.max(1), 4))
                    if q.get("mixed", (None,))[0] != key:
                        q["mixed"] = (key, *premix(P.d, P.scale, mix, al))
                    D, tops = q["mixed"][1:]
                    C = D.shape[1]
                    sca = np.append(tops, P.scale[al]).astype(np.float32) if al >= 0 else tops.astype(np.float32)
                    mix = np.eye(4)[:, :3] if al >= 0 else np.eye(3)
                    al = 3 if al >= 0 else -1
                draw_quad(img, D, P.off, P.h, P.w, sca, C, hm, coc, mix, al, q["add"], "cells" in q, cg, q.get("cells", zero), foc, s)
            else:
                self.ink_layer(img, q, t, shut, cam, c0, count, coc, foc, s, lm * ex, lamps, ex, eye)
        if small:
            img = np.maximum(cv2.resize(img, (bc.W, bc.H), interpolation=cv2.INTER_CUBIC), 0)
        return img, c0

    def ink_layer(self, img, e, t, shut, cam, c0, count, coc, foc, s, lm, lamps, ex, eye):
        L = self.layers[e["layer"]]
        r = L["rect"]
        secs = e.get("secs", L["total"])
        opa = e.get("opacity", 1.0)
        for m in e.get("fade", []):
            p = min(1, max(0, (t - m["t"]) / max(1e-3, m.get("secs", 0.3))))
            opa += (m["to"] - opa) * p
        if opa <= 0.003:
            return

        def xf(tm):
            """moved, scaled, turned: a drawing that lives"""
            dx = dz = 0.0
            sc = 1.0
            sx = 1.0
            ro = 0.0
            for m in e.get("move", []):
                if tm >= m["t"]:
                    p = bc.ease((tm - m["t"]) / max(1e-3, m.get("secs", 0.4)), m.get("ease", "soft"))
                    dx += m.get("x", 0) * p
                    dz += m.get("z", 0) * p
                    sc *= 1 + (m.get("scale", 1) - 1) * p
                    ro += m.get("turn", 0) * p
            for m in e.get("sway", []):
                g = min(1, max(0, (tm - bc.when(self.spec, m.get("at", 0))) / 0.3))
                a = math.sin(2 * math.pi * m.get("rate", 1) * tm + m.get("phase", 0)) * g
                dx += m.get("x", 0) * a
                dz += m.get("z", 0) * a
                ro += m.get("turn", 0) * a
                sc *= 1 + m.get("scale", 0) * a
            return dx, dz, sc, sx, math.radians(ro)

        piv = np.array(e.get("pivot", [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]), float)
        off = np.array(e.get("shift", [0, 0]), float)

        def corner(x, z, tm):
            dx, dz, sc, _, a = xf(tm)
            vx, vz = (x - piv[0]) * sc, (z - piv[1]) * sc
            return np.array([piv[0] + vx * math.cos(a) - vz * math.sin(a) + dx + off[0], 0.0, piv[1] + vx * math.sin(a) + vz * math.cos(a) + dz + off[1]])

        lift = np.array([0, e.get("y", -0.0004 * np.sign(-eye[1])), 0.0])
        T = lambda tt: t + (tt - 0.5) * shut  # noqa: E731
        O = lambda tt: corner(r[0], r[1], T(tt)) + lift  # noqa: E731
        U = lambda tt: corner(r[2], r[1], T(tt)) - corner(r[0], r[1], T(tt))  # noqa: E731
        V = lambda tt: corner(r[0], r[3], T(tt)) - corner(r[0], r[1], T(tt))  # noqa: E731
        o, u, v = O(0.5), U(0.5), V(0.5)
        n = count(o, u, v)
        if not n:
            return
        n = max(n, COUNTS[1])
        mv = np.hypot(*(bc.project(c0["c"], O(0.0))[0] - bc.project(c0["c"], O(1.0))[0]))
        if mv > 6:
            n = max(n, COUNTS[2])
        # the part of the picture this layer can touch
        win = (0, 0, img.shape[1], img.shape[0])
        cs = [(bc.project(cam(tt)["c"], O(tt) + a * U(tt) + b * V(tt) + np.array([0, dy, 0]))) for tt in (0.0, 1.0) for a in (0, 1) for b in (0, 1) for dy in (0, 0.016)]
        if min(z for _, z in cs) > 0.04:
            pad = 1.3 * max(coc * abs(foc - 1 / z) for _, z in cs) + 6
            xs, ys = [p[0] for p, _ in cs], [p[1] for p, _ in cs]
            win = (int(max(0, (min(xs) - pad) * s)), int(max(0, (min(ys) - pad) * s)), int(max(0, min(img.shape[1], (max(xs) + pad) * s + 1))), int(max(0, min(img.shape[0], (max(ys) + pad) * s + 1))))
            if win[2] <= win[0] or win[3] <= win[1]:
                return
        ink = np.array(INKS[e.get("ink", "white")] if isinstance(e.get("ink", "white"), str) else e["ink"], float)
        P = L["pic"]
        P5 = [[p] for p in self.spec["_pulses"] if p["layer"] == e["layer"] and p["t"] <= t <= (bc.when(self.spec, p["off"]) + 1.2 if "off" in p else p["t"] + p["secs"] * 1.15)]
        pu = np.zeros((len(P5), 5))
        for i, (p,) in enumerate(P5):
            q = (t - p["t"]) / p["secs"]
            a, b = p.get("span", [0, 1])
            q = bc.ease(q, p.get("ease", "linear"))
            if p.get("swell"):                            # heat that gathers in one place
                p = {**p, "gain": p.get("gain", 2.0) * q ** 1.5}
            if "off" in p:                                # and cools from here
                d = max(0.0, t - bc.when(self.spec, p["off"]))
                p = {**p, "gain": p.get("gain", 2.0) * math.exp(-d / 0.10)}
            col = np.array(INKS[p["ink"]] if isinstance(p.get("ink"), str) else p.get("ink", ink))
            pu[i] = [a + (b - a) * q, p.get("width", 0.06), *(col * p.get("gain", 2.0) * ex)]
        glow = 0.0
        for g in e.get("glow", []):
            tg = bc.when(self.spec, g["at"])
            if t >= tg:
                glow += (g["to"] - glow) * min(1, (t - tg) / max(1e-3, g.get("secs", 0.3)))
        wipe = np.zeros(5)
        for w in e.get("erase", []):
            if t >= w["t"]:
                a = math.radians(w.get("angle", 0))
                d = np.array([math.cos(a), math.sin(a)])
                cs = [x * d[0] + z * d[1] for x in (r[0], r[2]) for z in (r[1], r[3])]
                lo, hi = w.get("from", min(cs) - 0.05), w.get("to", max(cs) + 0.05)
                wipe[:] = [1, d[0], d[1], lo + (hi - lo) * bc.ease((t - w["t"]) / w["secs"], "inout"), w.get("left", 0.0)]
        now = lambda hm: hm[:, 10] * shut - 0.5 * shut + (t - e["t"])  # noqa: E731
        ex_glow = glow * ex
        back = 1 if eye[1] > 0 else 0
        kind = self.spec.get("surface", {}).get("kind", "glass")
        if kind == "glass" and not back and not e.get("noghost"):      # the ink seen again in the far side of the pane
            hm = homs(cam, lambda tt: O(tt) + np.array([0, 0.016, 0]), U, V, TAPS[COUNTS[1] if n < 28 else n], s)
            draw_ink(img, P.d, P.off, P.h, P.w, hm, coc, foc, s, now(hm), secs, ink, e.get("wet", 1.2), opa, ex_glow, pu, eye, lamps * 1.0, lm, self.lrect, r, wipe, 0.13, 0, 1.0, float(e.get("tail", 0)), win)
        hm = homs(cam, O, U, V, TAPS[n], s)
        draw_ink(img, P.d, P.off, P.h, P.w, hm, coc, foc, s, now(hm), secs, ink, e.get("wet", 1.2), opa, ex_glow, pu, eye, lamps * ex, lm, self.lrect, r, wipe, 0.0, back, {"glass": 1.0, "whiteboard": 1.0, "paper": 0.15}[kind], float(e.get("tail", 0)), win)

    # ---------------------------------------------- development: light scatter, curve, grain
    def develop(self, x, f):
        g = self.grade
        h, w = x.shape[:2]
        x = x * g["exposure"]
        lo = cv2.resize(np.minimum(x, 12.0), (w // 4, h // 4), interpolation=cv2.INTER_AREA)
        b = sum(k * cv2.GaussianBlur(lo, (0, 0), sg * w / 1080 / 4) for k, sg in ((0.5, 9), (0.3, 34), (0.2, 110)))
        x = x + g["bloom"] * (cv2.resize(b, (w, h), interpolation=cv2.INTER_LINEAR) - x * 0.6)
        if not hasattr(self, "_v") or self._v.shape[:2] != (h, w):
            yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
            d = ((xx / w - 0.5) / 0.62) ** 2 + ((yy / h - 0.47) / 0.66) ** 2
            self._v = (1 - g["vignette"] * np.clip(d, 0, 1.6) ** 1.3)[..., None].astype(np.float32)
        x = np.maximum(x * self._v * np.array(g["tint"], np.float32), 0)
        l = (x @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
        x = np.maximum(l + (x - l) * g["sat"], 0)
        x = 1.06 * x * (1 + 0.20 * x) / (0.24 + x * (0.95 + 0.20 * x)) * 1.0 if g.get("curve") == "film" else x / (1 + x * 0.32) * 1.22
        x = np.clip(x, 0, 1) ** (1 / 2.2)
        s = x * x * (3 - 2 * x)
        x = x + g.get("contrast", 0.18) * (s - x)
        rng = np.random.default_rng(1000 + f)
        n = cv2.GaussianBlur(rng.standard_normal((h, w), np.float32), (0, 0), 0.7) * g["grain"] * 1.8
        x = x + n[..., None] * (1 - 0.5 * x)
        return (np.clip(x, 0, 1) * 255 + rng.random((h, w, 1), np.float32)).clip(0, 255).astype(np.uint8)[..., ::-1]

    def render(self, f, half=False):
        x, _ = self.frame(f, half)
        return self.develop(x, f)


def parse(s):
    out = []
    for p in s.split(","):
        a, _, b = p.partition("-")
        out += range(int(a), int(b or a) + 1)
    return out


def main():
    ap = argparse.ArgumentParser(description="Marker board film")
    ap.add_argument("id")
    ap.add_argument("--frames")
    ap.add_argument("--at")
    ap.add_argument("--half", action="store_true")
    ap.add_argument("--film", action="store_true")
    ap.add_argument("--draft", action="store_true", help="half size animatic")
    ap.add_argument("--only", help="render just these frames now, no film file")
    ap.add_argument("--step", type=int, default=1, help="draft: render every n-th frame and hold it")
    ap.add_argument("--redo", help="frames to render again, for example 120-180")
    a = ap.parse_args()
    t0 = time.time()
    F = Film(a.id)
    print("loaded", round(time.time() - t0, 1), "s", flush=True)
    if a.frames or a.at:
        d = F.dir / "stills"
        d.mkdir(exist_ok=True)
        for f in parse(a.frames) if a.frames else [round(float(x) * bc.FPS) for x in a.at.split(",")]:
            t0 = time.time()
            cv2.imwrite(str(d / f"{f:04d}.png"), F.render(f, a.half))
            print(d / f"{f:04d}.png", round(time.time() - t0, 2), "s", flush=True)
        return
    d = F.dir / ("draft" if a.draft else "frames")
    d.mkdir(exist_ok=True)
    n = round(F.spec["duration"] * bc.FPS)
    redo = set(parse(a.redo)) if a.redo else set()
    t0, c = time.time(), 0
    for f in parse(a.only) if a.only else range(n):
        p = d / f"{f:04d}.png"
        if f % a.step:
            q = d / f"{f - f % a.step:04d}.png"
            p.write_bytes(q.read_bytes())
            continue
        if p.exists() and f not in redo:
            continue
        cv2.imwrite(str(d / "tmp.png"), F.render(f, a.draft), [cv2.IMWRITE_PNG_COMPRESSION, 1])
        (d / "tmp.png").rename(p)
        c += 1
        if c % 20 == 0:
            print(f, "of", n, round((time.time() - t0) / c, 2), "s a frame", flush=True)
    if a.only:
        return
    out = F.dir / ("draft.mp4" if a.draft else "raw.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", "30", "-i", str(d / "%04d.png"), "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "fast", "-crf", "20" if a.draft else "9",
                    "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", str(out)], check=True)
    print(out)


if __name__ == "__main__":
    main()
