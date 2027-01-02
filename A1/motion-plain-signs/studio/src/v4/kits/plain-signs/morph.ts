/** One clean change: which block becomes which, which corner becomes which. A block that only turns is turned, never bent. */
import { area, bounds, center, type Part, type Pt, type Sign, splitCorners } from "./shape";
import { mix } from "./ease";

type Pair = { key: string; a: Part; b: Part };
const D = (a: Pt, b: Pt) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const roll = <T,>(v: T[], k: number) => v.map((_, i) => v[(i + k) % v.length]!);

/** Which corner goes where: every corner has at least one partner, in order, and a corner may split into several or several may close into one. That keeps even forms even. */
const pad = (a: Pt[], b: Pt[]): { a: Pt[]; b: Pt[]; cost: number } => {
  const n = a.length, m = b.length, ca = center(a), cb = center(b);
  const size = (p: Pt[]) => { const q = bounds([p]); return [Math.max(0.5, q.x1 - q.x0), Math.max(0.5, q.y1 - q.y0)] as const; }, sa = size(a), sb = size(b);
  const C = a.map((p) => b.map((q) => D([((p[0] - ca[0]) / sa[0]) * 20, ((p[1] - ca[1]) / sa[1]) * 20], [((q[0] - cb[0]) / sb[0]) * 20, ((q[1] - cb[1]) / sb[1]) * 20]) + 0.3 * D(p, q) + 1));
  let best = { cost: Infinity, k: 0, path: [] as [number, number][] };
  for (let k = 0; k < m; k++) {
    const c = (i: number, j: number) => C[i]![(j + k) % m]!, S = a.map(() => Array<number>(m).fill(Infinity));
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) S[i]![j] = c(i, j) + (i || j ? Math.min(i && j ? S[i - 1]![j - 1]! : Infinity, i ? S[i - 1]![j]! : Infinity, j ? S[i]![j - 1]! : Infinity) : 0);
    const cost = S[n - 1]![m - 1]!;
    if (cost < best.cost - 1e-6) { const path: [number, number][] = [[n - 1, m - 1]]; let i = n - 1, j = m - 1; while (i || j) { const d = i && j ? S[i - 1]![j - 1]! : Infinity, u = i ? S[i - 1]![j]! : Infinity, l = j ? S[i]![j - 1]! : Infinity; if (d <= u && d <= l) { i--; j--; } else if (u <= l) i--; else j--; path.unshift([i, j]); } best = { cost, k, path }; }
  }
  const B = roll(b, best.k), count = (w: 0 | 1, len: number) => Array.from({ length: len }, (_, i) => best.path.filter((q) => q[w] === i).length);
  return { a: splitCorners(a, count(0, n)), b: splitCorners(B, count(1, m)), cost: best.cost };
};

/** The same outline, only turned and moved? Then how far (degrees, the short way). */
const rigid = (a: Pt[], b: Pt[]): { deg: number; b: Pt[] } | null => {
  if (a.length !== b.length || Math.abs(area(a) - area(b)) > 0.02 * Math.abs(area(a)) + 0.05) return null;
  const ca = center(a), cb = center(b); let best: { deg: number; b: Pt[] } | null = null;
  for (let k = 0; k < b.length; k++) {
    const q = roll(b, k); let s = 0, c = 0;
    a.forEach((p, i) => { const x = p[0] - ca[0], y = p[1] - ca[1], u = q[i]![0] - cb[0], v = q[i]![1] - cb[1]; c += x * u + y * v; s += x * v - y * u; });
    const t = Math.atan2(s, c), C = Math.cos(t), S = Math.sin(t);
    const off = Math.max(...a.map((p, i) => { const x = p[0] - ca[0], y = p[1] - ca[1]; return Math.hypot(x * C - y * S - (q[i]![0] - cb[0]), x * S + y * C - (q[i]![1] - cb[1])); }));
    const deg = (t * 180) / Math.PI;
    if (off < 0.12 && (!best || Math.abs(deg) < Math.abs(best.deg) - 0.01)) best = { deg, b: q };
  }
  return best;
};

