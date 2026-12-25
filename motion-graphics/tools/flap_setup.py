"""Fetch what a split-flap film needs into out/flap/cache: CC0 scans, skies and objects from Poly Haven, OFL fonts from npm."""
import concurrent.futures as cf
import io
import json
import pathlib
import sys
import tarfile
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "out/flap/cache"
UA = {"User-Agent": "flap-tool/1.0"}
HDRI = {"night": ["rooftop_night"], "day": ["bloem_train_track_clear"], "photo": ["metro_noord", "old_depot", "dancing_hall"]}
TEX = ["terrazzo_tiles", "concrete_floor_worn_001", "rusty_corrugated_iron", "corrugated_iron_02", "painted_plaster_wall", "rusty_metal_02",
       "american_walnut_veneer", "green_metal_rust", "blue_metal_plate", "brown_leather", "concrete_wall_004", "marble_01", "dirty_carpet",
       "worn_tile_floor", "hangar_concrete_floor"]
MODELS = ["ceiling_fan", "mid_century_lounge_chair", "painted_wooden_bench", "hand_truck", "metal_trash_can", "potted_plant_01",
          "modern_arm_chair_01", "side_table_01", "wooden_crate_01", "potted_plant_04", "wall_clock", "vintage_suitcase", "hanging_industrial_lamp"]
FONTS = {"barlow-semi-condensed": [500, 600, 700], "jost": [500, 600, 700], "overpass": [600, 700], "archivo-narrow": [600, 700], "roboto-condensed": [600, 700], "saira-semi-condensed": [600], "league-gothic": [400]}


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


def hdri(k, res="8k"):
    get(f"https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/{res}/{k}_{res}.hdr", CACHE / "hdri" / f"{k}_{res}.hdr")


def tex(k):
    todo = {"diff": "Diffuse", "rough": "Rough", "nor": "nor_gl"}
    if all((CACHE / "tex" / f"{k}_{s}_2k.jpg").exists() for s in todo):
        return
    f = files(k)
    for short, name in todo.items():
        if name in f:
            get(f[name]["2k"]["jpg"]["url"], CACHE / "tex" / f"{k}_{short}_2k.jpg")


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
    lic = [m for m in tar.getnames() if "LICENSE" in m]
    if lic:
        (out / f"{k}-LICENSE.txt").write_bytes(tar.extractfile(lic[0]).read())


if __name__ == "__main__":
    extra = sys.argv[1:]     # more scans on request: hdri:name tex:name model:name
    jobs = [(hdri, k) for v in HDRI.values() for k in v] + [(tex, k) for k in TEX] + [(model, k) for k in MODELS]
    if extra:
        jobs = [({"hdri": hdri, "tex": tex, "model": model}[x.split(":")[0]], x.split(":")[1]) for x in extra]
    with cf.ThreadPoolExecutor(6) as ex:
        for r in [ex.submit(fn, k) for fn, k in jobs] + ([] if extra else [ex.submit(font, k, w) for k, w in FONTS.items()]):
            r.result()
    print("cache ready:", CACHE)
