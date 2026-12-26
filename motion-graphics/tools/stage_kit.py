"""Objects, materials and prints of a film. Acts build with a Kit once and then move what they built."""
import json
import math
import pathlib

import numpy as np
from PIL import Image, ImageDraw, ImageFont

import stage_gl as gl
import stage_mesh as sm

ROOT = pathlib.Path(__file__).resolve().parents[1]
LIB = ROOT / "out/stage/lib"
PS = 1024


def T(x=0, y=0, z=0):
    m = np.eye(4)
    m[:3, 3] = x, y, z
    return m


def R(ax=0, ay=0, az=0):
    """turn by degrees around x, then y, then z"""
    a, b, c = np.radians([ax, ay, az])
    X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]])
    Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]])
    Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]])
    m = np.eye(4)
    m[:3, :3] = Z @ Y @ X
    return m


def S(x=1, y=None, z=None):
    return np.diag([x, x if y is None else y, x if z is None else z, 1.0])


def Rv(ax, ay, az):
    """many turns at once, arrays in degrees -> (n, 3, 3), same order as R"""
    ax, ay, az = np.broadcast_arrays(*[np.radians(np.asarray(q, float)) for q in (ax, ay, az)])
    cx, sx, cy, sy, cz, sz = np.cos(ax), np.sin(ax), np.cos(ay), np.sin(ay), np.cos(az), np.sin(az)
    return np.stack([np.stack([cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx], -1),
                     np.stack([sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx], -1),
                     np.stack([-sy, cy * sx, cy * cx], -1)], -2)


STAND = R(90, 0, 0)            # lifts a sheet or envelope that lies face up so that it stands and faces the audience (-y)

# paint: base colour (linear), roughness, then metal coat sheen
PAINT = {
    "brass": dict(base=(0.78, 0.50, 0.17), rough=0.26, metal=1),
    "gold": dict(base=(0.90, 0.56, 0.15), rough=0.18, metal=1),
    "chrome": dict(base=(0.75, 0.77, 0.80), rough=0.10, metal=1),
    "steel": dict(base=(0.36, 0.38, 0.40), rough=0.38, metal=1),
    "iron": dict(base=(0.05, 0.05, 0.055), rough=0.5, metal=0.6),
    "black": dict(base=(0.012, 0.012, 0.014), rough=0.35, coat=0.4),
    "cream": dict(base=(0.74, 0.62, 0.42), rough=0.35, coat=0.7),
    "white": dict(base=(0.80, 0.77, 0.70), rough=0.35, coat=0.6),
    "marigold": dict(base=(0.85, 0.30, 0.022), rough=0.3, coat=0.9),
    "red": dict(base=(0.50, 0.012, 0.012), rough=0.3, coat=0.9),
    "maroon": dict(base=(0.16, 0.012, 0.018), rough=0.4, coat=0.5),
    "teal": dict(base=(0.012, 0.16, 0.17), rough=0.3, coat=0.9),
    "green": dict(base=(0.02, 0.30, 0.09), rough=0.3, coat=0.9),
    "blue": dict(base=(0.02, 0.08, 0.32), rough=0.3, coat=0.9),
    "pink": dict(base=(0.75, 0.10, 0.22), rough=0.3, coat=0.9),
    "paper": dict(base=(0.78, 0.69, 0.53), rough=0.7, type="paper"),
    "white paper": dict(base=(0.84, 0.81, 0.74), rough=0.7, type="paper"),
    "rope": dict(base=(0.42, 0.27, 0.12), rough=0.9, tex="fabric_pattern_07", scale=6, bump=0.8),
}


