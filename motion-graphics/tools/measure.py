import argparse
import json

import numpy as np

from replica_lib import EASES, FPS, frames, parse_frames, probe, resolve_video, spring

COLUMNS = ["x0", "y0", "x1", "y1", "cx", "cy", "mx", "my", "w", "h", "amt"]
PREFER = ["linear", "sineOut", "sineInOut", "quadOut", "quadInOut", "cubicOut", "cubicInOut", "sineIn", "quadIn", "cubicIn",
          "easeInOut", "ease", "easyEase", "standard", "emphasized", "quartOut", "quartInOut", "quintOut", "quintInOut",
          "expoOut", "expoInOut", "circOut", "backOut", "quartIn", "quintIn", "expoIn", "circIn"]
SAMPLES = np.linspace(0, 1, 2001)
TABLES = {name: np.array([EASES[name](float(p)) for p in SAMPLES]) for name in PREFER}


def ink_mask(crop: np.ndarray, mode: str) -> tuple[np.ndarray, np.ndarray]:
    border = np.concatenate([crop[0], crop[-1], crop[:, 0], crop[:, -1]]).astype(np.float32)
    bg = np.median(border, axis=0)
    px = crop.astype(np.float32)
    if mode.startswith("#"):
        target = np.array([int(mode[i:i + 2], 16) for i in (5, 3, 1)], np.float32)
        weight = np.clip(1 - np.linalg.norm(px - target, axis=2) / 80, 0, 1)
    else:
        lum = px @ np.array([0.114, 0.587, 0.299], np.float32)
        bg_lum = float(bg @ np.array([0.114, 0.587, 0.299], np.float32))
        if mode == "dark":
            weight = np.clip((bg_lum - lum - 20) / 60, 0, 1)
        elif mode == "light":
            weight = np.clip((lum - bg_lum - 20) / 60, 0, 1)
        else:
            weight = np.clip((np.linalg.norm(px - bg, axis=2) - 24) / 60, 0, 1)
    return weight, bg


def measure(video, box, picks, mode):
    x, y, w, h = box
    rows = []
    stream = frames(video, start=picks[0], count=picks[-1] - picks[0] + 1)
    for f, img in zip(range(picks[0], picks[-1] + 1), stream):
        if f not in picks:
            continue
        crop = img[y:y + h, x:x + w]
        weight, bg = ink_mask(crop, mode)
        mask = weight > 0.5
        row = {"f": f, "bg": "#%02X%02X%02X" % tuple(int(v) for v in bg[::-1])}
        if mask.sum() < 4:
            row.update({k: None for k in COLUMNS[:-1]}, amt=0.0, colour=None)
        else:
            ys, xs = np.nonzero(mask)
            total = float(weight.sum())
            gy, gx = np.mgrid[0:h, 0:w]
            colour = np.median(crop[mask], axis=0)
            row.update({
                "x0": x + int(xs.min()), "y0": y + int(ys.min()), "x1": x + int(xs.max()) + 1, "y1": y + int(ys.max()) + 1,
                "mx": round(x + float((gx * weight).sum() / total) + 0.5, 2), "my": round(y + float((gy * weight).sum() / total) + 0.5, 2),
                "amt": total, "colour": "#%02X%02X%02X" % tuple(int(v) for v in colour[::-1]),
            })
            row["cx"] = (row["x0"] + row["x1"]) / 2
            row["cy"] = (row["y0"] + row["y1"]) / 2
            row["w"] = row["x1"] - row["x0"]
            row["h"] = row["y1"] - row["y0"]
        rows.append(row)
    peak = max((r["amt"] for r in rows), default=0.0) or 1.0
    for r in rows:
        r["amt"] = round(r["amt"] / peak, 3)
    return rows


def solve(e: np.ndarray, v: np.ndarray):
    a = np.vstack([np.ones_like(e), e]).T
    coef, *_ = np.linalg.lstsq(a, v, rcond=None)
    err = float(np.sqrt(np.mean((a @ coef - v) ** 2)))
    return coef[0], coef[0] + coef[1], err


def fit_ease(f: np.ndarray, v: np.ndarray):
    results = []
    lo, hi = float(f[0]) - 3, float(f[-1]) + 3
    for name in PREFER:
        table = TABLES[name]
        best = None
        for step, span in [(1.0, None), (0.25, 2.0)]:
            if span is None:
                a_range = np.arange(lo, hi, step)
                b_range = np.arange(lo, hi + step, step)
            else:
                a_range = np.arange(best[0] - span, best[0] + span + step, step)
                b_range = np.arange(best[1] - span, best[1] + span + step, step)
            for a in a_range:
                for b in b_range[b_range > a + 1]:
                    e = np.interp(np.clip((f - a) / (b - a), 0, 1), SAMPLES, table)
                    if np.ptp(e) < 1e-6:
                        continue
                    start, end, err = solve(e, v)
                    if best is None or err < best[4]:
                        best = (a, b, start, end, err)
        if best:
            results.append((name, *best))
    return sorted(results, key=lambda r: r[5])


