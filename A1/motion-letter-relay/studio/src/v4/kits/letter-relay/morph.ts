// One line becomes another by its length and its bends, never by its points: the stroke stays a stroke in every frame.
import { clamp, mix } from "./ease";
import { along, lengths, Pt } from "./letters";
export const N = 180;
/** A stroke on the screen: N+1 points, weight, letter and stroke it belongs to. */
export type Stroke = { x: Float64Array; y: Float64Array; ring: boolean; w: number; letter: number; ink: string };
type Bend = { th: Float64Array; d: Float64Array; cx: number; cy: number; len: number };
/** Even steps along a line; the step nearest to each sharp corner sits on it. */
export const even = (p: Pt[]) => {
  const l = lengths(p), all = l[l.length - 1]!, x = new Float64Array(N + 1), y = new Float64Array(N + 1);
  for (let i = 0; i <= N; i++) { const q = along(p, i / N, l); x[i] = q[0]; y[i] = q[1]; }
  for (let i = 1; i < p.length - 1; i++) { const a = Math.atan2(p[i]![1] - p[i - 1]![1], p[i]![0] - p[i - 1]![0]), b = Math.atan2(p[i + 1]![1] - p[i]![1], p[i + 1]![0] - p[i]![0]); if (Math.cos(a - b) < 0.8) { const k = Math.round((l[i]! / all) * N); x[k] = p[i]![0]; y[k] = p[i]![1]; } }
  return { x, y };
};
const bend = (x: Float64Array, y: Float64Array): Bend => {
  const th = new Float64Array(N), d = new Float64Array(N); let len = 0, cx = 0, cy = 0;
  for (let i = 0; i < N; i++) { d[i] = Math.hypot(x[i + 1]! - x[i]!, y[i + 1]! - y[i]!); len += d[i]!; cx += x[i]!; cy += y[i]!; }
  let last = 0, seen = false;
  for (let i = 0; i < N; i++) { if (d[i]! < 1e-6) { th[i] = last; continue; } let a = Math.atan2(y[i + 1]! - y[i]!, x[i + 1]! - x[i]!); if (seen) a += 2 * Math.PI * Math.round((last - a) / (2 * Math.PI)); else for (let k = 0; k < i; k++) th[k] = a; th[i] = last = a; seen = true; }
  return { th, d, len, cx: (cx + x[N]!) / (N + 1), cy: (cy + y[N]!) / (N + 1) };
};
const turned = (s: Stroke, shift: number, back: boolean): Stroke => {
  if (!shift && !back) return s;
  const x = new Float64Array(N + 1), y = new Float64Array(N + 1);
  for (let i = 0; i <= N; i++) { const k = back ? N - i : i, j = shift ? (k + shift) % N : k; x[i] = s.x[j]!; y[i] = s.y[j]!; }
  return { ...s, x, y };
};
const slice = (s: Stroke, a: number, b: number): Stroke => {
  const x = new Float64Array(N + 1), y = new Float64Array(N + 1);
  for (let i = 0; i <= N; i++) { const q = mix(a, b, i / N) * N, k = Math.min(N - 1, Math.floor(q)), u = q - k; x[i] = mix(s.x[k]!, s.x[k + 1]!, u); y[i] = mix(s.y[k]!, s.y[k + 1]!, u); }
  return { ...s, x, y, ring: false };
};
/** What a pair costs: bending first, then turning, travel, change of length. Lower is calmer. */
const cost = (a: Bend, b: Bend) => {
  const unit = Math.max(a.len, b.len, 200); if (a.len < 0.02 * unit || b.len < 0.02 * unit) return 0.5 + Math.hypot(a.cx - b.cx, a.cy - b.cy) / unit;
  let m = 0, v = 0; for (let i = 0; i < N; i += 3) m += b.th[i]! - a.th[i]!; m /= N / 3;
  const k = 2 * Math.PI * Math.round(m / (2 * Math.PI)); for (let i = 0; i < N; i += 3) v += (b.th[i]! - a.th[i]! - m) ** 2;
  return 0.55 * Math.sqrt(v / (N / 3)) + 0.4 * Math.abs(m - k) + 0.9 * (Math.hypot(a.cx - b.cx, a.cy - b.cy) / unit) + 0.25 * Math.abs(Math.log(a.len / b.len));
};
type Match = { a: Stroke; b: Stroke; A: Bend; B: Bend; k: number; cost: number };
const meet = (a: Stroke, b: Stroke): Match => {
  let best: Match | null = null; const turns = (s: Stroke) => (s.ring ? Array.from({ length: 12 }, (_, i) => i * (N / 12)) : [0]);
  const as = (a.ring && b.ring ? [0] : turns(a)).map((q) => { const s = turned(a, q, false); return [s, bend(s.x, s.y)] as const; });
  for (const back of [false, true]) for (const q of turns(b)) { const s = turned(b, q, back), B = bend(s.x, s.y); for (const [r, A] of as) { const c = cost(A, B) + (back ? 0.02 : 0); if (!best || c < best.cost - 1e-9) { let m = 0; for (let i = 0; i < N; i++) m += B.th[i]! - A.th[i]!; best = { a: r, b: s, A, B, k: A.len < 1 || B.len < 1 ? 0 : 2 * Math.PI * Math.round(m / N / (2 * Math.PI)), cost: c }; } } }
  return best!;
};
/** Cheapest way to give every row its own column (rows <= columns). */
const assign = (c: number[][]) => {
  const n = c.length, m = c[0]!.length, u = Array(n + 1).fill(0) as number[], v = Array(m + 1).fill(0) as number[], p = Array(m + 1).fill(0) as number[], way = Array(m + 1).fill(0) as number[];
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0; const min = Array(m + 1).fill(Infinity) as number[], used = Array(m + 1).fill(false) as boolean[];
    do { used[j0] = true; const i0 = p[j0]!; let d = Infinity, j1 = 0; for (let j = 1; j <= m; j++) if (!used[j]) { const q = c[i0 - 1]![j - 1]! - u[i0]! - v[j]!; if (q < min[j]!) { min[j] = q; way[j] = j0; } if (min[j]! < d) { d = min[j]!; j1 = j; } } for (let j = 0; j <= m; j++) if (used[j]) { u[p[j]!]! += d; v[j]! -= d; } else min[j]! -= d; j0 = j1; } while (p[j0] !== 0);
    do { const j1 = way[j0]!; p[j0] = p[j1]!; j0 = j1; } while (j0);
  }
  const out = Array(n).fill(0) as number[]; for (let j = 1; j <= m; j++) if (p[j]) out[p[j]! - 1] = j - 1; return out;
};
/** The piece of `host` in which a further stroke lies hidden before it comes out (or into which it goes). */
const hide = (s: Stroke, hosts: Stroke[]): Match & { host: Stroke } => {
  const len = bend(s.x, s.y).len; let best: (Match & { host: Stroke }) | null = null;
  for (const h of hosts) { const hl = bend(h.x, h.y).len, w = hl < 1 ? 1 : clamp(len / hl, 0.12, 1); for (let i = 0; i < (w < 1 ? 7 : 1); i++) { const a = ((1 - w) * i) / 6, piece = slice(h, a, a + w), m = meet(piece, s); if (!best || m.cost < best.cost) best = { ...m, host: h }; } }
  return best!;
};
const flip = (m: Match): Match => ({ a: m.b, b: m.a, A: m.B, B: m.A, k: -m.k, cost: m.cost });
/** Which stroke becomes which. Every stroke of both sides is used; what is too much splits out of a neighbour or merges into it. */
export const matches = (a: Stroke[], b: Stroke[], by?: number[] | "same" | "letters"): Match[] => {
  if (!a.length || !b.length) return [];
  if (by === "same") return a.map((s, j): Match => { const q = b[j]!, A = bend(s.x, s.y), B = bend(q.x, q.y); return { a: s, b: q, A, B, k: A.len < 1 || B.len < 1 ? 0 : 2 * Math.PI * Math.round((B.th[0]! - A.th[0]!) / (2 * Math.PI)), cost: 0 }; });
  if (by === "letters") { const out: [Match, number][] = [], ids = [...new Set(b.map((q) => q.letter))], have = new Set(a.map((q) => q.letter)), last = Math.max(...have); for (const i of ids) { const B = b.filter((q) => q.letter === i), A = a.filter((q) => q.letter === (have.has(i) ? i : last)); for (const m of matches(A, B)) if (have.has(i) || B.includes(m.b)) out.push([m, i]); } return out.sort((p, q) => p[1] - q[1]).map((q) => q[0]); }
  if (by) return b.map((s, j) => meet(a[by[j] ?? 0] ?? a[0]!, s));
  const few = a.length <= b.length, R = few ? a : b, C = few ? b : a, table = R.map((r) => C.map((c) => meet(few ? r : c, few ? c : r))), to = assign(table.map((t) => t.map((q) => q.cost)));
  const own = R.map((_, i) => table[i]![to[i]!]!), rest = C.map((_, j) => j).filter((j) => !to.includes(j));
  const more = rest.map((j) => { const m = hide(C[j]!, R); return few ? m : flip(m); });
  const order = new Map<Stroke, number>(); C.forEach((c, j) => order.set(c, j));
  const all = [...own.map((m, i) => ({ m, j: to[i]! })), ...more.map((m, i) => ({ m, j: rest[i]! }))];
  return all.sort((p, q) => p.j - q.j).map((q) => q.m);
};
/** The shape at t (0 to 1, a little over is an overshoot). `supple` 0 keeps corners hard, 1 lets them go soft on the way. */
export const between = (m: Match, t: number, supple = 1): Stroke => {
  if (t <= 0) return m.a; if (t === 1) return m.b;
  const { A, B, k } = m, x = new Float64Array(N + 1), y = new Float64Array(N + 1), dot = A.len < 1 ? B.th : null, dot2 = B.len < 1 ? A.th : null;
  let th = new Float64Array(N); for (let i = 0; i < N; i++) { const p = dot ? dot[i]! : A.th[i]!, q = dot2 ? dot2[i]! : B.th[i]! - k; th[i] = p + (q - p) * t; }
  const r = Math.round(N * 0.055 * supple * Math.sin(Math.PI * clamp(t)));
  for (let pass = 0; pass < (r > 0 ? 2 : 0); pass++) { const s = new Float64Array(N + 1), o = new Float64Array(N); for (let i = 0; i < N; i++) s[i + 1] = s[i]! + th[i]!; for (let i = 0; i < N; i++) { const q = Math.min(r, i, N - 1 - i); o[i] = (s[i + q + 1]! - s[i - q]!) / (2 * q + 1); } th = o; }
  let cx = 0, cy = 0; for (let i = 0; i < N; i++) { const d = Math.max(0, mix(A.d[i]!, B.d[i]!, t)); x[i + 1] = x[i]! + Math.cos(th[i]!) * d; y[i + 1] = y[i]! + Math.sin(th[i]!) * d; cx += x[i]!; cy += y[i]!; }
  // a long zigzag would stretch out far wider than either letter: hold it in
  const size = (q: Float64Array, r: Float64Array) => { let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (let i = 0; i <= N; i += 3) { a = Math.min(a, q[i]!); b = Math.max(b, q[i]!); c = Math.min(c, r[i]!); e = Math.max(e, r[i]!); } return Math.hypot(b - a, e - c); };
  const now = size(x, y), lim = 1.06 * Math.max(size(m.a.x, m.a.y), size(m.b.x, m.b.y)); if (now > lim && t > 0 && t < 1) { const k2 = lim / now; for (let i = 0; i <= N; i++) { x[i]! *= k2; y[i]! *= k2; } cx *= k2; cy *= k2; }
  cx = (cx + x[N]!) / (N + 1); cy = (cy + y[N]!) / (N + 1); const gx = mix(A.cx, B.cx, t) - cx, gy = mix(A.cy, B.cy, t) - cy;
  for (let i = 0; i <= N; i++) { x[i]! += gx; y[i]! += gy; }
  return { x, y, ring: false, w: mix(m.a.w, m.b.w, clamp(t)), letter: m.b.letter, ink: m.b.ink };
};
export const turnOf = (m: Match) => { let a = 0; for (let i = 0; i < N; i++) a = Math.max(a, Math.abs(m.B.th[i]! - m.k - m.A.th[i]!)); return a; };
