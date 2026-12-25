"""Fetch the CC0 scans a stitched film needs (Poly Haven) into out/stitch/cache. More on request: tex:name model:name hdri:name"""
import concurrent.futures as cf
import json
import pathlib
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
CACHE = ROOT / "out/stitch/cache"
UA = {"User-Agent": "stitch-tool/1.0"}
START = ["hdri:artist_workshop", "hdri:witsand_woolshop", "hdri:brown_photostudio_02", "hdri:studio_small_08",
         "tex:wood_table_worn", "tex:american_walnut_veneer", "tex:oak_veneer_01", "tex:rosewood_veneer1", "tex:rough_linen", "tex:velour_velvet",
         "tex:white_maple_veneer", "tex:brown_leather",
         "model:wicker_basket_01", "model:potted_plant_04", "model:brass_diya_lantern", "model:brass_pot_01", "model:tea_set_01", "model:decorative_book_set_01"]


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


def hdri(k):
    get(f"https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/{k}_4k.hdr", CACHE / "hdri" / f"{k}.hdr")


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


if __name__ == "__main__":
    kinds = {"hdri": hdri, "tex": tex, "model": model}
    with cf.ThreadPoolExecutor(6) as ex:
        for r in [ex.submit(kinds[x.split(":")[0]], x.split(":")[1]) for x in (sys.argv[1:] or START)]:
            r.result()
    print("cache ready:", CACHE)
