import { CURVES, Curve, mix } from "./ease";
import { Line, Style, fit as fitSize, inkWidth, layout, startX } from "./type";

export const FW = 1080, FH = 1920;
export type Box = [x: number, y: number, w: number, h: number];
type Timed = { at: number; len?: number; curve?: Curve };

/** What a part of the lines is cut out of or shifted in. Give exactly one of word, disc, rect, path. */
export type Form = {
  /** letters in the film's font; x is the middle (see align), y the base line, size in px */
  word?: string; size?: number; align?: "c" | "l" | "r"; font?: string; wght?: number; track?: number;
  /** radius, x y is the middle */ disc?: number;
  /** [w, h], x y is the middle */ rect?: [number, number]; /** corner radius of rect */ round?: number;
  /** SVG path drawn round 0,0; `s` scales it */ path?: string; s?: number;
  x: number; y: number; rot?: number;
  /** px of blur of the form: 0 a razor edge (words), 20 to 120 a soft hill */ soft?: number;
};
/** Inside the form the lines stand `by` pitches further along. 0.5 with line = half the pitch: the letters are full. */
export type Relief = Form & { by?: number; keys?: (Timed & { by?: number; x?: number; y?: number })[]; /** a set piece: not checked as text */ set?: boolean };
/** Inside the form the lines are `to` px thick. `amount` 0 to 1. */
export type Swell = Form & { to: number; amount?: number; keys?: (Timed & { amount?: number; to?: number; x?: number; y?: number })[]; set?: boolean };
/** bump: a hill under the lines; wave: runs along them (`long` px, `run` px a frame); ring: circles out of a point; round: the lines go round a disc of radius r and leave it free. `by` is px, for round 0 to 1. */
export type Bend = { kind: "bump" | "wave" | "ring" | "round"; x?: number; y?: number; r?: number; by?: number; long?: number; run?: number; keys?: (Timed & { by?: number; x?: number; y?: number; r?: number; long?: number })[] };
/** tilt: every line falls its own way; torn: every line breaks into pieces that jump across. Set back to 0 and they are combed. */
export type Unrest = Timed & { to: number; how?: "tilt" | "torn"; /** frames between the first line and the last */ spread?: number; from?: "first" | "last" | "middle" };
/** One line that leaves its field. `line` is its number counted from the one through x, y (0), downwards positive. */
export type Loose = { line: number; ink?: string; keys: (Timed & { /** px across */ shift?: number; /** thickness */ line?: number; /** px along the line from x, y of the field: where it starts and ends */ a?: number; b?: number; /** degrees against its field */ turn?: number })[] };
export type FieldKey = Timed & { slide?: number; pitch?: number; line?: number; angle?: number; x?: number; y?: number; box?: Box; disc?: [x: number, y: number, r: number] };
export type Field = {
  id: string; ink: string;
  /** takes lines, keys, bends, unrest, place and times of that field; what you write here comes on top */
  like?: string;
  /** px from line to line */ pitch?: number; /** px thickness of a line */ line?: number;
  /** degrees: 0 level, 90 upright */ angle?: number;
  /** line 0 runs through this point and the field turns round it */ x?: number; y?: number;
  /** px across the lines */ slide?: number; /** px a frame, for ever */ drift?: number;
  at?: number; out?: number;
  /** the field is seen only in here */ box?: Box; disc?: [x: number, y: number, r: number]; inside?: Form; /** and never in here */ outside?: Form;
  keys?: FieldKey[]; relief?: Relief[]; swell?: Swell[]; bend?: Bend[]; unrest?: Unrest[]; loose?: Loose[];
};
export type Say = {
  say: string; x: number; y: number; size: number; align?: "c" | "l" | "r"; ink?: string;
  in: number; out?: number; how?: "lines" | "rise" | "cut"; leave?: "lines" | "rise" | "cut"; /** frames of arrival */ len?: number;
  font?: string; wght?: number; track?: number; pairs?: Record<string, number>; lead?: number;
  /** one frame for each word when they come with the voice */ words?: number[];
  keys?: (Timed & { x?: number; y?: number; s?: number })[]; set?: boolean; last?: number;
};
export type Block = { id: string; ink: string; box: Box; round?: number; at?: number; out?: number; /** lies over the lines, under the words */ over?: boolean; keys?: (Timed & { box?: Box; round?: number })[] };
export type Look = { ground: string; inks: Record<string, string>; /** ink of the words */ type: string; font?: string; wght?: number; track?: number };
export type Film = {
  id: string; frames: number; look: Look; fields: Field[]; says?: Say[]; blocks?: Block[]; grounds?: { at: number; ink: string }[];
  /** frame of the last information */ rest_from: number;
  bed?: unknown[]; sounds?: { f: number; s: string; note?: string; db?: number; len?: number; to?: string; pan?: number; /** beat */ hz?: number; hz2?: number; /** comb */ n?: number; back?: boolean }[]; fx_db?: number; bed_db?: number;
};

