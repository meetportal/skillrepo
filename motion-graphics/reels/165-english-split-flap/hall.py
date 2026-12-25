"""The concrete hall around the picture wall: boxes, scanned surfaces, baked daylight, and the light the pictures throw back into the room."""
import pathlib

import cv2
import numpy as np

import wall_core as wc

ROOT = pathlib.Path(__file__).resolve().parents[2]
CACHE = ROOT / "out/flap/cache/tex"
OUT = ROOT / "out/flap/165-english-split-flap"
OUT.mkdir(parents=True, exist_ok=True)
SUN = np.array([-1.0, 0.42, 0.86]); SUN /= np.linalg.norm(SUN)
ALB = np.array([0.0, 0.17, 0.0, 0.045, 0.16, 0.36])      # by material: -, floor, flap wall, steel, wood, concrete
XL, XR, YF, ZC = -8.0, 8.0, -30.0, 15.0


def boxes():
    B = []
    add = lambda x0, x1, y0, y1, z0, z1, m: B.append((x0, y0, z0, x1, y1, z1, m))  # noqa: E731
    add(-9.6, 8.5, -30.6, 1.0, -0.5, 0.0, 1)                 # floor
    add(-9.6, 8.5, -30.6, 1.0, ZC, ZC + .5, 5)               # ceiling
    add(XR, XR + .5, -30.6, 1.0, 0, ZC, 5)                   # right wall
    add(-9.6, 8.5, 0.55, 1.2, 0, ZC, 5)                      # wall behind the flaps
    add(-9.6, XL, YF, .55, 12.6, ZC, 5)                      # lintel over the pillars
    add(-9.6, XL, -1.7, .55, 0, 12.6, 5)                     # closed piece beside the flap wall
    y = -1.7
    while y > YF + 1:                                        # deep pillars, daylight between them
        add(-9.2, XL, y - 2.3 - .55, y - 2.3, 0, 12.6, 5)
        y -= 2.85
    add(-9.6, -1.6, YF - .6, YF, 0, ZC, 5)                   # far end with one tall opening
    add(1.6, 8.5, YF - .6, YF, 0, ZC, 5)
    add(-1.6, 1.6, YF - .6, YF, 7.5, ZC, 5)
    w, z0, z1 = wc.COLS * wc.P / 2, 0.5, wc.ZT
    add(-w - .02, w + .02, 0.0, .55, z0 - .02, z1 + .02, 2)  # body of the flap wall
    for q in ((-w - .10, -w, z0 - .10, z1 + .10), (w, w + .10, z0 - .10, z1 + .10), (-w, w, z1, z1 + .10), (-w, w, z0 - .10, z0)):
        add(q[0], q[1], -.095, .55, q[2], q[3], 3)           # its steel edge
    add(4.9, 7.3, -9.4, -8.85, .36, .46, 4)                  # bench
    add(5.1, 5.25, -9.35, -8.9, 0, .36, 3)
    add(6.95, 7.1, -9.35, -8.9, 0, .36, 3)
    A = np.array(B, float)
    return A[:, :3].copy(), A[:, 3:6].copy(), A[:, 6].astype(np.int64)


def atlas(lo, hi):
    n = len(lo)
    off, nu, nv = (np.zeros((n, 6), np.int64) for _ in range(3))
    P0, N, o = [], [], 0
    ax2 = {0: (1, 2), 1: (0, 2), 2: (0, 1)}
    for b in range(n):
        for a in range(3):
            i, j = ax2[a]
            for s in range(2):
                f = a * 2 + s
                li, lj = hi[b, i] - lo[b, i], hi[b, j] - lo[b, j]
                nu[b, f], nv[b, f], off[b, f] = max(1, round(li / wc.LM)), max(1, round(lj / wc.LM)), o
                u, v = np.meshgrid((np.arange(nu[b, f]) + .5) / nu[b, f] * li + lo[b, i], (np.arange(nv[b, f]) + .5) / nv[b, f] * lj + lo[b, j])
                p = np.zeros((u.size, 3)); p[:, i], p[:, j] = u.ravel(), v.ravel()
                p[:, a] = (lo if s == 0 else hi)[b, a] + (-1e-3 if s == 0 else 1e-3)
                q = np.zeros((u.size, 3)); q[:, a] = -1 if s == 0 else 1
                P0.append(p); N.append(q); o += u.size
    return off, nu, nv, np.concatenate(P0), np.concatenate(N)


