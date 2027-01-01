import { CURVES, Curve, clamp, mix } from "./ease";
import { Box, Cutline, I, M, Pt, Solid, boxOf, cut, cutline, go, isSteep, moved, mul, put, turnAt } from "./geom";
import { Form } from "./forms";
import { Set as Word, setWord } from "./type";

export type Look = {
  ground: string; ink: string; signal: string;
  /** typeface of all words: franklin, geologica, unbounded, or one of yours */
  face?: string;
  /** width of the hair a cut leaves, px (6) */
  kerf?: number;
  /** angle of the cuts in degrees; negative rises to the right (-9) */
  angle?: number;
};
/** `y`: instead of `at`, the height in world px at which the line passes the middle of the body (steep: `x`). `at`: share of the height of the word, 0 = top of the capitals, 1 = base line (0.6). Steep cuts: share of its width, from the left. `after`: between letters, no letter is hurt. */
export type Cut = { at?: number; y?: number; x?: number; angle?: number; after?: string };
type Each = number | number[];
export type Move = {
  /** first frame; `len` frames long (10) */
  at: number; len?: number; curve?: Curve;
  /** px along the cut, from the whole word: one number for all parts, or a list from the first part (top, left) on. null keeps a part as it is */
  along?: number | (number | null)[];
  /** opens the cuts by so many px; a list gives each gap its own. `hold`: the part that stays where it is, else both sides give way */
  apart?: Each; hold?: number;
  /** only this part (along, dx, dy, s, rot, ink) or these parts */
  part?: number | number[];
  /** a part goes its own way: px from its place */
  dx?: Each; dy?: Each;
  /** without `part`: the whole body to this place, size, angle. With `part`: size and angle of the part round its own middle */
  x?: number; y?: number; s?: number; rot?: number; ink?: string;
  /** which cut direction along and apart mean, when there are two (0) */
  of?: number;
  /** parts set off one after the other by so many frames */
  step?: number;
  /** after landing the word gives way by so many px and comes back */
  recoil?: number;
  /** cut: the blade runs through. hit: a blow moves `part` by `by` px and it comes back. strain: pressed, it trembles by `by` px. turn: strips turn over and show the same strip of `to`. heal: the hair closes */
  do?: "cut" | "hit" | "strain" | "turn" | "heal";
  /** cut: only this one of the cuts (0 is the first) */
  which?: number;
  /** cut: the blade comes from the other side */
  back?: boolean;
  by?: number; to?: string;
  /** false: this move makes no sound */
  sound?: false | string;
  /** a sound at the end of the move: "thud" when a slab lands */
  lands?: string;
};
export type Blade = { ink?: string; w?: number; over?: number };
export type Body = {
  id: string; word?: string; form?: Form;
  /** base line and middle of a word, middle of a form */
  x?: number; y?: number;
  /** height of a capital in px */
  size?: number; track?: number; align?: "c" | "l" | "r"; lead?: number; pairs?: Record<string, number>; face?: string; ink?: string;
  in?: number; out?: number;
  cuts?: Cut[] | { like: string };
  /** cut by the same lines as another body and carried by its parts: a word on a slab */
  follow?: string;
  /** rides on one part of another body, as it is */
  with?: [string, number];
  /** with `with`: seen only on that part */
  inside?: boolean;
  /** lies in an opened cut of another body: [body, number of the gap]. x and y are then px from the middle of the gap, along and across. */
  gap?: [string, number];
  /** gap text stands level, not along the cut */
  level?: boolean;
  /** gap text is uncovered bit by bit while the cut opens; without it, it is there as soon as it fits and gone before it is touched */
  wipe?: true;
  /** in a steep gap: the text runs along the cut, read from below to above; x is then its way down the gap */
  run?: true;
  /** ink of each part */
  inks?: (string | null)[];
  /** ink of single signs, by sign or by its number from 0: { ".": "signal" } */
  tints?: Record<string, string>;
  rot?: number; s?: number;
  /** cut open from its first frame, in this position */
  start?: { along?: Each; apart?: Each; hold?: number; dx?: Each; dy?: Each; /** the whole body begins here and is moved to its place with x, y */ x?: number; y?: number };
  /** a line that runs with the blade and on over the edge of the word */
  blade?: Blade;
  moves?: Move[];
  /** a picture, need not be read */
  set?: true;
  /** broken on purpose, for less than a second */
  tease?: true;
  /** from this frame it has been read and is only a picture */
  spent?: number;
  /** frame of its last spoken word */
  last?: number;
};
export type Cam = { at: number; len?: number; curve?: Curve; /** world point in the middle of the picture, zoom, angle that is brought level */ v: [number, number, number, number?] };
export type Sound = { f: number; s: string; db?: number; note?: string; len?: number; to?: string; pan?: number; room?: number };
export type Film = {
  id: string; frames: number; look: Look; bodies: Body[]; camera?: Cam[]; rest_from: number;
  bed?: { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number }[];
  sounds?: Sound[];
  /** sounds the kit makes by itself from cuts, joins, blows; false: none */
  auto?: false | { db?: number; notes?: string[] };
  fx_db?: number; bed_db?: number;
};

