/** The physics. Used by tools/weigh.ts only: the render plays the finished motion.json. */
import * as pl from "planck";
import { quickDecomp, makeCCW } from "poly-decomp-es";
import { CURVES, chance, lin, hand } from "./ease";
import { Act, Beam, Bin, Body, Cord, Film, Hit, Motion, P2, Pool, Pose, Shape, Support, expand, findIn, homes, keyOfFilm, lidAt, letterOf, settle, shapeOf, weightOf, footAt, tieAt, turn } from "./film";

const S = 200, SUB = 8, DT = 1 / (30 * SUB), DEG = Math.PI / 180;
pl.Settings.linearSlop = 0.001;
pl.Settings.maxTranslation = 5;
// limits closer together than two of these would weld the beam
pl.Settings.angularSlop = 0.15 * (Math.PI / 180);

const pieces = new Map<Shape, P2[][]>();
/** convex parts, in px */
const convex = (s: Shape): P2[][] => {
  const hit = pieces.get(s);
  if (hit) return hit;
  const out: P2[][] = [];
  for (const q of s.polys) {
    const c = q.map((p): P2 => [...p]);
    makeCCW(c);
    for (const k of c.length <= 4 && s.polys.length === 1 ? [c] : quickDecomp(c)) {
      const list = k as P2[];
      for (let i = 1; i < list.length - 1; i += 10) out.push([list[0]!, ...list.slice(i, i + 11)]);
    }
  }
  const ok = out.filter((q) => q.length > 2 && Math.abs(q.reduce((a, p, i) => { const n = q[(i + 1) % q.length]!; return a + p[0] * n[1] - n[0] * p[1]; }, 0)) > 4);
  pieces.set(s, ok);
  return ok;
};

export type Vary = { seed: number; from?: number[]; wide: number };
export type Take = { motion: Motion; cost: number; report: string[]; faults: string[]; genes: number[]; lands: Record<string, number>; shift?: Record<string, number> };

