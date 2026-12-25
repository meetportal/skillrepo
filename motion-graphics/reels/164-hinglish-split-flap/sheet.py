"""Quick contact sheet of the shots: python sheet.py <out.png> <scale> <spp> [frames]; without frames three per shot"""
import pathlib, subprocess, sys
import cv2, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import plan, develop
out, scale, spp = sys.argv[1:4]
fs = [int(x) for x in sys.argv[4].split(",")] if len(sys.argv) > 4 else [int(s["f0"] + (s["f1"] - s["f0"] - 1) * p) for s in plan.SHOTS for p in (.04, .5, 1)]
d = pathlib.Path(out).with_suffix("")
ps = [subprocess.Popen([sys.executable, str(pathlib.Path(__file__).parent / "render.py"), "--frames", ",".join(map(str, fs)), "--scale", scale, "--spp", spp, "--threads", "2", "--part", f"{k}/2", "--out", str(d), "--force"], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for k in range(2)]
for p in ps:
    o = p.communicate()[0]
    print("\n".join(l for l in o.splitlines() if "PROBLEM" in l or "Error" in l or "rror:" in l or l.startswith("  File")))
im = []
for f in fs:
    x = cv2.resize(develop.develop(d / f"{f:04d}.npy", f), (324, 576), interpolation=cv2.INTER_AREA)
    s = plan.shot_of(f)
    cv2.putText(x, f"{f} {s['name']}", (6, 570), 0, .5, (255, 255, 255), 1, cv2.LINE_AA)
    im.append(x)
n = 6
im += [np.zeros_like(im[0])] * (-len(im) % n)
rows = [np.hstack(im[i:i + n]) for i in range(0, len(im), n)]
for i in range(0, len(rows), 3):
    cv2.imwrite(out.replace(".png", f"_{i // 3}.png"), np.vstack(rows[i:i + 3])[..., ::-1])
