"""Turn a font into the outlines this kit flies through: one weight, overlaps joined (a counter must be one clean hole), advance widths and kerning.

.venv/bin/python tools/make_face.py Font.ttf --name serif [--set wght=800 opsz=144]
Writes studio/src/v4/kits/close-type/faces/<name>.json. Then add one line to faces/index.ts and put the licence into studio/public/fonts.
Needs: pip install fonttools skia-pathops uharfbuzz brotli"""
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
p.add_argument("--name", required=True)
p.add_argument("--set", nargs="*", default=[], help="axis values of a variable font, wght=800")
a = p.parse_args()
OUT = pathlib.Path(__file__).resolve().parent.parent / "studio/src/v4/kits/close-type/faces" / f"{a.name}.json"
CHARS = [chr(c) for c in range(33, 127)] + list("‘’“”–—…•€") + [chr(c) for c in range(0xC0, 0x100) if c not in (0xD7, 0xF7)]
font = TTFont(a.font)
if "fvar" in font:
    loc = {x.axisTag: x.defaultValue for x in font["fvar"].axes}
    loc.update({k: float(v) for k, v in (s.split("=") for s in a.set)})
    font = instancer.instantiateVariableFont(font, loc)
font.flavor = None
with tempfile.NamedTemporaryFile(suffix=".ttf") as tmp:
    font.save(tmp.name)
    shaper = hb.Font(hb.Face(pathlib.Path(tmp.name).read_bytes()))
cmap, glyphset = font.getBestCmap(), font.getGlyphSet()


def width(text):
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(shaper, buf, {"kern": True, "liga": False, "calt": False, "clig": False})
    return sum(g.x_advance for g in buf.glyph_positions)


glyphs, kern = {}, {}
for c in CHARS:
    if ord(c) not in cmap:
        continue
    path = pathops.Path()
    glyphset[cmap[ord(c)]].draw(path.getPen(glyphSet=glyphset))
    path.simplify(fix_winding=True, keep_starting_points=False)
    path.convertConicsToQuads()
    ops, pts = "", []
    for verb, args in path:   # raw verbs: one control point to a curve
        ops += {"MOVE": "M", "LINE": "L", "QUAD": "Q", "CUBIC": "C", "CLOSE": "Z"}[verb.name]
        pts += [v for x, y in args for v in (x, -y)]
    glyphs[c] = {"o": ops, "p": [round(v, 2) for v in pts], "a": width(c)}
for x, y in itertools.product(glyphs, glyphs):
    k = width(x + y) - glyphs[x]["a"] - glyphs[y]["a"]
    if k:
        kern[x + y] = k
cap = -min(glyphs["H"]["p"][1::2])
xh = -min(glyphs["x"]["p"][1::2])
OUT.write_text(json.dumps({"upm": font["head"].unitsPerEm, "cap": cap, "xh": xh, "space": width(" "), "glyphs": glyphs, "kern": kern}, separators=(",", ":"), ensure_ascii=False))
print(OUT, len(glyphs), "signs", len(kern), "pairs", OUT.stat().st_size // 1024, "KB")
