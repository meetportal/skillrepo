"""Make one typeface ready for a page: outlines for text and display size, light to bold, roman, italic and true small caps, with kerning and f ligatures.

.venv/bin/python tools/type_cuts.py --name garamond --roman EBGaramond.ttf --italic EBGaramond-Italic.ttf --wght 400 800 [--opsz 10 72] [--wdth 100] --out studio/src/v4/kits/long-page/faces/garamond.json

Fonts are the variable files of an open licence family (ttf or woff2). --opsz only if the family has an optical size axis: first value for text, second for headlines.
Afterwards: one import and one word in FACES in kits/long-page/type.ts, and the licence file into studio/public/fonts."""
import argparse
import io
import itertools
import json
import pathlib

import uharfbuzz as hb
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

p = argparse.ArgumentParser()
p.add_argument("--name", required=True)
p.add_argument("--roman", type=pathlib.Path, required=True)
p.add_argument("--italic", type=pathlib.Path, required=True)
p.add_argument("--wght", type=float, nargs=2, default=[400, 700])
p.add_argument("--opsz", type=float, nargs=2)
p.add_argument("--wdth", type=float)
p.add_argument("--out", type=pathlib.Path, required=True)
a = p.parse_args()
LETTERS = [chr(c) for c in range(33, 127)]
MORE = list("‘’“”–—…·•†‡§¶£€¿¡«»°×") + list("ÀÁÂÄÅÆÇÈÉÊËÍÎÑÓÔÖØÙÚÛÜßàáâäåæçèéêëìíîïñòóôöøùúûüāēīōūṭḍṇ") + list("ˈˌːəɪʃʒŋɔʊæðθɑɛʌɒɹ") + list("❦❧☙←→↑↓")
LIGA = {"\ufb00": "ff", "\ufb01": "fi", "\ufb02": "fl", "\ufb03": "ffi", "\ufb04": "ffl"}


def flat(gs, name):
    pen = DecomposingRecordingPen(gs)
    gs[name].draw(pen)
    ops, pts = "", []
    for op, args in pen.value:
        if op == "qCurveTo":
            args = list(args)
            if args[-1] is None:
                raise SystemExit(f"{name}: closed quadratic without a point on the line")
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
    return ops, [round(v) for v in pts]


def shape(font, text, **features):
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(font, buf, {"kern": True, "liga": False, "clig": False, "calt": False, **features})
    return buf


def cut(path, caps=False):
    corners = list(itertools.product(a.opsz or [None], a.wght))
    fonts = []
    for opsz, wght in corners:
        f = TTFont(path)
        axes = {x.axisTag: x.defaultValue for x in f["fvar"].axes}
        axes["wght"] = wght
        if opsz and "opsz" in axes:
            axes["opsz"] = opsz
        if a.wdth and "wdth" in axes:
            axes["wdth"] = a.wdth
        f = instancer.instantiateVariableFont(f, axes, overlap=False)
        f.flavor = None
        b = io.BytesIO()
        f.save(b)
        fonts.append((f, hb.Font(hb.Face(b.getvalue()))))
    cmap, order = fonts[0][0].getBestCmap(), fonts[0][0].getGlyphOrder()
    sets = [f.getGlyphSet() for f, _ in fonts]
    feat = {"smcp": True} if caps else {}
    glyphs, kern = {}, {}
    chars = [c for c in LETTERS + MORE if ord(c) in cmap]
    for c in chars + ([] if caps else list(LIGA)):
        text = LIGA.get(c, c)
        shapes = [shape(h, text, **(feat if c in chars else {"liga": True})) for _, h in fonts]
        if len(shapes[0].glyph_infos) != 1:
            continue
        names = [order[s.glyph_infos[0].codepoint] for s in shapes]
        outs = [flat(gs, n) for gs, n in zip(sets, names)]
        if len({o for o, _ in outs}) != 1:
            raise SystemExit(f"outlines of {c} do not match between the sizes")
        glyphs[c] = {"o": outs[0][0], "p": [q for _, q in outs], "a": [round(s.glyph_positions[0].x_advance) for s in shapes]}
    body = [c for c in chars if c.isalpha() or c in ".,:;!?'\"‘’“”-–—()*†‡/"]
    width = [{c: glyphs[c]["a"][i] for c in body} for i in range(len(fonts))]
    for x, y in itertools.product(body, body):
        k = [sum(q.x_advance for q in shape(h, x + y, **feat).glyph_positions) - width[i][x] - width[i][y] for i, (_, h) in enumerate(fonts)]
        if max(map(abs, k)) >= 4:
            kern[x + y] = [round(v) for v in k]
    f0 = fonts[0][0]
    return {"space": [round(shape(h, " ").glyph_positions[0].x_advance) for _, h in fonts], "glyphs": glyphs, "kern": kern}, f0


roman, f0 = cut(a.roman)
italic, _ = cut(a.italic)
caps, _ = cut(a.roman, True)
os2 = f0["OS/2"]
a.out.parent.mkdir(parents=True, exist_ok=True)
a.out.write_text(json.dumps({"name": a.name, "upm": f0["head"].unitsPerEm, "cap": os2.sCapHeight, "xh": os2.sxHeight, "wght": a.wght, "opsz": bool(a.opsz), "roman": roman, "italic": italic, "caps": caps}, separators=(",", ":"), ensure_ascii=False))
print(a.out, [len(q["glyphs"]) for q in (roman, italic, caps)], "signs", len(roman["kern"]), "pairs", a.out.stat().st_size // 1024, "KB")
