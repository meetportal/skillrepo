"""Sky, clouds, lettering and particles on the same pixel grid."""
import math, pathlib, functools
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
from core import W, H, R, BAYER, ramp8

FONT = str(pathlib.Path(__file__).parent / 'font/LilitaOne.ttf')
BT = np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W]
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)

# colours from horizon to zenith, cloud dark/mid/light, sun colour
SKIES = {
    'gold': (["#fff0b0", "#ffd27a", "#ffa262", "#e8705f", "#a94a6c", "#5f3570"], ["#c95f63", "#f59a66", "#ffd98e"], "#fffbe0"),
    'day': (["#e8fbea", "#aeeedd", "#66d0dc", "#36a5d6", "#2376bd", "#1d5298"], ["#7cc3dc", "#d4f2ee", "#ffffff"], "#ffffff"),
    'dusk': (["#ff8f6a", "#e2607a", "#a83f86", "#643282", "#352766", "#1a1846"], ["#4b2a70", "#9a3f84", "#f0777a"], "#ffd98c"),
    'night': (["#3f4a9a", "#2c3a86", "#202c70", "#171f58", "#101442", "#0a0c2e"], ["#1c2560", "#2c3a86", "#4c5cae"], "#f4f0d0"),
    'dawn': (["#ffe0a0", "#ffb78a", "#f08a92", "#b5679f", "#6f549c", "#3f4486"], ["#8a5a9a", "#e58a96", "#ffd9a8"], "#fff6d0"),
    'storm': (["#3a6a72", "#28505f", "#1c3a50", "#142a42", "#0e1c34", "#0a1228"], ["#0e2036", "#1b3a4c", "#33606a"], "#a4e6cc"),
}
PPD = 9.6


@functools.lru_cache(None)
def cloudsheet(seed=3, n=46):
    g = np.random.default_rng(seed); w, h = int(360 * PPD), int(90 * PPD)
    a = np.zeros((h, w), np.uint8); Y, X = np.mgrid[0:h, 0:w]
    for _ in range(n):
        cx, el = g.uniform(0, w), 4 + 44 * g.random() ** 1.4
        cy, s = h - el * PPD, g.uniform(.6, 1.5) * (.6 + el / 50)
        L = 70 * s
        for lay in range(3):
            for _ in range(12):
                x = cx + g.uniform(-L, L); f = 1 - abs(x - cx) / L
                r = (6 + 26 * f * g.uniform(.6, 1)) * s
                y = cy - r * .5 * f + lay * -3
                x0, x1, y0, y1 = int(max(0, x - r)), int(min(w, x + r + 1)), int(max(0, y - r)), int(min(h, min(cy + 3, y + r) + 1))
                if x1 <= x0 or y1 <= y0: continue
                m = (X[y0:y1, x0:x1] - x) ** 2 + ((Y[y0:y1, x0:x1] - y) * 1.15) ** 2 < r * r
                sh = np.where((X[y0:y1, x0:x1] - x) * -.4 - (Y[y0:y1, x0:x1] - y) > r * .25, 3, np.where((Y[y0:y1, x0:x1] - y) < r * .35, 2, 1))
                a[y0:y1, x0:x1] = np.where(m, sh, a[y0:y1, x0:x1])
    return a


def sky(cam, kind='gold', sun=None, drift=0., stars=False, clouds=True, lift=0., sunr=3.2, seed=3):
    """sun: (azimuth, elevation) in degrees, azimuth 0 looks along -z."""
    cols, cl, sc = SKIES[kind]; c = cam
    X, Y = np.meshgrid((np.arange(W) + .5 + c[15] - W / 2) / (H / 2) * c[12], (H / 2 - np.arange(H) - .5 + c[16]) / (H / 2) * c[12])
    if c[13]: X, Y = X / c[12] * .35, Y / c[12] * .35
    d = c[9:12] + X[..., None] * c[3:6] + Y[..., None] * c[6:9]; d /= np.linalg.norm(d, axis=-1, keepdims=True)
    el = np.degrees(np.arcsin(d[..., 1])) + lift; az = np.degrees(np.arctan2(d[..., 0], -d[..., 2]))
    C = np.array([hexc(h) for h in cols]); C = np.stack([np.interp(np.linspace(0, 5, 14), range(6), C[:, i]) for i in range(3)], 1)
    q = np.clip(np.floor(np.clip(el, 0, 90) ** .8 / 90 ** .8 * 22 + BT * .7 + .5), 0, 13).astype(int); im = C[q]
    if stars:
        i, j = np.floor(az * 2.4).astype(int), np.floor(el * 2.4).astype(int)
        v = np.sin(i * 127.1 + j * 311.7) * 43758.5453; v -= np.floor(v)
        cx, cy = az * 2.4 - i, el * 2.4 - j
        im = np.where(((v > .93) & (abs(cx - .5) < .12) & (abs(cy - .5) < .12) & (el > 6))[..., None], hexc("#cfd8ff"), im)
    if sun is not None:
        se, sa = math.radians(sun[1]), math.radians(sun[0])
        sd = np.array([math.sin(sa) * math.cos(se), math.sin(se), -math.cos(sa) * math.cos(se)])
        a = np.degrees(np.arccos(np.clip(d @ sd, -1, 1)))
        halo = np.clip(np.floor((1 - a / (sunr * 5)) * 4 + BT * .8), 0, 4)[..., None] / 4
        im = im + (hexc(sc) - im) * halo * .55; im = np.where((a < sunr)[..., None], hexc(sc), im)
    if clouds:
        S = cloudsheet(seed); y = np.clip((S.shape[0] - el * PPD).astype(int), 0, S.shape[0] - 1); x = np.floor((az + 180 + drift) * PPD).astype(int) % S.shape[1]
        s = np.where(el > 0, S[y, x], 0)
        for k in (1, 2, 3): im = np.where((s == k)[..., None], hexc(cl[k - 1]), im)
    return im


