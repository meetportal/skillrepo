"""Fetch what a word-guess film needs into out/word/cache: CC0 scans and objects from Poly Haven, OFL fonts from npm.
More on request: python tools/word_setup.py tex:name model:name font:name:700"""
import concurrent.futures as cf
import io
import json
import pathlib
import sys
import tarfile
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "out/word/cache"
UA = {"User-Agent": "word-tool/1.0"}
TEX = ["american_walnut_veneer", "terrazzo_tiles", "square_tiled_wall", "metal_plate_02", "blue_metal_plate", "green_metal_rust", "brown_leather",
       "concrete_floor_worn_001", "painted_plaster_wall", "leather_red_02", "rough_linen", "marble_01"]
MODELS = ["hanging_industrial_lamp", "wall_clock", "wooden_stool_01", "vintage_suitcase", "potted_plant_01"]
FONTS = {"barlow-condensed": [600, 700], "barlow-semi-condensed": [600], "league-gothic": [400], "oswald": [600], "jost": [600], "caveat": [700]}


def get(url, dst=None):
    if dst and dst.exists() and dst.stat().st_size:
        return None
    for n in range(4):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180).read()
            break
        except Exception as e:  # noqa: BLE001
            if n == 3:
                raise SystemExit(f"cannot fetch {url}: {e}")
    if dst:
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_bytes(data)
    return data


def files(k):
    return json.loads(get(f"https://api.polyhaven.com/files/{k}"))


def tex(k):
    todo = {"diff": "Diffuse", "rough": "Rough", "nor": "nor_gl"}
    if (CACHE / "tex" / f"{k}_ok").exists():
        return
    f = files(k)
    for short, name in todo.items():
        name = name if name in f else {"Diffuse": "diff_png", "Rough": "rough", "nor_gl": "nor_gl"}[name]
        if name in f:
            get(f[name]["2k"]["jpg"]["url"], CACHE / "tex" / f"{k}_{short}_2k.jpg")
    (CACHE / "tex" / f"{k}_ok").write_text("ok")


def model(k):
    d = CACHE / "models" / k
    if (d / "ok").exists():
        return
    g = files(k)["gltf"]["1k"]["gltf"]
    get(g["url"], d / f"{k}.gltf")
    for rel, v in g["include"].items():
        p = (d / rel).resolve()
        if d.resolve() in p.parents:
            get(v["url"], p)
    (d / "ok").write_text("ok")


def font(k, weights):
    from fontTools.ttLib import TTFont
    out = CACHE / "fonts"
    out.mkdir(parents=True, exist_ok=True)
    if all((out / f"{k}-{w}.ttf").exists() for w in weights):
        return
    meta = json.loads(get(f"https://registry.npmjs.org/@fontsource/{k}/latest"))
    tar = tarfile.open(fileobj=io.BytesIO(get(meta["dist"]["tarball"])))
    for w in weights:
        t = TTFont(io.BytesIO(tar.extractfile(f"package/files/{k}-latin-{w}-normal.woff2").read()))
        t.flavor = None
        t.save(out / f"{k}-{w}.ttf")


def fetch(items):
    for x in items:
        k, *rest = x.split(":")
        {"tex": lambda: tex(rest[0]), "model": lambda: model(rest[0]), "font": lambda: font(rest[0], [int(rest[1])])}[k]()


if __name__ == "__main__":
    if sys.argv[1:]:
        fetch(sys.argv[1:])
    else:
        with cf.ThreadPoolExecutor(6) as ex:
            for r in [ex.submit(tex, k) for k in TEX] + [ex.submit(model, k) for k in MODELS] + [ex.submit(font, k, w) for k, w in FONTS.items()]:
                r.result()
    print("cache ready:", CACHE)
