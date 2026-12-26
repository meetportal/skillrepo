"""Once per machine: scans (Poly Haven, CC0) and letters (OFL) for the verdict stage, into out/stage/lib."""
import concurrent.futures as cf
import io
import json
import pathlib
import subprocess
import sys
import tarfile
import urllib.request

import cv2
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
LIB = ROOT / "out/stage/lib"
SCANS = ["herringbone_parquet", "velour_velvet", "metal_plate", "plastered_wall", "brown_leather", "wood_planks", "dark_wooden_planks", "terrazzo_tiles", "concrete_floor_worn_001", "fabric_pattern_07", "blue_metal_plate", "smooth_concrete_floor"]
FONTS = {"lilita": ("lilita-one", 400), "bowlby": ("bowlby-one", 400), "alfa": ("alfa-slab-one", 400), "titan": ("titan-one", 400), "bungee": ("bungee", 400), "rubik": ("rubik", 800), "baloo": ("baloo-2", 800), "shrikhand": ("shrikhand", 400), "chango": ("chango", 400), "anton": ("anton", 400)}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "stage-setup"}), timeout=60).read()


def scan(name):
    f = LIB / f"tex_{name}.npz"
    if f.exists():
        return name
    d = json.loads(get(f"https://api.polyhaven.com/files/{name}"))
    im = {}
    for k in ("Diffuse", "nor_gl", "Rough"):
        q = next((n for n in d if n.lower().startswith(k.lower()[:5])), None)     # some sets have several colours: the first
        im[k] = np.full((1024, 1024, 3), 128, "u1") if q is None else cv2.resize(cv2.imdecode(np.frombuffer(get(d[q]["1k"]["jpg"]["url"]), "u1"), 1), (1024, 1024), interpolation=cv2.INTER_AREA)
    c = im["Diffuse"][..., ::-1].astype("f4")
    c = (c / 255) ** 2.2
    c = np.clip(c / c.mean((0, 1)) * 0.5, 0, 1)            # colour as a factor around one half: the paint comes from the material
    r = im["Rough"][..., 0].astype("f4")
    r = np.clip((r - r.mean()) / 255 + 0.5, 0, 1)
    np.savez_compressed(f, tex=(np.dstack([c, r]) * 255).astype("u1"), nrm=np.dstack([im["nor_gl"][..., ::-1], np.full((1024, 1024), 255, "u1")]))
    return name


def font(name):
    from fontTools.ttLib import TTFont
    f = LIB / f"{name}.ttf"
    if f.exists():
        return name
    pkg, w = FONTS[name]
    v = json.loads(get(f"https://registry.npmjs.org/@fontsource/{pkg}/latest"))
    t = tarfile.open(fileobj=io.BytesIO(get(v["dist"]["tarball"])))
    raw = t.extractfile(next(n for n in t.getnames() if n.endswith((f"{pkg}-latin-{w}-normal.woff2", f"{pkg}-latin-{w}-normal.woff")))).read()
    ft = TTFont(io.BytesIO(raw))
    ft.flavor = None
    ft.save(f)
    return name


if __name__ == "__main__":
    LIB.mkdir(parents=True, exist_ok=True)
    more = [a[4:] for a in sys.argv[1:] if a.startswith("tex:")]
    with cf.ThreadPoolExecutor(8) as ex:
        for r in list(ex.map(scan, SCANS + more)) + list(ex.map(font, FONTS)):
            print("ready", r)
