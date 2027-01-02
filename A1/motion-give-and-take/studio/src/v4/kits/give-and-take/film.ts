import { CURVES, Curve, clamp, lin, mix, soft } from "./ease";
import { RowSpec, RowState, Spot, rowAt } from "./row";
import { Line, Style, layout, startX } from "./type";

type Setting = { font?: string; wght?: number; track?: number; space?: number; pairs?: Record<string, number> };
/** rise: from below (in a circle: cut by its edge). drop: from above. swell: from nothing. cut: there at once. */
export type Way = "rise" | "drop" | "swell" | "cut";
/** A word in a circle: as large as the circle lets it, in every frame. */
export type Word = Setting & {
  /** "row.a" */
  in: string; /** \n breaks the line */ say: string;
  at: number; len?: number; how?: Way;
  out?: number; outLen?: number; outHow?: Way;
  /** how much of the circle the word fills, default 0.8: 1 touches the edge with its corners */
  fill?: number;
  /** instead of fill: height of a capital as a part of the diameter. For single letters, so that all stand equally tall */
  cap?: number;
  /** takes the size this other word would have, so that words in equal circles are set equally large */
  as?: string;
  /** px, never larger than this */
  size?: number;
  /** px of diameter at which there is no room left for the word, default 130. It is at full size from 1.15 times this */
  min?: number;
  /** from the look: on[tone of the circle] */
  tone?: string;
  /** may be cropped or too small; is not checked */
  set?: boolean;
};
/** One letter a circle, in the order of the row. */
export type Letters = Omit<Word, "in" | "say" | "as" | "size"> & { row: string; say: string; /** which circles, default all */ circles?: string[]; /** frames from letter to letter */ step?: number };
/** A free line. Where a circle lies under it, it changes its ink exactly at the edge. */
export type Text = Setting & {
  say: string; x: number; /** base line of the first line */ y: number; size: number; align?: "l" | "c" | "r"; /** distance of lines in sizes, default 1.02 */ lead?: number;
  at: number; len?: number; how?: Exclude<Way, "swell">; /** frame of each word; `at` is then not needed for the time */ beats?: number[];
  out?: number; outLen?: number; outHow?: Exclude<Way, "swell">;
  /** More letters want into the same line: it keeps its width, what stood there gets smaller, the new part comes in from the end. With align "l" or "c"; one line only */
  add?: { say: string; at: number; len?: number };
  /** x and y are measured from the middle of this circle */
  with?: string;
  /** circles lie over it */
  behind?: boolean;
  tone?: string; /** frame of its last spoken word */ last?: number; set?: boolean;
};
/** The circle grows until it is the ground. back: the ground shrinks until it is that circle, and `tone` is the ground round it. */
export type Flood = { at: number; len?: number; curve?: Curve; of: string; back?: boolean; tone?: string };
/** Camera. A point of the frame in the middle of the picture, or a circle that then fills `fill` of the width (1). */
export type View = { at: number; len?: number; curve?: Curve; x?: number; y?: number; zoom?: number; to?: string; fill?: number };
/** s: name of a sound. of: the note comes from the size of that circle, large is low. */
export type Sound = { f: number; s: string; db?: number; note?: string; of?: string; len?: number; to?: string; pan?: number; room?: number };
/** A tone that follows the size of a circle from `at` on. */
export type Sing = { of: string; at: number; len: number; db?: number };
export type Bed = { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number };
export type Look = Setting & { ground: string; ink: string; tones: Record<string, string>; /** ink of words in a circle of that tone */ on?: Record<string, string> };
export type Film = {
  id: string; frames: number; look: Look; rows: RowSpec[]; words?: Word[]; letters?: Letters[]; texts?: Text[]; flood?: Flood[]; view?: View[];
  rest_from: number; bed: Bed[]; sounds: Sound[]; sing?: Sing[]; /** notes that `of` sounds may take, default D E F# A B */ scale?: string[]; fx_db?: number; bed_db?: number;
};

export const W = 1080, H = 1920;
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mixHex = (a: string, b: string, t: number) => (t <= 0 ? a : t >= 1 ? b : "#" + hex(a).map((v, i) => Math.round(mix(v, hex(b)[i]!, t)).toString(16).padStart(2, "0")).join(""));
const split = (name: string) => { const [row, id] = name.split("."); return { row: row!, id: id! }; };
export const rowOf = (film: Film, id: string) => { const r = film.rows.find((q) => q.id === id); if (!r) throw new Error(`no row "${id}"; there are ${film.rows.map((q) => q.id).join(", ")}`); return r; };

