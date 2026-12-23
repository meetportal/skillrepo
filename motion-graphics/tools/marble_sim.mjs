import { writeFileSync } from "node:fs";
import { innerWall, outerWall } from "../studio/src/v4/kits/marble-shape.ts";

export const rng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const closest = (px, py, a, b) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return [a[0] + dx * t, a[1] + dy * t];
};

export class World {
  constructor({ gravity = 30, rate = 480, iterations = 8, friction = 0.32, bounce = 0.32, seed = 1 } = {}) {
    Object.assign(this, { gravity, rate, iterations, friction, bounce });
    this.random = rng(seed);
    this.marbles = [];
    this.jars = [];
    this.boxes = [];
    this.memory = new Map();
    this.time = 0;
  }

  addJar(shape, at) {
    const jar = { at, walls: [...innerWall(shape), ...outerWall(shape).reverse()], reach: shape.r + 0.6, top: shape.h };
    this.jars.push(jar);
    return jar;
  }

  addBox(min, max) {
    this.boxes.push({ min, max });
  }

  add({ r = 0.16, at, vel = [0, 0, 0], spin = [0, 0, 0], q = [0, 0, 0, 1], pinned = false }) {
    const m = { id: this.marbles.length, r, x: [...at], v: [...vel], w: [...spin], q: [...q], im: 1 / r ** 3, pinned, born: this.time };
    this.marbles.push(m);
    return m;
  }

  contacts() {
    const list = [];
    const pad = 0.02;
    const { marbles } = this;
    const cell = 0.56;
    const grid = new Map();
    for (const m of marbles) {
      const k = `${Math.floor(m.x[0] / cell)},${Math.floor(m.x[1] / cell)},${Math.floor(m.x[2] / cell)}`;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(m);
    }
    for (const a of marbles) {
      const c = a.x.map((v) => Math.floor(v / cell));
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++)
          for (let k = -1; k <= 1; k++) {
            const near = grid.get(`${c[0] + i},${c[1] + j},${c[2] + k}`);
            if (!near) continue;
            for (const b of near) {
              if (b.id <= a.id || (a.pinned && b.pinned)) continue;
              const d = [a.x[0] - b.x[0], a.x[1] - b.x[1], a.x[2] - b.x[2]];
              const l = Math.hypot(...d);
              if (l < a.r + b.r + pad && l > 1e-6) list.push(this.make(a, b, [d[0] / l, d[1] / l, d[2] / l], l - a.r - b.r, a.id * 4096 + b.id));
            }
          }
      if (a.pinned) continue;
      this.boxes.forEach((box, bi) => {
        const p = a.x.map((v, i) => Math.max(box.min[i], Math.min(box.max[i], v)));
        const d = a.x.map((v, i) => v - p[i]);
        const l = Math.hypot(...d);
        if (l < a.r + pad && l > 1e-6) list.push(this.make(a, null, d.map((v) => v / l), l - a.r, -(a.id * 64 + bi + 1)));
      });
      this.jars.forEach((jar, ji) => {
        const lx = a.x[0] - jar.at[0];
        const ly = a.x[1] - jar.at[1];
        const lz = a.x[2] - jar.at[2];
        const rho = Math.hypot(lx, lz);
        if (rho > jar.reach || ly > jar.top + 0.5) return;
        const ux = rho > 1e-6 ? lx / rho : 1;
        const uz = rho > 1e-6 ? lz / rho : 0;
        const found = [];
        for (let i = 1; i < jar.walls.length; i++) {
          const p = closest(rho, ly, jar.walls[i - 1], jar.walls[i]);
          const l = Math.hypot(rho - p[0], ly - p[1]);
          if (l > a.r + pad || l < 1e-6) continue;
          const n = [(rho - p[0]) / l, (ly - p[1]) / l];
          const same = found.find((f) => f.n[0] * n[0] + f.n[1] * n[1] > 0.9);
          if (!same) found.push({ n, gap: l - a.r });
          else if (l - a.r < same.gap) Object.assign(same, { n, gap: l - a.r });
        }
        found.forEach((f) => list.push(this.make(a, null, [f.n[0] * ux, f.n[1], f.n[0] * uz], f.gap, -(1e7 + a.id * 64 + ji * 8 + (Math.abs(f.n[1]) > 0.7 ? 1 : 0) + (f.n[0] > 0 ? 2 : 0)))));
      });
    }
    return list;
  }

  make(a, b, n, gap, key) {
    const old = this.memory.get(key);
    const ima = a.pinned ? 0 : a.im;
    const imb = b && !b.pinned ? b.im : 0;
    const c = { a, b, n, gap, key, ima, imb, pn: 0, pt: [0, 0, 0], bias: 0 };
    const rel = this.relative(c);
    const vn = rel[0] * n[0] + rel[1] * n[1] + rel[2] * n[2];
    const dt = 1 / this.rate;
    c.bias = gap > 0 ? -gap / dt : Math.min(2.2, Math.max(0, -gap - 0.0015) * 0.12 / dt);
    if (vn < -1.1) c.bias = Math.max(c.bias, -vn * this.bounce);
    if (old) {
      c.pn = old.pn;
      const along = old.pt[0] * n[0] + old.pt[1] * n[1] + old.pt[2] * n[2];
      c.pt = [old.pt[0] - n[0] * along, old.pt[1] - n[1] * along, old.pt[2] - n[2] * along];
    }
    return c;
  }

  relative({ a, b, n }) {
    const s = (m, sign) => {
      const rx = -n[0] * m.r * sign;
      const ry = -n[1] * m.r * sign;
      const rz = -n[2] * m.r * sign;
      return [m.v[0] + m.w[1] * rz - m.w[2] * ry, m.v[1] + m.w[2] * rx - m.w[0] * rz, m.v[2] + m.w[0] * ry - m.w[1] * rx];
    };
    const va = s(a, 1);
    if (!b) return va;
    const vb = s(b, -1);
    return [va[0] - vb[0], va[1] - vb[1], va[2] - vb[2]];
  }

  apply({ a, b, n, ima, imb }, p) {
    const push = (m, im, sign) => {
      if (!im) return;
      for (let i = 0; i < 3; i++) m.v[i] += p[i] * im * sign;
      const k = (im * 2.5) / m.r;
      const s = -k;
      m.w[0] += (n[1] * p[2] - n[2] * p[1]) * s;
      m.w[1] += (n[2] * p[0] - n[0] * p[2]) * s;
      m.w[2] += (n[0] * p[1] - n[1] * p[0]) * s;
    };
    push(a, ima, 1);
    if (b) push(b, imb, -1);
  }

  step() {
    const dt = 1 / this.rate;
    for (const m of this.marbles) if (!m.pinned) m.v[1] -= this.gravity * dt;
    const list = this.contacts();
    for (const c of list) if (c.pn) this.apply(c, [0, 1, 2].map((i) => c.n[i] * c.pn + c.pt[i]));
    for (let it = 0; it < this.iterations; it++) {
      for (const c of list) {
        const { n } = c;
        const im = c.ima + c.imb;
        if (!im) continue;
        let r = this.relative(c);
        const vn = r[0] * n[0] + r[1] * n[1] + r[2] * n[2];
        const pn = Math.max(0, c.pn + (c.bias - vn) / im);
        const dn = pn - c.pn;
        c.pn = pn;
        this.apply(c, [n[0] * dn, n[1] * dn, n[2] * dn]);
        r = this.relative(c);
        const along = r[0] * n[0] + r[1] * n[1] + r[2] * n[2];
        const mt = 1 / (im * 3.5);
        const want = [0, 1, 2].map((i) => c.pt[i] - (r[i] - n[i] * along) * mt);
        const size = Math.hypot(...want);
        const cap = this.friction * c.pn;
        const k = size > cap ? cap / size : 1;
        const next = want.map((v) => v * k);
        this.apply(c, [next[0] - c.pt[0], next[1] - c.pt[1], next[2] - c.pt[2]]);
        c.pt = next;
      }
    }
    this.memory = new Map(list.map((c) => [c.key, { pn: c.pn, pt: c.pt }]));
    for (const m of this.marbles) {
      if (m.pinned) {
        m.v = [0, 0, 0];
        m.w = [0, 0, 0];
        continue;
      }
      const slow = Math.hypot(...m.v) < 0.25 ? 6 : 0.12;
      for (let i = 0; i < 3; i++) {
        m.v[i] *= 1 - slow * dt;
        m.w[i] *= 1 - (slow + 0.5) * dt;
        m.x[i] += m.v[i] * dt;
      }
      const [x, y, z, w] = m.q;
      const [a, b, c] = m.w.map((v) => v * dt * 0.5);
      const q = [x + a * w + b * z - c * y, y + b * w + c * x - a * z, z + c * w + a * y - b * x, w - a * x - b * y - c * z];
      const l = Math.hypot(...q);
      m.q = q.map((v) => v / l);
    }
    this.time += dt;
  }

  run(seconds, each) {
    const n = Math.round(seconds * this.rate);
    for (let i = 0; i < n; i++) {
      each?.(this.time);
      this.step();
    }
  }
}

