import { CURVES, Curve, mix } from "./ease";
import { Line, layout, startX } from "./type";
import { Box, M, arc, boxIn, boxPath, mul, place, shiftPath } from "./shapes";

/** `a` lies above a level border (angle 0) and left of an upright one (angle 90); `b` is the other. */
export type Half = "a" | "b";
/** both: one in each half, in register. across: one thing in the frame, cut by the border, each part in the ink of its half. over: on top of both, never cut. */
export type Side = Half | "both" | "across" | "over";
export type Num = "x" | "y" | "rot" | "s" | "w" | "h" | "r" | "line" | "round";
/** Names only what changes. Keys for different values may overlap; for one value the later key takes over from where the thing is. */
export type Key = { at: number; len?: number; curve?: Curve; /** changes colour in the same time */ tone?: string } & Partial<Record<Num, number>>;
/** border: out of the border. edge: over the edge of the frame, away from the border. left right top bottom: wiped open from that side. cut: there at once. */
export type Way = "border" | "edge" | "left" | "right" | "top" | "bottom" | "cut";
export type In = { /** not needed with `beats` */ at?: number; len?: number; from?: Way; curve?: Curve };
export type Out = { at: number; len?: number; to?: Way; curve?: Curve };
type Props = {
  /** both, a, b: from the seat of the half. across, over: in the frame */
  x?: number; y?: number; rot?: number; s?: number;
  /** "ink" (default), "second", "ground", "other" (ground of the other half), or a colour */
  tone?: string;
  keys?: Key[]; in?: In; out?: Out;
  /** first frame, frame after the last */
  show?: [number, number];
  /** motions keys cannot say; `now` is the state from the keys */
  live?: (f: number, now: Record<Num, number>) => Partial<Record<Num, number>>;
  /** word, sheet */
  say?: string; size?: number; align?: "l" | "c" | "r"; lead?: number; font?: string; wght?: number; wdth?: number; track?: number; space?: number; pairs?: Record<string, number>;
  /** the frame each word arrives; `in` then says how, its `at` is not used */
  beats?: number[];
  w?: number; h?: number; r?: number; line?: number; round?: number;
  d?: string;
  /** half: the side its round back looks to */
  face?: "left" | "right" | "top" | "bottom";
  /** sheet: with align "l" or "r" its word keeps this distance from the edge, in px; 0.36 of the size */
  pad?: number;
  /** sheet: colour of its word */
  write?: string;
};
export type Kind = "word" | "sheet" | "disc" | "ring" | "box" | "half" | "path";
export type Item = Props & {
  kind: Kind; side: Side; id?: string;
  /** the differences: what is otherwise in this half */
  a?: Props; b?: Props;
  /** b does everything this many frames after a; negative: before */
  late?: number;
  /** b stands and moves as in a mirror at the border */
  mirror?: boolean;
  /** goes, turns and leaves with that thing; x and y are then measured from its middle */
  with?: string;
  /** turns with the border */
  turns?: boolean;
  /** a set piece: may be cropped or covered, is not checked */
  set?: boolean;
  /** frame of the last spoken word, for lines that build with the voice */
  last?: number;
};
export type Tones = { ground: string; ink: string; second?: string };
export type Look = { a: Tones; b: Tones; /** paper and writing of sheets */ sheet?: { paper: string; ink: string }; font?: string; wght?: number; wdth?: number; track?: number; space?: number };
/** `carry` 0: the halves stay where they are and are covered or laid open. 1: what is in them goes along. Turns carry unless told otherwise, pushes do not. */
export type BorderKey = { at: number; len?: number; curve?: Curve; x?: number; y?: number; angle?: number; /** degrees on top of `angle`: the border leans, the two halves and what is in them stay */ lean?: number; apart?: number; carry?: number };
export type Border = { x?: number; y?: number; angle?: number; lean?: number; /** px from the border to the seat of each half: 260 level, 270 upright */ apart?: number; keys?: BorderKey[]; /** a drawn line, for films that need one; at least 6 px */ line?: number; tone?: string; live?: (f: number, now: { x: number; y: number; angle: number }) => Partial<{ x: number; y: number; angle: number }> };
export type ToneKey = { at: number; len?: number; curve?: Curve; a?: Partial<Tones>; b?: Partial<Tones> };
/** How far the ink of a half steps back towards its ground, 0 to 1. */
export type Quiet = { at: number; len?: number; a?: number; b?: number };
export type Sound = { f: number; s: string; db?: number; note?: string; len?: number; to?: string; pan?: number; room?: number };
export type Bed = { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number };
export type Film = { id: string; frames: number; look: Look; border: Border; items: Item[]; tones?: ToneKey[]; quiet?: Quiet[]; rest_from: number; bed: Bed[]; sounds: Sound[]; fx_db?: number; bed_db?: number };

