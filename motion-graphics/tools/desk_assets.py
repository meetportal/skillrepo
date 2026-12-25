import concurrent.futures
import json
import pathlib
import sys
import urllib.request

# CC0 photo scans from polyhaven.com, fetched into a folder outside git.
OUT = pathlib.Path(sys.argv[1])
UA = {"User-Agent": "Mozilla/5.0"}
HDRIS = ["hotel_room"]
TEXTURES = ["wood_table_worn", "wood_table_001", "white_oak_veneer"]
MODELS = ["vintage_stapler", "medical_tape", "round_spectacles"]


def get(url: str) -> bytes:
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()


def save(job: tuple[str, pathlib.Path]) -> None:
    url, path = job
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(get(url))


jobs = []
for name in HDRIS + TEXTURES + MODELS:
    files = json.loads(get(f"https://api.polyhaven.com/files/{name}"))
    if name in HDRIS:
        jobs.append((files["hdri"]["2k"]["hdr"]["url"], OUT / f"{name}.hdr"))
    elif name in TEXTURES:
        for kind in ("Diffuse", "nor_gl", "Rough"):
            jobs.append((files[kind]["4k"]["jpg"]["url"], OUT / name / f"{kind}.jpg"))
    else:
        g = files["gltf"]["1k"]["gltf"]
        jobs.append((g["url"], OUT / name / f"{name}.gltf"))
        jobs += [(inc["url"], OUT / name / rel) for rel, inc in g["include"].items() if ".." not in rel]
with concurrent.futures.ThreadPoolExecutor(6) as pool:
    list(pool.map(save, jobs))
print(f"{len(jobs)} files in {OUT}")
