"""Paper town films: popup.py <reel id> textures | look <seconds,...> [scale] | film [from] [to] | sound | finish <file name>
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
    if cmd == 'finish': return finish(rid, r[0])
    if cmd == 'sound': strokes(rid, load(rid)); return subprocess.run([sys.executable, 'tools/popup_sound.py', rid], cwd=ROOT, check=True)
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


def strokes(rid, m):
    """tells the sound step when the marker writes, how fast and where in the picture"""
    import json
    B = ROOT / 'out/popup' / rid; d = ROOT / 'out/board' / rid; d.mkdir(parents=True, exist_ok=True)
    for k in m.MARKER: m.TRACK[k] = pickle.load(open(B / 'tex' / f'{k}.pkl', 'rb'))[2]
    o = []
    for k, (prog, t0, t1, width) in m.MARKER.items():
        T = m.TRACK[k]; q = np.arange(t0, t1, 1 / 60); p = np.array([prog(x) for x in q]); x, y = np.interp(p * .985, T[:, 0], T[:, 1]), np.interp(p * .985, T[:, 0], T[:, 2]); v = np.hypot(np.diff(x), np.diff(y)) * 60 / 100   # m/s at the scale of the paper
        cut = [0] + [i for i in range(1, len(v)) if v[i] > 6 * (np.median(v) + .01) and k != 'curb'] + [len(v)]
        for a, b in zip(cut[:-1], cut[1:]):
            if b - a > 3: o.append(dict(t0=float(q[a]), t1=float(q[b - 1]), speed=[float(min(z, 2.)) for z in v[a:b]], width=width, pan=0., near=.8, kind='pen'))
    json.dump(o, open(d / 'strokes.json', 'w')); print(len(o), 'strokes')


def encode(rid, m):
    d = ROOT / 'out/board' / rid; d.mkdir(parents=True, exist_ok=True)
    n = int(round(m.DUR * FPS)); have = len(list((ROOT / 'out/popup' / rid / 'frames').glob('[0-9][0-9][0-9][0-9].png'))); assert have == n, (have, n)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(FPS), '-i', str(ROOT / 'out/popup' / rid / 'frames/%04d.png'), '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', str(d / 'raw.mp4')], check=True)


def finish(rid, name):
    """sound, two copies and reports: the finishing step of the marker-board tools with the card noises added"""
    import board_finish as bf
    m = load(rid); strokes(rid, m); encode(rid, m); keep = bf.run
    bf.run = lambda cmd, *a, **k: keep([str(c).replace('tools/board_sound.py', 'tools/popup_sound.py') for c in cmd], *a, **k)
    sys.argv = ['board_finish.py', rid, name]; bf.main()


if __name__ == '__main__': main()
