"""The blocks: solid wood cut out of a tree, softened edges, worn paint, printed letters. Every block gets its own mesh and its own picture atlas.
The wood is one function of the point in space, so rings run through a block and come out as end grain on two faces and long grain on the other four.
make(...) writes the pictures (any process, cached); mesh(...) and material(...) need Blender."""
import hashlib
import json
import math

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

import tower_core as tc

# paint and ink, sRGB
INK = {"red": (186, 38, 30), "blue": (24, 74, 142), "green": (28, 112, 70), "yellow": (226, 164, 28), "orange": (212, 92, 24), "cream": (240, 226, 198), "black": (34, 30, 30), "white": (244, 238, 226)}
COAT = {"red": (184, 42, 34), "blue": (36, 92, 156), "green": (52, 126, 82), "yellow": (230, 172, 44), "orange": (218, 108, 40), "cream": (232, 218, 190), "teal": (34, 122, 126), "pink": (206, 96, 112),
        "wood": None, "black": (46, 42, 42), "sky": (112, 164, 190), "white": (238, 232, 220), "purple": (98, 66, 128)}
PALETTE = {"natural": ["red", "blue", "green", "yellow", "red", "blue"], "painted": ["blue", "yellow", "green", "orange", "cream", "teal"], "lacquer": ["red", "yellow", "green", "purple", "orange", "teal"]}
_vol = {}


def noise(p, f, seed=0, octaves=1):
    """smooth noise 0..1 at points p (..., 3), f lattice points per u; f may be three numbers for stretched noise"""
    if seed not in _vol:
        _vol[seed] = np.random.default_rng(seed + 77).random((48, 48, 48)).astype(np.float32)
    out, amp, tot = 0.0, 1.0, 0.0
    f = np.broadcast_to(np.asarray(f, np.float32), (3,))
    for o in range(octaves):
        c = np.moveaxis(p * f * 2**o + 13.7 * o + 24, -1, 0)
        out = out + amp * ndimage.map_coordinates(_vol[seed], c, order=1, mode="grid-wrap")
        tot += amp
        amp *= 0.5
    return out / tot


def step(a, b, x):
    u = np.clip((x - a) / (b - a), 0, 1)
    return u * u * (3 - 2 * u)


def wood(p, key, axis):
    """-> colour 0..1 sRGB, height, of the bare wood at points p in the block's own axes; the tree stands along `axis`"""
    h = lambda k: tc.h01(key, k)  # noqa: E731
    q = np.roll(p, -axis, -1).astype(np.float32)                 # q0 along the grain
    q = q + np.array([h("a") * 40, 0, 0], np.float32)
    ang, far = h("b") * 2 * math.pi, 1.2 + 4.5 * h("c") ** 1.5
    y0, z0 = far * math.cos(ang), far * math.sin(ang)
    bend = (noise(q, (0.35, 0.8, 0.8), 1, 2) - 0.5) * 0.5
    r = np.hypot(q[..., 1] - y0 + bend, q[..., 2] - z0 + 0.7 * bend)
    n = 8.5 + 6 * h("d")
    rr = r * n + (noise(q, (0.2, 1.6, 1.6), 2) - 0.5) * 0.8
    k = np.floor(rr)
    fr = rr - k
    rnd = np.modf(np.abs(np.sin(k * 12.9898 + h("e") * 50) * 43758.5453))[0]
    late = step(0.35, 0.93, fr) * (1 - step(0.965, 1.0, fr)) * (0.45 + 0.55 * rnd)
    fibre = noise(q, (1.3, 58, 58), 3, 2)
    pore = step(0.74, 0.90, noise(q, (3.4, 96, 96), 4))
    cloud = noise(q, (0.5, 1.4, 1.4), 5, 3)
    light, dark = np.array([226, 190, 146]) / 255, np.array([176, 126, 80]) / 255
    t = 0.74 + 0.30 * h("tone") ** 0.75
    warm = np.array([1.0, 0.985 + 0.03 * (h("w") - 0.5), 0.95 + 0.10 * (h("w") - 0.5)])
    m = np.clip(0.34 * late + 0.40 * (fibre - 0.5) + 0.34 * (cloud - 0.5) + 0.15, 0, 1)[..., None]
    c = (light * (1 - m) + dark * m) * t * warm
    c = c * (1 - 0.17 * pore[..., None] * np.array([0.7, 0.9, 1.0]))
    return c, 0.35 * (1 - late) + 0.5 * fibre - 0.6 * pore


# ---------------------------------------------------------------- prints

def font(name, px):
    f = tc.CACHE / "fonts" / f"{name}.ttf"
    if not f.exists():
        import tower_setup
        tower_setup.fetch("font", name)
    return ImageFont.truetype(str(f), px)


