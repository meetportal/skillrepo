"""Paper town films: popup.py <reel id> textures | look <seconds,...> [scale] | film [from] [to] | sheet
Drawings in reels/<id>/drawing.py, the film in reels/<id>/film.py. Heavy files go to out/popup/<id>/ (not in git)."""
import importlib.util, os, pathlib, pickle, subprocess, sys, time
from concurrent.futures import ProcessPoolExecutor
import numpy as np, cv2
ROOT = pathlib.Path(__file__).resolve().parents[1]; sys.path.insert(0, str(ROOT / 'tools'))
import popup_ink as ink
FPS = 30


def load(rid):
    sp = importlib.util.spec_from_file_location('film', ROOT / 'reels' / rid / 'film.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m


def _one(a):
    rid, k, flat, dst = a; m = load(rid); D, FL = m.drawings(); s = (FL if flat else D)[k](); o = s.out(flat); tr = ink.track(s) if s.track else None
    pickle.dump((np.uint8(np.clip(o, 0, 1) * 255 + .5) if False else o.astype(np.float16), s.size, tr), open(dst, 'wb')); return k


def textures(rid, only=None):
    out = ROOT / 'out/popup' / rid / 'tex'; out.mkdir(parents=True, exist_ok=True); m = load(rid); D, FL = m.drawings()
    J = [(rid, k, f, out / f'{k}.pkl') for f, d in ((False, D), (True, FL)) for k in d if (only is None and not (out / f'{k}.pkl').exists()) or (only and k in only)]
    with ProcessPoolExecutor(4) as e:
        for k in e.map(_one, J): print('drew', k, flush=True)


def engine(rid, m):
    import popup_core as pc
    B = ROOT / 'out/popup' / rid; D, FL = m.drawings(); T = pc.Textures(); T.add('kraft', _cache(B / 'kraft.npy', ink.kraft)); T.add('wood', _cache(B / 'wood.npy', lambda: ink.flat((cv2.resize(cv2.imread(os.environ['POPUP_WOOD']), (2048, 2048), interpolation=cv2.INTER_AREA)[..., ::-1] / 255.).astype(np.float32) ** 2.2)))
    for k in list(D) + list(FL): o, size, tr = pickle.load(open(B / 'tex' / f'{k}.pkl', 'rb')); T.add(k, o.astype(np.float32)); m.META[k] = size; m.TRACK[k] = tr
    return pc, pc.Engine(T, pc.Room(os.environ['POPUP_ROOM'], turn=.60), _cache(B / 'gobo.npy', ink.leaves))


def _cache(p, f):
    if not p.exists(): p.parent.mkdir(parents=True, exist_ok=True); np.save(p, f())
    return np.load(p)


def main():
    rid, cmd, *r = sys.argv[1:]; B = ROOT / 'out/popup' / rid
    if cmd == 'textures': return textures(rid, r or None)
    m = load(rid); pc, E = engine(rid, m)
    if cmd == 'look':
        sc = float(r[1]) if len(r) > 1 else .5; q = (r[2] if len(r) > 2 else 'draft'); (B / 'look').mkdir(exist_ok=True)
        for t in r[0].split(','):
            t0 = time.time(); img, S = E.render(m.scene, float(t), scale=sc, **(dict(lo=4, hi=12, K=2) if q == 'draft' else {})); cv2.imwrite(str(B / 'look' / f'{float(t):06.2f}.png'), pc.develop(img, S)); print(t, S['shot'], f'{time.time() - t0:.1f}s spp {E.spp:.1f} items {len(S["items"])}', flush=True)
    if cmd == 'film':
        a = int(r[0]) if r else 0; b = int(r[1]) if len(r) > 1 else int(round(m.DUR * FPS)); (B / 'frames').mkdir(exist_ok=True)
        for f in range(a, b):
            p = B / 'frames' / f'{f:04d}.png'
            if p.exists(): continue
            t0 = time.time(); img, S = E.render(m.scene, (f + .5) / FPS, seed=f); tmp = p.with_suffix('.tmp.png'); cv2.imwrite(str(tmp), pc.develop(img, S), [cv2.IMWRITE_PNG_COMPRESSION, 1]); tmp.rename(p); print(f, S['shot'], f'{time.time() - t0:.1f}s spp {E.spp:.1f}', flush=True)


if __name__ == '__main__': main()
