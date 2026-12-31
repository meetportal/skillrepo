import { CURVES, Curve, clamp, leave, mix, soft, tint } from "./ease";
import { Row as TextLine, Style, layout, startX } from "./type";

export type XY = [number, number];
export type Box = [number, number, number, number]; // x, y, w, h in pixels
export type Point = [number, number] | [number, number, "straight"]; // "straight": the way to this point has no curve
type Timed = { at: number; len?: number; curve?: Curve };

export type Look = { ground: string; ink: string; quiet: string; accent: string; font?: Style["font"]; wght?: number; track?: number; [name: string]: string | number | undefined };
/** Which data the plot shows. Name only what changes. `follow` keeps the head of a line, or the top of a bar, at `hold` (parts of the plot, 0.5 0.5 is the middle, y counted from below). */
export type View = Timed & { x?: XY; y?: XY; plot?: Box; follow?: string; hold?: XY; span?: XY; only?: "x" | "y"; calm?: number };
/** Data value, word, and if it is not always there: [from frame, to frame]. The same value may stand twice with other frames. */
export type Word = [number, string] | [number, string, XY];
export type AxisSide = { words?: Word[]; line?: boolean; rules?: boolean; /** pixel x where the rules begin, so that they stop beside a bar */ from?: number; side?: "low" | "high"; free?: boolean };
export type Axis = { x?: AxisSide; y?: AxisSide; color?: string; size?: number; wght?: number; in?: number; out?: number; width?: number };
type Coloured = { color?: string; tints?: [string, number, number?][] };
type Life = { in?: number; out?: number };
export type Draw = Timed & { to: number };
export type Line = Coloured & { name: string; data: Point[]; curve?: "smooth" | "straight" | "step"; draw?: Draw[]; erase?: Draw[]; width?: number; past?: string; recent?: number; area?: string; floor?: "base" | "frame" | number; head?: number; headOn?: XY[]; dash?: number; out?: number };
export type Bar = Coloured & { name: string; x: number; v: number; base?: number; w: number; in?: number; len?: number; curve?: Curve; out?: number; show?: XY; over?: boolean; same?: string };
export type Turn = Timed & { of: string; to: { x?: number; v?: number; base?: number; w?: number } | { box: Box } | { door: number } | { path: XY[] } | { rule: Box } | { data: true } };
export type Dots = Coloured & Life & { name?: string; data?: Point[]; on?: string; xs?: number[]; r?: number; step?: number; frames?: number[]; ring?: number; over?: boolean; go?: (Timed & { x?: number; y?: number; r?: number })[] };
export type Range = Coloured & Life & { name?: string; data: [number, number, number][]; draw?: Draw[]; curve?: "smooth" | "straight" };
export type Note = Life & { on?: [string, number]; at?: XY; say: string; side?: "up" | "down" | "left" | "right"; reach?: number; size?: number; color?: string; align?: "l" | "c" | "r"; wght?: number; gap?: number; last?: number; set?: boolean };
export type Say = Life & {
  say: string; x?: number; y?: number; at?: XY; within?: string; over?: string; along?: string; from?: number; gap?: number;
  size: number; align?: "l" | "c" | "r"; font?: Style["font"]; wght?: number; track?: number; pairs?: Record<string, number>; lead?: number; rot?: number;
  color?: string; tints?: [string, number, number?][]; hi?: Record<string, string>; flip?: { by: string; color: string; /** pixels under the edge that keep the old colour: round letters reach a little below their baseline */ skip?: number };
  how?: "rise" | "fade" | "cut" | "wipe" | "drop"; words?: number[]; last?: number; set?: boolean; clip?: boolean; fixed?: boolean; note?: boolean; on?: string; go?: (Timed & { x?: number; y?: number; size?: number })[];
};
export type Counter = Life & { values: string[]; at: number[]; len?: number; x: number; y: number; size: number; align?: "l" | "c" | "r"; color?: string; wght?: number; source?: string; font?: Style["font"] };
export type Mark = Life & { color?: string; len?: number; behind?: boolean } & (
  | { kind: "rule"; from: XY; to: XY; width?: number; dash?: number }
  | { kind: "disc"; x: number; y: number; r: number }
  | { kind: "ring"; x: number; y: number; r: number; width?: number }
  | { kind: "box"; box: Box }
  | { kind: "span"; x: XY; full?: boolean }
  | { kind: "level"; y: number; width?: number; dash?: number });
