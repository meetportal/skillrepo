// The falling: rigid blocks that collide with each other, the floor and the props. Rapier (deterministic build), 1 unit = one cube,
// gravity to match (9.81 m/s2 over 4.5 cm = 218 u/s2), 1440 steps a second, poses kept 480 times a second.
//   node tower_sim.mjs jobs.json        jobs: {take, seeds: [take with its own small differences, ...], out: folder, full: bool}
// full false: only the end of every seed and its measures (json lines). full true: every pose and every contact, binary.
import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
const job = JSON.parse(fs.readFileSync(process.argv[2]));
const require = createRequire(path.join(job.node, "x.js"));
const R = await import(require.resolve("@dimforge/rapier3d-deterministic-compat")).then((m) => m.default ?? m);
await R.init();

const G = 218, SUB = 3, HZ = 480, DT = 1 / (HZ * SUB);
const V = (a) => ({x: a[0], y: a[1], z: a[2]});
const Q = (q) => ({w: q[0], x: q[1], y: q[2], z: q[3]});
const mulq = (a, b) => [a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3], a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2], a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1], a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
const conj = (q) => [q[0], -q[1], -q[2], -q[3]];
const rot = (q, v) => { const r = mulq(mulq(q, [0, ...v]), conj(q)); return [r[1], r[2], r[3]]; };
const jerk = (u) => u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (10 - 15 * u + 6 * u * u);
const slerp = (a, b, t) => {
  let d = a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]; if (d < 0) { b = b.map((x) => -x); d = -d; }
  if (d > 0.9999) return b.slice();
  const o = Math.acos(d), s = Math.sin(o), p = Math.sin((1 - t) * o) / s, q = Math.sin(t * o) / s;
  return a.map((x, i) => p * x + q * b[i]);
};
// the 24 ways a box can stand square
const SQ = Math.SQRT1_2, ups = [[1,0,0,0],[SQ,SQ,0,0],[SQ,-SQ,0,0],[SQ,0,SQ,0],[SQ,0,-SQ,0],[0,1,0,0]], ALL = [];
for (const u of ups) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; ALL.push(mulq([Math.cos(a), 0, 0, Math.sin(a)], u)); }
const FACES = [[0,-1,0],[0,1,0],[-1,0,0],[1,0,0],[0,0,1],[0,0,-1]];       // front back left right top bottom

function colliders(b) {
  const [x, y, z] = b.size.map((s) => s / 2), r = Math.min(b.edge ?? 0.045, x * 0.4, y * 0.4, z * 0.4), D = R.ColliderDesc;
  if (b.shape === "ball") return [D.ball(x)];
  if (b.shape === "pillar" || b.shape === "disc") return [D.roundCylinder(z - r, x - r, r).setRotation(Q([SQ, SQ, 0, 0]))];
  const hull = (pts) => D.convexHull(new Float32Array(pts.flat()));
  if (b.shape === "roof") return [hull([[-x,-y,-z],[x,-y,-z],[-x,y,-z],[x,y,-z],[0,-y,z],[0,y,z]])];
  if (b.shape === "mesh") return b.parts.map(hull);
  if (b.shape === "arch") {                                              // two feet and a lintel, the curve in eight wedges
    const rad = b.hole / 2, out = [];
    const box = (cx, cz, hx, hz) => D.cuboid(hx, y, hz).setTranslation(cx, 0, cz);
    out.push(box(-(x + rad) / 2, 0, (x - rad) / 2, z), box((x + rad) / 2, 0, (x - rad) / 2, z));
    for (let k = 0; k < 8; k++) {
      const a = Math.PI * k / 8, c = Math.PI * (k + 1) / 8, P = [];
      for (const t of [a, c]) for (const s of [-1, 1]) { P.push([rad * Math.cos(t), s * y, -z + rad * Math.sin(t)], [rad * Math.cos(t), s * y, z]); }
      out.push(hull(P));
    }
    return out;
  }
  return [D.roundCuboid(x - r, y - r, z - r, r)];
}