def textures():
    T, tw, th, to, o = [], [], [], [], 0
    for name in ("concrete_wall_008", "brushed_concrete"):
        d = cv2.cvtColor(cv2.imread(str(CACHE / f"{name}_diff_2k.jpg")), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
        d = d ** 2.2
        n = cv2.imread(str(CACHE / f"{name}_nor_2k.jpg")).astype(np.float32) / 127.5 - 1
        r = cv2.imread(str(CACHE / f"{name}_rough_2k.jpg"), 0).astype(np.float32) / 255
        r = np.clip((r - r.mean()) / (r.std() * 4) + .5, 0, 1)
        im = np.dstack([d / d.mean(), n[..., 2], n[..., 1], r])[::-1]
        w_, h_, o_ = [], [], []
        while im.shape[0] >= 16:
            T.append(im.reshape(-1, 4)); w_.append(im.shape[1]); h_.append(im.shape[0]); o_.append(o)
            o += im.shape[0] * im.shape[1]
            im = cv2.resize(im, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
        tw.append(w_); th.append(h_); to.append(o_)
    return np.concatenate(T).astype(np.float32), *(np.array(x, np.int64) for x in (th, tw, to))


def build(fresh=False):
    lo, hi, mat = boxes()
    off, nu, nv, P0, N = atlas(lo, hi)
    S = wc.Scene(lo, hi, mat, off, nu, nv, *textures(), lo[(mat == 3) | (mat == 4)], hi[(mat == 3) | (mat == 4)])
    f = OUT / "bake.npz"
    key = float(lo.sum() * 3 + hi.sum() * 7 + ALB.sum() + SUN[0] + wc.LM + wc.ROWS)
    if f.exists() and not fresh:
        z = np.load(f)
        if abs(float(z["key"]) - key) < 1e-9:
            return S, {k: z[k] for k in z.files}
    inside = np.zeros(len(P0), bool)
    for b in range(len(lo)):
        inside |= ((P0 > lo[b] + 1e-6) & (P0 < hi[b] - 1e-6)).all(1)

    def fill(m):                                             # texels swallowed by another box take the light of their neighbours
        for b in range(len(lo)):
            for g in range(6):
                s = slice(off[b, g], off[b, g] + nu[b, g] * nv[b, g])
                bad = inside[s].reshape(nv[b, g], nu[b, g])
                if not bad.any() or bad.all(): continue
                a, ok = m[s].reshape(nv[b, g], nu[b, g], -1).copy(), (~bad).astype(np.float64)
                for _ in range(40):
                    if ok.all(): break
                    w = cv2.blur(ok, (3, 3), borderType=cv2.BORDER_REPLICATE)
                    v = cv2.blur((a * ok[..., None]).astype(np.float64), (3, 3), borderType=cv2.BORDER_REPLICATE).reshape(a.shape)
                    new = (ok == 0) & (w > 0)
                    a[new] = v[new] / w[new][:, None]; ok[new] = 1
                m[s] = a.reshape(-1, m.shape[1])
        return m

    # probes: on the flap wall and in the room up to three metres
    wx, wz = np.linspace(wc.X0, -wc.X0, 9), np.linspace(wc.ZT, .5, 13)
    gz, gx = np.meshgrid(wz, wx, indexing="ij")
    Pw = np.stack([gx.ravel(), np.full(gx.size, -.12), gz.ravel()], 1)
    zz, yy, xx = np.meshgrid(np.arange(4) + .3, np.arange(16) * 2. - 30, np.arange(9) * 2. - 8, indexing="ij")
    Pr = np.stack([np.clip(xx, -7.7, 7.7).ravel(), np.clip(yy, -29.7, -.3).ravel(), zz.ravel()], 1)
    R = {"key": key}
    z0 = np.zeros((len(P0), 3))
    sund = np.zeros(len(P0))
    wc.sun_direct(S, P0, N, SUN, sund)
    for name, mode, E0 in (("sky", 0, z0), ("sun", 1, np.repeat(sund[:, None], 3, 1))):
        E, src = E0.copy(), E0
        for k in range(4):                                   # four rounds of light between the surfaces
            o = np.zeros((len(P0), 4, 3))
            wc.bake(S, ALB, P0, N, E, mode, 512, k + 1, o, False)
            E = fill(o[:, 0].copy()) + src
        R[name] = (E - src).astype(np.float32)               # the sun itself is drawn by the camera rays
        for q, Pp in (("w", Pw), ("r", Pr)):
            o = np.zeros((len(Pp), 4, 3))
            wc.bake(S, ALB, Pp, np.zeros_like(Pp), E, mode, 6000, 9, o, True)
            R[name + q] = o.reshape(*((13, 9) if q == "w" else (4, 16, 9)), 4, 3)
    # what each metre of the picture wall sends into the room
    cx = (np.arange(8) + .5) / 8 * wc.COLS * wc.P + wc.X0
    cz = wc.ZT - (np.arange(11) + .5) / 11 * wc.ROWS * wc.P
    C = np.stack([np.tile(cx, 11), np.repeat(cz, 8)], 1)
    F = np.zeros((len(P0), 88))
    area = wc.COLS * wc.ROWS * wc.P ** 2 / 88
    wc.form(P0, N, C, area, F)
    R["form"] = fill(F).astype(np.float32)
    d = np.stack([C[:, 0][None] - Pr[:, 0:1], -.02 - np.repeat(Pr[:, 1:2], 88, 1), C[:, 1][None] - Pr[:, 2:3]], -1)
    r2 = (d ** 2).sum(-1); u = d / np.sqrt(r2)[..., None]
    om = np.clip(u[..., 1], 0, 1) * area / (r2 + area * .3) / np.pi     # solid angle over pi: light sent = radiosity / pi
    R["formr"] = np.stack([om * .25, *(om * .5 * u[..., k] for k in range(3))], 1).astype(np.float32)     # probes, 4, patches
    R["patch"] = C
    np.savez(f, **R)
    return S, R


if __name__ == "__main__":
    import time
    t = time.time()
    S, R = build(True)
    print("texels", len(R["sky"]), "boxes", len(S.lo), "seconds", round(time.time() - t, 1))
    print("sky on the wall", R["skyw"][:, :, 0, 0].round(2)[::3])
