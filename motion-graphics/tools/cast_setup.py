"""Fetch CC0 scans from Poly Haven: cast_setup.py tex:walnut_veneer model:Camera_01 hdri:billiard_hall ... -> /opt/assets/ph (CAST_ASSETS)"""
import concurrent.futures as cf
import json
import os
import pathlib
import sys
import urllib.request

OUT = pathlib.Path(os.environ.get("CAST_ASSETS", "/opt/assets/ph"))


def get(url, to):
    if to.exists() and to.stat().st_size:
        return
    to.parent.mkdir(parents=True, exist_ok=True)
    r = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    to.write_bytes(urllib.request.urlopen(r, timeout=120).read())


def one(spec, res="2k"):
    kind, name = spec.split(":")
    r = urllib.request.Request(f"https://api.polyhaven.com/files/{name}", headers={"User-Agent": "Mozilla/5.0"})
    d = json.load(urllib.request.urlopen(r, timeout=60))
    if kind == "tex":
        for want, key in (("diff", "Diffuse"), ("rough", "Rough"), ("nor", "nor_gl")):
            if key in d:
                f = d[key].get(res, d[key]["1k"])["jpg"]; get(f["url"], OUT / "tex" / f"{name}_{want}.jpg")
    elif kind == "hdri":
        get(d["hdri"]["1k"]["hdr"]["url"], OUT / "hdri" / f"{name}.hdr")
    else:
        g = d["gltf"].get("1k")["gltf"]; b = OUT / "model" / name
        get(g["url"], b / f"{name}.gltf")
        for k, v in g["include"].items():
            get(v["url"], b / k)
    return spec


with cf.ThreadPoolExecutor(8) as ex:
    for r in ex.map(one, sys.argv[1:]):
        print("have", r)
