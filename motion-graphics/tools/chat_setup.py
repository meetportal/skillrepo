"""Fetch what a chat-story film needs into out/chat/cache: CC0 scans, skies and objects from Poly Haven.
More on request: python tools/chat_setup.py tex:name model:name hdri:name"""
import concurrent.futures as cf
import json
import pathlib
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "out/chat/cache"
UA = {"User-Agent": "chat-tool/1.0"}
HDRI = ["modern_buildings_night", "comfy_cafe", "hotel_room", "studio_small_08"]
TEX = ["wood_table_worn", "wood_table_001", "dark_wood", "american_walnut_veneer", "brown_leather", "fabric_leather_02", "marble_01", "white_oak_veneer", "painted_plaster_wall",
       "white_plaster_02", "concrete_wall_004", "denim_fabric", "wood_floor_worn", "wood_cabinet_worn_long", "rusty_metal_02", "brushed_concrete"]
MODELS = ["industrial_pipe_lamp", "desk_lamp_arm_01", "tea_set_01", "binoculars", "office_notepads", "measuring_tape_01", "vintage_flashlight", "stationery_supplies",
          "pocket_watch", "round_spectacles", "potted_plant_04", "croissant", "lemon", "food_apple_01", "wooden_bowl_01", "ceramic_vase_01", "security_camera_01",
          "wooden_crate_01", "metal_toolbox", "steel_frame_shelves_01", "book_encyclopedia_set_01", "vintage_telephone_wall_clock", "alarm_clock_01", "metal_stool_01",
          "pot_enamel_01", "wooden_cutting_board", "bar_chair_round_01", "caged_hanging_light", "cardboard_box_01", "adjustable_wrench", "medical_tape", "standing_picture_frame_01"]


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


def hdri(k, res="4k"):
    get(f"https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/{res}/{k}_{res}.hdr", CACHE / "hdri" / f"{k}.hdr")


def tex(k, res="4k"):
    todo = {"diff": "Diffuse", "rough": "Rough", "nor": "nor_gl"}
    if (CACHE / "tex" / f"{k}.ok").exists():
        return
    f = files(k)
    for short, name in todo.items():
        if name in f:
            get(f[name][res]["jpg"]["url"], CACHE / "tex" / f"{k}_{short}.jpg")
    (CACHE / "tex" / f"{k}.ok").write_text("ok")


def model(k, res="2k"):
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


if __name__ == "__main__":
    kinds = {"hdri": hdri, "tex": tex, "model": model}
    jobs = [(kinds[x.split(":")[0]], x.split(":")[1]) for x in sys.argv[1:]] or [(hdri, k) for k in HDRI] + [(tex, k) for k in TEX] + [(model, k) for k in MODELS]
    with cf.ThreadPoolExecutor(8) as ex:
        for r in [ex.submit(fn, k) for fn, k in jobs]:
            r.result()
    print("cache ready:", CACHE)
