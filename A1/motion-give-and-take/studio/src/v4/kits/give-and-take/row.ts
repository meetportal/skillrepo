// The row itself: shares that always add up, and circles that always touch. No drawing here, no words.
import { CURVES, Curve, clamp, mix } from "./ease";

export type Circle = { id: string; /** a name from look.tones, "ground" for an empty place, or a colour */ tone: string; /** any number, default 1; the kit makes all shares add up */ share?: number; /** px out of the line at the start, minus is up (row level) */ off?: number };
/** Names only what changes. Keys may overlap: a later one takes over from where things are. */
export type RowKey = {
  at: number; len?: number; curve?: Curve;
  /** each circle starts this many frames after the one before (minus: from the other end). The sum still holds in every frame */
  wave?: number;
  /** parts of the whole line, 0 to 1. The others share the rest in the proportion they had, or evenly if they had nothing */
  give?: Record<string, number>;
  /** with give: only these pay or receive */
  from?: string[];
  /** true: all the same. A list: these divide evenly what they have together */
  even?: true | string[];
  /** these divide anew what they have together: any numbers */
  shares?: Record<string, number>;
  /** px out of the line. In a level row minus is up, in an upright one minus is right. The others close up in exact contact */
  off?: Record<string, number>;
  /** new colour for a circle */
  tone?: Record<string, string>;
  x?: number; y?: number; length?: number; angle?: number; bend?: number;
};
export type RowSpec = {
  id: string; circles: Circle[]; keys?: RowKey[];
  /** middle of the row, default 540, 820 */
  x?: number; y?: number;
  /** the fixed sum in px, default 1080: the whole width of the frame. In a row with `in`: part of the diameter of that circle, default 1 */
  length?: number;
  /** 0 level, 90 upright with the first circle on top */
  angle?: number;
  /** 0 straight, 1 closed to a ring, minus bends the other way. The sum of the diameters stays the same */
  bend?: number;
  /** width (default): a share is a part of the line. area: a share is a part of the surface */
  by?: "width" | "area";
  /** a row inside a circle of another row: "row.a" */
  in?: string;
  /** first frame, frame after the last */
  show?: [number, number];
  /** a drawn line through the centres, over the whole frame, behind the circles */
  line?: { tone: string; width?: number };
};
export type Spot = { id: string; x: number; y: number; r: number; off: number; /** part of the line, 0 to 1 */ part: number };
export type RowState = { spots: Spot[]; x: number; y: number; length: number; angle: number; bend: number; /** length really taken on the line */ taken: number };

const DEG = Math.PI / 180;
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
const norm = (v: number[]) => { const q = v.map((x) => Math.max(0, x)), s = sum(q); if (!(s > 0)) throw new Error("all shares of a row are 0: somebody must have the line"); return q.map((x) => x / s); };

/** What the shares are once this key has done its work. */
export const settle = (ids: string[], was: number[], k: RowKey): number[] => {
  let v = was.slice();
  const at = (id: string) => { const i = ids.indexOf(id); if (i < 0) throw new Error(`no circle "${id}" in this row; there are ${ids.join(", ")}`); return i; };
  const divide = (who: number[], total: number, by: number[]) => { const s = sum(by); who.forEach((i, n) => { v[i] = s > 1e-9 ? (total * by[n]!) / s : total / who.length; }); };
  if (k.shares) { const who = Object.keys(k.shares).map(at); divide(who, sum(who.map((i) => v[i]!)), Object.values(k.shares)); }
  if (k.even) { const who = k.even === true ? ids.map((_, i) => i) : k.even.map(at); divide(who, sum(who.map((i) => v[i]!)), who.map(() => 1)); }
  if (k.give) {
    const got = Object.keys(k.give).map(at), rest = k.from ? k.from.map(at) : ids.map((_, i) => i).filter((i) => !got.includes(i));
    const left = sum([...got, ...rest].map((i) => v[i]!)) - sum(Object.values(k.give));
    if (left < -1e-6) throw new Error(`key at ${k.at}: gives more than there is${k.from ? ` in the hands of ${k.from.join(", ")}` : ""}; ${(-left).toFixed(2)} of the line too much`);
    if (left > 1e-6 && !rest.length) throw new Error(`key at ${k.at}: nobody is there to take the other ${left.toFixed(2)} of the line; what is given must add up to 1`);
    divide(rest, Math.max(0, left), rest.map((i) => v[i]!));
    got.forEach((i, n) => { v[i] = Object.values(k.give!)[n]!; });
  }
  return v;
};

