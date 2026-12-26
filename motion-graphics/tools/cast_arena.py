"""A finished place: a cue-sport final at night. A nine-foot table with blue cloth, walnut and brass on a stage, softboxes above, two lit
pockets at the far end, crowd on three sides, LED boards around the ring and a big screen over the table.
The cloth is z = 0, the hall floor z = -0.80. x across, y along; the player stands at y < 0, the two goals are at y > 0."""
import math

import numpy as np
import bpy  # noqa: F401  (first: it brings mathutils)
from PIL import Image, ImageDraw

import cast_places as cp
import cast_sim as cs

FLOOR = -0.80
CLOTH = (0.012, 0.085, 0.20)


def table(S, bad=0, good=1, cloth=CLOTH):
    T = cs.Table(); X, Y = T.w / 2, T.l / 2; c, s, j = T.cut
    clothm = S.surface("polar_fleece", 0.16, tint=tuple(1.9 * q for q in cloth), sat=0.0, rough=0.92, bump=0.35, sheen=0.06)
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
        em = S.emit(f"{name}.{n}", (1, 1, 1), 20 if name != "plain" else 0.6)
        S.shape(f"glow{n}", [cp.arc(px, py, 0.0735, a - 1.9 * sw / 1.95, a + 1.9 * sw / 1.95, 60) + cp.arc(px, py, 0.0705, a + 1.9 * sw / 1.95, a - 1.9 * sw / 1.95, 60)], 0.030, 0.0385, em, 0.0)
        S.shape(f"wall{n}", [cp.arc(px, py, 0.0742, a - sw, a + sw, 60) + cp.arc(px, py, 0.0728, a + sw, a - sw, 60)], -0.02, 0.042, leather, 0.0)
        if name != "plain":                                # light inside the cup, so the hole itself glows
            S.shape(f"inner{n}", [cp.arc(px, py, 0.0688, 0, 2 * math.pi, 60)[:-1], cp.arc(px, py, 0.0672, 0, -2 * math.pi, 60)[:-1]], -0.062, -0.050, em, 0.0)
    return T


