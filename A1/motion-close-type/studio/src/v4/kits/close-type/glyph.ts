/** One letter as exact outlines, and the places a camera can find in it. Units: the height of a capital is 1, y down, base line at 0, x from the pen position. */
import { FACES, RawFace } from "./faces";

export type Pt = [number, number];
export type Seg = { o: "L" | "Q" | "C"; p: number[] };          // p: start point first
export type Glyph = { ch: string; adv: number; segs: Seg[][]; poly: Pt[][]; box: [number, number, number, number] };
/** x, y middle; w how wide the thing is there; h how high; n points out of the ink (edge places). */
export type Place = { x: number; y: number; w: number; h: number; n?: Pt };
export class CloseError extends Error {}

export const faceOf = (name: string): RawFace => {
  const f = FACES[name];
  if (!f) throw new CloseError(`there is no face "${name}"; there are: ${Object.keys(FACES).join(", ")}`);
  return f;
};

export const at = (s: Seg, t: number): Pt => {
  const p = s.p, u = 1 - t;
  if (s.o === "L") return [p[0]! * u + p[2]! * t, p[1]! * u + p[3]! * t];
  const k = s.o === "Q" ? [u * u, 2 * u * t, t * t] : [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k.reduce((a, v, i) => a + v * p[2 * i]!, 0), k.reduce((a, v, i) => a + v * p[2 * i + 1]!, 0)];
};

const cache = new Map<string, Glyph>();
export const glyph = (face: string, ch: string): Glyph => {
  const key = face + ch, hit = cache.get(key);
  if (hit) return hit;
  const f = faceOf(face), g = f.glyphs[ch], k = 1 / f.cap;
  if (!g) throw new CloseError(`the face "${face}" has no sign "${ch}"`);
  const segs: Seg[][] = [];
  let n = 0, cur: Pt = [0, 0], start: Pt = [0, 0], c: Seg[] = [];
  for (const o of g.o) {
    if (o === "Z") {
      if (Math.hypot(cur[0] - start[0], cur[1] - start[1]) > 1e-6) c.push({ o: "L", p: [...cur, ...start] });
      if (c.length) segs.push(c);
      c = []; cur = start;
      continue;
    }
    const m = { M: 2, L: 2, Q: 4, C: 6 }[o]!, p = g.p.slice(n, n + m).map((v) => v * k);
    n += m;
    const end: Pt = [p[m - 2]!, p[m - 1]!];
    if (o === "M") start = end; else c.push({ o: o as Seg["o"], p: [...cur, ...p] });
    cur = end;
  }
  const poly = segs.map((q) => q.flatMap((s) => (s.o === "L" ? [at(s, 0)] : Array.from({ length: 14 }, (_, i) => at(s, i / 14)))));
  const xs = poly.flat().map((p) => p[0]), ys = poly.flat().map((p) => p[1]);
  const out: Glyph = { ch, adv: g.a * k, segs, poly, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
  cache.set(key, out);
  return out;
};

const crossings = (poly: Pt[], x: number, y: number) => {
  let odd = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd;
  }
  return odd;
};
/** Is this point ink? */
export const inked = (g: Glyph, x: number, y: number) => {
  if (x < g.box[0] || x > g.box[2] || y < g.box[1] || y > g.box[3]) return false;
  let odd = false;
  for (const c of g.poly) if (crossings(c, x, y)) odd = !odd;
  return odd;
};
export type Hit = { d: number; p: Pt; c: number; i: number; t: number };
/** The nearest point of the outline. */
export const nearest = (g: Glyph, x: number, y: number, only?: number): Hit => {
  let best: Hit = { d: Infinity, p: [0, 0], c: 0, i: 0, t: 0 };
  g.poly.forEach((q, c) => {
    if (only !== undefined && c !== only) return;
    for (let i = 0; i < q.length; i++) {
      const a = q[i]!, b = q[(i + 1) % q.length]!, dx = b[0] - a[0], dy = b[1] - a[1];
      const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
      const px = a[0] + dx * t, py = a[1] + dy * t, d = Math.hypot(px - x, py - y);
      if (d < best.d) best = { d, p: [px, py], c, i, t };
    }
  });
  return best;
};

const area = (q: Pt[]) => Math.abs(q.reduce((a, p, i) => { const r = q[(i + 1) % q.length]!; return a + p[0] * r[1] - r[0] * p[1]; }, 0)) / 2;
const boxOf = (q: Pt[]) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as const; };
const isHole = (g: Glyph, c: number) => { const p = g.poly[c]![0]!; return g.poly.filter((q, i) => i !== c && crossings(q, p[0], p[1])).length % 2 === 1; };