def letters(text, fnt, w, h, n):
    """mask n px per u, w x h u, with the text as large as fits"""
    W, H = int(w * n), int(h * n)
    f = font(fnt, 400)
    x0, y0, x1, y1 = f.getbbox(text)
    _, a, _, b = f.getbbox("H" if text.isupper() else text)
    im = Image.new("L", (x1 - x0 + 40, y1 - y0 + 40), 0)
    ImageDraw.Draw(im).text((20 - x0, 20 - y0), text, 255, font=f)
    im = im.crop(im.getbbox())
    many = len(text) > 1
    k = min(W * (0.88 if many else 0.78) / im.width, H * (0.66 if many else 0.77) / im.height)
    sx = min(W * (0.88 if many else 0.76) / im.width, k * (1.35 if many else 1.08))      # wood type comes in widths: a short word is cut wider
    im = im.resize((max(1, int(im.width * sx)), max(1, int(im.height * k))), Image.LANCZOS)
    out = Image.new("L", (W, H), 0)
    out.paste(im, ((W - im.width) // 2, (H - im.height) // 2))
    return np.asarray(out, np.float32) / 255


def picture(name, home=None):
    """a simple block print, black on nothing, 1000 px"""
    own = home and home / "prints" / f"{name}.png"
    if own and own.exists():
        a = np.asarray(Image.open(own).convert("RGBA"), np.float32) / 255
        a = a[..., 3] * (1 - a[..., :3].mean(-1)) if a[..., 3].min() < 0.99 else 1 - a[..., :3].mean(-1)
        return cv2.resize(a, (1000, 1000), interpolation=cv2.INTER_AREA)
    S = 2
    im = Image.new("L", (1000 * S, 1000 * S), 0)
    d = ImageDraw.Draw(im)
    P = lambda *a: [(x * S, y * S) for x, y in a]  # noqa: E731
    poly = lambda *a, fill=255: d.polygon(P(*a), fill=fill)  # noqa: E731
    line = lambda *a, w=46, fill=255: (d.line(P(*a), fill=fill, width=w * S, joint="curve"), [d.ellipse([(x - w / 2) * S, (y - w / 2) * S, (x + w / 2) * S, (y + w / 2) * S], fill=fill) for x, y in a])  # noqa: E731
    disc = lambda x, y, r, fill=255: d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=fill)  # noqa: E731
    box = lambda x0, y0, x1, y1, r=30, fill=255: d.rounded_rectangle([x0 * S, y0 * S, x1 * S, y1 * S], r * S, fill=fill)  # noqa: E731
    if name == "envelope":
        box(90, 230, 910, 790, 44)
        line((110, 265), (500, 560), (890, 265), w=42, fill=0)
        line((130, 760), (385, 520), w=26, fill=0)
        line((870, 760), (615, 520), w=26, fill=0)
    elif name == "invoice":
        poly((210, 80), (790, 80), (790, 900), (717, 840), (645, 900), (572, 840), (500, 900), (427, 840), (355, 900), (282, 840), (210, 900))
        for y, w in ((230, 400), (350, 300), (470, 380)):
            line((300, y), (300 + w, y), w=44, fill=0)
        disc(650, 660, 74, 0)
        disc(650, 660, 34)
    elif name == "domain":
        disc(500, 500, 400)
        for r in (0.45,):
            d.ellipse([(500 - 400 * r) * S, 120 * S, (500 + 400 * r) * S, 880 * S], outline=0, width=36 * S)
        line((500, 90), (500, 910), w=34, fill=0)
        line((90, 500), (910, 500), w=34, fill=0)
        for y in (300, 700):
            line((150, y), (850, y), w=30, fill=0)
    elif name == "plane":
        poly((80, 470), (920, 110), (640, 880), (470, 640))
        poly((470, 640), (920, 110), (400, 560), (400, 830), fill=0)
        poly((430, 640), (430, 850), (545, 735))
    elif name == "warning":
        d.polygon(P((500, 90), (930, 860), (70, 860)), fill=255)
        line((500, 370), (500, 590), w=84, fill=0)
        disc(500, 730, 52, 0)
    elif name == "clock":
        disc(500, 500, 410)
        disc(500, 500, 330, 0)
        for k in range(12):
            a = k * math.pi / 6
            line((500 + 285 * math.sin(a), 500 - 285 * math.cos(a)), (500 + (245 if k % 3 else 215) * math.sin(a), 500 - (245 if k % 3 else 215) * math.cos(a)), w=30)
        line((500, 500), (500, 290), w=46)
        line((500, 500), (640, 590), w=46)
    elif name == "sun":
        disc(500, 500, 210)
        for k in range(12):
            a = k * math.pi / 6
            n = (math.cos(a), math.sin(a))
            poly((500 + 265 * n[0] - 48 * n[1], 500 + 265 * n[1] + 48 * n[0]), (500 + 430 * n[0], 500 + 430 * n[1]), (500 + 265 * n[0] + 48 * n[1], 500 + 265 * n[1] - 48 * n[0]))
    elif name == "moon":
        disc(470, 500, 400)
        disc(640, 400, 330, 0)
    elif name == "star":
        poly(*[(500 + (430 if k % 2 == 0 else 180) * math.sin(k * math.pi / 5), 530 - (430 if k % 2 == 0 else 180) * math.cos(k * math.pi / 5)) for k in range(10)])
    elif name == "heart":
        disc(320, 370, 215)
        disc(680, 370, 215)
        poly((125, 450), (875, 450), (500, 890))
        poly((160, 370), (840, 370), (840, 500), (160, 500))
    elif name == "tick":
        line((170, 530), (400, 760), (840, 260), w=150)
    elif name == "cross":
        line((220, 220), (780, 780), w=150)
        line((780, 220), (220, 780), w=150)
    elif name == "bell":
        d.pieslice([250 * S, 160 * S, 750 * S, 660 * S], 180, 360, fill=255)
        poly((250, 400), (750, 400), (770, 640), (860, 740), (140, 740), (230, 640))
        disc(500, 800, 80)
        disc(500, 150, 55)
    elif name == "shield":
        poly((500, 80), (860, 200), (840, 560), (720, 760), (500, 920), (280, 760), (160, 560), (140, 200))
        line((330, 490), (460, 620), (690, 350), w=84, fill=0)
    elif name == "key":
        disc(290, 500, 200)
        disc(290, 500, 95, 0)
        box(450, 450, 920, 550, 10)
        box(720, 540, 790, 680, 8)
        box(840, 540, 910, 720, 8)
    elif name == "arrow":
        poly((500, 90), (890, 500), (640, 500), (640, 900), (360, 900), (360, 500), (110, 500))
    else:
        raise tc.PlanError(f"no print called {name}; built in: envelope invoice domain plane warning clock sun moon star heart tick cross bell shield key arrow, or prints/{name}.png")
    return np.asarray(im.resize((1000, 1000), Image.LANCZOS), np.float32) / 255


# ---------------------------------------------------------------- the picture of a block

def faces_px(b, n):
    """atlas of a box: (face, x, y, w, h) in pixels, y down"""
    X, Y, Z = [max(8, int(round(s * n))) for s in b["size"]]
    return [(0, 0, 0, X, Z), (1, X, 0, X, Z), (2, 2 * X, 0, Y, Z), (3, 2 * X + Y, 0, Y, Z), (4, 0, Z, X, Y), (5, X, Z, X, Y)], (2 * X + 2 * Y, Z + Y)


def grain_axis(b):
    s = b["size"]
    if max(s) > 1.2 * min(s) and b["shape"] not in ("half", "disc"):
        return int(np.argmax(s))
    return 0 if b["shape"] in ("half", "disc") else int(tc.h01(b["key"], "ax") * 3)


def surface(b, p, edge, prints, style, wear, n):
    """colour, roughness and height of a piece of surface. p: points in u; edge: distance to the nearest edge in u; prints: list of (mask, ink, field mask)"""
    key = b["key"]
    seed = tc.h01(key, "s") * 30
    base, relief = wood(p, key, grain_axis(b))
    q = p + seed
    blot, fine = noise(q, 3.2, 6, 3), noise(q, 22, 7, 2)
    fibre = noise(q, (30, 30, 30), 8)
    rough = 0.52 + 0.16 * (fine - 0.5) + 0.05 * relief
    height = 0.10 * relief
    # hands: darker towards the edges and in blotches
    dirt = (0.10 + 0.12 * blot) * (1 - step(0.0, 0.16, edge)) + 0.10 * step(0.55, 0.8, blot)
    base = base * (1 - dirt[..., None] * np.array([0.55, 0.75, 0.95]))
    col = base
    coat = COAT.get(b["colour"]) if isinstance(b["colour"], str) else b["colour"]
    if isinstance(b["colour"], str) and b["colour"] not in COAT:
        raise tc.PlanError(f"block {b['id']}: no colour {b['colour']}: {', '.join(COAT)}")
    bare = style == "natural" and not b.get("solid")
    if coat is not None and not bare:
        c = np.array(coat, float) / 255
        c = np.clip(c * (0.95 + 0.10 * tc.h01(key, "pt")) + 0.02 * (tc.h01(key, "pw") - 0.5), 0, 1)
        # worn where hands and floors get at it: hardly on one stretch of an edge, deep on the next, with a hard broken border
        where = noise(p + 9 * seed, 1.1, 15, 2)
        line = -0.006 + 0.17 * wear * step(0.44, 0.80, where) + 0.05 * wear * (blot - 0.5)
        gone = 1 - step(-0.007, 0.007, edge - line + 0.10 * (fine - 0.5) + 0.05 * (fibre - 0.5))
        chips = step(0.775 - 0.09 * wear, 0.79 - 0.09 * wear, noise(q, 6.5, 9, 4))
        on = np.clip(1 - np.maximum(gone, chips * wear), 0, 1)[..., None]
        thin = 0.10 * (relief + 0.4) if style == "painted" else 0.03 * relief
        paint = c * (0.94 + 0.12 * blot[..., None]) - (thin * 0.35)[..., None]
        col = base * 0.94 * (1 - on) + paint * on
        height = height * (1 - 0.65 * on[..., 0]) + 0.30 * on[..., 0]
        gloss = 0.40 if style == "painted" else 0.16
        rough = rough * (1 - on[..., 0]) + (gloss + 0.14 * (blot - 0.4) + 0.05 * fine) * on[..., 0]
    for mask, ink, field, press in prints:
        if field is not None:
            fc = np.array(INK["cream"], float) / 255 * (0.88 + 0.13 * blot[..., None]) * (1 - 0.10 * (1 - step(0.05, 0.2, edge)))[..., None] - 0.03 * relief[..., None]
            k = (field * (0.985 - 0.85 * step(0.70 - 0.07 * wear, 0.715 - 0.07 * wear, noise(q, 8, 10, 4)) * min(1, 1.6 * wear)))[..., None]
            col = col * (1 - k) + fc * k
        c = np.array(ink, float) / 255
        # ink from a wooden letter: fuller at its edge, thin in the middle, broken where the wood is low
        body = cv2.GaussianBlur(mask, (0, 0), 0.03 * n)
        thin = np.clip(0.45 * step(0.45, 0.80, fibre * 0.55 + blot * 0.55) + 0.9 * step(0.60, 0.80, noise(q, (12, 12, 12), 11, 2)) * wear, 0, 1) * step(0.55, 1.0, body)
        rub = 1 - np.clip(1.5 * wear * step(0.40, 0.62, noise(p + 5 * seed, 1.6, 16, 3)) * (1 - step(0.03, 0.15, edge)), 0, 0.92)
        k = (mask * (0.97 - 0.55 * thin) * rub)[..., None]
        col = col * (1 - k) + (c * (0.95 + 0.10 * blot[..., None]) + 0.02) * k
        rough = rough * (1 - mask * 0.5) + (0.40 + 0.2 * thin) * mask * 0.5
        height = height - press * cv2.GaussianBlur(mask, (0, 0), 0.006 * n)
    # scratches and small dents of a life on the floor
    rng = np.random.default_rng(int(tc.h01(key, "sc", round(float(p.mean()), 3)) * 1e9))
    H, W = edge.shape
    sc = np.zeros((H, W), np.float32)
    for _ in range(int(2 + 9 * wear * W * H / n / n)):
        x, y, a, l = rng.uniform(0, W), rng.uniform(0, H), rng.uniform(0, 6.3), rng.uniform(0.05, 0.4) * n
        cv2.line(sc, (int(x), int(y)), (int(x + l * math.cos(a)), int(y + l * math.sin(a))), float(rng.uniform(0.2, 0.9)), 1, cv2.LINE_AA)
    for _ in range(int(2 + 5 * wear * W * H / n / n)):
        cv2.ellipse(sc, (int(rng.uniform(0, W)), int(rng.uniform(0, H))), (int(rng.uniform(0.006, 0.022) * n) + 1, int(rng.uniform(0.004, 0.012) * n) + 1), rng.uniform(0, 180), 0, 360, float(rng.uniform(0.4, 1)), -1, cv2.LINE_AA)
    sc = cv2.GaussianBlur(sc, (0, 0), 0.8)
    height = height - 0.6 * sc
    col = col * (1 - 0.20 * sc[..., None])
    return np.clip(col, 0, 1), np.clip(rough, 0.08, 0.9), height


def shifted(m, n, key):
    """the printing block never sat quite straight"""
    r = lambda s: 2 * tc.h01(key, s) - 1  # noqa: E731
    h, w = m.shape
    M = cv2.getRotationMatrix2D((w / 2, h / 2), 1.1 * r("fr"), 1) + np.array([[0, 0, 0.014 * n * r("fx")], [0, 0, 0.014 * n * r("fy")]])
    return cv2.warpAffine(m, M, (w, h), flags=cv2.INTER_LINEAR)


def frame_mask(w, h, n, inset=0.055, width=0.026, r=0.09):
    W, H, k = int(round(w * n)), int(round(h * n)), 2
    im = Image.new("L", (W * k, H * k), 0)
    ImageDraw.Draw(im).rounded_rectangle([inset * n * k, inset * n * k, W * k - inset * n * k, H * k - inset * n * k], r * n * k, outline=255, width=max(2, int(width * n * k)))
    return np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255


def panel_mask(w, h, n, inset=0.07, r=0.11):
    W, H, k = int(round(w * n)), int(round(h * n)), 2
    im = Image.new("L", (W * k, H * k), 0)
    ImageDraw.Draw(im).rounded_rectangle([inset * n * k, inset * n * k, W * k - inset * n * k, H * k - inset * n * k], r * n * k, fill=255)
    return np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255


def wobble(m, n, key):
    """hand-cut: edges are not quite straight"""
    h, w = m.shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    p = np.stack([x / n, y / n, np.full_like(x, tc.h01(key) * 20)], -1)
    a, b = (noise(p, 7, 12, 2) - 0.5) * 0.035 * n, (noise(p, 7, 13, 2) - 0.5) * 0.035 * n
    return cv2.remap(m, x + 0.4 * a.astype(np.float32), y + 0.4 * b.astype(np.float32), cv2.INTER_LINEAR)


def make(b, paint, home, folder, n):
    """writes <hash>_c.png (colour, roughness in alpha) and <hash>_h.png (height) -> path stem. b: block with key, colour, style, marks {face: mark}"""
    style, wear = b["style"], b["wear"]
    own = [str((home / "prints" / f"{m['print']}.png").stat().st_mtime) for m in b["marks"].values() if "print" in m and (home / "prints" / f"{m['print']}.png").exists()]
    sig = json.dumps([16, b["key"], b["shape"], np.round(b["size"], 4).tolist(), b["colour"], style, wear, b.get("solid"), b["font"], sorted(b["marks"].items()), n, own], sort_keys=True, default=str)
    stem = folder / hashlib.sha1(sig.encode()).hexdigest()[:16]
    if stem.with_name(stem.name + "_h.png").exists():
        return stem
    ink0 = INK[b["ink"]]
    if b["shape"] in ("cube", "half", "brick", "plank", "long"):
        F, (AW, AH) = faces_px(b, n)
        C, R, Hh = np.zeros((AH, AW, 3)), np.zeros((AH, AW)), np.zeros((AH, AW))
        for f, x, y, w, h in F:
            u, v = np.meshgrid((np.arange(w) + 0.5) / w - 0.5, 0.5 - (np.arange(h) + 0.5) / h)
            size = np.array(b["size"])
            p = (tc.NORMAL[f] * 0.5 + u[..., None] * tc.RIGHT[f] + v[..., None] * tc.UP[f]) * size
            fw, fh = w / n, h / n
            edge = np.minimum(np.minimum(u + 0.5, 0.5 - u) * fw, np.minimum(v + 0.5, 0.5 - v) * fh)
            prints = []
            m = b["marks"].get(f) or b["marks"].get(str(f))
            box = b["shape"] == "cube"
            if m:
                k = m.get("turn", 0)
                a, c = (w, h) if k % 2 == 0 else (h, w)
                if "print" in m:
                    pic = picture(m["print"], home)
                    s = int(min(a, c) * min(1.0, m.get("size", 0.7)))
                    mask = np.zeros((c, a), np.float32)
                    mask[(c - s) // 2:(c - s) // 2 + s, (a - s) // 2:(a - s) // 2 + s] = cv2.resize(pic, (s, s), interpolation=cv2.INTER_AREA)
                else:
                    mask = letters(m["text"], b["font"], a / n, c / n, n)
                    mask = cv2.resize(mask, (a, c))
                # set by hand: a little turned and off the middle
                r = lambda s: 2 * tc.h01(b["key"], f, s) - 1  # noqa: E731, B023
                mask = cv2.warpAffine(mask.astype(np.float32), cv2.getRotationMatrix2D((a / 2, c / 2), 2.2 * r("r"), 1) + np.array([[0, 0, 0.014 * n * r("x")], [0, 0, 0.014 * n * r("y")]]), (a, c), flags=cv2.INTER_LINEAR)
                mask = wobble(np.rot90(mask, k).copy(), n, (b["key"], f))
                ink = m.get("ink") or b["ink"]
                rgb = INK[ink] if isinstance(ink, str) and ink in INK else ink
                if isinstance(rgb, str):
                    raise tc.PlanError(f"no ink {rgb}: {', '.join(INK)}, or [r, g, b]")
                field = None
                if (style != "natural" or b.get("solid")) and m.get("field", True):
                    field = wobble(panel_mask(fw, fh, n), n, (b["key"], f, "p"))
                elif style == "natural" and box:
                    prints.append((wobble(shifted(frame_mask(fw, fh, n), n, (b["key"], f)), n, (b["key"], f, "f")), rgb, None, 0.4))
                prints.append((mask, rgb, field, 1.0))
            elif style == "natural" and box and not b.get("solid") and b.get("framed", True):
                prints.append((wobble(shifted(frame_mask(fw, fh, n), n, (b["key"], f)), n, (b["key"], f, "f")), ink0, None, 0.4))
            c, r, hh = surface(b, p, edge, prints, style, wear, n)
            C[y:y + h, x:x + w], R[y:y + h, x:x + w], Hh[y:y + h, x:x + w] = c, r, hh
        used = np.zeros((AH, AW), bool)
        for f, x, y, w, h in F:
            used[y:y + h, x:x + w] = True
    else:
        C, R, Hh, used = turned(b, style, wear, n)
    C[~used] = C[used].mean(0)
    folder.mkdir(parents=True, exist_ok=True)
    rgba = np.dstack([C[..., ::-1], R])
    cv2.imwrite(str(stem) + "_c.png", (rgba * 255 + 0.5).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 2])
    cv2.imwrite(str(stem) + "_h.png", (np.clip(0.6 + 0.25 * Hh, 0, 1) * 65535).astype(np.uint16), [cv2.IMWRITE_PNG_COMPRESSION, 2])
    return stem


# ---------------------------------------------------------------- shapes that are not boxes: a profile drawn along an axis

def profile(b):
    """points of the outline (n, 2), corner flags, length along the axis, matrix from (a, b, along) to block axes"""
    X, Y, Z = b["size"]
    if b["shape"] in ("pillar", "disc"):
        t = np.arange(72) * 2 * math.pi / 72
        return np.stack([np.cos(t) * X / 2, np.sin(t) * X / 2], 1), np.zeros(72, bool), Z, np.eye(3)
    M = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)                   # a = x, b = z, along = -y
    if b["shape"] == "roof":
        P = [(-X / 2, -Z / 2), (X / 2, -Z / 2), (0, Z / 2)]
    else:
        r = b["hole"] / 2
        P = [(X / 2, -Z / 2), (X / 2, Z / 2), (-X / 2, Z / 2), (-X / 2, -Z / 2)] + [(-r * math.cos(k * math.pi / 24), -Z / 2 + r * math.sin(k * math.pi / 24)) for k in range(25)]
    P = np.array(P, float)
    d0, d1 = P - np.roll(P, 1, 0), np.roll(P, -1, 0) - P
    turn = np.abs((np.arctan2(d1[:, 1], d1[:, 0]) - np.arctan2(d0[:, 1], d0[:, 0]) + math.pi) % (2 * math.pi) - math.pi)
    return P, turn > 0.5, Y, M