export type Part = { glyphs: Solid[]; /** number of each sign in the word */ ids: number[]; letters: string; box: Box; mid: Pt; /** from edge to edge across the cut */ from: number; to: number };
export type Made = { body: Body; x: number; y: number; word?: Word; fams: { lines: Cutline[]; order: number[] }[]; after?: number[]; glyphs: Solid[]; chars: string[]; box: Box; dims: number[]; n: number; kerf: number };
export const byId = (film: Film, id: string) => { const b = film.bodies.find((q) => q.id === id); if (!b) throw new Error(`no body called "${id}"`); return b; };
export const inkOf = (film: Film, c?: string) => (!c ? film.look.ink : c === "ink" || c === "signal" || c === "ground" ? film.look[c] : c);

const madeCache = new WeakMap<Film, Map<string, Made>>();
/** Geometry of a body at its own place, before anything moves. */
export const make = (film: Film, id: string): Made => {
  let m = madeCache.get(film); if (!m) madeCache.set(film, (m = new Map()));
  const hit = m.get(id); if (hit) return hit;
  const b = byId(film, id), L = film.look, x = b.gap ? 0 : b.x ?? 540, y = b.gap ? 0 : b.y ?? (b.form ? 960 : 900);
  let glyphs: Solid[], chars: string[] = [], word: Word | undefined, top: number, bottom: number, x0: number, x1: number;
  if (b.word !== undefined) {
    if (!b.size) throw new Error(`"${id}" needs a size (height of a capital in px)`);
    word = setWord(b.word, b.face ?? L.face ?? "franklin", b.size, b);
    glyphs = word.glyphs.map((g) => g.solid.map((r) => r.map(([a, c]) => [a + x, c + y] as Pt))); chars = word.glyphs.map((g) => g.ch);
    const rows = b.word.split("\n").length - 1;
    top = y - b.size; bottom = y + rows * b.size * (b.lead ?? 1.45); x0 = x + word.x0; x1 = x + word.x1;
  } else if (b.form) {
    glyphs = b.form.solids.map((s) => s.map((r) => r.map(([a, c]) => [a + x, c + y] as Pt)));
    top = y - b.form.h / 2; bottom = y + b.form.h / 2; x0 = x - b.form.w / 2; x1 = x + b.form.w / 2;
  } else throw new Error(`"${id}" needs a word or a form`);
  const fams: Made["fams"] = []; let after: number[] | undefined;
  if (b.follow) { const f = make(film, b.follow); fams.push(...f.fams); if (f.after) throw new Error(`"${id}" follows "${b.follow}", which is parted between letters; use with: ["${b.follow}", part]`); }
  else if (b.cuts && !Array.isArray(b.cuts)) { const f = make(film, b.cuts.like); fams.push(...f.fams); after = f.after; }
  else if (b.cuts) {
    const list = b.cuts as Cut[];
    if (list.some((c) => c.after !== undefined)) {
      if (list.some((c) => c.after === undefined)) throw new Error(`"${id}": cuts between letters (after) and through them do not mix; use two bodies`);
      const plain = b.word!.replace(/[ \n]/g, "");
      after = list.map((c) => { const q = c.after!.replace(/[ \n]/g, ""); if (!plain.startsWith(q) || q.length >= plain.length) throw new Error(`"${id}": after "${c.after}" is not the beginning of "${b.word}"`); return q.length; }).sort((p, q) => p - q);
      fams.push({ lines: after.map((k) => { const g = word!.glyphs; return cutline(x + (g[k - 1]!.x1 + g[k]!.x0) / 2, (top + bottom) / 2, 90); }), order: after.map((_, i) => i) });
    } else list.forEach((c, i) => {
      const deg = c.angle ?? L.angle ?? -9, st = isSteep(cutline(0, 0, deg)), at = c.at ?? (st ? 0.5 : 0.6);
      const l = st ? cutline(c.x ?? mix(x0, x1, at), (top + bottom) / 2, deg) : cutline((x0 + x1) / 2, c.y ?? mix(top, bottom, at), deg);
      const fam = fams.find((f) => Math.abs(f.lines[0]!.d[0] - l.d[0]) < 1e-4 && Math.abs(f.lines[0]!.d[1] - l.d[1]) < 1e-4);
      if (fam) { fam.lines.push(l); fam.order.push(i); } else fams.push({ lines: [l], order: [i] });
    });
    for (const f of fams) { const s = f.lines.map((l, i) => ({ l, o: f.order[i]!, v: l.p[0] * l.n[0] + l.p[1] * l.n[1] })).sort((p, q) => p.v - q.v); f.lines = s.map((q) => q.l); f.order = s.map((q) => q.o); }
    if (fams.length > 2) throw new Error(`"${id}" is cut at ${fams.length} angles; two at most`);
  }
  const dims = fams.length ? fams.map((f) => f.lines.length + 1) : [1];
  const made: Made = { body: b, x, y, word, fams, after, glyphs, chars, box: boxOf(glyphs.flat()), dims, n: dims.reduce((p, q) => p * q, 1), kerf: L.kerf ?? 6 };
  m.set(id, made); return made;
};