// round things do not roll for ever: cloth, dust and grain of a floor stop them
const round = (b) => b.shape === "ball" ? 3 : b.shape === "pillar" || b.shape === "disc" ? 0.9 : 0.25;

function run(T, full, file) {
  const w = new R.World({x: 0, y: 0, z: -G}), q = new R.EventQueue(true);
  w.timestep = DT; w.numSolverIterations = 8;
  const P = w.integrationParameters; P.lengthUnit = 1; P.contact_natural_frequency = +(process.env.TOWER_CNF ?? 150);   // stiff contacts: at 218 u/s2 the default 30 lets a tall tower sink into itself

  const own = new Map(), B = [], N = T.blocks.length;
  const mark = (c, i) => own.set(c.handle, i);
  // only a floor that jumps is a moving body: a moving one would wake every sleeping tower at the first hit anywhere
  const ground = w.createRigidBody((T.events ?? []).some((e) => e.do === "bump") ? R.RigidBodyDesc.kinematicPositionBased() : R.RigidBodyDesc.fixed());
  if (!T.no_floor) mark(w.createCollider(R.ColliderDesc.cuboid(400, 400, 5).setTranslation(0, 0, -5).setFriction(T.floor_friction ?? 0.55).setRestitution(T.floor_bounce ?? 0.3), ground), -1);
  (T.solids ?? []).forEach((s, i) => mark(w.createCollider(R.ColliderDesc.cuboid(...s.half).setTranslation(...s.at).setRotation(Q(s.quat ?? [1,0,0,0])).setFriction(0.5).setRestitution(0.3), ground), -2 - i));
  for (const [i, b] of T.blocks.entries()) {
    const d = (b.wait ? R.RigidBodyDesc.kinematicPositionBased() : R.RigidBodyDesc.dynamic()).setTranslation(...b.pos).setRotation(Q(b.quat)).setCcdEnabled(true).setLinearDamping(0.05).setAngularDamping(round(b));
    const o = w.createRigidBody(d); B.push(o);
    for (const c of colliders(b)) mark(w.createCollider(c.setDensity(b.density ?? 1).setFriction(b.friction ?? 0.42).setRestitution(b.bounce ?? 0.28).setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(0).setEnabled(!b.wait), o), i);
  }
  const mass = T.blocks.map((b, i) => { let m = 0; const o = B[i]; for (let k = 0; k < o.numColliders(); k++) m += o.collider(k).mass(); return m; });
  const enable = (o, on) => { for (let k = 0; k < o.numColliders(); k++) o.collider(k).setEnabled(on); };
  // let the stack find its place, then freeze it: it must stand perfectly still until something touches it
  if (!T.settled) {
    for (const o of B) { o.setLinearDamping(6); o.setAngularDamping(6); }
    for (let k = 0; k < 1440 * 0.8; k++) w.step(q);
    for (const o of B) { o.setLinearDamping(0.05); o.setAngularDamping(round(T.blocks[B.indexOf(o)])); if (o.isDynamic()) { o.setLinvel(V([0,0,0]), false); o.setAngvel(V([0,0,0]), false); o.sleep(); } }
    q.clear();
  } else for (const o of B) if (o.isDynamic()) o.sleep();
  const pose = (o) => { const p = o.translation(), r = o.rotation(); return [p.x, p.y, p.z, r.w, r.x, r.y, r.z]; };
  const start = B.map(pose);
  const ev = (T.events ?? []).map((e) => ({...e})).sort((a, b) => a.t - b.t), live = [];
  const steps = Math.round(T.secs * HZ), out = full ? new Float32Array((steps + 1) * N * 7) : null;
  const open = new Map(), hits = [];
  let moved = -1, still = 0, rest = -1, asleep = 0;
  const highest = () => Math.max(...B.map((o) => o.translation().z));
  const surface = (x, y, half, self) => { let z = 0; for (const [a, c] of [[0,0],[.85,.85],[-.85,.85],[.85,-.85],[-.85,-.85],[.85,0],[-.85,0],[0,.85],[0,-.85]]) {
    const h = w.castRay(new R.Ray({x: x + a * half[0], y: y + c * half[1], z: 60}, {x: 0, y: 0, z: -1}), 200, true, undefined, undefined, undefined, self); if (h) z = Math.max(z, 60 - (h.timeOfImpact ?? h.toi)); } return z; };
  for (let s = 0; s <= steps; s++) {
    if (full) B.forEach((o, i) => out.set(pose(o), (s * N + i) * 7));
    if (s === steps) break;
    for (let k = 0; k < SUB; k++) {
      const t = s / HZ + k * DT;
      while (ev.length && ev[0].t <= t + 1e-9) {
        const e = ev.shift(), o = B[e.i ?? 0], b = T.blocks[e.i ?? 0];
        if (e.do === "drop") { enable(o, true); o.setBodyType(R.RigidBodyType.Dynamic, true); if (e.vel) o.setLinvel(V(e.vel), true); if (e.spin) o.setAngvel(V(e.spin), true); }
        else if (e.do === "knock") { enable(o, true); o.setBodyType(R.RigidBodyType.Dynamic, true); o.setLinvel(V(e.push), true); if (e.spin) o.setAngvel(V(e.spin), true); else if (b.shape === "ball" && !e.slide) o.setAngvel(V([-e.push[1] / (b.size[0] / 2), e.push[0] / (b.size[0] / 2), 0]), true); }
        else if (e.do === "pull") { o.setBodyType(R.RigidBodyType.KinematicPositionBased, true); live.push({...e, p0: pose(o)}); }
        else if (e.do === "bump") {                                        // the floor jumps for an instant under everything that stands
          for (const x of B) x.wakeUp(); live.push({...e, secs: e.secs ?? 0.03});
        } else if (e.do === "lower") {                                     // comes down as if a hand held it, let go just above its place
          enable(o, false); o.setBodyType(R.RigidBodyType.KinematicPositionBased, true);
          const p = pose(o), up = b.size.reduce((a, x, i) => a + x / 2 * Math.abs(rot(b.quat, [0, 1, 2].map((j) => +(j === i)))[2]), 0);
          live.push({...e, p0: p, half: up});
        }
        else if (e.do === "set") {
          if (e.from) { o.setTranslation(V(e.from), true); }
          const p0 = pose(o), q0 = p0.slice(3), tq = [Math.cos((e.turn ?? 0) * Math.PI / 360), 0, 0, Math.sin((e.turn ?? 0) * Math.PI / 360)];
          let best = null;
          for (const u of ALL) {
            const g = mulq(tq, u), up = b.size.map((_, i) => Math.abs(rot(u, [0, 1, 2].map((j) => +(j === i)))[2]));
            const h = up.reduce((a, x, i) => a + x * b.size[i], 0), want = e.stand ? Math.max(...b.size) : (b.shape === "roof" || b.shape === "arch" || b.shape === "pillar") ? b.size[2] : Math.min(...b.size);
            if (Math.abs(h - want) > 1e-3) continue;
            if ((b.shape === "roof" || b.shape === "arch") && rot(u, [0, 0, 1])[2] < 0.9) continue;
            const long = rot(u, b.size[1] > b.size[0] ? [0, 1, 0] : [1, 0, 0]);
            if (Math.abs(b.size[0] - b.size[1]) > 1e-3 && !e.stand && Math.abs(long[0]) < 0.9) continue;
            let c = 2 * Math.acos(Math.min(1, Math.abs(g.reduce((a, x, i) => a + x * q0[i], 0))));
            const inv = conj(u), f = (v) => { const l = rot(inv, v); return FACES.findIndex((n) => n[0] * l[0] + n[1] * l[1] + n[2] * l[2] > 0.9); };
            if (e.face !== undefined && f([0, -1, 0]) !== e.face) c += 100;
            if ((e.avoid ?? []).includes(f([0, -1, 0]))) c += 50;
            if ((e.avoid ?? []).includes(f([0, 0, 1]))) c += 6;
            if ((e.avoid ?? []).includes(f([1, 0, 0])) || (e.avoid ?? []).includes(f([-1, 0, 0]))) c += 1;
            c += 2.5 * (e.shown ?? []).filter((x) => x === f([0, -1, 0])).length;     // a side the camera already knows has no letter on it
            if (!best || c < best.c) best = {c, g, h, u};
          }
          enable(o, false); o.setBodyType(R.RigidBodyType.KinematicPositionBased, true);
          const ext = [0, 1].map((a) => b.size.reduce((s, x, i) => s + x / 2 * Math.abs(rot(best.u, [0, 1, 2].map((j) => +(j === i)))[a]), 0));
          live.push({...e, p0, q1: best.g, h: best.h, ext});
        }
      }
      for (let j = live.length - 1; j >= 0; j--) {
        const e = live[j], o = B[e.i], u = (t + DT - e.t) / e.secs;
        if (e.do === "bump") {
          const a = u >= 1 ? 0 : e.secs / Math.PI * Math.sin(Math.PI * u);
          ground.setNextKinematicTranslation({x: a * e.push[0], y: a * e.push[1], z: a * e.push[2]});
          if (u >= 1) live.splice(j, 1);
          continue;
        }
        if (e.do === "lower") {
          if (e.z1 === undefined) e.z1 = (e.planned ? e.p0[2] : surface(e.p0[0], e.p0[1], [e.half * 0.5, e.half * 0.5], o) + e.half) + (e.height ?? 0.06);   // planned: its own place in the plan, also when what carries it is still on its way
          const k = 1 - (1 - Math.min(1, u)) ** 2.2;                       // quick at first, gentle at the end
          o.setNextKinematicTranslation({x: e.p0[0], y: e.p0[1], z: e.z1 + (e.from ?? 9) * (1 - k)});
          if (u >= 1) { enable(o, true); o.setBodyType(R.RigidBodyType.Dynamic, true); o.setLinvel(V([0, 0, -1]), true); o.setAngvel(V([0, 0, 0]), true); live.splice(j, 1); }
          continue;
        }
        if (e.do === "pull") { const a = jerk(u); o.setNextKinematicTranslation({x: e.p0[0] + a * e.by[0], y: e.p0[1] + a * e.by[1], z: e.p0[2] + a * (e.by[2] ?? 0)}); if (u >= 1) { o.setBodyType(R.RigidBodyType.Dynamic, true); live.splice(j, 1); } continue; }
        const x1 = e.to[0], y1 = e.to[1];
        if (e.z1 === undefined || u > 0.6 && !e.fix) { e.z1 = (e.to[2] ?? surface(x1, y1, e.ext, o)) + e.h / 2 + 0.012; if (u > 0.6) e.fix = true; }
        const over = Math.max(e.z1, e.p0[2]) + (e.lift ?? 1.2);
        // up, across and down as one movement of a hand
        const a = jerk(u / 0.86), up = jerk(u / 0.42), dn = jerk((u - 0.40) / 0.60);
        const z = e.p0[2] + (over - e.p0[2]) * up + (e.z1 - over) * dn;
        o.setNextKinematicTranslation({x: e.p0[0] + (x1 - e.p0[0]) * a, y: e.p0[1] + (y1 - e.p0[1]) * a, z});
        o.setNextKinematicRotation(Q(slerp(e.p0.slice(3), e.q1, jerk((u - 0.05) / 0.72))));
        if (u >= 1) { enable(o, true); o.setBodyType(R.RigidBodyType.Dynamic, true); o.setLinvel(V([0, 0, -1.5]), true); o.setAngvel(V([0,0,0]), true); live.splice(j, 1); }
      }
      const v0 = full && B.map((o) => { const v = o.linvel(), a = o.angvel(), p = o.translation(); return [v.x, v.y, v.z, a.x, a.y, a.z, p.x, p.y, p.z]; });
      const vel = (i, p) => { if (i < 0) return [0, 0, 0]; const [x, y, z, a, b, c, X, Y, Z] = v0[i], r = [p[0] - X, p[1] - Y, p[2] - Z]; return [x + b * r[2] - c * r[1], y + c * r[0] - a * r[2], z + a * r[1] - b * r[0]]; };
      w.step(q);
      q.drainContactForceEvents((f) => {
        const a = own.get(f.collider1()), b = own.get(f.collider2()), F = f.totalForceMagnitude();
        const lo = Math.min(a, b), hi = Math.max(a, b), key = lo * 1000 + hi;
        const m = lo < 0 ? mass[hi] : Math.min(mass[lo], mass[hi]);
        const dv = F * DT / m;
        let c = open.get(key);
        if (dv > 0.9) {
          if (!c || t - c.last > 0.006) { c = {t, a: lo, b: hi, dv: 0, last: t, n: 0}; open.set(key, c); hits.push(c); const p = B[hi].translation(), p2 = lo < 0 ? {...p, z: Math.max(0, p.z - 0.5)} : B[lo].translation(); c.p = [(p.x + p2.x) / 2, (p.y + p2.y) / 2, (p.z + p2.z) / 2]; if (lo < 0) c.p = [p.x, p.y, Math.max(0, p.z - 0.5)]; if (full) { const u = vel(hi, c.p), v = vel(lo, c.p); c.rel = Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]); } }
          if (t - c.t < 0.012) c.dv += dv; c.last = t; c.n++;
        }
      });
    }
    // still?
    let fast = 0; for (const o of B) if (o.isDynamic() && !o.isSleeping()) { const c = o.translation(); if (T.blocks[B.indexOf(o)].shape === "ball" && moved >= 0 || Math.hypot(c.x, c.y) > 16) continue; const v = o.linvel(), a = o.angvel(); fast = Math.max(fast, Math.hypot(v.x, v.y, v.z), Math.hypot(a.x, a.y, a.z) * 0.5); }
    if (moved < 0 && s > 0) B.forEach((o, i) => { const p = o.translation(); if (moved < 0 && !T.blocks[i].wait && !T.blocks[i].cause && Math.hypot(p.x - start[i][0], p.y - start[i][1], p.z - start[i][2]) > 0.45) moved = s / HZ; });
    if (fast > 0.35 || live.length || ev.length) { still = s; rest = -1; asleep = 0; }
    else if (rest < 0 && s - still > HZ * 0.12) rest = (still + 1) / HZ;
    if (!full && rest >= 0 && !ev.length) break;                            // a seed is only judged by where it ends
    // what has nearly stopped is laid to rest, so nothing creeps
    if (fast < 0.35 && ++asleep > HZ * 0.25) for (const o of B) if (o.isDynamic()) { o.setLinvel(V([0,0,0]), false); o.setAngvel(V([0,0,0]), false); o.sleep(); }
  }
  const real = hits.filter((c) => Math.min(c.dv, (c.rel ?? 99) + 0.5) > 1.6);
  const info = {secs: T.secs, hz: HZ, moved, rest, start, end: B.map(pose), hits: full ? real.map((c) => [c.t, c.a, c.b, Math.min(c.dv, c.rel + 0.5), ...c.p]) : real.length};
  if (full) { fs.writeFileSync(file + ".bin", Buffer.from(out.buffer)); fs.writeFileSync(file + ".json", JSON.stringify(info)); }
  w.free();
  return info;
}
for (const [k, T] of job.seeds.entries()) {
  const i = run(T, job.full, job.out);
  if (!job.full) console.log(JSON.stringify({seed: T.seed, ...i}));
}