def outline(b, r=0.05):
    """the profile with softened corners, evenly dense -> points, normals (outward)"""
    P, corner, L, M = profile(b)
    out = []
    for i in range(len(P)):
        a, p, c = P[i - 1], P[i], P[(i + 1) % len(P)]
        if corner[i]:
            u, v = (a - p) / np.linalg.norm(a - p), (c - p) / np.linalg.norm(c - p)
            for k in np.linspace(0, 1, 5):
                q0, q1 = p + u * r, p + v * r
                out.append((1 - k) ** 2 * q0 + 2 * k * (1 - k) * p + k * k * q1)
        else:
            out.append(p)
    out = np.array(out)
    d = np.roll(out, -1, 0) - np.roll(out, 1, 0)
    nrm = np.stack([d[:, 1], -d[:, 0]], 1)
    return out, nrm / np.linalg.norm(nrm, axis=1, keepdims=True), L, M


def ring(b):
    P, N, L, M = outline(b)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.roll(P, -1, 0) - P, axis=1))])
    return P, N, L, M, s


def turned(b, style, wear, n):
    if b["shape"] == "ball":
        w, h = int(3.1416 * b["size"][0] * n), int(1.5708 * b["size"][0] * n)
        a, e = np.meshgrid((np.arange(w) + 0.5) / w * 2 * math.pi, math.pi / 2 - (np.arange(h) + 0.5) / h * math.pi)
        p = np.stack([np.cos(a) * np.cos(e), np.sin(a) * np.cos(e), np.sin(e)], -1) * b["size"][0] / 2
        C, R, H = surface({**b, "solid": True}, p, np.full((h, w), 1.0), [], style, wear, n)
        return C, R, H, np.ones((h, w), bool)
    P, N, L, M, s = ring(b)
    lo, hi = P.min(0), P.max(0)
    w1, h1 = int(s[-1] * n), int(L * n)
    w2, h2 = int((hi[0] - lo[0]) * n), int((hi[1] - lo[1]) * n)
    AW, AH = max(w1, 2 * w2), h1 + h2
    C, R, Hh, used = np.zeros((AH, AW, 3)), np.zeros((AH, AW)), np.zeros((AH, AW)), np.zeros((AH, AW), bool)
    ss, al = np.meshgrid((np.arange(w1) + 0.5) / w1 * s[-1], (0.5 - (np.arange(h1) + 0.5) / h1) * L)
    Q = np.vstack([P, P[:1]])
    a, c = np.interp(ss, s, Q[:, 0]), np.interp(ss, s, Q[:, 1])
    p = np.stack([a, c, al], -1) @ M.T
    edge = L / 2 - np.abs(al)
    _, corner, _, _ = profile(b)
    if corner.any():
        cs = [s[np.argmin(np.linalg.norm(P - q, axis=1))] for q in profile(b)[0][corner]]
        edge = np.minimum(edge, np.min([np.minimum(np.abs(ss - k), s[-1] - np.abs(ss - k)) for k in cs], 0))
    C[:h1, :w1], R[:h1, :w1], Hh[:h1, :w1] = surface(b, p, edge, [], style, wear, n)
    used[:h1, :w1] = True
    u, v = np.meshgrid(lo[0] + (np.arange(w2) + 0.5) / n, hi[1] - (np.arange(h2) + 0.5) / n)
    m = np.zeros((h2 + 2, w2 + 2), np.uint8)
    cv2.fillPoly(m, [np.stack([(P[:, 0] - lo[0]) * n + 1, (hi[1] - P[:, 1]) * n + 1], 1).round().astype(np.int32)], 1)
    edge = cv2.distanceTransform(m, cv2.DIST_L2, 5)[1:-1, 1:-1] / n
    for k, z in enumerate((L / 2, -L / 2)):
        p = np.stack([u, v, np.full_like(u, z)], -1) @ M.T
        x = k * w2
        C[h1:, x:x + w2], R[h1:, x:x + w2], Hh[h1:, x:x + w2] = surface(b, p, edge, [], style, wear, n)
        used[h1:, x:x + w2] = True
    return C, R, Hh, used


