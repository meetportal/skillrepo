"""Make a still font out of a variable one, for studio/public/fonts/.

.venv/bin/python tools/static_font.py <in.ttf or .woff2> studio/public/fonts/<Name>.ttf wght=500 [wdth=100 ...]     without axis values: lists the axes.
Overlapping strokes are joined, or the light would run through the inside of an m. Needs fonttools, brotli, skia-pathops."""
import sys

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import OverlapMode, instantiateVariableFont

f = TTFont(sys.argv[1])
axes = {a.axisTag: (a.minValue, a.defaultValue, a.maxValue) for a in f["fvar"].axes} if "fvar" in f else {}
if len(sys.argv) < 4 and axes:
    raise SystemExit(f"axes (least, usual, most): {axes}")
want = {k: float(v) for k, v in (q.split("=") for q in sys.argv[3:])}
if axes:
    f = instantiateVariableFont(f, {**{k: v[1] for k, v in axes.items()}, **want}, overlap=OverlapMode.REMOVE)
f.flavor = None
f.save(sys.argv[2])
print(sys.argv[2])
