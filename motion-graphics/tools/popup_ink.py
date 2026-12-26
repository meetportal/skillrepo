"""Marker drawings as sheets for popup_core: brush pen lines with pressure and wobble, paint marker fills with streaks and
overlaps, white pen lights, hand lettering, window lights, and the moment every point was drawn. Units: centimetres, y up."""
import math, pathlib
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
F = np.float32
FONT = {}
INK = '#17130f'; WHITE = '#f6f0e2'; RED = '#d8241c'; DRED = '#a3150f'; TEAL = '#0d8f8a'; YEL = '#f6b01c'; PINK = '#e64f7f'; BLUE = '#2456c8'; GREEN = '#2f9a45'; SKY = '#8fc6d6'; ORG = '#ec6b1f'; CREAM = '#f0dcae'; GREY = '#8d8578'; VIO = '#6a4bb0'; DTEAL = '#066a6b'; BRICK = '#b84a2a'; LEAF = '#4d8f3a'


def lin(c):
    if isinstance(c, str): c = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return np.array([v / 12.92 if v < .04045 else ((v + .055) / 1.055) ** 2.4 for v in c], F)


def noise(h, w, cell, seed, oct=3):
    r = np.random.default_rng(seed); o = np.zeros((h, w), F); a = 1.
    for _ in range(oct):
        n = r.random((max(2, int(h / cell) + 3), max(2, int(w / cell) + 3))).astype(F); big = cv2.resize(n, (int(n.shape[1] * cell) + 1, int(n.shape[0] * cell) + 1), interpolation=cv2.INTER_CUBIC); o += a * (big[:h, :w] - .5); a *= .5; cell = max(2., cell / 2)
    return o


