"""In the two macro shots a pale card after a dark one makes the whole frame jump in brightness. Writes a calm exposure per frame: even.json"""
import json, pathlib, subprocess, sys
import numpy as np
from scipy.ndimage import gaussian_filter1d
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import plan
b = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", sys.argv[1], "-vf", "scale=54:96:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
m = np.frombuffer(b, np.uint8).reshape(-1, 96 * 54).mean(1)
out = {}
for s in plan.SHOTS:
    if s["name"] in ("warm", "third"):
        x = m[s["f0"]:s["f1"]]
        g = gaussian_filter1d(np.minimum(x, 118), 7, mode="nearest")
        for i, k in enumerate(np.clip((g / x) ** 1.7, .5, 1.45)):
            out[s["f0"] + i] = round(float(k), 3)
(HERE / "even.json").write_text(json.dumps(out))