/** Centres along the line for given radii and distances from it, everything in contact, and how much of the line it takes. */
const pack = (r: number[], h: number[]) => {
  const n = r.length, x = new Array<number>(n).fill(0);
  const reach = (i: number, j: number) => Math.sqrt(Math.max(0, (r[i]! + r[j]!) ** 2 - (h[i]! - h[j]!) ** 2));
  for (let j = 1; j < n; j++) { x[j] = -Infinity; for (let i = 0; i < j; i++) x[j] = Math.max(x[j]!, x[i]! + reach(i, j)); }
  // who is free between two others stands in the middle of its room
  for (let i = 0; i < n; i++) if (Math.abs(h[i]!) > 0.01) { let hi = Infinity; for (let j = i + 1; j < n; j++) hi = Math.min(hi, x[j]! - reach(i, j)); if (hi < Infinity && hi > x[i]!) { const lo = i === 0 ? hi : x[i]!; x[i] = (lo + hi) / 2; } }
  let a = Infinity, b = -Infinity;
  for (let i = 0; i < n; i++) { const near = Math.max(r[i - 1] ?? 0, r[i + 1] ?? 0), g = clamp(1 - Math.abs(h[i]!) / (r[i]! + near + 1e-6)); a = Math.min(a, x[i]! - r[i]! * g); b = Math.max(b, x[i]! + r[i]! * g); }
  return { x, a, b };
};

/** Angles at the middle of a ring whose neighbours touch. */
const ringOf = (r: number[]) => {
  const c = r.map((v, i) => v + r[(i + 1) % r.length]!), big = Math.max(...c), at = c.indexOf(big);
  const angles = (R: number) => c.map((q) => 2 * Math.asin(Math.min(1, q / (2 * R))));
  const outside = sum(angles(big / 2)) < 2 * Math.PI;   // the middle lies outside the polygon: one is greater than the rest can close round
  let lo = big / 2, hi = big * 1000;
  for (let n = 0; n < 80; n++) { const m = (lo + hi) / 2, v = angles(m), t = outside ? sum(v) - 2 * v[at]! : sum(v) - 2 * Math.PI; if (outside ? t < 0 : t > 0) lo = m; else hi = m; }
  const v = angles((lo + hi) / 2);
  if (outside) v[at] = 2 * Math.PI - v[at]!;
  return { R: (lo + hi) / 2, v };
};

