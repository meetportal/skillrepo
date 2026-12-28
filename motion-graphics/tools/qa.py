import os
import argparse
import json
import pathlib
import re
import subprocess

import cv2
import numpy as np

QW, QH = 540, 960
TOP_LOGO_ROWS = int(QH * 230 / 1920)
SAFE = {"x0": 60 / 1080, "x1": 1020 / 1080, "y0": 220 / 1920, "y1": 1500 / 1920}


def frames(path: pathlib.Path):
    proc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-threads", os.environ.get("FFMPEG_THREADS", "0"), "-i", str(path), "-vf", f"scale={QW}:{QH}", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"],
        stdout=subprocess.PIPE,
    )
    size = QW * QH * 3
    while True:
        buf = proc.stdout.read(size)
        if len(buf) < size:
            break
        yield np.frombuffer(buf, np.uint8).reshape(QH, QW, 3)
    proc.wait()


def detail_mask(gray: np.ndarray) -> np.ndarray:
    blur = cv2.GaussianBlur(gray, (0, 0), 12)
    return np.abs(gray.astype(np.int16) - blur.astype(np.int16)) > 22


def measure(path: pathlib.Path):
    rows, thumbs, prev = [], [], None
    for i, f in enumerate(frames(path)):
        gray = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        mask = detail_mask(gray)
        mask[:TOP_LOGO_ROWS] = False
        cov = float(mask.mean())
        ys, xs = np.nonzero(mask)
        if len(xs) > 50:
            x0, x1 = np.percentile(xs, [0.5, 99.5]) / QW
            y0, y1 = np.percentile(ys, [0.5, 99.5]) / QH
        else:
            x0 = x1 = y0 = y1 = 0.0
        edge = float(mask[:, :6].mean() + mask[:, -6:].mean()) / 2
        diff = 0.0 if prev is None else float(np.abs(gray.astype(np.int16) - prev.astype(np.int16)).mean())
        rows.append({"f": i, "luma": float(gray.mean()), "cov": cov, "bbox": [x0, y0, x1, y1], "edge": edge, "diff": diff})
        thumbs.append(cv2.resize(f, (135, 240), interpolation=cv2.INTER_AREA))
        prev = gray
    return rows, thumbs


def pops(rows, cuts):
    d = np.array([r["diff"] for r in rows])
    out = []
    for i in range(2, len(d) - 2):
        local = np.median(np.r_[d[max(0, i - 6):i - 1], d[i + 2:i + 7]])
        near_cut = any(-10 <= i - c <= 10 for c in cuts)
        if d[i] > 6 and d[i] > 4 * max(local, 0.4) and not near_cut:
            out.append({"f": i, "diff": round(float(d[i]), 2), "local": round(float(local), 2)})
    return out


def judder(rows, cuts, win=18):
    """Stretches where the picture moves in steps: every second or third frame jumps and the ones between barely change."""
    d = np.array([r["diff"] for r in rows])
    hit = np.zeros(len(d), int)
    for a in range(1, len(d) - win):
        seg = d[a:a + win]
        if any(a <= c < a + win for c in cuts if c) or np.percentile(seg, 80) < 0.6:
            continue
        for step in (2, 3):
            on, off = max(((seg[k::step], np.delete(seg, np.s_[k::step])) for k in range(step)), key=lambda q: np.median(q[0]))
            if np.percentile(on, 25) > 2.2 * np.percentile(off, 75):
                hit[a:a + win] = step
    out, start = [], None
    for i, h in enumerate(np.r_[hit, 0]):
        if start is not None and h != hit[start]:
            out.append({"from": start, "to": i - 1, "steps_of": int(hit[start])})
            start = None
        if h and start is None:
            start = i
    return out


def holds(rows, min_len, ignore_from):
    out, start = [], None
    for r in rows + [{"f": len(rows), "diff": 99}]:
        still = r["diff"] < 0.12 and r["f"] < ignore_from
        if still and start is None:
            start = r["f"]
        if not still and start is not None:
            if r["f"] - start >= min_len:
                out.append([start, r["f"] - 1])
            start = None
    return out


def quiet_seconds(rows, ignore_from, threshold=0.35):
    out = []
    for a in range(0, min(len(rows), ignore_from) - 29, 30):
        mean = float(np.mean([r["diff"] for r in rows[a:a + 30]]))
        if mean < threshold:
            out.append({"second": a // 30, "from": a, "motion": round(mean, 2)})
    return out


def spec(path: pathlib.Path):
    probe = json.loads(subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=width,height,r_frame_rate,color_space,color_primaries,color_transfer", "-of", "json", str(path)],
        capture_output=True, text=True, check=True).stdout)["streams"][0]
    num, den = probe["r_frame_rate"].split("/")
    fps = float(num) / float(den)
    problems = []
    if (probe["width"], probe["height"]) != (1080, 1920):
        problems.append(f"size {probe['width']}x{probe['height']}, expected 1080x1920")
    if abs(fps - 30) > 0.01:
        problems.append(f"{fps:.3f} fps, expected 30")
    tagged = all(probe.get(k) == "bt709" for k in ["color_space", "color_primaries", "color_transfer"])
    return {"width": probe["width"], "height": probe["height"], "fps": round(fps, 3), "bt709_tags": tagged, "problems": problems}


def strip(thumbs, picks, path: pathlib.Path):
    tiles = []
    for p in picks:
        t = thumbs[p].copy()
        cv2.putText(t, str(p), (4, 14), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 255, 255), 1)
        tiles.append(t)
    while len(tiles) % 10:
        tiles.append(np.zeros_like(thumbs[0]))
    grid = np.vstack([np.hstack(tiles[k:k + 10]) for k in range(0, len(tiles), 10)])
    cv2.imwrite(str(path), grid, [cv2.IMWRITE_JPEG_QUALITY, 88])


