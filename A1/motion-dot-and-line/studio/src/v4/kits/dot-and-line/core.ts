/** motion-dot-and-line, the pure part: no React, everything is a function of the frame, so tools/dot_film.ts can walk through a whole film and test it. */
import { clamp, glide, hand, land, leave, lin, mix, soft } from "../gradient-flow/ease";
import { addFace, layout, startX, Style } from "../gradient-flow/type";
import figtree from "./figtree.json";
import onest from "./onest.json";
import outfit from "./outfit.json";

export { clamp, glide, hand, land, leave, lin, mix, soft };
addFace("figtree", figtree);
addFace("outfit", outfit);
addFace("onest", onest);

const TAU = Math.PI * 2;
export type P = { x: number; y: number };
/** A line: always N points at even distances, so that any line can become any other. */
export type Path = [number, number][];
export type Pair = readonly [number, number];
export type Ease = "soft" | "glide" | "hand" | "land" | "leave" | "even" | "pen" | "fall";
type Fn<T> = (f: number) => T;
const N = 241;

/** Even speed with short soft ends: the hand of somebody who draws. */
export const pen = (t: number, r = 0.14) => {
  const v = 1 / (1 - r), c = clamp(t);
  return c < r ? (v * c * c) / (2 * r) : c > 1 - r ? 1 - (v * (1 - c) ** 2) / (2 * r) : v * (c - r / 2);
};
const LEN: Record<Ease, number> = { soft: 14, glide: 22, hand: 22, land: 12, leave: 7, even: 20, pen: 24, fall: 12 };
export const ease = (kind: Ease, f: number, at: number, len = LEN[kind]) => {
  if (f < at) return 0;
  if (len <= 0) return 1;
  const t = clamp((f - at) / len);
  switch (kind) {
    case "soft": return soft(f, at, len);
    case "glide": return glide(f, at, len);
    case "hand": return hand(f, at, at + len);
    case "land": return land(f, at, len);
    case "leave": return t * t * t;
    case "fall": return t * t;
    case "pen": return pen(t);
    default: return t;
  }
};

// ---------------------------------------------------------------- dots
export type Dot = {
  x: number; y: number;
  r: number;
  /** 0 is a full disc, above 0 a ring of this weight in frame pixels, whatever the zoom; from disc to ring it empties from the middle, back to 0 it fills */
  ring: number;
  /** 1 is filled, 0 is the bare ring; follows from `ring`, no need to set it */
  fill: number;
  o: number;
  /** 0 ink, 1 accent */
  accent: number;
  /** 0 ink, 1 ground: for quiet shapes that stay opaque */
  tone: number;
  /** extra stretch, 1 is round; fast dots stretch by themselves */
  sx: number; sy: number; rot: number;
  /** how much a fast dot stretches by itself: 1 as usual, 0 stays round */
  flex: number;
};
export type DotFn = Fn<Dot>;
const DOT: Dot = { x: 540, y: 820, r: 24, ring: 0, fill: 1, o: 1, accent: 0, tone: 0, sx: 1, sy: 1, rot: 0, flex: 1 };
type Moves = { [K in keyof Dot]?: number | Fn<number> };
export type DotKey = Moves & {
  at: number; len?: number; ease?: Ease;
  /** swing by this many pixels off the straight way; positive is to the left of the direction of travel */
  arc?: number;
  /** go to something that moves (an orbit, a ride, another dot) and stay with it. Takes x and y, and whatever else the function gives back if `all` is set */
  on?: Fn<P & Partial<Dot>>; all?: boolean;
};
/** One dot for the whole film. Each key names only what changes and starts from wherever the dot is at that frame, so it cannot jump. */
export const dot = (start: Partial<Dot>, keys: DotKey[] = []): DotFn => {
  const init = { ...DOT, ...start };
  if (start.fill === undefined) init.fill = init.ring > 0 ? 0 : 1;
  const sorted = keys.map((k, i) => ({ k, i })).sort((a, b) => a.k.at - b.k.at || a.i - b.i).map((q) => q.k);
  const names = Object.keys(DOT) as (keyof Dot)[];
  const goal = (k: DotKey, p: keyof Dot, f: number): number | undefined => {
    let v = k[p];
    if (p === "ring" && v === 0) v = undefined;
    if (p === "fill" && v === undefined && k.ring !== undefined) v = k.ring === 0 ? 1 : 0;
    if (v !== undefined) return typeof v === "function" ? v(f) : v;
    if (k.on && (p === "x" || p === "y" || k.all)) return k.on(f)[p];
    return undefined;
  };
  const by = Object.fromEntries(names.map((p) => [p, sorted.filter((k) => goal(k, p, k.at) !== undefined)])) as Record<keyof Dot, DotKey[]>;
  if (!init.ring && by.ring[0]) init.ring = goal(by.ring[0], "ring", by.ring[0].at)!;
  const froms = new Map<string, number>();
  const from = (p: keyof Dot, i: number): number => {
    const id = `${p}${i}`;
    let v = froms.get(id);
    if (v === undefined) { v = value(p, i - 1, by[p][i]!.at); froms.set(id, v); }
    return v;
  };
  const value = (p: keyof Dot, i: number, f: number): number => {
    while (i >= 0 && f < by[p][i]!.at) i--;
    if (i < 0) return init[p];
    const k = by[p][i]!, t = ease(k.ease ?? "soft", f, k.at, k.len);
    let v = mix(from(p, i), goal(k, p, f)!, t);
    if (k.arc && t < 1 && (p === "x" || p === "y")) {
      const q = p === "x" ? "y" : "x", j = by[q].indexOf(k);
      const d = goal(k, p, f)! - from(p, i), e = j < 0 ? 0 : goal(k, q, f)! - from(q, j), n = Math.hypot(d, e) || 1;
      v += Math.sin(Math.PI * t) * k.arc * (p === "x" ? e / n : -e / n);
    }
    return v;
  };
  return (f) => Object.fromEntries(names.map((p) => [p, value(p, by[p].length - 1, f)])) as Dot;
};
/** Keys: the dot stands on tiptoe to look, its foot stays where it is. `y` is its centre at rest, down again after `hold` frames. */
export const tiptoe = (at: number, r: number, y: number, hold = 16): DotKey[] => [
  { at, len: 10, ease: "hand", sy: 1.13, sx: 0.95, y: y - r * 0.13 },
  { at: at + hold, len: 8, ease: "hand", sy: 1, sx: 1, y },
];
/** Keys: the dot ducks for six frames and lets go at `at`: before it jumps, throws or sends something. */
export const crouch = (at: number, r: number, y: number): DotKey[] => [
  { at: at - 6, len: 6, ease: "hand", sy: 0.88, sx: 1.06, y: y + r * 0.06 },
  { at, len: 5, sy: 1, sx: 1, y },
];
/** A family of dots: name0, name1 ... */
export const many = (name: string, n: number, make: (i: number) => DotFn): Record<string, DotFn> => Object.fromEntries(Array.from({ length: n }, (_, i) => [name + i, make(i)]));
/** One dot becomes many: they start inside `from`, unseen, and go to their places one after another. More keys per dot with `then`. */
export const split = (name: string, places: P[], o: { at: number; from: DotFn; step?: number; len?: number; r?: number; arc?: number; ease?: Ease; then?: (i: number) => DotKey[]; look?: Partial<Dot> }) =>
  many(name, places.length, (i) => {
    const at = o.at + i * (o.step ?? 2), a = o.from(at);
    return dot({ x: a.x, y: a.y, r: 0, ...o.look }, [
      { at, len: 6, r: o.r ?? 14 },
      { at, len: o.len ?? 18, ease: o.ease ?? "glide", arc: o.arc, x: places[i]!.x, y: places[i]!.y },
      ...(o.then?.(i) ?? []),
    ]);
  });
