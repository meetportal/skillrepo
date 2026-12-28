"""Contact sheet of frames in motion: drive_look.py <folder> <from> <to> <step> <out.jpg> [columns] [width]"""
import pathlib
import sys

import cv2
import numpy as np

d, a, b, st, out = pathlib.Path(sys.argv[1]), *map(int, sys.argv[2:5]), sys.argv[5]
c, w = int(sys.argv[6]) if len(sys.argv) > 6 else 10, int(sys.argv[7]) if len(sys.argv) > 7 else 190
ims = []
for f in range(a, b, st):
    p = d / f"{f:05d}.jpg"
    if p.exists():
        im = cv2.imread(str(p))
        im = cv2.resize(im, (w, int(w * 16 / 9)), interpolation=cv2.INTER_AREA)
        cv2.putText(im, str(f), (6, 18), cv2.FONT_HERSHEY_SIMPLEX, .5, (255, 255, 255), 1, cv2.LINE_AA)
        ims.append(im)
while len(ims) % c:
    ims.append(np.zeros_like(ims[0]))
cv2.imwrite(out, np.vstack([np.hstack(ims[i:i + c]) for i in range(0, len(ims), c)]), [cv2.IMWRITE_JPEG_QUALITY, 88])
