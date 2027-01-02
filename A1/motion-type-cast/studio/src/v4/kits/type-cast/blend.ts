/** True outline blend between two letters: every ring of the one is led to the ring of the other that means the same (outer to outer, hole to hole). */
type P = [number, number];
const N = 180;
const cache = new Map<string, P[][]>();

/** An outline as rings of points, corners kept. */
export const rings = (d: string): P[][] => {
  const hit = cache.get(d); if (hit) return hit;
  const out: P[][] = []; let cur: P[] = [];
  for (const m of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const n = (m[2]!.match(/-?[\d.]+/g) ?? []).map(Number), last = () => cur[cur.length - 1]!;
    if (m[1] === "M") { cur = [[n[0]!, n[1]!]]; out.push(cur); }
    else if (m[1] === "L") for (let i = 0; i < n.length; i += 2) cur.push([n[i]!, n[i + 1]!]);
    else if (m[1] === "H") for (const v of n) cur.push([v, last()[1]]);
    else if (m[1] === "V") for (const v of n) cur.push([last()[0], v]);
    else if (m[1] === "Q") for (let i = 0; i < n.length; i += 4) { const a = last(); for (let s = 1; s <= 10; s++) { const t = s / 10, u = 1 - t; cur.push([u * u * a[0] + 2 * u * t * n[i]! + t * t * n[i + 2]!, u * u * a[1] + 2 * u * t * n[i + 1]! + t * t * n[i + 3]!]); } }
    else if (m[1] === "C") for (let i = 0; i < n.length; i += 6) { const a = last(); for (let s = 1; s <= 12; s++) { const t = s / 12, u = 1 - t, k = (j: number) => u * u * u * a[j]! + 3 * u * u * t * n[i + j]! + 3 * u * t * t * n[i + 2 + j]! + t * t * t * n[i + 4 + j]!; cur.push([k(0), k(1)]); } }
  }
  cache.set(d, out); return out;
};
const area = (r: P[]) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]!; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const centre = (r: P[]): P => { const x = r.map((p) => p[0]), y = r.map((p) => p[1]); return [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2]; };
const even = (r: P[]): P[] => {
  const c = [...r, r[0]!], l = [0]; for (let i = 1; i < c.length; i++) l.push(l[i - 1]! + Math.hypot(c[i]![0] - c[i - 1]![0], c[i]![1] - c[i - 1]![1]));
  const all = l[l.length - 1]! || 1; let k = 0;
  return Array.from({ length: N }, (_, i) => { const s = (all * i) / N; while (k < c.length - 2 && l[k + 1]! < s) k++; const t = (s - l[k]!) / (l[k + 1]! - l[k]! || 1); return [c[k]![0] + (c[k + 1]![0] - c[k]![0]) * t, c[k]![1] + (c[k + 1]![1] - c[k]![1]) * t]; });
};
/** b read from the point and in the direction that lie nearest to a. */
const align = (a: P[], b: P[]): P[] => {
  const ca = centre(a), cb = centre(b); let best = Infinity, at = 0;
  for (let o = 0; o < N; o += 3) { let s = 0; for (let i = 0; i < N; i += 6) { const p = a[i]!, q = b[(i + o) % N]!; s += (p[0] - ca[0] - q[0] + cb[0]) ** 2 + (p[1] - ca[1] - q[1] + cb[1]) ** 2; } if (s < best) { best = s; at = o; } }
  return a.map((_, i) => b[(i + at) % N]!);
};
const pairs = new Map<string, [P[], P[]][]>();
const pair = (da: string, db: string) => {
  const key = da + "|" + db, hit = pairs.get(key); if (hit) return hit;
  const split = (d: string) => { const r = rings(d).filter((q) => Math.abs(area(q)) > 1), big = r.reduce((m, q) => (Math.abs(area(q)) > Math.abs(area(m)) ? q : m), r[0] ?? [[0, 0]]); const s = Math.sign(area(big)) || 1; const o = r.map((q) => (s < 0 ? [...q].reverse() : q)); return [o.filter((q) => area(q) > 0), o.filter((q) => area(q) <= 0)] as const; };
  const A = split(da), B = split(db), out: [P[], P[]][] = [];
  for (const k of [0, 1] as const) {
    const a = [...A[k]].sort((p, q) => Math.abs(area(q)) - Math.abs(area(p))), b = [...B[k]].sort((p, q) => Math.abs(area(q)) - Math.abs(area(p)));
    while (a.length && b.length) { const p = a.shift()!, cp = centre(p); b.sort((u, v) => Math.hypot(centre(u)[0] - cp[0], centre(u)[1] - cp[1]) - Math.hypot(centre(v)[0] - cp[0], centre(v)[1] - cp[1])); const q = b.shift()!, ep = even(p); out.push([ep, align(ep, even(q))]); }
    for (const p of a) { const c = centre(p); out.push([even(p), Array.from({ length: N }, () => c)]); }
    for (const q of b) { const c = centre(q); out.push([Array.from({ length: N }, () => c), even(q)]); }
  }
  pairs.set(key, out); return out;
};
/** The letter between `a` (t 0) and `b` (t 1). At both ends the real outline. */
export const blend = (a: string, b: string, t: number): string => {
  if (t <= 0.001 || a === b) return a; if (t >= 0.999) return b;
  return pair(a, b).map(([p, q]) => "M" + p.map((v, i) => `${(v[0] + (q[i]![0] - v[0]) * t).toFixed(1)} ${(v[1] + (q[i]![1] - v[1]) * t).toFixed(1)}`).join("L") + "Z").join("");
};