/** Keys that send a dot of a family into another dot, where it is gone. Give the receiver a small growth on the same frames. */
export const gather = (i: number, o: { at: number; into: DotFn; step?: number; len?: number; arc?: number }): DotKey[] => {
  const at = o.at + i * (o.step ?? 2), len = o.len ?? 12;
  return [{ at, len, ease: "hand", on: o.into, arc: o.arc }, { at: at + len - 1, len: 1, r: 0, ease: "even" }];
};
/** Places on a circle, clockwise from `start` degrees (0 is right, -90 is up). */
export const ringOf = (n: number, x: number, y: number, r: number, start = -90): P[] => Array.from({ length: n }, (_, i) => turn(x, y, r, start + (360 * i) / n));
/** Places in a row round x. */
export const row = (n: number, x: number, y: number, gap: number): P[] => Array.from({ length: n }, (_, i) => ({ x: x + (i - (n - 1) / 2) * gap, y }));
const turn = (x: number, y: number, r: number, deg: number): P => ({ x: x + r * Math.cos((deg * TAU) / 360), y: y + r * Math.sin((deg * TAU) / 360) });

// ---------------------------------------------------------------- lines
/** Any list of points as an even line. */
export const polyline = (pts: Pair[]): Path => {
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  const all = at[at.length - 1]!;
  let k = 1;
  return Array.from({ length: N }, (_, i) => {
    const s = (all * i) / (N - 1);
    while (k < pts.length - 1 && at[k]! < s) k++;
    const a = pts[k - 1]!, b = pts[k] ?? a, d = at[k]! - at[k - 1]!, t = d > 0 ? clamp((s - at[k - 1]!) / d) : 0;
    return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  });
};
export const line = (a: Pair, b: Pair): Path => polyline([a, b]);
/** Part of a circle or an oval, from and to in degrees, clockwise when `to` is larger. */
export const arc = (x: number, y: number, r: number, from: number, to: number, ry = r): Path =>
  polyline(Array.from({ length: 721 }, (_, i) => { const a = (mix(from, to, i / 720) * TAU) / 360; return [x + r * Math.cos(a), y + ry * Math.sin(a)] as const; }));
