import argparse
import json
import re
import subprocess
import wave

import cv2
import numpy as np

from replica_lib import FPS, H, STUDIES, W, frames, grid_sheet, label, probe, resolve_video

TW, TH = 180, 320
AW, AH = 135, 240


def make_reference(src, dst, start: float, end: float | None, info: dict) -> dict:
    scale = min(W / info["width"], H / info["height"])
    sw, sh = round(info["width"] * scale / 2) * 2, round(info["height"] * scale / 2) * 2
    x, y = (W - sw) // 2, (H - sh) // 2
    cut = (["-ss", str(start)] if start else []) + (["-t", str(end - start)] if end is not None else [])
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", *cut, "-i", str(src), "-map", "0:v:0", "-map", "0:a:0?",
        "-vf", f"fps={FPS},scale={sw}:{sh}:flags=lanczos,pad={W}:{H}:{x}:{y}:black,setsar=1",
        "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-g", str(FPS), "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", str(dst),
    ], check=True)
    return {"scale": round(scale, 4), "x": x, "y": y, "width": sw, "height": sh}


def analyse(ref):
    small, thumbs, colours = [], [], []
    for f in frames(ref, TW, TH):
        small.append(cv2.cvtColor(cv2.resize(f, (AW, AH), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.int16))
        thumbs.append(f.copy())
        border = np.concatenate([f[:4].reshape(-1, 3), f[-4:].reshape(-1, 3), f[:, :4].reshape(-1, 3), f[:, -4:].reshape(-1, 3)])
        colours.append(np.median(border, axis=0))
    diffs = [0.0] + [float(np.abs(small[i] - small[i - 1]).mean()) for i in range(1, len(small))]
    hists = [cv2.calcHist([s.astype(np.uint8)], [0], None, [32], [0, 256]) for s in small]
    return small, thumbs, colours, diffs, hists


def events(diffs, hists):
    d = np.array(diffs)
    cuts, jumps = [0], []
    for i in range(1, len(d)):
        local = float(np.median(np.r_[d[max(1, i - 6):i], d[i + 1:i + 7]])) if len(d) > 2 else 0.0
        corr = cv2.compareHist(hists[i - 1], hists[i], cv2.HISTCMP_CORREL)
        if (d[i] > 22 and d[i] > 3 * max(local, 1.0)) or corr < 0.45:
            cuts.append(i)
        elif d[i] > 5 and d[i] > 4 * max(local, 0.5):
            jumps.append(i)
    holds, start = [], None
    for i, v in enumerate(list(d[1:]) + [99.0], 1):
        if v < 0.3 and start is None:
            start = i
        elif v >= 0.3 and start is not None:
            if i - start >= 6:
                holds.append([start - 1, i - 1])
            start = None
    return cluster(cuts), jumps, holds


def cluster(cuts):
    groups = []
    for c in cuts:
        if groups and c - groups[-1][-1] <= 3:
            groups[-1].append(c)
        else:
            groups.append([c])
    return [[g[0], g[-1]] for g in groups]


def audio(ref, out_wav, n_frames):
    if not probe(ref)["audio"]:
        return None, []
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(ref), "-vn", "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", str(out_wav)], check=True)
    with wave.open(str(out_wav)) as w:
        samples = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    per = 48000 // FPS
    db = []
    for i in range(n_frames):
        chunk = samples[i * per:(i + 1) * per]
        rms = float(np.sqrt(np.mean(chunk ** 2))) if len(chunk) else 0.0
        db.append(20 * np.log10(max(rms, 1e-5)))
    hits = []
    for i in range(3, len(db)):
        if db[i] > -40 and db[i] - max(db[i - 3:i]) > 6 and (not hits or i - hits[-1] > 4):
            hits.append(i)
    return db, hits


