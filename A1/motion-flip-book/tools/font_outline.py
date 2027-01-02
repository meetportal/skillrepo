"""Turn a font (static or variable, one weight) into outlines the kit can print on a bending page.

.venv/bin/python tools/font_outline.py studio/public/fonts/<file>.woff2 --name <name> [--wght 700] [--wdth 90] [--opsz 48]

Writes studio/src/v4/kits/flip-book/fonts/<name>.json and puts it in fonts/index.ts, so that `font: "<name>"` works in a film.
Holds ASCII, western European letters, quotes, dashes, with advance widths and kerning. Put the licence of the font beside the font file."""
import argparse
import itertools
import json
import pathlib
import re
import tempfile

import uharfbuzz as hb
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent
p = argparse.ArgumentParser()
p.add_argument("font", type=pathlib.Path)
p.add_argument("--name", required=True)
for ax in ("wght", "wdth", "opsz", "SOFT", "WONK"):
    p.add_argument(f"--{ax}", type=float)
a = p.parse_args()
if not re.fullmatch(r"[a-z][a-z0-9]*", a.name):
    raise SystemExit(f"name '{a.name}': small letters and digits only, for example bitter700")
CHARS = [chr(c) for c in range(33, 127)] + list("‘’“”–—…•€") + [chr(c) for c in range(0xA1, 0x100) if c != 0xAD]
font = TTFont(a.font)
if "fvar" in font:
    axes = {x.axisTag: x for x in font["fvar"].axes}
    loc = {t: getattr(a, t, None) if getattr(a, t, None) is not None else x.defaultValue for t, x in axes.items()}
    for t, v in loc.items():
        if not axes[t].minValue <= v <= axes[t].maxValue:
            raise SystemExit(f"{t} {v}: this font goes from {axes[t].minValue} to {axes[t].maxValue}")
    font = instancer.instantiateVariableFont(font, loc)
elif a.wght:
    print("a static font: --wght is ignored")
font.flavor = None
with tempfile.NamedTemporaryFile(suffix=".ttf") as tmp:
    font.save(tmp.name)
    shaper = hb.Font(hb.Face(pathlib.Path(tmp.name).read_bytes()))
cmap, gs = font.getBestCmap(), font.getGlyphSet()


def flat(name):
    pen = DecomposingRecordingPen(gs)
    gs[name].draw(pen)
    ops, pts = "", []
    for op, args in pen.value:
        if op == "qCurveTo":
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


def width(text):
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(shaper, buf, {"kern": True, "liga": False, "calt": False, "clig": False})
    return sum(g.x_advance for g in buf.glyph_positions)


chars = [c for c in CHARS if ord(c) in cmap]
glyphs = {c: dict(zip("op", flat(cmap[ord(c)])), a=width(c)) for c in chars}
kern = {x + y: k for x, y in itertools.product(chars, chars) if (k := width(x + y) - glyphs[x]["a"] - glyphs[y]["a"])}
upm = font["head"].unitsPerEm
box = [v for o, q in [flat(cmap[ord("H")])] for v in q[1::2]]
out = ROOT / "studio/src/v4/kits/flip-book/fonts" / f"{a.name}.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({"upm": upm, "cap": max(box), "space": width(" "), "glyphs": glyphs, "kern": kern}, separators=(",", ":"), ensure_ascii=False))
names = sorted(q.stem for q in out.parent.glob("*.json"))
(out.parent / "index.ts").write_text("// written by tools/font_outline.py\n" + "".join(f'import {n} from "./{n}.json";\n' for n in names) + "\nexport const FONTS: Record<string, unknown> = { " + ", ".join(names) + " };\n")
print(out.relative_to(ROOT), len(glyphs), "signs", len(kern), "pairs", out.stat().st_size // 1024, "KB. Fonts of the kit:", ", ".join(names))
