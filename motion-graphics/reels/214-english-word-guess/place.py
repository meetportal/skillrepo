"""The letter lock: a cast machine in a wall of letterboxes, an old sorting hall at night. Every sign on it has two sides."""
import math

import numpy as np

import word_core as wc
from word_board import Board, materials
from word_core import R, T

Z = 1.50                 # middle of the slots
FX = -0.115              # front face of the machine
TITLE, DRUM, PLATE = (1.845, 0.245), (1.150, 0.345), (0.845, 0.235)   # middle and height of the turning signs
HW = 0.445               # half width of the opening
DW, DH = 0.32, 0.245     # letterboxes
WALL = 0.16
rnd = np.random.default_rng(4)


def pictures(S):
    import cv2
    from PIL import Image, ImageDraw, ImageFont
    d = wc.OUT / "214"; d.mkdir(exist_ok=True, parents=True); fo = lambda n, s: ImageFont.truetype(str(wc.CACHE / "fonts" / f"{n}.ttf"), s)  # noqa: E731
    linen = cv2.cvtColor(cv2.imread(str(wc.CACHE / "tex/rough_linen_diff_2k.jpg")), cv2.COLOR_BGR2GRAY)[:900, :1300].astype(float); linen = 1 + (linen / linen.mean() - 1) * 0.10
    # envelope, front
    im = Image.new("RGB", (1300, 900), (236, 224, 198)); q = ImageDraw.Draw(im)
    for k in range(0, 1300, 104):
        for y in (0, 868):
            q.polygon([(k, y), (k + 52, y), (k + 26, y + 32), (k - 26, y + 32)], fill=(176, 40, 32) if k // 104 % 2 else (36, 70, 120))
    q.rectangle((1070, 60, 1244, 270), fill=(250, 244, 228)); q.rectangle((1086, 76, 1228, 254), fill=(24, 92, 66)); q.ellipse((1114, 104, 1200, 190), outline=(240, 226, 190), width=9); q.line((1118, 226, 1196, 226), fill=(240, 226, 190), width=10)
    q.text((84, 60), "from:", font=fo("caveat-700", 130), fill=(28, 34, 74)); q.text((80, 318), "a new domain", font=fo("caveat-700", 236), fill=(28, 34, 74), anchor="lm"); q.text((760, 790), "to: your client", font=fo("caveat-700", 96), fill=(28, 34, 74), anchor="lm")

    def ink(im, t, col, name, ang):
        """a rubber stamp with uneven ink"""
        o = im.convert("RGB")
        if t:
            m = Image.new("L", (1500, 420), 0); g = ImageDraw.Draw(m); f = fo("barlow-condensed-700", 236); wd = f.getlength(t); g.rounded_rectangle((750 - wd / 2 - 50, 40, 750 + wd / 2 + 50, 380), 24, outline=255, width=22); g.text((750, 205), t, font=f, fill=255, anchor="mm")
            n = cv2.GaussianBlur(np.random.default_rng(3).random((420, 1500)).astype(np.float32), (0, 0), 5); n = np.clip((n - n.mean()) / n.std() * 0.35 + 0.92, 0.25, 1); m = Image.fromarray((np.asarray(m) * n).astype(np.uint8)).rotate(ang, expand=True, resample=3)
            o.paste(Image.new("RGB", m.size, col), (620 - m.width // 2, 640 - m.height // 2), m)
        a = np.asarray(o).astype(float) * linen[..., None]; cv2.imwrite(str(d / name), np.clip(a, 0, 255).astype(np.uint8)[..., ::-1])
    ink(im, "", None, "envelope.png", 0); ink(im, "UNKNOWN", (186, 22, 16), "envelope_no.png", 9); ink(im, "TRUSTED", (10, 110, 58), "envelope_yes.png", 7)
    # dial
    n = 1600; im = Image.new("RGB", (n, n), (240, 230, 204)); q = ImageDraw.Draw(im); c = n / 2
    def arc(a0, a1, r0, r1, col):
        q.pieslice((c - r1, c - r1, c + r1, c + r1), a0, a1, fill=col); q.ellipse((c - r0, c - r0, c + r0, c + r0), fill=(240, 230, 204))
    arc(180, 240, 560, 700, (206, 190, 150)); im2 = im.copy()
    q.pieslice((c - 700, c - 700, c + 700, c + 700), 180, 235, fill=(214, 168, 62)); q.pieslice((c - 700, c - 700, c + 700, c + 700), 235, 296, fill=(26, 112, 66)); q.pieslice((c - 700, c - 700, c + 700, c + 700), 296, 360, fill=(178, 34, 26)); q.ellipse((c - 560, c - 560, c + 560, c + 560), fill=(240, 230, 204))
    for k in range(25):
        w = math.radians(180 + 7.5 * k); r = 500 if k % 6 == 0 else 525; q.line((c + 555 * math.cos(w), c + 555 * math.sin(w), c + r * math.cos(w), c + r * math.sin(w)), fill=(34, 28, 24), width=14 if k % 6 == 0 else 7)
    def word(t, ang, r, size, col):
        f = fo("barlow-condensed-700", size); wd = f.getlength(t); im3 = Image.new("L", (int(wd) + 40, size + 60), 0); ImageDraw.Draw(im3).text((20, 20), t, font=f, fill=255); im3 = im3.rotate(90 - ang, expand=True, resample=3)
        w = math.radians(ang); x, y = c + r * math.cos(w), c - r * math.sin(w); im.paste(Image.new("RGB", im3.size, col), (int(x - im3.width / 2), int(y - im3.height / 2)), im3)
    word("SLOW", 150, 385, 190, (120, 78, 10)); word("HUMAN", 92, 380, 190, (18, 84, 50)); word("FAST", 30, 385, 190, (170, 26, 20))
    q = ImageDraw.Draw(im); q.text((c, c + 330), "SENDING", font=fo("barlow-condensed-700", 170), fill=(34, 28, 24), anchor="mm"); q.text((c, c + 490), "SPEED", font=fo("barlow-condensed-700", 170), fill=(34, 28, 24), anchor="mm")
    im.save(d / "dial.png"); return d


def build(S):
    d = pictures(S)
    S.mat("brass", (0.80, 0.50, 0.19), 0.30, metal=1, wear=0.5, wear_size=0.09)
    S.mat("brass_hi", (0.92, 0.62, 0.27), 0.20, metal=1, wear=0.2, wear_size=0.05)
    S.mat("steel_dark", (0.06, 0.055, 0.05), 0.5, metal=0.0, wear=0.5, wear_size=0.1); S.mat("steel", (0.45, 0.45, 0.46), 0.3, metal=1, wear=0.3)
    S.mat("enamel", (0.020, 0.095, 0.070), 0.55, f0=0.05, scan="blue_metal_plate", colour=False, scale=0.8, bump=0.35, wear=0.35, wear_size=0.2)
    S.mat("enamel_door", (0.020, 0.085, 0.066), 0.6, f0=0.05, scan="blue_metal_plate", colour=False, scale=0.6, bump=0.3, wear=0.4, wear_size=0.15)
    S.mat("black", (0.020, 0.019, 0.018), 0.5, scan="metal_plate_02", colour=False, scale=0.5, bump=0.5)
    S.mat("cream", (0.78, 0.68, 0.48), 0.30, wear=0.15); S.mat("red", (0.46, 0.022, 0.014), 0.24, f0=0.05, wear=0.25, wear_size=0.1); S.mat("ink", (0.02, 0.018, 0.016), 0.3)
    S.mat("green", (0.005, 0.105, 0.042), 0.55, f0=0.05, wear=0.2, wear_size=0.1)
    S.mat("walnut", (0.55, 0.5, 0.48), 0.8, scan="american_walnut_veneer", scale=0.9, turn=True); S.mat("floor", (0.62, 0.58, 0.54), 0.55, scan="terrazzo_tiles", scale=1.6, bump=0.6, wear=0.4, wear_size=0.8)
    S.mat("plaster", (0.30, 0.34, 0.32), 0.9, scan="painted_plaster_wall", scale=2.0); S.mat("glass", (0.95, 0.97, 0.95), kind="glass", f0=0.04)
    S.mat("paper", (0.95, 0.95, 0.95), 0.75, picture=d / "envelope.png", trans=0.25); S.mat("paper_no", (0.95, 0.95, 0.95), 0.75, picture=d / "envelope_no.png", trans=0.25); S.mat("paper_yes", (0.95, 0.95, 0.95), 0.75, picture=d / "envelope_yes.png", trans=0.25); S.mat("paper_back", (0.80, 0.72, 0.55), 0.75, scan="rough_linen", colour=False, scale=0.3, bump=0.3, trans=0.25)
    S.mat("dial", (0.9, 0.9, 0.9), 0.6, picture=d / "dial.png"); S.mat("bulb", (0, 0, 0), kind="lamp", tint="glow", glow=(1, 1, 1)); S.mat("cell", (0.34, 0.25, 0.15), 0.8, tint="glow", glow=(1, 1, 1))
    materials(S)
    Y1 = 0.36
    walls = [dict(at=(0, Y1 + 0.05, 0.7), size=(1.2, 0.1, 1.5)), dict(at=(0, -0.045, 1.0), size=(1.2, 0.02, 0.62)), dict(at=(-HW - 0.05, 0.1, 0.8), size=(0.1, 1, 1.6)), dict(at=(HW + 0.05, 0.1, 0.8), size=(0.1, 1, 1.6)),
             dict(at=(0, 0.12, 0.24), size=(1.2, 0.7, 0.08), rot=-7), dict(at=(0, FX - 0.01, 0.33), size=(1.2, 0.03, 0.2)), dict(at=(0, 0.03, 1.235), size=(0.9, 0.012, 0.012), rot=45)]
    B = Board(S, "lock", at=(0, 0, Z), drop=1.0, answer="TRUST", pit=dict(walls=walls, old=13, room=(-HW, HW, FX, Y1, 0.29, 0.7))); y0, y1 = FX, Y1
    # -------------------------------------------------------------- machine, fixed
    def bar(x0, x1, z0, z1, mat, ya=y0, yb=y1, r=0.006):
        S.box(((x0 + x1) / 2, (ya + yb) / 2, (z0 + z1) / 2), (x1 - x0, yb - ya, z1 - z0), mat, r)
    O = 0.60
    for s in (-1, 1):
        a, b = sorted((s * HW, s * O)); bar(a, b, 0.0, 2.62, "enamel", y0 - 0.012, r=0.02)
        bar(*sorted((s * (HW + 0.012), s * (HW + 0.028))), 0.72, 2.0, "brass", y0 - 0.020, y0)
        for z in np.arange(0.18, 2.6, 0.22):
            S.ball((s * (O - 0.045), y0 - 0.012, z), 0.011, "brass_hi")
        bar(*sorted((s * O, s * (O + 0.03))), 0, 2.62, "black", 0.0, Y1)
    bar(-HW, HW, 1.625 + 0.004, 1.716, "enamel"); bar(-HW, HW, 1.325, 1.375 - 0.013, "brass", yb=-0.055); bar(-HW, HW, 0.964, 0.976, "brass", yb=-0.05, r=0.004); bar(-HW, HW, 1.970, 1.996, "brass")
    bar(-HW, HW, 1.996, 2.10, "enamel"); bar(-HW, HW, 2.44, 2.62, "enamel"); bar(-O - 0.03, O + 0.03, 2.62, 2.68, "brass", y0 - 0.05, r=0.02)
    bar(-HW, HW, 0.70, 0.725, "brass", yb=-0.05); bar(-HW, HW, 0.285, 0.40, "brass", y0 - 0.02, y0 - 0.005, 0.004); S.box((0, 0.12, 0.24), (2 * HW, 0.7, 0.08), "steel", 0.004, m=wc.about((0, 0.12, 0.24), R("x", -7)))
    S.cyl((0, 0.03, 1.235), 0.007, 2 * HW, "brass", "x"); bar(-HW, HW, 0.0, 0.27, "enamel"); bar(-HW, HW, 0.27, 0.285, "brass", y0 - 0.02)
    bar(-O - 0.02, O + 0.02, 0.0, 0.10, "black", y0 - 0.05, r=0.012)
    bar(-HW, HW, 0.0, 2.62, "black", Y1, Y1 + 0.01, 0.0)                                     # back
    w = B.tile[0] + B.gap
    for k in range(6):                                                                      # fins between the slots
        x = (k - 2.5) * w; bar(x - 0.0055, x + 0.0055, 1.35, 1.63, "brass", -0.058, 0.12, 0.004)
    bar(-HW, HW, 1.35, 1.64, "black", 0.115, 0.125, 0)                                     # behind the tiles
    for c in range(5):
        x = B.slot(c)[0]; S.lathe([(0.013, 0), (0.022, 0), (0.022, 0.008), (0.015, 0.012), (0.013, 0.012)], "brass_hi", (x, y0 - 0.002, 1.661), "y")
    bar(-HW, HW, 2.10, 2.44, "glass", y0 + 0.01, y0 + 0.014, 0)                             # chute window
    for x in np.linspace(-HW, HW, 6):
        bar(x - 0.004, x + 0.004, 2.10, 2.44, "brass", y0 - 0.004, y0 + 0.012, 0.002)
    for x in (-0.27, 0, 0.27):                                                              # three guesses, three bulbs
        S.lathe([(0.052, 0), (0.052, 0.014), (0.034, 0.022), (0.030, 0.05), (0, 0.05)], "brass_hi", (x, y0, 2.048), "y")
    S.mover("bulb").ball((0, 0, 0), 0.030, "bulb"); S.mat("bulbglass", (0.98, 0.98, 0.96), kind="glass", f0=0.05); S.mover("bulb").ball((0, 0, 0), 0.040, "bulbglass")
    # pit
    # -------------------------------------------------------------- signs with two sides, all turn about x
    def sign(name, h, front, back):
        p = S.mover(name); p.box((0, 0, 0), (2 * HW - 0.012, 0.05, h - 0.008), "black", 0.006); p.box((0, -0.026, 0), (2 * HW - 0.016, 0.012, h - 0.014), front, 0.005); p.box((0, 0.026, 0), (2 * HW - 0.016, 0.012, h - 0.014), back, 0.005)
        for q in (-1, 1):
            for x in (-1, 1):
                for y in (-1, 1):
                    p.cyl((x * (HW - 0.03), y * 0.033, q * (h / 2 - 0.028)), 0.007, 0.006, "brass_hi", "y")
        return p
    BK = R("x", 180)      # the back is read after half a turn
    p = sign("title", TITLE[1], "black", "green"); p.text("SPAM FILTER", (0, -0.031, 0), 0.150, "cream", depth=0.012, bevel=0.0025, width=0.80); p.text("mailinfra.co", (0, -0.031, 0.006), 0.128, "cream", depth=0.012, bevel=0.0025, width=0.80, font="barlow-condensed-700", m=BK)
    p = sign("plate", PLATE[1], "red", "green"); tick = [[(-0.105, 0.012), (-0.072, 0.045), (-0.022, -0.006), (0.078, 0.092), (0.112, 0.058), (-0.022, -0.076)]]
    p.outline(tick, 0.012, "cream", 0.0025, at=(0, -0.043, 0), m=BK); p.text("SPAM", (0, -0.031, 0), 0.165, "cream", depth=0.012, bevel=0.0025, track=1.12)
    p = sign("plate2", PLATE[1], "green", "green"); p.outline(tick, 0.012, "cream", 0.0025, at=(0, -0.043, 0))
    p.text("PAY", (0, -0.031, 0.052), 0.080, "cream", depth=0.010, bevel=0.002, m=BK, track=1.05); p.text("ONCE IT WORKS", (0, -0.031, -0.052), 0.080, "cream", depth=0.010, bevel=0.002, m=BK, track=1.05)
    # the middle sign carries the two instruments on one side and five more tiles on the other
    h = DRUM[1]; p = S.mover("drum"); p.box((0, 0, 0), (2 * HW - 0.012, 0.075, h - 0.008), "enamel", 0.006)
    p.lathe([(0.118, 0), (0.130, 0), (0.134, 0.012), (0.128, 0.026), (0.116, 0.026), (0.113, 0.012), (0, 0.012)], "brass_hi", (0.225, -0.0375, -0.028), "y", 72)
    a = np.linspace(0, 2 * math.pi, 73); P = np.stack([np.stack([0 * a + 0.225, 0 * a - 0.0500, 0 * a - 0.028], -1), np.stack([0.225 + 0.1145 * np.cos(a), 0 * a - 0.0500, 0.1145 * np.sin(a) - 0.028], -1)]); N = np.zeros_like(P); N[..., 1] = -1
    p.grid(P, N, "dial", U=np.stack([np.full((73, 2), 0.5), np.stack([0.5 + 0.5 * np.cos(a), 0.5 + 0.5 * np.sin(a)], -1)]))
    S.mover("cover").box((0, 0, 1.02), (2 * HW, 0.006, 0.62), "steel_dark", 0.002)
    S.mover("needle").box((0, 0, 0.034), (0.0065, 0.003, 0.100), "ink", 0.001).cyl((0, -0.001, 0), 0.013, 0.008, "brass_hi", "y").box((0, 0, -0.020), (0.011, 0.003, 0.022), "ink", 0.001)
    p.text("HOW FAST", (0.225, -0.0375, 0.138), 0.034, "cream", depth=0.005, bevel=0.001, track=1.05); p.text("WHERE FROM", (-0.225, -0.0375, 0.138), 0.034, "cream", depth=0.005, bevel=0.001, track=1.05)
    p.box((-0.225, -0.047, -0.135), (0.36, 0.022, 0.012), "brass_hi", 0.004); p.box((-0.225, -0.056, -0.122), (0.36, 0.004, 0.030), "brass_hi", 0.0015)
    for c in range(6):
        p.box(((c - 2.5) * w, 0.046, 0), (0.011, 0.034, 0.30), "brass", 0.003)
    for q in (-1, 1):
        p.box((0, 0.046, q * 0.145), (0.87, 0.034, 0.016), "brass", 0.003)
    e = S.mover("answer"); e.box((0, 0, 0), (0.34, 0.0035, 0.20), "paper_back", 0.0015); e.box((0, -0.0022, -0.088), (0.34, 0.001, 0.014), "green", 0.0004); e.text("Yes, let's talk.", (0, -0.0024, 0.012), 0.050, "ink", depth=0.0012, bevel=0.0002, font="caveat-700", width=0.30)
    for k, mt in (("", "paper"), ("_no", "paper_no"), ("_yes", "paper_yes")):
        e = S.mover("envelope" + k); e.sheet((0, -0.0022, 0), (0.325, 0.225), mt); e.box((0, 0, 0), (0.325, 0.0036, 0.225), "paper_back", 0.0015)
    e = S.mover("letter"); e.box((0, 0, 0), (0.20, 0.145, 0.004), "paper_back", 0.0016); e.outline([[(-0.098, 0.07), (0.098, 0.07), (0, -0.012)]], 0.0012, "cream", at=(0, 0, 0.0032), m=R("x", -90))
    e.cyl((0, 0.012 - 0.012, 0.0036), 0.013, 0.003, "red", "z")
    # -------------------------------------------------------------- wall of letterboxes
    S.data["cells"] = cells = []
    for s in (-1, 1):
        for i in range(7):
            for j in range(13):
                x = s * (0.655 + DW * (i + 0.5)); z = 0.17 + DH * (j + 0.5); cells.append((x, z))
    for i in range(-2, 2):
        for j in range(3):
            cells.append(((i + 0.5) * DW, 2.70 + DH * (j + 0.5)))
    S.data["own"] = [(round(-(0.655 + DW * 1.5), 3), round(0.17 + DH * (j + 0.5), 3)) for j in (6, 5, 4)]; S.data["pace"] = [(round(0.655 + DW * 0.5, 3), round(0.17 + DH * (j + 0.5), 3)) for j in (6, 5, 4, 3)]
    g = S.mover("cellframe")
    for sx in (-1, 1):
        g.box((sx * DW / 2, 0.12, 0), (0.014, 0.26, DH), "brass", 0.003)
    for sz in (-1, 1):
        g.box((0, 0.12, sz * DH / 2), (DW, 0.26, 0.014), "brass", 0.003)
    c = S.mover("cell"); c.box((0, 0.245, 0), (DW, 0.006, DH), "cell", 0); c.box((0, 0.13, -DH / 2 + 0.012), (DW - 0.02, 0.22, 0.004), "walnut", 0)
    for named in (False, True):
        letterbox_door(S, "own_door" if named else "door", named)
    for k, name in enumerate(("DOMAIN A", "DOMAIN B", "DOMAIN C")):
        q2 = S.mover(f"name{k}"); q2.box((0, 0, 0), (0.286, 0.008, 0.076), "cream", 0.003); q2.text(name, (0, -0.004, 0.003), 0.046, "ink", depth=0.004, bevel=0.0008, width=0.262)
    S.box((0, 0.45, 1.7), (12, 0.02, 6), "plaster", 0); S.box((0, -3, -0.01), (12, 8, 0.02), "floor", 0)
    for s in (-1, 1):
        S.box((s * (0.655 + DW * 3.5), WALL + 0.10, 0.08), (DW * 7, 0.22, 0.16), "walnut", 0.006); S.box((s * 3.6, -2.2, 1.7), (0.1, 5, 6), "plaster", 0)
        S.box((s * (0.655 + DW * 3.5), WALL + 0.06, 0.17 + DH * 13 + 0.05), (DW * 7, 0.34, 0.09), "walnut", 0.01)
    S.model("wooden_stool_01", (1.25, -0.55, 0), 20); S.model("vintage_suitcase", (-1.35, -0.42, 0), 12); S.model("potted_plant_01", (2.35, -0.35, 0), 0, 1.0)
    for x in (-1.45, 1.45):
        S.model("hanging_industrial_lamp", (x, -0.95, 3.2), 0, 1.0)
    # -------------------------------------------------------------- lamps
    warm, cool = (1.0, 0.72, 0.42), (0.45, 0.66, 1.0)
    S.light("key", (-1.5, -1.9, 2.95), (0.0, 0, 1.35), (0.7, 0.5), 150, (1.0, 0.80, 0.56), cone=0.55)
    S.light("rim", (2.2, -0.9, 2.3), (0.1, 0.05, 1.4), (0.35, 0.9), 34, cool)
    S.light("fill", (0.9, -3.2, 1.6), (0, 0, 1.4), (1.6, 1.8), 26, (0.7, 0.82, 1.0), seen=0.35)
    S.light("house", (0, -2.2, 3.6), (0, -0.6, 0), (3.2, 0.5), 130, warm)
    S.light("letter", (-1.35, -1.72, 1.55), (-0.07, -0.95, 1.18), (0.4, 0.4), 38, (1.0, 0.84, 0.62), cone=0.75, seen=0)
    S.light("well", (0, 0.12, 1.30), (0, 0.12, 0.3), (0.8, 0.2), 12, (1.0, 0.72, 0.45), seen=0, cone=0.8, haze=True)
    S.light("alarm", (0.0, 0.05, 0.66), (0, -0.05, 0.3), (0.7, 0.12), 26, (1.0, 0.05, 0.02), seen=0)
    S.light("slot", (0, FX - 0.13, 1.712), (0, 0.02, 1.46), (0.86, 0.03), 8, (1.0, 0.86, 0.66), seen=0, cone=0.3)
    S.light("pitup", (0, 0.30, 0.34), (0, 0.02, 1.0), (0.7, 0.08), 9, (1.0, 0.07, 0.03), seen=0)
    S.light("shaft", (0, 0.10, 1.345), (0, 0.12, 0.4), (0.84, 0.16), 16, (1.0, 0.80, 0.55), seen=1)
    S.light("dialr", (0.75, -0.8, 1.45), (0.225, -0.15, 1.12), (0.3, 0.3), 22, (1.0, 0.05, 0.025), seen=0.0)
    S.light("doorsl", (-2.1, -1.5, 2.3), (-1.135, 0.15, 1.5), (0.5, 0.4), 70, (1.0, 0.80, 0.56), cone=0.5)
    S.light("doorsr", (0.3, -1.9, 2.4), (0.85, 0.15, 1.45), (0.5, 0.4), 60, (1.0, 0.80, 0.56), cone=0.5)
    S.light("alarm2", (1.3, -1.3, 0.35), (0, 0, 1.4), (0.5, 0.3), 45, (1.0, 0.05, 0.025), seen=0.3)
    S.light("inbox", (0, 0.02, 4.2), (0, -1.6, 0), (4.5, 0.4), 150, (1.0, 0.70, 0.36), seen=0)
    S.light("inboxl", (-1.7, 0.02, 1.7), (-0.9, -1.6, 1.3), (1.5, 2.2), 60, (1.0, 0.70, 0.36), seen=0)
    S.light("inboxr", (1.7, 0.02, 1.7), (0.9, -1.6, 1.3), (1.5, 2.2), 60, (1.0, 0.70, 0.36), seen=0)


def letterbox_door(S, key, named):
    p = S.mover(key); w0, h0 = DW - 0.020, DH - 0.020; t = 0.016            # hinge on the left at x = 0
    q = lambda x0, x1, z0, z1: p.box(((x0 + x1) / 2, 0, (z0 + z1) / 2), (x1 - x0, t, z1 - z0), "enamel_door", 0.004)  # noqa: E731
    q(0, w0, -h0 / 2, -0.030); q(0, w0, 0.066, h0 / 2); q(0, 0.05, -0.034, 0.070); q(w0 - 0.05, w0, -0.034, 0.070)
    for (x0, x1, z0, z1) in ((0.046, w0 - 0.046, -0.038, -0.030), (0.046, w0 - 0.046, 0.066, 0.074), (0.046, 0.054, -0.034, 0.070), (w0 - 0.054, w0 - 0.046, -0.034, 0.070)):
        p.box(((x0 + x1) / 2, -0.009, (z0 + z1) / 2), (x1 - x0, 0.007, z1 - z0), "brass_hi", 0.002)
    p.box((w0 / 2, 0, 0.018), (w0 - 0.1, 0.003, 0.10), "glass", 0)
    if not named:
        p.lathe([(0.016, 0), (0.016, 0.004), (0.007, 0.006), (0.006, 0.016), (0.013, 0.022), (0.011, 0.030), (0, 0.032)], "brass_hi", (w0 - 0.035, -0.008, -0.070), "y", 24)
        p.box((w0 / 2 - 0.02, -0.009, -0.070), (0.13, 0.004, 0.026), "brass_hi", 0.001)


def turn(t, at, half=1, dur=0.42):
    q = t - at
    if q <= 0:
        return 0.0
    k = q / dur
    return 180.0 * half * wc.smooth(k) + (4.0 * math.exp(-9 * (q - dur)) * math.sin(24 * (q - dur)) if k > 1 else 0)


def plan(F):
    """moments of this film, all from the voice"""
    w = lambda i, plus=0.0, end=False: F.when({"word": i, "plus": plus, "end": end})  # noqa: E731
    F.m = dict(wave=w(18, 1.32), fast=w(26, -0.1), domains=w(30, 0.1), warm=w(33, -0.1), human=w(36, 0.0), reply=w(38, 0.24), take=w(19, 0.40), stamp=w(23, 0.02), brand=w(39, -0.02), free=w(45, -0.25), pay=w(48, -0.05), dead=[w(8, 0.25), w(14, 0.2)])


def act(A, t):
    S, m = A.film.S, A.film.m
    A.move("title", lambda q: T(0, FX + 0.034, TITLE[0]) @ R("x", -turn(q, m["brand"])))
    up = m["reply"] + 0.10                                       # SPAM turns to a tick with REPLY, the tick turns to the pay line
    A.move("plate" if t < m["pay"] - 0.1 else "plate2", lambda q: T(0, FX + 0.034, PLATE[0]) @ R("x", -turn(q, up if t < m["pay"] - 0.1 else m["pay"])))
    dm = lambda q: T(0, FX + 0.055, DRUM[0]) @ R("x", -turn(q, m["free"] - 0.1, 1, 0.5))  # noqa: E731
    A.move("drum", dm); key = S.boards["lock"].key
    if t < m["wave"]:          # nobody may read the backs of the signs from inside before they turn
        A.put("cover", T(0, 0.022, 0))
    # the letter under question: taken out and held to the lens, stamped; later it carries the other stamp
    st = m["stamp"]; name = "envelope" if t < st else "envelope_no" if t < m["human"] else "envelope_yes"

    def letter(q):
        rest = dm(q) @ T(-0.225, -0.052, -0.014) @ R("x", -4)
        if not m["take"] - 0.6 < q < m["fast"] - 0.02:
            return rest
        k = wc.ease_out(wc.ramp(q, m["take"] - 0.25, m["take"] + 0.30)); hit = math.exp(-12 * (q - st)) * math.sin(38 * (q - st)) if q > st else 0
        return T(-0.225 + 0.155 * k, FX - 0.85 * k, 1.136 + 0.05 * k) @ R("z", -8 * k * (1 - 0.6 * wc.ramp(q, m["take"], m["fast"]))) @ R("x", -4 + 14 * k * (1 - k) * 2 - 6 * hit) @ R("y", 3 * k + 2.2 * hit)
    A.move(name, letter)
    # needle: hunts in the red, drops, creeps up and rests at HUMAN; angle from the middle, minus is left
    def needle(q):
        a = float(wc.keys(q, [(0, -84), (m["fast"] - 0.5, -84), (m["fast"] + 0.25, 80), (m["fast"] + 1.7, 82), (m["warm"] - 0.35, 82), (m["warm"] + 0.1, -80), (m["warm"] + 1.25, -42), (m["human"] + 0.3, -2), (99, 0)]))
        return a + (5.0 * math.sin(47 * q) + 3 * math.sin(83 * q)) * wc.ramp(q, m["fast"], m["fast"] + 0.3) * (1 - wc.ramp(q, m["warm"] - 0.4, m["warm"]))
    A.move("needle", lambda q: dm(q) @ T(0.225, -0.0540, -0.028) @ R("y", needle(q)))
    for c, ch in enumerate("FREE!"):
        A.move(key + ch, lambda q: dm(q) @ R("x", 180) @ T((c - 2) * 0.174, -0.048, 0) @ R("z", 180), tint=(0.012, 0.27, 0.085), off=(0.2 * c, 0, 0))
    # bulbs: one dies with every wrong guess
    for k, x in enumerate((-0.27, 0.27, 0.0)):
        v = 1.0
        if k < 2:
            q = t - m["dead"][k]; v = 1 if q < 0 else 2.0 if q < 0.034 else 0.35 * math.exp(-q * 9); v = max(v, wc.ease_out(wc.ramp(t, m["brand"] + 0.45 + 0.18 * k, m["brand"] + 0.75 + 0.18 * k)) if t > m["brand"] else 0)
        elif m["dead"][1] < t < m["wave"]:
            v = 0.85 + 0.15 * math.sin(31 * t) * math.sin(7.3 * t)
        A.put("bulb", T(x, FX - 0.082, 2.048), glow=np.array((1.0, 0.55, 0.22)) * 14 * v)
        if v > 0.01:
            A.lamp((x, FX - 0.082, 2.048), (1.0, 0.62, 0.30), 2.4 * v, radius=0.030, seen=0, reach=2.5)
    q0 = m["reply"] + 0.02                                       # one answer comes all the way to us
    if q0 < t < m["brand"]:
        def answer(q):
            k = wc.ease_out(wc.ramp(q, q0, q0 + 0.62)); a, b = np.array([1.30, 0.10, 1.75]), np.array([-0.50, -2.42, 1.338]); p = a + (b - a) * k; p[2] += 0.25 * math.sin(math.pi * k)
            return T(*p) @ R("z", -15 + 60 * (1 - k)) @ R("x", -4 - 200 * (1 - k)) @ R("y", 4 + 30 * (1 - k))
        A.move("answer", answer); A.lamp((-1.5, -3.3, 2.0), (1.0, 0.86, 0.66), 26 * wc.ramp(t, q0, q0 + 0.3), to=(-0.5, -2.4, 1.3), size=(0.3, 0.3), cone=0.8, seen=0)
    # at the end letters, not wrong words, come down the chute
    for k in range(9):
        q0 = m["free"] + 0.9 + 0.42 * k
        if q0 - 0.05 < t < q0 + 0.36:
            A.move("letter", lambda q: T(-0.30 + 0.15 * ((k * 3) % 5), 0.03, 2.66 - 4.4 * max(0, q - q0) ** 1.4 * 1.6) @ R("y", 25 * math.sin(k * 2.1) + 90 * (q - q0)) @ R("x", 78), off=(0.2 * k, 0, 0))
    # and bury the rejected words in the tray
    if t > m["free"] - 0.12 - 0.36:
        r = np.random.default_rng(21)
        for k in range(22):
            q0 = (m["free"] + 1.45 + 0.42 * (k - 13)) if k >= 13 else -9; x, yy, z, a, b, c = -0.33 + 0.66 * ((k * 5) % 13) / 12 + r.uniform(-0.02, 0.02), r.uniform(-0.03, 0.10), 0.515 + 0.006 * k, r.uniform(-35, 35), r.uniform(42, 66), r.uniform(-14, 14)
            if t > q0 - 0.2:
                A.move("letter", lambda q: T(x, yy, z + 0.35 * max(0.0, (q0 - q) / 0.2) ** 0.7) @ R("y", c) @ R("z", a + 60 * max(0, q0 - q)) @ R("x", b), off=(0.13 * k, 0, 0))
    # letterboxes
    y = WALL
    for n, (x, z) in enumerate(S.data["cells"]):
        r = np.random.default_rng(n + 11); d = math.hypot(x, (z - 1.5)); on = m["wave"] + 0.06 + 0.27 * d + 0.05 * r.random(); k = wc.ease_out(wc.ramp(t, on, on + 0.14)); fl = 1 + 1.2 * math.exp(-7 * max(0, t - on)) if t > on else 1
        warmth = 0.7 + 0.6 * r.random(); own = S.data["own"].index((round(x, 3), round(z, 3))) if (round(x, 3), round(z, 3)) in S.data["own"] else -1; pace = S.data["pace"].index((round(x, 3), round(z, 3))) if (round(x, 3), round(z, 3)) in S.data["pace"] else -1
        op = None
        if own >= 0:
            t0 = m["domains"] + 0.30 * own; k = max(k * 0.5, 0) + 1.0 * wc.ramp(t, t0 + 0.42, t0 + 0.5)
        elif pace >= 0 and m["human"] + 0.2 < t:
            op = m["human"] + 0.30 + 0.36 * pace
        elif r.random() < 0.55:
            op = m["reply"] + 0.02 + 0.20 * abs(d - 0.7) + 0.12 * r.random()
        A.put("cellframe", T(x, y, z)); A.put("cell", T(x, y, z), glow=np.array((1.0, 0.50, 0.15)) * (0.003 + (3.0 if t < m["take"] + 0.02 else 0.62) * k * fl * warmth))
        if own < 0:
            A.put("letter", T(x + 0.03 * (r.random() - 0.5), y + 0.15, z - 0.03) @ R("y", 12 * (r.random() - 0.5)) @ R("x", 78 + 6 * r.random()), off=(r.random(), 0, 0))

        def ang(q):
            if own >= 0:
                a = q - (m["domains"] + 0.30 * own); return float(wc.keys(a, [(-0.75, 0), (-0.42, 108), (0.22, 105), (0.42, 0)])) + (6 * math.exp(-14 * (a - 0.42)) * abs(math.sin(30 * (a - 0.42))) if a > 0.42 else 0)
            if op is None or q < op:
                return 7 * math.exp(-9 * max(0, q - on)) * math.sin(40 * max(0, q - on)) if q > on else 0.0
            return 112 * wc.settle(q - op, 3.2, 6.5)
        A.move("own_door" if own >= 0 else "door", lambda q: T(x - (DW - 0.020) / 2, y - 0.012, z) @ R("z", -ang(q)), off=(r.random(), r.random(), r.random()))
        if own >= 0:
            A.move(f"name{own}", lambda q: T(x - (DW - 0.020) / 2, y - 0.012, z) @ R("z", -ang(q)) @ T((DW - 0.02) / 2, -0.014, -0.070)); t0 = m["domains"] + 0.30 * own
            if t0 - 0.35 < t:
                A.move("letter", lambda q: T(x + 0.45 * (1 - wc.smooth((q - t0 + 0.35) / 0.5)), y + 0.12 - 1.3 * (1 - wc.smooth((q - t0 + 0.35) / 0.5)), z - 0.01 + 0.25 * (1 - wc.smooth((q - t0 + 0.35) / 0.5))) @ R("z", 40 * (1 - wc.smooth((q - t0 + 0.35) / 0.5))) @ R("x", 62))
        elif op is not None and t > op - 0.02:
            out = 0.02 + 0.05 * r.random(); a0 = 26 * (r.random() - 0.5); tip = -8 - 16 * r.random(); lag = 0.06 + 0.10 * r.random()      # it slides over the sill and rests on it
            A.move("letter", lambda q: T(x + 0.04 * (a0 / 26), y + 0.15 - (0.15 + out) * wc.settle(q - op - lag, 2.6, 9), z - DH / 2 + 0.030) @ R("z", a0 * wc.smooth(wc.ramp(q, op, op + 0.4))) @ R("x", tip * wc.smooth(wc.ramp(q, op + lag, op + lag + 0.3))), off=(r.random(), r.random(), 0))


def sounds(F):
    """what this set adds to the sounds of the tiles"""
    m = F.m; E = [(t, "pop", -20, x, 1) for t, x in zip(m["dead"], (-0.3, 0.3))] + [(m["wave"], "swell", -21, 0, 1), (m["reply"] + 0.1, "swell", -23, 0, 1.335)]
    E += [(m["brand"] + 0.5 + 0.18 * k, "yes", -29, (-0.3, 0.3)[k], 1.5) for k in range(2)]; E += [(m["free"] + 0.95 + 0.42 * k, "paper", -30, 0, 1) for k in range(8)]; E += [(m["brand"], "sign", -17, 0, 1), (m["free"] - 0.1, "sign", -17, 0, 0.85), (m["reply"] + 0.1, "sign", -19, 0, 1.2), (m["pay"], "sign", -17, 0, 1.1), (m["take"] - 0.2, "paper", -24, -0.2, 0.8), (m["reply"] + 0.15, "paper", -22, 0.3, 0.7), (m["stamp"], "stamp", -13, 0, 1), (m["fast"] + 0.2, "stop", -22, 0.2, 0.7)]
    E += [(m["fast"] + 0.3 + 0.067 * k, "tick", -31, 0.15, 1.0 + 0.1 * (k % 2)) for k in range(16)] + [(m["warm"] + 0.1 + 0.16 * k, "tick", -31, 0.1, 0.8) for k in range(8)] + [(m["human"] + 0.3, "yes", -27, 0.1, 0.75)]
    rel = np.random.default_rng(2)
    for x, z in F.S.data["cells"][::5]:
        E.append((m["wave"] + 0.06 + 0.27 * math.hypot(x, z - 1.5), "relay", -31, max(-0.7, min(0.7, x / 2.4)), rel.uniform(0.8, 1.2)))
    for x, z in F.S.data["cells"][::6]:
        t = m["reply"] + 0.05 + 0.20 * abs(math.hypot(x, z - 1.5) - 0.7); p = max(-0.7, min(0.7, x / 2.4)); E += [(t, "latch", -30, p, rel.uniform(0.8, 1.2)), (t + 0.05, "paper", -31, p, rel.uniform(0.9, 1.1))]
    for k in range(3):
        t = m["domains"] + 0.30 * k; E += [(t - 0.2, "paper", -25, -0.1, 1), (t + 0.42, "latch", -20, 0, 0.8), (t + 0.44, "yes", -29, 0, 0.75 * 2 ** (k * 2 / 12))]
    for k in range(4):
        t = m["human"] + 0.30 + 0.36 * k; E += [(t, "latch", -23, 0.3, 1), (t + 0.06, "paper", -25, 0.3, 1)]
    return E