export const inkOf = (film: Film, name: string) => {
  if (name === "ground") return film.look.ground;
  const c = film.look.inks[name];
  if (!c) throw new Error(`no ink called "${name}"; there are ground ${Object.keys(film.look.inks).join(" ")}`);
  return c;
};
const curveOf = (c: Curve | undefined, d: Curve) => { const g = CURVES[c ?? d]; if (!g) throw new Error(`no curve called "${c}"; there are ${Object.keys(CURVES).join(" ")}`); return g; };
/** Value of a keyed number. Every key starts from wherever the value is, so keys may overlap. */
export const track = (keys: readonly Timed[] | undefined, name: string, base: number, f: number, d: Curve = "glide") => {
  let v = base;
  for (const k of keys ?? []) { const to = (k as Record<string, unknown>)[name] as number | undefined; if (to === undefined || f < k.at) continue; v = k.len ? mix(v, to, curveOf(k.curve, d)(f, k.at, k.len)) : to; }
  return v;
};
const trackAll = <T extends readonly number[]>(keys: readonly Timed[] | undefined, name: string, base: T, f: number): T => {
  let v: number[] = [...base];
  for (const k of keys ?? []) { const to = (k as Record<string, unknown>)[name] as number[] | undefined; if (!to || f < k.at) continue; const t = k.len ? curveOf(k.curve, "glide")(f, k.at, k.len) : 1; v = v.map((q, i) => mix(q, to[i]!, t)); }
  return v as unknown as T;
};

/** A field with everything it takes from the one it is `like`. */
export const full = (film: Film, q: Field): Field => {
  if (!q.like) return q;
  const b = film.fields.find((p) => p.id === q.like);
  if (!b) throw new Error(`field "${q.id}" is like "${q.like}", but there is no such field`);
  if (b === q) throw new Error(`field "${q.id}" is like itself`);
  const { relief: _r, swell: _s, loose: _l, like: _k, ...base } = full(film, b);
  return { ...base, ...q, keys: [...(base.keys ?? []), ...(q.keys ?? [])].sort((m, n) => m.at - n.at), bend: [...(base.bend ?? []), ...(q.bend ?? [])], unrest: q.unrest ?? base.unrest };
};

