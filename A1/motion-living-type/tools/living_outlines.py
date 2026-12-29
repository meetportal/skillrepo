"""Outlines of a variable font on a grid of axis stops, so a film can redraw every letter at any weight, width and slant.

.venv/bin/python tools/living_outlines.py studio/public/fonts/living-RobotoFlex.woff2 --axis wdth=25,100,151 --axis wght=100,400,1000 --axis slnt=-10,0 --pin opsz=144 --out studio/src/v4/kits/living-type/roboto.json

Put a stop at every master the designer drew (min, default, max; more for a font whose weights bend between them): the kit blends straight
between neighbouring stops. The script ends with the largest error against the real font at 200 random settings, in units per 1000.
Add a stop where that is above 4. Use tools/type_outlines.py for the faces of gradient-flow; this one is for more than two stops, more axes, stems."""
import argparse
import itertools
import json
import pathlib
import random

import uharfbuzz as hb
from fontTools.ttLib import TTFont, woff2  # noqa: F401
import io

p = argparse.ArgumentParser()
p.add_argument("font", type=pathlib.Path)
p.add_argument("--axis", action="append", required=True, help="tag=stop,stop,stop")
p.add_argument("--pin", action="append", default=[], help="tag=value")
p.add_argument("--out", type=pathlib.Path, required=True)
a = p.parse_args()
AXES = [(q.split("=")[0], [float(v) for v in q.split("=")[1].split(",")]) for q in a.axis]
PIN = {q.split("=")[0]: float(q.split("=")[1]) for q in a.pin}
CHARS = [chr(c) for c in range(33, 127)] + list("ıȷ‘’“”–—…•€₹éèüöäñç")

tt = TTFont(a.font)
tt.flavor = None
buf = io.BytesIO()
tt.save(buf)
face = hb.Face(buf.getvalue())
UPM = face.upem
K = 1000 / UPM
cmap = tt.getBestCmap()
chars = [c for c in CHARS if ord(c) in cmap]


class Pen:
    def __init__(self):
        self.o, self.p = "", []

    def moveTo(self, q): self.add("M", q)
    def lineTo(self, q): self.add("L", q)
    def qCurveTo(self, *q): self.add("Q", *q)
    def curveTo(self, *q): self.add("C", *q)
    def closePath(self): self.o += "Z"
    def endPath(self): self.o += "Z"

    def add(self, op, *q):
        self.o += op
        for x, y in q:
            self.p += [x * K, y * K]


def at(loc):
    f = hb.Font(face)
    f.scale = (UPM * 16, UPM * 16)      # a finer grid than one unit
    f.set_variations({**PIN, **loc})
    return f


def draw(f, c):
    pen = Pen()
    f.draw_glyph_with_pen(f.get_nominal_glyph(ord(c)), pen)
    return pen.o, [v / 16 for v in pen.p]


def width(f, text):
    b = hb.Buffer()
    b.add_str(text)
    b.guess_segment_properties()
    hb.shape(f, b, {"kern": True, "liga": False, "calt": False, "clig": False, "dlig": False})
    return sum(g.x_advance for g in b.glyph_positions) / 16 * K


corners = [dict(zip([t for t, _ in AXES], v)) for v in itertools.product(*[s for _, s in AXES])]
fonts = [at(c) for c in corners]
glyphs, kern = {}, {}
for c in chars:
    outs = [draw(f, c) for f in fonts]
    if len({o for o, _ in outs}) != 1:
        raise SystemExit(f"outlines of {c} do not match between stops")
    glyphs[c] = {"o": outs[0][0], "p": [q for _, q in outs], "a": [width(f, c) for f in fonts]}
for bare, dotted in (("ı", "i"), ("ȷ", "j")):
    if bare in glyphs or dotted not in glyphs:
        continue
    g, parts, n = glyphs[dotted], [], 0
    for contour in g["o"].split("Z")[:-1]:
        size = 2 * sum({"M": 1, "L": 1, "Q": 2, "C": 3}[o] for o in contour)
        parts.append((min(g["p"][0][n + 1:n + size:2]), contour + "Z", n, n + size))
        n += size
    body = [q for q in parts if q[0] < max(v[0] for v in parts)]
    glyphs[bare] = {"o": "".join(q[1] for q in body), "p": [[v for q in body for v in m[q[2]:q[3]]] for m in g["p"]], "a": g["a"]}
for x, y in itertools.product(chars, chars):
    k = [round(width(f, x + y) - glyphs[x]["a"][i] - glyphs[y]["a"][i], 1) for i, f in enumerate(fonts)]
    if max(map(abs, k)) >= 4:
        kern[x + y] = [int(round(v)) for v in k]


def blend(loc, lists):
    """The same blend the kit does: straight between the two nearest stops on each axis."""
    w = [1.0] * len(corners)
    for tag, stops in AXES:
        v = loc[tag]
        i = max(0, min(len(stops) - 2, sum(v >= s for s in stops) - 1)) if len(stops) > 1 else 0
        t = 0 if len(stops) == 1 else (v - stops[i]) / (stops[i + 1] - stops[i])
        share = {stops[i]: 1 - t, **({stops[i + 1]: t} if len(stops) > 1 else {})}
        w = [q * share.get(c[tag], 0) for q, c in zip(w, corners)]
    return [sum(q * l[n] for q, l in zip(w, lists) if q) for n in range(len(lists[0]))]


rnd, worst = random.Random(4), (0, None, None)
for _ in range(200):
    loc = {t: rnd.uniform(s[0], s[-1]) for t, s in AXES}
    f = at(loc)
    for c in "aegmnorstHOSR.":
        real, got = draw(f, c)[1], blend(loc, glyphs[c]["p"])
        e = max(abs(x - y) for x, y in zip(real, got))
        if e > worst[0]:
            worst = (e, c, {k: round(v) for k, v in loc.items()})
os2 = tt["OS/2"]
box = lambda c: glyphs[c]["p"][0][1::2]
for g in glyphs.values():
    g["p"] = [[int(round(v)) if abs(v) >= 100 else round(v, 1) for v in m] for m in g["p"]]
    g["a"] = [round(v, 1) for v in g["a"]]
a.out.write_text(json.dumps({"axes": AXES, "cap": round(max(box("H")), 1), "xh": round(max(box("x")), 1),
                             "space": [round(width(f, " "), 1) for f in fonts], "glyphs": glyphs, "kern": kern}, separators=(",", ":"), ensure_ascii=False))
print(a.out, len(corners), "stops,", len(glyphs), "signs,", len(kern), "pairs,", a.out.stat().st_size // 1024, "KB, largest error %.1f of 1000 at %s %s" % worst)