/** Full circle that begins and ends at `start` degrees. */
export const circle = (x: number, y: number, r: number, start = -90, ry = r): Path => arc(x, y, r, start, start + 360, ry);
/** A soft curve through the given points, however unevenly they lie: no dents, no loops between them. */
export const spline = (pts: Pair[]): Path => {
  const n = pts.length, out: Pair[] = [];
  const far = (a: Pair, b: Pair): Pair => [2 * a[0] - b[0], 2 * a[1] - b[1]];
  const all = [far(pts[0]!, pts[1]!), ...pts, far(pts[n - 1]!, pts[n - 2]!)];
  for (let i = 1; i < n; i++) {
    const p = [all[i - 1]!, all[i]!, all[i + 1]!, all[i + 2]!], t = [0];
    for (let k = 1; k < 4; k++) t.push(t[k - 1]! + Math.max(1e-3, Math.sqrt(Math.hypot(p[k]![0] - p[k - 1]![0], p[k]![1] - p[k - 1]![1]))));
    const go = (a: Pair, b: Pair, ta: number, tb: number, u: number): Pair => { const q = (u - ta) / (tb - ta); return [mix(a[0], b[0], q), mix(a[1], b[1], q)]; };
    for (let k = 0; k < 60; k++) {
      const u = mix(t[1]!, t[2]!, k / 60);
      const a1 = go(p[0]!, p[1]!, t[0]!, t[1]!, u), a2 = go(p[1]!, p[2]!, t[1]!, t[2]!, u), a3 = go(p[2]!, p[3]!, t[2]!, t[3]!, u);
      out.push(go(go(a1, a2, t[0]!, t[2]!, u), go(a2, a3, t[1]!, t[3]!, u), t[1]!, t[2]!, u));
    }
  }
  return polyline([...out, pts[n - 1]!]);
};
/** A wave from a to b with `n` full swings, still at both ends. */
export const wave = (a: Pair, b: Pair, height: number, n = 3, phase = 0): Path => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  return polyline(Array.from({ length: 601 }, (_, i) => {
    const t = i / 600, h = height * Math.sin(TAU * n * t + phase) * Math.sin(Math.PI * t) ** 0.7;
    return [a[0] + dx * t - (dy / d) * h, a[1] + dy * t + (dx / d) * h] as const;
  }));
};
/** A straight run with one loop of radius r at the point t of the way; the loop lies above the line. */
export const loop = (a: Pair, b: Pair, r: number, t = 0.5): Path => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
  const w = Math.min(r * 2.6, d * Math.min(t, 1 - t));
  return polyline(Array.from({ length: 1201 }, (_, i) => {
    const s = (i / 1200) * d, q = clamp((s - (t * d - w)) / (2 * w)), k = q * q * (3 - 2 * q), g = TAU * k;
    const along = s + r * Math.sin(g) * (q > 0 && q < 1 ? 1.35 : 0), up = r * (1 - Math.cos(g));
    return [a[0] + ux * along + uy * up, a[1] + uy * along - ux * up] as const;
  }));
};
/** Several lines one after another as one. */
export const join = (...paths: Path[]): Path => polyline(paths.flat());
/** The points of an svg path that uses M, L, H, V, C, Q, A or Z, absolute or relative. */
export const fromD = (d: string): Path => {
  const out: Pair[] = [];
  let x = 0, y = 0, sx = 0, sy = 0;
  const go = (n: number, at: (t: number) => Pair) => { for (let i = 1; i <= n; i++) out.push(at(i / n)); [x, y] = out[out.length - 1] as [number, number]; };
  const straight = (X: number, Y: number) => { const a = x, b = y; go(1, (t) => [mix(a, X, t), mix(b, Y, t)]); };
  const NEED: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, A: 7, Z: 0 };
  for (const [, c = "", rest = ""] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const up = c.toUpperCase(), rel = c !== up, need = NEED[up];
    if (need === undefined) throw new Error(`fromD: "${c}" is not known, use M L H V C Q A Z`);
    const v = [...rest.matchAll(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi)].map((m) => Number(m[0]));
    if (!need) { straight(sx, sy); continue; }
    for (let i = 0; i + need <= v.length; i += need) {
      const q = v.slice(i, i + need), ox = rel ? x : 0, oy = rel ? y : 0, a = x, b = y;
      if (up === "M" && i === 0) { x = q[0]! + ox; y = q[1]! + oy; sx = x; sy = y; out.push([x, y]); }
      else if (up === "M" || up === "L") straight(q[0]! + ox, q[1]! + oy);
      else if (up === "H") straight(q[0]! + ox, y);
      else if (up === "V") straight(x, q[0]! + oy);
      else if (up === "Q") go(60, (t) => [0, 1].map((n) => { const o = n ? oy : ox, s = n ? b : a; return (1 - t) ** 2 * s + 2 * t * (1 - t) * (q[n]! + o) + t * t * (q[n + 2]! + o); }) as unknown as Pair);
      else if (up === "C") go(60, (t) => [0, 1].map((n) => { const o = n ? oy : ox, s = n ? b : a; return (1 - t) ** 3 * s + 3 * t * (1 - t) ** 2 * (q[n]! + o) + 3 * t * t * (1 - t) * (q[n + 2]! + o) + t ** 3 * (q[n + 4]! + o); }) as unknown as Pair);
      else {
        const X = q[5]! + ox, Y = q[6]! + oy, r0 = Math.max(q[0]!, Math.hypot(X - a, Y - b) / 2), dx = X - a, dy = Y - b, l = Math.hypot(dx, dy) || 1;
        const h = Math.sqrt(Math.max(0, r0 * r0 - (l * l) / 4)) * (q[3] === q[4] ? -1 : 1), cx = (a + X) / 2 - (dy / l) * h, cy = (b + Y) / 2 + (dx / l) * h;
        const g0 = Math.atan2(b - cy, a - cx);
        let g1 = Math.atan2(Y - cy, X - cx);
        if (q[4] && g1 < g0) g1 += TAU;
        if (!q[4] && g1 > g0) g1 -= TAU;
        go(90, (t) => [cx + r0 * Math.cos(mix(g0, g1, t)), cy + r0 * Math.sin(mix(g0, g1, t))]);
      }
    }
  }
  return polyline(out);
};
export const lengthOf = (p: Path) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1]![0], q[1] - p[i - 1]![1]) : 0), 0);
export const reverse = (p: Path): Path => [...p].reverse();
/** Move, turn (degrees, round cx, cy) and scale a line. */
export const place = (p: Path, o: { dx?: number; dy?: number; rot?: number; s?: number; cx?: number; cy?: number }): Path => {
  const a = ((o.rot ?? 0) * TAU) / 360, s = o.s ?? 1, cx = o.cx ?? 0, cy = o.cy ?? 0, c = Math.cos(a) * s, n = Math.sin(a) * s;
  return p.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * n + (o.dx ?? 0), cy + (x - cx) * n + (y - cy) * c + (o.dy ?? 0)]);
};
/** Point by point from A to B. Good for lines of a similar kind; a line that becomes a circle should `curl`. */
export const morph = (a: Path, b: Path, t: number): Path => (t <= 0 ? a : t >= 1 ? b : a.map((p, i) => [mix(p[0], b[i]![0], t), mix(p[1], b[i]![1], t)]));
const headings = (p: Path) => {
  const h: number[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    let a = Math.atan2(p[i + 1]![1] - p[i]![1], p[i + 1]![0] - p[i]![0]);
    if (i) { while (a - h[i - 1]! > Math.PI) a -= TAU; while (a - h[i - 1]! < -Math.PI) a += TAU; }
    h.push(a);
  }
  return h;
};
/** Bends A into B like a wire: every piece turns, nothing shrinks through the middle. `hold` is the point of the line (0 to 1) that leads the way. */
export const curl = (a: Path, b: Path, t: number, hold = 0.5): Path => {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const ha = headings(a), hb = headings(b), mid = Math.round(hold * (N - 2));
  const off = Math.round((ha[mid]! - hb[mid]!) / TAU) * TAU;
  const step = mix(lengthOf(a), lengthOf(b), t) / (N - 1);
  const p: Path = [[0, 0]];
  for (let i = 0; i < N - 1; i++) { const h = mix(ha[i]!, hb[i]! + off, t); p.push([p[i]![0] + step * Math.cos(h), p[i]![1] + step * Math.sin(h)]); }
  const k = Math.round(hold * (N - 1)), dx = mix(a[k]![0], b[k]![0], t) - p[k]![0], dy = mix(a[k]![1], b[k]![1], t) - p[k]![1];
  return p.map(([x, y]) => [x + dx, y + dy]);
};
/** Point t (0 to 1) of a line: place, direction in degrees, and the normal, which points up on a line that runs to the right. */
export const onPath = (p: Path, t: number) => {
  if (p.length !== N) p = polyline(p);
  const s = clamp(t) * (N - 1), i = Math.min(N - 2, Math.floor(s)), a = p[i]!, b = p[i + 1]!;
  const lo = p[Math.max(0, i - 1)]!, hi = p[Math.min(N - 1, i + 2)]!, d = Math.hypot(hi[0] - lo[0], hi[1] - lo[1]) || 1, ux = (hi[0] - lo[0]) / d, uy = (hi[1] - lo[1]) / d;
  return { x: mix(a[0], b[0], s - i), y: mix(a[1], b[1], s - i), a: (Math.atan2(uy, ux) * 360) / TAU, nx: uy, ny: -ux };
};
/** Centre of a dot of radius r that lies on the line instead of being pierced by it. `side` -1 hangs it below. */
export const ride = (p: Path, t: number, r: number, w = 8, side = 1): P => { const q = onPath(p, t), d = (r + w / 2) * side; return { x: q.x + q.nx * d, y: q.y + q.ny * d }; };
/** Which t of a line lies over the given x, for a line that runs from left to right. */
export const atX = (p: Path, x: number) => {
  let a = 0, b = 1;
  for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (onPath(p, m).x < x) a = m; else b = m; }
  return (a + b) / 2;
};
/** How far apart the centres of two dots are along a floor when they touch. */
export const touching = (r1: number, r2: number) => 2 * Math.sqrt(r1 * r2);
/** Keeps a value moving from key to key: [frame it starts, frames it takes, value]. For a dot's place on a line, a gap, a radius. */
export const steps = (start: number, keys: [at: number, len: number, to: number, ease?: Ease][]): Fn<number> => (f) => {
  let v = start;
  for (let i = 0; i < keys.length; i++) {
    const [at, len, to, e] = keys[i]!;
    if (f < at) break;
    const next = keys[i + 1]?.[0] ?? Infinity;
    v = mix(v, to, ease(e ?? "glide", Math.min(f, next), at, len));
  }
  return v;
};
/** A dot that travels on a wire, also while the wire itself moves: `{ at: 60, on: along(wires.road, steps(0, [[60, 40, 1, "hand"]]), 24) }`. r null puts it on the line itself. */
export const along = (w: WireFn, t: Fn<number>, r: number | null = null, side = 1): Fn<P> => (f) => {
  const q = w(f);
  return r === null ? onPath(q.path, t(f)) : ride(q.path, t(f), r, q.w, side);
};