class Sheet:
    def __init__(s, w, h, ppc=100, seed=0, pad=.35):
        s.w, s.h, s.k, s.pad = w, h, ppc, pad; s.W, s.H = int(round((w + 2 * pad) * ppc)), int(round((h + pad) * ppc)); s.rng = np.random.default_rng(seed); s.seed = seed
        s.c = np.zeros((s.H, s.W, 3), F); s.a = np.zeros((s.H, s.W), F); s.e = np.zeros((s.H, s.W), F); s.t = np.zeros((s.H, s.W), F); s.g = np.zeros((s.H, s.W), F); s.sil = np.zeros((s.H, s.W), np.uint8); s.now = 0.; s.wob = 1.; s.track = []
    size = property(lambda s: (s.w + 2 * s.pad, s.h + s.pad))
    def px(s, p): p = np.asarray(p, float).reshape(-1, 2); return np.stack([(p[:, 0] + s.w / 2 + s.pad) * s.k, s.H - p[:, 1] * s.k], 1)    # x from the middle, y from the hinge

    # ---- a path as a hand draws it
    def hand(s, pts, closed=False, wob=None, step=.05):
        p = np.asarray(pts, float).reshape(-1, 2)
        if closed: p = np.vstack([p, p[:1]])
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; L = d[-1]; n = max(4, int(L / step)); q = np.linspace(0, L, n); o = np.stack([np.interp(q, d, p[:, 0]), np.interp(q, d, p[:, 1])], 1)
        w = (.02 if wob is None else wob) * s.wob; m = max(3, int(L / .9) + 2)
        for c in range(2):
            r = s.rng.normal(0, 1, m); o[:, c] += w * np.interp(q, np.linspace(0, L, m), r) * np.minimum(1, L / 1.) + w * .35 * np.interp(q, np.linspace(0, L, m * 3), s.rng.normal(0, 1, m * 3))
        k = np.ones(3) / 3; o[1:-1] = np.stack([np.convolve(o[:, c], k, 'same') for c in range(2)], 1)[1:-1]; return o

    def _put(s, m, col, t=None, gloss=.5, streak=None):
        y, x = np.nonzero(m > .003)
        if not len(y): return
        y0, y1, x0, x1 = y.min(), y.max() + 1, x.min(), x.max() + 1; q = (slice(y0, y1), slice(x0, x1)); m = m[q]; c = np.broadcast_to(lin(col) if not isinstance(col, np.ndarray) or col.ndim == 1 else col, m.shape + (3,)).copy()
        if streak is not None: c *= streak[q][..., None]
        s.c[q] = s.c[q] * (1 - m[..., None]) + c * m[..., None]; s.a[q] = s.a[q] * (1 - m) + m; s.g[q] = s.g[q] * (1 - m) + gloss * m; s.e[q] *= 1 - m
        T = np.full(m.shape, s.now, F) if t is None else t[q]; s.t[q] = np.where((m > .4) | (s.a[q] < .5) & (T > 0), T, s.t[q])

    def line(s, pts, w=.09, col=INK, closed=False, wob=None, taper=.5, raw=False, sil=True, dt=0., alpha=1.):
        p = np.asarray(pts, float) if raw else s.hand(pts, closed, wob); n = len(p); u = np.linspace(0, 1, n); pr = 1 + .16 * np.interp(u, np.linspace(0, 1, 6), s.rng.normal(0, 1, 6))
        if taper and not closed: pr *= 1 - taper * np.clip(1 - np.minimum(u, 1 - u) * n * .05 / (w * 3), 0, 1) ** 2
        q = s.px(p) * 16; m = np.zeros((s.H, s.W), np.uint8); T = np.zeros((s.H, s.W), F) if dt else None
        for i in range(n - 1):
            a, b = tuple(int(v) for v in q[i]), tuple(int(v) for v in q[i + 1]); th = max(1, int(round(w * s.k * pr[i]))); cv2.line(m, a, b, 255, th, cv2.LINE_AA, 4)
            if dt: cv2.line(T, a, b, float(s.now + dt * u[i]) + 1e-5, th + 12, cv2.LINE_8, 4)
        mf = m.astype(F) / 255
        mf = np.clip((mf + s.fibre()[:s.H, :s.W] * .5 * (mf > .02) - .5) * 2.2 + .5, 0, 1) * alpha
        s._put(mf, col, T, .55)
        if sil: s.sil |= (m > 90).astype(np.uint8)
        if dt:
            for i in range(n): s.track.append((s.now + dt * u[i], p[i, 0], p[i, 1]))
            s.now += dt
        return s

    def fibre(s):
        if not hasattr(s, '_f'): s._f = noise(s.H, s.W, max(3., s.k * .05), s.seed + 5, 3)
        return s._f

    def mask(s, pts, closed_wob=.018, holes=()):
        m = np.zeros((s.H, s.W), np.uint8); cv2.fillPoly(m, [np.int32(s.px(s.hand(pts, True, closed_wob)) * 16)], 255, cv2.LINE_AA, 4)
        for h in holes: cv2.fillPoly(m, [np.int32(s.px(s.hand(h, True, closed_wob)) * 16)], 0, cv2.LINE_AA, 4)
        return m.astype(F) / 255

    def fill(s, pts, col, ang=78, pen=.34, gap=.0, holes=(), sil=True, dt=0., cover=.985, shift=(0, 0), depth=1.):
        if shift != (0, 0): pts = np.asarray(pts, float).reshape(-1, 2) + shift
        m = pts if isinstance(pts, np.ndarray) and pts.shape == (s.H, s.W) else s.mask(pts, holes=holes); return s.paint(m, col, ang, pen, sil, dt, cover, depth)

    def paint(s, m, col, ang=78, pen=.34, sil=True, dt=0., cover=.985, depth=1.):
        """paint marker: side by side strokes, darker where two overlap, thin and dry where the pen was quick"""
        y, x = np.mgrid[0:s.H, 0:s.W].astype(F); a = math.radians(ang); along = (x * math.cos(a) - y * math.sin(a)) / s.k; across = (x * math.sin(a) + y * math.cos(a)) / s.k; se = int(s.rng.integers(1 << 30))
        wv = noise(s.H, s.W, s.k * 1.2, se, 2) * .16; ph = (across + wv) / pen; b = ph - np.floor(ph); lane = np.floor(ph)
        over = np.exp(-((np.minimum(b, 1 - b)) / .09) ** 2); fine = cv2.resize(np.random.default_rng(se).random((1, 4096)).astype(F), (4096, 1))[0]; bris = fine[np.mod((across * 38).astype(int), 4096)] - .5
        tone = 1 + depth * (-.13 * over + .05 * bris + .05 * np.sin(lane * 2.4) + .10 * noise(s.H, s.W, s.k * .5, se + 1, 2))
        dry = np.clip(.5 + 9 * (cover - .93 - .10 * (fine[np.mod((across * 61).astype(int), 4096)]) * (.5 + s.fibre() * 1.6)), 0, 1) if cover < .98 else 1.
        m2 = np.clip((m + s.fibre() * .35 * (m > .02) - .5) * 1.8 + .5, 0, 1) * dry * min(1., cover + .01)
        T = None
        if dt: la = along - along[m > .5].min() if (m > .5).any() else along; ac = across - across[m > .5].min() if (m > .5).any() else across; ln = np.floor(ac / pen); N = max(1., float(ln[m > .5].max() + 1)) if (m > .5).any() else 1.; Lm = max(1e-3, float(la[m > .5].max())) if (m > .5).any() else 1.; f = la / Lm; f = np.where(ln % 2 == 0, f, 1 - f); T = s.now + dt * np.clip((ln + f) / N, 0, 1); T = T.astype(F)
        s._put(m2, col, T, .42, tone)
        if sil: s.sil |= (m > .5).astype(np.uint8)
        if dt: s.now += dt
        return s

    def hatch(s, pts, ang=45, gap=.16, w=.035, col=INK, alpha=.85, jit=.5):
        """clean pen hatching, clipped to an area"""
        m = s.mask(pts, 0.); q = np.asarray(pts, float).reshape(-1, 2); c = (q.min(0) + q.max(0)) / 2; R = np.hypot(*(q.max(0) - q.min(0))) / 2 + .1; a = math.radians(ang); d = np.array([math.cos(a), math.sin(a)]); n = np.array([-d[1], d[0]]); k = np.zeros((s.H, s.W), np.uint8)
        for o in np.arange(-R, R, gap):
            o += s.rng.normal(0, gap * .12); p = s.px([c + n * o - d * R * (1 - jit * .2 * s.rng.random()), c + n * o + d * R]) * 16; cv2.line(k, tuple(int(v) for v in p[0]), tuple(int(v) for v in p[1]), 255, max(1, int(w * s.k * s.rng.uniform(.75, 1.2))), cv2.LINE_AA, 4)
        s._put(k.astype(F) / 255 * m * alpha, col); return s

    def light(s, pts, v=1.): m = s.mask(pts, .0); s.e = np.maximum(s.e * (1 - m), m * v); return s
    def rect(s, x, y, w, h): return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
    def box(s, x, y, w, h, col=None, lw=.09, **k):
        if col: s.fill(s.rect(x, y, w, h), col, shift=(.02, -.02), **k)
        if lw:   # four separate strokes that overshoot, as by hand
            o = .05; r = s.rect(x, y, w, h)
            for i in range(4): a, b = np.array(r[i], float), np.array(r[(i + 1) % 4], float); d = (b - a) / (np.hypot(*(b - a)) + 1e-9); s.line([a - d * o * s.rng.random(), b + d * o * s.rng.random()], lw)
        return s
    def oval(s, x, y, rx, ry=None, a0=0, a1=360, n=40): a = np.radians(np.linspace(a0, a1, n)); return np.stack([x + rx * np.cos(a), y + (ry or rx) * np.sin(a)], 1)
    def arch(s, x, y, w, h): r = w / 2; return np.vstack([[(x, y)], [(x, y + h - r)], s.oval(x + r, y + h - r, r, r, 180, 0, 18), [(x + w, y)]])

    def glyphs(s, text, font, size, x=0., y=0., align='c', track=0., jig=0., fit=None, tall=1.):
        """letters as separate masks: list of (mask, x0, x1). size = height of a capital H in cm, y = foot of the letters"""
        f = ImageFont.truetype(str(FONT[font]), 400); bb = f.getbbox('H'); cap = bb[3] - bb[1]; sc = size * s.k / cap; adv = [f.getlength(text[:i + 1]) - f.getlength(text[i]) for i in range(len(text))]; W = f.getlength(text) + track * 400 * (len(text) - 1)
        sx = sc / tall
        if fit and W * sx > fit * s.k: sx = fit * s.k / W
        x0 = (x + s.w / 2 + s.pad) * s.k - (W * sx / 2 if align == 'c' else 0); out = []
        for i, ch in enumerate(text):
            if ch == ' ': continue
            im = Image.new('L', (int(f.getlength(ch)) + 160, 700), 0); ImageDraw.Draw(im).text((80, 100), ch, font=f, fill=255); g = np.array(im); px = x0 + (adv[i] + track * 400 * i - 80) * sx; py = s.H - y * s.k - (100 + bb[3]) * sc; r = math.radians(s.rng.normal(0, 1) * jig); dy = s.rng.normal(0, .012) * size * s.k * (jig > 0)
            M = np.array([[sx * math.cos(r), sc * math.sin(r), px], [-sx * math.sin(r), sc * math.cos(r), py + dy]], F)
            m = cv2.warpAffine(cv2.GaussianBlur(g, (0, 0), max(.1, .35 / max(sc, .05))), M, (s.W, s.H), flags=cv2.INTER_AREA if sc < 1 else cv2.INTER_LINEAR).astype(F) / 255
            if (m > .3).any(): xs = np.nonzero((m > .3).any(0))[0]; out.append((m, xs[0], xs[-1]))
        return out

    def words(s, text, font, size, x=0., y=0., col=INK, dt=0., sil=False, streaks=False, edge=0., edgecol=INK, light=0., **k):
        gl = s.glyphs(text, font, size, x, y, **k)
        for m, a, b in gl:
            if edge: e = max(1, int(edge * s.k)); m2 = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * e + 1, 2 * e + 1))); s._put(m2, edgecol); s.sil |= (m2 > .5).astype(np.uint8)
        for m, a, b in gl:
            if streaks: s.paint(m, col, pen=max(.12, size * .13), sil=sil, dt=dt / len(gl)); 
            else:
                T = (s.now + dt / len(gl) * np.clip((np.arange(s.W, dtype=F) - a) / max(1, b - a), 0, 1))[None].repeat(s.H, 0).astype(F) if dt else None
                s._put(np.clip((m + s.fibre() * .3 * (m > .02) - .5) * 1.8 + .5, 0, 1), col, T, .5); s.now += dt / len(gl) if dt else 0
                if sil: s.sil |= (m > .5).astype(np.uint8)
            if light: s.e = np.maximum(s.e, m * light)
        return s

    def out(s, decal=False, border=.13):
        """H x W x 8 for Textures.add; the sheet is cut around the drawing with a small border of paper"""
        if decal: cut = np.ones((s.H, s.W), F)
        else:
            b = max(1, int(border * s.k)); m = cv2.copyMakeBorder(s.sil, b, b, b, b, cv2.BORDER_CONSTANT); m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * b + 1, 2 * b + 1))); c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); z = np.zeros_like(m); cv2.drawContours(z, c, -1, 255, -1); z = z[b:-b, b:-b]; cut = np.clip((cv2.GaussianBlur(z, (0, 0), max(1., s.k * .03)).astype(F) / 255 - .5) * 6 + .5, 0, 1)
        T = np.clip(s.t / max(s.now, 1e-6), 0, 1) * .985 if s.now > 0 else np.zeros_like(s.t)
        return np.dstack([s.c, s.a, cut, s.e, T, s.g])


