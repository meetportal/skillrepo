#!/usr/bin/env python3
"""Outline data for reel 231: Inter Tight at its lightest and heaviest (any weight between is a straight mix) and Newsreader italic.
python -I glyphs.py <folder with unpacked @fontsource-variable packages> <out.json>"""
import json, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import decomposeQuadraticSegment
src = Path(sys.argv[1])
CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,:;!?'’-…"
def outline(gs, g, k):
    pen = DecomposingRecordingPen(gs); gs[g].draw(pen); cs, ns = [], []
    def add(c, pts):
        cs[-1] += c; ns[-1] += [round(v * k * s, 1) for p in pts for v, s in zip(p, (1, -1))]
    for op, a in pen.value:
        if op == "moveTo": cs.append(""); ns.append([]); add("M", a)
        elif op == "lineTo": add("L", a)
        elif op == "curveTo": add("C", a)
        elif op == "qCurveTo":
            for q in decomposeQuadraticSegment(a): add("Q", q)
    return cs, ns
def kern(font, rev):
    out, gp = {}, font["GPOS"].table
    for i in sorted({i for r in gp.FeatureList.FeatureRecord if r.FeatureTag == "kern" for i in r.Feature.LookupListIndex}):
        for st in gp.LookupList.Lookup[i].SubTable:
            if st.LookupType == 9: st = st.ExtSubTable
            if st.LookupType != 2: continue
            for n, g in enumerate(st.Coverage.glyphs):
                if g not in rev: continue
                if st.Format == 1:
                    for r in st.PairSet[n].PairValueRecord:
                        if r.SecondGlyph in rev: out.setdefault(rev[g] + rev[r.SecondGlyph], getattr(r.Value1, "XAdvance", 0) or 0)
                else:
                    row = st.Class1Record[st.ClassDef1.classDefs.get(g, 0)].Class2Record
                    for h in rev:
                        v = getattr(row[st.ClassDef2.classDefs.get(h, 0)].Value1, "XAdvance", 0) or 0
                        if v: out.setdefault(rev[g] + rev[h], v)
    return out
def load(path, axes):
    f = instantiateVariableFont(TTFont(path), axes); k = 1000 / f["head"].unitsPerEm; cm, gs = f.getBestCmap(), f.getGlyphSet()
    names = {c: cm[ord(c)] for c in CH if ord(c) in cm}
    return {c: (*outline(gs, g, k), round(gs[g].width * k, 1)) for c, g in names.items()}, {p: round(v * k, 1) for p, v in kern(f, {g: c for c, g in names.items()}).items() if abs(v * k) > 3}, round(gs[cm[32]].width * k, 1)
it = src / "fontsource-variable-inter-tight/package/files/inter-tight-latin-wght-normal.woff2"
nr = src / "fontsource-variable-newsreader/package/files/newsreader-latin-opsz-italic.woff2"
out = {}
for name, lo, hi in (("sans", (it, {"wght": 100}), (it, {"wght": 900})), ("serif", (nr, {"wght": 300, "opsz": 72}), (nr, {"wght": 600, "opsz": 72}))):
    a, ka, sa = load(*lo); b, kb, sb = load(*hi)
    for c in a: assert a[c][0] == b[c][0], c
    out[name] = {"space": [sa, sb], "k": {p: [ka.get(p, 0), kb.get(p, 0)] for p in {**ka, **kb}}, "g": {c: {"c": a[c][0], "l": a[c][1], "h": b[c][1], "a": [a[c][2], b[c][2]]} for c in a}}
Path(sys.argv[2]).write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
