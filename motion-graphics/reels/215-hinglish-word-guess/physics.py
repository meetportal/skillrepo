"""The burst: every tile of the wall falls down the great stairs. Baked once to burst.npz (positions and quaternions at 120 Hz)."""
import pybullet as p, numpy as np, os, math, world as W
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../out/b/burst.npz')
def run(secs=5.0, seed=5):
    p.connect(p.DIRECT); p.setGravity(0, 0, -9.81); p.setPhysicsEngineParameter(numSolverIterations=80); rng = np.random.default_rng(seed)
    def fix(c, d):
        b = p.createMultiBody(0, p.createCollisionShape(p.GEOM_BOX, halfExtents=[x/2 for x in d]), -1, c); p.changeDynamics(b, -1, lateralFriction=.45, restitution=.12)
    fix((0, 1.0, 5), (17, 1.4, 12)); fix((0, -W.TER/2+.5, -.5), (17, W.TER+1, 1))
    for i in range(W.NS):
        z = -(i+1)*W.RISE
        for y in (-W.TER-(i+.5)*W.TREAD, W.YR+(i+.5)*W.TREAD): fix((0, y, z-1), (17, W.TREAD, 2))
    fix((0, (W.YP+W.YQ)/2, W.PIT-1), (17, W.YP-W.YQ, 2)); fix((0, W.YR-3, -.5), (17, 6, 1))
    for s in (-1, 1): fix((s*6.6, -9, 0), (3, 24, 12))
    B = {}
    def tile(n, c, d, m, v, w):
        sh = p.createCollisionShape(p.GEOM_BOX, halfExtents=[d[0]/2, d[1]/2, d[2]/2]); b = p.createMultiBody(m, sh, -1, c)
        p.changeDynamics(b, -1, lateralFriction=.42, restitution=.16, rollingFriction=.004, linearDamping=.02, angularDamping=.05, ccdSweptSphereRadius=.08); p.resetBaseVelocity(b, v, w); B[n] = b
    for r in range(4):
        for c in range(5):
            q = W.cell(r, c); n = f'b{c}' if r == 2 else f'm{r}{c}'; d = np.array([q[0], q[2]-3.3]); k = 1/(1+.25*np.hypot(*d))
            v = (d[0]*.55+rng.normal(0, .3), -(3.4+3.6*k+rng.uniform(0, 1.2)), 1.2+1.6*k+d[1]*.35+rng.normal(0, .3)); w = rng.normal(0, 1.7, 3)+[2.2, 0, 0]
            tile(n, (q[0], -.3, q[2]), (1.0, .24, 1.5), 40, v, w)
    for i in range(36): tile(f'c{i}', (rng.uniform(-2.6, 2.6), -.35, rng.uniform(1.2, 7)), (.12, .12, .12), 1, (rng.normal(0, 2), -rng.uniform(2, 8), rng.uniform(0, 4)), rng.normal(0, 8, 3))
    N = int(secs*480); K = list(B); P, Q, HIT = [], [], []
    for i in range(N):
        if i % 4 == 0:
            a = [p.getBasePositionAndOrientation(B[k]) for k in K]; P.append([x[0] for x in a]); Q.append([x[1] for x in a])
        p.stepSimulation()
        for c in p.getContactPoints():
            if c[9] > 2500: HIT.append((i/480, c[9]))
    HIT = np.array(HIT) if HIT else np.zeros((0, 2)); np.savez_compressed(OUT, names=K, P=np.array(P, np.float32), Q=np.array(Q, np.float32), hits=HIT)
    e = np.array(P[-1]); print(len(P), 'steps; hits', len(HIT)); [print(k, np.round(e[i], 1)) for i, k in enumerate(K[:20])]
if __name__ == '__main__': run()
