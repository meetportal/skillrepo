// A film is a list of items. Everything here is pure: the same numbers feed the picture and the check.
import { clamp, Curve, CURVES, mix } from "./ease";
import { angleOf, arcPoints, bounds, Circle, dist, Line, P, polar, Shape } from "./geo";
import { Word } from "./letters";
import { Set as Type, setLine } from "./type";

export type Vars = Record<string, number>;
/** A value, or a value worked out from the moving numbers in `vars`. */
export type Live<T> = T | ((v: Vars, f: number) => T);
export type Tone = "line" | "ink" | "solid" | "accent" | "ground" | (string & {});
export type Key = { at: number; len?: number; curve?: Curve };
export type Move = Key & { x?: number; y?: number; rot?: number; s?: number };
export type Way = Key & { path?: P[]; arc?: [x: number, y: number, r: number, from: number, to: number]; arrive?: boolean };
type Common = { id: string; at?: number; len?: number; curve?: Curve; out?: { at: number; len?: number; how?: string }; move?: Move[]; along?: Way | Way[]; pivot?: P; with?: string; tone?: Tone; weight?: number; set?: boolean };
export type Item = Common & {
  line?: Live<Line>; over?: number; grow?: "start" | "mid" | "end"; trim?: Key & { over?: number };
  circle?: Live<Circle>; start?: number; compass?: boolean | "swing"; turn?: "left" | "right";
  arc?: Live<[number, number, number, number, number]>;
  path?: Live<Shape>;
  point?: Live<P>; size?: number;
  measure?: Live<[P, P]>; label?: string; off?: number;
  solid?: Live<Shape>; fill?: "grow" | "sweep" | "flood" | "rise" | "wipe" | "cut"; from?: P | number; to?: number; about?: P;
  say?: string; x?: number; y?: number; align?: "l" | "c" | "r"; how?: "rise" | "cut" | "wipe" | "trace"; font?: string; track?: number; lead?: number; beats?: number[]; rule?: boolean; last?: number;
  group?: true;
};
export type Look = { ground: string; line: string; ink: string; solid: string; accent?: string; font: string; hair?: number };
export type Film = {
  id: string; frames: number; look: Look; vars?: Record<string, (Key & { v: number })[]>; items: Item[];
  camera?: (Key & { v: [x: number, y: number, zoom: number] })[];
  /** Words made of solids, for the check: `ids` is how the ids of their parts begin. */
  reads?: { say: string; ids: string; from: number; to: number; set?: boolean }[];
  rest_from: number; grounds?: { at: number; len?: number; curve?: Curve; v: string }[];
  bed?: { from: number; to: number; chord: string[]; db?: number; fade?: number; fall?: number; bright?: number }[];
  sounds?: { f: number; s: string; note?: string; db?: number; len?: number; to?: string; pan?: number }[];
  pencil?: number | false; fx_db?: number; bed_db?: number;
};
export const KINDS = ["line", "circle", "arc", "path", "point", "measure", "solid", "say", "group"] as const;
export const kindOf = (i: Item) => KINDS.find((k) => i[k] !== undefined);

/** Matrix a b c d e f, as in SVG. */
export type Mat = [number, number, number, number, number, number];
export const mul = (p: Mat, q: Mat): Mat => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3], p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
export const put = (m: Mat, [x, y]: P): P => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
export const sizeOf = (m: Mat) => Math.hypot(m[0], m[1]);

const ease = (c: Curve | undefined, d: Curve, f: number, at: number, len: number) => (len <= 0 ? (f >= at ? 1 : 0) : CURVES[c ?? d](f, at, len));
const keyed = <K extends Key>(keys: K[], f: number, read: (k: K) => number[], curve: Curve, len: number): number[] => { let v = read(keys[0]!); keys.forEach((k, i) => { if (i === 0 && k.len === undefined) return; const t = ease(k.curve, curve, f, k.at, k.len ?? len); if (f >= k.at) v = v.map((q, j) => mix(q, read(k)[j]!, t)); }); return v; };
export const varsAt = (film: Film, f: number): Vars => Object.fromEntries(Object.entries(film.vars ?? {}).map(([k, l]) => [k, keyed(l, f, (q) => [q.v], "hand", 20)[0]!]));
export const cameraAt = (film: Film, f: number): [number, number, number] => (film.camera?.length ? keyed(film.camera, f, (k) => [k.v[0], k.v[1], Math.log(k.v[2])], "glide", 26) : [540, 960, 0]).map((v, i) => (i === 2 ? Math.exp(v) : v)) as [number, number, number];
export const live = <T,>(g: Live<T>, v: Vars, f: number): T => (typeof g === "function" ? (g as (v: Vars, f: number) => T)(v, f) : g);