# ---------------------------------------------------------------- Blender

def weld(v, faces, uv, name, soft=True):
    import bpy
    key = np.round(v, 5)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    inv = inv.reshape(-1)
    me = bpy.data.meshes.new(name)
    me.from_pydata((v[first] * tc.U).tolist(), [], [inv[list(f)].tolist() for f in faces])
    lay = me.uv_layers.new(name="uv")
    co = np.concatenate([uv[list(f)] for f in faces]).astype(np.float32)
    lay.data.foreach_set("uv", co.ravel())
    me.polygons.foreach_set("use_smooth", [soft] * len(me.polygons))
    me.validate()
    return me


def dents(v, nrm, key, size, wear):
    """knocked corners and a hand-sanded unevenness"""
    rng = np.random.default_rng(int(tc.h01(key, "dents") * 1e9))
    out = v + nrm * ((noise(v + 20 * tc.h01(key, "v"), 2.2, 14, 2) - 0.5) * 0.004)[:, None]
    s = np.array(size) / 2
    for _ in range(int(3 + 9 * wear)):
        c = rng.choice([-1, 1], 3) * s
        k = rng.integers(3)
        if rng.random() < 0.6:
            c[k] = rng.uniform(-s[k], s[k])                # on an edge, else on a corner
        r = rng.uniform(0.05, 0.13)
        d = np.linalg.norm(v - c, axis=1)
        out -= (c / np.linalg.norm(c))[None] * (rng.uniform(0.005, 0.015) * np.clip(1 - (d / r) ** 2, 0, 1) ** 1.5)[:, None]
    return out