class Kit:
    def __init__(self):
        self.rows, self.draws, self.shared, self.tex, self.prints, self.pkey = [], [], {}, ["velour_velvet"], [], {}
        self.names = {}
        self.O = None

    # ---- look
    def mat(self, paint=None, **k):
        m = dict(base=(0.5, 0.5, 0.5), rough=0.5, metal=0, coat=0, sheen=0, type="std", glow=(0, 0, 0), tex=None, scale=1.0, bump=0.0, print=None)
        if isinstance(paint, str):
            m.update(PAINT[paint])
        elif paint is not None:
            m.update(paint if isinstance(paint, dict) else {"base": tuple(paint)})
        m.update(k)
        return m

    def print(self, img):
        """a picture (PIL RGBA) that objects can carry; returns its number"""
        a = np.asarray(img.convert("RGBA").resize((PS, PS), Image.LANCZOS)).astype("f4") / 255
        a[..., :3] = a[..., :3] ** 2.2
        h = hash(a.tobytes())
        if h not in self.pkey:
            self.pkey[h] = len(self.prints)
            self.prints.append((a * 255 + 0.5).astype("u1"))
        return self.pkey[h]

    # ---- objects
    def add(self, mesh, mat, n=1, shadow=True, key=None):
        """n objects of one shape; hidden until placed. Objects that share a key share their shape on the card"""
        ids = np.arange(len(self.rows), len(self.rows) + n)
        ty = gl.TYPES[mat["type"]]
        t = -1
        if mat["tex"]:
            if mat["tex"] not in self.tex:
                self.tex.append(mat["tex"])
            t = self.tex.index(mat["tex"])
        row = np.zeros((8, 4))
        row[3] = *mat["base"], mat["rough"]
        row[4] = mat["metal"], mat["coat"], mat["sheen"], ty
        row[5] = *mat["glow"], -1 if mat["print"] is None else mat["print"]
        row[6] = t, 1 / mat["scale"], mat["bump"], 0
        if ty == 1:
            row[7] = 0, 0, 1, 1
        self.rows += [row.copy() for _ in range(n)]
        key = key and f"{key}/{ty}"
        if key and key in self.shared:
            self.shared[key]["objs"] += list(ids)
        else:
            d = {**sm.weld(mesh), "objs": list(ids), "shadow": shadow, "type": ty}
            self.draws.append(d)
            if key:
                self.shared[key] = d
        return ids if n > 1 else int(ids[0])

    def put(self, ids, m):
        """place one object (4x4) or many (n, 3 or 4, 4)"""
        m = np.asarray(m)
        self.O[ids, :3] = m[..., :3, :]

    def fix(self, mesh, mat, m=None, **k):
        """add something that never moves"""
        i = self.add(mesh, mat, **k)
        self.rows[i][:3] = (np.eye(4) if m is None else np.asarray(m))[:3]
        return i

    def hide(self, ids):
        self.O[ids, :3] = 0

    def glow(self, ids, rgb):
        self.O[ids, 5, :3] = rgb

    def par(self, ids, q):
        self.O[ids, 7] = q

    def base(self, ids, rgb):
        self.O[ids, 3, :3] = rgb

    def pack(self):
        self.O = np.array(self.rows)
        self.O0 = self.O.copy()
        tx, nr = [], []
        for n in self.tex:
            d = np.load(LIB / f"tex_{n}.npz")
            c = d["tex"].astype("f4")
            g = c[..., :3].mean(-1, keepdims=True)
            c[..., :3] = g + (c[..., :3] - g) * 0.25
            tx.append(c.astype("u1"))
            nr.append(d["nrm"])
        if not self.prints:
            self.prints.append(np.zeros((PS, PS, 4), "u1"))
        return dict(count=len(self.rows), draws=self.draws, tex=np.stack(tx), nrm=np.stack(nr), prints=np.stack(self.prints))

    # ---- words
    def text(self, text, size, face, side, depth=None, bevel=None, font="lilita", gap=0.04, width=None):
        """standing letters, centred on x, feet on z 0, facing -y. Returns a list of {ch, face, side, x (centre), w} and the total width.
        gap: extra space between letters as a part of size; width: shrink to fit"""
        depth, bevel = depth or size * 0.32, bevel or size * 0.045
        xs, w = sm._advance(font, text, size)
        g = gap * size
        w += g * (len(text) - 1)
        if width and w > width:
            return self.text(text, size * width / w, face, side, depth * width / w, bevel * width / w, font, gap)
        out = []
        for i, (ch, x) in enumerate(zip(text, xs)):
            if ch == " ":
                continue
            f, s = sm.letter(font, ch, size, depth, bevel)
            cx = (s["pos"][:, 0].min() + s["pos"][:, 0].max()) / 2
            lw = s["pos"][:, 0].max() - s["pos"][:, 0].min()
            M = T(-cx, 0, 0)
            k = f"{font}|{ch}|{size:.4f}|{depth:.4f}"
            out.append(dict(ch=ch, i=i, face=self.add(sm.move(f, M), face, key=k + "f"), side=self.add(sm.move(s, M), side, key=k + "s"), x=x + i * g + cx - w / 2, w=lw, h=size, d=depth))
        return out, w


# ---- pictures for prints
def font(name, px):
    return ImageFont.truetype(str(LIB / f"{name}.ttf"), px)


def fit(d, text, name, box, fill, anchor="mm", spacing=1.0):
    """largest type that fills a box (x0, y0, x1, y1)"""
    x0, y0, x1, y1 = box
    px = 10
    while True:
        f = font(name, px + 4)
        b = d.textbbox((0, 0), text, font=f, anchor="lt")
        if b[2] - b[0] > x1 - x0 or b[3] - b[1] > y1 - y0:
            break
        px += 4
    f = font(name, px)
    b = d.textbbox((0, 0), text, font=f, anchor="lt")
    d.text(((x0 + x1) / 2 - (b[0] + b[2]) / 2, (y0 + y1) / 2 - (b[1] + b[3]) / 2), text, font=f, fill=fill, anchor="lt")


def envelope_face(label=None, ink=(150, 20, 16), stamp=True, aspect=0.68, font_name="lilita", edge=None):
    """the face of an envelope as a clear picture: label below the flap, a small postage picture, optional striped edge"""
    w, h = 1500, int(1500 * aspect)
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if edge:
        n = 26
        for i in range(n):
            c = edge[i % len(edge)]
            if c is None:
                continue
            for y0, y1 in ((0, 34), (h - 34, h)):
                d.polygon([(i * w / n + 18, y0), ((i + 1) * w / n + 18, y0), ((i + 1) * w / n - 18, y1), (i * w / n - 18, y1)], fill=(*c, 255))
            m = 17
            if i < m:
                for x0, x1 in ((0, 34), (w - 34, w)):
                    d.polygon([(x0, i * h / m + 14), (x1, i * h / m - 14), (x1, (i + 1) * h / m - 14), (x0, (i + 1) * h / m + 14)], fill=(*c, 255))
    if label:
        fit(d, label, font_name, (w * 0.08, h * 0.64, w * 0.92, h * 0.93), (*ink, 255))
    return im
