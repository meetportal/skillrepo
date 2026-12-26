"""The desert of film B as plain numpy: roads, height, colours. No renderer in here, so it can be tested alone.
Metres, x right, y forward, z up. The fork is at (0, 0)."""
import numpy as np

APPROACH = [(0, -620, 0), (4, -420, 0), (-3, -220, 0), (0, -90, 0), (0, -30, 0), (0, 0, 0)]
TODAY = [(0, 0, 0), (-9, 40, 0), (-26, 95, 0), (-44, 165, -1), (-54, 245, -2.5), (-57, 330, -3)]
SETUP = [(0, 0, 0), (9, 40, 0), (34, 88, 1), (82, 124, 5), (140, 142, 10), (186, 176, 15), (188, 226, 20), (146, 252, 25),
         (112, 288, 30), (134, 332, 35), (194, 346, 39), (252, 372, 41), (302, 430, 37), (338, 510, 22), (358, 600, 9), (366, 700, 4), (366, 800, 3)]
WIDTH = {'approach': 9.0, 'today': 9.0, 'setup': 7.6}


def spline(pts, step=1.0):
    p = np.array(pts, float); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1:i + 3]; n = max(2, int(np.linalg.norm(c - b) / step)); t = np.linspace(0, 1, n, endpoint=False)[:, None]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(out + [p[-1:]])


def _join(b):
    """approach and arm as one curve, so the road has no corner at the fork"""
    l = spline(APPROACH + b[1:]); return l, int(np.argmin(np.hypot(l[:, 0], l[:, 1])))


_t, _i = _join(TODAY); _s, _j = _join(SETUP)
LINES = {'approach': _t[:_i + 1], 'today': _t[_i:], 'setup': _s[np.argmin(np.abs(_s[:, 1] + 30)):]}  # setup starts 30 m before the fork


def near(x, y, line):
    """distance to a road axis and the road height there"""
    from scipy.spatial import cKDTree
    d, i = cKDTree(line[:, :2]).query(np.stack([np.ravel(x), np.ravel(y)], 1), workers=-1)
    return d.reshape(np.shape(x)), line[i, 2].reshape(np.shape(x))


def _hash(i, j, s):
    v = np.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453
    return v - np.floor(v)


def noise(x, y, s=0):
    i, j = np.floor(x), np.floor(y); u, v = x - i, y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    return (_hash(i, j, s) * (1 - u) + _hash(i + 1, j, s) * u) * (1 - v) + (_hash(i, j + 1, s) * (1 - u) + _hash(i + 1, j + 1, s) * u) * v


def fbm(x, y, s=0, n=4):
    return sum(noise(x * 2 ** k, y * 2 ** k, s + k) * .5 ** (k + 1) for k in range(n)) / (1 - .5 ** n)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def terrace(h, step=7.0, sharp=.72):
    k = np.floor(h / step); f = h / step - k
    return step * (k + ss(sharp, 1, f) * .8 + .2 * f)


