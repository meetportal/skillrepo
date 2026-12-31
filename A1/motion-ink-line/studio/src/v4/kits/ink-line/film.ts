import { boxOf, chain, fromPath, Knot, Line, place, through } from "./curve";
import { clamp, Curve, CURVES, glide, hand as rest, mix, soft } from "./ease";
import { handwrite, HandName, HANDS } from "./hands";
import { PenName, PENS, Stroke, stroke } from "./pen";
import type { Form } from "./shapes";

export type Look = { paper: string; ink: string; dry: string; second?: string; secondDry?: string; hand: HandName; pen: PenName; weight?: number; drying?: number };
type What = { write: string; draw?: undefined } | { draw: Form; write?: undefined };
type Where = { waver?: number; x?: number; y?: number; size?: number; align?: "l" | "c" | "r"; s?: number; rot?: number; hand?: HandName; track?: number; /** distance of words, in units of 1/220 of the size; default 78 for letter, 66 for note, 110 for caps */ space?: number };
export type Become = What & Where & { at: number; len?: number; how?: "glide" | "pull" | "thread"; curve?: Curve; weight?: number; swell?: number;
  /** what turns into what: [share of the old line, share of the new line], one or more pairs, 0 to 1 along the way; `shareAt` finds them */ match?: [number, number][] };
export type Ride = { on: string; at: number; len: number; from?: number; to?: number; up?: number; curve?: Curve; /** leans with the slope of the line: 0 level (default) to 1 */ tilt?: number };
export type Mark = What & Where & {
  id: string; at: number; len?: number;
  /** first frame of each word, from the voice */ beats?: number[];
  /** goes on where this mark ended, without lifting */ from?: string;
  /** with `from` a word: goes on from the end of its last letter, not from the last dot or bar */ exit?: boolean;
  pen?: PenName; weight?: number; ink?: string; dryBrush?: number;
  /** an end that does not taper, where two marks join: "start" (this one goes on from another), "end" (another one goes on from it), "both" */ blunt?: "start" | "end" | "both";
  /** the line gets thicker (or thinner) on its way: its end has `swell` times the weight of its beginning, a body, a path that comes nearer */ swell?: number;
  /** how much a drawn line trembles like a hand: 1 usual, 0 ruler. Writing has its own life. */ waver?: number;
  /** taken back along its own way */ back?: { at: number; len: number };
  /** disappears from its beginning, the line runs on */ eat?: { at: number; len: number };
  becomes?: Become[]; move?: { at: number; len?: number; x?: number; y?: number; rot?: number; s?: number; curve?: Curve }[];
  /** goes along the line of another mark: from and to are shares of its way (0 to 1), `up` px above it */ ride?: Ride | Ride[];
  /** fixed to another mark: moves, turns, grows and rides with it */ with?: string;
  /** the inside of a closed form hides what was drawn before it, as one letter lies on another */ cover?: boolean;
  /** not seen before this frame, whatever is written by then */ shows?: number;
  out?: number; wet?: boolean; curve?: "pen" | Curve;
  /** for the check */ set?: boolean; last?: number;
};
/** World point in the middle of the picture and zoom, or `pen`: the picture goes with the nib, offset in screen px, zoom; with `of` it goes with that mark instead of the nib. */
export type CamKey = { at: number; len?: number; curve?: Curve } & ({ v: [number, number, number]; pen?: undefined } | { pen: [number, number, number]; of?: string; v?: undefined });
export type Sound = { f: number; s: string; db?: number; note?: string; len?: number; to?: string; pan?: number; room?: number };
export type Film = {
  id: string; frames: number; look: Look; marks: Mark[]; camera?: CamKey[]; rest_from: number;
  bed?: { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number }[]; sounds?: Sound[];
  /** level of the pen on the paper, made from the line itself; default -26, false: none */ scratch?: number | false; fx_db?: number; bed_db?: number;
};
/** A mark made ready: the stroke, the frame each sample is written, words with their boxes. */
export type Ready = { mark: Mark; line: Stroke; when: number[]; end: number; box: [number, number, number, number]; words: { text: string; box: [number, number, number, number]; from: number; to: number }[]; unit: number; weight: number; exit?: number };