export type Lens = Timed & { v: [number, number, number] };
export type Sound = { f: number; s: string; db?: number; note?: string; to?: string; len?: number; pan?: number; room?: number; line?: string; low?: string; high?: string; pitch?: number[] };
export type Film = {
  id: string; frames: number; look: Look; plot: Box; views: View[]; axis?: Axis; lines?: Line[]; bars?: Bar[]; turns?: Turn[]; dots?: Dots[]; ranges?: Range[]; notes?: Note[];
  says: Say[]; counters?: Counter[]; marks?: Mark[]; lens?: Lens[]; grounds?: [string, number, number?][]; rest_from: number;
  bed: { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number }[]; sounds: Sound[]; fx_db?: number; bed_db?: number;
};

const run = (f: number, k: Timed, len: number, curve: Curve = "glide") => (k.len === 0 ? (f >= k.at ? 1 : 0) : CURVES[k.curve ?? curve](f, k.at, k.len ?? len));
export const colorOf = (film: Film, c: string | undefined, other = "ink"): string => { const v = c ?? other; if (v.startsWith("#")) return v; const k = film.look[v]; if (typeof k !== "string") throw new Error(`no colour "${v}" in look; write a name of look or #rrggbb`); return k; };
export const tintAt = (film: Film, m: Coloured, f: number, other = "ink") => (m.tints ?? []).reduce((c, [to, at, len = 10]) => tint(c, colorOf(film, to), soft(f, at, len)), colorOf(film, m.color, other));
export const groundAt = (film: Film, f: number) => (film.grounds ?? []).reduce((c, [to, at, len = 18]) => tint(c, colorOf(film, to), len ? CURVES.hand(f, at, len) : f >= at ? 1 : 0), colorOf(film, "ground"));

// ---------------------------------------------------------------- lines
const slopes = new WeakMap<Point[], number[]>();
/** Slopes of a curve that never rises above or falls below its data: no peak that nobody measured. */
const slopeOf = (d: Point[]) => {
  const hit = slopes.get(d); if (hit) return hit;
  const n = d.length, s = d.slice(1).map((p, i) => (p[1] - d[i]![1]) / (p[0] - d[i]![0]));
  const m = d.map((_, i) => (i === 0 ? s[0] ?? 0 : i === n - 1 ? s[n - 2]! : s[i - 1]! * s[i]! <= 0 ? 0 : (2 * s[i - 1]! * s[i]!) / (s[i - 1]! + s[i]!)));
  slopes.set(d, m); return m;
};
/** The value of a line at x, as it is drawn. */
export const valueOf = (l: { data: Point[]; curve?: string }, x: number): number => {
  const d = l.data, n = d.length;
  if (x <= d[0]![0]) return d[0]![1];
  if (x >= d[n - 1]![0]) return d[n - 1]![1];
  let i = 0; while (d[i + 1]![0] < x) i++;
  const a = d[i]!, b = d[i + 1]!, h = b[0] - a[0], t = (x - a[0]) / h;
  if (l.curve === "step") return t >= 1 ? b[1] : a[1];
  if (l.curve === "straight" || b[2]) return mix(a[1], b[1], t);
  const m = slopeOf(d), m0 = a[2] ? 0 : m[i]!, m1 = d[i + 2]?.[2] ? 0 : m[i + 1]!;
  return (2 * t ** 3 - 3 * t ** 2 + 1) * a[1] + (t ** 3 - 2 * t ** 2 + t) * h * m0 + (-2 * t ** 3 + 3 * t ** 2) * b[1] + (t ** 3 - t ** 2) * h * m1;
};
const reach = (l: Line, keys: Draw[] | undefined, f: number) => (keys ?? []).reduce((x, k) => mix(x, k.to, run(f, k, 24, "even")), l.data[0]![0]);
/** x up to which a line is drawn. Without `draw` it is all there. */
export const drawnTo = (l: Line, f: number) => (l.draw ? reach(l, l.draw, f) : l.data[l.data.length - 1]![0]);
export const erasedTo = (l: Line, f: number) => reach(l, l.erase, f);
export const lineOf = (film: Film, name: string): Line => { const l = film.lines?.find((q) => q.name === name); if (!l) throw new Error(`no line called "${name}"; there are: ${(film.lines ?? []).map((q) => q.name).join(", ") || "none"}`); return l; };
/** Head of a line in data units. */
export const headData = (film: Film, f: number, name: string): XY => { const l = lineOf(film, name), x = drawnTo(l, f); return [x, valueOf(l, x)]; };