export type Wire = { path: Path; tail: number; head: number; w: number; o: number; accent: number; tone: number; cap: "round" | "butt" };
export type WireFn = Fn<Wire>;
export type WireKey = { at: number; len?: number; ease?: Ease; to?: Path | Fn<Path>; how?: "morph" | "curl"; hold?: number; w?: number; o?: number; accent?: number; tone?: number };
/** One line for the whole film. `draw` is a list of [from frame, to frame, tail, head]: where both ends of the visible part stand at the end of that time.
 *  [[0, 30, 0, 1]] draws it, a later [90, 110, 1, 1] takes it away from the back, [90, 110, 0, 0] pulls it in again. `begin` is the point it grows from, 0 without it. */
export const wire = (start: Path | Fn<Path>, keys: WireKey[] = [], o: { draw?: [number, number, number, number][]; begin?: number; w?: number; o?: number; accent?: number; tone?: number; pen?: Ease; cap?: "round" | "butt" } = {}): WireFn => {
  const sorted = [...keys].sort((a, b) => a.at - b.at);
  const at = (p: Path | Fn<Path>, f: number) => { const q = typeof p === "function" ? p(f) : p; return q.length === N ? q : polyline(q); };
  const shape = sorted.filter((k) => k.to), froms = new Map<number, Path>();
  const path = (i: number, f: number): Path => {
    while (i >= 0 && f < shape[i]!.at) i--;
    if (i < 0) return at(start, f);
    const k = shape[i]!, t = ease(k.ease ?? "glide", f, k.at, k.len);
    if (t === 1 && f >= k.at + (k.len ?? LEN[k.ease ?? "glide"])) return at(k.to!, f);
    if (!froms.has(i)) froms.set(i, path(i - 1, k.at));
    return k.how === "curl" ? curl(froms.get(i)!, at(k.to!, f), t, k.hold) : t > 1 ? froms.get(i)!.map((p, n) => { const q = at(k.to!, f)[n]!; return [mix(p[0], q[0], t), mix(p[1], q[1], t)]; }) : morph(froms.get(i)!, at(k.to!, f), t);
  };
  const num = (name: "w" | "o" | "accent" | "tone", first: number) => steps(first, sorted.filter((k) => k[name] !== undefined).map((k) => [k.at, k.len ?? LEN[k.ease ?? "glide"], k[name]!, k.ease] as [number, number, number, Ease?]));
  const w = num("w", o.w ?? 8), op = num("o", o.o ?? 1), ac = num("accent", o.accent ?? 0), tone = num("tone", o.tone ?? 0);
  return (f) => {
    let tail = o.draw ? o.begin ?? 0 : 0, head = o.draw ? o.begin ?? 0 : 1;
    for (const [a, b, t, h] of o.draw ?? []) {
      if (f < a) break;
      const q = ease(o.pen ?? "pen", f, a, b - a);
      tail = mix(tail, t, q); head = mix(head, h, q);
    }
    return { path: path(shape.length - 1, f), tail, head, w: w(f), o: op(f), accent: ac(f), tone: tone(f), cap: o.cap ?? "round" };
  };
};
/** The line that holds two dots together; it ends `gap` pixels before their edges. Use it as the path of a wire. */
export const between = (a: DotFn, b: DotFn, gap = 0): Fn<Path> => (f) => {
  const p = a(f), q = b(f), d = Math.hypot(q.x - p.x, q.y - p.y) || 1, ux = (q.x - p.x) / d, uy = (q.y - p.y) / d;
  const m = Math.max(0, (p.r + q.r + 2 * gap - d) / 2), ra = p.r + gap - m, rb = q.r + gap - m;
  return line([p.x + ux * ra, p.y + uy * ra], [q.x - ux * rb, q.y - uy * rb]);
};
/** A thread that hangs between two points, `drop` pixels deep in the middle. */
export const sag = (a: Pair, b: Pair, drop: number): Path => polyline(Array.from({ length: 121 }, (_, i) => { const t = i / 120; return [mix(a[0], b[0], t), mix(a[1], b[1], t) + drop * 4 * t * (1 - t)] as const; }));
/** A thread or shelf between two points at height y that gives under every weight on it, wherever it lies, and comes back when it is taken away.
 *  `loads`: where each one is and how heavy (0 to 1) at every frame; `press(from, to)` makes a weight that lands and leaves. `from`, `to` and `y` are numbers, not points. `path` goes into a `wire`, `on(f, x, r)` is the centre of a dot of radius r that lies on it at x. */
