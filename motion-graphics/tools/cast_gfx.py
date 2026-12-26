"""Broadcast graphics of our own channel, drawn over the finished picture in display colours: chip, slab, tag on an object, warm-up meter,
telestrator lines and rings that lie on the cloth, replay wipe. Everything comes from film.json "graphics": each has "kind", "at", "until".

chip  {text, tone}                     small state sign at the top left (LIVE, REPLAY)
slab  {text | [line, line], tone, y, size, x, align}   big type on a solid bar that opens from one edge
tag   {text, tone, on: object name | [x,y,z], dx, dy, size}   a name with a leader line glued to a thing in the world
meter {text, tone, y, steps: [moments]}   bars that rise one by one
line  {points: [[x,y,z]...], secs, dash, arrow, width}   telestrator stroke in the world
ring  {on, r, secs}                    telestrator ring around a thing in the world
wipe  {secs, tone, text}               the replay stinger; "at" is the cut under it"""
import functools
import math

import cv2
import numpy as np
from PIL import Image, ImageDraw

from cast_core import ROOT, H, W, ease

TONES = {"bad": ((226, 24, 20), (255, 255, 255)), "good": ((0, 146, 70), (255, 255, 255)), "calm": ((12, 34, 110), (255, 255, 255)), "light": ((248, 247, 242), (10, 18, 44)),
         "pen": ((255, 214, 30), (10, 18, 44)), "dark": ((8, 12, 28), (255, 255, 255))}
FONT = str(ROOT / "studio/public/fonts/BarlowCondensed-ExtraBold.ttf")