const partCache = new WeakMap<Made, Map<string, Part[]>>();
/** The solids of all parts, shaved by half a hair on each side of every cut. Cells of two directions are numbered row by row. */
export const partsOf = (m: Made, hair: number[]): Part[] => {
  let c = partCache.get(m); if (!c) partCache.set(m, (c = new Map()));
  const key = hair.map((v) => v.toFixed(2)).join(); const hit = c.get(key); if (hit) return hit;
  let cells: { glyphs: Solid[]; ids: number[]; letters: string }[] = [{ glyphs: m.glyphs, ids: m.glyphs.map((_, i) => i), letters: m.chars.join("") }];
  if (m.after) { const e = [0, ...m.after, m.glyphs.length]; cells = e.slice(1).map((b, i) => ({ glyphs: m.glyphs.slice(e[i], b), ids: m.glyphs.slice(e[i], b).map((_, k) => e[i]! + k), letters: m.chars.slice(e[i], b).join("") })); }
  else {
    let k = 0;
    for (const f of m.fams) {
      const hs = f.lines.map((_, i) => hair[k + i]!); k += f.lines.length;
      cells = cells.flatMap((cell) => {
        const out: typeof cells = []; let rest = cell.glyphs, ids = cell.ids;
        const keep = (gs: Solid[]) => { const on = gs.map((g) => g.length > 0); return { glyphs: gs.filter((_, i) => on[i]), ids: ids.filter((_, i) => on[i]), letters: cell.letters }; };
        f.lines.forEach((l, i) => { const h = hs[i]! / 2; out.push(keep(rest.map((g) => cut(g, moved(l, -h))[0]))); const q = keep(rest.map((g) => cut(g, moved(l, h))[1])); rest = q.glyphs; ids = q.ids; });
        out.push({ glyphs: rest, ids, letters: cell.letters }); return out;
      });
    }
  }
  const f0 = m.fams[0];
  const out = cells.map((q, i): Part => {
    const box = q.glyphs.length ? boxOf(q.glyphs.flat()) : { x0: m.x, x1: m.x, y0: m.y, y1: m.y }, row = f0 ? Math.floor(i / (m.dims[1] ?? 1)) : 0;
    let from = -1e6, to = 1e6;
    if (f0) {
      const v = (p: Pt) => p[0] * f0.lines[0]!.n[0] + p[1] * f0.lines[0]!.n[1], all = m.glyphs.flat(2).map(v);
      from = row > 0 ? v(f0.lines[row - 1]!.p) : Math.min(...all); to = row < f0.lines.length ? v(f0.lines[row]!.p) : Math.max(...all);
    }
    return { ...q, box, mid: [(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2], from, to };
  });
  if (c.size > 60) c.clear();
  c.set(key, out); return out;
};

export type PartState = { al: number[]; ap: number[]; dx: number; dy: number; s: number; rot: number; ink: string; ink2?: [string, number]; /** 0 to 1: turned over */ flip: number };
export type State = { x: number; y: number; s: number; rot: number; parts: PartState[]; /** width of each hair, over all cuts in order of the parts */ hair: number[]; /** how far the blade is: 0 to 1 for each cut */ blade: { head: number; back: boolean }[]; cutYet: boolean[]; whole: boolean; flip?: { to: string } };
const each = (v: Each | (number | null)[] | undefined, i: number): number | null => (v === undefined ? null : Array.isArray(v) ? v[i] ?? null : v);
const row = (m: Made, i: number, fam: number) => (fam === 0 ? Math.floor(i / (m.dims[1] ?? 1)) : i % (m.dims[1] ?? 1));
/** Where each part of a row stands when the gaps are so wide. */
const spread = (gaps: number[], n: number, hold?: number) => {
  const p = [0]; for (let i = 1; i < n; i++) p.push(p[i - 1]! + (gaps[i - 1] ?? 0));
  const c = hold !== undefined ? p[hold]! : p[n - 1]! / 2; return p.map((v) => v - c);
};
const gapsOf = (v: Each, n: number) => Array.from({ length: n - 1 }, (_, i) => (Array.isArray(v) ? v[i] ?? 0 : v));

export const stateOf = (film: Film, id: string, f: number): State => {
  const b = byId(film, id), m = make(film, id);
  const src = b.follow ? stateOf(film, b.follow, f) : null;
  const nl = m.fams.reduce((s, q) => s + q.lines.length, 0);
  const st: State = { x: b.gap ? b.x ?? 0 : m.x, y: b.gap ? b.y ?? 0 : m.y, s: b.s ?? 1, rot: b.rot ?? 0, hair: [], blade: Array.from({ length: nl }, () => ({ head: 0, back: false })), cutYet: Array(nl).fill(false), whole: true,
    parts: Array.from({ length: m.n }, (_, i) => ({ al: [0, 0], ap: [0, 0], dx: 0, dy: 0, s: 1, rot: 0, ink: b.inks?.[i] ?? b.ink ?? "ink", flip: 0 })) };
  const open = Array<number>(nl).fill(0);
  if (b.start?.x !== undefined) st.x = b.start.x; if (b.start?.y !== undefined) st.y = b.start.y;
  if (b.start && Object.keys(b.start).some((k) => k !== "x" && k !== "y")) {
    open.fill(1); st.blade.forEach((q) => (q.head = 1)); st.cutYet.fill(true);
    const g = b.start.apart !== undefined ? spread(gapsOf(b.start.apart, m.dims[0]!), m.dims[0]!, b.start.hold) : null;
    st.parts.forEach((p, i) => { const r = row(m, i, 0); p.al[0] = each(b.start!.along, r) ?? 0; if (g) p.ap[0] = g[r]!; p.dx = each(b.start!.dx, i) ?? 0; p.dy = each(b.start!.dy, i) ?? 0; });
  }
  const moves = [...(b.moves ?? [])].sort((p, q) => p.at - q.at);
  const lineIx = (w: number) => { let k = 0; for (const q of m.fams) { const i = q.order.indexOf(w); if (i >= 0) return k + i; k += q.lines.length; } throw new Error(`"${id}" has no cut number ${w}`); };
  for (const mv of moves) {
    if (f < mv.at) continue;
    const len = mv.len ?? 10, cv = CURVES[mv.curve ?? "soft"];
    const t0 = (i: number) => clamp((f - mv.at - i * (mv.step ?? 0) + 1e-9) / Math.max(len, 1e-6));
    const mine = (i: number) => mv.part === undefined || (Array.isArray(mv.part) ? mv.part.includes(i) : mv.part === i);
    if (mv.do === "cut") {
      const which = mv.which !== undefined ? [lineIx(mv.which)] : Array.from({ length: nl }, (_, i) => i);
      which.forEach((w, i) => { const t = clamp((f - mv.at - i * (mv.step ?? 0) + 1) / len); if (t > 0) { st.blade[w] = { head: Math.pow(t, 1.25), back: !!mv.back }; open[w] = 1; st.cutYet[w] = true; } });
      continue;
    }
    if (mv.do === "heal") { const t = CURVES.click(t0(0)); for (let i = 0; i < nl; i++) { open[i]! *= 1 - t; if (t >= 1) { st.blade[i]!.head = 0; st.cutYet[i] = false; } } continue; }
    if (mv.do === "hit" || mv.do === "strain") {
      const t = t0(0), by = mv.by ?? (mv.do === "hit" ? 14 : 3);
      if (t >= 1) continue;
      const v = mv.do === "hit" ? by * (t < 0.22 ? Math.sin((t / 0.22) * Math.PI / 2) : Math.pow(1 - (t - 0.22) / 0.78, 2) * Math.cos((t - 0.22) * 9)) : by * Math.sin((f - mv.at) * 1.35) * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 0.5;
      st.parts.forEach((p, i) => { if (mine(i)) p.al[mv.of ?? 0]! += v; }); continue;
    }
    if (mv.do === "turn") { if (!mv.to) throw new Error(`"${id}": turn needs to: "<body>"`); st.flip = { to: mv.to }; st.parts.forEach((p, i) => { if (mine(i)) p.flip = CURVES[mv.curve ?? "hand"](t0(row(m, i, 0))); }); continue; }
    const fam = mv.of ?? 0, opens = mv.along !== undefined || mv.apart !== undefined || mv.dx !== undefined || mv.dy !== undefined || mv.part !== undefined;
    if (opens && nl) for (let i = 0; i < nl; i++) if (!st.cutYet[i] && (m.fams.length === 1 || lineFam(m, i) === fam) && !(Array.isArray(mv.apart) && mv.along === undefined && !mv.apart[fam ? i - m.fams[0]!.lines.length : i])) { open[i] = 1; st.blade[i]!.head = 1; st.cutYet[i] = true; }
    const g = mv.apart !== undefined ? spread(gapsOf(mv.apart, m.dims[fam]!), m.dims[fam]!, mv.hold) : null;
    let end = 0;
    st.parts.forEach((p, i) => {
      if (!mine(i)) return;
      const r = row(m, i, fam), t = cv(t0(mv.step ? (mv.part === undefined ? r : Array.isArray(mv.part) ? mv.part.indexOf(i) : 0) : 0));
      end = Math.max(end, r * (mv.step ?? 0));
      const a = each(mv.along, mv.part === undefined ? r : 0); if (a !== null) p.al[fam] = mix(p.al[fam]!, a, t);
      if (g) p.ap[fam] = mix(p.ap[fam]!, g[r]!, t);
      const list = (v: Each | undefined) => each(v, mv.part === undefined ? i : Array.isArray(mv.part) ? mv.part.indexOf(i) : 0);
      const dx = list(mv.dx), dy = list(mv.dy); if (dx !== null) p.dx = mix(p.dx, dx, t); if (dy !== null) p.dy = mix(p.dy, dy, t);
      if (mv.part !== undefined) { if (mv.s !== undefined) p.s = mix(p.s, mv.s, t); if (mv.rot !== undefined) p.rot = mix(p.rot, mv.rot, t); }
      if (mv.ink !== undefined) { if (t >= 1) { p.ink = mv.ink; p.ink2 = undefined; } else p.ink2 = [mv.ink, t]; }
    });
    if (mv.part === undefined) { const t = cv(t0(0)); if (mv.x !== undefined) st.x = mix(st.x, mv.x, t); if (mv.y !== undefined) st.y = mix(st.y, mv.y, t); if (mv.s !== undefined) st.s = mix(st.s, mv.s, t); if (mv.rot !== undefined) st.rot = mix(st.rot, mv.rot, t); }
    if (mv.recoil) { const q = f - mv.at - len - end; if (q > 0 && q < 9) { const v = mv.recoil * Math.sin(Math.min(1, q / 2) * Math.PI / 2) * Math.pow(1 - q / 9, 1.6); const l = m.fams[fam]!.lines[0]!; st.x += l.d[0] * v; st.y += l.d[1] * v; } }
    if (opens && f >= mv.at + len + end - 2 && st.parts.every((p) => still(p))) {   // everything lies where it was: the hair closes
      const t = clamp((f - (mv.at + len + end - 2)) / 2); for (let i = 0; i < nl; i++) { open[i]! *= 1 - t; if (t >= 1) { st.blade[i]!.head = 0; st.cutYet[i] = false; } }
    }
  }
  st.hair = open.map((v) => v * m.kerf);
  if (src) { st.hair = src.hair; st.blade = src.blade; st.cutYet = src.cutYet; st.parts.forEach((p, i) => { const q = src.parts[i]!; p.al = q.al; p.ap = q.ap; p.dx += q.dx; p.dy += q.dy; }); }
  st.whole = st.hair.every((v) => v < 0.05) && st.parts.every(still) && st.parts.every((p) => p.ink === st.parts[0]!.ink && !p.ink2);
  return st;
};
/** Cuts open straight up and down (steep ones sideways), so that the halves stay above each other; 1 px of it is 1 px of gap, measured across the cut. */
const open = (l: Cutline): Pt => (isSteep(l) ? [1 / l.n[0], 0] : [0, 1 / l.n[1]]);
const lineFam = (m: Made, i: number) => (i < (m.fams[0]?.lines.length ?? 0) ? 0 : 1);
const still = (p: PartState) => Math.abs(p.al[0]!) + Math.abs(p.al[1]!) + Math.abs(p.ap[0]!) + Math.abs(p.ap[1]!) + Math.abs(p.dx) + Math.abs(p.dy) + Math.abs(p.rot) + Math.abs(p.s - 1) < 1e-3 && p.flip === 0;

/** The gap k of a body as it is now: middle, direction, how wide. */
export const gapAt = (film: Film, id: string, k: number, f: number) => {
  const m = make(film, id), st = stateOf(film, id, f), l = m.fams[0]?.lines[k];
  if (!l) throw new Error(`"${id}" has no gap ${k}`);
  const w = m.dims[1] ?? 1, a = partM(film, id, k * w, f, st), b = partM(film, id, (k + 1) * w, f, st), h = st.hair[k]! / 2;
  const pa = put(a, moved(l, -h).p), pb = put(b, moved(l, h).p), o = put(a, l.p), q = put(a, [l.p[0] + l.d[0], l.p[1] + l.d[1]]), d: Pt = [q[0] - o[0], q[1] - o[1]], z = Math.hypot(...d);
  const u: Pt = [d[0] / z, d[1] / z], n: Pt = isSteep(l) ? [u[1], -u[0]] : [-u[1], u[0]], wide = (pb[0] - pa[0]) * n[0] + (pb[1] - pa[1]) * n[1];
  const anchor = put(bodyM(film, id, f, st), l.p), from = (pa[0] - anchor[0]) * n[0] + (pa[1] - anchor[1]) * n[1];   // stays under the middle of the word however far the parts slide
  const v: Pt = isSteep(l) ? [1 / n[0], 0] : [0, 1 / n[1]];
  return { mid: [anchor[0] + v[0] * (from + wide / 2), anchor[1] + v[1] * (from + wide / 2)] as Pt, d: u, n, v, wide, edge: [anchor[0] + v[0] * from, anchor[1] + v[1] * from] as Pt, line: l };
};
/** Does the text of a gap lie in it untouched? */
export const fits = (film: Film, id: string, f: number) => {
  const m = make(film, id), b = m.body; if (!b.gap) return true;
  const g = gapAt(film, b.gap[0], b.gap[1], f), st = stateOf(film, id, f), w = m.word, half = g.wide / 2 + 2;
  if (b.level && w) { const c = Math.abs(g.n[1]), l = Math.abs(g.n[0]), hw = ((w.x1 - w.x0) / 2) * st.s * l, hh = ((w.y1 - w.y0) / 2) * st.s * c; return Math.abs(st.y) + hw + hh <= half; }
  const h = w ? ((w.cap + w.xh) / 4) * st.s : 0, y0 = (w ? w.y0 : -b.form!.h / 2) * st.s + h, y1 = (w ? w.y1 : b.form!.h / 2) * st.s + h;
  if (isSteep(g.line) && !b.run && w) return Math.abs(st.y) + ((w.x1 - w.x0) / 2) * st.s <= half;
  return st.y + y0 >= -half && st.y + y1 <= half;
};
/** The whole body: place, size, angle, and what carries it. */
export const bodyM = (film: Film, id: string, f: number, st = stateOf(film, id, f)): M => {
  const m = make(film, id), b = m.body;
  if (b.follow) return bodyM(film, b.follow, f);
  let M = mul(b.gap ? go(0, 0) : go(st.x - m.x, st.y - m.y), turnAt(st.rot, m.x, m.y, st.s));
  if (b.gap) {
    const g = gapAt(film, b.gap[0], b.gap[1], f), deg = (Math.atan2(g.d[1], g.d[0]) * 180) / Math.PI, h = m.word ? ((m.word.cap + m.word.xh) / 4) * st.s : 0;
    const a = b.level ? 0 : isSteep(g.line) ? (b.run ? deg - 180 * (deg > 0 ? 1 : 0) : deg - 90 * Math.sign(deg)) : deg, r = (a * Math.PI) / 180;
    M = mul(mul(go(g.mid[0] + g.d[0] * st.x + g.v[0] * st.y - Math.sin(r) * h, g.mid[1] + g.d[1] * st.x + g.v[1] * st.y + Math.cos(r) * h), turnAt(a, 0, 0)), M);
  }
  if (b.with) M = mul(partM(film, b.with[0], b.with[1], f), M);
  return M;
};
export const partM = (film: Film, id: string, i: number, f: number, st = stateOf(film, id, f)): M => {
  const m = make(film, id), p = st.parts[i]; if (!p) throw new Error(`"${id}" has no part ${i}`);
  let M: M = I, x = p.dx, y = p.dy;
  m.fams.forEach((q, k) => { const l = q.lines[0]!; const v = open(l); x += l.d[0] * p.al[k]! + v[0] * p.ap[k]!; y += l.d[1] * p.al[k]! + v[1] * p.ap[k]!; });
  if (p.s !== 1 || p.rot) { const c = partsOf(m, st.hair)[i]!.mid; M = turnAt(p.rot, c[0], c[1], p.s); }
  return mul(bodyM(film, id, f, st), mul(go(x, y), M));
};
/** A strip on its long axis: how much of it is seen (-1 to 1, below 0 its back). */
export const flipM = (m: Made, part: Part, c: number): M => {
  const l = m.fams[0]!.lines[0]!, k = Math.max(0.001, Math.abs(c)), mid = (part.from + part.to) / 2, [a, b] = l.n, v = (1 - k) * mid;
  return [1 + (k - 1) * a * a, (k - 1) * a * b, (k - 1) * a * b, 1 + (k - 1) * b * b, a * v, b * v];
};

/** Camera as a matrix from the world to the screen. */
export const cameraAt = (film: Film, f: number): M => {
  const keys = film.camera ?? []; if (!keys.length) return I;
  let v = [...keys[0]!.v, 0].slice(0, 4) as number[];
  for (const k of keys.slice(1)) { if (f < k.at) break; const t = CURVES[k.curve ?? "glide"](clamp((f - k.at) / (k.len ?? 20))), w = [...k.v, 0]; v = v.map((q, i) => (i === 2 ? q * Math.pow(w[i]! / q, t) : mix(q, w[i]!, t))); }
  return mul(go(540, 960), mul(turnAt(-v[3]!, 0, 0, v[2]), go(-v[0]!, -v[1]!)));
};

/** Which bodies are only the back of another, and when. */
export const backOf = (film: Film, id: string) => film.bodies.find((b) => b.moves?.some((m) => m.do === "turn" && m.to === id));
/** The last frame in which a body can be on screen, and the first. */
export const life = (film: Film, id: string): [number, number] => {
  const b = byId(film, id), up = b.gap?.[0] ?? b.with?.[0] ?? b.follow, [i, o] = up ? life(film, up) : [0, film.frames];
  return [Math.max(b.in ?? 0, i), Math.min(b.out ?? film.frames, o)];
};
export type { Solid };