const W = 1080, H = 1920, rad = (d: number) => (d * Math.PI) / 180;
const ordered = <T extends { at: number }>(k: T[] | undefined) => (k ?? []).slice().sort((p, q) => p.at - q.at);
/** Where the border is, where it looks (towards b), and the two seats. */
export type Line2 = { x: number; y: number; angle: number; nx: number; ny: number; seats: Record<Half, [number, number]> };
export const borderAt = (film: Film, f: number): Line2 => {
  const b = film.border;
  let x = b.x ?? W / 2, y = b.y ?? 785, angle = b.angle ?? 0, sx = x, sy = y, sa = angle, lean = b.lean ?? 0, apart = b.apart;
  for (const k of ordered(b.keys)) {
    if (f < k.at) break;
    const t = CURVES[k.curve ?? "glide"](f, k.at, k.len), c = k.carry ?? 0, ct = k.carry ?? 1;
    if (k.x !== undefined) { sx = mix(sx, sx + (k.x - x) * c, t); x = mix(x, k.x, t); }
    if (k.y !== undefined) { sy = mix(sy, sy + (k.y - y) * c, t); y = mix(y, k.y, t); }
    if (k.angle !== undefined) { sa = mix(sa, sa + (k.angle - angle) * ct, t); angle = mix(angle, k.angle, t); }
    if (k.lean !== undefined) lean = mix(lean, k.lean, t);
    if (k.apart !== undefined) apart = mix(apart ?? Math.abs(Math.cos(rad(sa))) * 260 + Math.abs(Math.sin(rad(sa))) * 270, k.apart, t);
  }
  angle += lean;
  if (b.live) { const q = b.live(f, { x, y, angle }); x = q.x ?? x; y = q.y ?? y; angle = q.angle ?? angle; }
  const nx = Math.sin(rad(angle)), ny = Math.cos(rad(angle)), ux = Math.sin(rad(sa)), uy = Math.cos(rad(sa)), e = apart ?? Math.abs(ux) * 270 + Math.abs(uy) * 260;
  return { x, y, angle, nx, ny, seats: { a: [sx - ux * e, sy - uy * e], b: [sx + ux * e, sy + uy * e] } };
};
/** Which half a point of the frame lies in. */
export const halfAt = (l: Line2, x: number, y: number): Half => ((x - l.x) * l.nx + (y - l.y) * l.ny > 0 ? "b" : "a");
/** The half b as an outline in the frame. */
export const halfPath = (l: Line2) => { const r = 6000, ax = l.ny * r, ay = -l.nx * r, p = [[l.x - ax, l.y - ay], [l.x + ax, l.y + ay], [l.x + ax + l.nx * r, l.y + ay + l.ny * r], [l.x - ax + l.nx * r, l.y - ay + l.ny * r]]; return "M" + p.map((q) => `${q[0]!.toFixed(3)} ${q[1]!.toFixed(3)}`).join("L") + "Z"; };
/** Is something left of each half in the frame? */
export const halvesIn = (l: Line2): Record<Half, boolean> => { const d = [[0, 0], [W, 0], [W, H], [0, H]].map(([x, y]) => (x! - l.x) * l.nx + (y! - l.y) * l.ny); return { a: d.some((q) => q < -0.01), b: d.some((q) => q > 0.01) }; };

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mixHex = (a: string, b: string, t: number) => (t <= 0 ? a : t >= 1 ? b : "#" + hex(a).map((v, i) => Math.round(mix(v, hex(b)[i]!, t)).toString(16).padStart(2, "0")).join(""));
/** The colours of both halves at a frame, without `quiet`. */
export const tonesAt = (film: Film, f: number): Record<Half, Required<Tones>> => {
  const now = Object.fromEntries((["a", "b"] as const).map((h) => [h, { second: film.look[h].ink, ...film.look[h] }])) as Record<Half, Required<Tones>>;
  for (const k of ordered(film.tones)) if (f >= k.at) for (const h of ["a", "b"] as const) for (const c of ["ground", "ink", "second"] as const) { const to = k[h]?.[c]; if (to) now[h][c] = mixHex(now[h][c], to, CURVES[k.curve ?? "hand"](f, k.at, k.len ?? 14)); }
  return now;
};
export const quietAt = (film: Film, h: Half, f: number) => { let v = 0; for (const k of ordered(film.quiet)) if (f >= k.at && k[h] !== undefined) v = mix(v, k[h]!, CURVES.hand(f, k.at, k.len ?? 12)); return v; };