def sound_sheet(db, hits, cuts, path):
    n = len(db)
    px = max(2, min(6, 2400 // max(1, n)))
    width, height = n * px + 60, 320
    img = np.full((height, width, 3), 24, np.uint8)
    y = lambda v: int(20 + (0 - max(-60.0, v)) / 60 * (height - 60))
    for s in range(0, n, FPS):
        x = 40 + s * px
        cv2.line(img, (x, 20), (x, height - 40), (60, 60, 60), 1)
        cv2.putText(img, f"{s // FPS}s", (x + 2, height - 22), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (180, 180, 180), 1)
    for c in cuts[1:]:
        cv2.line(img, (40 + c * px, 20), (40 + c * px, height - 40), (40, 40, 230), 2)
    for k, h in enumerate(hits):
        cv2.line(img, (40 + h * px, 20), (40 + h * px, height - 40), (40, 210, 240), 1)
        cv2.putText(img, f"F{h}", (42 + h * px, 32 + 12 * (k % 3)), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (40, 210, 240), 1)
    pts = np.array([[40 + i * px, y(v)] for i, v in enumerate(db)], np.int32)
    cv2.polylines(img, [pts], False, (230, 160, 60), 2)
    cv2.imwrite(str(path), img, [cv2.IMWRITE_JPEG_QUALITY, 90])


def tile(thumbs, i, cuts, jumps):
    color = (80, 80, 255) if i in cuts else (40, 160, 255) if i in jumps else (255, 255, 255)
    text = f"F{i}" + (f" {i // FPS}S" if i % FPS == 0 else "")
    return label(thumbs[i].copy(), text, color)


def breakdown(path, study, scenes):
    lines = [f"# Breakdown: {study}", "", "Frame numbers are frames of `reference.mp4` at 30 fps. Fill every row from the sheets and `tools/measure.py`.", ""]
    for n, s in enumerate(scenes, 1):
        lines += [
            f"## Scene {n}: F{s['from']} to F{s['to']} ({(s['to'] - s['from'] + 1) / FPS:.2f} s), background {s['background']}", "",
            "| Element | Where (px) | Font, size, weight, colour | First frame | Enters (from, frames, curve) | Leaves |",
            "|---|---|---|---|---|---|", "|  |  |  |  |  |  |", "",
            "Moves: ", "", "Sound: ", "", "Mail Infra version: ", "",
        ]
    path.write_text("\n".join(lines))


def main() -> None:
    parser = argparse.ArgumentParser(description="Study a reference video: a steady 30 fps 1080x1920 copy, labelled sheets of every frame, cuts, jumps, holds and sound hits")
    parser.add_argument("video")
    parser.add_argument("--id", required=True, help="study name, for example launch-ref")
    parser.add_argument("--start", type=float, default=0.0, help="seconds into the video where the study starts")
    parser.add_argument("--end", type=float, help="seconds into the video where the study ends")
    args = parser.parse_args()
    if not re.fullmatch(r"[a-z0-9-]+", args.id):
        raise SystemExit("--id must be lower case letters, digits and dashes")
    src = resolve_video(args.video)
    info = probe(src)
    out = STUDIES / args.id
    (out / "sheets").mkdir(parents=True, exist_ok=True)
    ref = out / "reference.mp4"
    print(f"{src.name}: {info['width']}x{info['height']}, {info['fps']:.3f} fps, {info['duration']:.2f} s, sound {'yes' if info['audio'] else 'no'}")
    if abs(info["fps"] - info["avg_fps"]) > 0.5:
        print("note: the frame rate varies; the reference copy is a steady 30 fps")
    fit = make_reference(src, ref, args.start, args.end, info)
    if fit["width"] < W or fit["height"] < H:
        print(f"note: not 9:16; the picture sits at x {fit['x']} y {fit['y']} size {fit['width']}x{fit['height']} inside the 1080x1920 frame")
    small, thumbs, colours, diffs, hists = analyse(ref)
    n = len(thumbs)
    cuts, jumps, holds = events(diffs, hists)
    db, hits = audio(ref, out / "audio.wav", n)
    starts = [c[0] for c in cuts]
    bounds = starts + [n]
    scenes = []
    for (a, b), c in zip(zip(bounds, bounds[1:]), cuts):
        scene = {"from": a, "to": b - 1, "background": "#%02X%02X%02X" % tuple(int(v) for v in colours[(c[1] + b) // 2][::-1])}
        if c[1] > c[0]:
            scene["transition"] = c
        scenes.append(scene)
    cut_frames = [f for c in cuts for f in range(c[0], c[1] + 1)]
    for k in range(0, n, 30):
        sheet = grid_sheet([tile(thumbs, i, cut_frames, jumps) for i in range(k, min(n, k + 30))], 10)
        cv2.imwrite(str(out / "sheets" / f"F{k:04d}-{min(n, k + 30) - 1:04d}.jpg"), sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
    picks = sorted(set(starts + list(np.linspace(0, n - 1, max(2, 30 - len(starts))).astype(int))))
    cv2.imwrite(str(out / "overview.jpg"), grid_sheet([tile(thumbs, i, cut_frames, jumps) for i in picks], 10), [cv2.IMWRITE_JPEG_QUALITY, 88])
    if db is not None:
        sound_sheet(db, hits, starts, out / "sound.jpg")
    study = {
        "id": args.id, "source": src.name, "source_size": [info["width"], info["height"]], "source_fps": round(info["fps"], 3),
        "start": args.start, "frames": n, "seconds": round(n / FPS, 2), "fit": fit, "scenes": scenes, "cuts": cuts[1:], "jumps": jumps,
        "holds": holds, "hits": hits, "loudness_db": [round(v, 1) for v in db] if db is not None else None,
        "motion": [round(v, 2) for v in diffs],
    }
    (out / "study.json").write_text(json.dumps(study, indent=1))
    if not (out / "BREAKDOWN.md").exists():
        breakdown(out / "BREAKDOWN.md", args.id, scenes)
    print(f"{n} frames, {len(scenes)} scenes, {len(jumps)} jumps, {len(holds)} holds, {len(hits)} sound hits")
    for k, s in enumerate(scenes, 1):
        print(f"  scene {k}: F{s['from']}-F{s['to']} ({(s['to'] - s['from'] + 1) / FPS:.2f} s) background {s['background']}" + (f", transition F{s['transition'][0]}-F{s['transition'][1]}" if "transition" in s else ""))
    print(f"wrote {out.relative_to(STUDIES.parent.parent)}: reference.mp4, overview.jpg, sheets/, {'sound.jpg, audio.wav, ' if db is not None else ''}study.json, BREAKDOWN.md")


if __name__ == "__main__":
    main()