/** What a view can follow: the head of a line, or the top of a bar. */
export const topData = (film: Film, f: number, name: string): XY => { const b = film.bars?.find((q) => q.name === name); if (!b) return headData(film, f, name); const d = barData(film, f, b); return [d.x, d.base + d.v]; };

// ---------------------------------------------------------------- scale
export type Scale = { x: XY; y: XY; plot: Box; px: (x: number) => number; py: (y: number) => number };
const scales = new WeakMap<Film, Map<number, Scale>>();
export const scaleAt = (film: Film, f: number): Scale => {
  let c = scales.get(film); if (!c) scales.set(film, (c = new Map()));
  const hit = c.get(f); if (hit) return hit;
  let x: XY = [0, 10], y: XY = [0, 10], plot = film.plot;
  film.views.forEach((v, i) => {
    const t = i ? run(f, v, 26, "glide") : 1; if (t <= 0) return;
    if (v.x) x = [mix(x[0], v.x[0], t), mix(x[1], v.x[1], t)];
    if (v.y) y = [mix(y[0], v.y[0], t), mix(y[1], v.y[1], t)];
    if (v.plot) plot = plot.map((q, k) => mix(q, v.plot![k]!, t)) as Box;
    if (v.follow) {
      const n = v.calm ?? 6, hold = v.hold ?? [0.6, 0.5], span = v.span ?? [x[1] - x[0], y[1] - y[0]];
      let hx = 0, hy = 0, w = 0;
      for (let k = -n; k <= n; k++) { const h = topData(film, f + k, v.follow), q = n + 1 - Math.abs(k); hx += h[0] * q; hy += h[1] * q; w += q; }
      hx /= w; hy /= w;
      if (v.only !== "y") { const a = hx - hold[0] * span[0]; x = [mix(x[0], a, t), mix(x[1], a + span[0], t)]; }
      if (v.only !== "x") { const a = hy - hold[1] * span[1]; y = [mix(y[0], a, t), mix(y[1], a + span[1], t)]; }
    }
  });
  const s: Scale = { x, y, plot, px: (v) => plot[0] + ((v - x[0]) / (x[1] - x[0])) * plot[2], py: (v) => plot[1] + plot[3] - ((v - y[0]) / (y[1] - y[0])) * plot[3] };
  c.set(f, s); return s;
};
export const headOf = (film: Film, f: number, name: string): XY => { const s = scaleAt(film, f), h = headData(film, f, name); return [s.px(h[0]), s.py(h[1])]; };