/** one run. `shift` moves drops so that they land on their frame. */
const run = (film: Film, all: Body[], vary: Vary, shift: Record<string, number>): Take => {
  const g = film.gravity ?? 7, G = (g * 900) / S, home = homes(film, all);
  const world = new pl.World({ gravity: { x: 0, y: G }, allowSleep: true });
  const ground = world.createBody();
  const genes: number[] = [];
  /** small difference between takes, -1 to 1 */
  const gene = () => { const i = genes.length, r = chance(i + 1, vary.seed + 3) * 2 - 1; const v = vary.seed === 0 ? 0 : vary.from ? Math.max(-1, Math.min(1, (vary.from[i] ?? 0) + r * vary.wide)) : r; genes.push(v); return v; };
  type Rig = { id: string; b: pl.Body; def: Body | Support; shape: Shape; mass0: number; from: number; end: number; acts: (Act & { done?: boolean; start?: Pose })[]; carry?: { a: Act; t0: number; start: Pose }; held: boolean; flight?: number; hinge?: pl.RevoluteJoint; track: Pose[]; mark: number; lid?: number };
  const rigs = new Map<string, Rig>();
  const kindOf = (d: Body | Support) => ("kind" in d ? d.kind : "body");
  const setPose = (r: Rig, p: Pose) => r.b.setTransform({ x: p[0] / S, y: p[1] / S }, p[2] * DEG);
  const poseOf = (r: Rig): Pose => { const p = r.b.getPosition(); return [p.x * S, p.y * S, r.b.getAngle() / DEG]; };
  const faults: string[] = [], report: string[] = [];
  const pools = film.supports.filter((s): s is Pool => s.kind === "pool"), cords = film.supports.filter((s): s is Cord => s.kind === "cord");

  for (const d of [...film.supports, ...all]) {
    if ("kind" in d && (d.kind === "pool" || d.kind === "cord")) continue;
    const shape = shapeOf(film, d), solid = "kind" in d && d.kind !== "beam", h = home[d.id]!;
    const acts = (d.acts ?? []).map((a) => ({ ...a, at: a.at + (a.vary ? gene() * a.vary : 0), push: a.push && ([a.push[0] * (1 + gene() * 0.05), a.push[1] * (1 + gene() * 0.05)] as P2) }));
    const b = world.createBody({ type: solid ? (acts.some((a) => a.carry || a.free) ? "kinematic" : "static") : "dynamic", position: { x: h[0] / S, y: h[1] / S }, angle: h[2] * DEG, angularDamping: 0.35, bullet: false });
    const w = "kind" in d ? ("weight" in d ? d.weight ?? 1 : 1) : weightOf(film, d), body = !("kind" in d);
    const def = { density: Math.max(0.01, w), friction: body ? (d as Body).grip ?? 0.55 : 0.75, restitution: body ? (d as Body).bounce ?? 0.04 : 0, filterGroupIndex: (body && (d as Body).through?.length) || all.some((q) => q.through?.includes(d.id)) ? -1 : 0, filterCategoryBits: body ? 1 << ((d as Body).layer ?? 0) : 1 << 14, filterMaskBits: body ? ((d as Body).layer ? (1 << (d as Body).layer!) | 1 | (1 << 14) : 0xffff) : 0xffff };
    if (shape.round) b.createFixture({ ...def, shape: new pl.Circle(shape.round / S) });
    else for (const q of convex(shape)) b.createFixture({ ...def, shape: new pl.Polygon(q.map((p) => ({ x: p[0] / S, y: p[1] / S }))) });
    const r: Rig = { id: d.id, b, def: d, shape, mass0: b.getMass(), from: d.in ?? 0, end: Infinity, acts, held: solid, track: [], mark: 0 };
    b.setUserData(r);
    if ("kind" in d && d.kind === "beam") {
      const at = b.getWorldPoint({ x: (d.pivot ?? 0) / S, y: shape.cap / 2 / S });
      const lim = (d.limit ?? 24) * DEG;
      r.hinge = world.createJoint(new pl.RevoluteJoint({ enableLimit: true, lowerAngle: -lim, upperAngle: lim }, ground, b, at)) as pl.RevoluteJoint;
      if (d.locked) { b.setType("static"); r.held = true; }
    }
    if (body && (d as Body).drop) {
      const q = (d as Body).drop!, T = Math.sqrt((2 * q.from) / g), side = (q.side ?? 0) + gene() * 0.12, spin = (q.spin ?? 0) + gene() * 0.05;
      r.from = Math.max(0, q.land - T + (shift[d.id] ?? 0));
      const p: Pose = [h[0] - side * T + gene() * 1.5, h[1] - q.from, h[2] - spin * T];
      setPose(r, p);
      r.acts.push({ at: r.from, push: [side, 0], spin });
      if (q.land - T < 0) faults.push(`"${d.id}" lands on ${q.land} but falls for ${T.toFixed(0)} frames: land later or from less high`);
    }
    // what stands on nothing on frame 0 hangs still until its first act, and does not wait for a chance to fall
    if (body && r.from <= 0 && !(d as Body).drop && !(d as Body).on && !cords.some((c) => c.body === d.id)) {
      const near = [...film.supports, ...all].some((o) => { if (o.id === d.id || ("kind" in o && (o.kind === "cord" || o.kind === "pool")) || (o.in ?? 0) > 0) return false; const q = home[o.id]!; try { return Math.abs(settle(shape, h[0] - q[0], h[2], shapeOf(film, o).polys.map((v) => v.map((t) => turn(t, q[2]))), d.id) + q[1] - h[1]) < 5; } catch { return false; } });
      if (!near) { b.setType("kinematic"); r.held = true; }
    }
    if (r.from > 0) b.setActive(false); else b.setAwake(false);
    r.acts.sort((x, y) => x.at - y.at);
    rigs.set(d.id, r);
  }
  // a lid is solid while it is shut
  const lids = [...rigs.values()].filter((r) => "kind" in r.def && r.def.kind === "bin" && r.def.lid !== undefined && r.def.lid !== false).map((r) => {
    const def = r.def as Bin, l = def.line ?? 14, b = world.createBody({ type: "static", position: r.b.getPosition().clone() });
    b.createFixture({ shape: new pl.Box((def.w / 2 + l) / S, l / 2 / S, { x: 0, y: (-def.h / 2 - l * 1.3) / S }, 0), friction: 0.75, filterCategoryBits: 1 << 14 });
    b.setUserData(r);
    return { r, def, b };
  });
  const rig = (id: string) => { const r = rigs.get(id); if (!r) throw new Error(`"${id}" is not a body or solid support`); return r; };

  type Tie = { def: Cord; anchor: pl.Body; joint: pl.RopeJoint | null; len: number; keys: (Act & { done?: boolean })[]; body: Rig };
  const ties: Tie[] = cords.map((c) => {
    const r = rig(c.body), t = tieAt(film, r.def, c.at), p = r.b.getWorldPoint({ x: t[0] / S, y: t[1] / S });
    let anchor: pl.Body, a: pl.Vec2;
    if (Array.isArray(c.from) || "above" in c.from) { a = Array.isArray(c.from) ? new pl.Vec2(c.from[0] / S, c.from[1] / S) : new pl.Vec2(p.x, c.from.above / S); anchor = world.createBody({ type: "kinematic", position: a }); }
    else { const o = rig(c.from.body), k = footAt(film, o.def, c.from.at); anchor = o.b; a = new pl.Vec2(o.b.getWorldPoint({ x: k[0] / S, y: k[1] / S })); }
    const len = c.length ?? Math.hypot(a.x - p.x, a.y - p.y) * S + (c.slack ?? 0);
    const joint = world.createJoint(new pl.RopeJoint({ maxLength: len / S, localAnchorA: anchor.getLocalPoint(a), localAnchorB: { x: t[0] / S, y: t[1] / S }, collideConnected: true } as pl.RopeJointOpt, anchor, r.b));
    if ((c.in ?? 0) <= 0) { r.b.setLinearDamping(0.5); }
    return { def: c, anchor, joint: joint as pl.RopeJoint, len, keys: (c.acts ?? []).map((q) => ({ ...q, at: q.at + (q.vary ? gene() * q.vary : 0) })), body: r };
  });
  const tieTracks: Record<string, Pose[]> = {};

  const hits: Hit[] = [], lands: Record<string, number> = {}, touching = new Map<string, number>(), touchRuns: [string, string, number, number][] = [], first = new Map<string, number>(), lastTouch = new Map<string, number>(), openRun = new Map<string, [string, string, number, number]>();
  let now = 0;
  const live = new Map<string, Hit>();
  world.on("post-solve", (c, imp) => {
    const a = c.getFixtureA().getBody().getUserData() as Rig | undefined, b = c.getFixtureB().getBody().getUserData() as Rig | undefined;
    if (!a || !b) return;
    const key = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`, j = imp.normalImpulses.reduce((s, v) => s + v, 0);
    const last = touching.get(key) ?? -99;
    // what only lies there and is woken makes no sound
    const lies = now - last > 5 && j < 2.2 * Math.min(a.b.getMass() || Infinity, b.b.getMass() || Infinity) * G * DT;
    const slow = (r: Rig) => { const v = r.b.getLinearVelocity(); return (Math.hypot(v.x, v.y) * S) / 30 < 0.8 && now > r.from + 1; };
    if (now - last > 5 && !lies && !(first.has(key) && slow(a) && slow(b))) {
      const m = c.getWorldManifold(null), p = m?.points[0];
      const up = "kind" in a.def ? b : "kind" in b.def ? a : a.b.getWorldCenter().y < b.b.getWorldCenter().y ? a : b, low = up === a ? b : a;
      live.set(key, { f: now, a: up.id, b: low.id, j, x: p ? p.x * S : 540, y: p ? p.y * S : 820 }); hits.push(live.get(key)!);
      for (const r of [a, b]) if (lands[r.id] === undefined && now > r.from) lands[r.id] = now;
      if (!first.has(key)) first.set(key, now);
    } else if (!lies) { const h = live.get(key); if (h && now - h.f < 0.6) h.j += j; }
    touching.set(key, now); lastTouch.set(a.id, now); lastTouch.set(b.id, now);
  });

  const levelAt = (p: Pool, f: number) => { let y = p.y; (p.acts ?? []).filter((a) => a.level !== undefined).forEach((a) => { y += (a.level! - y) * hand(f, a.at, a.len ?? 40); }); return y; };
  const targetOf = (r: Rig, t: Act["rest"], cur: Pose): Pose => {
    const rot = t!.rot ?? Math.round(cur[2] / 360) * 360;
    if (t!.on) {
      const l = rig(t!.on), lp = poseOf(l), local = [(t!.x ?? cur[0]) - lp[0]] as const, y = settle(r.shape, local[0], rot, l.shape.polys, r.id), w = turn([local[0], y], lp[2]);
      return [w[0] + lp[0], w[1] + lp[1], rot + lp[2]];
    }
    return [t!.x ?? cur[0], t!.y === undefined ? cur[1] : t!.y - r.shape.base, rot];
  };
  const stiffAt = (d: Beam, f: number) => { let v = d.stiff ?? 0.6; d.acts?.forEach((a) => { if (a.stiff !== undefined) v += (a.stiff - v) * hand(f, a.at, a.len ?? 12); }); return v; };
  const limitAt = (d: Beam, f: number) => { let v = d.limit ?? 24; d.acts?.forEach((a) => { if (a.limit !== undefined) v += (a.limit - v) * hand(f, a.at, a.len ?? 12); }); return v; };
  let cost = 0;
  const wake = () => rigs.forEach((r) => { if (r.b.isDynamic() && r.b.isActive()) r.b.setAwake(true); });
  const speedAt = (f: number) => { const k = film.tempo; if (!k) return 1; let v = k[0]![1]; k.forEach(([at, s], i) => { if (i) v += (s - v) * lin(f, k[i]![0] - Math.min(6, at - k[i - 1]![0]), at); }); return v; };
  const wasIn = new Set<string>();

  for (let step = 0; step <= film.frames * SUB; step++) {
    now = step / SUB;
    if (step % SUB === 0) for (const r of rigs.values()) r.track.push(poseOf(r));
    if (step === film.frames * SUB) break;
    const tempo = speedAt(now), dt = DT * tempo;
    for (const r of rigs.values()) {
      if (r.from > 0 && !r.b.isActive() && now >= r.from && r.end === Infinity) { r.b.setActive(true); r.b.setAwake(true); }
      for (const a of r.acts) {
        if (a.done || now < a.at) continue;
        a.done = true;
        const body = r.b;
        if (a.carry) { body.setType("kinematic"); r.held = true; body.setAwake(true); r.carry = { a, t0: now, start: poseOf(r) }; r.mark = Math.floor(now); wake(); }
        if (a.hold) { body.setType("kinematic"); body.setLinearVelocity({ x: 0, y: 0 }); body.setAngularVelocity(0); r.held = true; r.carry = undefined; }
        if (a.lock) { body.setType("static"); r.held = true; }
        if (a.free) { const v = body.getLinearVelocity().clone(), w = body.getAngularVelocity(); body.setType("dynamic"); if (body.getMass() < 0.001) body.resetMassData(); body.setLinearVelocity(v); body.setAngularVelocity(w); r.held = false; r.carry = undefined; r.mark = Math.floor(now); wake(); }
        if (a.push || a.spin !== undefined) { if (!body.isDynamic()) body.setType("dynamic"); r.held = false; r.carry = undefined; body.setAwake(true); if (a.push) body.setLinearVelocity({ x: (a.push[0] * 30) / S, y: (a.push[1] * 30) / S }); if (a.spin !== undefined) body.setAngularVelocity((a.spin + (vary.seed ? gene() * 0.02 : 0)) * 30 * DEG); r.mark = Math.floor(now); }
        if (a.fly) {
          const cur = poseOf(r), T = a.len ?? 20, to = targetOf(r, a.fly, cur), turnTo = to[2] + 360 * (a.fly.turns ?? 0), v0 = body.getLinearVelocity(), was = [(v0.x * S) / 30, (v0.y * S) / 30, body.getAngularVelocity() / DEG / 30];
          const v = [(to[0] - cur[0]) / T, (to[1] - cur[1] - (g * T * T) / 2) / T, (turnTo - cur[2]) / T], best = (-was[1]! + Math.sqrt(Math.max(0, was[1]! ** 2 + 2 * g * (to[1] - cur[1])))) / g;
          if (!body.isDynamic()) body.setType("dynamic");
          r.held = false; r.carry = undefined; body.setAwake(true); body.setAngularDamping(0); body.setLinearDamping(0);
          const c = body.getLocalCenter(), w = v[2]! * 30 * DEG, arm = turn([c.x, c.y], cur[2]);
          body.setAngularVelocity(w); body.setLinearVelocity({ x: (v[0]! * 30) / S - w * arm[1], y: (v[1]! * 30) / S + w * arm[0] });
          r.flight = now + T; r.mark = Math.floor(now);
          report.push(`${r.id} flies from ${now.toFixed(0)}: speed ${was.map((q) => q!.toFixed(1)).join(" ")} becomes ${v.map((q) => q!.toFixed(1)).join(" ")} (x, y, spin); no jump up or down with len ${best.toFixed(0)}`);
        }
        if (a.stiff !== undefined || a.limit !== undefined) wake();
        if (a.grip !== undefined) { for (let x = body.getFixtureList(); x; x = x.getNext()) x.setFriction(a.grip); for (let c = body.getContactList(); c; c = c.next ?? null) c.contact.resetFriction(); body.setAwake(true); wake(); }
        if (a.weight !== undefined) { for (let x = body.getFixtureList(); x; x = x.getNext()) x.setDensity(Math.max(0.01, a.weight)); body.resetMassData(); wake(); }
        if (a.gone) { body.setActive(false); r.end = now; wake(); }
        if (a.break) {
          const p = poseOf(r), word = r.def as Body;
          [...rigs.values()].filter((q) => q.id.startsWith(r.id + ".")).forEach((q, i) => {
            const at = turn(letterOf(film, word, i), p[2]), w = { x: (p[0] + at[0]) / S, y: (p[1] + at[1]) / S };
            q.from = now; q.b.setTransform(w, p[2] * DEG); q.b.setLinearVelocity(body.getLinearVelocityFromWorldPoint(w)); q.b.setAngularVelocity(body.getAngularVelocity()); q.b.setActive(true); q.b.setAwake(true); q.mark = Math.floor(now); q.track[q.track.length - 1] = poseOf(q);
          });
          body.setActive(false); r.end = now;
        }
        if (a.rest) {
          const cur = poseOf(r), to = targetOf(r, a.rest, cur);
          const dr = to[2] - cur[2]; const d = [to[0] - cur[0], to[1] - cur[1], dr] as Pose, off = Math.hypot(d[0], d[1]), v = body.getLinearVelocity(), speed = (Math.hypot(v.x, v.y) * S) / 30;
          cost += off + Math.abs(dr) * 6 + Math.max(0, speed - 0.3) * 20;
          report.push(`${r.id} rests on ${a.at}: moved ${off.toFixed(1)} px, ${dr.toFixed(1)} degrees`);
          if (off > 26 || Math.abs(dr) > 4) faults.push(`"${r.id}" is ${off.toFixed(0)} px and ${dr.toFixed(0)} degrees away from its place on frame ${a.at}; it lies at x ${cur[0].toFixed(0)}, baseline ${(cur[1] + r.shape.base).toFixed(0)}, rot ${cur[2].toFixed(0)}`);
          if (speed > 1.5) faults.push(`"${r.id}" still moves ${speed.toFixed(1)} px a frame when it should rest on ${a.at}`);
          // the difference is spread over the way it has moved since it was let go
          const from = Math.max(r.mark, 0), t = r.track, way: number[] = [0], reach = (r.shape.x1 - r.shape.x0) / 2;
          for (let i = from + 1; i < t.length; i++) way.push(way[way.length - 1]! + Math.hypot(t[i]![0] - t[i - 1]![0], t[i]![1] - t[i - 1]![1]) + Math.abs(t[i]![2] - t[i - 1]![2]) * DEG * reach);
          const total = way[way.length - 1]!;
          if (total > 1) for (let i = from; i < t.length; i++) { const k = way[i - from]! / total; t[i] = [t[i]![0] + d[0] * k, t[i]![1] + d[1] * k, t[i]![2] + d[2] * k]; }
          setPose(r, to); body.setLinearVelocity({ x: 0, y: 0 }); body.setAngularVelocity(0); r.mark = Math.floor(now);
        }
      }
      if (r.carry) {
        const { a, t0, start } = r.carry, len = a.len ?? 20, k = (f: number) => CURVES[a.curve ?? "glide"](f, t0, len), u = k(now + 1 / SUB);
        const base = r.shape.base, to: Pose = [a.carry!.x ?? start[0], a.carry!.y === undefined ? start[1] : "kind" in r.def ? a.carry!.y + r.shape.cap / 2 : a.carry!.y - base, a.carry!.rot ?? start[2]];
        const p = poseOf(r), q = start.map((v, i) => v + (to[i]! - v) * u) as Pose;
        r.b.setLinearVelocity({ x: (q[0] - p[0]) / S / dt, y: (q[1] - p[1]) / S / dt }); r.b.setAngularVelocity(((q[2] - p[2]) * DEG) / dt);
        if (now >= t0 + len) { r.carry = undefined; if (a.then === "hold" || "kind" in r.def) { r.b.setLinearVelocity({ x: 0, y: 0 }); r.b.setAngularVelocity(0); setPose(r, to); } else { const thrown = a.curve === "fall" || a.curve === "lin"; if (!thrown) setPose(r, to); r.b.setType("dynamic"); r.held = false; if (thrown) { const s0 = k(t0 + len) - k(t0 + len - 0.25); r.b.setLinearVelocity({ x: ((to[0] - start[0]) * s0 * 120) / S, y: ((to[1] - start[1]) * s0 * 120) / S }); r.b.setAngularVelocity((to[2] - start[2]) * s0 * 120 * DEG); } else { r.b.setLinearVelocity({ x: 0, y: 0 }); r.b.setAngularVelocity(0); } r.b.setAwake(true); r.mark = Math.floor(now); wake(); } }
      }
    }
    for (const t of ties) for (const a of t.keys) {
      if (a.done) continue;
      if (t.joint && a.cut && now >= a.at) { world.destroyJoint(t.joint); t.joint = null; t.body.b.setAwake(true); t.body.b.setLinearDamping(0); t.body.mark = Math.floor(now); }
      if (t.joint && (a.length !== undefined || a.pay !== undefined) && now >= a.at) { const u = hand(now, a.at, a.len ?? 24); const act = a as Act & { l0?: number }; act.l0 ??= t.len; t.len = act.l0 + (a.length === undefined ? a.pay! : a.length - act.l0) * u; t.joint.setMaxLength(t.len / S); if (now < a.at + (a.len ?? 24) + 1) t.body.b.setAwake(true); else a.done = true; }
      if (a.carry && now >= a.at) { const act = a as Act & { s0?: P2 }, p = t.anchor.getPosition(); act.s0 ??= [p.x * S, p.y * S]; const u = CURVES[a.curve ?? "glide"](now + 1 / SUB, a.at, a.len ?? 20), q = [act.s0[0] + ((a.carry.x ?? act.s0[0]) - act.s0[0]) * u, act.s0[1] + ((a.carry.y ?? act.s0[1]) - act.s0[1]) * u]; if (now <= a.at + (a.len ?? 20)) { t.anchor.setLinearVelocity({ x: (q[0]! / S - p.x) / dt, y: (q[1]! / S - p.y) / dt }); t.body.b.setAwake(true); } else t.anchor.setLinearVelocity({ x: 0, y: 0 }); }
    }
    for (const r of rigs.values()) {
      const b = r.b;
      if (!b.isDynamic() || !b.isActive()) continue;
      const pooled = pools.length > 0 && (() => { const c = b.getPosition(), far = Math.hypot(r.shape.x1 - r.shape.x0, r.shape.y1 - r.shape.y0) / S; return pools.filter((p) => now >= (p.in ?? 0) && c.y + far > levelAt(p, now) / S && Math.abs(c.x - (p.x ?? 540) / S) < (p.w ?? 1e6) / S / 2 + far); })();
      if (!b.isAwake() && !(pooled && pooled.some((p) => p.acts?.length))) continue;
      if (kindOf(r.def) === "beam") {
        const d = r.def as Beam, top = limitAt(d, now) * DEG;
        if (r.hinge && Math.abs(r.hinge.getUpperLimit() - top) > 1e-6) r.hinge.setLimits(-top, top);
        const I = b.getInertia(), w = r.shape.x1 - r.shape.x0, k = (stiffAt(d, now) * r.mass0 * G * (w / 2 / S)) / (10 * DEG), z = 2 * (d.calm ?? 0.45) * Math.sqrt(k * I + 0.01) + 0.02 * r.mass0;
        b.applyTorque(-k * (b.getAngle() - (d.rot ?? 0) * DEG) - z * b.getAngularVelocity(), true);
      }
      for (const p of pooled || []) {
        const y = levelAt(p, now) / S, x0 = (p.x ?? 540) / S - (p.w ?? 1e6) / S / 2, x1 = x0 + (p.w ?? 1e6) / S;
        let A = 0, cx = 0, cy = 0;
        const deep = y + (p.h ?? 1e6) / S;
        for (let x = b.getFixtureList(); x; x = x.getNext()) {
          const s = x.getShape(); let q: P2[] = [];
          if (s.getType() === "circle") { const c = b.getPosition(), R = (s as pl.CircleShape).getRadius(); for (let i = 0; i < 20; i++) q.push([c.x + R * Math.cos(i * 0.314159), c.y + R * Math.sin(i * 0.314159)]); }
          else for (let i = 0; i < (s as pl.PolygonShape).m_count; i++) { const v = b.getWorldPoint((s as pl.PolygonShape).m_vertices[i]!); q.push([v.x, v.y]); }
          const clip = (list: P2[], ok: (a: P2) => number) => list.flatMap((a, i) => { const n = list[(i + 1) % list.length]!, da = ok(a), dn = ok(n), out: P2[] = da >= 0 ? [a] : []; if (da >= 0 !== dn >= 0) { const t = da / (da - dn); out.push([a[0] + (n[0] - a[0]) * t, a[1] + (n[1] - a[1]) * t]); } return out; });
          if (q[0]![0] < x0 || q[0]![0] > x1) continue;
          q = clip(q, (a) => a[1] - y); if (q.length) q = clip(q, (a) => deep - a[1]);
          for (let i = 1; i < q.length - 1; i++) { const a = q[0]!, m = q[i]!, n = q[i + 1]!, t = Math.abs((m[0] - a[0]) * (n[1] - a[1]) - (n[0] - a[0]) * (m[1] - a[1])) / 2; A += t; cx += (t * (a[0] + m[0] + n[0])) / 3; cy += (t * (a[1] + m[1] + n[1])) / 3; }
        }
        const key = `${r.id}|${p.id}`;
        if (A > 0) {
          const v = b.getLinearVelocity(), at = { x: cx / A, y: cy / A }, thick = p.thick ?? 1;
          b.applyForce({ x: 0, y: -A * G }, at, true);
          b.applyForceToCenter({ x: -v.x * A * 3 * thick, y: -v.y * A * 4.2 * thick - v.y * Math.abs(v.y) * A * 0.5 * thick }, true);
          b.applyTorque(-b.getAngularVelocity() * (b.getInertia() * 3.2 * thick) * Math.min(1, (A * Math.max(0.01, 1)) / 0.2), true);
          if (!wasIn.has(key)) { wasIn.add(key); hits.push({ f: now, a: r.id, b: p.id, j: b.getMass() * Math.hypot(v.x, v.y), x: at.x * S, y: y * S }); if (!first.has(key)) first.set(key, now); if (lands[r.id] === undefined) lands[r.id] = now; }
        }
      }
      // what lies and hardly moves becomes quiet: no jitter, no creeping
      const v = b.getLinearVelocity(), px = (Math.hypot(v.x, v.y) * S) / 30, dg = (Math.abs(b.getAngularVelocity()) / DEG) / 30, tied = ties.some((t) => t.joint && t.body === r);
      const on = now - (lastTouch.get(r.id) ?? -9) < 0.3;
      if (r.flight !== undefined) { if (now < r.flight) continue; r.flight = undefined; const v = b.getLinearVelocity(); b.setLinearVelocity({ x: v.x * 0.1, y: v.y * 0.4 }); b.setAngularVelocity(0); }
      if (kindOf(r.def) === "beam") continue;
      b.setAngularDamping(tied ? 1.1 : on ? (r.shape.round ? 0.9 : px < 2.5 && dg < 0.8 ? 7 : 1.2) : 0.1);
      b.setLinearDamping(tied ? 0.55 : on && px < 1.2 && dg < 0.5 ? 5 : 0);
      if (b.getPosition().y * S > 6000) { b.setActive(false); r.end = now; }
    }
    for (const l of lids) { const p = l.r.b.getPosition(), shut = lidAt(l.def, now) < 3; l.b.setTransform(p, 0); if (shut !== l.b.isActive()) { l.b.setActive(shut); wake(); } }
    world.step(dt, 12, 8);
    for (const t of ties) if (step % SUB === SUB - 1) (tieTracks[t.def.id] ??= [[t.anchor.getPosition().x * S, t.anchor.getPosition().y * S, t.len]]).push([t.anchor.getPosition().x * S, t.anchor.getPosition().y * S, t.len]);
    if (step % SUB === 0) for (const [k, at] of touching) if (now - at < 1.1) {
      const last = openRun.get(k);
      if (last && now - last[3] <= 4) last[3] = now; else { const [a, b] = k.split("|") as [string, string], q: [string, string, number, number] = [a, b, now, now]; openRun.set(k, q); touchRuns.push(q); }
    }
  }
  for (const w of film.wishes ?? []) {
    const k = w.weight ?? 1;
    if (w.touch) { const at = first.get(w.body < w.touch ? `${w.body}|${w.touch}` : `${w.touch}|${w.body}`) ?? first.get(`${w.body}|${w.touch}`); cost += k * (at === undefined ? 400 : Math.abs(at - w.at) * 10); report.push(`wish: ${w.body} touches ${w.touch} on ${w.at}, does on ${at === undefined ? "never" : at.toFixed(1)}`); if (at === undefined || Math.abs(at - w.at) > 3) faults.push(`"${w.body}" touches "${w.touch}" ${at === undefined ? "never" : `on ${at.toFixed(0)}`}, wanted ${w.at}: change what lets it go, or give that act \`vary: 6\``); }
    if (w.tilt !== undefined) { const got = rig(w.body).track[w.at]![2], d = Math.abs(got - w.tilt); cost += k * d * 10; report.push(`wish: ${w.body} on ${w.at} at ${w.tilt} degrees, is at ${got.toFixed(1)}`); if (d > 3) faults.push(`"${w.body}" is at ${got.toFixed(1)} degrees on ${w.at}, wanted ${w.tilt}`); }
    if (w.in) { const p = rig(w.body).track[w.at]!, [x0, y0, x1, y1] = w.in, d = Math.max(0, x0 - p[0], p[0] - x1) + Math.max(0, y0 - p[1], p[1] - y1); cost += k * d; report.push(`wish: ${w.body} on ${w.at} is at ${p[0].toFixed(0)}, ${p[1].toFixed(0)}`); if (d > 20) faults.push(`"${w.body}" on ${w.at} is at ${p[0].toFixed(0)}, ${p[1].toFixed(0)}, outside its box`); }
  }
  for (const w of film.wishes ?? []) if (w.rot !== undefined) { const p = rig(w.body).track[w.at]!, r = Math.abs((((p[2] + 180) % 360) + 360) % 360 - 180), d = Math.max(0, r - w.rot); cost += (w.weight ?? 1) * d * 4; report.push(`wish: ${w.body} on ${w.at} is tilted ${r.toFixed(0)} degrees`); if (d > 3) faults.push(`"${w.body}" on ${w.at} is tilted ${r.toFixed(0)} degrees, wanted at most ${w.rot}`); }
  const n = (v: number, d: number) => Number(v.toFixed(d));
  const tracks: Motion["tracks"] = {};
  const put = (id: string, t: Pose[], a: number, end: number) => {
    let z = t.length - 1; const same = (p: Pose, q: Pose) => Math.abs(p[0] - q[0]) < 0.06 && Math.abs(p[1] - q[1]) < 0.06 && Math.abs(p[2] - q[2]) < 0.006;
    while (z > a && same(t[z]!, t[z - 1]!)) z--;
    let k = a; while (k < z && same(t[k]!, t[k + 1]!)) k++;
    tracks[id] = { a, p: [], ...(end < Infinity ? { end: Math.ceil(end) } : {}) };
    const tr = tracks[id]!;
    if (k > a) tr.still = k - a;
    for (let i = k; i <= z; i++) tr.p.push(n(t[i]![0], 1), n(t[i]![1], 1), n(t[i]![2], 2));
  };
  for (const r of rigs.values()) put(r.id, r.track, r.from > 0 ? Math.min(film.frames, Math.ceil(r.from)) : 0, r.end);
  for (const t of ties) put(t.def.id, tieTracks[t.def.id] ?? [], 0, t.joint ? Infinity : t.keys.find((a) => a.cut)!.at);
  for (const r of rigs.values()) if (r.from >= 1e8) delete tracks[r.id];
  return { motion: { key: keyOfFilm(film), frames: film.frames, tracks, touch: touchRuns.map(([a, b, x, y]) => [a, b, Math.floor(x), Math.ceil(y)]), hits: hits.map((h) => ({ ...h, f: n(h.f, 1), j: n(h.j, 3), x: Math.round(h.x), y: Math.round(h.y) })) }, cost, report, faults, genes, lands };
};