def fit_spring(f: np.ndarray, v: np.ndarray):
    best = None
    for zeta in np.arange(0.15, 1.01, 0.05):
        for w in np.arange(0.08, 0.9, 0.02):
            for a in np.arange(float(f[0]) - 3, float(f[-1]), 0.5):
                e = np.array([spring(float(t - a), float(zeta), float(w)) for t in f])
                if np.ptp(e) < 1e-6:
                    continue
                start, end, err = solve(e, v)
                if best is None or err < best[5]:
                    best = (round(float(zeta), 2), round(float(w), 2), a, start, end, err)
    return best


def main() -> None:
    parser = argparse.ArgumentParser(description="Measure an element inside a box over frames: its ink box, weighted centre, size, colour and amount, and fit the curve of a move")
    parser.add_argument("source", help="study id (refs/studies/<id>) or a video file, such as a render in out/")
    parser.add_argument("--box", required=True, help="x,y,w,h in the 1080x1920 frame, holding only the element")
    parser.add_argument("--frames", required=True, help="a range like 96-130")
    parser.add_argument("--ink", default="auto", help="auto, dark, light or #RRGGBB")
    parser.add_argument("--fit", nargs="?", const="auto", help="fit a curve to a column (mx, my, w, h, amt); auto picks the one that moves most")
    parser.add_argument("--spring", action="store_true", help="also try a spring (slower)")
    parser.add_argument("--code", help="print a column as a track([...]) path for the replica kit")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    video = resolve_video(args.source)
    last = int(probe(video)["duration"] * FPS) - 1
    picks = sorted(set(parse_frames([args.frames], last)))
    box = [int(v) for v in args.box.split(",")]
    rows = measure(video, box, picks, args.ink)
    if args.json:
        print(json.dumps(rows, indent=1))
    else:
        print("   f     x0    y0    x1    y1      cx      cy       mx       my     w     h   amt  colour   bg")
        for r in rows:
            if r["x0"] is None:
                print(f"{r['f']:4d}  (no ink){'':70s}{r['amt']:5.2f}           {r['bg']}")
            else:
                print(f"{r['f']:4d} {r['x0']:6d}{r['y0']:6d}{r['x1']:6d}{r['y1']:6d}{r['cx']:8.1f}{r['cy']:8.1f}{r['mx']:9.2f}{r['my']:9.2f}{r['w']:6d}{r['h']:6d}{r['amt']:6.2f}  {r['colour']}  {r['bg']}")
    if args.code:
        pts = [[r["f"], r[args.code]] for r in rows if r.get(args.code) is not None]
        print(f"track({json.dumps(pts)})")
    if args.fit:
        column = args.fit
        if column == "auto":
            spans = {c: np.ptp([r[c] for r in rows if r.get(c) is not None] or [0]) for c in ["mx", "my", "w", "h"]}
            column = max(spans, key=spans.get) if max(spans.values()) > 2 else "amt"
        if column in ("w", "h", "amt"):
            usable = [r for r in rows]
            f = np.array([r["f"] for r in usable], float)
            v = np.array([r[column] or 0.0 for r in usable], float)
        else:
            usable = [r for r in rows if r.get(column) is not None]
            f = np.array([r["f"] for r in usable], float)
            v = np.array([r[column] for r in usable], float)
        if len(f) < 4:
            raise SystemExit("need at least 4 frames with ink to fit a curve")
        results = fit_ease(f, v)
        print(f"\nfit of {column} over F{int(f[0])}-F{int(f[-1])} (error is RMS in the column's units):")
        for name, a, b, start, end, err in results[:5]:
            print(f"  {err:7.3f}  ramp(f, {a:g}, {b:g}, {start:.1f}, {end:.1f}, \"{name}\")")
        best_err = results[0][5]
        chosen = next(r for r in sorted(results, key=lambda r: PREFER.index(r[0])) if r[5] <= best_err * 1.15 + 0.15)
        name, a, b, start, end, err = chosen
        print(f"use: ramp(f, {a:g}, {b:g}, {start:.1f}, {end:.1f}, \"{name}\")   error {err:.3f}")
        if column in ("w", "h") and abs(end) > 1e-6:
            print(f"as a scale: ramp(f, {a:g}, {b:g}, {start / end:.3f}, 1, \"{name}\")")
        if args.spring:
            zeta, w, a, start, end, err = fit_spring(f, v)
            print(f"spring: settle(f, {a:g}, {start:.1f}, {end:.1f}, {{ zeta: {zeta}, w: {w} }})   error {err:.3f}")


if __name__ == "__main__":
    main()