/** Point at share t of a way. */
export const wayAt = (w: Way, t: number): P => { if (w.arc) { const [x, y, r, a, b] = w.arc; return polar(x, y, r, mix(a, b, t)); } const p = w.path ?? [[0, 0]], l = p.slice(1).map((q, i) => dist(p[i]!, q)), all = l.reduce((a, b) => a + b, 0); let d = all * t; for (let i = 0; i < l.length; i++) { if (d <= l[i]! || i === l.length - 1) { const k = l[i] ? d / l[i]! : 0; return [mix(p[i]![0], p[i + 1]![0], k), mix(p[i]![1], p[i + 1]![1], k)]; } d -= l[i]!; } return p[0]!; };

const byId = new WeakMap<Film, Map<string, Item>>();
export const itemOf = (film: Film, id: string) => { let m = byId.get(film); if (!m) byId.set(film, (m = new Map(film.items.map((i) => [i.id, i])))); return m.get(id); };
/** What an item turns and grows about: its `pivot`, or the middle of its form. */
export const pivotOf = (film: Film, i: Item, f: number): P => { if (i.pivot) return i.pivot; const v = varsAt(film, f); if (i.solid) return live(i.solid, v, f).mid; if (i.path) return live(i.path, v, f).mid; if (i.circle) { const c = live(i.circle, v, f); return [c[0], c[1]]; } if (i.arc) { const c = live(i.arc, v, f); return [c[0], c[1]]; } if (i.point) return live(i.point, v, f); if (i.line) { const [a, b] = live(i.line, v, f); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } if (i.say !== undefined) return [i.x ?? 540, i.y ?? 800]; return [540, 960]; };
export const matrixOf = (film: Film, i: Item, f: number, deep = 0): Mat => {
  let m: Mat = [1, 0, 0, 1, 0, 0];
  if (i.move?.length || i.along) {
    let x = 0, y = 0, rot = 0, s = 1;
    for (const k of i.move ?? []) { if (f < k.at) continue; const t = ease(k.curve, "glide", f, k.at, k.len ?? 22); if (k.x !== undefined) x = mix(x, k.x, t); if (k.y !== undefined) y = mix(y, k.y, t); if (k.rot !== undefined) rot = mix(rot, k.rot, t); if (k.s !== undefined) s = mix(s, k.s, t); }
    for (const w of [i.along ?? []].flat()) { if (w.arrive) { const e = wayAt(w, 1), b = wayAt(w, f < w.at ? 0 : ease(w.curve, "even", f, w.at, w.len ?? 30)); x += b[0] - e[0]; y += b[1] - e[1]; continue; } if (f < w.at) continue; const a = wayAt(w, 0), b = wayAt(w, ease(w.curve, "even", f, w.at, w.len ?? 30)); x += b[0] - a[0]; y += b[1] - a[1]; }
    const [px, py] = pivotOf(film, i, f), c = Math.cos((rot * Math.PI) / 180) * s, n = Math.sin((rot * Math.PI) / 180) * s;
    m = [c, n, -n, c, px + x - c * px + n * py, py + y - n * px - c * py];
  }
  const p = i.with ? itemOf(film, i.with) : undefined;
  if (i.with && !p) throw new Error(`item "${i.id}": with "${i.with}" is not an item`);
  if (deep > 12) throw new Error(`item "${i.id}": "with" goes round in a circle`);
  return p ? mul(matrixOf(film, p, f, deep + 1), m) : m;
};
/** From drawn pixels to the picture, camera included. */
export const onScreen = (film: Film, i: Item, f: number): Mat => { const [x, y, z] = cameraAt(film, f); return mul([z, 0, 0, z, 540 - x * z, 960 - y * z], matrixOf(film, i, f)); };