/** n points at equal distances along a run of points. */
export const spaced = (p: XY[], n: number): XY[] => {
  const d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1]! + Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1]));
  const all = d[d.length - 1]!; let i = 0;
  return Array.from({ length: n }, (_, k) => { const g = (all * k) / (n - 1); while (i < p.length - 2 && d[i + 1]! < g) i++; const u = d[i + 1]! > d[i]! ? clamp((g - d[i]!) / (d[i + 1]! - d[i]!)) : 0; return [mix(p[i]![0], p[i + 1]![0], u), mix(p[i]![1], p[i + 1]![1], u)]; });
};
/** The drawn line in pixels, between data x `from` and `to` (default: what is drawn at f). Turns into rules and paths are in it. */
export const lineAt = (film: Film, f: number, name: string, from?: number, to?: number): XY[] => {
  const l = lineOf(film, name), s = scaleAt(film, f), d = l.data, a = Math.max(from ?? -Infinity, erasedTo(l, f)), b = Math.min(to ?? Infinity, drawnTo(l, f));
  if (b <= a) return [];
  const p: XY[] = [[s.px(a), s.py(valueOf(l, a))]];
  for (let i = 0; i < d.length - 1; i++) {
    const [x0, y0] = d[i]!, [x1, y1] = d[i + 1]!; if (x1 <= a || x0 >= b) continue;
    if (l.curve === "step") { p.push([s.px(Math.min(b, x1)), s.py(y0)]); if (x1 <= b) p.push([s.px(x1), s.py(y1)]); continue; }
    const n = l.curve === "straight" || d[i + 1]![2] ? 1 : 40;
    for (let k = 1; k <= n; k++) { const x = x0 + ((x1 - x0) * k) / n; if (x > a && x < b) p.push([s.px(x), s.py(valueOf(l, x))]); }
    if (b <= x1) p.push([s.px(b), s.py(valueOf(l, b))]);
  }
  const turns = (film.turns ?? []).filter((k) => k.of === name && f >= k.at);
  if (!turns.length) return p;
  const back = turns[turns.length - 1]!; if ("data" in back.to && run(f, back, 24, "hand") >= 1) return p;   // back in the data: every point counts again
  const N = 400, home = spaced(p, N); let q = home;
  for (const k of turns) { const t = run(f, k, 24, "hand"), goal = "data" in k.to ? home : "rule" in k.to ? spaced([[k.to.rule[0], k.to.rule[1]], [k.to.rule[2], k.to.rule[3]]], N) : "path" in k.to ? spaced(k.to.path, N) : null; if (!goal) throw new Error(`the line "${name}" can turn into { rule }, { path } or { data: true }`); q = q.map((c, i) => [mix(c[0], goal[i]![0], t), mix(c[1], goal[i]![1], t)]); }
  return q;
};

// ---------------------------------------------------------------- bars
export const barOf = (film: Film, name: string): Bar => { const b = film.bars?.find((q) => q.name === name); if (!b) throw new Error(`no bar called "${name}"; there are: ${(film.bars ?? []).map((q) => q.name).join(", ") || "none"}`); return b; };
/** A bar in data units at frame f: x is its middle. */
export const barData = (film: Film, f: number, b: Bar) => {
  const grow = b.in === undefined || b.len === 0 ? 1 : CURVES[b.curve ?? "soft"](f, b.in, b.len ?? 16);
  const back = b.out === undefined ? 1 : 1 - leave(f, b.out, 9);
  let d = { x: b.x, v: b.v, base: b.base ?? 0, w: b.w };
  for (const k of film.turns ?? []) if (k.of === b.name && f >= k.at) { const to = k.to as Partial<typeof d>; if (["x", "v", "base", "w"].some((n) => n in to)) { const t = run(f, k, 22); const w = mix(d.w, to.w ?? d.w, t);
    // when width and height change together the area goes evenly from one to the other: nothing swells on the way
    d = { x: mix(d.x, to.x ?? d.x, t), v: to.v !== undefined && to.w !== undefined ? mix(d.v * d.w, to.v * to.w, t) / w : mix(d.v, to.v ?? d.v, t), base: mix(d.base, to.base ?? d.base, t), w }; } }
  return { ...d, v: d.v * grow * back };
};
/** A bar in pixels: box, how far it stands open as a door, and whether it is on screen. */
export const barAt = (film: Film, f: number, name: string): { box: Box; door: number; seen: boolean } => {
  const b = barOf(film, name), s = scaleAt(film, f), d = barData(film, f, b), y0 = s.py(d.base), y1 = s.py(d.base + d.v), x0 = s.px(d.x - d.w / 2), x1 = s.px(d.x + d.w / 2);
  const home: Box = [x0, Math.min(y0, y1), x1 - x0, Math.abs(y0 - y1)]; let box = home, door = 0;
  for (const k of film.turns ?? []) if (k.of === name && f >= k.at) { const t = run(f, k, 22); if ("box" in k.to) { const g = k.to.box; box = box.map((v, i) => mix(v, g[i]!, t)) as Box; } else if ("data" in k.to) box = box.map((v, i) => mix(v, home[i]!, t)) as Box; else if ("door" in k.to) door = mix(door, k.to.door, t); }
  return { box, door, seen: (b.in === undefined || f >= b.in) && (!b.show || (f >= b.show[0] && f < b.show[1])) && (b.out === undefined || f < b.out + 9) && box[2] > 0.2 && box[3] > 0.2 };
};
/** A list of values as a row of bars named name0, name1, ... */
export const row = (name: string, values: number[], o: { x0?: number; step?: number; w?: number; at?: number; every?: number; len?: number; color?: string; colors?: Record<number, string>; out?: number } = {}): Bar[] =>
  values.map((v, i) => ({ name: `${name}${i}`, x: (o.x0 ?? 0) + i * (o.step ?? 1), v, w: o.w ?? 0.72, color: o.colors?.[i] ?? o.color, ...(o.at === undefined ? {} : { in: o.at + i * (o.every ?? 3), len: o.len ?? 14 }), ...(o.out === undefined ? {} : { out: o.out + i }) }));
