#!/usr/bin/env python3
"""Check a word-objects film. Data first, then the picture if a video is given (a 0.25 scale draft is enough).

  .venv/bin/python -I tools/word_objects_check.py studio/src/v4/<reel>/film.json [--short] [draft.mp4] [reels/<id>/cues.json]
"""
import json, re, subprocess, sys
import numpy as np
args = [a for a in sys.argv[1:] if a != "--short"]; short = "--short" in sys.argv; film = json.load(open(args[0])); video = next((a for a in args if a.endswith(".mp4")), None); cues = next((a for a in args[1:] if a.endswith(".json")), None)
bad, note, cards, n = [], [], [], 0
for c in film["cards"]:
    L = round(c["beats"]*15); cards.append({**c, "from": n, "len": L}); n += L
print(f"{len(cards)} cards, {n} frames, {n/30:.1f} s")
if not short and not 540 <= n <= 840: bad.append(f"length {n/30:.1f} s, wanted 18 to 28")
if not short and len({c['len'] for c in cards}) < 4: bad.append("fewer than four different card lengths: the pace is flat")
for a, b, c in zip(cards, cards[1:], cards[2:]):
    if a["len"] == b["len"] == c["len"]: note.append(f"three equal cards in a row at {a['id']}")
for c in cards:
    words = len(re.findall(r"[\w’'.]+", c["say"])); need = 8 + 7*words
    if re.search(r"\d", c["say"]): bad.append(f"{c['id']}: digit on screen")
    if c["len"] < need: bad.append(f"{c['id']}: {words} words need about {need} frames, card has {c['len']}")
    last = max(c.get("on", {"": 0}).values(), default=0)
    if c is not cards[-1] and c["len"] - last < 12 and c["len"] > 20: note.append(f"{c['id']}: last event {c['len']-last} frames before the cut")
    for k, v in c.get("on", {}).items():
        if v >= c["len"]: bad.append(f"{c['id']}.{k} is after the cut")
if not short and cards[-1]["len"] < 90: bad.append("ending shorter than three seconds")
print("read it aloud:", " / ".join(c["say"] for c in cards))
if cues:
    by = {c["id"]: c for c in cards}; have = {(q["card"], q["at"]) for q in json.load(open(cues))["cues"]}
    for q in have:
        if q[0] not in by or (isinstance(q[1], str) and q[1] not in by[q[0]]["on"]): bad.append(f"cue without event: {q}")
    for c in cards:
        for k in c.get("on", {}):
            if (c["id"], k) not in have: note.append(f"no sound on {c['id']}.{k}")
if video:
    w, h = 270, 480
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={w}:{h}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.int16)
    if len(v) != n: bad.append(f"video has {len(v)} frames, film has {n}")
    luma = (v @ np.array([.2126, .7152, .0722])).mean((1, 2)); step = np.abs(luma[3:] - luma[:-3]); ev, last = [], -9
    for i in np.where(step > 25)[0]:
        if i - last > 4: ev.append(int(i))
        last = i
    print("strong brightness changes at", [f"{e/30:.1f}s" for e in ev])
    for i in range(len(ev) - 2):
        if ev[i+2] - ev[i] < 30: bad.append(f"three brightness changes within a second at {ev[i]/30:.1f}s")
    for c in cards:
        if c.get("bleed"): continue
        g = v[min(len(v)-1, c["from"]), 2, 2]; box = None
        for f in range(c["from"] + min(14, c["len"]//2), min(c["from"] + c["len"], len(v)), 3):
            m = np.abs(v[f] - g).sum(2) > 210; ys, xs = np.where(m)
            if len(ys): b = (xs.min()*4, ys.min()*4, xs.max()*4+4, ys.max()*4+4); box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
        if box is None: bad.append(f"{c['id']}: nothing on the card"); continue
        ok = box[0] >= 62 and box[2] <= 1018 and box[1] >= 262 and box[3] <= 1308
        print(f"  {c['id']:10s} ink x {box[0]:4d}-{box[2]:4d}  y {box[1]:4d}-{box[3]:4d}  {'' if ok else 'OUTSIDE'}")
        if not ok: bad.append(f"{c['id']}: ink outside x 70-1010, y 270-1300")
    tail = np.abs(np.diff(v[-75:], axis=0)).mean((1, 2, 3)); print(f"last 75 frames: mean change {tail.mean():.3f}, largest {tail.max():.3f}")
    d0 = np.abs(v[1:12] - v[0]).mean((1, 2, 3)).max()
    if d0 < .05: bad.append("nothing moves in the first 0.4 s")
for x in note: print("note:", x)
for x in bad: print("FAULT:", x)
print("OK" if not bad else f"{len(bad)} faults"); sys.exit(bool(bad))