def height(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    dunes = (fbm(x / 42, y / 42, 3) - .5) * 3.2 + (fbm(x / 7, y / 7, 9, 3) - .5) * .5
    # hill that carries the setup road
    ds, zs = near(x, y, LINES['setup']); dt, zt = near(x, y, LINES['today']); da, za = near(x, y, LINES['approach'])
    hill = 44 * np.exp(-(((x - 175) / 105) ** 2 + ((y - 290) / 115) ** 2) ** 1.3)
    hill = hill + (fbm(x / 28, y / 28, 21) - .5) * 14 * ss(4, 24, hill)
    # canyon round the today road; the end wall closes it
    wob = (fbm(x / 24, y / 24, 5) - .5) * 26
    side = ss(17, 40, dt + wob * .7) * ss(135, 215, y + wob)
    end = ss(338, 356, y + wob * .3) * ss(150, 60, np.abs(x + 57) + wob)
    wall = 52 * np.maximum(side, end) * ss(190, 120, np.hypot(x + 57, (y - 290) * .8) + wob)
    # lone mesas on the horizon
    mesa = np.zeros_like(x)
    for mx, my, r, h in [(-260, 120, 60, 55), (-420, 420, 110, 80), (-190, 620, 90, 95), (60, 760, 95, 70), (560, 260, 90, 75), (620, 640, 130, 110), (-330, -160, 45, 38), (330, -60, 55, 46), (180, 1050, 170, 120), (520, 1120, 150, 90)]:
        rr = np.hypot(x - mx, y - my) + (fbm(x / 30, y / 30, 31) - .5) * 50
        mesa = np.maximum(mesa, h * ss(r * 1.12, r * .82, rr) + h * .28 * ss(r * 1.9, r, rr))
    rock = np.maximum(np.maximum(terrace(wall), terrace(mesa, 9)), 0)
    h = dunes + np.maximum(rock, hill * .55 + .45 * terrace(hill, 6))
    # roads cut their bed into all of it
    for d, z, w, bed in ((ds, zs, WIDTH['setup'], np.where(y > 400, 42, 13)), (dt, zt, 9, 13), (da, za, 9, 13)):
        h = z - .12 + (h - (z - .12)) * ss(w / 2 + .8, w / 2 + bed, d)
    # basin of the oasis
    lake = ss(95, 60, np.hypot(x - 430, (y - 740) * .8)); return h * (1 - lake) + (-.6) * lake


STRATA = np.array([(.56, .25, .14), (.66, .33, .19), (.47, .19, .11), (.72, .43, .27), (.60, .27, .15), (.40, .17, .11), (.70, .38, .22)])
SAND = np.array((.70, .43, .26))


def colour(x, y, z, nz):
    """linear-ish albedo: sand on the flat, bands of rock on the steep"""
    b = (z + (fbm(x / 18, y / 18, 41) - .5) * 5) / 3.1; i = np.floor(b).astype(int) % len(STRATA); f = ss(.7, 1, b - np.floor(b))[..., None]
    rock = STRATA[i] * (1 - f) + STRATA[(i + 1) % len(STRATA)] * f
    sand = SAND * (.82 + .36 * fbm(x / 11, y / 11, 51))[..., None]
    k = ss(.93, .78, nz)[..., None]; c = sand * (1 - k) + rock * k
    green = (ss(135, 85, np.hypot(x - 430, (y - 740) * .8)) * ss(.8, .95, nz))[..., None]
    return c * (1 - green) + np.array((.20, .30, .10)) * green


def scatter(seed=4, n=5200, box=(-320, 560, -330, 880)):
    """places for scrub, rocks and cactus, away from the roads: x, y, z, kind, size, turn"""
    r = np.random.default_rng(seed); x = r.uniform(box[0], box[1], n); y = r.uniform(box[2], box[3], n)
    d = np.min([near(x, y, l)[0] for l in LINES.values()], 0); z = height(x, y); g = np.hypot(height(x + .7, y) - z, height(x, y + .7) - z) / .7
    ok = (d > 7.5) & (g < .45) & (np.hypot(x - 430, (y - 740) * .8) > 100); x, y, z = x[ok], y[ok], z[ok]; k = r.random(len(x))
    kind = np.where(k < .62, 0, np.where(k < .93, 1, 2))
    return np.stack([x, y, z, kind, r.uniform(.6, 1.5, len(x)), r.uniform(0, 6.28, len(x))], 1)


if __name__ == '__main__':
    import cv2, sys
    X, Y = np.meshgrid(np.arange(-480, 680, 2.), np.arange(-360, 1160, 2.)); Z = height(X, Y); gy, gx = np.gradient(Z, 2.)
    n = np.stack([-gx, -gy, np.ones_like(Z)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); s = np.array([-.62, -.35, .7]); s /= np.linalg.norm(s)
    im = colour(X, Y, Z, n[..., 2]) * (.25 + np.clip(n @ s, 0, 1))[..., None]
    for l in LINES.values():
        d, _ = near(X, Y, l); im[d < 4.5] = .16
    cv2.imwrite(sys.argv[1], np.clip(im[::-1, :, ::-1], 0, 1) ** .45 * 255); print(Z.min(), Z.max(), len(scatter()))
