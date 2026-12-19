import argparse
import json
import os
import pathlib
import re
import shutil
import subprocess
import tempfile

import cv2
import numpy as np

from replica_lib import ROOT, STUDIES, frame_at, grid_sheet, label, parse_frames


def default_frames(study: dict) -> list[int]:
    picks = []
    for s in study["scenes"]:
        a = s.get("transition", [s["from"]])[-1] + 1 if "transition" in s else s["from"]
        picks += [min(a, s["to"]), (a + s["to"]) // 2, s["to"]]
    return sorted(set(picks))


def render_ours(entry: pathlib.Path, picks: list[int], scale: float) -> dict[int, np.ndarray]:
    comp = re.search(r'single\("([A-Za-z0-9]+)"', (ROOT / "studio" / entry).read_text()).group(1)
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="compare-"))
    env = {**os.environ, "SCALE": str(scale), "FORMAT": "png"}
    subprocess.run(["node", "stills.mjs", str(entry), comp, str(tmp), *map(str, picks)], cwd=ROOT / "studio", env=env, check=True,
                   stdout=subprocess.DEVNULL)
    out = {}
    for f in picks:
        img = cv2.imread(str(tmp / f"f{f:04d}.png"))
        out[f] = cv2.resize(img, (1080, 1920), interpolation=cv2.INTER_AREA) if img.shape[1] != 1080 else img
    shutil.rmtree(tmp)
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description="Put our reel beside the reference it copies: REF | OURS | 50/50 MIX | DIFF, with a score per frame")
    parser.add_argument("study", help="study id in refs/studies")
    parser.add_argument("entry", type=pathlib.Path, help="our reel's entry, for example studio/src/v4/reel27/entry.ts")
    parser.add_argument("frames", nargs="*", help="frames like 96 or 96-120 or 3.2s; default: start, middle and end of every scene")
    parser.add_argument("--box", help="x,y,w,h: compare and show only this area")
    parser.add_argument("--hq", action="store_true", help="draw ours at 2x and shrink it, like the final render")
    parser.add_argument("--out", type=pathlib.Path)
    args = parser.parse_args()
    study = json.loads((STUDIES / args.study / "study.json").read_text())
    ref = STUDIES / args.study / "reference.mp4"
    picks = sorted(set(parse_frames(args.frames, study["frames"] - 1))) if args.frames else default_frames(study)
    entry = (ROOT / args.entry).resolve() if not args.entry.is_absolute() else args.entry
    ours = render_ours(entry.relative_to(ROOT / "studio") if entry.is_relative_to(ROOT / "studio") else entry, picks, 2.0 if args.hq else 1.0)
    x, y, w, h = [int(v) for v in args.box.split(",")] if args.box else (0, 0, 1080, 1920)
    zoom = min(1.0, 420 / w)
    size = (int(w * zoom), int(h * zoom))
    rows, scores = [], []
    for f in picks:
        a = frame_at(ref, f)[y:y + h, x:x + w]
        b = ours[f][y:y + h, x:x + w]
        diff = np.abs(a.astype(np.int16) - b.astype(np.int16))
        signed = cv2.GaussianBlur(a, (0, 0), 1.2).astype(np.float32) - cv2.GaussianBlur(b, (0, 0), 1.2).astype(np.float32)
        offset = np.median(signed.reshape(-1, 3), axis=0)
        score = float(np.abs(signed - offset).mean())
        scores.append((f, score, offset[::-1]))
        mix = cv2.addWeighted(a, 0.5, b, 0.5, 0)
        heat = np.clip(diff.max(axis=2) * 4, 0, 255).astype(np.uint8)
        heat = cv2.applyColorMap(heat, cv2.COLORMAP_INFERNO)
        tiles = [cv2.resize(t, size, interpolation=cv2.INTER_AREA) for t in (a, b, mix, heat)]
        verdict = "match" if score < 1.5 else "close" if score < 5 else "look"
        for t, name in zip(tiles, [f"REF F{f}", "OURS", "MIX", f"DIFF {score:.2f} {verdict}"]):
            label(t, name, (120, 255, 120) if verdict == "match" else (80, 200, 255) if verdict == "close" else (90, 90, 255))
        rows.append(np.hstack(tiles))
    out = args.out or ROOT / "refs" / "compare" / f"{args.study}_{picks[0]}-{picks[-1]}{'_box' if args.box else ''}.jpg"
    out.parent.mkdir(parents=True, exist_ok=True)
    for k in range(0, len(rows), 6):
        part = out if len(rows) <= 6 else out.with_name(f"{out.stem}-{k // 6 + 1}{out.suffix}")
        cv2.imwrite(str(part), grid_sheet(rows[k:k + 6], 1), [cv2.IMWRITE_JPEG_QUALITY, 88])
        print(f"wrote {part.relative_to(ROOT) if part.is_relative_to(ROOT) else part}")
    for f, s, off in scores:
        print(f"F{f:<5d} {s:6.2f}  {'match' if s < 1.5 else 'close' if s < 5 else 'look':5s}  colour offset RGB {off[0]:+.0f} {off[1]:+.0f} {off[2]:+.0f}")
    print(f"mean {np.mean([s for _, s, _ in scores]):.2f} (under 1.5 a match, under 5 close). A colour offset over 6 on a background means its colour is off: measure it")


if __name__ == "__main__":
    main()