const PLACE = ["x", "y", "length", "angle", "bend"] as const;
/** The row at a frame. `host`: the circle it lives in, if any. */
export const rowAt = (row: RowSpec, f: number, host?: Spot): RowState => {
  const ids = row.circles.map((c) => c.id), n = ids.length, keys = (row.keys ?? []).slice().sort((p, q) => p.at - q.at);
  let was = norm(row.circles.map((c) => c.share ?? 1)), now = was.slice(), off = row.circles.map((c) => c.off ?? 0);
  const p: Record<(typeof PLACE)[number], number> = { x: row.x ?? 540, y: row.y ?? 820, length: row.length ?? (host ? 1 : 1080), angle: row.angle ?? 0, bend: row.bend ?? 0 };
  for (const k of keys) {
    if (f < k.at) break;
    const back = k.curve === "try", end = back ? was : settle(ids, was, k), turn = (i: number) => { const w = k.wave ?? 0; return CURVES[k.curve ?? "glide"](f, k.at + Math.abs(w) * (w < 0 ? n - 1 - i : i), k.len ?? 22); };
    const goal = back ? settle(ids, was, k) : end;
    now = now.map((v, i) => mix(v, goal[i]!, turn(i)));
    for (const [id, v] of Object.entries(k.off ?? {})) { const i = ids.indexOf(id); off[i] = mix(off[i]!, v, turn(i)); }
    for (const q of PLACE) if (k[q] !== undefined) p[q] = mix(p[q], k[q]!, CURVES[k.curve ?? "glide"](f, k.at, k.len ?? 22));
    was = end;
  }
  const s = sum(now.map((v) => Math.max(0, v)));
  now = now.map((v) => Math.max(0, v) / s);
  const parts = row.by === "area" ? norm(now.map(Math.sqrt)) : now;
  const L = host ? p.length * host.r * 2 : p.length, cx = host ? host.x : p.x, cy = host ? host.y : p.y;
  let r = parts.map((v) => (v * L) / 2), u: number[], v: number[], taken = L;
  const away = off.some((h) => Math.abs(h) > 0.01);
  if (Math.abs(p.bend) > 1e-4 && n > 2) {
    const ring = ringOf(r), b = clamp(Math.abs(p.bend)), side = Math.sign(p.bend), a = ring.v;
    let head = 0; u = [0]; v = [0];
    const heads: number[] = [0];
    for (let i = 1; i < n; i++) { u.push(u[i - 1]! + (r[i - 1]! + r[i]!) * Math.cos(head)); v.push(v[i - 1]! + (r[i - 1]! + r[i]!) * Math.sin(head)); head += (side * b * (a[i - 1]! + a[i]!)) / 2; heads.push(head); }
    const tilt = -heads[n - 2]! / 2, rot = (q: number[], w: number[]) => { const c = Math.cos(tilt), s = Math.sin(tilt); return [q.map((x, i) => x * c - w[i]! * s), q.map((x, i) => x * s + w[i]! * c)] as [number[], number[]]; };
    const t0 = side * (Math.PI / 2 - a[0]! / 2), mx = Math.cos(t0) * ring.R, my = Math.sin(t0) * ring.R;
    [u, v] = rot(u, v);
    const ctr = rot([mx], [my]), along = (Math.min(...u.map((x, i) => x - r[i]!)) + Math.max(...u.map((x, i) => x + r[i]!))) / 2, mid = sum(v) / n;
    const ox = mix(along, ctr[0][0]!, b * b), oy = mix(mid, ctr[1][0]!, b * b);
    u = u.map((x) => x - ox); v = v.map((y) => y - oy);
  } else {
    if (away) {
      const size = (k: number) => r.map((q, i) => (Math.abs(off[i]!) > 0.01 ? q : q * k));
      const need = (k: number) => { const q = pack(size(k), off); return q.b - q.a; };
      if (off.some((h, i) => Math.abs(h) <= 0.01 && r[i]! > 0)) { let lo = 0, hi = 1; while (need(hi) < L && hi < 1e6) hi *= 2; for (let m = 0; m < 60; m++) { const q = (lo + hi) / 2; if (need(q) < L) lo = q; else hi = q; } r = size((lo + hi) / 2); }
    }
    const q = pack(r, off);
    taken = q.b - q.a;
    u = q.x.map((x) => x - (q.a + q.b) / 2); v = off.slice();
  }
  const c = Math.cos(p.angle * DEG), d = Math.sin(p.angle * DEG);
  return { x: cx, y: cy, length: L, angle: p.angle, bend: p.bend, taken, spots: ids.map((id, i) => ({ id, x: cx + u[i]! * c - v[i]! * d, y: cy + u[i]! * d + v[i]! * c, r: r[i]!, off: off[i]!, part: (r[i]! * 2) / (L || 1) })) };
};
