"""Turn an open licence font file into a face of the kit: outlines, widths, kerning and the measures the check needs.

.venv/bin/pip install -q fonttools brotli uharfbuzz skia-pathops      (once, only for this tool)
.venv/bin/python tools/add_face.py <name> <font.ttf> --licence <OFL.txt> --kind "one line on its character" [--set wght=900 --set opsz=72]

Writes studio/src/v4/kits/type-cast/faces/<name>.json and <name>-OFL.txt and renews faces.ts. Use the name as `face` in the cast."""
import argparse
import io
import json
import pathlib
import re
import shutil

import pathops
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

KIT = pathlib.Path(__file__).resolve().parent.parent / "studio/src/v4/kits/type-cast"
CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:;!?'\u2019\u2018\"\u201c\u201d-\u2013\u2014\u2026&()/@+*%#\u20b9\u20ac$\u00e9\u00e8\u00ea\u00e0\u00e4\u00f6\u00fc\u00df\u00f1\u00e7\u00c9\u00c4\u00d6\u00dc"

p = argparse.ArgumentParser()
p.add_argument("name"), p.add_argument("font", type=pathlib.Path)
p.add_argument("--licence", type=pathlib.Path, required=True)
p.add_argument("--kind", default="")
p.add_argument("--set", action="append", default=[], metavar="axis=value")
a = p.parse_args()
if not re.fullmatch(r"[a-z][a-z0-9-]*", a.name):
    raise SystemExit("name: small letters, digits and hyphens, for example dela")
font = TTFont(a.font)
if "fvar" in font:
    want = {k: float(v) for k, v in (q.split("=") for q in a.set)}
    axes = {x.axisTag: x.defaultValue for x in font["fvar"].axes}
    if unknown := set(want) - set(axes):
        raise SystemExit(f"no axis {unknown}; this font has {[(x.axisTag, x.minValue, x.maxValue) for x in font['fvar'].axes]}")
    font = instantiateVariableFont(font, {**axes, **want})
elif a.set:
    raise SystemExit("this font has no axes")
buf = io.BytesIO(); font.flavor = None; font.save(buf)
hbf = hb.Font(hb.Face(buf.getvalue()))
cmap, glyphs, upm = font.getBestCmap(), font.getGlyphSet(), font["head"].unitsPerEm
K = 1000 / upm
OFF = {"liga": False, "clig": False, "dlig": False, "calt": False}


def shape(text):
    b = hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(hbf, b, OFF)
    return [(i.codepoint, q.x_advance) for i, q in zip(b.glyph_infos, b.glyph_positions)]


def path(ch):
    raw = pathops.Path(); glyphs[font.getGlyphName(shape(ch)[0][0])].draw(raw.getPen(glyphSet=glyphs))
    raw.simplify(fix_winding=True, keep_starting_points=False)
    pen = SVGPathPen(None, ntos=lambda v: str(round(v))); raw.draw(TransformPen(pen, (K, 0, 0, -K, 0, 0)))
    b = raw.bounds if len(list(raw.segments)) else (0, 0, 0, 0)
    return pen.getCommands(), [round(b[0] * K), round(-b[3] * K), round(b[2] * K), round(-b[1] * K)]


out = {}
for ch in CHARS:
    if ord(ch) in cmap:
        d, box = path(ch)
        out[ch] = {"d": d, "w": round(shape(ch)[0][1] * K), "b": box}
missing = "".join(c for c in CHARS if c not in out)
kern = {}
keys = [c for c in out if c != " "]
for l in keys:
    for r in keys:
        s = shape(l + r)
        if len(s) == 2 and abs(v := round((s[0][1] - shape(l)[0][1]) * K)) > 1:
            kern.setdefault(l, {})[r] = v
xh, cap = -out["x"]["b"][1], -out["H"]["b"][1]
if xh < 0.56 * cap * 1.0 and out["a"]["d"] == out["A"]["d"]:
    raise SystemExit("capitals only: not for this kit")