def track(s):
    """where the pen is: array of (0..1, x, y)"""
    a = np.array(s.track); a[:, 0] *= .985 / max(s.now, 1e-6); return a


def crop(o, w, h, m=6):
    """cuts empty borders off a flat ink sheet; returns picture and its place (x offset, y offset, w, h) in cm"""
    y, x = np.nonzero(o[..., 3] > .01); H, W = o.shape[:2]; y0, y1, x0, x1 = max(0, y.min() - m), min(H, y.max() + m), max(0, x.min() - m), min(W, x.max() + m); k = W / w
    return o[y0:y1, x0:x1], ((x0 + x1) / 2 / k - w / 2, (H - y1) / k, (x1 - x0) / k, (y1 - y0) / k)


def kraft(n=2048, seed=3, col='#bd9468'):
    r = np.random.default_rng(seed); z = np.zeros((n, n), F)
    for s_, a in ((1.2, .05), (4, .035), (18, .03), (90, .05)): g = cv2.GaussianBlur(np.tile(r.normal(0, 1, (n, n)).astype(F), (3, 3))[n - 400:2 * n + 400, n - 400:2 * n + 400], (0, 0), s_)[400:-400, 400:-400]; z += a * g / g.std()
    fib = np.zeros((n, n), F)
    for i in range(9000):
        x, y = r.integers(0, n, 2); a = r.normal(0, .5); L = r.uniform(8, 46); b = r.normal(0, .5); p = np.array([[x + t * L * math.cos(a + b * t), y + t * L * math.sin(a + b * t)] for t in np.linspace(0, 1, 6)]); v = r.choice([-1, 1], p=[.55, .45]) * r.uniform(.3, 1)
        for ox in (0, -n, n): cv2.polylines(fib, [np.int32((p + (ox, 0)) * 8)], False, float(v), 1, cv2.LINE_AA, 3)
    z += .09 * cv2.GaussianBlur(fib, (0, 0), .7); c = lin(col)[None, None] * (1 + z[..., None] * np.array([.9, 1., 1.15], F)); return flat(np.clip(c, 0, 1))


