"""Render a motion-raw reel on the desk. Usually called through tools/desk.sh.

out/desk/venv/bin/python tools/desk_reel.py <reel id> [--beats a,b] [--frames 40,60 | 40-52] [--size 1080] [--samples 10] [--resume]
A frame identical to the last one is not rendered again, and only the part of the picture that changed is rendered.
"""
import argparse
import json
import pathlib
import runpy
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from desk_stage import ROOT, reel


def main():
    p = argparse.ArgumentParser()
    p.add_argument("reel")
    p.add_argument("--beats")
    p.add_argument("--part", help="1/2 or 2/2: a fair share of the beats, to render side by side")
    p.add_argument("--frames", help="only these: 40,60 for separate checks, 40-52 for a run")
    p.add_argument("--check", action="store_true", help="two frames from every beat")
    p.add_argument("--prints", action="store_true", help="list what has to be printed first")
    p.add_argument("--timing", action="store_true", help="write beats.json and cuts.json from the events")
    p.add_argument("--pokes", action="store_true", help="find pages that cut through each other, without rendering")
    p.add_argument("--bare", action="store_true", help="one picture of the empty desk; a whip pan runs over it (BARE in desk.py builds it)")
    p.add_argument("--dry", action="store_true", help="count the work instead of rendering")
    p.add_argument("--resume", action="store_true", help="keep the frames that are already there")
    p.add_argument("--size", type=int, default=1080)
    p.add_argument("--samples", type=int, default=10)
    p.add_argument("--threads", type=int, default=0, help="share the processor when parts run side by side")
    p.add_argument("--out", type=pathlib.Path)
    a = p.parse_args()
    reel.load(a.reel)
    plan = runpy.run_path(str(reel.home / "desk.py"))
    beats = plan["BEATS"]
    if a.prints:
        for entry, comp, frames in plan["PRINTS"]:
            print("PRINT", entry, comp, *frames)
        return
    if a.timing:
        timing(plan, a)
        return
    if a.bare:
        out = reel.work / "bare"
        out.mkdir(parents=True, exist_ok=True)
        plan["BARE"](a).shoot([0], 0, out, True)
        return
    names = a.beats.split(",") if a.beats else list(beats)
    if a.part:
        i, n = map(int, a.part.split("/"))
        shares = [[] for _ in range(n)]
        for name in sorted(names, key=lambda k: beats[k][0] - beats[k][1]):
            min(shares, key=lambda s: sum(beats[k][1] - beats[k][0] for k in s)).append(name)
        names = sorted(shares[i - 1], key=lambda k: beats[k][0])
    a.out = (a.out or reel.work / "frames").resolve()
    a.out.mkdir(parents=True, exist_ok=True)
    run = bool(a.frames) and "-" in a.frames
    lo, hi = map(int, a.frames.split("-")) if run else (0, 0)
    pick = list(range(lo, hi + 1)) if run else [int(f) for f in a.frames.split(",")] if a.frames else None
    for name in names:
        first, last, build = beats[name]
        frames = [(first + last) // 2, last - 2] if a.check else [f for f in range(first, last) if not pick or f in pick]
        if not frames:
            continue
        st = build(a)
        if a.pokes:
            found = {}
            for f, low, high, by in st.pokes(frames):
                found.setdefault((low, high), []).append((f, by))
            for (low, high), hits in found.items():
                print(f"POKE {name}: {low} through {high}, frames {hits[0][0]} to {hits[-1][0]}, up to {max(b for _, b in hits)} mm")
            print(f"POKES {name}: {len(found)}", flush=True)
            continue
        if a.threads:
            st.scene.render.threads_mode, st.scene.render.threads = "FIXED", a.threads
        st.shoot(frames, first, a.out, a.check or bool(pick) and not run, a.dry, a.resume)


def timing(plan, a):
    cues, hits, fire, beats = [], [], None, plan["BEATS"]
    for name, (first, last, build) in beats.items():
        st = build(a)
        cues += [c for c in st.cues if first - 2 <= c["frame"] < last]  # what lay there before the shot began makes no sound
        hits += [h for h in st.hits if first <= h < last]
        fire = fire or st.fire
    order = list(beats)
    final = beats[order[-1]][0]
    shots = [{"id": f"{i + 1}_{n}", "frame": beats[n][0]} for i, n in enumerate(order[:-1])] + [{"id": "end", "frame": final}]
    cues.sort(key=lambda c: c["frame"])
    (reel.home / "beats.json").write_text(json.dumps({"end_len": plan["END"] - final, "shots": shots, "cues": cues}, indent=1))
    (reel.home / "cuts.json").write_text(json.dumps({"cuts": [beats[n][0] for n in order[1:]], "hits": sorted(hits), "fire": fire, **{k: plan[k.upper()] for k in ("camera", "whips", "slams") if k.upper() in plan}}))
    print(f"TIMING {len(cues)} sounds, {len(hits)} landings, fire {fire}, {plan['END']} frames in {ROOT.name}/reels/{reel.id}")


main()
