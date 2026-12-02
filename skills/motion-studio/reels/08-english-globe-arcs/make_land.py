import argparse
import base64
import json
import pathlib

import cv2
import numpy as np

W, H = 720, 360


def rings(geometry):
    if geometry["type"] == "Polygon":
        yield from geometry["coordinates"][:1]
    else:
        for polygon in geometry["coordinates"]:
            yield polygon[0]


def main() -> None:
    parser = argparse.ArgumentParser(description="Rasterize Natural Earth land into a packed equirectangular bitmask")
    parser.add_argument("geojson", type=pathlib.Path)
    parser.add_argument("--out", type=pathlib.Path, required=True)
    args = parser.parse_args()
    mask = np.zeros((H, W), np.uint8)
    for feature in json.loads(args.geojson.read_text())["features"]:
        for ring in rings(feature["geometry"]):
            pts = np.array([[(lon + 180) / 360 * W, (90 - lat) / 180 * H] for lon, lat in ring], np.float64)
            cv2.fillPoly(mask, [np.round(pts * 16).astype(np.int32)], 1, shift=4)
    packed = np.packbits(mask.reshape(-1))
    data = base64.b64encode(packed.tobytes()).decode()
    args.out.write_text(f'export const LAND_W = {W};\nexport const LAND_H = {H};\nexport const LAND_BITS = "{data}";\n')
    print(f"land fraction {mask.mean():.3f}, {len(data)} chars")


if __name__ == "__main__":
    main()
