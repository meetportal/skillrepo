"""Grow a fingerprint in the shape of the letter o and print it as one SVG path (1000 units per em, y down).

  .venv/bin/python -I tools/word_objects_print.py > studio/src/v4/kits/word-objects.print.json
"""
import json, numpy as np, cv2
W, H, K = 595, 552, 2          # ink box of the grotesque o, worked at double size
w, h = W * K, H * K
y, x = np.mgrid[0:h, 0:w].astype(np.float32)
u, v = (x - w * .5) / (w * .5), (y - h * .5) / (h * .5)
# a whorl: ridges turn round a core, flatten to an arch at the foot
ang = np.arctan2(v * .92 + .04, (u - .05 * v)) + np.pi / 2
ang += .38 * np.clip(v - .25, 0, 1) * np.sign(u) * -1 + .22 * np.exp(-(u * u + v * v) * 9)
rng = np.random.default_rng(11); img = rng.normal(0, 1, (h, w)).astype(np.float32)
N, lam, sig = 36, 25 * K, 9.5 * K
ks = []
for i in range(N):
    t = i * np.pi / N; r = int(3 * sig); yy, xx = np.mgrid[-r:r+1, -r:r+1].astype(np.float32)
    across = -xx * np.sin(t) + yy * np.cos(t); along = xx * np.cos(t) + yy * np.sin(t)
    g = np.exp(-(across**2 + along**2 * .55) / (2 * sig**2)) * np.cos(2 * np.pi * across / lam); ks.append((g - g.mean()) / np.abs(g).sum())
idx = np.round((ang % np.pi) / np.pi * N).astype(int) % N
for _ in range(14):
    out = np.zeros_like(img)
    for i in range(N):
        m = idx == i
        if m.any(): out[m] = cv2.filter2D(img, -1, ks[i])[m]
    img = np.tanh(out / (out.std() + 1e-6) * 1.6)
img = cv2.GaussianBlur(img, (0, 0), 2.5 * K)
edge = 1 - (np.abs(u) ** 2.35 + np.abs(v) ** 2.35)
ridge = np.minimum(img + .12, edge * 14)
big = (ridge > 0).astype(np.uint8)
cs, _ = cv2.findContours(big, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
d = ""
for c in cs:
    if cv2.contourArea(c) < 90 * K * K: continue
    p = c[:, 0].astype(float); n = max(8, len(p) // (9 * K)); q = p[np.linspace(0, len(p), n, endpoint=False).astype(int)] / K
    mid = (q + np.roll(q, -1, 0)) / 2                         # smooth closed curve through midpoints
    d += f"M{mid[-1][0]:.1f} {mid[-1][1]:.1f}" + "".join(f"Q{a[0]:.1f} {a[1]:.1f} {b[0]:.1f} {b[1]:.1f}" for a, b in zip(q, mid)) + "Z"
print(json.dumps({"w": W, "h": H, "d": d}))