export const shelf = (o: { from: number; to: number; y: number; give?: number; w?: number; loads: { x: number | Fn<number>; w: Fn<number> }[] }) => {
  const L = o.from, R = o.to, y = (f: number, x: number) => o.loads.reduce((s, q) => {
    const a = clamp(typeof q.x === "function" ? q.x(f) : q.x, L + 1, R - 1), h = clamp(x < a ? (x - L) / (a - L) : (R - x) / (R - a));
    return s + (o.give ?? 46) * q.w(f) * ((4 * (a - L) * (R - a)) / (R - L) ** 2) * Math.sin((Math.PI / 2) * h);
  }, o.y);
  return {
    y,
    path: (f: number): Path => polyline(Array.from({ length: 121 }, (_, i) => { const x = mix(L, R, i / 120); return [x, y(f, x)] as const; })),
    on: (f: number, x: number, r: number): P => ({ x, y: y(f, x) - r - (o.w ?? 8) / 2 }),
  };
};
/** A weight that lands at `from`, swings once, and is gone at `to`. */
export const press = (from: number, to = Infinity, w = 1): Fn<number> => {
  const on = (f: number, at: number) => (f < at ? 0 : 1 - Math.exp(-(f - at) / 5) * Math.cos((Math.PI * (f - at)) / 6));
  return (f) => w * (on(f, from) - on(f, to));
};
/** The line answers a touch at frame `at`: it is pushed `amp` pixels along its normal at the point `where` and swings out. Still after about 24 frames. */
export const pluck = (p: Path, f: number, at: number, amp = 26, where = 0.5, period = 7): Path => {
  const u = f - at;
  if (u <= 0 || u > 40) return p;
  const k = amp * Math.sin((TAU * u) / period) * Math.exp(-u / 7) * (1 - lin(u, 28, 40));
  return p.map(([x, y], i) => {
    const t = i / (N - 1), s = t < where ? t / where : (1 - t) / (1 - where || 1), q = onPath(p, t), h = k * Math.sin((Math.PI / 2) * clamp(s));
    return [x - q.nx * h, y - q.ny * h];
  });
};
/** A place where the line is pushed aside by a dot that presses on it: a soft dent of depth `amp`, `wide` across (part of the length). */
export const dent = (p: Path, where: number, amp: number, wide = 0.3): Path => p.map(([x, y], i) => {
  const d = Math.abs(i / (N - 1) - where) / wide, q = onPath(p, i / (N - 1)), h = d < 1 ? amp * (0.5 + 0.5 * Math.cos(Math.PI * d)) : 0;
  return [x + q.nx * h, y + q.ny * h];
});

/** A touch at `where` that runs away along the line to both sides, as on water: `speed` is the part of the length per frame, `wide` the length of the wave, both as parts of the line. */
export const ripple = (p: Path, f: number, at: number, amp = 26, where = 0.5, o: { speed?: number; wide?: number; calm?: number } = {}): Path => {
  const u = f - at, speed = o.speed ?? 0.022, wide = o.wide ?? 0.09, calm = o.calm ?? 12;
  if (u <= 0 || u > calm * 5) return p;
  const k = amp * Math.exp(-u / calm) * (1 - lin(u, calm * 3.5, calm * 5)) * lin(u, 0, 2);
  return p.map(([x, y], i) => {
    const e = wide * 0.4, d = Math.hypot(i / (N - 1) - where, e) - e, front = speed * u;      // rounded at the source, or the line has a crease there
    if (d > front + wide) return [x, y];
    const q = onPath(p, i / (N - 1)), edge = clamp((front + wide - d) / wide), h = k * edge * edge * (3 - 2 * edge) * Math.cos((TAU * (d - front)) / (2 * wide));
    return [x - q.nx * h, y - q.ny * h];
  });
};
/** Something hits the line at one place: a dent as deep as `amp` that swings out within about 20 frames, the rest of the line stays still. For long lines and walls, where `pluck` would bend everything a little. */
export const knock = (p: Path, f: number, at: number, amp = 40, where = 0.5, wide = 0.14, period = 8): Path => {
  const u = f - at;
  return u <= 0 || u > 26 ? p : dent(p, where, amp * Math.sin((TAU * u) / period) * Math.exp(-u / 6) * (1 - lin(u, 18, 26)), wide);
};