/** Columns built of equal pieces, one piece for one thing: units("day", [1, 1, 2, 3], ...). `size` is [w, v] of a piece in data units, `gap` the space above it, `every` frames from column to column, `rise` from piece to piece. */
export const units = (name: string, counts: number[], o: { x0?: number; step?: number; base?: number; size: XY; gap: number; at: number; every?: number; rise?: number; len?: number; color?: string; out?: number }): Bar[] =>
  counts.flatMap((n, i) => Array.from({ length: n }, (_, k): Bar => ({ name: `${name}${i}-${k}`, x: (o.x0 ?? 0) + i * (o.step ?? 1), v: o.size[1], w: o.size[0], base: (o.base ?? 0) + k * (o.size[1] + o.gap), color: o.color, in: o.at + i * (o.every ?? 12) + k * (o.rise ?? 3), len: o.len ?? 9, ...(o.out === undefined ? {} : { out: o.out }) })));
/** Bars from all over the chart come together in one pile at x, each on top of the last, in the order of the list. Gives the turns. `base` is the foot of the pile, `every` frames from one to the next. */
export const pile = (bars: Bar[], o: { x: number; base?: number; at: number; every?: number; len?: number; gap?: number }): Turn[] => {
  let foot = o.base ?? 0;
  return bars.map((b, i): Turn => { const t: Turn = { at: o.at + i * (o.every ?? 2), of: b.name, to: { x: o.x, base: foot }, len: o.len ?? 14, curve: "glide" }; foot += b.v + (o.gap ?? 0); return t; });
};
/** A tower that is fed from its foot: every bar slides along its own base line to x and lifts what is already there, so the tower rises straight. Gives the turns; the first of the list ends on top. Equal heights. */
export const feed = (bars: Bar[], o: { x: number; base?: number; at: number; len?: number; slide?: number }): Turn[] => {
  const n = bars.length, len = o.len ?? 38, slide = o.slide ?? 10, v = bars[0]?.v ?? 1, foot = o.base ?? 0, end = o.at + slide + len;
  if (bars.some((b) => Math.abs(b.v - v) > 1e-6)) throw new Error("feed: the bars need the same v");
  const inside = (f: number) => n * CURVES.hand(f, o.at + slide, len);                  // how many are in at frame f
  return bars.flatMap((b, i): Turn[] => {
    let t = o.at + slide; while (t < end && inside(t) < i + 0.02) t += 0.05;
    const a = Math.ceil(t), stand = (f: number) => foot + Math.max(0, inside(f) - 1 - i) * v;
    return [{ at: t - slide, of: b.name, to: { x: o.x }, len: slide, curve: "glide" }, { at: a - 5, of: b.name, to: { base: stand(a) }, len: 5, curve: "glide" }, ...Array.from({ length: Math.max(0, end - a) }, (_, k): Turn => ({ at: a + k, of: b.name, to: { base: stand(a + k + 1) }, len: 1, curve: "even" }))];
  });
};
/** Range [from, to] in which the value v stands at pixel `px`, when one unit is `unit` pixels: for a view that rises with a bar. */
export const standAt = (film: Pick<Film, "plot">, v: number, px: number, unit: number): XY => { const from = v - (film.plot[1] + film.plot[3] - px) / unit; return [from, from + film.plot[3] / unit]; };
/** One bar cut into n equal pieces at frame `at`: same place, same sum. Send the pieces on with turns that keep v times w. Pieces: name-0 (lowest, or leftmost with way "upright") ... Put the returned bars in place of the old one. `now`: where the bar stands at that frame, if a turn has moved it. */
export const cut = (b: Bar, n: number, at: number, now: Partial<Pick<Bar, "x" | "v" | "base" | "w">> & { way?: "level" | "upright" } = {}): Bar[] => {
  const { way, ...place } = now, q = { ...b, ...place }, up = way === "upright", v = up ? q.v : q.v / n, w = up ? q.w / n : q.w;
  return [{ ...b, show: [b.show?.[0] ?? 0, at] }, ...Array.from({ length: n }, (_, i): Bar => ({ name: `${b.name}-${i}`, x: up ? q.x - q.w / 2 + w * (i + 0.5) : q.x, v, w, base: (q.base ?? 0) + (up ? 0 : v * i), color: b.tints?.length ? b.tints[b.tints.length - 1]![0] : b.color, over: b.over, show: [at, 1e9], same: b.name }))];
};