export type FormAt = Form & { weight: number };
export type LooseAt = { line: number; ink?: string; shift: number; w: number; a: number; b: number; turn: number };
export type FieldAt = {
  id: string; ink: string; pitch: number; line: number; angle: number; x: number; y: number; slide: number;
  box: Box; disc?: [number, number, number]; inside?: Form; outside?: Form;
  relief: FormAt[]; swell: (FormAt & { to: number })[]; bend: { kind: Bend["kind"]; x: number; y: number; r: number; by: number; long: number; run: number }[];
  /** amount for line k */ unrest?: (k: number) => { tilt: number; torn: number }; restless: boolean; loose: LooseAt[];
};
/** Everything about one field at frame f, or nothing when it is not there. */
export const fieldAt = (film: Film, raw: Field, f: number): FieldAt | undefined => {
  const q = full(film, raw);
  if (f < (q.at ?? 0) || f >= (q.out ?? film.frames)) return;
  const v = (n: "pitch" | "line" | "angle" | "x" | "y" | "slide", base: number) => track(q.keys, n, base, f);
  const pitch = v("pitch", q.pitch ?? 32);
  const un = q.unrest ?? [], reach = 30;
  const wait = (u: Unrest, k: number) => { const p = Math.min(1, Math.abs(k) / reach), s = Math.min(1, Math.max(0, (k + reach) / (2 * reach))); return (u.spread ?? 0) * (u.from === "middle" ? p : u.from === "last" ? 1 - s : s); };
  const level = (k: number, how: "tilt" | "torn") => { let a = 0; for (const u of un) if (f >= u.at + wait(u, k)) a = mix(a, (u.how ?? "tilt") === how ? u.to : 0, u.len ? curveOf(u.curve, "glide")(f, u.at + wait(u, k), u.len) : 1); return a; };
  return {
    id: q.id, ink: q.ink, pitch, line: v("line", q.line ?? pitch / 2), angle: v("angle", q.angle ?? 0), x: v("x", q.x ?? 540), y: v("y", q.y ?? 960), slide: v("slide", q.slide ?? 0) + (q.drift ?? 0) * (f - (q.at ?? 0)),
    box: trackAll(q.keys, "box", q.box ?? [0, 0, FW, FH], f), disc: q.disc ? trackAll(q.keys, "disc", q.disc, f) : undefined, inside: q.inside, outside: q.outside,
    relief: (q.relief ?? []).map((r) => ({ ...r, x: track(r.keys, "x", r.x, f), y: track(r.keys, "y", r.y, f), weight: track(r.keys, "by", r.by ?? 0, f) })),
    swell: (q.swell ?? []).map((r) => ({ ...r, x: track(r.keys, "x", r.x, f), y: track(r.keys, "y", r.y, f), to: track(r.keys, "to", r.to, f), weight: track(r.keys, "amount", r.amount ?? (r.keys?.some((k) => k.amount !== undefined) ? 0 : 1), f) })),
    bend: (q.bend ?? []).map((b) => ({ kind: b.kind, x: track(b.keys, "x", b.x ?? 540, f), y: track(b.keys, "y", b.y ?? 960, f), r: track(b.keys, "r", b.r ?? 300, f), by: track(b.keys, "by", b.by ?? 0, f), long: track(b.keys, "long", b.long ?? 900, f), run: (b.run ?? 0) * (f - (q.at ?? 0)) })).filter((b) => Math.abs(b.by) > 1e-4),
    unrest: un.length ? (k) => ({ tilt: level(k, "tilt"), torn: level(k, "torn") }) : undefined, restless: un.some((u) => f >= u.at) && [-reach, -reach / 2, 0, reach / 2, reach].some((k) => level(k, "tilt") + level(k, "torn") > 1e-4),
    loose: (q.loose ?? []).map((l) => ({ line: l.line, ink: l.ink, shift: track(l.keys, "shift", 0, f), w: track(l.keys, "line", v("line", q.line ?? pitch / 2), f), a: track(l.keys, "a", -1600, f), b: track(l.keys, "b", 1600, f), turn: track(l.keys, "turn", 0, f) })),
  };
};
export const groundAt = (film: Film, f: number) => { let g = "ground"; for (const k of film.grounds ?? []) if (f >= k.at) g = k.ink; return inkOf(film, g); };
export const blockAt = (film: Film, b: Block, f: number) => f < (b.at ?? 0) || f >= (b.out ?? film.frames) ? undefined : { box: trackAll(b.keys, "box", b.box, f), round: track(b.keys, "round", b.round ?? 0, f), ink: inkOf(film, b.ink) };