// ---------------------------------------------------------------- forces
export type Motion = Fn<P> & { hits: number[]; end: number };
const motion = (fn: Fn<P>, hits: number[], end: number): Motion => Object.assign(fn, { hits: hits.map(Math.round), end: Math.round(end) });
/** Falls to `y` (the centre at rest: floor minus radius) in `len` frames and bounces `n` times. `hits` are the contact frames, for the sounds. */
export const drop = (o: { at: number; from: P; y: number; len?: number; bounce?: number; n?: number; x?: number }): Motion => {
  const T = o.len ?? 14, h = o.y - o.from.y, e = o.bounce ?? 0.34, hits = [o.at + T];
  for (let i = 1; i <= (o.n ?? 2); i++) hits.push(hits[i - 1]! + 2 * T * e ** i);
  const end = hits[hits.length - 1]!;
  return motion((f) => {
    const x = o.x === undefined ? o.from.x : mix(o.from.x, o.x, lin(f, o.at, end));
    if (f <= o.at) return { x, y: o.from.y };
    if (f <= hits[0]!) return { x, y: o.from.y + h * ((f - o.at) / T) ** 2 };
    for (let i = 1; i < hits.length; i++) if (f < hits[i]!) { const t = (f - hits[i - 1]!) / (hits[i]! - hits[i - 1]!); return { x, y: o.y - h * e ** (2 * i) * 4 * t * (1 - t) }; }
    return { x, y: o.y };
  }, hits, end);
};
/** Jumps from place to place, `len` frames each, `h` pixels high (a list for leaps of different height), `rest` frames on every place. A place may be a function of the frame, for a line that moves. `hits` are the landings. */
export const hop = (places: (P | Fn<P>)[], o: { at: number; len?: number; h?: number | number[]; rest?: number }): Motion => {
  const len = o.len ?? 12, rest = o.rest ?? 0, one = len + rest;
  return motion((f) => {
    const s = clamp((f - o.at) / one, 0, places.length - 1), i = Math.min(places.length - 2, Math.floor(s)), t = clamp(((s - i) * one) / len);
    const get = (p: P | Fn<P>) => (typeof p === "function" ? p(f) : p), a = get(places[i]!), b = get(places[i + 1]!), h = Array.isArray(o.h) ? o.h[i] ?? 120 : o.h ?? 120;
    return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) - h * 4 * t * (1 - t) };
  }, places.slice(1).map((_, i) => o.at + i * one + len), o.at + (places.length - 1) * one - rest);
};
/** Round a centre at an even pace. `period` frames a turn, negative goes the other way. With `stop` it slows down over `ramp` frames and stands at `end` degrees. */
export const orbit = (o: { x: number | Fn<number>; y: number | Fn<number>; r: number | Fn<number>; ry?: number | Fn<number>; period: number; phase?: number; at?: number; stop?: number; ramp?: number; end?: number }): Fn<P & { deg: number }> => {
  const get = (v: number | Fn<number>, f: number) => (typeof v === "function" ? v(f) : v), ramp = o.ramp ?? 24, at = o.at;
  const gone = (f: number): number => {
    const up = at === undefined ? f : f < at ? 0 : f < at + ramp ? (f - at) ** 2 / (2 * ramp) : f - at - ramp / 2;
    if (o.stop === undefined || f < o.stop) return up;
    const u = Math.min(f - o.stop, ramp);
    return gone(o.stop - 1e-6) + u - (u * u) / (2 * ramp);
  };
  const phase = o.stop !== undefined && o.end !== undefined ? o.end - (360 * gone(o.stop + ramp)) / o.period : o.phase ?? -90;
  return (f) => { const deg = phase + (360 * gone(f)) / o.period, a = (deg * TAU) / 360, r = get(o.r, f); return { x: get(o.x, f) + r * Math.cos(a), y: get(o.y, f) + (o.ry === undefined ? r : get(o.ry, f)) * Math.sin(a), deg }; };
};
/** A weight on a thread. `angle` in degrees from hanging straight down; held until `at`, then it swings and calms. */
export const swing = (o: { x: number; y: number; length: number; angle: number; at: number; period?: number; calm?: number }): Fn<P & { deg: number }> => (f) => {
  const u = Math.max(0, f - o.at), deg = o.angle * Math.cos((TAU * u) / (o.period ?? 44)) * Math.exp(-u / (o.calm ?? 50)), a = (deg * TAU) / 360;
  return { x: o.x + o.length * Math.sin(a), y: o.y + o.length * Math.cos(a), deg };
};
/** 0 to 1 with weight: goes over by `over` (0.06 at most) and comes back. */
export const spring = (f: number, at: number, len = 16, over = 0.05) => {
  const t = (f - at) / len;
  if (t <= 0) return 0;
  const d = -Math.log(over), w = Math.PI;
  return t > 3 ? 1 : 1 - Math.exp(-d * t) * (Math.cos(w * t) + (d / w) * Math.sin(w * t));
};
/** Closed skin between two dots that part or meet, as an svg path; empty when they are further apart than `reach` times their radii. */
export const neck = (a: P & { r: number }, b: P & { r: number }, reach = 2.2): string => {
  const d = Math.hypot(b.x - a.x, b.y - a.y), max = (a.r + b.r) * reach;
  if (a.r < 1 || b.r < 1 || d >= max || d <= Math.abs(a.r - b.r) + 0.01) return "";
  const u1 = d < a.r + b.r ? Math.acos(clamp((a.r ** 2 + d * d - b.r ** 2) / (2 * a.r * d), -1, 1)) : 0, u2 = d < a.r + b.r ? Math.acos(clamp((b.r ** 2 + d * d - a.r ** 2) / (2 * b.r * d), -1, 1)) : 0;
  const g = Math.atan2(b.y - a.y, b.x - a.x), m = Math.acos(clamp((a.r - b.r) / d, -1, 1)), v = 0.5 * (1 - lin(d, a.r + b.r, max) * 0.72);
  const at = (p: P & { r: number }, q: number): [number, number] => [p.x + p.r * Math.cos(q), p.y + p.r * Math.sin(q)];
  const g1 = g + u1 + (m - u1) * v, g2 = g - u1 - (m - u1) * v, g3 = g + Math.PI - u2 - (Math.PI - u2 - m) * v, g4 = g - Math.PI + u2 + (Math.PI - u2 - m) * v;
  const [p1, p2, p3, p4] = [at(a, g1), at(a, g2), at(b, g3), at(b, g4)];
  const h = Math.min(v * 2.4, Math.hypot(p1[0] - p3[0], p1[1] - p3[1]) / (a.r + b.r)) * Math.min(1, (d * 2) / (a.r + b.r));
  const c = (p: [number, number], r: number, q: number) => `${p[0] + r * h * Math.cos(q)} ${p[1] + r * h * Math.sin(q)}`;
  return `M${p1.join(" ")}C${c(p1, a.r, g1 - Math.PI / 2)} ${c(p3, b.r, g3 + Math.PI / 2)} ${p3.join(" ")}L${p4.join(" ")}C${c(p4, b.r, g4 - Math.PI / 2)} ${c(p2, a.r, g2 + Math.PI / 2)} ${p2.join(" ")}Z`;
};

