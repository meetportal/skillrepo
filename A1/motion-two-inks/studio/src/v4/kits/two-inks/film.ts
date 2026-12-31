import { CURVES, Curve, chance, clamp, mix } from "./ease";
import { Line, layout, startX } from "./type";

export type Plate = "a" | "b";
export type Ink = Plate | "both";
export type Pose = { x: number; y: number; rot: number; s: number };
type Num = "x" | "y" | "rot" | "s" | "r" | "line" | "w" | "h" | "round" | "open";
/** Names only what changes. Keys for different values may overlap; for one value the later key takes over from where the thing is. */
export type Key = { at: number; len?: number; curve?: Curve } & Partial<Record<Num, number>>;
export type Side = "left" | "right" | "top" | "bottom";
export type Wipe = { at: number; len?: number; from?: Side; out?: boolean; curve?: Curve };
/** The ink runs out: solid at `from`, then clean streaks, nothing left at `reach` (0 to 1 of the form). With `at` it retreats to there in `len` frames. */
export type Dry = { from?: Side; reach: number; rough?: number; streaks?: number; at?: number; len?: number; curve?: Curve };
type Base = {
  id?: string;
  /** a hole in its plate: what lies on the other plate shows through, or the bare stock */
  cut?: boolean;
  x?: number; y?: number; rot?: number; s?: number;
  keys?: Key[];
  /** first frame, frame after the last */
  show?: [number, number];
  /** moves with that thing; x and y are then measured from its middle */
  on?: string;
  /** exists only where that form is; a list: only where all of them are, so ["sun", "moon"] is their overlap */
  within?: string | string[];
  /** exists only where that form is not; a list: where none of them is */
  outside?: string | string[];
  wipe?: Wipe | Wipe[];
  dry?: Dry;
  /** motions keys cannot say; `now` is the state from the keys */
  live?: (f: number, now: Record<Num, number>) => Partial<Record<Num, number>>;
  /** a set piece: may be cropped or covered, is not checked */
  set?: boolean;
  /** frame of the last spoken word, for lines that build with the voice */
  last?: number;
};
type Type = { size: number; align?: "l" | "c" | "r"; font?: string; wght?: number; track?: number; pairs?: Record<string, number>; lead?: number };
export type Form = Base & { ink: Ink } & (
  | { kind: "disc"; r: number }
  | { kind: "ring"; r: number; line: number }
  | { kind: "box"; w: number; h: number; round?: number }
  | { kind: "half"; r: number; side?: Side }
  | { kind: "quarter"; r: number; side?: "tl" | "tr" | "br" | "bl" }
  | { kind: "arch"; w: number; h: number }
  | { kind: "path"; d: string }
);
export type Word = Base & Type & { ink: Ink; kind: "word"; say: string };
/** One word divided between the plates. With `r` or `w` and `h` it stands in a disc or box and is whole only in the third colour; without, each plate prints its part of the letters. */
export type Shared = Base & Type & {
  kind: "shared"; say: string;
  split?: "letters" | "rows" | "columns" | "halves";
  bands?: number;
  first?: Plate;
  /** with a form: the baseline below its middle; without it the word stands in the optical middle */
  base?: number;
  r?: number; w?: number; h?: number; round?: number;
  /** 0: each plate is a solid form, 1: the bands are open and show their part of the word */
  open?: number;
  /** without a form: pixels by which the two parts lap over each other */
  lap?: number;
  /** each plate's own way, added to x y rot; at rest in register all are 0 */
  keysA?: Key[]; keysB?: Key[];
};
export type Item = Form | Word | Shared;
export type Look = { paper: string; a: string; b: string; both?: string; font?: string; wght?: number; track?: number };
export type Sound = { f: number; s: string; db?: number; note?: string; len?: number; to?: string; pan?: number; room?: number };
export type Bed = { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number };
export type Film = {
  id: string; frames: number; look: Look; items: Item[];
  /** register: each plate as a whole, x y in pixels, rot in degrees about the middle of the frame */
  plates?: { a?: Key[]; b?: Key[] };
  rest_from: number; bed: Bed[]; sounds: Sound[]; fx_db?: number; bed_db?: number;
};