type Scan = { n: number; h: number; x0: number; y0: number; nx: number; ny: number; ink: Uint8Array };
const scans = new Map<Glyph, Scan>();
const scan = (g: Glyph): Scan => {
  const hit = scans.get(g);
  if (hit) return hit;
  const n = 72, h = Math.max(g.box[2] - g.box[0], g.box[3] - g.box[1]) / n, nx = Math.ceil((g.box[2] - g.box[0]) / h), ny = Math.ceil((g.box[3] - g.box[1]) / h);
  const ink = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) ink[j * nx + i] = inked(g, g.box[0] + (i + 0.5) * h, g.box[1] + (j + 0.5) * h) ? 1 : 0;
  const out = { n, h, x0: g.box[0], y0: g.box[1], nx, ny, ink };
  scans.set(g, out);
  return out;
};
const X = (s: Scan, i: number) => s.x0 + (i + 0.5) * s.h, Y = (s: Scan, j: number) => s.y0 + (j + 0.5) * s.h;

/** The largest circle among the cells that pass `ok`, then pushed to its exact middle. */
const circle = (g: Glyph, ok: (i: number, j: number) => boolean, want: 0 | 1): Place | undefined => {
  const s = scan(g);
  let bx = 0, by = 0, r = 0;
  for (let j = 0; j < s.ny; j++) for (let i = 0; i < s.nx; i++) {
    if (s.ink[j * s.nx + i] !== want || !ok(i, j)) continue;
    const d = nearest(g, X(s, i), Y(s, j)).d;
    if (d > r) [bx, by, r] = [X(s, i), Y(s, j), d];
  }
  if (!r) return undefined;
  for (let step = s.h; step > s.h / 200; step /= 2) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as Pt[]) {
    const x = bx + dx * step, y = by + dy * step, d = nearest(g, x, y).d;
    if (d > r && inked(g, x, y) === (want === 1)) [bx, by, r] = [x, y, d];
  }
  return { x: bx, y: by, w: 2 * r, h: 2 * r };
};
/** How far one can go from here before the ink begins or ends. */
const run = (g: Glyph, x: number, y: number, dx: number, dy: number) => {
  const here = inked(g, x, y), step = 0.01;
  let n = 0;
  while (n < 400 && inked(g, x + dx * step * (n + 1), y + dy * step * (n + 1)) === here) n++;
  return n >= 400 ? Infinity : (n + 0.5) * step;
};

const bay = (g: Glyph) => {
  const s = scan(g), hit = (i: number, j: number, di: number, dj: number) => { for (let a = i, b = j; a >= 0 && b >= 0 && a < s.nx && b < s.ny; a += di, b += dj) if (s.ink[b * s.nx + a]) return true; return false; };
  const holes = g.poly.map((_, c) => c).filter((c) => isHole(g, c));
  return circle(g, (i, j) => [hit(i, j, 1, 0), hit(i, j, -1, 0), hit(i, j, 0, 1), hit(i, j, 0, -1)].filter(Boolean).length >= 3 && !holes.some((c) => crossings(g.poly[c]!, X(s, i), Y(s, j))), 0);
};
/** Upright strokes, left to right: columns of cells whose ink runs at least 0.6 of the longest run. */
const strokes = (g: Glyph, up: boolean): Place[] => {
  const s = scan(g), A = up ? s.nx : s.ny, B = up ? s.ny : s.nx;
  const runs = Array.from({ length: A }, (_, a) => {
    let best = 0, from = 0, n = 0;
    for (let b = 0; b <= B; b++) if (b < B && s.ink[up ? b * s.nx + a : a * s.nx + b]) { if (++n > best) [best, from] = [n, b - n + 1]; } else n = 0;
    return { best, mid: from + best / 2 };
  });
  const top = Math.max(...runs.map((r) => r.best)), out: Place[] = [];
  for (let a = 0; a < A; a++) {
    if (runs[a]!.best < 0.6 * top) continue;
    let b = a;
    while (b + 1 < A && runs[b + 1]!.best >= 0.6 * top) b++;
    const k = runs.slice(a, b + 1).reduce((m, r, i) => (r.best > runs[a + m]!.best ? i : m), 0), r = runs[a + k]!;
    let x = up ? X(s, a + k) : X(s, r.mid - 0.5), y = up ? Y(s, r.mid - 0.5) : Y(s, a + k);
    // the width of the stroke itself: the narrowest of five cuts, so that a bar or an arch that joins does not count
    let q1 = Infinity, q2 = Infinity;
    for (const t of [-0.3, -0.15, 0, 0.15, 0.3]) {
      const u = x + (up ? 0 : t * r.best * s.h), v = y + (up ? t * r.best * s.h : 0);
      if (!inked(g, u, v)) continue;
      const a1 = up ? run(g, u, v, -1, 0) : run(g, u, v, 0, -1), a2 = up ? run(g, u, v, 1, 0) : run(g, u, v, 0, 1);
      if (a1 + a2 < q1 + q2) [q1, q2] = [a1, a2];
    }
    if (up) x += (q2 - q1) / 2; else y += (q2 - q1) / 2;
    const l = r.best * s.h;
    out.push(up ? { x, y, w: q1 + q2, h: l } : { x, y, w: l, h: q1 + q2 });
    a = b;
  }
  return out;
};
const edge = (g: Glyph, k: 0 | 1, sign: 1 | -1): Place => {
  const m = g.poly.flat().reduce((a, p) => (p[k] * sign > a[k] * sign + 1e-9 ? p : a));
  const flat = g.poly.flat().filter((p) => Math.abs(p[k] - m[k]) < 1e-3).map((p) => p[1 - k]!), mid = (Math.min(...flat) + Math.max(...flat)) / 2;
  const at2: Pt = k === 0 ? [m[0], mid] : [mid, m[1]], wide = Math.max(Math.max(...flat) - Math.min(...flat), 0.2);
  return { x: at2[0], y: at2[1], w: wide, h: wide, n: k === 0 ? [sign, 0] : [0, sign] };
};