// ---------------------------------------------------------------- words
export type Say = {
  text: string;
  /** one frame per word, taken from the voice, or one frame for the whole sentence (words `step` apart) */
  at: number | number[];
  out: number;
  step?: number;
  x: number; y: number;
  align?: "c" | "l" | "r";
  kind?: "up" | "fade" | "cut" | "none";
  /** moves with the camera instead of standing on the frame */
  world?: boolean;
  /** the sentence is a thing that gets pushed: its offset from x, y at every frame, in the units it stands in (world or frame), and its tilt in degrees round the middle of its ink */
  move?: Fn<P & { rot?: number }>;
  /** 0 ink, 1 accent; 0 ink, 1 ground */
  accent?: number; tone?: number;
  /** letters not drawn, by index in the text, because a dot or a line plays them */
  hide?: number[];
  /** i and j drawn without their dot, by index in the text; a dot of the film lands there (`letterOf(...).tip`) */
  bare?: number[];
  /** the frame of every letter, by index in the text, instead of `at` per word; `spell` makes one */
  letters?: (index: number) => number;
  /** leading in em, 1.2 */
  lead?: number;
  /** a shape may touch this sentence on purpose */
  touch?: boolean;
  /** a scenic word that may leave the safe area */
  set?: boolean;
  exit?: number;
} & Partial<Style>;
/** Letters appear outwards from one of them, `step` frames apart: for a name that grows round a dot or a line that is already there. */
export const spell = (at: number, from = 0, step = 2) => (index: number) => at + Math.abs(index - from) * step;
/** Word frames of a voice track: `const w = cues(words)`, then `w(3)` is the list for line 3, `w(3, 1, 4)` its words 1 to 3. `early` frames before the voice. */
export const cues = (words: { start: number; line: number }[], early = 1) => (n: number, from = 0, to?: number): number[] => words.filter((q) => q.line === n).slice(from, to).map((q) => Math.max(0, Math.round(q.start * 30) - early));
/** One sentence. y is the first baseline, "\n" breaks the line. */
export const say = (text: string, o: Omit<Say, "text" | "x" | "y"> & { x?: number; y?: number }): Say => ({ x: 540, y: 560, ...o, text });
export type Row = { text: string; first: number; char: number; y: number; style: Style };
export const styleOf = (s: Say, type: Style): Style => ({ size: s.size ?? type.size, wght: s.wght ?? type.wght, wdth: s.wdth ?? type.wdth, italic: s.italic ?? type.italic, track: s.track ?? type.track, font: s.font ?? type.font, pairs: s.pairs ?? type.pairs });
export const rowsOf = (s: Say, type: Style): Row[] => {
  const style = styleOf(s, type);
  let first = 0, char = 0;
  return s.text.split("\n").map((text, i) => { const r = { text, first, char, y: s.y + i * style.size * (s.lead ?? 1.2), style }; first += text.split(" ").length; char += text.length + 1; return r; });
};
/** Ink box of a sentence. */
export const inkOf = (s: Say, type: Style) => {
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const r of rowsOf(s, type)) { const l = layout(r.text, r.style), x = startX(l, s.x, s.align ?? "c"); b.x0 = Math.min(b.x0, x + l.x0); b.x1 = Math.max(b.x1, x + l.x1); b.y0 = Math.min(b.y0, r.y + l.top); b.y1 = Math.max(b.y1, r.y + l.bottom); }
  return b;
};
/** Where one letter stands: ink box, and for i, j and the full stop the round dot in it, so that a dot of the film can land there. */
export const letterOf = (s: Say, type: Style, index: number) => {
  const r = rowsOf(s, type).find((q) => index >= q.char && index < q.char + q.text.length);
  const l = r && layout(r.text, r.style), g = l?.glyphs.find((q) => q.i === index - (r?.char ?? 0));
  if (!r || !l || !g) throw new Error(`letterOf: no letter ${index} in "${s.text}"`);
  const x = startX(l, s.x, s.align ?? "c"), box = { x0: x + g.x0, x1: x + g.x1, y0: r.y + g.y0, y1: r.y + g.y1 };
  let tip = { x: (box.x0 + box.x1) / 2, y: box.y1 - (box.x1 - box.x0) / 2, r: (box.x1 - box.x0) / 2 };
  if (g.ch === "i" || g.ch === "j") {
    const bodies = g.d.split("Z").filter(Boolean).map((d) => { const v = [...d.matchAll(/-?\d+\.?\d*/g)].map(Number); const xs = v.filter((_, i) => i % 2 === 0), ys = v.filter((_, i) => i % 2); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; });
    const t = bodies.reduce((a, b) => (b.y0 < a.y0 ? b : a));
    tip = { x: x + g.x + (t.x0 + t.x1) / 2, y: r.y + (t.y0 + t.y1) / 2, r: (t.y1 - t.y0) / 2 };
  }
  return { ...box, tip };
};
/** The two dots of a colon in a sentence, so that two dots of the film can be it (hide the letter). */
export const colonOf = (s: Say, type: Style, index: number) => { const b = letterOf(s, type, index), r = (b.x1 - b.x0) / 2, x = (b.x0 + b.x1) / 2; return { r, up: { x, y: b.y0 + r }, low: { x, y: b.y1 - r } }; };
/** Name, address and offer for the last scene, one after another. The three stand still once they are there. */
export const lockup = (o: { at: number; end: number; name?: string; address?: string; offer?: string; x?: number; y?: number; size?: number; small?: number; steps?: [number, number]; hide?: number[]; bare?: number[]; letters?: Say["letters"]; nameOnly?: Partial<Say>; addressAt?: number[]; offerAt?: number[]; align?: "c" | "l" }): Say[] => {
  const x = o.x ?? 540, y = o.y ?? 830, size = o.size ?? 168, small = o.small ?? 64, [a, b] = o.steps ?? [22, 44];
  return [
    { text: o.name ?? "Mailinfra", at: o.at, out: o.end, exit: 0, x, y, size, wght: 600, track: -0.035, align: o.align, hide: o.hide, bare: o.bare, letters: o.letters, touch: true, ...o.nameOnly },
    ...(o.address === "" ? [] : [{ text: o.address ?? "Start free at mailinfra.co", at: o.addressAt ?? o.at + a, out: o.end, exit: 0, align: o.align, x, y: y + size * 0.95, size: small, step: 2 }]),
    ...(o.offer === "" ? [] : [{ text: o.offer ?? "Pay only when it works.", at: o.offerAt ?? o.at + b, out: o.end, exit: 0, align: o.align, x, y: y + size * 0.95 + small * 1.5, size: small, step: 2 }]),
  ];
};

