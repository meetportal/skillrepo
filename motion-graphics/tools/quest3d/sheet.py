"""Contact sheet of written frames: sheet.py <frames dir> <step> <out.jpg> [from] [to] [columns] [scale]"""
import sys, pathlib, cv2, numpy as np
d, st, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]; a, b, c = (list(map(int, sys.argv[4:7])) + [0, 9999, 12][len(sys.argv[4:7]):]); k = float(sys.argv[7]) if len(sys.argv) > 7 else .15
T = []
for p in sorted(pathlib.Path(d).glob('*.png')):
    f = int(p.stem)
    if a <= f < b and (f - a) % st == 0:
        i = cv2.resize(cv2.imread(str(p)), None, fx=k, fy=k, interpolation=cv2.INTER_AREA); cv2.putText(i, str(f), (4, 14), 0, .45, (255, 255, 255), 2); cv2.putText(i, str(f), (4, 14), 0, .45, (0, 0, 0), 1); T.append(i)
while len(T) % c: T.append(np.zeros_like(T[0]))
cv2.imwrite(out, np.vstack([np.hstack(T[i:i + c]) for i in range(0, len(T), c)]))
