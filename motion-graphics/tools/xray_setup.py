"""Fetch what a x-ray scanner film needs into out/xray/cache: CC0 scans, skies and objects from Poly Haven, OFL fonts from npm."""
import concurrent.futures as cf
import io
import json
import pathlib
import sys
import tarfile
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "out/xray/cache"
UA = {"User-Agent": "xray-tool/1.0"}
HDRI = ["qwantani_dusk_1_puresky", "qwantani_sunrise_puresky"]
TEX = ["terrazzo_tiles", "metal_plate", "blue_metal_plate", "rubberized_track", "concrete_wall_004", "painted_concrete", "brushed_concrete",
       "brown_leather", "granite_tile", "hangar_concrete_floor"]
MODELS = ["potted_plant_04", "security_camera_01", "metal_trash_can", "WetFloorSign_01", "korean_fire_extinguisher_01", "modern_arm_chair_01"]
FONTS = {"barlow-semi-condensed": [600, 700], "barlow-condensed": [600, 700, 800], "saira-stencil-one": [400], "league-gothic": [400], "archivo-narrow": [600, 700], "big-shoulders-stencil-display": [700, 800]}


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


def hdri(k, res="2k"):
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
    jobs = [(hdri, k) for k in HDRI] + [(tex, k) for k in TEX] + [(model, k) for k in MODELS]
    if extra:
        jobs = [({"hdri": hdri, "tex": tex, "model": model}[x.split(":")[0]], x.split(":")[1]) for x in extra]
    with cf.ThreadPoolExecutor(6) as ex:
        for r in [ex.submit(fn, k) for fn, k in jobs] + ([] if extra else [ex.submit(font, k, w) for k, w in FONTS.items()]):
            r.result()
    print("cache ready:", CACHE)