const has = (m: object, k: string) => (m as Record<string, unknown>)[k] !== undefined;
const outline = (w: What & Where, look: Look, label: string): { line: Line; parts: { text: string; i0: number; i1: number; main?: number }[]; unit: number; weight: number } => {
  if (has(w, "write") === has(w, "draw")) throw new Error(`${label}: give either "write" (a text) or "draw" (a form), not ${has(w, "write") ? "both" : "neither"}.`);
  const x = w.x ?? 0, y = w.y ?? 0;
  if (w.write !== undefined) {
    const hand = w.hand ?? look.hand, size = w.size ?? 200;
    if (!HANDS[hand]) throw new Error(`${label}: hand "${hand}" does not exist. Use letter, note or caps.`);
    const ws = handwrite(w.write, hand, size, w.track, w.space), a = Math.min(...ws.map((q) => q.x0)), b = Math.max(...ws.map((q) => q.x1));
    if (w.align && !["l", "c", "r"].includes(w.align)) throw new Error(`${label}: align is "l", "c" or "r", not "${w.align}".`);
    const dx = w.align === "l" ? -a : w.align === "r" ? -b : -(a + b) / 2, parts: { text: string; i0: number; i1: number; main?: number }[] = [];
    let n = 0; for (const q of ws) { parts.push({ text: q.text, i0: n, i1: n + q.line.x.length, main: n + q.main }); n += q.line.x.length; }
    const c = Math.cos(((w.rot ?? 0) * Math.PI) / 180), s = Math.sin(((w.rot ?? 0) * Math.PI) / 180);
    return { line: place(chain(...ws.map((q) => q.line)), x + dx * c, y + dx * s, 1, w.rot), parts, unit: (size * 100) / 220, weight: size * (hand === "caps" ? 0.075 : 0.07) };
  }
  const d = w.draw!, raw = typeof d === "string" ? fromPath(d, 2.4 / (w.s ?? 1)) : through(d.map((p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : p) as Knot), 2.4 / (w.s ?? 1));
  const line = place(raw, x, y, w.s, w.rot), [a, b, e, g] = boxOf(line), size = Math.hypot(e - a, g - b), amp = (w.waver ?? 1) * size * 0.0062 * (typeof d === "string" ? 1 : 0.3), wl = Math.max(size * 1.7, 260);
  // a hand is never quite straight: a slow, small drift across the line, none where it begins
  if (amp > 0) { let d = 0; const X = line.x.slice(), Y = line.y.slice(); for (let i = 1; i < X.length; i++) { d += Math.hypot(X[i]! - X[i - 1]!, Y[i]! - Y[i - 1]!); const q = Math.min(1, d / wl), n = (Math.sin((d / wl) * 6.28 + a) * 0.6 + Math.sin((d / wl) * 2.9 + 1.3 + b) * 0.8) * amp * q, m = (Math.sin((d / wl) * 4.7 + 2) * 0.7 + Math.sin((d / wl) * 2.1 + e)) * amp * 0.7 * q; line.x[i] = X[i]! + n; line.y[i] = Y[i]! + m; } }
  return { line, parts: [], unit: clamp(Math.hypot(e - a, g - b) / 6, 24, 160), weight: 14 };
};
const headingAt = (l: Line, i: number, dir: 1 | -1) => { let j = i; while (l.x[j + dir] !== undefined && Math.hypot(l.x[j]! - l.x[i]!, l.y[j]! - l.y[i]!) < 8) j += dir; return (Math.atan2((l.y[j]! - l.y[i]!) * dir, (l.x[j]! - l.x[i]!) * dir) * 180) / Math.PI; };
const penOf = (film: Film, m: Mark): PenName => m.pen ?? (m.draw !== undefined && /point|broad/.test(film.look.pen) ? "line" : film.look.pen);
const swollen = (s: Stroke, k?: number): Stroke => (k === undefined || k === 1 ? s : { ...s, w: s.w.map((v, i) => v * mix(1, k, s.t[i]!)) });
const cache = new WeakMap<Film, Map<string, Ready>>();

