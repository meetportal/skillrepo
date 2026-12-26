"""The sound of reel 181: the engine's wooden knocks (tools/tower_sound.py) fed with the contacts this film shows.
python sound181.py <tools folder> <contacts.json> <out folder>"""
import sys, json, pathlib, types, wave
H = pathlib.Path(__file__).resolve().parent; TOOLS, CON, OUT = sys.argv[1:4]; sys.path.insert(0, TOOLS)
import tower_core as tc, tower_sound as ts, numpy as np
D = json.load(open(CON)); VO = H/'../../studio/public/vo/181-hinglish-tower-stack'; W = json.load(open(VO/'words.json')); C = D['cuts']; hits = D['hits']
def add(t, hit, size, on='block', x=0., shape='cube', block='x', **k):
    hits.append({**dict(t=t, hit=hit, size=size, on=on, across=6, speed=1., x=x, block=block, shape=shape, p=[0, 0], shot='', **{'with': 1. if on == 'block' else 0}), **k})
for k, x in zip((48, 49, 50), (-.16, .16, 0)): add(W[k]['start'], 9, 1, x=x, block=f'mail{k}')       # khud, chalata, hai
for k in range(7): add(22.40+.024*k+.006*(k % 2), 9-k*.6, 1, x=(-.3, .28, -.1, .15, 0, -.2, .22)[k], block=f'set{k}')   # the last letters close up
if not any(h['block'] == 'site' for h in hits): add(25.215, 12, 4.4, on='floor', shape='long', block='site')     # the address comes down
for h in hits:
    if h['shot'].startswith('9'): h['hit'] *= .6
    if h['shot'].startswith('6') and h['on'] == 'block': h['hit'] = min(h['hit'], 14); h['with'] = min(h['with'], 1.5)
    if h['shot'].startswith('13'): h['hit'] *= .7
    if h['block'] == 'BIG' and h['on'] == 'floor': h['size'] = 9.
    if h['shot'].startswith('5 hit') : h.update(hit=30, size=2.4, **{'with': 9.}, speed=1.)                # the weight on the tower
    if h['shot'].startswith('11'): h.update(hit=11, size=6., **{'with': 9.}, shape='long')
class Film:
    id = '181'; spec = {'sound': {'room': -50, 'clear_db': 11, 'gain': 2.5, 'hits': [{'at': 6.539, 'db': -7}, {'at': 8.798, 'db': -1}, {'at': 18.75, 'db': -8}]}}; place = {'base': 'veranda-tiles'}; duration = D['dur']; words = W; vo = VO/'vo.wav'; vo_at = 0.; out = pathlib.Path(OUT)
    def run_at(s, t):
        k = max(0, np.searchsorted(C, t+1e-6)-1); return {'x': [C[k], C[k+1]], 'take': str(k)}
    def when(s, a): return a
F = Film(); F.hits = sorted(hits, key=lambda h: h['t']); ts.air = lambda *a: []                          # no wind: the weight falls half a metre
ts.build(F)