def audio(path: pathlib.Path):
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    if "Summary:" not in log:
        return {"lufs": None, "lra": None, "true_peak": None, "silences": []}
    s = log[log.rindex("Summary:"):]
    sil = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "silencedetect=n=-45dB:d=0.35", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    gaps = [(float(a), float(b)) for a, b in zip(re.findall(r"silence_start: ([\d.]+)", sil), re.findall(r"silence_end: ([\d.]+)", sil))]
    return {
        "lufs": float(re.search(r"I:\s+(-?[\d.]+) LUFS", s).group(1)),
        "lra": float(re.search(r"LRA:\s+(-?[\d.]+) LU", s).group(1)),
        "true_peak": float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", s).group(1)),
        "silences": gaps,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Frame by frame QA of a rendered reel against its shot list")
    parser.add_argument("video", type=pathlib.Path)
    parser.add_argument("--shots", type=pathlib.Path, required=True, help="JSON list of {id, from, to, what} in frames")
    parser.add_argument("--out", type=pathlib.Path, required=True)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    shots = json.loads(args.shots.read_text())
    rows, thumbs = measure(args.video)
    n = len(rows)
    cuts = [s["from"] for s in shots]
    end_card = next((s["from"] for s in shots if s["id"].startswith("end")), n)
    report = {"frames": n, "spec": spec(args.video), "shots": [], "pops": pops(rows, cuts), "judder": judder(rows, cuts), "holds": holds(rows, 40, end_card),
              "quiet_seconds": quiet_seconds(rows, end_card), "audio": audio(args.video)}
    report["empty_frames"] = [r["f"] for r in rows if r["cov"] < 0.004 and r["f"] < end_card]
    report["edge_clipping"] = [r["f"] for r in rows if r["edge"] > 0.02]
    report["unsafe_frames"] = [
        r["f"] for r in rows if r["cov"] > 0.004 and (r["bbox"][0] < SAFE["x0"] - 0.02 or r["bbox"][2] > SAFE["x1"] + 0.02)
    ]
    for s in shots:
        seg = rows[s["from"]:min(s["to"], n)]
        if not seg:
            continue
        cov = [r["cov"] for r in seg]
        heights = [r["bbox"][3] - r["bbox"][1] for r in seg if r["cov"] > 0.004]
        motion = [r["diff"] for r in seg]
        report["shots"].append({
            "id": s["id"], "from": s["from"], "to": s["to"], "seconds": round((s["to"] - s["from"]) / 30, 2), "what": s.get("what", ""),
            "coverage_mean": round(float(np.mean(cov)), 4), "coverage_min": round(float(np.min(cov)), 4),
            "content_height_mean": round(float(np.mean(heights)) if heights else 0.0, 3),
            "motion_mean": round(float(np.mean(motion)), 2), "still_frames": int(sum(1 for m in motion if m < 0.12)),
        })
        a, b = s["from"], min(s["to"], n) - 1
        picks = sorted(set(list(range(a, min(a + 10, b + 1))) + [a + (b - a) // 3, a + (b - a) // 2, a + 2 * (b - a) // 3] + list(range(max(a, b - 9), b + 1))))
        strip(thumbs, picks, args.out / f"shot_{s['id']}.jpg")

    strip(thumbs, list(range(0, n, 15)), args.out / "sheet_2fps.jpg")
    (args.out / "report.json").write_text(json.dumps(report, indent=1))
    lines = [f"# QA {args.video.name}", "", f"spec {report['spec']['width']}x{report['spec']['height']} {report['spec']['fps']} fps, bt709 tags {report['spec']['bt709_tags']} (export.py adds them), problems: {report['spec']['problems'] or 'none'}", "", f"frames {n}, audio {report['audio']['lufs']} LUFS, TP {report['audio']['true_peak']} dBTP, LRA {report['audio']['lra']}", ""]
    lines.append("| shot | s | what | coverage | min cov | content h | motion | still |")
    lines.append("|---|---|---|---|---|---|---|---|")
    for s in report["shots"]:
        lines.append(f"| {s['id']} | {s['seconds']} | {s['what']} | {s['coverage_mean']} | {s['coverage_min']} | {s['content_height_mean']} | {s['motion_mean']} | {s['still_frames']} |")
    for key in ["pops", "judder", "holds", "quiet_seconds", "empty_frames", "edge_clipping", "unsafe_frames"]:
        lines += ["", f"{key}: {report[key] if len(str(report[key])) < 600 else str(report[key])[:600] + ' ...'}"]
    lines += ["", f"silences: {report['audio']['silences']}"]
    (args.out / "report.md").write_text("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