/** Keep the side of an outline where n·p <= c. */
const cut = (p: Pt[], axis: 0 | 1, c: number, keepLow: boolean): Pt[] => {
  const out: Pt[] = [], inn = (q: Pt) => (keepLow ? q[axis] <= c + 1e-6 : q[axis] >= c - 1e-6);
  p.forEach((a, i) => { const b = p[(i + 1) % p.length]!; if (inn(a)) out.push(a); if (inn(a) !== inn(b)) { const t = (c - a[axis]) / (b[axis] - a[axis]); out.push([mix(a[0], b[0], t), mix(a[1], b[1], t), 0]); } });
  return out.filter((q, i) => D(q, out[(i + 1) % out.length]!) > 1e-6);
};
/** One block for several: sliced where the others lie, so that the gaps open as cuts. */
const slices = (one: Part, many: Part[]): Part[] => {
  if (many.length === 1) return [one];
  const c = many.map((q) => center(q.p)), spread = (k: 0 | 1) => Math.max(...c.map((q) => q[k])) - Math.min(...c.map((q) => q[k])), ax: 0 | 1 = spread(0) >= spread(1) ? 0 : 1;
  const order = many.map((_, i) => i).sort((i, j) => c[i]![ax] - c[j]![ax]), bo = bounds([one.p]), bm = bounds(many.map((q) => q.p));
  const lo = ax ? bo.y0 : bo.x0, hi = ax ? bo.y1 : bo.x1, l2 = ax ? bm.y0 : bm.x0, h2 = ax ? bm.y1 : bm.x1;
  const to = (v: number) => lo + ((v - l2) / Math.max(0.01, h2 - l2)) * (hi - lo), out: Part[] = [];
  order.forEach((i, k) => {
    let p = one.p; const prev = order[k - 1], next = order[k + 1];
    const edge = (u: number, v: number) => { const bu = bounds([many[u]!.p]), bv = bounds([many[v]!.p]); return to(ax ? (bu.y1 + bv.y0) / 2 : (bu.x1 + bv.x0) / 2); };
    if (prev !== undefined) p = cut(p, ax, edge(prev, i), false);
    if (next !== undefined) p = cut(p, ax, edge(i, next), true);
    out[i] = { ...one, p: p.length >= 3 ? p : one.p };
  });
  return out;
};
const point = (q: Part): Part => { const [x, y] = center(q.p); const s = (p: Pt[]) => p.map(([a, b, r]): Pt => [x + (a - x) * 1e-3, y + (b - y) * 1e-3, (r ?? 0) * 1e-3]); return { ...q, p: s(q.p), ...(q.hole ? { hole: s(q.hole) } : {}) }; };
const inkOf = (q: Part) => q.ink ?? "ink";

/** Which block becomes which. Same name first, then what you say in `part` ({ old: "new" }), then the nearest of the same ink. Left over blocks are cut out of a neighbour or close into one; of another ink they grow from and shrink to a point. */
export const pairs = (a: Sign, b: Sign, part: Record<string, string> = {}): Pair[] => {
  const ka = Object.keys(a), kb = Object.keys(b), toB = new Map<string, string>(), toA = new Map<string, string>();
  for (const [x, y] of Object.entries(part)) {
    if (!a[x]) throw new Error(`part: there is no block "${x}" in the sign that changes; it has ${ka.join(", ")}`);
    if (y === "" ) { toB.set(x, ""); continue; }
    if (!b[y]) throw new Error(`part: there is no block "${y}" in the new sign; it has ${kb.join(", ")}`);
    toB.set(x, y); if (!toA.has(y)) toA.set(y, x);
  }
  for (const k of ka) if (b[k] && !toB.has(k) && !toA.has(k) && inkOf(a[k]!) === inkOf(b[k]!)) { toB.set(k, k); toA.set(k, k); }
  const far = (x: string, y: string) => { const p = center(a[x]!.p), q = center(b[y]!.p); return Math.hypot(p[0] - q[0], p[1] - q[1]) + 0.15 * Math.abs(Math.sqrt(Math.abs(area(a[x]!.p))) - Math.sqrt(Math.abs(area(b[y]!.p)))); };
  const open = ka.filter((k) => !toB.has(k)).flatMap((x) => kb.filter((k) => !toA.has(k) && inkOf(b[k]!) === inkOf(a[x]!)).map((y) => ({ x, y, d: far(x, y) }))).sort((p, q) => p.d - q.d);
  for (const o of open) if (!toB.has(o.x) && !toA.has(o.y)) { toB.set(o.x, o.y); toA.set(o.y, o.x); }
  const near = (ks: string[], d: (k: string) => number) => ks.sort((p, q) => d(p) - d(q))[0];
  const freeB = kb.filter((k) => !toA.has(k)), freeA = ka.filter((k) => !toB.has(k)), out: Pair[] = [];
  for (const y of freeB) { const x = near(ka.filter((k) => inkOf(a[k]!) === inkOf(b[y]!) && toB.get(k) !== ""), (k) => far(k, y)); if (x) toA.set(y, x); }
  for (const x of freeA) { const y = near(kb.filter((k) => inkOf(b[k]!) === inkOf(a[x]!)), (k) => far(x, k)); if (y) toB.set(x, y); }
  const A0 = new Map<string, Part>(), B0 = new Map<string, Part>();
  for (const x of ka) { const ys = kb.filter((y) => toA.get(y) === x); slices(a[x]!, ys.length ? ys.map((y) => b[y]!) : [a[x]!]).forEach((q, i) => ys[i] && A0.set(ys[i]!, q)); }
  for (const y of kb) {
    const xs = ka.filter((x) => toB.get(x) === y), s = slices(b[y]!, xs.length ? xs.map((x) => a[x]!) : [b[y]!]);
    if (xs.length > 1) xs.forEach((x, i) => { B0.set(x, s[i]!); });
  }
  for (const y of kb) { const xs = ka.filter((x) => toB.get(x) === y); if (xs.length > 1) xs.forEach((x) => out.push({ key: x, a: a[x]!, b: B0.get(x)! })); else out.push({ key: y, a: A0.get(y) ?? point(b[y]!), b: b[y]! }); }
  for (const x of ka) if (!toB.get(x)) out.unshift({ key: x, a: a[x]!, b: point(a[x]!) });
  return out;
};

