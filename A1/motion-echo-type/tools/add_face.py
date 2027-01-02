"""Turn an open licence font into outlines the kit can draw and measure: studio/src/v4/kits/echo-type/faces/<name>.json

.venv/bin/python tools/add_face.py <font.woff2 or .ttf> <name> [wght=900 wdth=100 ...]
Axes only for variable fonts. Put the licence text beside the font in studio/public/fonts/ and add one line to CREDITS.txt.
Needs: pip install fonttools brotli uharfbuzz"""
import io
import json
import pathlib
import sys

import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

if len(sys.argv) < 3:
    raise SystemExit(__doc__)
src, name = pathlib.Path(sys.argv[1]), sys.argv[2]
font = TTFont(src)
axes = {k: float(v) for k, v in (q.split("=") for q in sys.argv[3:])}
if "fvar" in font:
    have = {x.axisTag: x for x in font["fvar"].axes}
    for k in axes:
        if k not in have:
            raise SystemExit(f"axis {k} does not exist in this font; it has {' '.join(f'{x.axisTag} {x.minValue:g} to {x.maxValue:g}' for x in have.values())}")
    font = instantiateVariableFont(font, {k: axes.get(k, x.defaultValue) for k, x in have.items()}, overlap=True)
elif axes:
    raise SystemExit("this font has no axes")
font.flavor = None
buf = io.BytesIO(); font.save(buf)
# overlapping parts of variable glyphs would show as seams in outline rows
try:
    from fontTools.ttLib.removeOverlaps import removeOverlaps
    removeOverlaps(font)
except ImportError:
    print("note: pip install skia-pathops removes overlaps inside letters; without it outline rows may show inner lines")
cmap, gs = font.getBestCmap(), font.getGlyphSet()
chars = [c for c in map(chr, range(32, 127)) if ord(c) in cmap] + [c for c in "’‘“”…–—·•→←↑↓₹" if ord(c) in cmap]
up = font["head"].unitsPerEm


def bounds(c):
    p = BoundsPen(gs); gs[cmap[ord(c)]].draw(p)
    return p.bounds or (0, 0, 0, 0)


out = {"name": name, "upm": up, "cap": round(bounds("H")[3]), "x": round(bounds("x")[3]), "glyphs": {}, "kern": {}}
for c in chars:
    p = SVGPathPen(gs, ntos=lambda v: f"{v:.0f}"); gs[cmap[ord(c)]].draw(p)
    b = bounds(c)
    out["glyphs"][c] = [round(gs[cmap[ord(c)]].width), p.getCommands(), *[round(v) for v in b]]
hf = hb.Font(hb.Face(buf.getvalue()))


def adv(s):
    b = hb.Buffer(); b.add_str(s); b.guess_segment_properties(); hb.shape(hf, b, {"liga": False, "calt": False})
    return sum(p.x_advance for p in b.glyph_positions)


single = {c: adv(c) for c in chars}
for a in chars:
    for b in chars:
        k = adv(a + b) - single[a] - single[b]
        if k:
            out["kern"][a + b] = k
dest = pathlib.Path(__file__).resolve().parent.parent / f"studio/src/v4/kits/echo-type/faces/{name}.json"
dest.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
print(dest.name, f"{dest.stat().st_size // 1024} kB, {len(chars)} characters, {len(out['kern'])} kerning pairs, capital {out['cap'] / up:.2f} em")
