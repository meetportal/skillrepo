"""Turn one weight of a font into outlines the kit can map on a turning card and measure exactly.

.venv/bin/python tools/type_outlines.py studio/public/fonts/cards-HankenGrotesk.woff2 --name hanken --wght 800

Writes studio/src/v4/kits/plain-cards/type/<name>.json: outlines, widths and kerning of ASCII, western European letters, quotes and dashes.
Leave --wght out for a font with one weight. Then add one line to FONTS in studio/src/v4/kits/plain-cards/type.ts. Open licence fonts only; put the licence file beside the font."""
import argparse
import io
import json
import pathlib

import uharfbuzz as hb
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

p = argparse.ArgumentParser()
p.add_argument("font", type=pathlib.Path)
p.add_argument("--name", required=True)
p.add_argument("--wght", type=float)
a = p.parse_args()
font = TTFont(a.font)
if "fvar" in font:
    axes = {x.axisTag: x for x in font["fvar"].axes}
    if a.wght is None:
        raise SystemExit(f"this font has weights {axes['wght'].minValue:.0f} to {axes['wght'].maxValue:.0f}: give --wght")
    loc = {t: x.defaultValue for t, x in axes.items()}
    loc["wght"] = min(max(a.wght, axes["wght"].minValue), axes["wght"].maxValue)
    font = instancer.instantiateVariableFont(font, loc)
elif a.wght:
    raise SystemExit("this font has one weight: leave --wght out")
font.flavor = None
raw = io.BytesIO()
font.save(raw)
shaper = hb.Font(hb.Face(raw.getvalue()))
cmap, glyphset = font.getBestCmap(), font.getGlyphSet()
chars = [c for c in [chr(c) for c in [*range(33, 127), *range(0xA1, 0x100)] if c != 0xAD] + list("‘’“”–—…•€₹") if ord(c) in cmap]


def width(text):
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(shaper, buf, {"kern": True, "liga": False, "calt": False, "clig": False})
    return sum(g.x_advance for g in buf.glyph_positions)


glyphs, kern = {}, {}
for c in chars:
    pen = DecomposingRecordingPen(glyphset)
    glyphset[cmap[ord(c)]].draw(pen)
    ops, pts = "", []
    for op, args in pen.value:
        if op == "qCurveTo":
            *offs, end = args
            for i, q in enumerate(offs):
                on = end if i == len(offs) - 1 else ((q[0] + offs[i + 1][0]) / 2, (q[1] + offs[i + 1][1]) / 2)
                ops += "Q"
                pts += [*q, *on]
        elif op in ("moveTo", "lineTo", "curveTo"):
            ops += {"moveTo": "M", "lineTo": "L", "curveTo": "C"}[op]
            pts += [v for q in args for v in q]
        else:
            ops += "Z"
    xs, ys = pts[0::2] or [0], pts[1::2] or [0]
    glyphs[c] = {"o": ops, "p": [round(v) for v in pts], "a": width(c), "b": [round(v) for v in (min(xs), min(ys), max(xs), max(ys))]}
for x in chars:
    for y in chars:
        k = width(x + y) - glyphs[x]["a"] - glyphs[y]["a"]
        if k:
            kern[x + y] = k
out = pathlib.Path(__file__).resolve().parent.parent / f"studio/src/v4/kits/plain-cards/type/{a.name}.json"
out.parent.mkdir(exist_ok=True)
os2 = font["OS/2"]
# one string inside the JSON: the type checker would otherwise crawl through every number
out.write_text(json.dumps({"face": json.dumps({"upm": font["head"].unitsPerEm, "cap": os2.sCapHeight, "xh": os2.sxHeight, "space": width(" "), "glyphs": glyphs, "kern": kern}, separators=(",", ":"), ensure_ascii=False)}, ensure_ascii=False))
print(out, len(glyphs), "signs", len(kern), "pairs", out.stat().st_size // 1024, "KB")
