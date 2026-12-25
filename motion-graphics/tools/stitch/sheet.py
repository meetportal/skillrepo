"""A contact sheet: python tools/stitch/sheet.py <out.jpg> <columns> <width of one picture> <pictures…>"""
import sys

import cv2
import numpy as np

out, cols, w, *files = sys.argv[1:]
cols, w = int(cols), int(w)
im = [cv2.imread(f) for f in files]
im = [cv2.resize(i, (w, round(i.shape[0] * w / i.shape[1])), interpolation=cv2.INTER_AREA) for i in im]
for i, f in zip(im, files):                                         # the frame number, small, in the corner
    cv2.putText(i, f.rsplit("/", 1)[-1].split(".")[0].lstrip("0") or "0", (6, i.shape[0] - 8), 0, w / 700, (255, 255, 255), 1, cv2.LINE_AA)
h = max(i.shape[0] for i in im)
im = [cv2.copyMakeBorder(i, 0, h - i.shape[0] + 4, 0, 4, cv2.BORDER_CONSTANT) for i in im]
im += [np.zeros_like(im[0])] * (-len(im) % cols)
cv2.imwrite(out, np.vstack([np.hstack(im[i:i + cols]) for i in range(0, len(im), cols)]), [1, 90])
print("sheet", out)
