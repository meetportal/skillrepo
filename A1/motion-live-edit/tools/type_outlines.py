"""Turn a variable font into outlines a film can bend, thin, squeeze and measure exactly.

.venv/bin/python tools/type_outlines.py studio/public/fonts/edit-Newsreader.woff2 --wght 300 700 --pin opsz=60 --out studio/src/v4/kits/live-edit/newsreader.json

Then add the file to FACES in studio/src/v4/kits/live-edit/face.ts.

Writes, for ASCII, western European letters, quotes, dashes and dotless i and j, the outline at each corner of the chosen axes (all corners share the same points,
so the kit blends between them), the advance widths and the kerning pairs. Italics are a second call with the italic file."""
import argparse
import itertools
import json
import pathlib

import uharfbuzz as hb
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

p = argparse.ArgumentParser()
p.add_argument("font", type=pathlib.Path)
p.add_argument("--wght", type=float, nargs=2, default=[400, 700])
p.add_argument("--wdth", type=float, nargs=2)
p.add_argument("--pin", nargs="*", default=[], help="fix other axes, for example opsz=60")
p.add_argument("--out", type=pathlib.Path, required=True)
a = p.parse_args()

CHARS = [chr(c) for c in range(33, 127)] + ["ı", "ȷ", "‘", "’", "“", "”", "–", "—", "…", "•", "€"] + [chr(c) for c in range(0xA1, 0x100) if c != 0xAD]
corners = list(itertools.product(a.wdth or [None], a.wght))
sources = []
for wdth, wght in corners:
    font = TTFont(a.font)
    loc = {**{q.split("=")[0]: float(q.split("=")[1]) for q in a.pin}, "wght": wght, **({"wdth": wdth} if wdth else {})}
    font = instancer.instantiateVariableFont(font, loc, overlap=False)
    font.flavor = None
    tmp = pathlib.Path(f"/tmp/_type_{wdth}_{wght}.ttf")
    font.save(tmp)
    sources.append((font, hb.Font(hb.Face(tmp.read_bytes()))))
    tmp.unlink()

cmap = sources[0][0].getBestCmap()
chars = [c for c in CHARS if ord(c) in cmap]


def flat(font, name):
    pen = DecomposingRecordingPen(font.getGlyphSet())
    font.getGlyphSet()[name].draw(pen)
    ops, pts = "", []
    for op, args in pen.value:
        if op == "qCurveTo":
            args = list(args)
            offs, end = args[:-1], args[-1]
            for i, q in enumerate(offs):
                on = end if i == len(offs) - 1 else ((q[0] + offs[i + 1][0]) / 2, (q[1] + offs[i + 1][1]) / 2)
                ops += "Q"
                pts += [q[0], q[1], on[0], on[1]]
        elif op in ("moveTo", "lineTo"):
            ops += "M" if op == "moveTo" else "L"
            pts += [args[0][0], args[0][1]]
        elif op == "curveTo":
            ops += "C"
            pts += [v for q in args for v in q]
        else:
            ops += "Z"
    return ops, [round(v, 1) for v in pts]


def width(hbfont, text):
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(hbfont, buf, {"kern": True, "liga": False, "calt": False, "clig": False})
    return sum(g.x_advance for g in buf.glyph_positions)


glyphs, kern = {}, {}
for c in chars:
    outs = [flat(f, cmap[ord(c)]) for f, _ in sources]
    assert len({o for o, _ in outs}) == 1, f"outlines of {c} do not match"
    glyphs[c] = {"o": outs[0][0], "p": [q for _, q in outs], "a": [width(h, c) for _, h in sources]}
for bare, dotted in (("ı", "i"), ("ȷ", "j")):
    if bare in glyphs:
        continue
    g = glyphs[dotted]
    parts, n = [], 0
    for contour in g["o"].split("Z")[:-1]:
        size = 2 * sum({"M": 1, "L": 1, "Q": 2, "C": 3}[o] for o in contour)
        parts.append((min(g["p"][0][n + 1:n + size:2]), contour + "Z", n, n + size))
        n += size
    body = [q for q in parts if q[0] < max(v[0] for v in parts)]
    glyphs[bare] = {"o": "".join(q[1] for q in body), "p": [[v for q in body for v in m[q[2]:q[3]]] for m in g["p"]], "a": g["a"]}
plain = [c for c in chars if ord(c) < 127 or c in "‘’“”–—…"]
for x, y in itertools.product(plain, plain):
    k = [width(h, x + y) - glyphs[x]["a"][i] - glyphs[y]["a"][i] for i, (_, h) in enumerate(sources)]
    if any(k):
        kern[x + y] = k
f0 = sources[0][0]
a.out.write_text(json.dumps({
    "upm": f0["head"].unitsPerEm, "cap": f0["OS/2"].sCapHeight, "xh": f0["OS/2"].sxHeight,
    "wght": a.wght, "wdth": a.wdth, "space": [width(h, " ") for _, h in sources], "glyphs": glyphs, "kern": kern,
}, separators=(",", ":"), ensure_ascii=False))
print(a.out, len(glyphs), "signs", len(kern), "pairs", a.out.stat().st_size // 1024, "KB")
