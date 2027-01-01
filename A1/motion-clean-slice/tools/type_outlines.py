"""Turn a font into clean outlines that can be cut: one weight, no overlapping contours, outer and inner rings in opposite directions.

.venv/bin/python tools/type_outlines.py studio/public/fonts/slice-franklin.woff2 --set wght=900 --out studio/src/v4/kits/clean-slice/franklin.json

--set fixes axes (wght=900, wdth=110, several with spaces); axes not named stay at their default. ASCII, western European letters, quotes, dashes.
Then add the file to FACES in kits/clean-slice/type.ts, or call addFace("name", json) in film.ts."""
import argparse
import itertools
import json
import pathlib
import tempfile

import pathops
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

p = argparse.ArgumentParser()
p.add_argument("font", type=pathlib.Path)
p.add_argument("--set", nargs="*", default=[])
p.add_argument("--out", type=pathlib.Path, required=True)
a = p.parse_args()

CHARS = [chr(c) for c in range(33, 127)] + ["‘", "’", "“", "”", "–", "—", "…", "•", "€"] + [chr(c) for c in range(0xA1, 0x100) if c != 0xAD]
font = TTFont(a.font)
if "fvar" in font:
    loc = {x.axisTag: x.defaultValue for x in font["fvar"].axes}
    loc.update({k: float(v) for k, v in (q.split("=") for q in a.set)})
    font = instancer.instantiateVariableFont(font, loc)
font.flavor = None
with tempfile.NamedTemporaryFile(suffix=".ttf") as tmp:
    font.save(tmp.name)
    hbfont = hb.Font(hb.Face(pathlib.Path(tmp.name).read_bytes()))
cmap, gs = font.getBestCmap(), font.getGlyphSet()
chars = [c for c in CHARS if ord(c) in cmap]


def flat(name):
    path = pathops.Path()
    gs[name].draw(path.getPen(glyphSet=gs))
    path.simplify(fix_winding=True, keep_starting_points=True, clockwise=True)
    ops, pts = "", []
    for verb, q in path:
        ops += {pathops.PathVerb.MOVE: "M", pathops.PathVerb.LINE: "L", pathops.PathVerb.QUAD: "Q", pathops.PathVerb.CUBIC: "C", pathops.PathVerb.CLOSE: "Z"}[verb]
        pts += [v for xy in q for v in xy]
    return ops, [round(v, 1) for v in pts]


def width(text):
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(hbfont, buf, {"kern": True, "liga": False, "calt": False, "clig": False})
    return sum(g.x_advance for g in buf.glyph_positions)


glyphs, kern = {}, {}
for c in chars:
    o, q = flat(cmap[ord(c)])
    glyphs[c] = {"o": o, "p": q, "a": width(c)}
for x, y in itertools.product(chars, chars):
    k = width(x + y) - glyphs[x]["a"] - glyphs[y]["a"]
    if k:
        kern[x + y] = k
a.out.write_text(json.dumps({"upm": font["head"].unitsPerEm, "cap": font["OS/2"].sCapHeight, "xh": font["OS/2"].sxHeight, "space": width(" "), "glyphs": glyphs, "kern": kern}, separators=(",", ":"), ensure_ascii=False))
print(a.out, len(glyphs), "signs", len(kern), "pairs", a.out.stat().st_size // 1024, "KB")
