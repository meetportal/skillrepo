"""Where the words stand in the picture: every letter corner against x 70 to 1010 and y 270 to 1300, and the height of the letters. Also landings against the voice."""
import cv2
import numpy as np

import film
import pictures as px
import story
import wall_core as wc

F = film.Film.__new__(film.Film)
F.shots = story.shots()
G = ("MAILINFRA.CO", 2.24, 10), ("FILTER", 4.2, 54), ("WHO?", 1.2, 52), ("MAILINFRA", 9.35, 32), ("START", 8.45, 44), ("FREE", 4.75, 44), ("MAILINFRA ", 8.45, 38), (".CO", 4.75, 44), ("YOU ONLY", None, 29), ("WORKING", None, 29), ("ONCE IT'S", None, 29)
when = {"MAILINFRA.CO": (24.0, 27.5), "FILTER": (8.0, 8.95), "WHO?": (12.0, 13.0), "MAILINFRA": (20.1, 20.7), "START": (21.2, 21.8), "FREE": (21.5, 21.8), "MAILINFRA ": (22.7, 23.7), ".CO": (23.1, 23.6), "YOU ONLY": (24.5, 27.5), "WORKING": (25.6, 27.5), "ONCE IT'S": (25.4, 27.5)}
size = {"MAILINFRA.CO": (4, 1, 1), "FILTER": (9, 3, 2), "WHO?": (12, 3, 2), "START": (10, 3, 2), "FREE": (12, 3, 2), ".CO": (11, 3, 2)}
W = {n: sum(px.widths(n.strip(), *size.get(n, (6, 2, 1))[:2])) + size.get(n, (6, 2, 1))[2] * (len(n.strip()) - 1) for n, _, _ in G}
hh = 29 * wc.P / 2
ys = {"YOU ONLY": 12.32 - .56 - hh, "WORKING": 12.32 - .56 - hh - 3 * (hh + .14), "ONCE IT'S": 12.32 - .56 - hh - 2 * (hh + .21)}
for name, h, n in G:
    h = ys.get(name, h)
    w, t = W[name] * wc.P / 2, n * wc.P / 2
    P = np.array([[x, 0, z + .5] for x in (-w, w) for z in (h, h + t)])
    b = []
    for s in when[name]:
        c = F.cam(next(q for q in reversed(F.shots) if q["t"] <= s), s, 1.0)
        q = (P - c[:3]) @ c[3:12].reshape(3, 3).T
        b.append(np.stack([q[:, 0] / q[:, 2] * c[12] + c[13], q[:, 1] / q[:, 2] * c[12] + c[14]], 1))
    b = np.array(b)
    lo, hi = b.min((0, 1)), b.max((0, 1))
    tall = np.abs(b[:, 0, 1] - b[:, 1, 1]).min(), np.abs(b[:, 2, 1] - b[:, 3, 1]).min()
    ok = lo[0] >= 70 and hi[0] <= 1010 and lo[1] >= 270 and hi[1] <= 1300
    print(f"{name:10s} x {lo[0]:5.0f} {hi[0]:5.0f}  y {lo[1]:5.0f} {hi[1]:5.0f}  letters at least {min(tall):4.0f} px  {'ok' if ok else 'OUT'}")