@functools.lru_cache(None)
def _font(cap):
    for s in range(6, 200):
        F = ImageFont.truetype(FONT, s); b = F.getbbox('H')
        if b[3] - b[1] >= cap: return F, b[1]


@functools.lru_cache(None)
def glyph(ch, cap):
    F, top = _font(cap); w = max(2, math.ceil(F.getlength(ch))) + 4
    im = Image.new('L', (w, int(cap * 1.5) + 6), 0); d = ImageDraw.Draw(im); d.fontmode = '1'
    d.text((2, 3 - top), ch, font=F, fill=255)
    return np.array(im) > 0


def width(text, cap, track=1):
    return sum(int(round(_font(cap)[0].getlength(c))) + track for c in text) - track


def fit(text, cap, maxw=184):
    while width(text, cap) + 6 > maxw: cap -= 1
    return cap


def sdf(text, cap=40, track=2):
    """Distance picture of a word for lettering that stands in the world."""
    w = width(text, cap, track); a = np.zeros((int(cap * 1.7), w + 16), bool); x = 8
    for c in text:
        g = glyph(c, cap); y = int(cap * .2); h, gw = g.shape
        x0 = x - 2; a[y:y + h, x0:x0 + gw] |= g[:a.shape[0] - y, :a.shape[1] - x0]
        x += int(round(_font(cap)[0].getlength(c))) + track
    return np.where(a, -ndi.distance_transform_edt(a) + .5, ndi.distance_transform_edt(~a) - .5).clip(-6, 9)


def word(im, text, cx, top, cap, ramp=15, t=99, mode='slam', out=None, depth=3, dep=None, z=None, heat=None, wave=0, clock=0, face=(3, 7), ink="#170a26"):
    """Poster lettering: lit from above, thick dark side, outline. t: frames since it arrived. z: things nearer than z cover it."""
    if t < 0 or (out is not None and t >= out): return im
    w = width(text, cap); x = int(round(cx - w / 2)); im = im.copy(); mask_all = np.zeros((H, W), bool); col = np.zeros((H, W, 3))
    face_m = np.zeros((H, W), bool)
    for n, ch in enumerate(text):
        adv = int(round(_font(cap)[0].getlength(ch))) + 1; tt = t - n * (.7 if mode in ('drop', 'rise', 'hop') else 0)
        dx = dy = 0; g = glyph(ch, cap)
        if ch != ' ' and tt >= 0:
            if mode == 'slam' and tt < 4:
                k = min([1.22, 1.1, .94, 1.03][int(tt)], 186 / (w + 4)); c2 = max(4, int(cap * k)); g = glyph(ch, c2)
                dx = int((x + adv / 2 - cx) * (k - 1) - (c2 - cap) * .3); dy = -(c2 - cap) // 2
            elif mode == 'drop': dy = int([-34, -20, -8, 2, 3, 1][int(tt)]) if tt < 6 else 0
            elif mode == 'rise': dy = int([30, 18, 8, -4, -3, -1][int(tt)]) if tt < 6 else 0
            elif mode == 'hop': dy = int([10, 2, -5, -6, -4, -1][int(tt)]) if tt < 6 else 0
            if wave: dy += int(round(math.sin(clock * .35 - n * .8) * wave))
            ys, xs = np.nonzero(g); ys = ys + top - 3 + dy; xs = xs + x - 2 + dx
            ok = (ys >= 0) & (ys < H) & (xs >= 0) & (xs < W); ys, xs = ys[ok], xs[ok]
            face_m[ys, xs] = True
        x += adv
    if not face_m.any(): return im
    body = face_m.copy()
    for k in range(1, depth + 1): body |= np.roll(face_m, (k, 0), (0, 1))
    outl = ndi.binary_dilation(body, np.ones((3, 3))); outl = ndi.binary_dilation(outl)
    yy = (np.arange(H)[:, None] - top) / cap
    C = R[ramp] if not isinstance(ramp, np.ndarray) else ramp
    lo, hi = face
    q = np.clip(np.floor(hi - (hi - lo) * np.clip(yy, 0, 1) + BT * .9 + .3), 0, 7).astype(int); q = np.broadcast_to(q, (H, W)).copy()
    q[face_m & ~np.roll(face_m, 1, 0)] = 7; q[face_m & ~np.roll(face_m, -1, 0)] = max(lo - 1, 1)
    fc = C[q]
    if heat is not None:   # cold metal turns to glowing metal from below
        f = yy > 1 - heat * 1.15 + .04 * np.sin(np.arange(W) * .6 + clock * .7)[None]
        fc = np.where(f[..., None], fc, R[16][np.clip(q - 1, 0, 6)] * .75)
    vis = np.ones((H, W), bool) if dep is None or z is None else dep > z
    for m, c in ((outl, hexc(ink)), (body, C[1]), (face_m, fc)):
        im = np.where((m & vis)[..., None], c, im)
    return im


