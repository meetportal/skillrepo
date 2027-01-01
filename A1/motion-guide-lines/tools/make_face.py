"""Turn an open licence font into a face of this kit: outlines and kerning as one small JSON, no font loading in the film.

.venv/bin/pip install -q fonttools brotli uharfbuzz
.venv/bin/python tools/make_face.py <font.woff2 or .ttf> --name jost [--wght 500] [--license OFL.txt]
Writes studio/src/v4/kits/guide-lines/faces/<name>.json and studio/public/fonts/guide-OFL-<name>.txt. Then add one line to faces/index.ts."""
import argparse
import io
import json
import pathlib
import shutil

import uharfbuzz as hb
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

p = argparse.ArgumentParser()
p.add_argument("font", type=pathlib.Path)
p.add_argument("--name", required=True)
p.add_argument("--wght", type=float)
p.add_argument("--license", type=pathlib.Path)
a = p.parse_args()
ROOT = pathlib.Path(__file__).resolve().parent.parent
font = TTFont(a.font)
if "fvar" in font:
    axes = {x.axisTag: x.defaultValue for x in font["fvar"].axes}
    if a.wght:
        axes["wght"] = a.wght
    font = instantiateVariableFont(font, axes, overlap=1)
font.flavor = None
buf = io.BytesIO()
font.save(buf)
hbf = hb.Font(hb.Face(buf.getvalue()))
CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,:;!?'\u2019\u2018\u201c\u201d\"-\u2013\u2014()&@/+ "
cmap, gs, upm = font.getBestCmap(), font.getGlyphSet(), font["head"].unitsPerEm


def shape(s):
    b = hb.Buffer()
    b.add_str(s)
    b.guess_segment_properties()
    hb.shape(hbf, b, {"kern": True, "liga": False})
    return sum(q.x_advance for q in b.glyph_positions)


glyphs, adv = {}, {}
n = lambda v: round(v * 1000 / upm, 1)
for c in CHARS:
    if ord(c) not in cmap:
        print("missing", repr(c)); continue
    pen = DecomposingRecordingPen(gs)
    gs[cmap[ord(c)]].draw(pen)
    d, cur = [], None
    for op, pts in pen.value:
        q = [(n(x), n(-y)) for x, y in [pt for pt in pts if pt]]
        if op == "moveTo": d.append(f"M{q[0][0]} {q[0][1]}")
        elif op == "lineTo": d.append(f"L{q[0][0]} {q[0][1]}")
        elif op == "curveTo": d.append("C" + " ".join(f"{x} {y}" for x, y in q))
        elif op == "qCurveTo":
            for i, (x, y) in enumerate(q[:-1]):
                ex, ey = q[-1] if i == len(q) - 2 else ((x + q[i + 1][0]) / 2, (y + q[i + 1][1]) / 2)
                d.append(f"Q{x} {y} {round(ex, 1)} {round(ey, 1)}")
        elif op == "closePath": d.append("Z")
    adv[c] = shape(c)
    glyphs[c] = [n(adv[c]), "".join(d)]
kern = {}
for x in glyphs:
    for y in glyphs:
        k = shape(x + y) - adv[x] - adv[y]
        if k: kern[x + y] = n(k)
os2 = font["OS/2"]
out = ROOT / "studio/src/v4/kits/guide-lines/faces" / f"{a.name}.json"
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps({"cap": n(getattr(os2, "sCapHeight", 0) or 700), "x": n(getattr(os2, "sxHeight", 0) or 500), "glyphs": glyphs, "kern": kern}, ensure_ascii=False, separators=(",", ":")))
if a.license:
    shutil.copy(a.license, ROOT / f"studio/public/fonts/guide-OFL-{a.name}.txt")
print(out.name, out.stat().st_size // 1024, "KB,", len(glyphs), "glyphs,", len(kern), "pairs")