type Made = (t: number) => Pt[];
const dot = (p: Pt[], like: Pt[]): Pt[] => { const [x, y] = center(p), [u, v] = center(like); return like.map(([a, b, r]): Pt => [x + (a - u) * 1e-3, y + (b - v) * 1e-3, (r ?? 0) * 1e-3]); };
const between = (a: Pt[], b: Pt[], spin = 0): Made => {
  const same = rigid(a, b);
  if (same) {
    const ca = center(a), cb = center(same.b), deg = same.deg + 360 * spin, T = (same.deg * Math.PI) / 180, C = Math.cos(T), S = Math.sin(T);
    // the point that stays where it is: if it lies on the block, the block swings round it like a lid
    const k = 2 - 2 * C, tx = cb[0] - (ca[0] * C - ca[1] * S), ty = cb[1] - (ca[0] * S + ca[1] * C);
    const h = k > 1e-3 ? [((1 - C) * tx - S * ty) / k, (S * tx + (1 - C) * ty) / k] as const : null, bo = bounds([a]);
    const on = h && !spin && h[0] > bo.x0 - 2 && h[0] < bo.x1 + 2 && h[1] > bo.y0 - 2 && h[1] < bo.y1 + 2;
    return (t) => { const q = (deg * t * Math.PI) / 180, c = Math.cos(q), s = Math.sin(q), o = on ? h : ca, mx = on ? 0 : (cb[0] - ca[0]) * t, my = on ? 0 : (cb[1] - ca[1]) * t; return a.map(([x, y, r]): Pt => [o[0] + mx + (x - o[0]) * c - (y - o[1]) * s, o[1] + my + (x - o[0]) * s + (y - o[1]) * c, r]); };
  }
  // the other way round is a fold: a flap that goes up, a roof that comes down
  const q0 = pad(a, b), raw = (p: Pt[], q: Pt[]) => p.reduce((s, v, i) => s + D(v, q[i]!), 0) / p.length;
  let p0 = q0.a, p1 = q0.b;
  if (a.length === b.length) { const r = [...b].reverse(), low = b.map((_, k) => roll(r, k)).sort((x, y) => raw(a, x) - raw(a, y))[0]!; if (raw(a, low) < 0.4 * raw(p0, p1)) { p0 = a; p1 = low; } }
  return (t) => p0.map((u, i): Pt => { const v = p1[i]!; return [mix(u[0], v[0], t), mix(u[1], v[1], t), Math.max(0, mix(u[2] ?? 0, v[2] ?? 0, t))]; });
};
const cache = new WeakMap<Sign, WeakMap<Sign, Map<string, { key: string; ink: Part["ink"]; at: Made; hole?: Made }[]>>>();
/** The change from sign a to sign b as a function of t (0 to 1). spin adds whole turns to blocks that only turn. */
export const morph = (a: Sign, b: Sign, part?: Record<string, string>, spin = 0) => {
  const m = cache.get(a) ?? cache.set(a, new WeakMap()).get(a)!, n = m.get(b) ?? m.set(b, new Map()).get(b)!, key = JSON.stringify([part, spin]);
  const hit = n.get(key); if (hit) return hit;
  const made = pairs(a, b, part).map((q) => ({ key: q.key, ink: q.b.ink, at: between(q.a.p, q.b.p, spin), hole: q.a.hole || q.b.hole ? between(q.a.hole ?? dot(q.a.p, q.b.hole!), q.b.hole ?? dot(q.b.p, q.a.hole!)) : undefined }));
  n.set(key, made);
  return made;
};
/** While blocks pass over each other the family keeps its gap: width of the ground drawn round each moving block. */
export const haloAt = (t: number) => 1.45 * Math.max(0, Math.min(1, t * 5, (1 - t) * 5));
