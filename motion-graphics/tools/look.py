import argparse
import pathlib

import cv2
import numpy as np

from replica_lib import ROOT, STUDIES, frame_at, grid_sheet, label, parse_frames, probe, resolve_video, FPS


def draw_grid(img: np.ndarray, x0: int, y0: int, zoom: float) -> np.ndarray:
    h, w = img.shape[:2]
    for step, color, thick in [(10, (70, 70, 70), 1), (50, (0, 170, 255), 1), (100, (0, 90, 255), 2)]:
        if step * zoom < 16:
            continue
        for gx in range((x0 // step + 1) * step, x0 + int(w / zoom) + 1, step):
            x = int((gx - x0) * zoom)
            cv2.line(img, (x, 0), (x, h), color, thick)
            if step >= 50:
                cv2.putText(img, str(gx), (x + 2, 12), cv2.FONT_HERSHEY_SIMPLEX, 0.38, color, 1, cv2.LINE_AA)
        for gy in range((y0 // step + 1) * step, y0 + int(h / zoom) + 1, step):
            y = int((gy - y0) * zoom)
            cv2.line(img, (0, y), (w, y), color, thick)
            if step >= 50:
                cv2.putText(img, str(gy), (2, y - 2), cv2.FONT_HERSHEY_SIMPLEX, 0.38, color, 1, cv2.LINE_AA)
    return img


def main() -> None:
    parser = argparse.ArgumentParser(description="Look closer at frames of a study, a render or any video, with an optional crop and pixel grid")
    parser.add_argument("source", help="study id (refs/studies/<id>) or a video file")
    parser.add_argument("frames", nargs="+", help="frames like 96 or 96-120 or 3.2s")
    parser.add_argument("--every", type=int, default=1)
    parser.add_argument("--crop", help="x,y,w,h in the 1080x1920 frame")
    parser.add_argument("--zoom", type=float, help="enlarge the crop; default fits it to about 900 px wide")
    parser.add_argument("--grid", action="store_true", help="draw a grid in the frame's own pixels (lines every 10, 50 and 100 px)")
    parser.add_argument("--out", type=pathlib.Path)
    args = parser.parse_args()
    video = resolve_video(args.source)
    last = int(probe(video)["duration"] * FPS) - 1
    picks = parse_frames(args.frames, last)[::args.every]
    x, y, w, h = [int(v) for v in args.crop.split(",")] if args.crop else (0, 0, 1080, 1920)
    if len(picks) == 1:
        zoom = args.zoom or min(4.0, 900 / w)
    else:
        zoom = args.zoom or min(1.0, 360 / w)
    tiles = []
    for f in picks:
        img = frame_at(video, f)[y:y + h, x:x + w]
        img = cv2.resize(img, (int(w * zoom), int(h * zoom)), interpolation=cv2.INTER_NEAREST if zoom > 1 else cv2.INTER_AREA)
        if args.grid:
            img = draw_grid(img, x, y, zoom)
        tiles.append(label(img, f"F{f}" + (f" {f // FPS}S" if f % FPS == 0 else "")))
    sheet = grid_sheet(tiles, max(1, min(len(tiles), int(1800 // tiles[0].shape[1]) or 1)))
    name = pathlib.Path(args.source).stem if not (STUDIES / args.source).exists() else args.source
    out = args.out or ROOT / "refs" / "look" / f"{name}_{picks[0]}-{picks[-1]}{'_crop' if args.crop else ''}.jpg"
    out.parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(out), sheet, [cv2.IMWRITE_JPEG_QUALITY, 92])
    print(f"wrote {out.relative_to(ROOT) if out.is_relative_to(ROOT) else out}")


if __name__ == "__main__":
    main()