const SCALE = 3600;

export class Recorder {
  constructor(world, fps, meta = {}) {
    Object.assign(this, { world, fps, meta });
    this.samples = [];
  }

  take() {
    this.samples.push(this.world.marbles.map((m) => [...m.x, ...m.q]));
  }

  record(seconds, each) {
    const every = Math.round(this.world.rate / this.fps);
    const n = Math.round(seconds * this.fps);
    if (!this.samples.length) this.take();
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < every; k++) {
        each?.(this.world.time, i / this.fps);
        this.world.step();
      }
      this.take();
    }
  }

  pack() {
    const { marbles } = this.world;
    const last = this.samples.length - 1;
    const spans = [];
    const out = [];
    for (const m of marbles) {
      let from = this.samples.findIndex((s) => s[m.id]);
      const still = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.0006);
      let to = last;
      while (to > from && still(this.samples[to][m.id], this.samples[to - 1][m.id])) to--;
      while (from < to && still(this.samples[from][m.id], this.samples[from + 1][m.id]) && this.samples[0][m.id]) from++;
      spans.push([from, to]);
      for (let s = from; s <= to; s++) {
        const [x, y, z, ...q] = this.samples[s][m.id];
        for (const v of [x, y, z]) out.push(Math.max(-32767, Math.min(32767, Math.round(v * SCALE))));
        for (const v of q) out.push(Math.round(v * 32767));
      }
    }
    return { ...this.meta, fps: this.fps, length: last, scale: SCALE, r: marbles.map((m) => Math.round(m.r * 1e4) / 1e4), born: marbles.map((m) => (this.samples[0][m.id] ? 0 : 1)), spans, data: Buffer.from(Int16Array.from(out).buffer).toString("base64") };
  }
}

export const save = (path, clips) => writeFileSync(path, JSON.stringify(clips));