/** a c e / b d f, like a canvas transform */
export type M = [number, number, number, number, number, number];
export const mul = (m: M, n: M): M => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const matrix = (p: Pose): M => { const c = Math.cos((p.rot * Math.PI) / 180) * p.s, s = Math.sin((p.rot * Math.PI) / 180) * p.s; return [c, s, -s, c, p.x, p.y]; };
const about = (p: Pose, x: number, y: number): M => mul([1, 0, 0, 1, x + p.x, y + p.y], mul(matrix({ ...p, x: 0, y: 0 }), [1, 0, 0, 1, -x, -y]));

export const keyed = (start: number, keys: Key[] | undefined, name: Num, f: number) => {
  let v = start;
  for (const k of (keys ?? []).filter((q) => q[name] !== undefined).sort((p, q) => p.at - q.at)) if (f >= k.at) v = mix(v, k[name]!, CURVES[k.curve ?? "glide"](f, k.at, k.len));
  return v;
};
const poseOf = (keys: Key[] | undefined, f: number): Pose => ({ x: keyed(0, keys, "x", f), y: keyed(0, keys, "y", f), rot: keyed(0, keys, "rot", f), s: keyed(1, keys, "s", f) });
const START: Record<Num, number> = { x: 0, y: 0, rot: 0, s: 1, r: 0, line: 0, w: 0, h: 0, round: 0, open: 1 };
/** All values of a thing at a frame. */
export const stateOf = (it: Item, f: number) => {
  const v = {} as Record<Num, number>;
  for (const n of Object.keys(START) as Num[]) v[n] = keyed(((it as never as Record<string, number>)[n] ?? START[n]) as number, it.keys, n, f);
  return it.live ? { ...v, ...it.live(f, { ...v }) } : v;
};
export const find = (film: Film, id: string) => { const q = film.items.find((i) => i.id === id); if (!q) throw new Error(`no item with id "${id}"; there are ${film.items.map((i) => i.id).filter(Boolean).join(", ") || "none"}`); return q; };
export const shown = (film: Film, it: Item, f: number): boolean => (!it.show || (f >= it.show[0] && f < it.show[1])) && (!it.on || shown(film, find(film, it.on), f));
/** Place of a thing in the frame, without the register of its plate. */
export const placeOf = (film: Film, it: Item, f: number, deep = 0): M => {
  if (deep > 8) throw new Error(`"${it.id}" stands on itself`);
  const own = matrix(stateOf(it, f));
  return it.on ? mul(placeOf(film, find(film, it.on), f, deep + 1), own) : own;
};
export const plateOf = (film: Film, p: Plate, f: number): M => about(poseOf(film.plates?.[p], f), 540, 960);

