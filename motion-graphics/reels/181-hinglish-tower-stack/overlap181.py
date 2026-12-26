"""Deepest overlap of any two blocks (and with the floor) in each saved take, in u. /opt/pb/bin/python overlap181.py <cache>"""
import sys, json, numpy as np, pybullet as p, itertools
sys.argv, C = [sys.argv[0], 'x', 'x'], sys.argv[1]; import sim181 as s
for n in ('fall', 'days', 'steps', 'hold', 'build', 'offer'):
    x = np.load(f'{C}/{n}.npz')['x']; M = json.load(open(f'{C}/{n}.json'))['meta']; T = s.Take(.1); rest = []
    for m in M: T.add(m['id'], m['size'], (0, 0, 50), shape=m['shape'])
    w = []
    for f in range(0, len(x), 6):
        for b, q in zip(T.ids, x[f]): p.resetBasePositionAndOrientation(b, q[:3].tolist(), q[3:].tolist(), physicsClientId=T.c)
        p.performCollisionDetection(physicsClientId=T.c)
        w += [(c[8], round(f/s.FPS, 2), M[c[1]-1]['id'] if c[1] else 'floor', M[c[2]-1]['id'] if c[2] else 'floor') for c in p.getContactPoints(physicsClientId=T.c) if c[8] < -.03 and 'foot' not in (M[c[1]-1]['id'], M[c[2]-1]['id'])]
    w.sort(); print(n, len(w), w[:4])
