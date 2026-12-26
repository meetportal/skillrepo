"""Fetch what a drive film needs into out/drive/cache: CC0 ground and wall scans and skies from Poly Haven, OFL fonts from npm.
More on request: drive_setup.py tex:name sky:name font:name:weight"""
import concurrent.futures as cf
import io
import json
import os
import pathlib
import sys
import tarfile
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "out/drive/cache"
UA = {"User-Agent": "drive-tool/1.0"}
TEX = ["asphalt_02", "asphalt_04", "concrete_pavement_02", "red_brick_pavers", "brick_wall_001", "dark_brick_wall", "painted_plaster_wall",
       "yellow_plaster", "grey_plaster", "concrete_wall_004", "concrete_panels", "worn_corrugated_iron", "rusty_metal_02", "leafy_grass",
       "aerial_grass_rock", "withered_grass", "rock_face_03", "gravel_road", "pine_bark", "clay_roof_tiles_02", "grey_roof_tiles", "wood_planks_dirt",
       "dirt_floor", "blue_metal_plate"]
SKY = ["qwantani_sunrise_puresky", "qwantani_dawn_puresky", "qwantani_night_puresky", "kloofendal_48d_partly_cloudy_puresky", "belfast_sunset_puresky",
       "kloofendal_overcast_puresky"]
FONTS = {"overpass": [600, 700, 800], "archivo-narrow": [600, 700], "barlow-condensed": [600, 700], "geist-sans": [600, 700], "league-gothic": [400], "anton": [400]}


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
        tmp = dst.with_name(dst.name + ".part")
        tmp.write_bytes(data)
        os.replace(tmp, dst)
    return data


def tex(k):
    todo = {"diff": "Diffuse", "rough": "Rough", "nor": "nor_gl"}
    if all((CACHE / "tex" / f"{k}_{s}.jpg").exists() for s in todo):
        return
    f = json.loads(get(f"https://api.polyhaven.com/files/{k}"))
    for short, name in todo.items():
        if name in f:
            get(f[name]["1k"]["jpg"]["url"], CACHE / "tex" / f"{k}_{short}.jpg")


def sky(k):
    get(f"https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/{k}_4k.hdr", CACHE / "sky" / f"{k}.hdr")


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


if __name__ == "__main__":
    extra = sys.argv[1:]
    jobs = [(tex, (k,)) for k in TEX] + [(sky, (k,)) for k in SKY] + [(font, kv) for kv in FONTS.items()]
    if extra:
        jobs = []
        for x in extra:
            p = x.split(":")
            jobs.append({"tex": (tex, (p[1],)), "sky": (sky, (p[1],))}.get(p[0]) or (font, (p[1], [int(p[2])])))
    with cf.ThreadPoolExecutor(8) as ex:
        for r in [ex.submit(f, *a) for f, a in jobs]:
            r.result()
    print("cache ready", CACHE)