// ---------------------------------------------------------------- grounds, camera, film
export type Side = "light" | "dark";
export type Flood = { at: number; to: Side; len?: number } & (
  | { /** a dot grows over the whole frame. The dot is hidden from `at` on and grows back at `back` */ how?: "open"; from: string | P; back?: number }
  | { /** the old ground shrinks into a dot of the film and is that dot from then on */ how: "close"; into: string }
  | { /** a line of the film grows thick to both sides until it is the ground. A line that is not straight must run past the frame at both ends. The new line appears by itself in the middle of the old one */ how: "swell"; line: string }
  | { /** a straight edge runs across. angle 0 moves to the right, 90 down */ how: "wipe"; angle?: number }
  | { /** the new ground lies on one side of a line that moves as you like: a point of it and its direction in degrees; the new ground is on its right hand. Until `until`; then the frame belongs to `then` */ how: "half"; edge: Fn<P & { a: number }>; until: number; then: Side; /** a line of the film that lies on the edge: it is drawn on the old side only, so the edge stays one clean line */ rim?: string; /** from and to frame: the edge is that line itself, with every bend and swing it makes. The line must run past the frame at both ends */ hug?: [number, number]; /** the new ground is only a band this wide along the line: a line that becomes a wall or a road. The far side stays straight, with `parallel` it follows the line */ thick?: Fn<number>; parallel?: boolean }
);
export type View = { x: number; y: number; s: number };
/** A camera that trails something softly: `lag` frames behind, `lead` frames ahead of it. */
export const follow = (target: Fn<P>, o: { lag?: number; lead?: number; s?: number | Fn<number>; dx?: number; dy?: number } = {}): Fn<View> => {
  const lag = o.lag ?? 6, n = Math.ceil(lag * 4), k = Array.from({ length: n }, (_, i) => (i + 1) * Math.exp((-2 * i) / lag)), all = k.reduce((a, b) => a + b, 0);
  return (f) => {
    let x = 0, y = 0;
    k.forEach((w, i) => { const p = target(Math.max(0, f - i + (o.lead ?? 0))); x += (p.x * w) / all; y += (p.y * w) / all; });
    return { x: x + (o.dx ?? 0), y: y + (o.dy ?? 0), s: typeof o.s === "function" ? o.s(f) : o.s ?? 1 };
  };
};
export type Tone = { ground: string; ink: string };
export type Film = {
  frames: number;
  /** the frame at which the last new words are in place; what moves later does not count */
  rest_from: number;
  light: Tone; dark: Tone; accent: string; start: Side;
  type: Style;
  floods?: Flood[];
  says: Say[];
  dots: Record<string, DotFn>;
  wires?: Record<string, WireFn>;
  /** pairs of dots with a skin between them while they are close: [name, name, reach] */
  skins?: [string, string, number?][];
  /** a dot that sits in another one and flies with it stretches like it: { inner: "outer" } */
  bound?: Record<string, string>;
  /** names that lie above the words and the other shapes, in order */
  front?: string[];
  camera?: Fn<View>;
  sounds?: Record<string, unknown>[];
  bed?: Record<string, unknown>[];
  /** the check stops complaining about these: [frame, frame, "why"] */
  allow?: [number, number, string][];
  fx_db?: number; bed_db?: number;
};
export const film = (o: Film): Film => o;
export const STILL: View = { x: 540, y: 960, s: 1 };
export const viewOf = (o: Film, f: number): View => o.camera?.(f) ?? STILL;
export const toScreen = (v: View, p: P): P => ({ x: 540 + (p.x - v.x) * v.s, y: 960 + (p.y - v.y) * v.s });
/** The world point that lies under a point of the frame: for a dot that has to land on a sentence while the camera stands somewhere else. */
export const toWorld = (v: View, p: P): P => ({ x: v.x + (p.x - 540) / v.s, y: v.y + (p.y - 960) / v.s });
/** Which ground lies under the frame, and the flood that is running. */
export const groundAt = (o: Film, f: number): { base: Side; flood?: Flood; t: number } => {
  let base = o.start;
  for (const q of [...(o.floods ?? [])].sort((a, b) => a.at - b.at)) {
    if (f < q.at) break;
    if (q.how === "half") { if (f < q.until) return { base, flood: q, t: 0 }; base = q.then; continue; }
    const len = q.len ?? 18;
    if (f < q.at + len) return { base, flood: q, t: (f - q.at) / len };
    base = q.to;
  }
  return { base, t: 0 };
};
/** A dot as it is drawn: hidden while a flood plays it, growing back afterwards. */
export const dotAt = (o: Film, name: string, f: number): Dot => {
  const d = o.dots[name]!(f);
  for (const q of o.floods ?? []) {
    if (q.how === "close" && q.into === name && f >= q.at && f < q.at + (q.len ?? 18)) return { ...d, r: 0 };
    if ((q.how ?? "open") === "open" && "from" in q && q.from === name && f >= q.at) return { ...d, r: q.back === undefined || f < q.back ? 0 : d.r * soft(f, q.back, 10) };
  }
  return d;
};
