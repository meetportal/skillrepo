"""develop.py [frames|all] [scale]: town + haze + type behind the kites + kites + lens + grade + television graphics -> png frames.
Everything here is cheap: words, timing, exposure and graphics need no new tracing."""
import sys, os, math, pathlib, functools, multiprocessing as mp
import numpy as np, cv2, OpenEXR
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); cv2.setNumThreads(1)
import shots; from play import *
HOME = pathlib.Path(os.environ.get("CAST_HOME", "/opt/cast")); OUT = pathlib.Path(os.environ.get("CAST_OUT", "/opt/cast/217"))
W, H = 1080, 1920; SC = 1.0
SAFFRON, CREAM, INK, RED, GREEN, TEAL, TELE = (255, 168, 28), (255, 246, 226), (24, 14, 20), (206, 24, 32), (18, 150, 92), (12, 120, 120), (255, 226, 40)

# ---------------------------------------------------------------- pictures
def exr(p):
    c = {k: v for q in OpenEXR.File(str(p)).parts for k, v in q.channels.items()}; rgb = z = None
    for k, v in c.items():
        a = v.pixels
        if a.ndim == 3 and rgb is None: rgb = a.astype(np.float32)
        if a.ndim == 2 and ("epth" in k or k.endswith("Z")): z = a.astype(np.float32)
    return rgb, z
HAZE = {0: (np.array([.62, .30, .17], np.float32), 330.0, .82), 1: (np.array([.040, .040, .105], np.float32), 420.0, .75)}
def hazed(rgb, z, night):
    c, d, m = HAZE[night]; k = m * (1 - np.exp(-np.minimum(z, 5000) / d)); k = np.where(z > 1e6, 0, k)[..., None]; return rgb[..., :3] * (1 - k) + c * k
def sharpish(a): return a
@functools.lru_cache(1)
def plate(name, tag):
    s = shots.BY[name]; rgb, z = exr(OUT / (name + tag) / "plate.exr"); a = hazed(rgb, z, int(s.night))
    sky = z > 1e6; rows = np.nonzero(sky.any(1))[0]
    if getattr(s, "soft", 0): a = disc(a, s.soft * a.shape[1] / (1080 * s.wide) * 1.25)
    return a.astype(np.float32)
def disc(a, r):
    """Lens blur: highlights become discs."""
    n = max(1, int(round(r))); y, x = np.mgrid[-n:n + 1, -n:n + 1]; k = np.clip(r + .5 - np.hypot(x, y), 0, 1).astype(np.float32); return cv2.filter2D(a, -1, k / k.sum(), borderType=cv2.BORDER_REPLICATE)
def frame_of(c):
    f = c["to"] - c["at"]; f = f / np.linalg.norm(f); r = np.cross(f, [0, 0, 1]); r /= np.linalg.norm(r); u = np.cross(r, f); a = math.radians(c["roll"]); r2, u2 = r * math.cos(a) + u * math.sin(a), u * math.cos(a) - r * math.sin(a); return np.array([r2, -u2, f])
def lens(c, w, h, wide=1): f = w * c["mm"] / 24 / wide; return np.array([[f, 0, w / 2], [0, f, h / 2], [0, 0, 1.0]])
def project(c, p, w=W, h=H): q = lens(c, w, h) @ (frame_of(c) @ (np.asarray(p, float) - c["at"])); return q[:2] / q[2]

# ---------------------------------------------------------------- type
def font(n, s): return ImageFont.truetype(str(HOME / "fonts" / n), int(s))
CAST = "barlow-condensed-latin-900-italic.ttf"; FLAT = "barlow-condensed-latin-800-italic.ttf"
@functools.lru_cache(200)
def word(text, cap, col, fnt=CAST, shadow=True, maxw=940):
    """A sprite of a word with a given height of its capitals, float RGBA, padded by 60."""
    f = font(fnt, cap / .70); b = f.getbbox(text.upper()); 
    if b[2] - b[0] > maxw: f = font(fnt, cap / .70 * maxw / (b[2] - b[0])); b = f.getbbox(text)
    w, h = b[2] - b[0] + 120, b[3] - b[1] + 120; im = Image.new("RGBA", (w, h), (*col, 0)); ImageDraw.Draw(im).text((60 - b[0], 60 - b[1]), text, font=f, fill=(*col, 255)); a = np.asarray(im).astype(np.float32) / 255
    if shadow:
        s = cv2.GaussianBlur(np.roll(a[..., 3], (10, 6), (0, 1)), (0, 0), 14) * .55; al = a[..., 3] + s * (1 - a[..., 3]); rgb = a[..., :3] * (a[..., 3] / np.maximum(al, 1e-5))[..., None]; a = np.dstack([rgb, al])
    return a
