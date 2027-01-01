/** True geometry for cutting: flat closed rings, a straight line, and the two solids it leaves. */
export type Pt = [number, number];
export type Ring = Pt[];
/** Rings of one solid: outer rings one way round, holes the other. */
export type Solid = Ring[];
/** A cut: a point on it, the direction along it (to the right, or down), and across it (down, or to the right). */
export type Cutline = { p: Pt; d: Pt; n: Pt };

export const cutline = (x: number, y: number, deg: number): Cutline => {
  let a = ((deg % 180) + 180) % 180; if (a > 90 + 45) a -= 180;
  const r = (a * Math.PI) / 180, steep = a > 45, d: Pt = [Math.cos(r), Math.sin(r)];
  return { p: [x, y], d, n: steep ? [d[1], -d[0]] : [-d[1], d[0]] };
};
export const isSteep = (c: Cutline) => Math.abs(c.d[1]) > Math.SQRT1_2;
export const moved = (c: Cutline, by: number): Cutline => ({ ...c, p: [c.p[0] + c.n[0] * by, c.p[1] + c.n[1] * by] });
export const across = (c: Cutline, q: Pt) => (q[0] - c.p[0]) * c.n[0] + (q[1] - c.p[1]) * c.n[1];
export const along = (c: Cutline, q: Pt) => (q[0] - c.p[0]) * c.d[0] + (q[1] - c.p[1]) * c.d[1];

/** Both solids a line leaves: [before the line (above, or left), after it]. New edges lie exactly on the line; nothing overlaps. */
export const cut = (solid: Solid, c: Cutline): [Solid, Solid] => {
  const out: [Solid, Solid] = [[], []];
  type Chain = { pts: Ring; from: number; to: number };
  const chains: [Chain[], Chain[]] = [[], []];
  const hits: { u: number; id: number }[] = [];
  for (const ring of solid) {
    const s = ring.map((q) => { const v = across(c, q); return Math.abs(v) < 1e-6 ? 1e-6 : v; });
    if (s.every((v) => v > 0)) { out[1].push(ring); continue; }
    if (s.every((v) => v < 0)) { out[0].push(ring); continue; }
    const n = ring.length, start = s.findIndex((v, i) => v > 0 !== s[(i + 1) % n]! > 0);
    let cur: Chain | null = null, first = -1, last = -1;
    const cross = (i: number) => {
      const a = ring[i]!, b = ring[(i + 1) % n]!, t = s[i]! / (s[i]! - s[(i + 1) % n]!);
      const q: Pt = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], id = hits.length;
      hits.push({ u: along(c, q), id });
      return { q, id };
    };
    for (let k = 0; k <= n; k++) {
      const i = (start + k) % n;
      if (k === n) { const side = s[i]! > 0 ? 1 : 0; cur!.pts.push(ring[i]!, hitPt[first]!); cur!.to = first; chains[side].push(cur!); break; }
      if (k > 0) cur!.pts.push(ring[i]!);
      if (s[i]! > 0 !== s[(i + 1) % n]! > 0) {
        const h = cross(i); hitPt[h.id] = h.q;
        if (k === 0) first = h.id;
        else { cur!.pts.push(h.q); cur!.to = h.id; chains[s[i]! > 0 ? 1 : 0].push(cur!); }
        cur = { pts: [h.q], from: h.id, to: -1 }; last = h.id;
      }
    }
    void last;
  }
  hits.sort((a, b) => a.u - b.u);
  const mate = new Map<number, number>();
  for (let i = 0; i + 1 < hits.length; i += 2) { mate.set(hits[i]!.id, hits[i + 1]!.id); mate.set(hits[i + 1]!.id, hits[i]!.id); }
  for (const side of [0, 1] as const) {
    const by = new Map(chains[side].map((q) => [q.from, q])), used = new Set<Chain>();
    for (const c0 of chains[side]) {
      if (used.has(c0)) continue;
      const ring: Ring = [];
      let q: Chain | undefined = c0;
      while (q && !used.has(q)) { used.add(q); ring.push(...q.pts); q = by.get(mate.get(q.to)!); }
      if (ring.length > 2 && Math.abs(area(ring)) > 0.01) out[side].push(ring);
    }
  }
  return out;
};
const hitPt: Record<number, Pt> = {};

export const area = (r: Ring) => r.reduce((s, q, i) => { const w = r[(i + 1) % r.length]!; return s + q[0] * w[1] - w[0] * q[1]; }, 0) / 2;
export const areaOf = (s: Solid) => Math.abs(s.reduce((a, r) => a + area(r), 0));
export type Box = { x0: number; y0: number; x1: number; y1: number };
export const boxOf = (s: Solid): Box => { const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }; for (const r of s) for (const [x, y] of r) { if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; } return b; };
export const shift = (s: Solid, x: number, y: number): Solid => s.map((r) => r.map(([a, b]) => [a + x, b + y] as Pt));
export const pathOf = (s: Solid) => s.map((r) => "M" + r.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L") + "Z").join("");

/** Outline commands (M L Q C Z, absolute) to rings, fine enough for the full size of the frame. */
export const flatten = (ops: string, pts: number[], k: number, x: number, y: number): Solid => {
  const out: Solid = []; let r: Ring = [], n = 0;
  const next = (): Pt => { const q: Pt = [x + pts[n]! * k, y - pts[n + 1]! * k]; n += 2; return q; };
  for (const op of ops) {
    if (op === "M") { if (r.length > 2) out.push(r); r = [next()]; }
    else if (op === "L") r.push(next());
    else if (op === "Z") { if (r.length > 2) { const a = r[0]!, b = r[r.length - 1]!; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-3) r.pop(); out.push(r); } r = []; }
    else {
      const a = r[r.length - 1]!, b = next(), c = next(), d = op === "C" ? next() : null;
      const bend = Math.hypot(a[0] - 2 * b[0] + c[0], a[1] - 2 * b[1] + c[1]) + (d ? Math.hypot(b[0] - 2 * c[0] + d[0], b[1] - 2 * c[1] + d[1]) : 0);
      const m = Math.max(2, Math.ceil(Math.sqrt(bend / 0.16)));
      for (let i = 1; i <= m; i++) {
        const t = i / m, u = 1 - t;
        r.push(d ? [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]
          : [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
      }
    }
  }
  if (r.length > 2) out.push(r);
  return out;
};

/** 2 by 3 matrices, as in SVG. */
export type M = [number, number, number, number, number, number];
export const I: M = [1, 0, 0, 1, 0, 0];
export const mul = (p: M, q: M): M => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3], p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
export const go = (x: number, y: number): M => [1, 0, 0, 1, x, y];
export const turnAt = (deg: number, x: number, y: number, s = 1, sy = s): M => { const r = (deg * Math.PI) / 180, c = Math.cos(r), n = Math.sin(r); return mul(go(x, y), mul([c * s, n * s, -n * sy, c * sy, 0, 0], go(-x, -y))); };
export const put = (m: M, [x, y]: Pt): Pt => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
export const css = (m: M) => `matrix(${m.map((v) => v.toFixed(5)).join(" ")})`;