/** One take: runs until every drop lands on its frame. */
export const aim = (film: Film, v: Vary, start: Record<string, number> = {}): Take => {
  const all = expand(film), shift = { ...start };
  for (const b of all) for (const a of b.acts ?? []) if (a.rest?.on) findIn(film, all, a.rest.on);
  let t = run(film, all, v, shift);
  for (let i = 0; i < 5; i++) {
    let off = 0;
    for (const b of all) if (b.drop && t.lands[b.id] !== undefined) { const d = b.drop.land - t.lands[b.id]!; if (Math.abs(d) > 0.3) { shift[b.id] = (shift[b.id] ?? 0) + d; off = Math.max(off, Math.abs(d)); } }
    if (off < 0.4) break;
    t = run(film, all, v, shift);
  }
  for (const b of all) if (b.drop) { const d = (t.lands[b.id] ?? 1e9) - b.drop.land; if (Math.abs(d) > 1.5) { t.faults.push(d > 1e6 ? `"${b.id}" never lands on anything` : `"${b.id}" lands on ${t.lands[b.id]!.toFixed(0)}, wanted ${b.drop.land}`); t.cost += Math.min(400, Math.abs(d) * 10); } }
  t.shift = shift;
  return t;
};
export type Job = { seed: number; wide: number; from?: number[] };
/** Many takes, the best is kept. Half of them search widely, the rest near the best so far. The number of cores changes the time, never the result. */
export const weigh = async (film: Film, takes: number, many: (jobs: Job[], shift: Record<string, number>) => Promise<Take[]>, log: (s: string) => void = () => {}): Promise<Take> => {
  let best = aim(film, { seed: 0, wide: 0 }), done = 0;
  const shift = best.shift ?? {}, s0 = (film.seed ?? 0) * 1000 + 1;
  log(`take 0: ${best.cost.toFixed(0)}`);
  if (!(film.wishes?.length || film.bodies.some((b) => b.acts?.some((a) => a.rest)))) return best;
  const rounds = [Math.ceil(takes / 2), Math.ceil(takes / 4), Math.floor(takes / 4)];
  for (const [i, n] of rounds.entries()) {
    if ((best.cost < 6 && !best.faults.length) || !n) break;
    const list = await many(Array.from({ length: n }, (_, k) => ({ seed: s0 + done + k, wide: i === 0 ? 1 : i === 1 ? 0.35 : 0.12, from: i === 0 ? undefined : best.genes })), shift);
    done += n;
    for (const t of list) if (t.faults.length < best.faults.length || (t.faults.length === best.faults.length && t.cost < best.cost)) best = t;
    log(`after ${done} takes: ${best.cost.toFixed(0)}, faults ${best.faults.length}`);
  }
  return best;
};
