"""python tools/quest3d/make.py <reel id> stills 0,40,90 out.png | film outdir | shots a,b outdir. Frames are written one by one, so a stopped run goes on."""
import sys, time, importlib.util, pathlib
import numpy as np, cv2
rid, what, arg = sys.argv[1:4]
p = pathlib.Path(__file__).resolve().parents[2] / 'reels' / rid / 'film.py'
sp = importlib.util.spec_from_file_location('film', p); F = importlib.util.module_from_spec(sp); sp.loader.exec_module(F)
from look import finish
if what == 'stills':
    o = []
    for f in map(int, arg.split(',')):
        t = time.time(); im, b = F.frame(f); print(f, round(time.time() - t, 2), end='  ')
        k = 2; i = cv2.resize(im[..., ::-1].clip(0, 255).astype(np.uint8), None, fx=k, fy=k, interpolation=0); cv2.putText(i, str(f), (4, 14), 0, .45, (255, 255, 255), 1); o.append(i)
    cv2.imwrite(sys.argv[4], np.hstack(o))
else:
    out = pathlib.Path(sys.argv[4] if what == 'shots' else arg); out.mkdir(parents=True, exist_ok=True)
    st = [s[0] for s in F.SHOTS] + [F.N]; fs = range(F.N)
    if what == 'shots': fs = [f for i, s in enumerate(F.SHOTS) if s[1] in arg.split(',') for f in range(st[i], st[i + 1])]
    t = time.time()
    for n, f in enumerate(fs):
        q = out / f'{f:04d}.png'
        if q.exists() and what == 'film': continue
        im, b = F.frame(f); cv2.imwrite(str(q), finish(im, b[5], f)[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 1])
        if n % 20 == 0: print(f, round((time.time() - t) / (n + 1), 2), 's/frame', flush=True)