// ---- words
export const styleOf = (look: Look, q: { size?: number; font?: string; wght?: number; track?: number; pairs?: Record<string, number> }): Style => ({ size: q.size ?? 200, font: q.font ?? look.font, wght: q.wght ?? look.wght ?? 800, track: q.track ?? look.track ?? -0.02, pairs: q.pairs });
export type SetLine = { line: Line; x: number; y: number; text: string };
/** Lines of a text (split at \n) with their start and base line, before any key. */
export const setSay = (film: Film, q: Say): SetLine[] => q.say.split("\n").map((text, i) => { const line = layout(text, styleOf(film.look, q)); return { text, line, x: startX(line, q.x, q.align ?? "c"), y: q.y + i * q.size * (q.lead ?? 1) }; });
export const boxOfSay = (film: Film, q: Say, f = q.in): [number, number, number, number] => {
  const L = setSay(film, q), s = track(q.keys, "s", 1, f), dx = track(q.keys, "x", q.x, f), dy = track(q.keys, "y", q.y, f);
  const X = (v: number) => dx + (v - q.x) * s, Y = (v: number) => dy + (v - q.y) * s;
  return [X(Math.min(...L.map((l) => l.x + l.line.x0))), Y(Math.min(...L.map((l) => l.y + l.line.top))), X(Math.max(...L.map((l) => l.x + l.line.x1))), Y(Math.max(...L.map((l) => l.y + l.line.bottom)))];
};
/** Outline of a form round 0,0 and the box it fills round its x, y. */
export const formPath = (look: Look, q: Form): { d: string; box: [number, number, number, number] } => {
  const n = [q.word !== undefined, q.disc !== undefined, q.rect !== undefined, q.path !== undefined].filter(Boolean).length;
  if (n !== 1) throw new Error("a form needs exactly one of word (with size), disc, rect, path");
  if (q.word !== undefined) {
    if (!q.size) throw new Error(`the form "${q.word}" needs a size`);
    const l = layout(q.word, styleOf(look, q)), x = startX(l, 0, q.align ?? "c");
    return { d: l.glyphs.map((g) => g.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${(Number(a) + g.x + x).toFixed(2)} ${b}`)).join(""), box: [l.x0 + x, l.top, l.x1 + x, l.bottom] };
  }
  if (q.disc !== undefined) { const r = q.disc; return { d: `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`, box: [-r, -r, r, r] }; }
  if (q.rect) { const [w, h] = q.rect, r = Math.min(q.round ?? 0, w / 2, h / 2), a = w / 2, b = h / 2; return { d: `M${-a + r} ${-b}H${a - r}A${r} ${r} 0 0 1 ${a} ${-b + r}V${b - r}A${r} ${r} 0 0 1 ${a - r} ${b}H${-a + r}A${r} ${r} 0 0 1 ${-a} ${b - r}V${-b + r}A${r} ${r} 0 0 1 ${-a + r} ${-b}Z`, box: [-a, -b, a, b] }; }
  return { d: q.path!, box: [-540, -540, 540, 540] };
};

// ---- helpers for writing a film
/** Width of the broad bands that two pitches make, in px. */
export const beat = (p1: number, p2: number) => (p1 === p2 ? Infinity : (p1 * p2) / Math.abs(p1 - p2));
/** px a frame the bands run when the first field slides by v px a frame over a second one that stands still. */
export const bandSpeed = (p1: number, p2: number, v: number) => (p1 === p2 ? Infinity : (v * p2) / (p2 - p1));
/** The `by` at which the lower lines stand fully free beside the upper ones. */
export const hair = (pitch: number, line = pitch / 2) => Math.min(line, pitch - line) / pitch;
/** Number of the line of a resting field nearest to a height (level lines) or an x (upright lines). */
export const lineNear = (pitch: number, origin: number, place: number) => Math.round((place - origin) / pitch);
/** The size at which a text is `width` px wide, at most `max`. */
export const fit = (look: Look, text: string, width: number, max = 900) => fitSize(text, width, styleOf(look, {}), max);
export const widthOf = (look: Look, text: string, size: number) => inkWidth(text, styleOf(look, { size }));
