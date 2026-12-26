"""Fetch what a slot-machine film's rooms need into out/slot/cache: CC0 scans, skies and objects from Poly Haven.

python tools/slot_setup.py                                   the standard set (what tools/slot_places.py uses)
python tools/slot_setup.py tex:brick_wall_04 model:boombox   more scans for a film's own place.py (also hdri:name, or hdri:name:4k)

A file that is already there is not fetched again. Names: https://polyhaven.com/models, /textures, /hdris (the last part of the address)."""
import concurrent.futures as cf
import json
import pathlib
import sys
import time
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "out/slot/cache"
UA = {"User-Agent": "slot-tool/1.0"}
HDRI = {}             # "name": "2k"; the parlour needs none, its street and its sky are built
TEX = ["blue_plaster_weathered", "worn_plaster_wall", "painted_plaster_wall", "dark_wood", "marble_01"]
MODELS = ["vintage_cabinet_01", "potted_plant_01", "potted_plant_02", "wooden_crate_01", "wooden_crate_02", "plastic_crate_02",
          "ornate_mirror_01", "fancy_picture_frame_01", "painted_wooden_bench", "metal_stool_02", "wooden_stool_01"]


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
            time.sleep(2 ** n)
    if dst:
        dst.parent.mkdir(parents=True, exist_ok=True)
        part = dst.with_name(dst.name + ".part")
        part.write_bytes(data)
        part.replace(dst)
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


def ensure(tex_names=(), models=(), skies=()):
    """for a film's own place.py: fetch these if they are missing"""
    jobs = [(tex, (k,)) for k in tex_names] + [(model, (k,)) for k in models] + [(hdri, (k,) if isinstance(k, str) else tuple(k)) for k in skies]
    with cf.ThreadPoolExecutor(6) as ex:
        for r in [ex.submit(fn, *a) for fn, a in jobs]:
            r.result()


if __name__ == "__main__":
    want = [x.split(":") for x in sys.argv[1:]]
    if want:
        ensure([x[1] for x in want if x[0] == "tex"], [x[1] for x in want if x[0] == "model"], [x[1:] for x in want if x[0] == "hdri"])
    else:
        ensure(TEX, MODELS, HDRI.items())
    print("cache ready:", CACHE)
