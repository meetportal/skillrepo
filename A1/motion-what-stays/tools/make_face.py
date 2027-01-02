"""Turn an open licence TTF or OTF into a face of this kit: outlines, widths, kerning and ligatures in one small json.

.venv/bin/python tools/make_face.py <name> <font.ttf> [--axes wght=450,opsz=18] [--licence OFL.txt]
Writes studio/src/v4/kits/what-stays/faces/<name>.json, copies the licence beside it and writes the list faces/index.ts again.
Call the italic of a face <name>-italic and the heavy cut <name>-bold: then *words* and **words** in a text use them."""
import argparse
import io
import json
import pathlib
import re
import shutil

import uharfbuzz as hb
from fontTools.pens.areaPen import AreaPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

p = argparse.ArgumentParser()
p.add_argument("name")
p.add_argument("font", type=pathlib.Path)
p.add_argument("--axes", default="")
p.add_argument("--licence", type=pathlib.Path, help="the licence file that came with the font")
a = p.parse_args()
if not re.fullmatch(r"[a-z][a-z0-9]*(-italic|-bold)?", a.name):
    raise SystemExit("a name is small letters, with -italic or -bold at the end for a second cut")
OUT = pathlib.Path(__file__).resolve().parent.parent / "studio/src/v4/kits/what-stays/faces"
OUT.mkdir(parents=True, exist_ok=True)
U = 2000
font = TTFont(a.font)
if "fvar" in font:
    want = {k: float(v) for k, v in (q.split("=") for q in a.axes.split(",") if q)}
    font = instantiateVariableFont(font, {x.axisTag: want.get(x.axisTag, x.defaultValue) for x in font["fvar"].axes}, overlap=False)
buf = io.BytesIO()
font.save(buf)
face = hb.Face(buf.getvalue())
shaper = hb.Font(face)
k = U / font["head"].unitsPerEm
cmap, glyphs, order = font.getBestCmap(), font.getGlyphSet(), font.getGlyphOrder()
CHARS = [chr(c) for c in range(33, 127)] + list("£§©«°·»¿¡×–—‘’“”„•…€₹") + list("ÀÁÂÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÖØÙÚÛÜßàáâäåæçèéêëìíîïñòóôöøùúûüÿĀāĒēĪīŌōŪūŒœŚśŠšŽž")
CHARS = [c for c in CHARS if ord(c) in cmap]


def shape(text):
    b = hb.Buffer()
    b.add_str(text)
    b.guess_segment_properties()
    hb.shape(shaper, b, {"kern": True, "liga": True, "calt": False, "clig": False, "dlig": False})
    return b.glyph_infos, b.glyph_positions


def outline(name):
    path, area, box = SVGPathPen(glyphs, lambda v: str(round(v))), AreaPen(glyphs), BoundsPen(glyphs)
    for pen in (path, area, box):
        glyphs[name].draw(TransformPen(pen, (k, 0, 0, -k, 0, 0)))
    return path.getCommands(), round(abs(area.value)), [round(v) for v in (box.bounds or (0, 0, 0, 0))]


def one(text):
    i, q = shape(text)
    d, area, box = outline(order[i[0].codepoint])
    return [round(q[0].x_advance * k), d, area, *box]


out = {c: one(c) for c in CHARS}
lig = {}
for s in ("ffi", "ffl", "ff", "fi", "fl"):
    i, _ = shape(s)
    if len(i) == 1:
        lig[s] = one(s)
plain = [c for c in CHARS if ord(c) < 127 or c in "–—‘’“”…"]
kern = {}
for x in plain + [" "]:
    for y in plain + [" "]:
        if x == y == " ":
            continue
        i, q = shape(x + y)
        if len(i) != 2:
            continue
        v = round((q[0].x_advance + q[1].x_offset) * k) - (out[x][0] if x != " " else round(shape(" ")[1][0].x_advance * k))
        if abs(v) >= 10:
            kern[x + y] = v
g = {"name": a.name, "upm": U, "space": round(shape(" ")[1][0].x_advance * k), "xh": -out["x"][4], "cap": -out["H"][4], "asc": -out["d"][4], "desc": out["p"][6], "glyphs": out, "lig": lig, "kern": kern}
(OUT / f"{a.name}.json").write_text(json.dumps(g, ensure_ascii=False, separators=(",", ":")))
base = a.name.split("-")[0]
if a.licence:
    shutil.copy(a.licence, OUT / f"{base}-LICENCE.txt")
names = sorted(f.stem for f in OUT.glob("*.json"))
(OUT / "index.ts").write_text("// written by tools/make_face.py\n" + "".join(f'import {n.replace("-", "_")} from "./{n}.json";\n' for n in names) + "\nexport const FACES = { " + ", ".join(f'"{n}": {n.replace("-", "_")}' for n in names) + " };\n")
print(f"{a.name}: {len(out)} signs, {len(kern)} pairs, {(OUT / f'{a.name}.json').stat().st_size // 1024} kB, x height {g['xh'] / U:.3f}")
