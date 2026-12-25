"""CC0 photo scans from polyhaven.com for tools/phone_scene.py, kept in a folder outside git: python3 -I tools/phone_assets.py out/phone/assets"""
import concurrent.futures
import json
import pathlib
import sys
import urllib.request

OUT = pathlib.Path(sys.argv[1])
SURFACES, MODELS, ROOMS = {"white_oak_veneer": "8k"}, ["round_spectacles", "potted_plant_04", "croissant"], ["lythwood_room"]


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=100).read()


def files(name):
    return json.loads(get(f"https://api.polyhaven.com/files/{name}"))


def save(job):
    url, path = job
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(get(url))


jobs = []
for name, size in SURFACES.items():
    f = files(name)
    jobs += [(f[k][size if k != "Rough" else "4k"]["jpg"]["url"], OUT / name / f"{k}.jpg") for k in ("Diffuse", "nor_gl", "Rough")]
for name in MODELS:
    model = files(name)["gltf"]["2k"]["gltf"]
    jobs.append((model["url"], OUT / name / f"{name}.gltf"))
    jobs += [(part["url"], OUT / name / path) for path, part in model["include"].items() if ".." not in path]
for name in ROOMS:
    jobs.append((files(name)["hdri"]["2k"]["hdr"]["url"], OUT / f"{name}.hdr"))
with concurrent.futures.ThreadPoolExecutor(8) as pool:
    list(pool.map(save, jobs))
print(len(jobs), "files")
