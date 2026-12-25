"""Fetch what the tower films need into out/tower/cache: CC0 scans, skies and objects from Poly Haven, OFL letters from npm.
python tools/tower_setup.py                      everything the three sets and the plain blocks use
python tools/tower_setup.py tex:name model:name hdri:name font:alfa     more on request"""
import concurrent.futures as cf
import json
import pathlib
import shutil
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "out/tower/cache"
NODE = ROOT / "out/tower/node/node_modules/@fontsource"
UA = {"User-Agent": "tower-tool/1.0"}
TEX = ["oak_wood_planks", "walnut_veneer_02", "oak_veneer_02", "plastered_wall_04", "painted_plaster_wall"]
MODELS = ["wicker_basket_01", "painted_wooden_chair_01", "painted_wooden_shelves", "carved_wooden_elephant", "rubber_duck_toy",
          "brass_pot_01", "wooden_stool_02", "potted_plant_02"]
HDRI = []
FONTS = {"alfa": "alfa-slab-one", "holtwood": "holtwood-one-sc", "ultra": "ultra", "rozha": "rozha-one", "bevan": "bevan"}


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
    if dst:     # written beside and moved, so that a broken download never looks finished
        dst.parent.mkdir(parents=True, exist_ok=True)
        part = dst.with_name(dst.name + ".part")
        part.write_bytes(data)
        part.replace(dst)
    return data


def files(k):
    if "/" in k or k.startswith("."):
        raise SystemExit(f"not a Poly Haven name: {k}")
    return json.loads(get(f"https://api.polyhaven.com/files/{k}"))


def tex(k):
    """colour, roughness and normal as 2k jpg: tex/<name>_diff.jpg, _rough.jpg, _nor.jpg"""
    todo = {"diff": "Diffuse", "rough": "Rough", "nor": "nor_gl"}
    if all((CACHE / "tex" / f"{k}_{s}.jpg").exists() for s in todo):
        return
    f = files(k)
    for short, name in todo.items():
        if name in f:
            get(f[name]["2k"]["jpg"]["url"], CACHE / "tex" / f"{k}_{short}.jpg")


def model(k, res="1k"):
    d = CACHE / "models" / k
    if (d / "ok").exists():
        return
    g = files(k)["gltf"][res]["gltf"]
    get(g["url"], d / f"{k}.gltf")
    for rel, v in g["include"].items():
        p = (d / rel).resolve()
        if d.resolve() in p.parents:
            get(v["url"], p)
    (d / "ok").write_text("ok")


def hdri(k, res="1k"):
    if not (CACHE / "hdri" / f"{k}.hdr").exists():
        get(files(k)["hdri"][res]["hdr"]["url"], CACHE / "hdri" / f"{k}.hdr")


def font(k):
    out = CACHE / "fonts" / f"{k}.ttf"
    if out.exists():
        return
    from fontTools.ttLib import TTFont
    src = NODE / FONTS[k]
    out.parent.mkdir(parents=True, exist_ok=True)
    t = TTFont(src / "files" / f"{FONTS[k]}-latin-400-normal.woff2")
    t.flavor = None
    t.save(out)
    if (src / "LICENSE").exists():
        shutil.copy(src / "LICENSE", out.with_name(f"{k}-LICENSE.txt"))


KIND = {"tex": tex, "model": model, "hdri": hdri, "font": font}


def fetch(kind, name):
    """one thing, if it is not there yet; gives the folder it lies in"""
    KIND[kind](name)
    return CACHE / {"tex": "tex", "model": f"models/{name}", "hdri": "hdri", "font": "fonts"}[kind]


def main(extra):
    jobs = [tuple(x.split(":", 1)) for x in extra] or \
        [("tex", k) for k in TEX] + [("model", k) for k in MODELS] + [("hdri", k) for k in HDRI] + [("font", k) for k in FONTS]
    with cf.ThreadPoolExecutor(6) as ex:
        for r in [ex.submit(fetch, *j) for j in jobs]:
            r.result()
    print("cache ready:", CACHE)


if __name__ == "__main__":
    main(sys.argv[1:])
