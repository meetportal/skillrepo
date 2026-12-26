"""Fetch what a voice-notes film needs into out/vnote/cache: CC0 scans, skies and objects from Poly Haven, OFL fonts from npm.
More on request: python tools/vnote_setup.py tex:name model:name hdri:name font:name:weight"""
import concurrent.futures as cf
import io
import json
import pathlib
import sys
import tarfile
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "out/vnote/cache"
UA = {"User-Agent": "voice-notes-tool/1.0"}
HDRI = ["qwantani_dusk_2_puresky", "cobblestone_street_night"]
TEX = ["wood_planks", "wood_table_worn", "weathered_planks", "rusty_corrugated_iron", "blue_metal_plate", "green_metal_rust", "worn_asphalt",
       "worn_plaster_wall", "painted_metal_shutter", "rusty_metal_02", "metal_plate", "old_planks_02", "rough_linen"]
MODELS = ["small_lpg_tank", "brass_pot_01", "brass_pot_02", "brass_pan_01", "pot_enamel_01", "vintage_oil_lamp", "wooden_crate_01",
          "wooden_crate_02", "plastic_crate_01", "plastic_monobloc_chair_01", "wooden_stool_01", "painted_wooden_bench", "street_lamp_01",
          "tree_small_02", "rollershutter_door", "wicker_basket_01", "food_ginger_01", "food_lime_01", "metal_jug", "oil_tin", "wooden_spoon",
          "hanging_industrial_lamp", "potted_plant_01", "modular_electricity_poles", "utility_box_01", "covered_car", "metal_stool_01"]
FONTS = {"anton": [400], "archivo-black": [400], "league-gothic": [400], "archivo": [600, 700]}


def get(url, dst=None):
    if dst and dst.exists() and dst.stat().st_size:
        return None
    for n in range(4):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180).read()
            break
        except Exception as e:  # noqa: BLE001
            if n == 3:
                raise RuntimeError(f"cannot fetch {url}: {e}") from e
    if dst:
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_bytes(data)
    return data


def files(k):
    return json.loads(get(f"https://api.polyhaven.com/files/{k}"))


def hdri(k, res="4k"):
    get(f"https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/{res}/{k}_{res}.hdr", CACHE / "hdri" / f"{k}.hdr")


def tex(k):
    todo = {"diff": "Diffuse", "rough": "Rough", "nor": "nor_gl"}
    if all((CACHE / "tex" / f"{k}_{s}.jpg").exists() for s in todo):
        return
    f = files(k)
    for short, name in todo.items():
        if name in f:
            get(f[name]["2k"]["jpg"]["url"], CACHE / "tex" / f"{k}_{short}.jpg")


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


def font(k, weight):
    from fontTools.ttLib import TTFont
    out = CACHE / "fonts" / f"{k}-{weight}.ttf"
    if out.exists():
        return
    out.parent.mkdir(parents=True, exist_ok=True)
    meta = json.loads(get(f"https://registry.npmjs.org/@fontsource/{k}/latest"))
    tar = tarfile.open(fileobj=io.BytesIO(get(meta["dist"]["tarball"])))
    f = TTFont(io.BytesIO(tar.extractfile(f"package/files/{k}-latin-{weight}-normal.woff2").read()))
    f.flavor = None
    f.save(out)


if __name__ == "__main__":
    fn = {"hdri": hdri, "tex": tex, "model": model, "font": font}
    jobs = [("hdri", k) for k in HDRI] + [("tex", k) for k in TEX] + [("model", k) for k in MODELS] + [("font", k, w) for k, ws in FONTS.items() for w in ws]
    if sys.argv[1:]:
        jobs = [tuple(x.split(":")) for x in sys.argv[1:]]
    bad = 0
    with cf.ThreadPoolExecutor(8) as ex:
        for j, r in [(j, ex.submit(fn[j[0]], *j[1:])) for j in jobs]:
            try:
                r.result()
            except Exception as e:  # noqa: BLE001
                bad += 1
                print("failed", j, e)
    print("cache ready:" if not bad else f"{bad} missing:", CACHE)
