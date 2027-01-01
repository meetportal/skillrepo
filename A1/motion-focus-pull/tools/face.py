"""Bake a font into outlines for this kit: letters, widths and kerning as one small JSON, no font loading in the browser, same sizes in picture and check.

.venv/bin/python tools/face.py <font.woff2 or .ttf> --name <name> [--wght 600] [--opsz 40] [--kern rf=36] [--license OFL.txt]

Writes studio/src/v4/kits/focus-pull/faces/<name>.json and adds the face to faces/index.ts. With --license the licence text is laid beside it as OFL-<name>.txt.
Only open licences (OFL, Apache). Letters contained: a to z, A to Z, common accents of European and transliterated Indian text, punctuation."""
import argparse
import json
import pathlib
import shutil

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

DIR = pathlib.Path(__file__).resolve().parent.parent / "studio/src/v4/kits/focus-pull/faces"
CHARS = " abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.,:;!?'\"’‘“”-–—…/&@()+%*#₹€$£éèêáàâäöüßñçíóúāīūÉÖÜÄ0123456789"

p = argparse.ArgumentParser()
p.add_argument("font", type=pathlib.Path)
p.add_argument("--name", required=True)
p.add_argument("--wght", type=float)
p.add_argument("--wdth", type=float)
p.add_argument("--opsz", type=float)
p.add_argument("--kern", action="append", default=[], metavar="rf=36", help="open (or close, rf=-10) a pair by hand, thousandths of the size; once for each pair")
p.add_argument("--license", type=pathlib.Path)
a = p.parse_args()
if not a.name.isalnum() or not a.name.islower():
    raise SystemExit("name: small letters only, for example hanken")
f = TTFont(a.font)
want = {k: v for k, v in (("wght", a.wght), ("wdth", a.wdth), ("opsz", a.opsz)) if v is not None}
if "fvar" in f:
    axes = {x.axisTag: x for x in f["fvar"].axes}
    for k, v in want.items():
        if k not in axes:
            raise SystemExit(f"{a.font.name} has no axis {k}, only {', '.join(axes)}")
        if not axes[k].minValue <= v <= axes[k].maxValue:
            raise SystemExit(f"{k} {v} is outside {axes[k].minValue} to {axes[k].maxValue}")
    f = instantiateVariableFont(f, {k: want.get(k, x.defaultValue) for k, x in axes.items()})
elif want:
    raise SystemExit(f"{a.font.name} is not variable: leave out {' and '.join('--' + k for k in want)}")
f.flavor = None
tmp = DIR / f".{a.name}.ttf"
DIR.mkdir(parents=True, exist_ok=True)
f.save(tmp)
upm, cmap, glyphs = f["head"].unitsPerEm, f.getBestCmap(), f.getGlyphSet()
k = 1000 / upm
have = [c for c in dict.fromkeys(CHARS) if ord(c) in cmap]
out = {}
for c in have:
    g = glyphs[cmap[ord(c)]]
    pen = SVGPathPen(glyphs, ntos=lambda v: f"{round(v, 1):g}")
    g.draw(TransformPen(pen, (k, 0, 0, -k, 0, 0)))
    b = BoundsPen(glyphs)
    g.draw(b)
    x0, y0, x1, y1 = b.bounds or (0, 0, 0, 0)
    out[c] = [round(g.width * k, 1), pen.getCommands(), [round(v * k, 1) for v in (x0, -y1, x1, -y0)]]
font = hb.Font(hb.Face(tmp.read_bytes()))
tmp.unlink()


def width(s):
    b = hb.Buffer()
    b.add_str(s)
    b.guess_segment_properties()
    hb.shape(font, b, {"kern": True, "liga": False, "calt": False})
    return sum(q.x_advance for q in b.glyph_positions) * k


one = {c: width(c) for c in have}
kern = {}
for x in have:
    for y in have:
        if x.isdigit() or y.isdigit():
            continue
        d = round(width(x + y) - one[x] - one[y], 1)
        if abs(d) >= 1:
            kern[x + y] = d


for q in a.kern:
    pair, _, v = q.partition("=")
    if len(pair) != 2 or not v.lstrip("-").isdigit():
        raise SystemExit(f"--kern {q}: write a pair and a number, for example rf=36")
    kern[pair] = float(v)

name = f["name"].getDebugName(16) or f["name"].getDebugName(1)
(DIR / f"{a.name}.json").write_text(json.dumps({"family": name, "axes": want, "cap": -out["H"][2][1], "x": -out["x"][2][1], "glyphs": out, "kern": kern}, ensure_ascii=False, separators=(",", ":")))
if a.license:
    shutil.copy(a.license, DIR / f"OFL-{a.name}.txt")
names = sorted(q.stem for q in DIR.glob("*.json"))
(DIR / "index.ts").write_text("// written by tools/face.py\n" + "".join(f'import {n} from "./{n}.json";\n' for n in names) + "\nexport const FACES = { " + ", ".join(names) + " } as const;\n")
print(f"{a.name}: {name} {want or ''}, {len(out)} letters, {len(kern)} pairs, {(DIR / (a.name + '.json')).stat().st_size // 1000} kB. Use it with face: \"{a.name}\"")
