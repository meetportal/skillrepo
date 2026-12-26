"""Writes out/cast/<id>/events.json for tools/cast_sound.py: every sound belongs to something seen. Then renders the mix."""
import json, pathlib, subprocess, sys, math
from play import *
ID = pathlib.Path(__file__).resolve().parent.name; ROOT = pathlib.Path(__file__).resolve().parents[2]
E = []
def a(t, kind, **k): k.setdefault("near", -10); k["gain"] = k.get("gain", 0) - (3 if kind in ("cue", "low", "cheer", "groan", "wipe", "lift") else 9 if kind in ("wind", "murmur") else 6); E.append({"t": round(max(0, t), 3), "kind": kind, **k})      # open air: the hall is turned down
a(0, "wind", secs=13.2, gain=2, env=[[0, 0], [5.6, 0], [6.4, 5], [8.2, 3], [8.5, -6], [9.4, 2], [13.2, -4]]); a(13.0, "wind", secs=15.8, gain=-2)
a(0, "murmur", secs=8.2, gain=-3); a(0.0, "cheer", secs=2.0, size=.6, gain=-5); a(0, "flutter", secs=1.7, gain=5)
for k in range(3): a(1.75 + .546 * k + .05, "string", secs=.32, gain=2, env=[[0, .3], [.15, 1], [.32, .2]])
a(1.65, "flutter", secs=1.8, gain=0, pan=.4)
a(3.62, "slide", secs=.3, gain=4); a(3.92, "rewind", secs=1.75, gain=-3, speed=.8); a(3.95, "string", secs=1.7, gain=3, env=[[0, .4], [1.7, 1]]); a(4.0, "rattle", gain=-8, speed=.7)
for k, t in enumerate((5.75, 6.1, 6.42, 6.72, 7.0, 7.3, 7.6)): a(t, "flutter", secs=.45, gain=5, pan=(-.8, .3, -.6, .2, -.5, .1, -.3)[k])
a(8.28, "string", secs=1.08, gain=7, env=[[0, .55], [1.0, 1], [1.08, 1]], speed=.8)
for t in (8.45, 8.62, 8.78, 8.9, 9.0, 9.08, 9.16, 9.23): a(t, "led", gain=6, speed=.7)
a(SNAP, "cue", gain=8, speed=.7, near=-2); a(SNAP, "low", gain=2, size=1.1); a(SNAP + .01, "string", secs=.5, gain=5, env=[[0, 1], [.5, 0]], speed=.5)
a(9.62, "groan", secs=2.0, size=1.0, gain=3, near=-6); a(9.74, "flutter", secs=1.5, gain=7, size=1.3, speed=.7)
a(10.92, "low", gain=-3, size=.8, speed=.8); a(10.95, "flutter", secs=2.1, gain=2, speed=.6); a(11.94, "pen", secs=.48, gain=6); a(12.5, "string", secs=.5, gain=2, env=[[0, .9], [.5, .6]])
a(13.10, "wipe", secs=.9, gain=2); a(13.2, "lift", secs=1.5, gain=0); a(13.2, "murmur", secs=6, gain=-5)
for k in range(6): a(13.3 + .23 * k, "led", gain=0, pan=(-.5, 0, .5)[k % 3], speed=.6)
for i, t in enumerate((14.74, 15.04, 15.34)): a(t, "pen", secs=.32, gain=6, pan=(-.4, 0, .5)[i])
a(14.7, "flutter", secs=2.6, gain=0, speed=.8)
for i, t in enumerate((17.56, 17.92, 18.24)): a(t - .2, "flutter", secs=.5, gain=5, pan=(-.6, 0, .6)[i], speed=1 + .12 * i); a(t - .08, "pen", secs=.25, gain=3)
a(19.16, "pen", secs=.55, gain=5, pan=.1); a(19.0, "hush", secs=.9, gain=-6, size=.7)
a(19.80, "flutter", secs=.8, gain=8, speed=1.2); a(20.36, "low", gain=-5, size=.6); a(20.30, "lift", secs=2.0, gain=5); a(20.40, "cheer", secs=4.2, size=1.1, gain=3, near=-5)
a(21.7, "flutter", secs=.9, gain=4)
for i in range(4): a(24.0 + i * .055 + .30, "click", gain=-9, size=.25, speed=.7, pan=-.5 + .33 * i)
a(24.22, "flutter", secs=.6, gain=5, pan=-.2); a(24.50, "flutter", secs=.6, gain=5, pan=.2); a(25.66, "flutter", secs=.7, gain=5); a(26.3, "flutter", secs=.6, gain=5, pan=-.5)
a(24.0, "lift", secs=1.8, gain=1); a(27.2, "cheer", secs=1.6, size=.8, gain=0); a(24.5, "murmur", secs=4.3, gain=-4)
o = ROOT / "out/cast" / ID; o.mkdir(parents=True, exist_ok=True); json.dump({"duration": DUR, "vo_at": 0.0, "clear": 11, "events": sorted(E, key=lambda e: e["t"])}, open(o / "events.json", "w"), indent=1)
if __name__ == "__main__": subprocess.run([sys.executable, str(ROOT / "tools/cast_sound.py"), ID, "--spec"], check=True)