export const ready = (film: Film, id: string): Ready => {
  let all = cache.get(film); if (!all) cache.set(film, (all = new Map()));
  const known = all.get(id); if (known) return known;
  const m = film.marks.find((q) => q.id === id), label = `mark "${id}"`;
  if (!m) throw new Error(`no mark is called "${id}". There are: ${film.marks.map((q) => q.id).join(", ")}`);
  let { line, parts, unit, weight } = outline(m, film.look, label);
  if (m.from) {
    if (film.marks.findIndex((q) => q.id === m.from) >= film.marks.indexOf(m)) throw new Error(`${label}: from "${m.from}" must be a mark that stands before it in the list.`);
    const src = ready(film, m.from), p = lineAt(film, src, m.at), e = m.exit ? (src.exit ?? p.x.length) - 1 : p.x.length - 1, ex = p.x[e]!, ey = p.y[e]!;
    if (m.x === undefined && m.y === undefined) line = place(line, ex - line.x[0]!, ey - line.y[0]!);
    else if (Math.hypot(line.x[0]! - ex, line.y[0]! - ey) > 3) {
      const link = through([{ x: ex, y: ey, dir: headingAt(p, e, -1) }, { x: line.x[0]!, y: line.y[0]!, dir: headingAt(line, 0, 1) }], 2.4), k = link.x.length;
      line = chain(link, line); line.up[k] = false;
      parts = parts.map((q, i) => ({ ...q, i0: i ? q.i0 + k : 0, i1: q.i1 + k }));
    }
  }
  const pen = penOf(film, m), wide = m.weight ?? (m.write !== undefined && !film.look.weight ? weight : (film.look.weight ?? weight));
  if (!PENS[pen]) throw new Error(`${label}: pen "${pen}" does not exist. Use ${Object.keys(PENS).join(", ")}.`);
  const st = swollen(stroke(line, pen, wide, unit, m.dryBrush, m.blunt), m.swell), natural = Math.max(5, st.cost / (m.write !== undefined ? unit * 0.95 : clamp(unit * 0.9, 26, 90)));
  const len = m.len ?? Math.round(natural), when = new Array<number>(st.x.length).fill(0), C = m.curve && m.curve !== "pen" ? CURVES[m.curve] : null;
  if (len < 1) throw new Error(`${label}: len ${len} is too short.`);
  if (m.beats) {
    if (m.beats.length !== parts.length) throw new Error(`${label}: ${m.beats.length} beats for ${parts.length} words.`);
    parts.forEach((q, i) => {
      const t0 = st.t[q.i0]!, t1 = st.t[q.i1 - 1]!, nat = (t1 - t0) * natural, next = m.beats![i + 1] ?? (m.len ? m.at + m.len : 1e9), dur = Math.max(4, Math.min(nat, next - m.beats![i]! - 1));
      for (let j = q.i0; j < q.i1; j++) when[j] = m.beats![i]! + ((st.t[j]! - t0) / (t1 - t0 || 1)) * dur;
    });
  } else st.t.forEach((t, i) => {
    if (!C) { when[i] = m.at + t * len; return; }
    let a = 0, b = 1; for (let q = 0; q < 24; q++) { const c = (a + b) / 2; if (C(c * len, 0, len) < t) a = c; else b = c; } when[i] = m.at + b * len;
  });
  const sub = (i0: number, i1: number) => boxOf({ x: st.x.slice(i0, i1), y: st.y.slice(i0, i1), up: [] });
  const out: Ready = { mark: m, line: st, when, end: when[when.length - 1]!, box: boxOf(st), unit, weight: wide, exit: m.from ? undefined : parts[parts.length - 1]?.main, words: parts.map((q) => ({ text: q.text, box: sub(q.i0, q.i1), from: when[q.i0]!, to: when[q.i1 - 1]! })) };
  all.set(id, out);
  return out;
};
/** The line of a mark as it lies in frame f: after a `becomes` it is the new one. */
const lineAt = (film: Film, r: Ready, f: number): Line => { const b = (r.mark.becomes ?? []).filter((q) => q.at <= f).pop(); return b ? outline(b, film.look, `mark "${r.mark.id}", becomes at ${b.at}`).line : r.line; };
/** Last point of a mark as it was written. */
export const endOf = (film: Film, id: string): [number, number] => { const l = ready(film, id).line; return [l.x[l.x.length - 1]!, l.y[l.y.length - 1]!]; };

