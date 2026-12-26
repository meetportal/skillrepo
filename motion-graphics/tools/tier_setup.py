"""Fetch what the judging machine needs into out/tier/cache: CC0 scans and objects from Poly Haven, OFL letters from npm.
python tools/tier_setup.py                      everything the built-in place uses
python tools/tier_setup.py tex:name model:name  more on request (Poly Haven names)"""
import concurrent.futures as cf
import io
import json
import pathlib
import sys
import tarfile
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "out/tier/cache"
UA = {"User-Agent": "tier-tool/1.0"}
TEX = ["factory_brick", "hangar_concrete_floor", "metal_plate_02", "blue_metal_plate", "rusty_metal_sheet", "painted_metal_shutter", "worn_corrugated_iron", "plastered_wall_04", "wood_table_worn"]
MODELS = ["hanging_industrial_lamp", "wooden_crate_02", "metal_tool_chest", "barrel_03", "wooden_ladder_02", "modular_industrial_pipes_01"]
FONTS = {"anton": ("anton", 400), "alfa": ("alfa-slab-one", 400), "archivo": ("archivo-black", 400), "kalam": ("kalam", 700)}


def get(url, dst=None):
    if dst and dst.exists() and dst.stat().st_size:
        return None
    for n in range(4):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180).read()
            break
        except Exception as e:  # noqa: BLE001
            if n == 3 or getattr(e, "code", 0) == 404:
                raise RuntimeError(f"cannot fetch {url}: {e}") from e
    if dst:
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


def font(k):
    out = CACHE / "fonts" / f"{k}.ttf"
    if out.exists():
        return
    from fontTools.ttLib import TTFont
    pkg, weight = FONTS[k]
    meta = json.loads(get(f"https://registry.npmjs.org/@fontsource/{pkg}/latest"))
    tar = tarfile.open(fileobj=io.BytesIO(get(meta["dist"]["tarball"])))
    data = tar.extractfile(f"package/files/{pkg}-latin-{weight}-normal.woff2").read()
    out.parent.mkdir(parents=True, exist_ok=True)
    t = TTFont(io.BytesIO(data))
    t.flavor = None
    t.save(out)


KIND = {"tex": tex, "model": model, "font": font}


def main(extra):
    jobs = [tuple(x.split(":", 1)) for x in extra] or [("tex", k) for k in TEX] + [("model", k) for k in MODELS] + [("font", k) for k in FONTS]
    bad = []
    with cf.ThreadPoolExecutor(6) as ex:
        for j, r in [(j, ex.submit(KIND[j[0]], j[1])) for j in jobs]:
            try:
                r.result()
            except Exception as e:  # noqa: BLE001
                bad.append(f"{j}: {e}")
    print("cache ready:", CACHE, *bad, sep="\n")


if __name__ == "__main__":
    main(sys.argv[1:])