/** 0 to 1: how far an item has arrived; `gone` how far it has left. A group that is cut takes its items along. */
export const stage = (film: Film, i: Item, f: number): { t: number; gone: number; on: boolean } => {
  const k = kindOf(i)!, len = i.len ?? { line: 12, circle: 16, arc: 14, path: 20, point: 5, measure: 12, solid: 10, say: 10, group: 0 }[k], at = i.at ?? 0;
  const t = f < at ? 0 : i.fill === "cut" || i.how === "cut" ? 1 : ease(i.curve, k === "circle" || k === "arc" ? "hand" : i.fill === "sweep" ? "hand" : "soft", f + 1, at, len), o = i.out, gone = !o || f < o.at ? 0 : o.how === "cut" ? 1 : ease("fall", "fall", f + 1, o.at, o.len ?? 7);
  const p = i.with ? itemOf(film, i.with) : undefined, up = p?.group ? p.out === undefined || f < p.out.at + (p.out.len ?? 0) : true;
  return { t, gone, on: f >= at && gone < 1 && up && (k === "group" || t > 0) };
};

/** The ends of a straight guide as it stands. */
export const lineAt = (i: Item, l: Line, t: number, gone: number, f: number): Line => {
  const [a, b] = l, d = dist(a, b) || 1, tr = i.trim, over = tr && f >= tr.at ? mix(i.over ?? 0, tr.over ?? 0, ease(tr.curve, "glide", f + 1, tr.at, tr.len ?? 12)) : i.over ?? 0;
  const u: P = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], p: P = [a[0] - u[0] * over, a[1] - u[1] * over], full = d + 2 * over, g = i.grow ?? "start", on = (s: number): P => [p[0] + u[0] * full * s, p[1] + u[1] * full * s];
  const from = g === "start" ? 0 : g === "end" ? 1 - t : 0.5 - t / 2, to = g === "start" ? t : g === "end" ? 1 : 0.5 + t / 2;
  // it leaves the way it came: the beginning follows the end
  return g === "mid" ? [on(mix(from, 0.5, gone)), on(mix(to, 0.5, gone))] : g === "end" ? [on(from), on(mix(to, from, gone))] : [on(mix(from, to, gone)), on(to)];
};
/** Angles of a round guide as it stands. */
export const arcAt = (i: Item, from: number, to: number, t: number, gone: number): [number, number] => { const s = mix(from, to, t); return [mix(from, s, gone), s]; };
export const roundOf = (i: Item, v: Vars, f: number): [number, number, number, number, number] => { if (i.arc) return live(i.arc, v, f); const [x, y, r] = live(i.circle!, v, f), a = i.start ?? -90; return [x, y, r, a, a + (i.turn === "left" ? -360 : 360)]; };

/** A text given in pixels of the picture, put where a camera shows it so: inPicture([540, 900, 1.5], { id: "t", say: "Here.", x: 84, y: 400, size: 120, at: 10 }). */
export const inPicture = ([cx, cy, z]: [number, number, number], i: Item): Item => ({ ...i, x: cx + ((i.x ?? 540) - 540) / z, y: cy + ((i.y ?? 800) - 960) / z, size: (i.size ?? 96) / z });