@functools.lru_cache(400)
def word(text, px, colour, space=0):
    """type whose CAPITALS are px high -> RGBA array, tight"""
    from PIL import ImageFont
    s = 2; f = ImageFont.truetype(FONT, 1000); cap = f.getbbox("H"); size = px * s * 1000 / (cap[3] - cap[1]); f = ImageFont.truetype(FONT, int(size))
    w = sum(f.getlength(c) + space * s for c in text); im = Image.new("RGBA", (int(w + size), int(size * 1.7)), (*colour, 0)); d = ImageDraw.Draw(im); x = size * .3
    for c in text: d.text((x, size * .2), c, font=f, fill=(*colour, 255)); x += f.getlength(c) + space * s
    im = im.crop(im.getchannel("A").getbbox()); return np.asarray(im.resize((max(1, im.width // s), max(1, im.height // s)), Image.LANCZOS)).astype(np.float32) / 255


def over(img, rgba, x, y, a=1.0):
    """rgba picture on img (float rgb) at a sub-pixel place"""
    fx, fy = x - math.floor(x), y - math.floor(y); x, y = math.floor(x), math.floor(y); h, w = rgba.shape[:2]
    if fx > .01 or fy > .01:
        p = np.zeros((h + 1, w + 1, 4), np.float32); p[:h, :w] = rgba; p[..., :3] *= p[..., 3:]; p = cv2.warpAffine(p, np.float32([[1, 0, fx], [0, 1, fy]]), (w + 1, h + 1)); h, w = h + 1, w + 1
        rgb, al = p[..., :3], p[..., 3:]
    else: rgb, al = rgba[..., :3] * rgba[..., 3:], rgba[..., 3:]
    x0, y0, x1, y1 = max(0, x), max(0, y), min(img.shape[1], x + w), min(img.shape[0], y + h)
    if x1 <= x0 or y1 <= y0: return
    s = (slice(y0 - y, y1 - y), slice(x0 - x, x1 - x)); q = img[y0:y1, x0:x1]; q *= 1 - al[s] * a; q += rgb[s] * a


def poly(img, pts, colour, a=1.0):
    """anti-aliased filled polygon"""
    pts = np.asarray(pts, float); x0, y0 = np.maximum(np.floor(pts.min(0)).astype(int) - 2, 0); x1, y1 = np.minimum(np.ceil(pts.max(0)).astype(int) + 2, (img.shape[1], img.shape[0]))
    if x1 <= x0 or y1 <= y0: return
    m = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(m, [np.round((pts - (x0, y0)) * 256).astype(np.int32)], 255, cv2.LINE_AA, 8)
    k = m[..., None].astype(np.float32) / 255 * a; q = img[y0:y1, x0:x1]; q *= 1 - k; q += np.array(colour, np.float32) / 255 * k


def shade(img, x0, y0, x1, y1, soft=26, a=.45):
    """the soft dark a panel throws on the picture, so it never floats"""
    p = soft * 2; X0, Y0, X1, Y1 = max(0, int(x0 - p)), max(0, int(y0 - p)), min(W, int(x1 + p)), min(H, int(y1 + p))
    if X1 <= X0 or Y1 <= Y0: return
    m = np.zeros((Y1 - Y0, X1 - X0), np.float32); m[max(0, int(y0 + 8 - Y0)):max(0, int(y1 + 12 - Y0)), max(0, int(x0 - X0)):max(0, int(x1 - X0))] = a
    img[Y0:Y1, X0:X1] *= 1 - cv2.GaussianBlur(m, (0, 0), soft * .7)[..., None]


def life(film, g, t):
    a, b = film.t(g["at"]), film.t(g["until"]) if "until" in g else 1e9
    return t - a, b - t


def slab(img, film, g, t):
    a, b = life(film, g, t); bg, ink = TONES[g.get("tone", "calm")]; lines = g["text"] if isinstance(g["text"], list) else [g["text"]]; px = g.get("size", 200)
    ws = [word(l, px, ink, g.get("space", 3)) for l in lines]; px_w = max(w.shape[1] for w in ws)
    if px_w > 850: k = 850 / px_w; px = int(px * k); ws = [word(l, px, ink, g.get("space", 3)) for l in lines]
    pad, y = int(px * .24), g.get("y", 1290)               # y = lower edge
    for i, w in reversed(list(enumerate(ws))):
        h = px + 2 * pad; d = .07 * i; u = ease((a - d) / .24, "out"); v = 1 - ease((.14 - b) / .14, "in") if b < .14 else 1
        ww = w.shape[1] + 2 * pad; x = g.get("x", 70) if g.get("align", "left") == "left" else (W - ww) / 2 if g["align"] == "centre" else 1010 - ww
        y0 = y - h * (len(ws) - i) - 10 * (len(ws) - 1 - i); r = x + ww * u; l = x + ww * (1 - v)
        if r - l < 4: continue
        shade(img, l, y0, r, y0 + h, a=.4); poly(img, [(l, y0), (r, y0), (r, y0 + h), (l, y0 + h)], bg)
        # a highlight runs over the bar once
        s = x + ww * ((a - d - .1) / .5); 
        if x < s < x + ww + 120: poly(img, [(min(r, max(l, s - 90)), y0), (min(r, max(l, s)), y0), (min(r, max(l, s - 50)), y0 + h), (min(r, max(l, s - 140)), y0 + h)], (255, 255, 255), .22)
        tx = x + pad - 40 * (1 - ease((a - d - .05) / .3, "out")); c0, c1 = max(0, int(l - tx)), int(min(w.shape[1], r - tx))
        if c1 > c0: over(img, w[:, c0:c1], tx + c0, y0 + pad)


def chip(img, film, g, t):
    a, b = life(film, g, t); bg, ink = TONES[g.get("tone", "bad")]; px = g.get("size", 46); w = word(g["text"], px, ink, 3); k = ease(a / .2, "out") * min(1, max(0, b / .12)); x, y = 70, g.get("y", 282); h = px + 36; ww = w.shape[1] + 88
    shade(img, x, y, x + ww * k, y + h, 14, .3); poly(img, [(x, y), (x + ww * k, y), (x + ww * k, y + h), (x, y + h)], bg)
    if k > .9:
        on = 1 if g.get("still") else .55 + .45 * math.cos(t * 2 * math.pi * .8); c = np.zeros((26, 26, 4), np.float32); c[..., :3] = 1; m = np.zeros((104, 104), np.uint8); cv2.circle(m, (52, 52), 44, 255, -1, cv2.LINE_AA); c[..., 3] = cv2.resize(m, (26, 26), interpolation=cv2.INTER_AREA) / 255; over(img, c, x + 22, y + h / 2 - 13, on); over(img, w, x + 62, y + 18)


def where(film, g, t, cam, place):
    p = place(g["on"], t) if isinstance(g["on"], str) else np.array(g["on"], float); q = cam.px(p + np.array(g.get("up", (0, 0, 0))))[0]; return q


def tag(img, film, g, t, cam, place):
    a, b = life(film, g, t); x, y, d = where(film, g, t, cam, place); bg, ink = TONES[g.get("tone", "light")]; px = g.get("size", 90); w = word(g["text"], px, ink, 3); pad = int(px * .28); u = ease(a / .22, "out")
    ex, ey = x + g.get("dx", 0) * u, y + g.get("dy", -260) * u; ww, h = w.shape[1] + 2 * pad, px + 2 * pad; cx = min(1010 - ww / 2, max(70 + ww / 2, ex)); k = ease((a - .12) / .22, "out"); fade = min(1, max(0, b / .1))
    if fade <= 0: return
    stroke(img, np.array([[x, y], [ex, ey]]), 7, bg, fade); r = 13; poly(img, [(x + r * math.cos(q), y + r * math.sin(q)) for q in np.linspace(0, 6.283, 24)], bg, fade)
    y0 = ey - h if g.get("dy", -260) < 0 else ey; l, r = cx - ww / 2 * k, cx + ww / 2 * k
    if k > .03:
        shade(img, l, y0, r, y0 + h, 18, .35 * fade); poly(img, [(l, y0), (r, y0), (r, y0 + h), (l, y0 + h)], bg, fade)
        c = int(max(0, (ww * (1 - k)) / 2 - pad)); ww2 = w.shape[1] - c
        if ww2 > c: over(img, w[:, c:ww2], cx - w.shape[1] / 2 + c, y0 + pad, fade)


def stroke(img, pts, width, colour, a=1.0, glow=0.0):
    """a round, soft-edged line through pixel points"""
    pts = np.asarray(pts, float); m = np.zeros((H, W), np.uint8); q = np.round(np.clip(pts, -4000, 6000) * 16).astype(np.int32)
    ws = np.broadcast_to(width, len(pts))
    for i in range(len(q) - 1): cv2.line(m, q[i].tolist(), q[i + 1].tolist(), 255, max(1, int(round((ws[i] + ws[i + 1]) / 2))), cv2.LINE_AA, 4)
    ys, xs = np.nonzero(m)
    if not len(ys): return
    p = 40; Y0, Y1, X0, X1 = max(0, ys.min() - p), ys.max() + p, max(0, xs.min() - p), xs.max() + p; k = m[Y0:Y1, X0:X1].astype(np.float32) / 255; c = np.array(colour, np.float32) / 255; s = img[Y0:Y1, X0:X1]
    s *= 1 - (.45 * a * cv2.GaussianBlur(np.roll(k, 7, 0), (0, 0), 7))[..., None]
    if glow: s += c * (glow * a * cv2.GaussianBlur(k, (0, 0), 14))[..., None]
    k = (k * a)[..., None]; s *= 1 - k; s += c * k


def line(img, film, g, t, cam, place):
    a, b = life(film, g, t); u = ease(a / g.get("secs", .5), "soft"); P = np.array(g["points"], float); seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = 90; s = np.linspace(0, seg[-1] * u, max(2, int(n * u) + 2)); Q = np.stack([np.interp(s, seg, P[:, i]) for i in range(3)], 1)
    # a hand draws: tiny slow wander, thicker where slow
    Q[:, 0] += .0022 * np.sin(s * 9 + 1) + .0012 * np.sin(s * 23); q = cam.px(Q); w = g.get("width", .013) * cam.F / np.maximum(q[:, 2], .05); fade = min(1, max(0, b / .12)); c = TONES[g.get("tone", "pen")][0]
    if g.get("dash"):
        L = g["dash"]
        for i in range(int(seg[-1] * u / L) + 1):
            m = (s >= i * L) & (s <= i * L + L * .55)
            if m.sum() > 1: stroke(img, q[m, :2], w[m], c, fade, .10)
    else: stroke(img, q[:, :2], w, c, fade, .10)
    if g.get("arrow", True) and u > .08:
        e, d = Q[-1], Q[-1] - Q[-max(2, min(len(Q), 8))]; d = d / max(np.linalg.norm(d), 1e-9); r = g.get("head", .075); nrm = np.cross(d, [0, 0, 1.0]); A = cam.px([e - d * r + nrm * r * .62, e + d * .012, e - d * r - nrm * r * .62]); stroke(img, A[:, :2], w[-1], c, fade, .10)


def ring(img, film, g, t, cam, place):
    a, b = life(film, g, t); p = place(g["on"], t) if isinstance(g["on"], str) else np.array(g["on"], float); u = ease(a / g.get("secs", .4), "soft"); r = g.get("r", .09); th = np.linspace(-.6, -.6 + 6.7 * u, max(3, int(90 * u) + 2)); wob = 1 + .03 * np.sin(th * 2 + 1) + .02 * th / 6
    Q = np.stack([p[0] + r * wob * np.cos(th), p[1] + r * wob * np.sin(th), np.full(len(th), g.get("z", .002))], 1); q = cam.px(Q); stroke(img, q[:, :2], g.get("width", .011) * cam.F / np.maximum(q[:, 2], .05), TONES[g.get("tone", "pen")][0], min(1, max(0, b / .12)), .10)


def meter(img, film, g, t):
    """a warm-up: the word, under it one bar that fills step by step from orange to green"""
    a, b = life(film, g, t); bg, ink = TONES["dark"]; px = g.get("size", 180); h = px + 210; y, x, w = g.get("y", 1290), 70, 940; u = ease(a / .22, "out"); fade = min(1, max(0, b / .1)); X = x + w * u
    shade(img, x, y - h, X, y, a=.4 * fade); poly(img, [(x, y - h), (X, y - h), (X, y), (x, y)], bg, .94 * fade); st = [film.t(s) for s in g["steps"]]; n = len(st)
    if u < .8: return
    W1 = word(g["text"], px, ink, 5); over(img, W1, x + (w - W1.shape[1]) / 2, y - h + 46, fade); x0, x1, y0, y1 = x + 44, x + w - 44, y - 122, y - 44; poly(img, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], (42, 50, 82), fade)
    k = sum(ease((t - s) / .30, "out") for s in st) / n; c = np.array((255, 150, 40)) * (1 - k) + np.array((30, 215, 110)) * k
    if k > .01: poly(img, [(x0, y0), (x0 + (x1 - x0) * k, y0), (x0 + (x1 - x0) * k, y1), (x0, y1)], c, fade)
    for i in range(1, n): q = x0 + (x1 - x0) * i / n; poly(img, [(q - 4, y0), (q + 4, y0), (q + 4, y1), (q - 4, y1)], bg, fade)


def wipe(img, film, g, t):
    """three slanted bands and our mark cross the picture; the cut hides under the middle one"""
    T = g.get("secs", .62); a = (t - film.t(g["at"])) / T + .5
    if not 0 < a < 1: return
    lean = 420; cols = [TONES["pen"][0], TONES["calm"][0], (8, 14, 40), TONES["calm"][0], (248, 247, 242)]; ws = [90, 260, 1500, 260, 70]; tot = sum(ws); x = -tot - lean + (W + tot + lean * 1.0) * (a + .10 * math.sin(2 * math.pi * a) * .8)
    mid = x + 350 + 750
    for w, c in zip(ws, cols): poly(img, [(x + lean, -5), (x + w + lean, -5), (x + w, H + 5), (x, H + 5)], c); x += w
    m = word(g.get("text", "REPLAY"), 250, (248, 247, 242), 8); over(img, m, mid + lean / 2 - m.shape[1] / 2, 800)


def draw(img, film, t, cam, place):
    cut = film.shot_at(t)["f0"] / 30
    for g in film.d.get("graphics", []):
        k = g["kind"]; A = film.t(g["at"])
        if k != "wipe" and "until" in g and A < cut - .1 and film.t(g["until"]) < cut + .12: continue       # meant to end with the shot: no sliver after the cut
        if k == "wipe": wipe(img, film, g, t); continue
        if not A <= t < (film.t(g["until"]) if "until" in g else 1e9): continue
        if k in ("slab", "chip", "meter"): globals()[k](img, film, g, t)
        else: globals()[k](img, film, g, t, cam, place)
    return img
