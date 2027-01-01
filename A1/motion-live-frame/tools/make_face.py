"""Turn an open licence font into a face of the kit: true outlines, widths and kerning in one small json.

.venv/bin/python tools/make_face.py <font.ttf|.otf|.woff|.woff2> <name> [--axes wght=800,wdth=90] [--add "ñç"]
Writes studio/src/v4/kits/live-frame/faces/<name>.json. Put the licence of the font (OFL.txt) beside it as <name>-OFL.txt and a line into CREDITS.txt.
Fonts: npm pack @fontsource/<font> holds woff2 files and the licence; "latin-900-normal" is the heavy latin one.
Units: 1000 is the height of a capital H, so `size` in film.ts is the height of a capital in px."""
import argparse
import io
import json
import pathlib

import uharfbuzz as hb
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("font"), p.add_argument("name"), p.add_argument("--axes", default=""), p.add_argument("--add", default="")
a = p.parse_args()
font = TTFont(a.font)
font.flavor = None
if "fvar" in font:
    want = dict((k, float(v)) for k, v in (q.split("=") for q in a.axes.split(",") if q))
    have = {x.axisTag: x.defaultValue for x in font["fvar"].axes}
    for k in want:
        if k not in have:
            raise SystemExit(f"this font has no axis {k}; it has {', '.join(have)}")
    font = instancer.instantiateVariableFont(font, {**have, **want})
elif a.axes:
    raise SystemExit("this font has no axes: leave --axes out")
buf = io.BytesIO()
font.save(buf)
cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
want = "".join(chr(c) for c in range(32, 127)) + "’‘“”–—…·éèàäöüß₹" + a.add
chars = [c for c in dict.fromkeys(want) if ord(c) in cmap]


def bounds(c):
    b = BoundsPen(glyphs)
    glyphs[cmap[ord(c)]].draw(b)
    return b.bounds or (0, 0, 0, 0)


k = 1000 / bounds("H")[3]
n = lambda v: round(v * k, 1) if round(v * k, 1) % 1 else int(round(v * k))


def outline(c):
    """A list of closed contours, y down, each an svg path of its own: the dot of an i is the last or first of two."""
    pen = DecomposingRecordingPen(glyphs)
    glyphs[cmap[ord(c)]].draw(pen)
    out, cur, at = [], [], None
    f = lambda q: f"{n(q[0])} {n(-q[1])}"
    for op, v in pen.value:
        if op == "moveTo":
            cur, at = [f"M{f(v[0])}"], v[0]
        elif op == "lineTo":
            cur.append(f"L{f(v[0])}")
            at = v[0]
        elif op == "curveTo":
            cur.append("C" + " ".join(map(f, v)))
            at = v[-1]
        elif op == "qCurveTo":
            pts = list(v)
            if pts[-1] is None:   # a contour without a point on the curve
                pts = pts[:-1]
                start = ((pts[-1][0] + pts[0][0]) / 2, (pts[-1][1] + pts[0][1]) / 2)
                cur, pts = [f"M{f(start)}"], pts + [start]
            for i, q in enumerate(pts[:-1]):
                e = pts[-1] if i == len(pts) - 2 else ((q[0] + pts[i + 1][0]) / 2, (q[1] + pts[i + 1][1]) / 2)
                cur.append(f"Q{f(q)} {f(e)}")
            if len(pts) == 1:
                cur.append(f"L{f(pts[0])}")
            at = pts[-1]
        elif op in ("closePath", "endPath"):
            out.append("".join(cur) + "Z")
    return out


hf = hb.Font(hb.Face(buf.getvalue()))


def shape(s):
    b = hb.Buffer()
    b.add_str(s)
    b.guess_segment_properties()
    hb.shape(hf, b, {"kern": True, "liga": False, "clig": False, "calt": False})
    return [q.x_advance for q in b.glyph_positions]


adv = {c: shape(c)[0] for c in chars}
kern = {}
for x in chars:
    for y in chars:
        if x.isalnum() or y.isalnum():
            d = n(shape(x + y)[0] - adv[x])
            if abs(d) >= 2:
                kern[x + y] = d
out = pathlib.Path(__file__).resolve().parent.parent / f"studio/src/v4/kits/live-frame/faces/{a.name}.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({"name": a.name, "x": n(bounds("x")[3]), "desc": n(-bounds("p")[1]), "adv": {c: n(v) for c, v in adv.items()}, "kern": kern, "path": {c: outline(c) for c in chars}}, ensure_ascii=False, separators=(",", ":")))
names = sorted(q.stem for q in out.parent.glob("*.json"))
ident = lambda q: "f_" + "".join(c if c.isalnum() else "_" for c in q)
(out.parent / "index.ts").write_text("// written by tools/make_face.py\n" + "".join(f'import {ident(q)} from "./{q}.json";\n' for q in names) + "export const FACES = { " + ", ".join(f'"{q}": {ident(q)}' for q in names) + " };\n")
miss = [c for c in want if ord(c) not in cmap]
print(f"{out.name}: {len(chars)} signs, {len(kern)} kerning pairs, {out.stat().st_size // 1024} KB" + (f", not in the font: {' '.join(miss)}" if miss else ""))