def size(text, cap, fnt=CAST, maxw=940): a = word(text, cap, CREAM, fnt, False, maxw); return a.shape[1] - 120, a.shape[0] - 120
def put(cv, spr, x, y, sx=1.0, sy=1.0, alpha=1.0, skew=0.0, clip=None, pad=60):
    """Places the ink's upper left corner at x, y (full HD pixels). clip: (x0, x1) wipe in full HD pixels."""
    if alpha <= 0: return
    k = SC; M = np.array([[sx * k, skew * k, (x - pad * sx) * k], [0, sy * k, (y - pad * sy) * k]], np.float32); h, w = cv.shape[:2]
    P = np.dstack([spr[..., :3] * spr[..., 3:], spr[..., 3]]); q = cv2.warpAffine(P, M, (w, h), flags=cv2.INTER_AREA if k < .6 else cv2.INTER_LINEAR)
    if clip is not None: X = np.arange(w, dtype=np.float32) / k; q = q * (np.clip((X - clip[0]) / 3, 0, 1) * np.clip((clip[1] - X) / 3, 0, 1))[None, :, None]
    cv *= 1 - q[..., 3:] * alpha; cv += q[..., :3] * alpha
def poly(cv, pts, col, alpha=1.0):
    h, w = cv.shape[:2]; m = np.zeros((h, w), np.float32); cv2.fillPoly(m, [np.round(np.array(pts) * SC * 16).astype(np.int32)], 1.0, cv2.LINE_AA, 4); m = np.clip(m, 0, 1)[..., None] * alpha; cv *= 1 - m; cv += m * np.array(col, np.float32) / 255
def slab(cv, x0, y0, x1, y1, col, u=1.0, alpha=1.0, lean=.18):
    """A leaning bar that shoots out from the left."""
    if u <= 0: return
    e = x0 + (x1 - x0) * u; d = (y1 - y0) * lean; poly(cv, [(x0 + d, y0), (e + d, y0), (e, y1), (x0, y1)], col, alpha)
def io(t, a, b, i=.22, o=.14): return ease(t, a, a + i, 2.4) * (1 - ease(t, b - o, b, 2))
def pop(t, a): d = t - a; return 0 if d < 0 else 1 + .16 * math.exp(-d * 14) * math.cos(d * 26) if d > .06 else d / .06 * 1.1
def stroke(cv, pts, col, wd, u=1.0, glow=True):
    """Telestrator: a pen line that draws itself."""
    pts = np.array(pts, float); n = max(2, int(len(pts) * min(1, u)))
    if u <= 0: return
    h, w = cv.shape[:2]; m = np.zeros((h, w), np.float32); q = np.round(pts[:n] * SC * 16).astype(np.int32); cv2.polylines(m, [q], False, 1.0, max(1, int(round(wd * SC))), cv2.LINE_AA, 4); m = np.clip(m, 0, 1)
    sh = cv2.GaussianBlur(np.roll(m, int(6 * SC), 0), (0, 0), 6 * SC + .5) * .5; cv *= 1 - sh[..., None]
    if glow: cv += cv2.GaussianBlur(m, (0, 0), 12 * SC + .5)[..., None] * np.array(col, np.float32) / 255 * .45
    cv *= 1 - m[..., None]; cv += m[..., None] * np.array(col, np.float32) / 255