def own_material(b):
    """paint for a shape of the film's own: worn where it sticks out"""
    import bpy
    m = bpy.data.materials.new(b["id"])
    m.use_nodes = True
    nt = m.node_tree
    L, s = nt.links.new, nt.nodes["Principled BSDF"]
    lin = lambda c: (*[((v / 255) / 12.92 if v < 10 else ((v / 255 + 0.055) / 1.055) ** 2.4) for v in c], 1)  # noqa: E731
    c = COAT.get(b["colour"]) if isinstance(b["colour"], str) else b["colour"]
    geo, co = nt.nodes.new("ShaderNodeNewGeometry"), nt.nodes.new("ShaderNodeTexCoord")
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value, n.inputs["Detail"].default_value = 38, 6
    L(co.outputs["Object"], n.inputs["Vector"])
    a = nt.nodes.new("ShaderNodeMath")
    a.operation = "MULTIPLY_ADD"
    a.inputs[1].default_value = 0.16
    L(n.outputs[0], a.inputs[0])
    L(geo.outputs["Pointiness"], a.inputs[2])
    r = nt.nodes.new("ShaderNodeMapRange")
    r.inputs["From Min"].default_value, r.inputs["From Max"].default_value = 0.645 - 0.03 * b["wear"], 0.66 - 0.03 * b["wear"]
    L(a.outputs[0], r.inputs["Value"])
    x = nt.nodes.new("ShaderNodeMix")
    x.data_type = "RGBA"
    L(r.outputs[0], x.inputs["Factor"])
    x.inputs["A"].default_value, x.inputs["B"].default_value = lin(c or (208, 168, 120)), lin((196, 152, 102))
    L(x.outputs["Result"], s.inputs["Base Color"])
    s.inputs["Roughness"].default_value = 0.22 if b["style"] == "lacquer" else 0.42
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = 0.35, 0.0006
    L(n.outputs[0], bp.inputs["Height"])
    L(bp.outputs[0], s.inputs["Normal"])
    if b["style"] == "lacquer":
        s.inputs["Coat Weight"].default_value, s.inputs["Coat Roughness"].default_value = 1.0, 0.06
    return m