const n = (v: number) => (Math.abs(v) < 1e-4 ? "0" : v.toFixed(2));
export const boxPath = (x: number, y: number, w: number, h: number, r = 0) => {
  const q = Math.min(r, w / 2, h / 2), k = q * 0.4477;
  if (w <= 0 || h <= 0) return "";
  if (q <= 0) return `M${n(x)} ${n(y)}L${n(x + w)} ${n(y)}L${n(x + w)} ${n(y + h)}L${n(x)} ${n(y + h)}Z`;
  const X = x + w, Y = y + h;
  return `M${n(x + q)} ${n(y)}L${n(X - q)} ${n(y)}C${n(X - k)} ${n(y)} ${n(X)} ${n(y + k)} ${n(X)} ${n(y + q)}L${n(X)} ${n(Y - q)}C${n(X)} ${n(Y - k)} ${n(X - k)} ${n(Y)} ${n(X - q)} ${n(Y)}L${n(x + q)} ${n(Y)}C${n(x + k)} ${n(Y)} ${n(x)} ${n(Y - k)} ${n(x)} ${n(Y - q)}L${n(x)} ${n(y + q)}C${n(x)} ${n(y + k)} ${n(x + k)} ${n(y)} ${n(x + q)} ${n(y)}Z`;
};
/** A disc or a slice of one, from angle a to b in degrees, clockwise from the right. `back` runs the other way round and makes a hole. */
export const arc = (r: number, a = 0, b = 360, back = false, cx = 0, cy = 0) => {
  const m = Math.max(1, Math.ceil(Math.abs(b - a) / 45)), step = (((b - a) / m) * Math.PI) / 180, k = (4 / 3) * Math.tan(step / 4) * r;
  const at = Array.from({ length: m + 1 }, (_, i) => (a * Math.PI) / 180 + step * i), P = (t: number, u = 0) => `${n(cx + r * Math.cos(t) - u * k * Math.sin(t))} ${n(cy + r * Math.sin(t) + u * k * Math.cos(t))}`;
  if (back) at.reverse();
  const e = back ? -1 : 1;
  return `M${P(at[0]!)}` + at.slice(1).map((t, i) => `C${P(at[i]!, e)} ${P(t, -e)} ${P(t)}`).join("");
};
const HALF: Record<Side, number> = { right: -90, bottom: 0, left: 90, top: 180 };
const QUART = { br: 0, bl: 90, tl: 180, tr: 270 };
const formPath = (it: Form, v: Record<Num, number>): string => {
  switch (it.kind) {
    case "disc": return v.r <= 0 ? "" : arc(v.r) + "Z";
    case "ring": return v.r <= 0 ? "" : arc(v.r) + "Z" + (v.r - v.line > 0 ? arc(v.r - v.line, 0, 360, true) + "Z" : "");
    case "box": return boxPath(-v.w / 2, -v.h / 2, v.w, v.h, v.round);
    case "half": { const a = HALF[it.side ?? "top"]; return v.r <= 0 ? "" : arc(v.r, a, a + 180) + "Z"; }
    case "quarter": { const a = QUART[it.side ?? "br"]; return v.r <= 0 ? "" : arc(v.r, a, a + 90) + "L0 0Z"; }
    case "arch": { const r = v.w / 2; return r <= 0 ? "" : arc(r, 180, 360, false, 0, -v.h / 2 + r) + `L${n(r)} ${n(v.h / 2)}L${n(-r)} ${n(v.h / 2)}Z`; }
    case "path": return it.d;
  }
};
/** Moves the numbers of an outline. */
export const shiftPath = (d: string, x: number, y: number) => { let k = 0; return d.replace(/-?\d+(?:\.\d+)?/g, (q) => n(Number(q) + (k++ % 2 ? y : x))); };
export type Set = { lines: { line: Line; x: number; y: number }[]; d: string; box: [number, number, number, number] };
const sets = new Map<string, Set>();
/** A word or several lines (\n) laid out round its own point: x by `align`, y is the baseline of the first line. */
export const typeOf = (film: Film, it: Word | Shared): Set => {
  const base = it.kind === "shared" && (it.r || it.w) ? it.base ?? Math.round(it.size * 0.3) : 0, { font = film.look.font, wght = film.look.wght, track = film.look.track, size, say, align = "c", pairs, lead = 0.96 } = it;
  const key = JSON.stringify([font, wght, track, size, say, align, pairs, lead, base]);
  const hit = sets.get(key);
  if (hit) return hit;
  const lines = say.split("\n").map((t, i) => { const line = layout(t, { size, font, wght, track: track ?? -0.03, pairs }); return { line, x: startX(line, 0, align), y: base + i * size * lead }; });
  const d = lines.map(({ line, x, y }) => line.glyphs.map((g) => shiftPath(g.d, x + g.x, y)).join("")).join("");
  const set: Set = { lines, d, box: [Math.min(...lines.map((q) => q.x + q.line.x0)), Math.min(...lines.map((q) => q.y + q.line.top)), Math.max(...lines.map((q) => q.x + q.line.x1)), Math.max(...lines.map((q) => q.y + q.line.bottom))] };
  if (sets.size > 600) sets.clear();
  sets.set(key, set);
  return set;
};

/** What one plate does for one thing: an outline, its place, holes or ink, and limits. Clips are outlines in the frame with their own places. */
export type Clip = { d: string; m: M; not?: boolean };
export type Act = { d: string; m: M; cut: boolean; clips: Clip[] };