const types = new Map<string, Type>();
export const typeOf = (film: Film, i: Item): { lines: { t: Type; x: number; y: number }[]; size: number } => {
  const size = i.size ?? 96, font = i.font ?? film.look.font;
  return { size, lines: i.say!.split("\n").map((say, n) => { const k = `${font}|${size}|${i.track ?? 0}|${say}`; let t = types.get(k); if (!t) types.set(k, (t = setLine(say, font, size, i.track ?? 0))); const x = i.x ?? 540, a = i.align ?? "l"; return { t, x: a === "l" ? x : a === "c" ? x - t.width / 2 : x - t.width, y: (i.y ?? 800) + n * size * (i.lead ?? 1.02) }; }) };
};
/** When each word of a text arrives. */
export const wordStarts = (i: Item): number[] => { const n = i.say!.split(/\s+/).length, b = i.beats; return Array.from({ length: n }, (_, k) => (b ? b[Math.min(k, b.length - 1)]! : i.at ?? 0)); };
export const toneOf = (look: Look, tone: Tone | undefined, other: keyof Look): string => { const t = tone ?? other; const c = (look as Record<string, unknown>)[t]; if (typeof c === "string" && t !== "font") return c; if (/^#[0-9a-f]{6}$/i.test(t)) return t; throw new Error(`tone "${t}" does not exist. Use line, ink, solid, accent, ground or a colour like #1F2DB8`); };

// Helpers that write items for you
type WordPlan = Partial<Omit<Item, "id">> & { id: string; step?: number; only?: (string | number)[] };
const sure = (w: Word, o: WordPlan, ids: { id: string; letter: number }[]) => { for (const q of o.only ?? []) if (!ids.some((p) => wanted({ ...o, only: [q] }, p.id, p.letter))) throw new Error(`"${o.id}": only has ${JSON.stringify(q)}, but the word has no such letter or part. Parts: ${w.parts.map((p) => p.id).join(" ")}`); };
const wanted = (o: WordPlan, id: string, letter: number) => !o.only || o.only.some((q) => q === letter || q === id || String(q) === id.split(".")[1]);
/** Solids for a word, part after part. `step` frames between letters; rings and arcs sweep, bars run, dots grow. */
export const solids = (w: Word, { id, step = 2, only, ...o }: WordPlan): Item[] => (sure(w, { id, only }, w.parts), w.parts).filter((p) => wanted({ id, only }, p.id, p.letter)).map((p) => ({ ...(p.kind === "ring" || p.kind === "arc" ? { fill: "sweep" as const, from: p.from, to: p.to, about: p.kind === "ring" || p.kind === "arc" ? p.shape.mid : undefined } : p.kind === "dot" ? { fill: "grow" as const } : { fill: "wipe" as const }), ...o, id: `${id}.${p.id}`, solid: p.shape, at: (o.at ?? 0) + (p.letter - 1) * step }));
/** Hairline guides for a word: all circles and edges of its parts. */
export const scaffold = (w: Word, { id, step = 2, only, over = 40, ...o }: WordPlan): Item[] => (sure(w, { id, only }, [...w.guides, ...w.parts]), w.guides).filter((g) => wanted({ id, only }, g.id, g.letter)).map((g, n) => ({ over: g.line ? over : undefined, ...o, id: `${id}.${g.id}`, ...(g.circle ? { circle: g.circle, start: -90 + n * 40 } : { line: g.line }), at: (o.at ?? 0) + (g.letter - 1) * step }) as Item);
/** Base line, height of small letters and of capitals as long guides. */
export const rails = (w: Word, { id, from = 0, to = 1080, step = 2, only, ...o }: Omit<WordPlan, "from" | "to"> & { from?: number; to?: number }): Item[] => ([["base", w.base], ["x", w.top], ["cap", w.cap]] as const).filter(([n]) => !only || only.includes(n)).map(([n, y], k) => ({ ...o, id: `${id}.${n}`, line: [[from, y], [to, y]] as Line, at: (o.at ?? 0) + k * step }));

/** Every item in film order that can be seen at f, with its numbers. Used by the picture and by the check. */
export const seenAt = (film: Film, f: number) => { const v = varsAt(film, f); return film.items.flatMap((i) => { if (i.group) return []; const s = stage(film, i, f); return s.on ? [{ i, v, ...s, m: onScreen(film, i, f) }] : []; }); };
export const farthest = (s: Shape, p: P) => { let d = 0; for (const a of s.polys) for (const q of a[0]!) d = Math.max(d, dist(p, q)); return d + 2; };
export const pen = (film: Film, f: number) => { let sum = 0; for (const { i, t, gone, v, m } of seenAt(film, f)) { const at = i.at ?? 0; if (f - at > 90 && !i.out) continue; const len = i.len ?? 14; if (f > at + len || gone > 0) continue; const k = sizeOf(m), l = i.line ? dist(...live(i.line, v, f)) : i.circle || i.arc ? (() => { const r = roundOf(i, v, f); return (Math.abs(r[4] - r[3]) * Math.PI * r[2]) / 180; })() : i.path ? 900 : 0; sum += (l * k * (t < 1 ? 1 : 0)) / len; } return sum; };
export { angleOf, arcPoints, bounds, clamp };