def mesh(b, n, fine=1.0):
    if b["shape"] == "mesh":
        import bpy
        me = bpy.data.meshes.new(b["id"])
        me.from_pydata((np.array(b["verts"]) * tc.U).tolist(), [], b["faces"])
        me.validate()
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(40))
        return me
    if b["shape"] in ("cube", "half", "brick", "plank", "long"):
        F, (AW, AH) = faces_px(b, n)
        s = np.array(b["size"]) / 2
        r = min(0.035 + 0.035 * tc.h01(b["key"], "r") + 0.02 * b["wear"], 0.3 * min(b["size"]))
        V, Nn, T, Q = [], [], [], []
        for f, x, y, w, h in F:
            hu, hv = np.abs(tc.RIGHT[f]) @ s, np.abs(tc.UP[f]) @ s
            line = lambda k: np.concatenate([-k + r * (1 - np.cos(np.linspace(0, math.pi / 2, 6))) * 1.0, np.linspace(-k + r, k - r, max(3, int(22 * k * fine)))[1:-1], k - r * (1 - np.cos(np.linspace(math.pi / 2, 0, 6)))])  # noqa: E731
            a, c = np.meshgrid(line(hu), line(hv))
            p = (tc.NORMAL[f] * s)[None, None] + a[..., None] * tc.RIGHT[f] + c[..., None] * tc.UP[f]
            inner = np.clip(p, -(s - r), s - r)
            d = p - inner
            d = d / np.linalg.norm(d, axis=-1, keepdims=True)
            q = inner + d * r
            k, (m1, m2) = sum(len(z) for z in V), a.shape
            V.append(q.reshape(-1, 3))
            Nn.append(d.reshape(-1, 3))
            tu, tv = (a / hu / 2 + 0.5) * (w - 2) + 1 + x, (0.5 - c / hv / 2) * (h - 2) + 1 + y
            T.append(np.stack([tu / AW, 1 - tv / AH], -1).reshape(-1, 2))
            i, j = np.meshgrid(np.arange(m2 - 1), np.arange(m1 - 1))
            o = k + (j * m2 + i).ravel()
            Q.append(np.stack([o, o + 1, o + m2 + 1, o + m2], 1))
        V, Nn, T, Q = map(np.concatenate, (V, Nn, T, Q))
        # welded points must move together
        key = np.round(V, 5)
        _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
        moved = dents(V[first], Nn[first], b["key"], b["size"], b["wear"])[inv.reshape(-1)]
        return weld_as(moved, first, inv.reshape(-1), Q, T, b["id"])
    if b["shape"] == "ball":
        import bpy
        me = bpy.data.meshes.new(b["id"])
        m, k = 24, 48
        e, a = np.linspace(-math.pi / 2, math.pi / 2, m + 1), np.linspace(0, 2 * math.pi, k + 1)
        A, E = np.meshgrid(a, e)
        v = np.stack([np.cos(A) * np.cos(E), np.sin(A) * np.cos(E), np.sin(E)], -1).reshape(-1, 3) * b["size"][0] / 2
        uv = np.stack([A / 2 / math.pi, E / math.pi + 0.5], -1).reshape(-1, 2)
        fs = [(j * (k + 1) + i, j * (k + 1) + i + 1, (j + 1) * (k + 1) + i + 1, (j + 1) * (k + 1) + i) for j in range(m) for i in range(k)]
        fs = [f for f in fs]
        return weld(v, [f[1:] if abs(v[f[0]][2] + b["size"][0] / 2) < 1e-6 else f[:3] if abs(v[f[2]][2] - b["size"][0] / 2) < 1e-6 else f for f in fs], uv, b["id"])
    from mathutils.geometry import tessellate_polygon
    from mathutils import Vector
    P, N, L, M, s = ring(b)
    lo, hi = P.min(0), P.max(0)
    w1, h1 = int(s[-1] * n), int(L * n)
    w2, h2 = int((hi[0] - lo[0]) * n), int((hi[1] - lo[1]) * n)
    AW, AH = max(w1, 2 * w2), h1 + h2
    r, m = 0.05, len(P)
    th = np.linspace(0, math.pi / 2, 5)
    rows = [(-L / 2 + r - r * math.sin(t), r * (1 - math.cos(t))) for t in th[::-1]] + [(L / 2 - r + r * math.sin(t), r * (1 - math.cos(t))) for t in th]
    v, uv, faces = [], [], []
    for z, off in rows:
        for i in range(m + 1):
            q = P[i % m] - N[i % m] * off
            v.append((*q, z))
            uv.append((s[i] / s[-1] * (w1 - 1) / AW, 1 - (0.5 - z / L) * (h1 - 2) / AH - 1 / AH))
    for j in range(len(rows) - 1):
        for i in range(m):
            a = j * (m + 1) + i
            faces.append((a, a + 1, a + m + 2, a + m + 1))
    for k, (z, sign) in enumerate(((L / 2, 1), (-L / 2, -1))):
        q = P - N * r
        k0 = len(v)
        for p in q:
            v.append((*p, z))
            uv.append((((p[0] - lo[0]) * n + k * w2) / AW, 1 - ((hi[1] - p[1]) * n + h1) / AH))
        for t in tessellate_polygon([[Vector((*p, 0)) for p in q]]):
            a, b1, c = q[t[0]], q[t[1]], q[t[2]]
            ccw = (b1[0] - a[0]) * (c[1] - a[1]) - (b1[1] - a[1]) * (c[0] - a[0]) > 0
            t = t if ccw == (sign > 0) else t[::-1]
            faces.append(tuple(k0 + i for i in t))
    return weld(np.array(v) @ M.T, faces, np.array(uv), b["id"])