/** One thing as it is in one half, with its differences. */
export const inHalf = (it: Item, h: Half): Props => ({ ...it, ...(it[h] ?? {}) });
export const keyed = (start: number, keys: Key[] | undefined, name: Num, f: number) => {
  let v = start;
  for (const k of ordered(keys)) if (f >= k.at && k[name] !== undefined) v = mix(v, k[name]!, CURVES[k.curve ?? "glide"](f, k.at, k.len));
  return v;
};
const START: Record<Num, number> = { x: 0, y: 0, rot: 0, s: 1, w: 0, h: 0, r: 0, line: 0, round: 0 };
export const stateOf = (q: Props, f: number) => {
  const v = {} as Record<Num, number>;
  for (const k of Object.keys(START) as Num[]) v[k] = keyed(q[k] ?? START[k], q.keys, k, f);
  return q.live ? { ...v, ...q.live(f, { ...v }) } : v;
};
export const find = (film: Film, id: string) => { const q = film.items.find((i) => i.id === id); if (!q) throw new Error(`no item with id "${id}"; there are ${film.items.map((i) => i.id).filter(Boolean).join(", ") || "none"}`); return q; };

export type Set = { lines: { line: Line; x: number; y: number }[]; words: { say: string; d: string; box: Box }[]; d: string; box: Box };
const sets = new Map<string, Set>();
const around = (b: Box[]): Box => [Math.min(...b.map((q) => q[0])), Math.min(...b.map((q) => q[1])), Math.max(...b.map((q) => q[2])), Math.max(...b.map((q) => q[3]))];
/** A word or several lines (\n) round its own point: x by `align`, y is the base line of the first line. On a sheet the lines stand in its optical middle. */
export const typeOf = (film: Film, q: Props, kind: Kind = "word"): Set => {
  const { font = film.look.font, wght = film.look.wght, wdth = film.look.wdth, track = film.look.track ?? -0.03, space = film.look.space, size = 100, say = "", align = "c", pairs, lead = 0.96, pad = size * 0.36, w = 0 } = q, side = kind !== "sheet" || align === "c" ? 0 : align === "l" ? pad - w / 2 : w / 2 - pad;
  const key = JSON.stringify([font, wght, wdth, track, space, size, say, align, pairs, lead, kind, side]), hit = sets.get(key);
  if (hit) return hit;
  const rows = say.split("\n"), set0 = rows.map((t) => layout(t, { size, font, wght, wdth, track, space, pairs })), base = kind === "sheet" ? set0[0]!.cap / 2 - ((rows.length - 1) * size * lead) / 2 : 0;
  const lines = set0.map((line, i) => ({ line, x: startX(line, side, align), y: base + i * size * lead })), words: Set["words"] = [];
  lines.forEach(({ line, x, y }, r) => {
    let from = 0;
    for (const w of rows[r]!.split(" ")) {
      const g = line.glyphs.filter((p) => p.i >= from && p.i < from + [...w].length);
      if (g.length) words.push({ say: w, d: g.map((p) => shiftPath(p.d, x + p.x, y)).join(""), box: [x + Math.min(...g.map((p) => p.x0)), y + Math.min(...g.map((p) => p.y0)), x + Math.max(...g.map((p) => p.x1)), y + Math.max(...g.map((p) => p.y1))] });
      from += [...w].length + 1;
    }
  });
  const set: Set = { lines, words, d: words.map((w) => w.d).join(""), box: around(words.map((w) => w.box)) };
  if (sets.size > 800) sets.clear();
  sets.set(key, set);
  return set;
};
const TURN = { right: -90, bottom: 0, left: 90, top: 180 };
const formOf = (film: Film, kind: Kind, q: Props, v: Record<Num, number>): { d: string; box: Box } => {
  switch (kind) {
    case "disc": return { d: v.r > 0 ? arc(v.r) + "Z" : "", box: [-v.r, -v.r, v.r, v.r] };
    case "ring": return { d: v.r > 0 ? arc(v.r) + "Z" + (v.r > v.line ? arc(v.r - v.line, 0, 360, true) + "Z" : "") : "", box: [-v.r, -v.r, v.r, v.r] };
    case "half": { const a = TURN[q.face ?? "top"]; return { d: v.r > 0 ? arc(v.r, a, a + 180) + "Z" : "", box: [-v.r, -v.r, v.r, v.r] }; }
    case "box": case "sheet": return { d: boxPath(-v.w / 2, -v.h / 2, v.w, v.h, v.round), box: [-v.w / 2, -v.h / 2, v.w / 2, v.h / 2] };
    case "path": { const c = [...(q.d ?? "").matchAll(/-?\d+(?:\.\d+)?/g)].map(Number), xs = c.filter((_, i) => i % 2 === 0), ys = c.filter((_, i) => i % 2); return { d: q.d ?? "", box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }; }
    case "word": { const t = typeOf(film, q); return { d: t.d, box: t.box }; }
  }
};
export const boxOf = (film: Film, it: Item, h: Half, f: number): Box => { const q = inHalf(it, h); return formOf(film, it.kind, q, stateOf(q, f)).box; };

