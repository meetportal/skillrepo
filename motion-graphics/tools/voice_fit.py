"""Fits a new voice to a finished picture: every line starts where the same line of the other reel starts. Writes take, tempo (at most 10 percent faster) and gap_after into script.json; then run tools/voice.py build.

python3 tools/voice_fit.py reels/<new id>/script.json <finished reel id>"""
import json
import pathlib
import sys

from voice import edges

ROOT = pathlib.Path(__file__).resolve().parent.parent
path = pathlib.Path(sys.argv[1])
script = json.loads(path.read_text())
folder = ROOT / "studio/public/vo" / path.resolve().parent.name
starts = {}
for q in json.loads((ROOT / f"studio/public/vo/{sys.argv[2]}/words.json").read_text()):
    starts.setdefault(q["line"], q["start"])
starts = list(starts.values())
if len(starts) != len(script["lines"]):
    raise SystemExit(f"{len(starts)} lines in the picture, {len(script['lines'])} in the script")
now = 0.0
for i, line in enumerate(script["lines"]):
    room = (starts[i + 1] if i + 1 < len(starts) else 1e9) - now
    long = {int(p.stem.split("take")[1]): (lambda e: e[1] - e[0])(edges(p)) + sum(line.get("waits", {}).values()) for p in folder.glob(f"line{i:02d}_take*.mp3")}
    fits = [k for k in long if long[k] <= room - 0.12]
    take = line["pin"] if line.get("pin") else sorted(fits, key=lambda k: long[k])[len(fits) // 2] if fits else min(long, key=long.get)
    line.pop("tempo", None)
    if long[take] > room - 0.12:
        line["tempo"] = round(min(1.10, long[take] / max(0.1, room - 0.12)), 3)
        long[take] /= line["tempo"]
    gap = 0.0 if i + 1 == len(starts) else max(0.10, room - long[take])
    line.update(take=take, gap_after=round(gap, 3))
    late = now - starts[i]
    print(f"{i:2} take {take} {long[take]:.2f} s of {min(room, 99):.2f}  {'x%.2f' % line['tempo'] if 'tempo' in line else ''} {'LATE %.2f' % late if late > 0.05 else ''}")
    now += long[take] + gap
path.write_text(json.dumps(script, indent=1, ensure_ascii=False) + "\n")