const bands = (film: Film, it: Shared, v: Record<Num, number>) => {
  const t = typeOf(film, it), form = v.r > 0 ? [-v.r, -v.r, v.r, v.r] : v.w > 0 ? [-v.w / 2, -v.h / 2, v.w / 2, v.h / 2] : [t.box[0] - 4, t.box[1] - 4, t.box[2] + 4, t.box[3] + 4];
  const [x0, y0, x1, y1] = form as [number, number, number, number];
  let cuts: number[] = [], upright = true;
  const split = it.split ?? "letters";
  if (split === "letters") { const g = t.lines[0]!; cuts = g.line.glyphs.slice(1).map((q, i) => g.x + (g.line.glyphs[i]!.x1 + q.x0) / 2); }
  else {
    const k = split === "halves" ? 2 : it.bands ?? 4; upright = split === "columns";
    const [p, q] = upright ? [t.box[0], t.box[2]] : split === "halves" ? [t.lines[0]!.y - t.lines[0]!.line.cap, t.lines[0]!.y] : [t.box[1], t.box[3]];
    cuts = Array.from({ length: k - 1 }, (_, i) => p + ((q - p) * (i + 1)) / k);
  }
  const e = [upright ? x0 : y0, ...cuts.map((c) => Math.round(c)), upright ? x1 : y1], list: Record<Plate, [number, number, number, number][]> = { a: [], b: [] };
  const first = it.first ?? "a", other: Plate = first === "a" ? "b" : "a";
  for (let i = 0; i < e.length - 1; i++) list[i % 2 ? other : first].push(upright ? [e[i]!, y0, e[i + 1]!, y1] : [x0, e[i]!, x1, e[i + 1]!]);
  return { list, upright };
};
const grow = (r: [number, number, number, number], k: number, upright: boolean, lap = 0) => { const [a, b, c, d] = r; return upright ? boxPath((a + c) / 2 - ((c - a) / 2) * k - lap, b, (c - a) * k + 2 * lap, d - b) : boxPath(a, (b + d) / 2 - ((d - b) / 2) * k - lap, c - a, (d - b) * k + 2 * lap); };

const sideClip = (box: [number, number, number, number], from: Side, a: number, b: number): string => {
  const [x0, y0, x1, y1] = [box[0] - 2, box[1] - 2, box[2] + 2, box[3] + 2], w = x1 - x0, h = y1 - y0;
  return from === "left" ? boxPath(x0 + w * a, y0, w * (b - a), h) : from === "right" ? boxPath(x1 - w * b, y0, w * (b - a), h) : from === "top" ? boxPath(x0, y0 + h * a, w, h * (b - a)) : boxPath(x0, y1 - h * b, w, h * (b - a));
};
const OPP: Record<Side, Side> = { left: "right", right: "left", top: "bottom", bottom: "top" };
export const boxOf = (film: Film, it: Item, v: Record<Num, number>): [number, number, number, number] => {
  if (it.kind === "word") return typeOf(film, it).box;
  const r = v.r, w = v.w / 2, h = v.h / 2;
  if (it.kind === "path") { const q = [...it.d.matchAll(/-?\d+(?:\.\d+)?/g)].map(Number), xs = q.filter((_, i) => i % 2 === 0), ys = q.filter((_, i) => i % 2); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }
  if (r > 0) return [-r, -r, r, r];
  return w > 0 ? [-w, -h, w, h] : it.kind === "shared" ? typeOf(film, it).box : [0, 0, 0, 0];
};
const outline = (film: Film, it: Item, v: Record<Num, number>): string => (it.kind === "word" ? typeOf(film, it).d : it.kind === "shared" ? (v.r > 0 ? arc(v.r) + "Z" : v.w > 0 ? boxPath(-v.w / 2, -v.h / 2, v.w, v.h, v.round) : typeOf(film, it).d) : formPath(it, v));