/** One outline with its place and colour. `half`: the half it is cut to; over: none. `clip` lies in the frame. */
export type Act = { half: Half | "over"; item: number; d: string; m: M; fill: string; clip?: { d: string; m: M }; word?: string };
const seatedIn = (it: Item) => it.side !== "across" && it.side !== "over";
/** Is it there at this frame, in this half (`late` counted in)? */
export const shown = (film: Film, it: Item, h: Half, f: number): boolean => {
  const q = inHalf(it, h), t = h === "b" ? f - (it.late ?? 0) : f;
  if (q.show && (t < q.show[0] || t >= q.show[1])) return false;
  if (q.in && !q.beats && t < (q.in.at ?? 0)) return false;
  if (q.beats && t < Math.min(...q.beats)) return false;
  if (q.out && t >= q.out.at + (q.out.to === "cut" ? 0 : (q.out.len ?? 10))) return false;
  return !it.with || shown(film, find(film, it.with), h, f);
};
/** How far a box has to go along a direction until it has left the frame. */
const gone = (b: Box, dx: number, dy: number) => Math.max(0, Math.min(Math.abs(dx) < 0.01 ? Infinity : dx > 0 ? (W - b[0]) / dx : b[2] / -dx, Math.abs(dy) < 0.01 ? Infinity : dy > 0 ? (H - b[1]) / dy : b[3] / -dy)) + 4;
const travel = (l: Line2, h: Half, way: Way, b: Box, amount: number): [number, number] => {
  const s = h === "a" ? 1 : -1;   // towards the border
  if (way === "border") { const far = Math.max(...[[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(([x, y]) => ((l.x - x!) * l.nx + (l.y - y!) * l.ny) * s)); const k = Math.max(0, far + 3) * amount * s; return [l.nx * k, l.ny * k]; }
  if (way === "edge") { const k = gone(b, -l.nx * s, -l.ny * s) * amount * -s; return [l.nx * k, l.ny * k]; }
  return [0, 0];
};
/** Place of a thing in one half, without its arrival. */
export const placeOf = (film: Film, it: Item, h: Half, f: number, deep = 0): M => {
  if (deep > 8) throw new Error(`"${it.id}" goes with itself`);
  const l = borderAt(film, f), q = inHalf(it, h), t = h === "b" ? f - (it.late ?? 0) : f, v = stateOf(q, t), rot = v.rot - (it.turns ? l.angle : 0);
  if (it.with) { const p = find(film, it.with), w = placeOf(film, p, h, f, deep + 1), s = slideOf(film, p, h, f); return mul([1, 0, 0, 1, s[0], s[1]], mul(w, place(v.x, v.y, rot, v.s))); }
  if (!seatedIn(it)) return place(v.x, v.y, rot, v.s);
  const [sx, sy] = l.seats[h];
  if (h === "b" && it.mirror) {
    // the middle of the thing is mirrored, the thing itself stays the right way round
    const b = formOf(film, it.kind, q, v).box, cx = (b[0] + b[2]) / 2, cy = it.kind === "word" ? -typeOf(film, q).lines[0]!.line.xh / 2 : (b[1] + b[3]) / 2, x = v.x + cx, y = v.y + cy, k = 2 * (x * l.nx + y * l.ny);
    return place(sx + x - k * l.nx - cx, sy + y - k * l.ny - cy, -rot, v.s);
  }
  return place(sx + v.x, sy + v.y, rot, v.s);
};
const motion = (q: Props, t: number, at: number): { way: Way; k: number } | null => {
  if (q.out && t >= q.out.at) { const way = q.out.to ?? "border"; return { way, k: CURVES[q.out.curve ?? "leave"](t, q.out.at, q.out.len ?? 10) }; }
  if (q.in && t < at + (q.in.len ?? 12)) { const way = q.in.from ?? "border"; return { way, k: 1 - CURVES[q.in.curve ?? "soft"](t, at, q.in.len ?? 12) }; }
  return null;
};
/** The way still to go of an arrival or already gone of a leaving, in the frame. */
export const slideOf = (film: Film, it: Item, h: Half, f: number, box?: Box, at?: number): [number, number] => {
  const q = inHalf(it, h), t = h === "b" ? f - (it.late ?? 0) : f, go = motion(q, t, at ?? q.in?.at ?? 0);
  if (!go) return [0, 0];
  const m = placeOf(film, it, h, f);
  return travel(borderAt(film, f), h, go.way, boxIn(m, box ?? formOf(film, it.kind, q, stateOf(q, t)).box), go.k);
};
const openPart = (b: Box, way: Way, k: number, leaving: boolean): string => {
  const x0 = b[0] - 4, y0 = b[1] - 4, w = b[2] - b[0] + 8, h = b[3] - b[1] + 8, s = 1 - k;   // s: what is open. Leaving: it closes from the same side
  const far = leaving ? k : 0;
  if (way === "left") return boxPath(x0 + w * far, y0, w * s, h);
  if (way === "right") return boxPath(x0 + w * (1 - s - far), y0, w * s, h);
  if (way === "top") return boxPath(x0, y0 + h * far, w, h * s);
  return boxPath(x0, y0 + h * (1 - s - far), w, h * s);
};
const WIPES: Way[] = ["left", "right", "top", "bottom"];

/** Everything on the frame at f, in order: a, then b, then over. The renderer draws this list and the check reads it. */
export const actsOf = (film: Film, f: number): Act[] => {
  const l = borderAt(film, f), inside = halvesIn(l), tones = tonesAt(film, f), out: Act[] = [];
  const colour = (name: string, h: Half, still = false) => {
    const t = tones[h], o = tones[h === "a" ? "b" : "a"], c = name === "ink" ? t.ink : name === "second" ? t.second : name === "ground" ? t.ground : name === "other" ? o.ground : name;
    return still ? c : mixHex(c, t.ground, quietAt(film, h, f));
  };
  const add = (half: Half | "over", h: Half, it: Item, item: number) => {
    if (!shown(film, it, h, f)) return;
    const q = inHalf(it, h), t = h === "b" ? f - (it.late ?? 0) : f, v = stateOf(q, t), m0 = placeOf(film, it, h, f), form = formOf(film, it.kind, q, v), go = motion(q, t, q.in?.at ?? 0);
    const sheet = it.kind === "sheet", still = half === "over";
    let tone = colour(q.tone ?? (sheet ? film.look.sheet?.paper ?? "#FFFFFF" : "ink"), h, still);
    for (const k of ordered(q.keys)) if (k.tone && t >= k.at) tone = mixHex(tone, colour(k.tone, h, still), CURVES[k.curve ?? "glide"](t, k.at, k.len));
    const moved = (d: [number, number]): M => mul([1, 0, 0, 1, d[0], d[1]], m0);
    if (it.kind === "word" && q.beats && !(q.out && t >= q.out.at)) {
      typeOf(film, q).words.forEach((w, i) => {
        const at = q.beats![Math.min(i, q.beats!.length - 1)]!; if (t < at) return;
        const g = motion(q, t, at), wipe = g && WIPES.includes(g.way) ? { d: openPart(w.box, g.way, g.k, false), m: m0 } : undefined;
        out.push({ half, item, d: w.d, m: g ? moved(travel(l, h, g.way, boxIn(m0, w.box), g.k)) : m0, fill: tone, clip: wipe, word: w.say });
      });
      return;
    }
    const m = moved(slideOf(film, it, h, f)), clip = go && WIPES.includes(go.way) ? { d: openPart(form.box, go.way, go.k, !!q.out && t >= q.out.at), m } : undefined;
    if (form.d) out.push({ half, item, d: form.d, m, fill: tone, clip });
    if (sheet && q.say && form.d) out.push({ half, item, d: typeOf(film, q, "sheet").d, m, fill: colour(q.write ?? film.look.sheet?.ink ?? "#141414", h, still), clip: clip ?? { d: form.d, m } });
  };
  for (const h of ["a", "b"] as const) if (inside[h]) film.items.forEach((it, i) => { if (it.side === h || it.side === "both" || it.side === "across") add(h, h, it, i); });
  film.items.forEach((it, i) => { if (it.side === "over") add("over", "a", it, i); });
  return out;
};

/** Ready moves for `border.keys`; spread them in: keys: [...hesitate(40, { from: 785, to: 1300 })] */
/** Goes most of the way, loses heart and falls back a little, waits, then does it. 46 frames at the default. */
export const hesitate = (at: number, o: { from: number; to: number; axis?: "x" | "y"; wait?: number; carry?: number }): BorderKey[] => { const k = o.axis ?? "y", d = o.to - o.from, c = o.carry === undefined ? {} : { carry: o.carry }; return [{ at, len: 14, curve: "soft", [k]: o.from + d * 0.38, ...c }, { at: at + 15, len: 12, curve: "hand", [k]: o.from + d * 0.3, ...c }, { at: at + 27 + (o.wait ?? 6), len: 16, curve: "glide", [k]: o.to, ...c }]; };
/** Something hits the border: it gives way `px` and comes back. 12 frames. */
export const knock = (at: number, o: { from: number; px?: number; axis?: "x" | "y" }): BorderKey[] => { const k = o.axis ?? "y"; return [{ at, len: 3, curve: "soft", [k]: o.from + (o.px ?? 18) }, { at: at + 3, len: 9, curve: "hand", [k]: o.from }]; };
/** Leans by `by` degrees and is level again: the balance of the two halves is in question. What stands in the halves does not move. */
export const tip = (at: number, o: { by?: number; len?: number; wait?: number } = {}): BorderKey[] => { const n = o.len ?? 20; return [{ at, len: n, curve: "hand", lean: o.by ?? 6 }, { at: at + n + (o.wait ?? 8), len: n, curve: "heavy", lean: 0 }]; };
/** The border creeps: `steps` small moves with a rest after each, for "a little every day". */
export const creep = (at: number, o: { from: number; to: number; steps: number; every?: number; len?: number; axis?: "x" | "y"; carry?: number }): BorderKey[] => { const k = o.axis ?? "y", every = o.every ?? 14; return Array.from({ length: o.steps }, (_, i) => ({ at: at + i * every, len: o.len ?? 9, curve: "soft" as const, [k]: o.from + ((o.to - o.from) * (i + 1)) / o.steps, ...(o.carry === undefined ? {} : { carry: o.carry }) })); };
/** A thing handed over the border: an `across` item, so it takes the ink of the half it is in. Give it the rest of its props. */
export const handOver = (it: Omit<Item, "side" | "x" | "y" | "keys">, o: { from: [number, number]; to: [number, number]; at: number; len?: number; curve?: Curve; keys?: Key[] }): Item => ({ ...it, side: "across", x: o.from[0], y: o.from[1], keys: [{ at: o.at, len: o.len ?? 20, curve: o.curve ?? "glide", x: o.to[0], y: o.to[1] }, ...(o.keys ?? [])] });
/** A thing is thrown: x at one speed, up to `top` and down to `y`. For `keys` of a disc, spread in. */
export const hop = (at: number, o: { x: number; top: number; y: number; len?: number }): Key[] => { const n = o.len ?? 18; return [{ at, len: n, curve: "even", x: o.x }, { at, len: n / 2, curve: "soft", y: o.top }, { at: at + n / 2, len: n / 2, curve: "leave", y: o.y }]; };
/** How much of the frame belongs to a, 0 to 1. */
export const shareOfA = (film: Film, f: number) => { const l = borderAt(film, f); let n = 0; for (let y = 20; y < H; y += 40) for (let x = 20; x < W; x += 40) if (halfAt(l, x, y) === "a") n++; return n / (27 * 48); };