def ball_picture(kind, sender=None, colour=(196, 34, 22)):
    """equirect 4096 x 2048. The mark on one side (x+), on the other (x-) the sender: two lines of type that can fill the screen"""
    if kind == "invoice": return around(page())
    W, H = 4096, 2048; ivory, ink = (242, 233, 212), (24, 42, 92)
    im = Image.new("RGBA", (W, H), (*(ivory if kind == "email" else (196, 40, 24)), 255)); d = ImageDraw.Draw(im)
    for x in (0, W // 2, W):                               # x+ at the middle, x- at the edge
        if kind == "email":
            if x == W // 2 or not sender:
                e = cp.envelope(1000, ink, ivory, colour); cp.paste_safe(im, e, x, H / 2)
            else:
                for i, t in enumerate(sender):
                    t = cp.write(t, 460, colour, space=4); k = min(1.0, 1010 / t.width); t = t.resize((int(t.width * k), int(t.height * min(1, k * 1.15)))); cp.paste_safe(im, t, x, H / 2 + (-215 if i == 0 else 215))
    if kind == "email":
        for x in (W // 4, 3 * W // 4): d.rectangle((x - 30, 0, x + 30, H), fill=(*colour, 255))
    return im


def page(ink=(24, 42, 92), paper=(242, 233, 212), stamp=(222, 40, 24)):
    """an invoice as a mark: a page with a folded corner, lines and a sum in a box"""
    im = Image.new("RGBA", (800, 800), (*paper, 255)); d = ImageDraw.Draw(im)
    d.polygon([(190, 90), (500, 90), (630, 220), (630, 710), (190, 710)], fill=(*ink, 255)); d.polygon([(500, 90), (500, 220), (630, 220)], fill=(*stamp, 255))
    for y, x1 in ((290, 550), (370, 550), (450, 430)): d.rounded_rectangle((265, y, x1, y + 34), 16, fill=(*paper, 255))
    d.rounded_rectangle((400, 560, 560, 640), 16, fill=(*stamp, 255)); return im


def around(mark, W=3072):
    """the same flat mark on six sides of a ball, so one is always in sight"""
    H = W // 2; u, v = np.meshgrid((np.arange(W) + .5) / W, (np.arange(H) + .5) / H); lon, lat = (u - .5) * 2 * np.pi, (.5 - v) * np.pi
    D = np.stack([np.cos(lat) * np.cos(lon), np.cos(lat) * np.sin(lon), np.sin(lat)], -1); a = np.abs(D).argmax(-1); s = np.sign(np.take_along_axis(D, a[..., None], -1))[..., 0]; m = np.abs(D).max(-1)
    x = np.where(a == 0, D[..., 1] * s, np.where(a == 1, -D[..., 0] * s, D[..., 1])) / m; y = np.where(a == 2, D[..., 0] * s, D[..., 2]) / m
    k = np.asarray(mark.convert("RGB")); px = ((x * .98 + 1) / 2 * (k.shape[1] - 1)).round().astype(int); py = ((1 - (y * .98 + 1) / 2) * (k.shape[0] - 1)).round().astype(int); return Image.fromarray(k[py, px]).convert("RGBA")


def _paste_safe(im, part, cx, cy):
    x, y = int(cx - part.width / 2), int(cy - part.height / 2); l, r = max(0, -x), min(part.width, im.width - x)
    if r > l: im.alpha_composite(part.crop((l, 0, r, part.height)), (x + l, y))
cp.paste_safe = _paste_safe


def cue_picture(text="COLD EMAIL FINAL", maker="MAILINFRA", band=(16, 26, 58), ink=(232, 190, 110), turned=False):
    """a cue unrolled: length left (tip) to right (butt), round it top to bottom. 1.47 m, chalked tip, ferrule, maple, inlaid butt"""
    L, W, H = 1.47, 6144, 384; px = W / L; wood = np.asarray(Image.open(cp.ASSETS / "tex/white_maple_veneer_diff.jpg").convert("RGB").rotate(0).resize((2048, 384)), np.float32)
    a = np.tile(wood, (1, 3, 1))[:, :W] * np.array([.98, .90, .74]); im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert("RGBA"); d = ImageDraw.Draw(im); R = lambda x0, x1, c: d.rectangle((x0 * px, 0, x1 * px, H), fill=(*c, 255))  # noqa: E731
    R(0, .0085, (58, 122, 214)); R(.0085, .0215, (236, 230, 212)); R(.0215, .0245, (190, 140, 60)); R(.86, 1.47, band); R(1.45, 1.47, (14, 14, 14))
    n = np.random.default_rng(1).integers(-26, 26, (H, int(.0085 * px), 1)); q = np.asarray(im).copy(); q[:, :n.shape[1], :3] = np.clip(q[:, :n.shape[1], :3] + n, 0, 255); im = Image.fromarray(q); d = ImageDraw.Draw(im)
    for x in (.862, .87, 1.15, 1.16, 1.43, 1.44): d.rectangle((x * px, 0, x * px + 9, H), fill=(*ink, 255))
    for s, x0, x1 in ((maker if turned else "", .05, .20), (text, .88, 1.14), (maker, 1.17, 1.42)):
        for cy in (0, H / 2, H) if s else ():
            t = cp.write(s, 100, ink if x0 > .5 else (30, 40, 70), space=8); k = min(1, (x1 - x0) * px / t.width); t = t.resize((int(t.width * k), int(t.height * k)), Image.LANCZOS); cp.paste_safe2(im, t.rotate(180) if turned else t, (x0 + x1) / 2 * px, cy)       # turned: reads from the butt to the tip
    return im


def _paste_safe2(im, part, cx, cy):
    x, y = int(cx - part.width / 2), int(cy - part.height / 2); t, b = max(0, -y), min(part.height, im.height - y)
    if b > t: im.alpha_composite(part.crop((0, t, part.width, b)), (max(0, x), y + t))
cp.paste_safe2 = _paste_safe2




FAR, SIDE = 3.35, 2.75                                     # distance of the ring of boards
PIT, STEP, RISE = 3, 0.86, 0.30                            # rows below the LED band, depth and height of a row


def hall(S, rows=7, crowd=24, seed=4):
    """floor, stands with people in two tiers, LED band between them, boards round the ring, the big screen, lamps, beams"""
    carpet = S.surface("dirty_carpet", 1.1, tint=(0.35, 0.42, 0.6), sat=0.2, gain=0.8, rough=0.95)
    S.box("floor", (40, 40, 0.1), (0, 0, FLOOR - 0.05), carpet)
    dark = S.surface("scuba_suede", 1.3, tint=(0.05, 0.06, 0.085), sat=0.0, rough=0.7); black = S.mat("truss", (0.02, 0.02, 0.022), 0.45, 0.6)
    bx, by, hb, z0 = SIDE, FAR, 0.62, FLOOR + 0.08; board = S.screen("ring", 1.0, None)

    def strip(name, a, b, mat, z0, z1, rep):
        S.quad(name, [(*a, z0), (*b, z0), (*b, z1), (*a, z1)], mat, ((0, 0), (rep, 0), (rep, 1), (0, 1)))
    strip("ring_far", (-bx, by), (bx, by), board, z0, z0 + hb, 1); strip("ring_left", (-bx, -by), (-bx, by), board, z0, z0 + hb, 1.2); strip("ring_right", (bx, by), (bx, -by), board, z0, z0 + hb, 1.2)
    for nm, ln, m in (("f", 2 * bx, (0, by + .06)), ("l", 2 * by, (-bx - .06, 0)), ("r", 2 * by, (bx + .06, 0))):
        S.box("bk_" + nm, (ln if nm == "f" else .1, .1 if nm == "f" else ln, hb + .1), (*m, z0 + hb / 2 - .01), black, 0.006)
    band = S.screen("band", 1.5, (260, 26)); zb = FLOOR + 0.25 + PIT * RISE + 1.30; hbnd = 0.95; db = PIT * STEP + 0.42
    strip("band_f", (-6, by + db), (6, by + db), band, zb, zb + hbnd, 1)
    strip("band_l", (-bx - db, -4.2), (-bx - db, by + db), band, zb, zb + hbnd, .64); strip("band_r", (bx + db, by + db), (bx + db, -4.2), band, zb, zb + hbnd, .64)
    S.box("band_bf", (12.4, .1, hbnd + .16), (0, by + db + .07, zb + hbnd / 2), black)
    for sg in (-1, 1): S.box(f"band_b{sg}", (.1, 11, hbnd + .16), (sg * (bx + db + .07), 1.2, zb + hbnd / 2), black)
    seats = []; chair = S.surface("scuba_suede", 0.8, tint=(0.02, 0.03, 0.06), sat=0.0, rough=0.8)
    for side in ("f", "l", "r"):
        for i in range(rows if side == "f" else rows - 1):
            up = i >= PIT; z = FLOOR + 0.25 + i * RISE + (1.63 if up else 0); d = i * STEP + 0.75 + (0.62 if up else 0); sg = -1 if side == "l" else 1
            half = (bx + 0.6 + 0.55 * i) if side == "f" else by + 0.5
            if side == "f": S.box(f"step{side}{i}", (2 * half, STEP, z - FLOOR), (0, by + d, (z + FLOOR) / 2), dark)
            else: S.box(f"step{side}{i}", (STEP, 2 * half, z - FLOOR), (sg * (bx + d), 0, (z + FLOOR) / 2), dark)
            for q in range(int(2 * half / 0.58)):
                u = -half + 0.29 + q * 0.58 + (0.29 if i % 2 else 0)
                if u > half - .2: continue
                if side == "f": seats.append((u, by + d + 0.05, z, -u * 0.05)); back = (u, by + d + .33, z + .55)
                else: seats.append((sg * (bx + d + .05), u, z, sg * -math.pi / 2)); back = (sg * (bx + d + .33), u, z + .55)
                S.box(f"seat{side}{i}{q}", (0.46, .05, .5) if side == "f" else (.05, .46, .5), back, chair)
    for i in range(4):                                     # the stand behind the player, seen from the far side
        z = FLOOR + 0.25 + i * RISE; y = -7.6 - i * STEP; S.box(f"stepn{i}", (13, STEP, z - FLOOR), (0, y, (z + FLOOR) / 2), dark)
        for q in range(20):
            x = -5.8 + q * .61 + (.3 if i % 2 else 0); seats.append((x, y, z, math.pi)); S.box(f"seatn{i}{q}", (.46, .05, .5), (x, y - .28, z + .55), chair)
    strip("ring_near", (5.6, -6.9), (-5.6, -6.9), board, z0, z0 + hb, 2); strip("band_n", (6.4, -11.2), (-6.4, -11.2), band, 1.3, 2.35, 1); S.box("wall_n", (24, .3, 9), (0, -11.5, 2.4), dark)
    if crowd:
        S.crowd([s for s in seats if s[1] > -2.6 or s[1] < -6], crowd, seed=seed)
        S.groups["fans"] = [f["o"] for f in S.fans]; S.groups["fans_far"] = [f["o"] for f in S.fans if f["at"][1] > by]; S.groups["fans_low"] = [f["o"] for f in S.fans if by < f["at"][1] < by + 2.2 and f["at"][2] < 1]; S.groups["fans_pit"] = [f["o"] for f in S.fans if f["at"][1] > by and f["at"][2] < 1]
    S.box("wall", (24, .3, 9), (0, by + rows * STEP + 2.0, 2.4), S.mat("wall", (0.012, 0.014, 0.02), 0.8))
    cube = S.screen("big", 1.1, None); w, h, zc, yc = 2.7, 2.1, 3.35, 0.75
    S.quad("big_front", [(-w / 2, yc, zc - h / 2), (w / 2, yc, zc - h / 2), (w / 2, yc, zc + h / 2), (-w / 2, yc, zc + h / 2)], cube)
    S.quad("big_back", [(w / 2, yc + w, zc - h / 2), (-w / 2, yc + w, zc - h / 2), (-w / 2, yc + w, zc + h / 2), (w / 2, yc + w, zc + h / 2)], cube)
    for sg in (-1, 1):
        a, b = (0, w) if sg > 0 else (w, 0); S.quad(f"big_side{sg}", [(sg * w / 2, yc + a, zc - h / 2), (sg * w / 2, yc + b, zc - h / 2), (sg * w / 2, yc + b, zc + h / 2), (sg * w / 2, yc + a, zc + h / 2)], cube)
        for e in (0, w): S.box(f"cable{sg}{e}", (.03, .03, 4), (sg * (w / 2 - .1), yc + e, zc + h / 2 + 2), black)
    S.box("big_box", (w - .02, w - .02, h - .02), (0, yc + w / 2, zc), black)
    for z in (zc - h / 2 - .035, zc + h / 2 + .035): S.box(f"big_rim{z:.1f}", (w + .1, w + .1, .07), (0, yc + w / 2, z), black, 0.01)
    # lamps: two long softboxes beside the screen are the key, cool rims from behind, a wash on the crowd
    for sg in (-1, 1):
        S.box(f"box{sg}", (.62, 3.0, .12), (sg * 0.98, -0.1, 2.28), black, .01)
        S.quad(f"soft{sg}", [(sg * 0.98 - .28, -1.55, 2.215), (sg * 0.98 - .28, 1.35, 2.215), (sg * 0.98 + .28, 1.35, 2.215), (sg * 0.98 + .28, -1.55, 2.215)], S.emit(f"key.{sg}", (1, 0.90, 0.76), 3.4))
        S.lamp(f"rim.{sg}", (sg * 2.4, 3.0, 2.7), (0, 0, 0), (.5, .5), 26, (0.62, 0.78, 1.0), 1.2)
        S.lamp(f"crowd.{sg}", (sg * 3.0, 0.5, 5.2), (sg * 1.2, by + 2.8, .3), (1.6, 1.6), 60, (0.45, 0.6, 1.0), 2.2); S.lamp(f"crowdl.{sg}", (0, 0, 5.4), (sg * (bx + 2.6), 0, 0.4), (1.6, 1.6), 45, (0.45, 0.6, 1.0), 2.2)
    S.lamp("crowdl.n", (0, -4.5, 5.4), (0, -9, 0.4), (1.6, 1.6), 45, (0.45, 0.6, 1.0), 2.2)
    for i, x in enumerate((-4.2, -2.1, 2.1, 4.2)):
        S.beam(f"beam.{i}", (x, by + 4.6, 6.2), (x * 0.35, by - 1.2, FLOOR), 0.10, 0.85, (0.6, 0.78, 1.0), 0.05)
        S.quad(f"flood{i}", [(x - .16, by + 4.6, 6.1), (x + .16, by + 4.6, 6.1), (x + .16, by + 4.5, 6.4), (x - .16, by + 4.5, 6.4)], S.emit(f"flood.{i}", (0.8, 0.9, 1.0), 40))
