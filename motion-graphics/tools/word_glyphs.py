#!/usr/bin/env python3
"""Turn open licence fonts into outline data for the word-objects kit.

  .venv/bin/python -I tools/word_glyphs.py <folder with unpacked @fontsource packages>

Everything is scaled to 1000 units per em, y down, baseline at 0.
"""
import json, sys, glob, shutil
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

src = Path(sys.argv[1])
root = Path(__file__).resolve().parents[1]
CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,:;!?'’“”-–—/@&()[]{}*+|_…"
FACES = {
    "grot": ("*archivo*", "archivo-latin-standard-normal.woff2", {"wght": 900, "wdth": 100}),
    "grotMid": ("*archivo*", "archivo-latin-standard-normal.woff2", {"wght": 640, "wdth": 100}),
    "grotWide": ("*archivo*", "archivo-latin-standard-normal.woff2", {"wght": 900, "wdth": 125}),
    "grotTight": ("*archivo*", "archivo-latin-standard-normal.woff2", {"wght": 900, "wdth": 62}),
    "serif": ("*instrument-serif*", "instrument-serif-latin-400-italic.woff2", None),
    "roman": ("*instrument-serif*", "instrument-serif-latin-400-normal.woff2", None),
    "bodoni": ("*bodoni*", "bodoni-moda-latin-700-italic.woff2", None),
    "slab": ("*alfa*", "alfa-slab-one-latin-400-normal.woff2", None),
    "pixel": ("*pixelify*", "pixelify-sans-latin-600-normal.woff2", None),
    "cond": ("*anton*", "anton-latin-400-normal.woff2", None),
    "mono": ("*jetbrains*", "jetbrains-mono-latin-500-normal.woff2", None),
    "brush": ("*permanent*", "permanent-marker-latin-400-normal.woff2", None),
}

def kern_table(font, names):
    """Pair kerning from GPOS (formats 1 and 2), for the characters we ship."""
    out = {}
    if "GPOS" not in font:
        return out
    gpos = font["GPOS"].table
    idx = {i for fr in gpos.FeatureList.FeatureRecord if fr.FeatureTag == "kern" for i in fr.Feature.LookupListIndex}
    rev = {g: c for c, g in names.items()}
    for i in sorted(idx):
        for st in gpos.LookupList.Lookup[i].SubTable:
            if st.LookupType == 9:
                st = st.ExtSubTable
            if st.LookupType != 2:
                continue
            cov = [g for g in st.Coverage.glyphs if g in rev]
            if st.Format == 1:
                for g in cov:
                    for r in st.PairSet[st.Coverage.glyphs.index(g)].PairValueRecord:
                        if r.SecondGlyph in rev and r.Value1:
                            out.setdefault(rev[g] + rev[r.SecondGlyph], getattr(r.Value1, "XAdvance", 0) or 0)
            else:
                for g in cov:
                    row = st.Class1Record[st.ClassDef1.classDefs.get(g, 0)].Class2Record
                    for h in rev:
                        v = row[st.ClassDef2.classDefs.get(h, 0)].Value1
                        x = (getattr(v, "XAdvance", 0) or 0) if v else 0
                        if x:
                            out.setdefault(rev[g] + rev[h], x)
    return out

data, licdir = {}, root / "studio/public/word-objects/licences"
licdir.mkdir(parents=True, exist_ok=True)
for face, (pkg, name, axes) in FACES.items():
    hit = [p for p in glob.glob(str(src / pkg / "package/files" / name))]
    if not hit:
        sys.exit(f"missing {pkg} {name}: " + ", ".join(glob.glob(str(src / pkg / 'package/files/*latin*'))[:8]))
    font = TTFont(hit[0])
    if axes:
        font = instantiateVariableFont(font, axes)
    k = 1000 / font["head"].unitsPerEm
    cmap, gs = font.getBestCmap(), font.getGlyphSet()
    names = {c: cmap[ord(c)] for c in CHARS if ord(c) in cmap}
    glyphs = {}
    for c, g in names.items():
        pen = SVGPathPen(gs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
        gs[g].draw(TransformPen(pen, (k, 0, 0, -k, 0, 0)))
        bp = BoundsPen(gs)
        gs[g].draw(bp)
        b = bp.bounds or (0, 0, 0, 0)
        glyphs[c] = {"d": pen.getCommands(), "a": round(gs[g].width * k, 1), "b": [round(b[0] * k, 1), round(-b[3] * k, 1), round(b[2] * k, 1), round(-b[1] * k, 1)]}
    os2 = font["OS/2"]
    data[face] = {"space": round(gs[cmap[32]].width * k, 1), "xh": round(-glyphs["x"]["b"][1]), "cap": round(-glyphs["H"]["b"][1]), "g": glyphs, "k": {p: round(v * k, 1) for p, v in kern_table(font, names).items() if abs(v * k) >= 4}}
    lic = glob.glob(str(src / pkg / "package/LICENSE*"))
    if lic:
        shutil.copy(lic[0], licdir / (Path(glob.glob(str(src / pkg / 'package'))[0]).parent.name.rsplit("-", 1)[0].replace("fontsource-", "") + ".txt"))
    print(face, len(glyphs), "glyphs", len(data[face]["k"]), "pairs", "xh", data[face]["xh"], "cap", data[face]["cap"])
out = root / "studio/src/v4/kits/word-objects.glyphs.json"
out.write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False))
print(out, out.stat().st_size // 1024, "KB")
