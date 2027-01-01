"""Check a motion-type-cast film: reading time, text size, safe area, digits, rests, and with a render also brightness changes and stillness at the end.

.venv/bin/python tools/flow_check.py reels/<id>/film.json [out/v4/<id>.mp4] [--scene]     --scene: one scene under 10 s

Reading time: a text needs 10 frames plus 6 per word. A line that appears word by word with the voice may be shorter: give "last", the frame its
last word appears, and it needs 8 frames after that. "set": true marks a set piece that may run off the frame, "quick": true one of a run that is a picture and is not read on its own."""
import json
import pathlib
import subprocess
import sys

import numpy as np

short = "--scene" in sys.argv
sys.argv = [q for q in sys.argv if q != "--scene"]
if not pathlib.Path(sys.argv[1]).exists():
    raise SystemExit(f"FAULT no {sys.argv[1]}: cast_check writes it when the names and values of film.ts are right")
film = json.loads(pathlib.Path(sys.argv[1]).read_text())
bad, note = [], []
for x in film["texts"]:
    say, stay = x["say"], x["out"] - x["in"]
    x0, y0, x1, y1 = x["box"]
    if any(c.isdigit() for c in say):
        bad.append(f"digit in '{say}'")
    if not x.get("set") and (x0 < 70 or x1 > 1010 or y0 < 270 or y1 > 1300):
        bad.append(f"'{say}' leaves the safe area: {x['box']}")
    if x["size"] < 44:
        bad.append(f"'{say}' is {x['size']} px")
    if x.get("quick"):
        continue
    need = 10 + 6 * len(say.split())
    if "last" in x:
        if x["out"] - x["last"] < 8:
            bad.append(f"'{say}' leaves {x['out'] - x['last']} frames after its last word, needs 8")
    elif stay < need:
        bad.append(f"'{say}' stays {stay} frames, needs {need}")
    if stay > 200 and x["out"] < film["frames"]:
        note.append(f"'{say}' stays {stay} frames")
if film["frames"] - film["rest_from"] < (film["frames"] // 3 if short else 75):
    bad.append(f"last information arrives {film['frames'] - film['rest_from']} frames before the end, needs {film['frames'] // 3 if short else 75}: set rest_from to the last thing one must know, a closing joke does not count")
if not short and not 540 <= film["frames"] <= 840:
    bad.append(f"length {film['frames']} frames, wanted 540 to 840")
g = film["grounds"]
for (a, f0), (b, f1) in zip(g, g[1:]):
    if f1 - f0 < 45:
        bad.append(f"ground changes at {f0} and {f1}, closer than 45 frames")
gaps = np.diff([x["in"] for x in film["texts"]])
if len(gaps) >= 3 and gaps.std() < 6:
    note.append("texts arrive at an even beat: vary it")
if len(sys.argv) > 2:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[2], "-vf", "scale=54:96:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.uint8).reshape(-1, 96, 54).astype(float)
    if len(v) != film["frames"]:
        bad.append(f"{len(v)} frames in the file, {film['frames']} in film.json")
    m = v.mean((1, 2))
    turns, k = [], 0
    while k < len(m) - 6:
        if abs(m[k + 6] - m[k]) > 45:
            turns.append(k + 3); k += 12
        else:
            k += 1
    print("strong brightness changes at", turns)
    for i in range(len(turns)):
        if sum(turns[i] <= q < turns[i] + 30 for q in turns) > 2:
            bad.append(f"more than two strong brightness changes in the second after {turns[i]}")
    d = np.abs(np.diff(v, axis=0)).mean((1, 2))
    if d[:12].max() < .15:
        bad.append("nothing moves in the first 0.4 s")
    if d[-20:].max() < .01:
        bad.append("the last frames are frozen")
    print(f"frames that hardly change: {100 * (d < .35).mean():.0f} %")
print("\n".join(["NOTE " + q for q in note] + ["FAULT " + q for q in bad]) or "clean")
sys.exit(bool(bad))