/** Same number of samples at even distance, the way through the air counted, for turning one line into another. */
const even = (s: Stroke, n: number, marks: [number, number][] = []) => {
  const c = [0]; for (let i = 1; i < s.x.length; i++) c.push(c[i - 1]! + Math.hypot(s.x[i]! - s.x[i - 1]!, s.y[i]! - s.y[i - 1]!));
  const all = [[0, 0], ...marks, [1, 1]] as [number, number][], bend = (u: number) => { for (let q = 1; q < all.length; q++) if (u <= all[q]![0]) return mix(all[q - 1]![1], all[q]![1], (u - all[q - 1]![0]) / (all[q]![0] - all[q - 1]![0] || 1)); return 1; };
  const L = c[c.length - 1]! || 1, x: number[] = [], y: number[] = [], w: number[] = [], dry: number[] = [];
  for (let k = 0, i = 1; k < n; k++) { const d = L * bend(k / (n - 1)); while (i < c.length - 1 && c[i]! < d) i++; const u = clamp((d - c[i - 1]!) / (c[i]! - c[i - 1]! || 1)); x.push(mix(s.x[i - 1]!, s.x[i]!, u)); y.push(mix(s.y[i - 1]!, s.y[i]!, u)); w.push(s.up[i] && u > 0.02 && u < 0.98 ? 0 : mix(s.w[i - 1]!, s.w[i]!, u)); dry.push(s.dry[i]!); }
  return { x, y, w, L, dry };
};
/** Moving mean along the line, for a thread without knees. */
const calmed = (v: number[], r: number) => { if (r < 1) return v; let o = v; for (let k = 0; k < 2; k++) { const s = [0]; o.forEach((q, i) => s.push(s[i]! + q)); const n = o.length; o = o.map((_, i) => { const m = Math.min(r, i, n - 1 - i); return (s[i + m + 1]! - s[i - m]!) / (2 * m + 1); }); } return o; };
const morph = (a: ReturnType<typeof even>, b: ReturnType<typeof even>, t: number, how: "glide" | "pull" | "thread") => {
  const n = a.x.length, w = a.w.map((v, i) => { const air = v < 0.1 || b.w[i]! < 0.1; if (air && how === "glide") return v * Math.pow(1 - t, 5) + b.w[i]! * Math.pow(t, 3); const q = mix(v, b.w[i]!, t); return air ? Math.max(q, Math.sin(Math.PI * t) * 5) : q; });
  if (how === "glide") return { x: a.x.map((v, i) => mix(v, b.x[i]!, t)), y: a.y.map((v, i) => mix(v, b.y[i]!, t)), w };
  const ha = [0], hb = [0], un = (p: number[], q: number[], o: number[]) => { for (let i = 1; i < n; i++) { let h = Math.atan2(q[i]! - q[i - 1]!, p[i]! - p[i - 1]!); const l = i > 1 ? o[i - 1]! : 0; while (h - l > Math.PI) h -= 2 * Math.PI; while (h - l < -Math.PI) h += 2 * Math.PI; o[i] = h; } };
  un(a.x, a.y, ha); un(b.x, b.y, hb);
  // pull: the line is drawn straight first, then lays itself into the new form
  const ka = how === "pull" ? 1 - clamp(t / 0.5) ** 1.6 : 1 - t, kb = how === "pull" ? clamp((t - 0.5) / 0.5) ** (1 / 1.6) : t, L = mix(a.L, b.L, t) / (n - 1), x = [0], y = [0];
  for (let i = 1; i < n; i++) { const h = ha[i]! * ka + hb[i]! * kb; x.push(x[i - 1]! + Math.cos(h) * L); y.push(y[i - 1]! + Math.sin(h) * L); }
  const mid = (v: number[]) => v.reduce((p, q) => p + q, 0) / n, dx = mix(mid(a.x), mid(b.x), t) - mid(x), dy = mix(mid(a.y), mid(b.y), t) - mid(y);
  const r = Math.round(Math.sin(Math.PI * t) * n * (how === "pull" ? 0.004 : 0.012));
  return { x: calmed(x.map((v) => v + dx), r), y: calmed(y.map((v) => v + dy), r), w };
};
const evens = new WeakMap<object, ReturnType<typeof even>>();
const evenOf = (key: object, s: () => Stroke, marks?: [number, number][], n = 1400) => { let e = evens.get(key); if (!e) evens.set(key, (e = even(s(), n, marks))); return e; };
/** Share of the way (0 to 1), for `match`: at which a text has written its first `n` letters, or at which a form passes the upright line x = `n` for the last time. */
export const shareAt = (what: What & Where, look: Look, n: number) => {
  const way = (l: Line) => { let d = 0; return l.x.map((v, i) => (d += i ? Math.hypot(v - l.x[i - 1]!, l.y[i]! - l.y[i - 1]!) : 0)); }, l = outline(what, look, "shareAt").line, c = way(l), all = c[c.length - 1]!;
  if (what.write !== undefined) { const p = way(outline({ ...what, write: what.write.slice(0, n) } as What & Where, look, "shareAt").line); return clamp(p[p.length - 1]! / all); }
  let hit = 0; l.x.forEach((v, i) => { if (v <= n) hit = i; }); return c[hit]! / all;
};
export type Seen = { x: number[]; y: number[]; w: number[]; up: boolean[]; /** frames since written */ age: number[]; slow: number[]; dry: number[]; h: number[]; from: number; to: number };
/** What there is of a mark in frame f, before move and camera. null: nothing. */
export const seen = (film: Film, id: string, f: number): Seen | null => {
  const r = ready(film, id), m = r.mark, s = r.line, n = s.x.length;
  if (f < r.when[0]! || (m.shows !== undefined && f < m.shows) || (m.out !== undefined && f >= m.out)) return null;
  const turned = (m.becomes ?? []).filter((b) => f >= b.at);
  if (turned.length) {
    const list = m.becomes!, k = turned.length - 1, b = list[k]!, len = b.len ?? 26;
    const target = (q: Become) => () => { const o = outline(q, film.look, `mark "${id}", becomes at ${q.at}`); return swollen(stroke(o.line, m.pen ?? (q.draw !== undefined && /point|broad/.test(film.look.pen) ? "line" : film.look.pen), q.weight ?? m.weight ?? film.look.weight ?? o.weight, o.unit, 0), q.swell); };
    const A = k ? evenOf(list[k - 1]!, target(list[k - 1]!), list[k - 1]!.match) : evenOf(m, () => s), B = evenOf(b, target(b), b.match), t = (CURVES[b.curve ?? (b.how === "pull" ? "hand" : "glide")])(f, b.at, len);
    if (t >= 1) { const e = target(b)(), q = e.x.length; return cut({ ...e, age: new Array(q).fill(f - b.at - len * 0.6), from: 0, to: q - 1 }, m, f, e.t); }
    const q = morph(A, B, t, b.how ?? "glide"), c = q.x.length, h = q.x.map((_, i) => { const j = Math.max(1, i); return Math.atan2(q.y[j]! - q.y[j - 1]!, q.x[j]! - q.x[j - 1]!); });
    return { ...q, up: q.w.map((v, i) => i > 0 && v < 0.4), h, age: new Array(c).fill(mix(k ? 34 : 60, len * 0.4, t)), slow: new Array(c).fill(0.4), /* the brush fills again while the line moves, so nothing jumps */ dry: A.dry.map((v) => v * clamp(1 - t * 2.5)), from: 0, to: c - 1 };
  }
  let to = n - 1; if (f < r.end) { let a = 0, b = n - 1; while (b - a > 1) { const c = (a + b) >> 1; if (r.when[c]! <= f) a = c; else b = c; } const u = clamp((f - r.when[a]!) / (r.when[b]! - r.when[a]! || 1)); to = s.up[b] ? a : a + u; }
  return cut({ x: s.x, y: s.y, w: s.w, up: s.up, h: s.h, slow: s.slow, dry: s.dry, age: r.when.map((v) => f - v), from: 0, to }, m, f, s.t);
};
const cut = (v: Seen, m: Mark, f: number, t: number[]): Seen | null => {
  const find = (q: number) => { let a = 0, b = t.length - 1; if (q >= 1) return b; if (q <= 0) return 0; while (b - a > 1) { const c = (a + b) >> 1; if (t[c]! <= q) a = c; else b = c; } return a + clamp((q - t[a]!) / (t[b]! - t[a]! || 1)); };
  let { from, to } = v;
  if (m.back && f >= m.back.at) to = Math.min(to, find(1 - rest(f, m.back.at, m.back.len)));
  if (m.eat && f >= m.eat.at) from = Math.max(from, find(rest(f, m.eat.at, m.eat.len)));
  return to - from < 0.05 ? null : { ...v, from, to };
};
const ways = new WeakMap<object, number[]>();
const wayOf = (l: Line) => { let w = ways.get(l); if (!w) { let d = 0; ways.set(l, (w = l.x.map((v, i) => (d += i ? Math.hypot(v - l.x[i - 1]!, l.y[i]! - l.y[i - 1]!) : 0)))); } return w; };
/** Place of a mark in frame f: shift, turn and scale about its own x, y. */
export const moved = (film: Film, m: Mark, f: number): { x: number; y: number; rot: number; s: number; ox: number; oy: number } => {
  if (m.with) { const p = film.marks.find((q) => q.id === m.with); if (!p || p.with) throw new Error(`mark "${m.id}": with "${m.with}" must name a mark that is not itself fixed to another.`); return moved(film, p, f); }
  const b = ready(film, m.id).box, p = { x: m.x ?? (b[0] + b[2]) / 2, y: m.y ?? (b[1] + b[3]) / 2 };
  const v = { x: p.x, y: p.y, rot: m.rot ?? 0, s: 1 };
  for (const k of ["x", "y", "rot", "s"] as const) for (const q of m.move ?? []) if (q[k] !== undefined && f >= q.at) v[k] = mix(v[k], q[k]!, (CURVES[q.curve ?? "glide"])(f, q.at, q.len ?? 20));
  const rides = [m.ride ?? []].flat(), g = rides.filter((q) => f >= q.at).pop() ?? (m.x === undefined && m.y === undefined ? rides[0] : undefined);
  if (g) { const l = ready(film, g.on).line, n = l.x.length - 1, way = wayOf(l), u = mix(g.from ?? 0, g.to ?? 1, (CURVES[g.curve ?? "even"])(f, g.at, g.len)) * way[n]!; let a = 0, b = n; while (b - a > 1) { const c = (a + b) >> 1; if (way[c]! <= u) a = c; else b = c; } const t = clamp((u - way[a]!) / (way[b]! - way[a]! || 1)); v.x = mix(l.x[a]!, l.x[b]!, t); v.y = mix(l.y[a]!, l.y[b]!, t) - (g.up ?? 0); if (g.tilt) { const i = Math.max(0, a - 12), j = Math.min(n, a + 12); v.rot += g.tilt * ((((Math.atan2(l.y[j]! - l.y[i]!, l.x[j]! - l.x[i]!) * 180) / Math.PI + 270) % 180) - 90); } }
  return { ...v, rot: v.rot - (m.rot ?? 0), ox: p.x, oy: p.y };
};
/** The nib in frame f in world px, or null while no line grows. */
export const penAt = (film: Film, f: number): [number, number] | null => {
  let best: [number, number] | null = null, late = -1;
  for (const m of film.marks) { const r = ready(film, m.id), a = r.when[0]!; if (f >= a && a > late) { let i = 0, b = r.when.length - 1; if (f >= r.end) i = b; else while (b - i > 1) { const c = (i + b) >> 1; if (r.when[c]! <= f) i = c; else b = c; } const u = i === r.when.length - 1 ? 0 : clamp((f - r.when[i]!) / (r.when[i + 1]! - r.when[i]! || 1)); best = [mix(r.line.x[i]!, r.line.x[i + 1] ?? r.line.x[i]!, u), mix(r.line.y[i]!, r.line.y[i + 1] ?? r.line.y[i]!, u)]; late = a; } }
  return best;
};
const views = new WeakMap<Film, Map<number, [number, number, number]>>();
/** Camera in frame f: world point in the middle of the picture, zoom. */
export const view = (film: Film, f: number): [number, number, number] => {
  let all = views.get(film); if (!all) views.set(film, (all = new Map()));
  const known = all.get(f); if (known) return known;
  let v: [number, number, number] = [540, 960, 1];
  for (const k of film.camera ?? []) {
    if (f < k.at) break;
    let to = k.v;
    if (k.pen) { let x = 0, y = 0, n = 0; for (let q = -10; q <= 14; q++) { const o = k.of ? film.marks.find((w) => w.id === k.of) : undefined; if (k.of && !o) throw new Error(`camera at ${k.at}: of "${k.of}" is not a mark`); const at = Math.max(k.at, f + q), w = o && moved(film, o, at), p = w ? [w.x, w.y] as const : penAt(film, at); if (p) { const g = Math.exp(-((q - 2) ** 2) / 60); x += p[0] * g; y += p[1] * g; n += g; } } to = [x / (n || 1) - k.pen[0] / k.pen[2], y / (n || 1) - k.pen[1] / k.pen[2], k.pen[2]]; }
    const t = k.len === undefined && k.at === 0 ? 1 : (CURVES[k.curve ?? "glide"] ?? glide)(f, k.at, k.len ?? 24);
    // zoom on a log scale, so that it feels even
    v = [mix(v[0], to![0], t), mix(v[1], to![1], t), Math.exp(mix(Math.log(v[2]), Math.log(to![2]), t))];
  }
  all.set(f, v);
  return v;
};
/** World to screen. */
export const screen = (film: Film, f: number, x: number, y: number): [number, number] => { const [cx, cy, z] = view(film, f); return [540 + (x - cx) * z, 960 + (y - cy) * z]; };
export { soft };