// ---- where everything is
const memo = new WeakMap<Film, Map<string, RowState>>();
export const stateOf = (film: Film, id: string, f: number): RowState => {
  let m = memo.get(film); if (!m) memo.set(film, (m = new Map()));
  const key = id + f, hit = m.get(key); if (hit) return hit;
  const row = rowOf(film, id), s = rowAt(row, f, row.in ? spotOf(film, row.in, f) : undefined);
  if (m.size > 6000) m.clear();
  m.set(key, s); return s;
};
/** Place, radius and part of one circle: spotOf(film, "row.a", 120) */
export const spotOf = (film: Film, name: string, f: number): Spot => { const q = split(name), s = stateOf(film, q.row, f).spots.find((p) => p.id === q.id); if (!s) throw new Error(`no circle "${name}"; write it as "row.circle", with one of ${rowOf(film, q.row).circles.map((c) => `${q.row}.${c.id}`).join(", ")}`); return s; };
export const rowShown = (film: Film, row: RowSpec, f: number): boolean => (!row.show || (f >= row.show[0] && f < row.show[1])) && (!row.in || rowShown(film, rowOf(film, split(row.in).row), f));

// ---- colours
export const groundAt = (film: Film, f: number) => { let g = film.look.ground; for (const k of sorted(film.flood)) { if (k.back ? f >= k.at : f >= k.at + (k.len ?? 16)) g = k.back ? colour(film, k.tone ?? "ground", f, film.look.ground) : toneOf(film, k.of, f); } return g; };
const sorted = <T extends { at: number }>(v?: T[]) => (v ?? []).slice().sort((p, q) => p.at - q.at);
export const colour = (film: Film, t: string, f: number, ground?: string): string => (t === "ground" ? ground ?? groundAt(film, f) : t === "ink" ? film.look.ink : film.look.tones[t] ?? t);
/** Colour of a circle, with its changes. */
export const toneOf = (film: Film, name: string, f: number): string => {
  const q = split(name), row = rowOf(film, q.row), c = row.circles.find((p) => p.id === q.id); if (!c) throw new Error(`no circle "${name}"`);
  let v = c.tone === "ground" ? "ground" : colour(film, c.tone, f);
  const i = row.circles.indexOf(c), late = (k: { wave?: number }) => { const w = k.wave ?? 0; return Math.abs(w) * (w < 0 ? row.circles.length - 1 - i : i); };
  for (const k of sorted(row.keys)) { const to = k.tone?.[q.id], at = k.at + late(k); if (to && f >= at) v = mixHex(v === "ground" ? groundAt(film, f) : v, colour(film, to, f), CURVES[k.curve ?? "glide"](f, at, k.len ?? 22)); }
  return v === "ground" ? groundAt(film, f) : v;
};
const inkName = (film: Film, name: string, f: number) => { const q = split(name), row = rowOf(film, q.row); const i = row.circles.findIndex((p) => p.id === q.id); let t = row.circles[i]!.tone; for (const k of sorted(row.keys)) if (k.tone?.[q.id] && f >= k.at + Math.abs(k.wave ?? 0) * ((k.wave ?? 0) < 0 ? row.circles.length - 1 - i : i) + (k.len ?? 22) / 2) t = k.tone[q.id]!; return t; };
/** Ink of words that lie in a circle. */
export const inkOn = (film: Film, name: string, f: number) => { const t = inkName(film, name, f); return colour(film, film.look.on?.[t] ?? "ink", f); };