def ring(c, rx, ry, turn=0, n=90, over=1.06):
    a = np.linspace(-2.2, -2.2 + 2 * np.pi * over, n); k = 1 + .03 * np.sin(a * 1.5); x, y = rx * k * np.cos(a), ry * k * np.sin(a); return np.c_[c[0] + x * math.cos(turn) - y * math.sin(turn), c[1] + x * math.sin(turn) + y * math.cos(turn)]

# ---------------------------------------------------------------- what stands behind the kites (linear light, 0..1)
def big(cv, t, text, y, cap, a, b, col=CREAM, x=70, slide=1, maxw=940):
    u = io(t, a, b); w, h = size(text, cap, maxw=maxw)
    if u > 0 and a <= t < b: put(cv, word(text, cap, col, maxw=maxw), x + (1 - u) * -120 * slide, y, alpha=min(1, u * 1.6), clip=(x - 40, x - 40 + (w + 110) * u) if t < a + .3 else None)
def behind(cv, s, t):
    n = s.name
    if n == "train": pass
    if n == "ustaad": big(cv, t, "USTAAD", 320, 270, 13.80, 19, SAFFRON)
    if n == "three": big(cv, t, "APNA", 300, 190, 15.56, 19, SAFFRON); big(cv, t, "DOMAIN", 530, 190, 16.28, 19)
    if n == "upar":
        y0 = [1435, 1180, 925]
        for i, on in enumerate((17.56, 17.92, 18.24)):
            x = 95 + i * 300; L = [(x, y0[i]), (x + 300, y0[i])] + ([(x + 300, y0[i + 1])] if i < 2 else []); q = np.array(L, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; k = np.linspace(0, d[-1], 60)
            stroke(cv, np.c_[np.interp(k, d, q[:, 0]), np.interp(k, d, q[:, 1])], TELE, 11, ease(t, on - .1, on + .3, 1.4), glow=False)
        big(cv, t, "ROZ THODI", 320, 180, 17.52, 20); big(cv, t, "UPAR", 545, 195, 18.18, 20, (120, 240, 160))

# ---------------------------------------------------------------- television graphics in front
def bug(cv, t, night):
    """LIVE and the name of the match. No clock, no digits."""
    x, y = 70, 222
    slab(cv, x, y, x + 118, y + 52, RED if not night else GREEN); put(cv, word("LIVE", 30, CREAM, FLAT, False), x + 26, y + 12)
    slab(cv, x + 126, y, x + 372, y + 52, INK, alpha=.72); put(cv, word("CHHAT CUP", 28, CREAM, FLAT, False), x + 152, y + 13)
    r = 4.5 + 1.5 * math.sin(t * 5)
def third(cv, t, a, b, tag, title, col, y=1090, cap=128):
    u = io(t, a, b, .28); v = io(t, a + .10, b, .30)
    if u <= 0 or t < a or t >= b: return
    w, h = size(title, cap); tw, _ = size(tag, 44, FLAT); slab(cv, 70, y, 70 + tw + 70, y + 74, col, u); put(cv, word(tag, 44, CREAM, FLAT, False), 108, y + 15, clip=(0, 70 + (tw + 80) * u))
    slab(cv, 56, y + 78, 56 + min(950, w + 90), y + 78 + cap + 62, INK, v, .86); slab(cv, 40, y + 78, 52, y + 78 + cap + 62, col, v); put(cv, word(title, cap, CREAM, CAST, False), 104, y + 78 + 31, clip=(0, 56 + (w + 100) * v))
def marks(s, t): c = s.cam(t); return c, (lambda p: project(c, p))
def front(cv, s, t):
    n = s.name; bug(cv, t, s.night)
    if n == "hook": third(cv, t, -.8, 1.7, "SANKRANTI", "PATANG FINAL", RED, 1058, 121)
    if n == "bhai": third(cv, t, 2.0, 3.5, "BHAI", "JALDI MEIN", RED, 1062, 124)
    if n == "black":
        c, P = marks(s, t); f = s.flight(t)
        a, b = P(f["breast"]), P(f["foot"]); k = np.linspace(0, 1, 40)[:, None]; Q = f["breast"] * (1 - k * .8) + f["foot"] * k * .8; Q[:, 2] -= (4 * .10 * k * .8 * (1 - k * .8))[:, 0]; stroke(cv, [P(q) for q in Q], TELE, 9, ease(t, 11.94, 12.42, 1.4))
        third(cv, t, 11.96, 13.3, "SPAM FILTER KA", "MAANJHA", RED, 1062, 122)
    if n == "firki": big(cv, t, "SAARI DOR", 330, 190, 3.56, 9); big(cv, t, "EK SAATH!", 560, 200, 4.46, 9, SAFFRON)
    if n == "fall": big(cv, t, "KAT", 300, 250, 9.0, 12); big(cv, t, "GAYI!", 600, 260, 9.0, 12)
    if n == "name": big(cv, t, "YEH USTAADI", 310, 160, 21.70, 30, SAFFRON)
    if n == "train": q = dict(x=505, slide=-1, maxw=500); big(cv, t, "POORI", 320, 190, 5.71, 6.80, **q); big(cv, t, "LIST", 535, 205, 6.02, 6.80, **q); big(cv, t, "EK HI", 320, 200, 6.80, 9, SAFFRON, **q); big(cv, t, "DOMAIN", 550, 200, 7.24, 9, **q)
    if n == "three":
        c, P = marks(s, t)
        for i, on in enumerate((14.74, 15.04, 15.34)): p = P(s.place(i, t)); stroke(cv, ring(p, 196, 206, .2 + i), TELE, 9, ease(t, on, on + .34, 1.5))
    if n == "reply":
        big(cv, t, "AUR YEH...", 330, 190, 18.93, 19.84); big(cv, t, "AA GAYA!", 298, 108, 20.58, 30, (140, 250, 175))
        c, P = marks(s, t); u = ease(t, 19.16, 19.55, 1.4); v = 1 - ease(t, 19.72, 19.86)
        if u > 0 and v > 0 and t < 19.87: q = np.zeros_like(cv); m = cv.copy(); stroke(m, ring((620, 1330), 150, 95, .1), TELE, 10, u); stroke(m, [(620 + 10 * math.sin(k * 3), 1190 - 230 * k) for k in np.linspace(0, 1, 20)], TELE, 10, ease(t, 19.5, 19.75)); cv[:] = cv * (1 - v) + m * v
    wipe(cv, t, 13.10)
def wipe(cv, t, at, d=.30):
    """Leaning bands of kite paper cross the picture; the cut hides under them."""
    u = (t - at) / d
    if not -1 < u < 1: return
    span = 2100; x0 = -900 + (u + 1) * .5 * (span + 900) - 700
    for off, wd, col in ((-120, 160, SAFFRON), (40, 1500, RED), (300, 900, (168, 14, 40)), (1540, 90, CREAM), (1630, 170, TEAL)): a = x0 + off - 420; poly(cv, [(a + 420, -10), (a + wd + 420, -10), (a + wd, 1930), (a, 1930)], col)
    cx = x0 + 760 - 210; z = 330; poly(cv, [(cx, 960 - z), (cx + z, 960), (cx, 960 + z), (cx - z, 960)], SAFFRON); poly(cv, [(cx, 960 - z * .72), (cx + z * .72, 960), (cx, 960 + z * .72), (cx - z * .72, 960)], CREAM); poly(cv, [(cx - 26, 960 + z), (cx + 26, 960 + z), (cx + 70, 960 + z + 110), (cx - 70, 960 + z + 110)], SAFFRON)

# ---------------------------------------------------------------- a town picture between two traced ones
@functools.lru_cache(4)
def back(name, tag, f): rgb, z = exr(OUT / (name + tag) / f"back_{f:04d}.exr"); return np.minimum(rgb[..., :3], 8).copy(), np.minimum(z, 4000).copy()
def town_view(s, f): t = f / FPS; c = s.cam(t); return c, frame_of(c), np.asarray(s.town(t), float)
def carry(s, tag, f, g, w, h):
    """Picture g seen from the lens of frame f, by its own depth. Returns colour, depth and how far to trust every pixel."""
    rgb, z = back(s.name, tag, g); cf, Rf, pf = town_view(s, f); cg, Rg, pg = town_view(s, g); K, Kg = lens(cf, w, h), lens(cg, w, h); x, y = np.meshgrid(np.arange(w) + .5, np.arange(h) + .5)
    ray = np.stack([(x - K[0, 2]) / K[0, 0], (y - K[1, 2]) / K[1, 1], np.ones_like(x)], -1) @ Rf; T = pf - pg                      # Blender's depth is measured along the axis of the lens
    u, v, d = x.astype(np.float32), y.astype(np.float32), z.copy()
    for _ in range(7):
        P = ray * d[..., None] + T; q = P @ Rg.T; n = np.maximum(q[..., 2], .1); u = (Kg[0, 0] * q[..., 0] / n + Kg[0, 2]).astype(np.float32); v = (Kg[1, 1] * q[..., 1] / n + Kg[1, 2]).astype(np.float32)
        zg = cv2.remap(z, u - .5, v - .5, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE); W3 = np.stack([(u - Kg[0, 2]) / Kg[0, 0], (v - Kg[1, 2]) / Kg[1, 1], np.ones_like(u)], -1) * zg[..., None]; d = np.maximum(((W3 @ Rg - T) @ Rf[2]).astype(np.float32), .2)
    err = np.abs(q[..., 2] - zg) / zg; ok = np.exp(-(err / .02) ** 2) * ((u > 0) & (u < w) & (v > 0) & (v < h)) + 1e-4
    return cv2.remap(rgb, u - .5, v - .5, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), d, ok.astype(np.float32)
def between(s, tag, f):
    have = [g for g in range(f - 6, f + 7) if (OUT / (s.name + tag) / f"back_{g:04d}.exr").exists()]
    if f in have: rgb, z = back(s.name, tag, f); return rgb, z
    a, b = max(g for g in have if g < f), min(g for g in have if g > f); h, w = back(s.name, tag, a)[1].shape; A, B = carry(s, tag, f, a, w, h), carry(s, tag, f, b, w, h); k = (f - a) / (b - a); m = (1 - k) * A[2], k * B[2]; n = m[0] + m[1]
    return (A[0] * m[0][..., None] + B[0] * m[1][..., None]) / n[..., None], np.where(m[0] > m[1], A[1], B[1])

# ---------------------------------------------------------------- the frame
EXPO = dict(hook=1.0, bhai=1.0, firki=1.15, train=1.05, macro=1.0, fall=1.0, black=.95, ustaad=1.9, three=1.9, upar=1.9, reply=1.9, name=1.7, offer=1.7)
def shot_at(f): return next(s for s in shots.SHOTS if round(s.t0 * FPS) <= f < round(s.t1 * FPS))
def tone(x): return np.clip(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0, 1)
@functools.lru_cache(4)
def stars(w, h):
    R = np.random.default_rng(3); a = np.zeros((h, w), np.float32)
    for _ in range(420): x, y, b = R.uniform(0, w), R.uniform(0, h), R.pareto(2.2) + .3; cv2.circle(a, (int(x * 16), int(y * 16)), int(16 * SC * R.uniform(.7, 1.3)), float(min(b, 3)), -1, cv2.LINE_AA, 4)
    return cv2.GaussianBlur(a, (0, 0), .7)
def make(f, tag=""):
    s = shot_at(f); t = f / FPS; w, h = int(W * SC), int(H * SC); c = s.cam(t); night = int(s.night)
    if s.mode == "plate":
        P = plate(s.name, tag); mid = round((s.t0 + s.t1) / 2 * FPS) / FPS; c0 = s.cam(mid); ph, pw = P.shape[:2]
        A = lens(c0, pw, ph, s.wide) @ frame_of(c0) @ frame_of(c).T @ np.linalg.inv(lens(c, w, h)); bg = cv2.warpPerspective(P, A, (w, h), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
    else:
        rgb, z = between(s, tag, f); rgb = disc(np.clip(rgb, 0, 5).astype(np.float32), 1.3 * w / 1080)      # behind the plane of focus
        bg = cv2.resize(hazed(rgb, z, night).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    bg = np.maximum(bg, 0)
    if s.name == "macro":                                              # out of focus: the black kite waits behind the strings
        q = np.zeros((h, w), np.float32); x, y, r = (700 - 90 * (t - 8.3)) * SC, (520 + 60 * (t - 8.3)) * SC, 430 * SC; cv2.fillPoly(q, [np.array([(x, y - r), (x + r, y + r * .1), (x + r * .1, y + r), (x - r, y - r * .1)], np.int32)], 1.0); q = disc(q, 60 * SC)[..., None]; bg = bg * (1 - q * .97)
    lay = np.zeros((h, w, 4), np.float32); cv = np.zeros((h, w, 3), np.float32); behind(cv, s, t)
    if cv.any():                                                       # type stands in the air behind the kites and takes a little of the sky's light
        one = np.ones((h, w, 3), np.float32); behind(one, s, t); al = np.clip(1 - (one - cv).mean(2, keepdims=True), 0, 1); lin = (np.clip(cv, 0, 1) ** 2.2) * (1.35 if not night else .62) * (1 / 1.0); bg = bg * (1 - al) + lin
    p = OUT / ("mails" + tag) / f"act_{f:04d}.exr"
    if s.name == "black" and p.exists():
        a, _ = exr(p); a = a * .92; hz = HAZE[0][0] * .10 * a[..., 3:4]; bg = bg * (1 - a[..., 3:4]) + a[..., :3] * .9 + hz
    p = OUT / (s.name + tag) / f"act_{f:04d}.exr"
    if p.exists(): a, _ = exr(p); bg = bg * (1 - a[..., 3:4]) + a[..., :3]
    x = bg * EXPO[s.name]; lo = cv2.resize(np.maximum(x - (1.0 if not night else .7), 0), (w // 4, h // 4), interpolation=cv2.INTER_AREA); lo = np.minimum(lo, 6)
    bl = cv2.GaussianBlur(lo, (0, 0), 5 * SC + .3) * .10 + cv2.GaussianBlur(lo, (0, 0), 22 * SC + .3) * .10; x = x + cv2.resize(bl, (w, h), interpolation=cv2.INTER_LINEAR)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); r2 = ((xx / w - .5) ** 2 + ((yy / h - .5) * 1.1) ** 2) * 2; x = x * (1 - .42 * np.clip(r2, 0, 1))[..., None]
    y = tone(x * .82) ** (1 / 2.2); g = y.mean(2, keepdims=True); y = g + (y - g) * (1.10 if not night else 1.14); y = np.clip(y, 0, 1); y = y + .10 * (y - .5) * (1 - np.abs(2 * y - 1))
    R = np.random.default_rng(f); n = cv2.resize(R.normal(size=(h * 2 // 3, w * 2 // 3)).astype(np.float32), (w, h), interpolation=cv2.INTER_LINEAR)[..., None]; y = y + n * .012 * (1 - .6 * y)
    y = np.clip(y, 0, 1).astype(np.float32); front(y, s, t); return np.clip(y, 0, 1)
def job(a):
    global SC
    f, sc, tag, d = a; SC = sc; p = d / f"{f:04d}.png"; img = make(f, tag); q = d / f"{f:04d}.part.png"; cv2.imwrite(str(q), (img[..., ::-1] * 255 + .5).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1]); os.replace(q, p); return f
if __name__ == "__main__":
    spec = sys.argv[1] if len(sys.argv) > 1 else "all"; sc = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0; tag = "" if sc == 1 else f"_{int(sc * 100)}"; d = OUT / ("film" + tag); d.mkdir(exist_ok=True, parents=True)
    N = round(DUR * FPS); fr = []
    for q in ("0-%d" % (N - 1) if spec == "all" else spec).split(","): a, _, b = q.partition("-"); fr += range(int(a), int(b or a) + 1)
    if len(sys.argv) > 3: fr = [f for f in fr if not (d / f"{f:04d}.png").exists()]
    with mp.Pool(4) as pool:
        for i, f in enumerate(pool.imap(job, [(f, sc, tag, d) for f in fr], chunksize=4)):
            if i % 60 == 0: print(f, flush=True)
