// Real falling for a chat-story: paper and slabs that are thrown, hit by a door, land on wood and on phones (Rapier, metres).
// Called by chat_sim.py with a job file: {node, dt, steps, keep, gravity, bodies, movers, fixed}
import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
const J = JSON.parse(fs.readFileSync(process.argv[2]));
const require = createRequire(path.join(J.node, "x.js"));
const R = await import(require.resolve("@dimforge/rapier3d-deterministic-compat")).then((m) => m.default ?? m);
await R.init();
const S = 20;                                              // one unit = 5 cm: the solver likes things about one unit big
const v = (a, k = S) => ({x: a[0] * k, y: a[1] * k, z: a[2] * k}), q = (a) => ({x: a[0], y: a[1], z: a[2], w: a[3]});
const w = new R.World({x: 0, y: 0, z: -J.gravity * S});
w.timestep = J.dt;
w.numSolverIterations = 8;
const box = (h) => { const r = Math.min(...h) * S * 0.3; return R.ColliderDesc.roundCuboid(h[0] * S - r, h[1] * S - r, h[2] * S - r, r); };
for (const f of J.fixed) w.createCollider(box(f.half).setTranslation(...f.p.map((x) => x * S)).setRotation(q(f.q)).setFriction(0.6).setRestitution(0.15));
const M = J.movers.map((m) => {
  const b = w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(...m.p[0].map((x) => x * S)).setRotation(q(m.q[0])));
  for (const c of m.parts) w.createCollider(box(c.half).setTranslation(...c.at.map((x) => x * S)).setRotation(q(c.q ?? [0, 0, 0, 1])).setFriction(0.5).setRestitution(0.2), b);
  return b;
});
const B = J.bodies.map((o) => {
  const b = w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(...o.p.map((x) => x * S)).setRotation(q(o.q)).setLinvel(...o.v.map((x) => x * S)).setAngvel(v(o.w, 1)).setLinearDamping(0.35).setAngularDamping(0.9).setCcdEnabled(true));
  w.createCollider(box(o.half).setDensity(1).setFriction(0.55).setRestitution(0.12), b);
  return b;
});
const out = J.bodies.map(() => ({p: [], q: []})), hits = [];
const last = B.map(() => null), quiet = B.map(() => 0);
for (let i = 0; i <= J.steps; i++) {
  if (i % J.keep === 0) B.forEach((b, k) => {
    const p = b.translation(), r = b.rotation();
    out[k].p.push([p.x / S, p.y / S, p.z / S].map((x) => +x.toFixed(6)));
    out[k].q.push([r.x, r.y, r.z, r.w].map((x) => +x.toFixed(6)));
  });
  M.forEach((b, k) => { const n = Math.min(i + 1, J.movers[k].p.length - 1); b.setNextKinematicTranslation(v(J.movers[k].p[n])); b.setNextKinematicRotation(q(J.movers[k].q[n])); });
  w.step();
  B.forEach((b, k) => {                                    // a sudden change of speed is a knock
    const u = b.linvel(), l = last[k];
    if (l) { const d = Math.hypot(u.x - l.x, u.y - l.y, u.z - l.z) / S; if (d > 0.10 && i * J.dt - quiet[k] > 0.05) { hits.push({i, body: k, force: +Math.min(1, d / 1.2).toFixed(3)}); quiet[k] = i * J.dt; } }
    last[k] = {x: u.x, y: u.y, z: u.z};
  });
}
fs.writeFileSync(J.out, JSON.stringify({out, hits}));
