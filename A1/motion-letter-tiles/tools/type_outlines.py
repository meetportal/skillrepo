"""Turn a font into the two cuts a tile film needs: a heavy one for the tiles, a calmer one for plain lines. Outlines, measured boxes, widths, kerning.

.venv/bin/python tools/type_outlines.py studio/public/fonts/tiles-hanken.woff2 --tile wght=800 --text wght=600 --out studio/src/v4/kits/letter-tiles/hanken.json

A font with a width axis: --tile wght=700,wdth=100. A font without axes: leave --tile and --text out. Then one line in kits/letter-tiles/faces.ts."""
import argparse
import itertools
import json
import pathlib
import tempfile

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("font", type=pathlib.Path)
p.add_argument("--tile", default="", help="axes of the heavy cut, for example wght=800")
p.add_argument("--text", default="", help="axes of the calm cut, for example wght=600")
p.add_argument("--out", type=pathlib.Path, required=True)
a = p.parse_args()
CHARS = [chr(c) for c in range(33, 127)] + list("‘’“”–—…•€₹àáâäæçèéêëíîïñóôöøùúûüßÄÅÆÇÉÈÑÖØÜ¿¡")


def cut(axes):
    font = TTFont(a.font)
    if axes:
        font = instancer.instantiateVariableFont(font, {k: float(v) for k, v in (q.split("=") for q in axes.split(","))})
    font.flavor = None
    with tempfile.NamedTemporaryFile(suffix=".ttf") as t:
        font.save(t.name)
        face = hb.Font(hb.Face(pathlib.Path(t.name).read_bytes()))
    k = 1000 / font["head"].unitsPerEm
    cmap, gs = font.getBestCmap(), font.getGlyphSet()

    def width(s):
        b = hb.Buffer(); b.add_str(s); b.guess_segment_properties()
        hb.shape(face, b, {"kern": True, "liga": False, "calt": False, "clig": False})
        return sum(g.x_advance for g in b.glyph_positions) * k

    from fontTools.pens.transformPen import TransformPen
    glyphs, kern = {}, {}
    chars = [c for c in CHARS if ord(c) in cmap]
    for c in chars:
        pen, box = SVGPathPen(gs, ntos=lambda v: f"{v:.0f}"), BoundsPen(gs)
        gs[cmap[ord(c)]].draw(TransformPen(pen, (k, 0, 0, -k, 0, 0)))
        gs[cmap[ord(c)]].draw(TransformPen(box, (k, 0, 0, -k, 0, 0)))
        glyphs[c] = {"d": pen.getCommands(), "a": round(width(c)), "b": [round(v) for v in box.bounds]}
    for x, y in itertools.product(chars, chars):
        v = round(width(x + y) - glyphs[x]["a"] - glyphs[y]["a"])
        if abs(v) > 2:
            kern[x + y] = v
    return {"cap": -glyphs["H"]["b"][1], "xh": -glyphs["x"]["b"][1], "space": round(width(" ")), "glyphs": glyphs, "kern": kern}


a.out.write_text(json.dumps({"tile": cut(a.tile), "text": cut(a.text)}, separators=(",", ":"), ensure_ascii=False))
print(a.out, a.out.stat().st_size // 1024, "KB")