def flat(rgb, a=None):
    h, w = rgb.shape[:2]; a = np.ones((h, w), F) if a is None else a; return np.dstack([rgb * a[..., None], a, a, np.zeros((h, w), F), np.zeros((h, w), F), np.zeros((h, w), F)])


def leaves(n=1024, seed=4):
    """what stands in the way of the sun: window bars and a plant"""
    r = np.random.default_rng(seed); m = np.ones((n, n), F)
    for x in (0, n // 2): cv2.rectangle(m, (x - 16, 0), (x + 16, n), 0., -1)
    for y in (int(n * .3), int(n * .82)): cv2.rectangle(m, (0, y - 12), (n, y + 12), 0., -1)
    m = cv2.GaussianBlur(m, (0, 0), 5); l = np.ones((n, n), F)
    for b in range(7):
        x, y = r.uniform(0, n, 2); a = r.uniform(0, 6.28)
        for i in range(12):
            x += 26 * math.cos(a); y += 26 * math.sin(a); a += r.normal(0, .16)
            for sd in (-1, 1):
                q = a + sd * r.uniform(.6, 1.1); L = r.uniform(26, 52)
                for ox in (-n, 0, n):
                    for oy in (-n, 0, n): cv2.ellipse(l, (int(x + ox + L * math.cos(q)), int(y + oy + L * math.sin(q))), (int(L), int(L * .28)), math.degrees(q), 0, 360, 0., -1, cv2.LINE_AA)
    return np.clip(m * (.25 + .75 * cv2.GaussianBlur(l, (0, 0), 4)), 0, 1)