// ---- words in circles
export const allWords = (film: Film): Word[] => [
  ...(film.words ?? []),
  ...(film.letters ?? []).flatMap(({ row, say, circles, step, ...q }) => { const ids = circles ?? rowOf(film, row).circles.map((c) => c.id), ch = [...say]; if (ch.length !== ids.length) throw new Error(`letters "${say}": ${ch.length} letters for ${ids.length} circles; name the circles`); return ch.map((c, i) => ({ cap: 0.46, ...q, in: `${row}.${ids[i]}`, say: c, at: q.at + i * (step ?? 2), ...(q.out !== undefined ? { out: q.out + i * (step ?? 2) } : {}) })); }),
];
const styleOf = (film: Film, t: Setting, size: number): Style => ({ size, font: (t.font ?? film.look.font) as never, wght: t.wght ?? film.look.wght ?? 800, track: t.track ?? film.look.track ?? -0.03, space: t.space ?? film.look.space ?? 0.02, pairs: { ...film.look.pairs, ...t.pairs } });
export type Block = { lines: { line: Line; x: number; y: number }[]; /** from the middle to the farthest corner, at size 100 */ reach: number; cap: number };
const blocks = new Map<string, Block>();
/** Lines of a word round 0,0 at size 100, optically centred. */
export const blockOf = (film: Film, w: Word, say = w.say): Block => {
  const st = styleOf(film, w, 100), key = say + JSON.stringify(st), hit = blocks.get(key); if (hit) return hit;
  const ls = say.split("\n").map((s) => layout(s, st)), lead = 98, last = ls[ls.length - 1]!;
  const low = ls.length === 1 && /^[^A-ZÀ-ÞbdfhkltijÀ-ÿ0-9]*$/.test(say), up = low ? last.xh : ls[0]!.cap, mid = (-up + (ls.length - 1) * lead) / 2;
  const lines = ls.map((line, i) => ({ line, x: startX(line, 0, "c", false), y: i * lead - mid }));
  const reach = Math.max(...lines.map(({ line, x, y }) => Math.max(...line.glyphs.flatMap((g) => [[x + g.x0, y + g.y0], [x + g.x1, y + g.y0], [x + g.x0, y + g.y1], [x + g.x1, y + g.y1]]).map((p) => Math.hypot(p[0]!, p[1]!)))));
  const b = { lines, reach, cap: last.cap }; blocks.set(key, b); return b;
};
/** Size in px of the letters of a word at a frame, before it arrives or leaves. */
export const sizeIn = (film: Film, w: Word, r: number) => {
  const b = blockOf(film, w, w.as ?? w.say), full = Math.min(w.size ?? Infinity, w.cap !== undefined ? (w.cap * r * 2 * 100) / b.cap : ((w.fill ?? 0.8) * r * 100) / b.reach), min = w.min ?? 130;
  const t = clamp((r * 2 - min) / (min * 0.15));
  return full * t * t * (3 - 2 * t);
};
/** x, y, scale of the block, 0 when it is not there; dy is the way still to go, cut by the circle. */
export const wordAt = (film: Film, w: Word, f: number) => {
  if (f < w.at || (w.out !== undefined && f >= w.out + (w.outHow === "cut" ? 0 : w.outLen ?? 8))) return null;
  const s = spotOf(film, w.in, f), how = w.how ?? "rise", outHow = w.outHow ?? "rise";
  let k = sizeIn(film, w, s.r) / 100, dy = 0;
  if (k <= 0) return null;
  const t = how === "cut" ? 1 : soft(f + 1, w.at, w.len ?? 11);
  if (how === "swell") k *= t; else if (how !== "cut") dy += (1 - t) * s.r * 1.5 * (how === "rise" ? 1 : -1);
  if (w.out !== undefined && f >= w.out) { const q = Math.pow(lin(f + 1, w.out, w.out + (w.outLen ?? 8)), 2); if (outHow === "swell") k *= 1 - q; else dy -= q * s.r * 1.7 * (outHow === "rise" ? 1 : -1); }
  return { x: s.x, y: s.y + dy, k, spot: s };
};