/** Everything one plate prints at a frame, in order. */
export const actsOf = (film: Film, p: Plate, f: number): Act[] => {
  const reg = plateOf(film, p, f), out: Act[] = [];
  for (const it of film.items) {
    if (!shown(film, it, f) || (it.kind !== "shared" && it.ink !== "both" && it.ink !== p)) continue;
    const v = stateOf(it, f), clips: Clip[] = [];
    let m = mul(reg, placeOf(film, it, f));
    for (const [id, not] of [...[it.within ?? []].flat().map((q) => [q, false] as const), ...[it.outside ?? []].flat().map((q) => [q, true] as const)]) { const q = find(film, id), own: Plate = q.kind === "shared" || q.ink === "both" ? p : q.ink; if (shown(film, q, f)) clips.push({ d: outline(film, q, stateOf(q, f)), m: mul(plateOf(film, own, f), placeOf(film, q, f)), not }); else if (!not) clips.push({ d: "", m }); }
    const box = boxOf(film, it, v);
    for (const w of [it.wipe ?? []].flat()) { const k = CURVES[w.curve ?? "glide"](f, w.at, w.len ?? 16); if (w.out ? k > 0 : k < 1) clips.push({ d: k === (w.out ? 1 : 0) ? "" : w.out ? sideClip(box, w.from ?? "left", k, 1) : sideClip(box, w.from ?? "left", 0, k), m }); }
    if (it.dry) {
      const q = it.dry, side = q.from ?? "left", k = q.at === undefined ? 1 : CURVES[q.curve ?? "hand"](f, q.at, q.len ?? 40), c = q.streaks ?? 90, rough = q.rough ?? 0.3, flat = side === "left" || side === "right";
      const [x0, y0, x1, y1] = [box[0] - 2, box[1] - 2, box[2] + 2, box[3] + 2], L = flat ? x1 - x0 : y1 - y0, H = flat ? y1 - y0 : x1 - x0;
      let d = "";
      if (k > 0) {
        for (let i = 0; i < c; i++) {
          const u = 0.3 * chance(i, 3) + 0.35 * (0.5 + 0.5 * Math.sin((i / c) * 23 + 1)) + 0.35 * (0.5 + 0.5 * Math.sin((i / c) * 61 + 4 * Math.sin((i / c) * 9))), end = clamp(mix(1 + rough, q.reach, k) - rough * u) * L, t = (i / c) * H, h = H / c + 0.6;
          d += flat ? boxPath(side === "left" ? x0 : x1 - end, y0 + t, end, h) : boxPath(x0 + t, side === "top" ? y0 : y1 - end, h, end);
        }
        clips.push({ d, m });
      }
    }
    if (it.kind !== "shared") { out.push({ d: outline(film, it, v), m, cut: !!it.cut, clips }); continue; }
    m = mul(m, matrix(poseOf(p === "a" ? it.keysA : it.keysB, f)));
    const clip = clips, { list, upright } = bands(film, it, v), t = typeOf(film, it), form = v.r > 0 || v.w > 0;
    if (form) {
      const shape: Clip = { d: outline(film, it, v), m }, other = list[p === "a" ? "b" : "a"].map((r) => grow(r, clamp(v.open), upright)).join("");
      out.push({ d: shape.d, m, cut: false, clips: [...clip, ...(other ? [{ d: other, m, not: true }] : [])] }, { d: t.d, m, cut: false, clips: [...clip, shape] });
    } else out.push({ d: t.d, m, cut: false, clips: [...clip, { d: list[p].map((r) => grow(r, 1, upright, it.lap ?? 0)).join(""), m }] });
  }
  return out;
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** The third colour: what true printing gives, or the proofed one. */
export const overprint = (look: Look) => look.both ?? "#" + hex(look.a).map((v, i) => Math.round(clamp((v * hex(look.b)[i]!) / hex(look.paper)[i]!, 0, 255)).toString(16).padStart(2, "0")).join("");
export const rgbs = (look: Look) => [look.paper, look.a, look.b, overprint(look)].map(hex);

/** Trading circles: discs that share one width. `sizes` are parts of it, `i` the disc. Give the result to `live`. */
export const row = (o: { x0: number; x1: number; gap?: number }, sizes: number[], i: number) => { const gap = o.gap ?? 0, room = o.x1 - o.x0 - gap * (sizes.length - 1), sum = sizes.reduce((p, q) => p + q, 0), w = sizes.map((q) => (room * q) / sum); return { x: o.x0 + w.slice(0, i).reduce((p, q) => p + q + gap, 0) + w[i]! / 2, r: w[i]! / 2 }; };
/** The overlap of two discs at distance d on one level: its width, height and middle, measured from the first middle. */
export const lens = (r1: number, r2: number, d: number) => { if (d >= r1 + r2) return { w: 0, h: 0, x: (r1 + d - r2) / 2 }; const a = clamp((d * d + r1 * r1 - r2 * r2) / (2 * d || 1), -r1, r1); return { w: Math.min(r1, d + r2) - Math.max(-r1, d - r2), h: d <= Math.abs(r1 - r2) ? 2 * Math.min(r1, r2) : 2 * Math.sqrt(Math.max(0, r1 * r1 - a * a)), x: (Math.min(r1, d + r2) + Math.max(-r1, d - r2)) / 2 }; };
/** The distance of two middles for an overlap w wide. */
export const meet = (r1: number, r2: number, w: number) => r1 + r2 - w;
/** Register that breathes: a few pixels, slowly, away from `x y` and never the same twice. For `live` or as keys of a plate. */
export const drift = (f: number, px = 4, seed = 1) => ({ x: px * (0.7 * Math.sin(f / 23 + seed) + 0.3 * Math.sin(f / 9.1 + seed * 2)), y: px * (0.7 * Math.cos(f / 19 + seed * 3) + 0.3 * Math.sin(f / 11.3 + seed)) });

/** Is this point of the frame printed? For checks. */
const flat = new Map<string, number[][]>(), boxes = new WeakMap<number[][], number[]>();
const polys = (d: string) => {
  const hit = flat.get(d); if (hit) return hit;
  const out: number[][] = []; let cur: number[] = [], x = 0, y = 0;
  for (const [, op, body] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const q = (body!.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    if (op === "M") { cur = [q[0]!, q[1]!]; out.push(cur); [x, y] = [q[0]!, q[1]!]; }
    else if (op === "L") { cur.push(q[0]!, q[1]!); [x, y] = [q[0]!, q[1]!]; }
    else if (op === "Q") { for (let i = 1; i <= 6; i++) { const t = i / 6, u = 1 - t; cur.push(u * u * x + 2 * u * t * q[0]! + t * t * q[2]!, u * u * y + 2 * u * t * q[1]! + t * t * q[3]!); } [x, y] = [q[2]!, q[3]!]; }
    else if (op === "C") { for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; cur.push(u * u * u * x + 3 * u * u * t * q[0]! + 3 * u * t * t * q[2]! + t * t * t * q[4]!, u * u * u * y + 3 * u * u * t * q[1]! + 3 * u * t * t * q[3]! + t * t * t * q[5]!); } [x, y] = [q[4]!, q[5]!]; }
  }
  if (flat.size > 3000) flat.clear();
  flat.set(d, out);
  return out;
};
export const outlinesOf = polys;
export const covers = (d: string, m: M, px: number, py: number) => {
  if (!d) return false;
  const det = m[0] * m[3] - m[1] * m[2]; if (Math.abs(det) < 1e-9) return false;
  const X = ((px - m[4]) * m[3] - (py - m[5]) * m[2]) / det, Y = ((py - m[5]) * m[0] - (px - m[4]) * m[1]) / det;
  const all = polys(d); let b = boxes.get(all);
  if (!b) { b = [Infinity, Infinity, -Infinity, -Infinity]; for (const q of all) for (let i = 0; i < q.length; i += 2) { b[0] = Math.min(b[0]!, q[i]!); b[1] = Math.min(b[1]!, q[i + 1]!); b[2] = Math.max(b[2]!, q[i]!); b[3] = Math.max(b[3]!, q[i + 1]!); } boxes.set(all, b); }
  if (X < b[0]! || X > b[2]! || Y < b[1]! || Y > b[3]!) return false;
  let w = 0;
  for (const q of all) for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) { const y0 = q[j + 1]!, y1 = q[i + 1]!; if (y0 <= Y !== y1 <= Y) { const x = q[j]! + ((Y - y0) / (y1 - y0)) * (q[i]! - q[j]!); if (x > X) w += y1 > y0 ? 1 : -1; } }
  return w !== 0;
};
/** 0 stock, 1 ink a, 2 ink b, 3 both. `acts` from actsOf for a and b. */
export const inkAt = (acts: [Act[], Act[]], x: number, y: number) => acts.reduce((sum, list, k) => { let on = false; for (const q of list) if (on === q.cut && covers(q.d, q.m, x, y) && q.clips.every((c) => covers(c.d, c.m, x, y) !== !!c.not)) on = !q.cut; return sum + (on ? 1 << k : 0); }, 0);
