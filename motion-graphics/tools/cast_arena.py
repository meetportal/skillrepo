"""A finished place: a cue-sport final at night. A nine-foot table with blue cloth, walnut and brass on a stage, softboxes above, two lit
pockets at the far end, crowd on three sides, LED boards around the ring and a big screen over the table.
The cloth is z = 0, the hall floor z = -0.80. x across, y along; the player stands at y < 0, the two goals are at y > 0."""
import math

import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw

import cast_places as cp
import cast_sim as cs

FLOOR = -0.80
CLOTH = (0.012, 0.085, 0.20)


def table(S, bad=0, good=1, cloth=CLOTH):
    T = cs.Table(); X, Y = T.w / 2, T.l / 2; c, s, j = T.cut
    clothm = S.surface("polar_fleece", 0.16, tint=tuple(4.0 * q for q in cloth), sat=0.0, rough=0.92, bump=0.35, sheen=0.35)
    wood = S.surface("black_walnut_veneer_02", 0.9, tint=(0.40, 0.25, 0.17), rough=0.34, bump=0.05, coat=0.7, turn=math.pi / 2)
    brass = S.mat("brass", (0.72, 0.46, 0.18), 0.24, 1.0); leather = S.surface("brown_leather", 0.25, tint=(0.18, 0.16, 0.16), rough=0.5, bump=0.4)
    W = 0.135                                              # width of rail and cushion together
    ox, oy = X + W, Y + W; r = 0.066 + 0.004
    # the bed with its six holes
    holes = [cp.arc(px, py, r, 0, -2 * math.pi, 60)[:-1] for px, py in T.pockets]
    big = [(-ox + .02, -oy + .02), (ox - .02, -oy + .02), (ox - .02, oy - .02), (-ox + .02, oy - .02)]
    S.shape("bed", [big] + holes, -0.045, 0.0, clothm, 0.004)
    # cushions: noses 0.037 high, ends cut along the jaws, corners rounded
    def cushion(name, a, b, da, db, n):
        """nose from a to b, the ends run back along da, db; n = outward normal"""
        a, b, da, db, n = (np.array(q, float) for q in (a, b, da, db, n)); d = 0.05
        pts = [a + da * d, *rounded(a, da, b - a), *rounded(b, a - b, db), b + db * d]
        return S.shape(name, [[tuple(p) for p in pts]], 0.014, 0.041, clothm, 0.0085, 4)
    def rounded(p, din, dout, q=0.013):
        din, dout = din / np.linalg.norm(din), dout / np.linalg.norm(dout); a, b = p + din * q, p + dout * q
        return [(1 - t) ** 2 * a + 2 * t * (1 - t) * p + t * t * b for t in np.linspace(0, 1, 7)]
    k = 1.0
    for sy in (-1, 1):
        cushion(f"cush_s{sy}", (-X + c, sy * Y), (X - c, sy * Y), (-1.15 * k, sy), (1.15 * k, sy), (0, sy))
    for sx in (-1, 1):
        for sy in (-1, 1):
            cushion(f"cush_l{sx}{sy}", (sx * X, sy * s), (sx * X, sy * (Y - c)), (sx, -sy * 0.25), (sx, sy * 1.15), (sx, 0))
    # the wooden rail: outer outline, inner outline behind the cushions with a bite for every pocket
    R0 = 0.05; out = []
    for (cx, cy), a in zip(((ox - R0, oy - R0), (-ox + R0, oy - R0), (-ox + R0, -oy + R0), (ox - R0, -oy + R0)), (0, .5, 1, 1.5)):
        out += cp.arc(cx, cy, R0, a * math.pi, (a + .5) * math.pi, 10)
    ix, iy, q = X + 0.047, Y + 0.047, 0.074
    g = 2400; gx, gy = np.meshgrid(np.linspace(-ox, ox, g // 2), np.linspace(-oy, oy, g))
    import cv2
    inside = ((np.abs(gx) < ix) & (np.abs(gy) < iy))
    for px, py in T.pockets: inside |= (gx - px) ** 2 + (gy - py) ** 2 < q * q
    ct, _ = cv2.findContours(inside.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); p = max(ct, key=len)[:, 0].astype(float)
    from scipy.ndimage import gaussian_filter1d
    p = np.stack([gaussian_filter1d(p[:, 0], 5, mode="wrap"), gaussian_filter1d(p[:, 1], 5, mode="wrap")], 1)[::6]
    inner = [(-ox + u * 2 * ox / (g // 2 - 1), -oy + v * 2 * oy / (g - 1)) for u, v in p]
    S.shape("rail", [out, inner], -0.02, 0.0455, wood, 0.006, 4)
    S.shape("apron", [[(x * 0.985, y * 0.992) for x, y in out], [(x * 0.955, y * 0.977) for x, y in out][::-1]], -0.24, -0.021, wood, 0.004)
    S.box("body", (2 * ox - 0.2, 2 * oy - 0.2, 0.18), (0, 0, -0.16), S.mat("dark", (0.01, 0.01, 0.012), 0.6))
    for sx in (-1, 1):
        for sy in (-1, 0, 1):
            S.lathe(f"leg{sx}{sy}", [(0.055, 0), (0.06, 0.02), (0.045, 0.06), (0.05, 0.3), (0.075, 0.5), (0.085, 0.56), (0.085, 0.6)], wood, (sx * (ox - 0.16), sy * (oy - 0.22), FLOOR), 40)
        for i in range(1, 8):                              # sights
            if i != 4: S.lathe(f"sight{sx}{i}", [(0.0001, 0.0008), (0.0045, 0.0006), (0.005, -0.001)][::-1], brass, (sx * (X + 0.095), -Y + i * T.l / 8, 0.0455), 24)
    for sy in (-1, 1):
        for i in range(1, 4): S.lathe(f"sighte{sy}{i}", [(0.0001, 0.0008), (0.0045, 0.0006), (0.005, -0.001)][::-1], brass, (-X + i * T.w / 4, sy * (Y + 0.095), 0.0455), 24)
    # pockets: leather cup, brass ring on the rail, a ring of light under the lip
    for n, (px, py) in enumerate(T.pockets):
        name = {bad: "bad", good: "good"}.get(n, "plain")
        S.lathe(f"cup{n}", [(0.069, -0.004), (0.069, -0.05), (0.064, -0.10), (0.045, -0.135), (0.001, -0.142)], leather, (px, py, 0), 64)
        a = math.atan2(py, px) if n < 4 else (math.pi if px < 0 else 0); sw = 1.95 if n < 4 else 1.35
        ro, ri = 0.090, 0.0735
        S.shape(f"ring{n}", [cp.arc(px, py, ro, a - sw, a + sw, 60) + cp.arc(px, py, ri, a + sw, a - sw, 60)], 0.040, 0.0495, brass, 0.0025, 4)
        em = S.emit(f"{name}.{n}", (1, 1, 1), 60 if name != "plain" else 1.0)
        S.shape(f"glow{n}", [cp.arc(px, py, 0.0735, a - 1.9 * sw / 1.95, a + 1.9 * sw / 1.95, 60) + cp.arc(px, py, 0.0705, a + 1.9 * sw / 1.95, a - 1.9 * sw / 1.95, 60)], 0.030, 0.0385, em, 0.0)
        S.shape(f"wall{n}", [cp.arc(px, py, 0.0742, a - sw, a + sw, 60) + cp.arc(px, py, 0.0728, a + sw, a - sw, 60)], -0.02, 0.042, leather, 0.0)
        if name != "plain":                                # light inside the cup, so the hole itself glows
            S.shape(f"inner{n}", [cp.arc(px, py, 0.0688, 0, 2 * math.pi, 60)[:-1], cp.arc(px, py, 0.0672, 0, -2 * math.pi, 60)[:-1]], -0.062, -0.050, em, 0.0)
    return T


def ball_picture(kind, sender=None, colour=(196, 34, 22)):
    """equirect 4096 x 2048. The mark on one side (x+), on the other (x-) the sender: two lines of type that can fill the screen"""
    W, H = 4096, 2048; ivory, ink = (236, 226, 204), (20, 34, 66)
    im = Image.new("RGBA", (W, H), (*(ivory if kind == "email" else (196, 40, 24)), 255)); d = ImageDraw.Draw(im)
    for x in (0, W // 2, W):                               # x+ at the middle, x- at the edge
        if kind == "email":
            if x == W // 2 or not sender:
                e = cp.envelope(1000, ink, ivory, colour); cp.paste_safe(im, e, x, H / 2)
            else:
                for i, t in enumerate(sender):
                    t = cp.write(t, 460, colour, space=4); k = min(1.0, 1010 / t.width); t = t.resize((int(t.width * k), int(t.height * min(1, k * 1.15)))); cp.paste_safe(im, t, x, H / 2 + (-215 if i == 0 else 215))
        else:
            r = 520; d.ellipse((x - r, H / 2 - r, x + r, H / 2 + r), fill=(*ivory, 255))
            d.rounded_rectangle((x - 190, H / 2 - 330, x + 190, H / 2 + 120), 24, fill=(*ink, 255))
            for i, w in enumerate((250, 250, 160)): d.rounded_rectangle((x - 125, H / 2 - 260 + i * 95, x - 125 + w, H / 2 - 222 + i * 95), 12, fill=(*ivory, 255))
            t = cp.write("INVOICE", 210, ink); cp.paste_safe(im, t, x, H / 2 + 260)
    if kind == "email":
        for x in (W // 4, 3 * W // 4): d.rectangle((x - 30, 0, x + 30, H), fill=(*colour, 255))
    return im


def _paste_safe(im, part, cx, cy):
    x, y = int(cx - part.width / 2), int(cy - part.height / 2); l, r = max(0, -x), min(part.width, im.width - x)
    if r > l: im.alpha_composite(part.crop((l, 0, r, part.height)), (x + l, y))
cp.paste_safe = _paste_safe


def cue_picture(text="COLD EMAIL FINAL", maker="MAILINFRA", band=(16, 26, 58), ink=(232, 190, 110)):
    """a cue unrolled: length left (tip) to right (butt), round it top to bottom. 1.47 m, chalked tip, ferrule, maple, inlaid butt"""
    L, W, H = 1.47, 6144, 384; px = W / L; wood = np.asarray(Image.open(cp.ASSETS / "tex/white_maple_veneer_diff.jpg").convert("RGB").rotate(0).resize((2048, 384)), np.float32)
    a = np.tile(wood, (1, 3, 1))[:, :W] * np.array([.98, .90, .74]); im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert("RGBA"); d = ImageDraw.Draw(im); R = lambda x0, x1, c: d.rectangle((x0 * px, 0, x1 * px, H), fill=(*c, 255))  # noqa: E731
    R(0, .0085, (58, 122, 214)); R(.0085, .0215, (236, 230, 212)); R(.0215, .0245, (190, 140, 60)); R(.86, 1.47, band); R(1.45, 1.47, (14, 14, 14))
    n = np.random.default_rng(1).integers(-26, 26, (H, int(.0085 * px), 1)); q = np.asarray(im).copy(); q[:, :n.shape[1], :3] = np.clip(q[:, :n.shape[1], :3] + n, 0, 255); im = Image.fromarray(q); d = ImageDraw.Draw(im)
    for x in (.862, .87, 1.15, 1.16, 1.43, 1.44): d.rectangle((x * px, 0, x * px + 9, H), fill=(*ink, 255))
    for s, x0, x1 in ((maker, .05, .20), (text, .88, 1.14), (maker, 1.17, 1.42)):
        for cy in (0, H / 2, H):
            t = cp.write(s, 100, ink if x0 > .5 else (30, 40, 70), space=8); k = min(1, (x1 - x0) * px / t.width); t = t.resize((int(t.width * k), int(t.height * k)), Image.LANCZOS); cp.paste_safe2(im, t, (x0 + x1) / 2 * px, cy)
    return im


def _paste_safe2(im, part, cx, cy):
    x, y = int(cx - part.width / 2), int(cy - part.height / 2); t, b = max(0, -y), min(part.height, im.height - y)
    if b > t: im.alpha_composite(part.crop((0, t, part.width, b)), (max(0, x), y + t))
cp.paste_safe2 = _paste_safe2