def project(cam, p):
    v = np.asarray(p, float) - cam[:3]; z = v @ cam[9:12]
    k = cam[12] * (1 if cam[13] else np.maximum(z, 1e-3))
    return v @ cam[3:6] / k * H / 2 + W / 2 - cam[15], H / 2 - v @ cam[6:9] / k * H / 2 + cam[16], z


def dots(im, cam, P, size, cols, dep=None):
    """Square particles at world points. size in world units, at least one pixel."""
    x, y, z = project(cam, P); im = im.copy(); size = np.broadcast_to(size, z.shape); cols = np.broadcast_to(cols, (len(z), 3))
    for i in np.argsort(-z):
        if z[i] < .15 or size[i] <= 0: continue
        s = max(1, int(round(size[i] / (cam[12] * (1 if cam[13] else z[i])) * H / 2))); a, b = int(x[i] - s / 2), int(y[i] - s / 2)
        if a + s <= 0 or b + s <= 0 or a >= W or b >= H: continue
        sl = np.s_[max(0, b):b + s, max(0, a):a + s]
        im[sl] = cols[i] if dep is None else np.where((dep[sl] > z[i])[..., None], cols[i], im[sl])
    return im


def rain(im, f, n=70, col=(150, 205, 215), slant=.18, speed=26, length=11, seed=1, amt=.55):
    g = np.random.default_rng(seed); im = im.copy(); x0, y0, v = g.uniform(0, W + 80, n), g.uniform(0, H, n), g.uniform(.7, 1.3, n)
    for i in range(n):
        y = (y0[i] + f * speed * v[i]) % (H + 40) - 20; x = x0[i] - y * slant - 10
        for k in range(int(length * v[i])):
            a, b = int(y - k), int(x + k * slant)
            if 0 <= a < H and 0 <= b < W: im[a, b] = im[a, b] * (1 - amt) + np.array(col) * amt
    return im


def finish(im, emi=None, f=0, vig=.28, bloom=.5):
    """To full size: exact five by five pixels, a soft glow of the lights on top, darker corners."""
    import cv2
    big = np.repeat(np.repeat(im, 5, 0), 5, 1).astype(np.float32)
    l = im.max(-1); src = np.clip((l - 205) / 50, 0, 1)[..., None] * im
    if emi is not None: src = np.maximum(src * .35, im * (emi >= 1)[..., None])
    g = cv2.GaussianBlur(src.astype(np.float32), (0, 0), 3.2) + .7 * cv2.GaussianBlur(src.astype(np.float32), (0, 0), 11)
    g = cv2.resize(g, (W * 5, H * 5), interpolation=cv2.INTER_CUBIC)
    big = big + g * bloom * (1 - big / 255)
    y, x = np.mgrid[0:H * 5, 0:W * 5].astype(np.float32); r = ((x / (W * 5) - .5) / .62) ** 2 + ((y / (H * 5) - .5) / .66) ** 2
    big *= (1 - vig * np.clip(r - .45, 0, 1))[..., None]
    return np.clip(big + .5, 0, 255).astype(np.uint8)