def across(ch, y):
    """Thickness of the first stroke a level line meets, in thousandths."""
    import numpy as np
    from PIL import Image, ImageDraw
    w = Image.new("L", (1600, 1600)); d = ImageDraw.Draw(w)
    cur, polys = [], []
    for verb, nums in re.findall(r"([MLHVQCZ])([^MLHVQCZ]*)", out[ch]["d"]):
        n = [float(v) for v in re.findall(r"-?[\d.]+", nums)]
        if verb == "M": cur = [(n[0], n[1])]; polys.append(cur)
        elif verb == "L": cur += zip(n[::2], n[1::2])
        elif verb == "H": cur += [(v, cur[-1][1]) for v in n]
        elif verb == "V": cur += [(cur[-1][0], v) for v in n]
        elif verb in "QC":
            k = 4 if verb == "Q" else 6
            for i in range(0, len(n), k):
                q = [cur[-1]] + list(zip(n[i:i + k:2], n[i + 1:i + k:2]))
                for s in range(1, 13):
                    r = q
                    while len(r) > 1: r = [tuple(u + (v - u) * s / 12 for u, v in zip(*z)) for z in zip(r, r[1:])]
                    cur.append(r[0])
    area = lambda P: sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(P, P[1:] + P[:1])) / 2
    big = max(polys, key=lambda P: abs(area(P)))
    for P in sorted(polys, key=lambda P: -abs(area(P))):
        d.polygon([(x + 200, 400 - y) for x, y in P], fill=255 if area(P) * area(big) > 0 else 0)
    A = np.asarray(w) > 128
    def first(v):
        i = np.flatnonzero(v); return 0 if not len(i) else int(np.argmin(v[i[0]:])) or len(v) - i[0]
    return first(A[400 + y]), first(A[:, 200 + (out[ch]["b"][0] + out[ch]["b"][2]) // 2]), A.sum()


side, top, ink = across("o", xh // 2)
word = "handgloves"
adv = sum(out[c]["w"] for c in word)
inks = sum(across(c, xh // 2)[2] for c in word)
italic = round(-font["post"].italicAngle, 1)
face = {"kind": a.kind, "xh": xh, "cap": cap, "asc": -out["d"]["b"][1], "desc": out["g"]["b"][3],
        "black": round(inks / (adv * xh), 3), "wide": round(adv / len(word) / xh, 3), "contrast": round(side / max(top, 1), 2), "slant": italic, "stem": round(side / xh, 3),
        "glyphs": out, "kern": kern}
(KIT / "faces").mkdir(exist_ok=True)
(KIT / "faces" / f"{a.name}.json").write_text(json.dumps(face, ensure_ascii=False, separators=(",", ":")))
shutil.copy(a.licence, KIT / "faces" / f"{a.name}-OFL.txt")
names = sorted(q.stem for q in (KIT / "faces").glob("*.json"))
var = lambda n: re.sub(r"-(\w)", lambda m: m[1].upper(), n)
(KIT / "faces.ts").write_text("// Written by tools/add_face.py\n" + "".join(f'import {var(n)} from "./faces/{n}.json";\n' for n in names) +
    '\nexport type Glyph = { d: string; w: number; b: number[] };\nexport type Face = { kind: string; xh: number; cap: number; asc: number; desc: number; black: number; wide: number; contrast: number; slant: number; stem: number; glyphs: Record<string, Glyph>; kern: Record<string, Record<string, number>> };\n' +
    "export const FACES = { " + ", ".join(f'"{n}": {var(n)}' for n in names) + " } as unknown as Record<FaceName, Face>;\nexport type FaceName = " + " | ".join(f'"{n}"' for n in names) + ";\n")
print(f"{a.name}: x {xh} cap {cap} black {face['black']} wide {face['wide']} contrast {face['contrast']} slant {italic} stem {face['stem']}" + (f"   missing: {missing}" if missing else ""))