// ---- free lines
export type Piece = { line: Line; x: number; y: number; dy: number; clip: [number, number] | null; /** nothing is seen beyond this x */ right?: number };
export const textAt = (film: Film, t: Text, f: number): Piece[] => {
  const how = t.how ?? "rise", len = t.len ?? 10, outLen = t.outLen ?? 7, outHow = t.outHow ?? "rise";
  const first = t.beats ? Math.min(...t.beats) : t.at;
  if (f < first || (t.out !== undefined && f >= t.out + (outHow === "cut" ? 0 : outLen))) return [];
  const st = styleOf(film, t, t.size), o = t.with ? spotOf(film, t.with, f) : { x: 0, y: 0 }, out: Piece[] = [];
  let n = 0;
  if (t.add && f >= t.add.at) {
    const a = layout(t.say, st), width = a.x1 - a.x0, all = layout(t.say + t.add.say, st), q = CURVES.glide(f + 1, t.add.at, t.add.len ?? 20), size = t.size * mix(1, width / (all.x1 - all.x0), q);
    const line = layout(t.say + t.add.say, { ...st, size }), left = o.x + startX(a, t.x, t.align ?? "l") + a.x0, go = t.out !== undefined && f >= t.out ? -Math.pow(lin(f + 1, t.out, t.out + outLen), 2) * t.size * 1.12 : 0;
    return [{ line, x: left - line.x0, y: o.y + t.y, dy: go, clip: [o.y + t.y - t.size * 0.9, o.y + t.y + t.size * 0.3], right: left + width }];
  }
  t.say.split("\n").forEach((row, i) => {
    const whole = layout(row, st), x0 = o.x + startX(whole, t.x, t.align ?? "l"), y = o.y + t.y + i * (t.lead ?? 1.02) * t.size;
    const parts: { line: Line; at: number }[] = [];
    if (t.beats) { let k = 0; for (const w of row.split(" ")) { const m = [...w].length; parts.push({ line: { ...whole, glyphs: whole.glyphs.filter((g) => g.i >= k && g.i < k + m) }, at: t.beats[n++] ?? 0 }); k += m + 1; } } else parts.push({ line: whole, at: t.at + i * 3 });
    for (const p of parts) {
      if (f < p.at) continue;
      let dy = 0; const go = t.size * 1.12;
      if (how !== "cut") dy += (1 - soft(f + 1, p.at, len)) * go * (how === "rise" ? 1 : -1);
      if (t.out !== undefined && f >= t.out) dy -= Math.pow(lin(f + 1, t.out, t.out + outLen), 2) * go * (outHow === "rise" ? 1 : -1);
      out.push({ line: p.line, x: x0, y, dy, clip: Math.abs(dy) < 0.01 ? null : [y - t.size * 0.82, y + t.size * 0.26] });
    }
  });
  return out;
};

// ---- ground and camera
export type Disc = { x: number; y: number; r: number; fill: string; key: Flood };
/** The circle that is just becoming the ground, or the ground that is just becoming a circle. */
export const floodAt = (film: Film, f: number): Disc | null => {
  for (const k of film.flood ?? []) {
    const len = k.len ?? 16; if (f < k.at || f >= k.at + len) continue;
    const s = spotOf(film, k.of, f), far = Math.hypot(Math.max(s.x, W - s.x), Math.max(s.y, H - s.y)) + 4, r0 = Math.max(4, s.r), t = CURVES[k.curve ?? "hand"](f + 1, k.at, len), v = k.back ? 1 - t : t;
    return { x: s.x, y: s.y, r: r0 * Math.pow(Math.max(1, far / r0), v), fill: toneOf(film, k.of, f), key: k };
  }
  return null;
};
export const viewAt = (film: Film, f: number) => {
  let x = W / 2, y = H / 2, z = 1;
  for (const k of sorted(film.view)) {
    if (f < k.at) break;
    const s = k.to ? spotOf(film, k.to, f) : null, t = CURVES[k.curve ?? "hand"](f, k.at, k.len ?? 30);
    const z1 = k.zoom ?? (s ? ((k.fill ?? 1) * W) / Math.max(1, s.r * 2) : z), x1 = k.x ?? s?.x ?? x, y1 = k.y ?? s?.y ?? y, zt = z * Math.pow(z1 / z, t), u = Math.abs(z1 - z) < 1e-6 ? t : (1 / zt - 1 / z) / (1 / z1 - 1 / z);
    x = mix(x, x1, u); y = mix(y, y1, u); z = zt;
  }
  return { x, y, z };
};
/** Is this thing, which began at `from`, already hidden under a ground that came later? */
export const covered = (film: Film, from: number, f: number) => (film.flood ?? []).some((k) => !k.back && from < k.at && f >= k.at + (k.len ?? 16));

// ---- notes
const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
/** Pitch of a circle: the whole width of the frame is a low D, half as wide is an octave higher. */
export const hzOf = (d: number) => Math.min(2400, 73.42 * (W / Math.max(20, d)));
/** The nearest note of the film's scale. */
export const noteOf = (film: Film, d: number) => { const names = film.scale ?? ["D", "E", "F#", "A", "B"], m = 69 + 12 * Math.log2(hzOf(d) / 440); let best = "D4", gap = 99; for (let q = 24; q < 100; q++) { const n = NOTES[q % 12]!; if (names.includes(n) && Math.abs(q - m) < gap) { gap = Math.abs(q - m); best = n + (Math.floor(q / 12) - 1); } } return best; };