def weld_as(v, first, inv, quads, uv, name):
    import bpy
    me = bpy.data.meshes.new(name)
    q = inv[quads]
    me.vertices.add(len(first))
    me.vertices.foreach_set("co", (v[first] * tc.U).astype(np.float32).ravel())
    me.loops.add(q.size)
    me.loops.foreach_set("vertex_index", q.astype(np.int32).ravel())
    me.polygons.add(len(q))
    me.polygons.foreach_set("loop_start", np.arange(0, q.size, 4, dtype=np.int32))
    me.update(calc_edges=True)
    lay = me.uv_layers.new(name="uv")
    lay.data.foreach_set("uv", uv[quads].astype(np.float32).ravel())
    me.polygons.foreach_set("use_smooth", np.ones(len(q), bool))
    me.validate()
    return me


def material(b, stem):
    import bpy
    m = bpy.data.materials.new(b["id"])
    m.use_nodes = True
    nt = m.node_tree
    L, s = nt.links.new, nt.nodes["Principled BSDF"]
    tex = []
    for k in "ch":
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(f"{stem}_{k}.png", check_existing=True)
        if k == "h":
            t.image.colorspace_settings.name = "Non-Color"
        else:
            t.image.alpha_mode = "CHANNEL_PACKED"
        t.extension = "EXTEND"
        tex.append(t)
    L(tex[0].outputs[0], s.inputs["Base Color"])
    L(tex[0].outputs[1], s.inputs["Roughness"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = 0.6, 0.0003
    L(tex[1].outputs[0], bp.inputs["Height"])
    L(bp.outputs[0], s.inputs["Normal"])
    s.inputs["Specular IOR Level"].default_value = 0.42
    if b["style"] == "lacquer":
        s.inputs["Coat Weight"].default_value, s.inputs["Coat Roughness"].default_value = 0.5, 0.08
    return m