// ---------------------------------------------------------------- words
export const styleOf = (film: Film, s: { size: number; font?: Style["font"]; wght?: number; track?: number; pairs?: Record<string, number> }): Style => ({ size: s.size, font: s.font ?? film.look.font ?? "newsreader", wght: s.wght ?? film.look.wght ?? 500, track: s.track ?? (s.size > 110 ? (film.look.track ?? -0.028) : -0.008), pairs: s.pairs });
/** Size that makes a text as wide as `width` pixels, at most `max`. */
export const fit = (text: string, width: number, max: number, s: Omit<Style, "size"> = {}) => { const l = layout(text, { track: -0.028, ...s, size: 100 }); return Math.min(max, Math.floor((width / (l.x1 - l.x0)) * 1000) / 10); };
export type Spot = { x: number; y: number; size: number; seen: boolean; clip?: Box };
/** Where a text stands at f: the point its alignment refers to, on the baseline of the first line. */
export const spotOf = (film: Film, f: number, s: Say): Spot => {
  let x = s.x ?? 540, y = s.y ?? 820, size = s.size, seen = true, clip: Box | undefined;
  for (const k of s.go ?? []) { const t = run(f, k, 22); x = mix(x, k.x ?? x, t); y = mix(y, k.y ?? y, t); size = mix(size, k.size ?? size, t); }
  if (s.at) { const c = scaleAt(film, f); return { x: c.px(s.at[0]) + (s.x ?? 0), y: c.py(s.at[1]) + (s.y ?? 0), size, seen }; }
  if (s.within) { const b = barAt(film, f, s.within), [bx, by, bw, bh] = b.box; const ox = s.x ?? (s.align === "l" ? 28 : s.align === "r" ? -28 : bw / 2), oy = s.y ?? size; return { x: ox < 0 ? bx + bw + ox : bx + ox, y: oy < 0 ? by + bh + oy : by + oy, size, seen: b.seen, ...(s.clip ? { clip: b.box } : {}) }; }
  if (s.over) { const b = barAt(film, f, s.over), [bx, by, bw] = b.box; return { x: bx + bw / 2 + (s.x ?? 0), y: by - (s.gap ?? 22), size, seen: b.seen }; }
  return { x, y, size, seen, clip };
};
export type SetLine = { text: string; line: TextLine; x: number; y: number };
export const setLines = (film: Film, s: Say, p: Spot): SetLine[] => s.say.split("\n").map((text, i) => { const line = layout(text, styleOf(film, { ...s, size: p.size })); return { text, line, x: startX(line, p.x, s.align ?? "c"), y: p.y + i * p.size * (s.lead ?? 1.06) }; });
/** Glyphs on a line of the chart: place, angle, and the data x under each. */
export const alongOf = (film: Film, f: number, s: Say) => {
  const line = layout(s.say, styleOf(film, s)), l = lineOf(film, s.along!), sc = scaleAt(film, f), a = s.from ?? l.data[0]![0], p = lineAt(film, f, s.along!, a);
  if (p.length < 2) return [];
  const d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1]! + Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1]));
  const at = (g: number): XY => { let i = 0; while (i < p.length - 2 && d[i + 1]! < g) i++; const u = (g - d[i]!) / Math.max(1e-6, d[i + 1]! - d[i]!); return [mix(p[i]![0], p[i + 1]![0], u), mix(p[i]![1], p[i + 1]![1], u)]; };
  const wide = s.size * 0.45, off = s.gap ?? 20;
  return line.glyphs.map((g) => { const m = g.x + g.adv / 2 - line.x0, q = at(m), u = at(Math.max(0, m - wide)), v = at(m + wide), r = Math.atan2(v[1] - u[1], v[0] - u[0]); return { g, m, x: q[0] + Math.sin(r) * off, y: q[1] - Math.cos(r) * off, r, seen: m + g.adv * 0.4 <= d[d.length - 1]!, sc }; });
};
/** Ink box of a text in pixels, x0 y0 x1 y1, before the lens. */
export const inkBox = (film: Film, f: number, s: Say): Box => {
  if (s.along) { const g = alongOf(film, f, s); const c = g.flatMap((q) => { const w = q.g.adv / 2, C = Math.cos(q.r), S = Math.sin(q.r); return [[-w, q.g.y0], [w, q.g.y0], [w, q.g.y1], [-w, q.g.y1]].map(([x, y]) => [q.x + x! * C - y! * S, q.y + x! * S + y! * C]); }); return c.length ? [Math.min(...c.map((q) => q[0]!)), Math.min(...c.map((q) => q[1]!)), Math.max(...c.map((q) => q[0]!)), Math.max(...c.map((q) => q[1]!))] : [0, 0, 0, 0]; }
  const p = spotOf(film, f, s), r = setLines(film, s, p), b: Box = [Math.min(...r.map((q) => q.x + q.line.x0)), Math.min(...r.map((q) => q.y + q.line.top)), Math.max(...r.map((q) => q.x + q.line.x1)), Math.max(...r.map((q) => q.y + q.line.bottom))];
  if (!s.rot) return b;
  const a = (s.rot * Math.PI) / 180, c = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(([x, y]) => [p.x + (x! - p.x) * Math.cos(a) - (y! - p.y) * Math.sin(a), p.y + (x! - p.x) * Math.sin(a) + (y! - p.y) * Math.cos(a)]);
  return [Math.min(...c.map((q) => q[0]!)), Math.min(...c.map((q) => q[1]!)), Math.max(...c.map((q) => q[0]!)), Math.max(...c.map((q) => q[1]!))];
};
/** Place of a note: point of the data, end of the leader, and the word as a Say in pixels. */
export const noteAt = (film: Film, f: number, n: Note) => {
  const s = scaleAt(film, f), d: XY = n.at ?? [n.on![1], valueOf(lineOf(film, n.on![0]), n.on![1])], p: XY = [s.px(d[0]), s.py(d[1])], side = n.side ?? "up", r = n.reach ?? 120, g = n.gap ?? 26, size = n.size ?? 52;
  const u: XY = side === "up" ? [0, -1] : side === "down" ? [0, 1] : side === "left" ? [-1, 0] : [1, 0], a: XY = [p[0] + u[0] * g, p[1] + u[1] * g], b: XY = [p[0] + u[0] * r, p[1] + u[1] * r];
  const cap = layout("H", styleOf(film, { ...n, size })).cap, flat = side === "left" || side === "right", align = n.align ?? (side === "left" ? "r" : side === "right" ? "l" : "c");
  const lines = n.say.split("\n").length, y = side === "up" ? b[1] - 18 - (lines - 1) * size * 1.06 : side === "down" ? b[1] + 18 + cap : b[1] + cap / 2;
  const say: Say = { say: n.say, size, wght: n.wght, color: n.color, align, x: b[0] + (flat ? u[0] * 18 : align === "l" ? -2 : align === "r" ? 2 : 0), y, in: (n.in ?? 0) + 7, out: n.out, last: n.last, set: n.set };
  return { p, a, b, say };
};
/** How far a text is in (0 to 1) and out (1 to 0). `k` is the number of the word. */
export const lifeOf = (s: Life & { words?: number[]; how?: string }, f: number, k = 0) => { const at = s.words?.[k] ?? s.in; return { in: at === undefined ? 1 : s.how === "cut" ? (f >= at ? 1 : 0) : soft(f, at, 11), out: s.out === undefined ? 1 : 1 - leave(f, s.out - 6, 6) }; };
export const lensAt = (film: Film, f: number): [number, number, number] => (film.lens ?? []).reduce((v, k, i) => { const t = i || k.at > 0 ? run(f, k, 26) : 1; return v.map((q, n) => (n === 2 ? q * Math.pow(k.v[2] / q, t) : mix(q, k.v[n]!, t))) as [number, number, number]; }, [540, 960, 1] as [number, number, number]);