export const PLACES = ["mid", "counter", "counter2", "bay", "bay2", "stem", "stem2", "stem3", "bar", "bar2", "bar3", "heavy", "dot", "joint", "top", "foot", "left", "right"] as const;
const found = new Map<string, Place | undefined>();
export const place = (g: Glyph, face: string, name: string): Place | undefined => {
  const key = `${face}|${g.ch}|${name}`;
  if (!found.has(key)) found.set(key, find(g, name));
  return found.get(key);
};
const find = (g: Glyph, name: string): Place | undefined => {
  const [x0, y0, x1, y1] = g.box;
  if (name === "mid") return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  if (name === "top") return edge(g, 1, -1);
  if (name === "foot") return edge(g, 1, 1);
  if (name === "left") return edge(g, 0, -1);
  if (name === "right") return edge(g, 0, 1);
  if (name === "heavy") return circle(g, () => true, 1);
  if (name.startsWith("counter")) {
    const s = scan(g), holes = g.poly.map((_, c) => c).filter((c) => isHole(g, c)).sort((a, b) => area(g.poly[b]!) - area(g.poly[a]!)), c = holes[Number(name.slice(7) || 1) - 1];
    return c === undefined ? undefined : circle(g, (i, j) => crossings(g.poly[c]!, X(s, i), Y(s, j)), 0);
  }
  if (name === "bay") return bay(g);
  if (name === "bay2") {
    const b = bay(g), s = scan(g);
    if (!b) return undefined;
    // the same search, outside the first bay: for m, w, s, E
    const hit = (x: number, y: number, dx: number, dy: number) => run(g, x, y, dx, dy) < 1.5;
    return circle(g, (i, j) => { const x = X(s, i), y = Y(s, j); return Math.hypot(x - b.x, y - b.y) > b.w * 0.9 && !g.poly.some((q, c) => isHole(g, c) && crossings(q, x, y)) && [hit(x, y, 1, 0), hit(x, y, -1, 0), hit(x, y, 0, 1), hit(x, y, 0, -1)].filter(Boolean).length >= 3; }, 0);
  }
  if (name.startsWith("stem")) return strokes(g, true)[Number(name.slice(4) || 1) - 1];
  if (name.startsWith("bar")) return strokes(g, false)[Number(name.slice(3) || 1) - 1];
  if (name === "dot") {
    const outer = g.poly.filter((_, c) => !isHole(g, c));
    if (outer.length < 2 && !".,•'’‘".includes(g.ch)) return undefined;
    const b = boxOf(outer.reduce((a, q) => (area(q) < area(a) ? q : a)));
    return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, w: b[2] - b[0], h: b[3] - b[1] };
  }
  if (name === "joint") {
    const b = bay(g);
    if (!b) return undefined;
    const up = run(g, b.x, b.y, 0, -1) < run(g, b.x, b.y, 0, 1) ? -1 : 1, s = scan(g);
    let best: Pt = [b.x, b.y];
    for (let j = 0; j < s.ny; j++) for (let i = 0; i < s.nx; i++) {
      const x = X(s, i), y = Y(s, j);
      if (!s.ink[j * s.nx + i] && (y - best[1]) * up > 0 && run(g, x, y, 0, up) < 0.4 && run(g, x, y, 1, 0) < b.w * 1.2 && run(g, x, y, -1, 0) < b.w * 1.2) best = [x, y];
    }
    return { x: best[0], y: best[1], w: b.w / 2, h: b.w / 2 };
  }
  return undefined;
};
export const placesOf = (g: Glyph, face: string) => PLACES.filter((n) => place(g, face, n));
