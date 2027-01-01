import { blend } from "./blend";
import { clamp, chance, Curve, CURVES, fall, hand, leave, lin, mix, soft, tint } from "./ease";
import { Face, FaceName, FACES } from "./faces";

export type Side = "l" | "c" | "r";
export type Enter = "cut" | "drop" | "push" | "rise" | "left" | "right" | "grow" | "spell" | "knock";
export type Exit = "cut" | "up" | "down" | "left" | "right" | "shrink" | "drain" | "sink" | "topple" | "shoved";
export type Manner = "say" | "shout" | "aside" | "whisper" | "mutter";
/** A role: who speaks. `side` is where it stands, `tempo` frames from word to word, `caps` speaks in capitals, `scale` times the size of the others, `track` letter space in thousandths. */
export type Role = { face: FaceName; colour: string; side?: Side; enter?: Enter; exit?: Exit; tempo?: number; caps?: boolean; scale?: number; track?: number };
export type Move = { at: number; len?: number; x?: number; y?: number; size?: number; rot?: number; colour?: string; curve?: Curve };
export type Recast = { at: number; word: number | string; to: string; how?: "cut" | "blend" | "run" | "spread"; len?: number; via?: string[]; say?: string };
export type Line = {
  id: string; role: string; say: string; at: number; out?: number;
  x?: number; y?: number; align?: Side; size?: number; width?: number; block?: boolean; gap?: number; lead?: number; rot?: number; colour?: string;
  manner?: Manner; beats?: number[]; enter?: Enter; exit?: Exit; exitLen?: number; enterLen?: number;
  moves?: Move[]; recast?: Recast[]; stop?: { at: number; after: number }; push?: { by: string; dx?: number; dy?: number; len?: number }[];
  from?: { line: string; len?: number }; shiver?: { at: number; len: number; px?: number }[]; tip?: { at: number; len?: number; rot: number; curve?: Curve }[]; open?: { at: number; len?: number; px: number; curve?: Curve }[]; shove?: string; under?: { at: number; colour: string }; deep?: boolean; drift?: number; climb?: number; set?: boolean; over?: boolean; quick?: boolean;
};
export type Ground = { at: number; colour: string; how?: "cut" | "up" | "down" | "left" | "right"; len?: number; top?: number; bottom?: number; from?: number };
export type Film = {
  id: string; frames: number; cast: Record<string, Role>; grounds: Ground[]; lines: Line[]; rest_from: number;
  bed?: Record<string, unknown>[]; sounds?: Record<string, unknown>[]; fx_db?: number; bed_db?: number;
};
/** One letter as it stands in a frame. `box` is its ink on the screen. */
export type Sign = { key: string; d: string; x: number; y: number; s: number; rot: number; fill: string; line: string; word: number; ch: string; role: string; box: [number, number, number, number]; clip?: [number, number, number, number]; under?: { fill: string; band: [number, number, number, number] }; still: boolean };

export const MANNERS: Record<Manner, Partial<Line>> = {
  say: { size: 88 }, shout: { width: 920, block: true, enter: "drop" }, aside: { size: 46, enter: "cut" }, whisper: { size: 36, enter: "spell" }, mutter: { size: 30, enter: "cut" },
};
const EDGE: Record<Side, number> = { l: 80, c: 540, r: 1000 };

/** A word of a line: text, who says it, glued to the one before or not, times the size. */
export type Word = { t: string; role: string; glue: boolean; mul: number; row: number; dash?: boolean; by?: string[] };
export const parse = (l: Pick<Line, "say" | "role">): Word[] => {
  const out: Word[] = [];
  l.say.split("\n").forEach((rowText, row) => {
    let glue = true;
    const put = (text: string, role: string, mul: number) => { for (const bit of text.split(/(\s+)/)) { if (!bit) continue; if (/^\s+$/.test(bit)) { glue = false; continue; } out.push({ t: bit, role, glue, mul, row }); glue = true; } };
    for (const m of rowText.matchAll(/\[([\w-]*)(?:\*([\d.]+))?:([^\]]*)\]|([^[]+|\[)/g)) m[3] !== undefined ? put(m[3], m[1] || l.role, Number(m[2] ?? 1)) : put(m[4]!, l.role, 1);
  });
  return out.map((w, i) => ({ ...w, glue: w.glue && i > 0 && out[i - 1]!.row === w.row }));
};
const typed = (t: string, caps?: boolean) => (caps ? t.toUpperCase() : t).replace(/'/g, "\u2019");
const faceOf = (film: Film, role: string): Face => { const r = film.cast[role]; if (!r) throw new Error(`no role "${role}" in the cast: ${Object.keys(film.cast).join(", ")}`); const f = FACES[r.face]; if (!f) throw new Error(`no face "${r.face}": ${Object.keys(FACES).join(", ")}`); return f; };
/** Units of the face to pixels, so that a small x (or a capital, 1.3 times that) is `size` px high. */
const unit = (film: Film, role: string, size: number) => { const r = film.cast[role]!, f = faceOf(film, role); return (size * (r.scale ?? 1)) / (r.caps ? f.cap / 1.3 : f.xh); };

/** Faces with equal or loose widths leave a hole before a stop: pulled in by so many thousandths. */
const PULL: Partial<Record<FaceName, number>> = { courier: 150, spacemono: 130, antonio: 55 };
type Cell = { ch: string; word: number; n: number; x: number; y: number; s: number; role: string };
export type Layout = { cells: Cell[]; rows: { y: number; size: number; x0: number; x1: number }[] };
const withManner = (l: Line): Line => (l.manner ? { ...MANNERS[l.manner], ...(l.size && !l.width ? { width: undefined, block: undefined } : {}), ...l } : l);
/** Sets the words: real kerning, edges on the ink and not on the advance. Coordinates are relative to x, y of the line. */
export const setWords = (film: Film, line: Line, words: Word[]): Layout => {
  const l = withManner(line), align = l.align ?? film.cast[l.role]!.side ?? "c", rows = [...new Set(words.map((w) => w.row))];
  const raw = rows.map((row) => {
    let pen = 0, x0 = 0, x1 = 0, first = true, top = 0, bottom = 0, prev: { ch: string; role: string; mul: number } | null = null; const cells: Cell[] = [];
    words.forEach((w, word) => {
      if (w.row !== row) return;
            if (!first && !w.glue) { const b = faceOf(film, l.role); pen += b.glyphs[" "]!.w * unit(film, l.role, 1); prev = null; }
      [...typed(w.t, film.cast[w.role]!.caps)].forEach((ch, n) => {
        const who = w.by?.[n] ?? w.role, f = faceOf(film, who), k = unit(film, who, w.mul), r = film.cast[who]!, g = f.glyphs[ch]; if (!g) throw new Error(`line "${l.id}": the face ${r.face} has no "${ch}"`);
        if (prev) pen += prev.role === who && prev.mul === w.mul ? ((f.kern[prev.ch]?.[ch] ?? 0) + (r.track ?? 0) - (".,!?:;\u2026".includes(ch) && !".,!?:;\u2026".includes(prev.ch) ? (PULL[r.face] ?? 0) : 0)) * k : 0.06;
        if (first) { pen = -g.b[0]! * k; first = false; }
        cells.push({ ch, word, n, x: pen, y: 0, s: k, role: who }); x1 = pen + g.b[2]! * k; top = Math.min(top, g.b[1]! * k); bottom = Math.max(bottom, g.b[3]! * k);
        pen += g.w * k; prev = { ch, role: who, mul: w.mul };
      });
    });
    return { cells, w: x1 - x0, top, bottom, mul: Math.max(...words.filter((w) => w.row === row).map((w) => w.mul)) };
  });
  const widest = Math.max(...raw.map((r) => r.w)), size = l.size && !(line.width && !line.size) ? l.size : l.width ? l.width / widest : 88, f = faceOf(film, l.role), lead = l.lead ?? ((f.asc + f.desc) / f.xh) * 1.04;
  const ink = (r: (typeof raw)[number], s: number) => r.cells.map((c) => { const b = faceOf(film, c.role).glyphs[c.ch]!.b, o = align === "l" ? 0 : align === "r" ? -r.w * s : (-r.w * s) / 2; return [o + (c.x + b[0]! * c.s) * s, b[1]! * c.s * s, o + (c.x + b[2]! * c.s) * s, b[3]! * c.s * s] as const; });
  const touch = (a: (typeof raw)[number], sa: number, b: (typeof raw)[number], sb: number) => { let d = -b.cells.reduce((m, c) => Math.min(m, -faceOf(film, c.role).xh * c.s * sb), 0); for (const p of ink(a, sa)) for (const q of ink(b, sb)) if (Math.min(p[2], q[2]) - Math.max(p[0], q[0]) > -6) d = Math.max(d, p[3] - q[1]); return d; };
  let y = 0; const out: Layout = { cells: [], rows: [] };
  raw.forEach((r, i) => {
    const s = l.block && l.width ? l.width / r.w : size;
    if (i) { const before = raw[i - 1]!, sb = out.rows[i - 1]!.size; y += l.block ? touch(before, sb, r, s) + (l.gap ?? 30) : lead * size * Math.max(1, r.mul * 0.94); }
    const dx = align === "l" ? 0 : align === "r" ? -r.w * s : (-r.w * s) / 2;
    for (const c of r.cells) out.cells.push({ ...c, x: dx + c.x * s, y, s: c.s * s });
    out.rows.push({ y, size: s, x0: dx, x1: dx + r.w * s });
  });
  return out;
};

type State = { at: number; words: Word[]; lay: Layout; blendLen: number; target: number };
type Plan = { line: Line; words: Word[]; on: number[]; states: State[]; hide: Set<number>; out: number; enter: Enter; exit: Exit; enterLen: number; exitLen: number; taken: Map<string, number>; source: Map<string, { line: string; key: string; leave: number; land: number }> };
const plans = new WeakMap<Film, Map<string, Plan>>();
const bare = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
export const findWord = (words: Word[], w: number | string) => (typeof w === "number" ? w : words.findIndex((q) => bare(q.t) === bare(w)));
const ENTER: Record<Enter, number> = { cut: 0, drop: 8, push: 7, rise: 12, left: 12, right: 12, grow: 10, spell: 2, knock: 5 };
const EXIT: Record<Exit, number> = { cut: 0, up: 8, down: 8, left: 8, right: 8, shrink: 7, drain: 18, sink: 9, topple: 20, shoved: 16 };

export const planOf = (film: Film): Map<string, Plan> => {
  const hit = plans.get(film); if (hit) return hit;
  const all = new Map<string, Plan>(); plans.set(film, all);
  for (const raw of film.lines) {
    const line = withManner(raw), role = film.cast[line.role]; if (!role) throw new Error(`line "${line.id}": no role "${line.role}" in the cast: ${Object.keys(film.cast).join(", ")}`);
    let words = parse(line); const hide = new Set<number>();
    const tempo = role.tempo ?? 4; let on = words.map((_, i) => line.beats?.[i] ?? line.at + i * tempo);
    if (line.stop) {
      const n = line.stop.after; words = [...words.slice(0, n + 1), { t: "\u2013", role: words[n]!.role, glue: true, mul: words[n]!.mul, row: words[n]!.row, dash: true }, ...words.slice(n + 1)];
      on = [...on.slice(0, n + 1), line.stop.at, ...on.slice(n + 1)]; for (let i = n + 2; i < words.length; i++) hide.add(i);
    }
    const states: State[] = [{ at: -1e9, words, lay: setWords(film, line, words), blendLen: 0, target: -1 }];
    for (const r of [...(line.recast ?? [])].sort((a, b) => a.at - b.at)) {
      const last = () => states[states.length - 1]!;
      // "*": the whole line at once
      if (r.word === "*") { const w = last().words.map((q) => ({ ...q, role: r.to, by: undefined })); states.push({ at: r.at, words: w, lay: setWords(film, line, w), blendLen: r.how === "blend" ? (r.len ?? 10) : 0, target: -2 }); continue; }
      const i = findWord(last().words, r.word); if (i < 0 || i >= words.length) throw new Error(`line "${line.id}": recast finds no word "${r.word}" in ${words.map((w) => w.t).join(" ")}`);
      const put = (at: number, to: string, say: string | undefined, blendLen: number) => { const w = last().words.map((q, k) => (k === i ? { ...q, role: to, t: say ?? q.t, by: undefined } : q)); states.push({ at, words: w, lay: setWords(film, line, w), blendLen, target: i }); };
      if (r.how === "run") { const via = r.via ?? [], step = (r.len ?? via.length * 4) / Math.max(1, via.length); via.forEach((v, k) => put(Math.round(r.at + k * step), v, r.say, 0)); put(Math.round(r.at + via.length * step), r.to, r.say, 0); }
      else if (r.how === "spread") {
        // letter by letter from the front, each on a clean cut; the rest is still in the old face and everything stays level
        const old = last().words[i]!, a = [...typed(old.t, film.cast[old.role]!.caps)], z = [...typed(r.say ?? old.t, film.cast[r.to]!.caps)], n = Math.min(a.length, z.length), len = r.len ?? n * 2, zn = (k: number) => Math.round((k * z.length) / n), an = (k: number) => Math.round((k * a.length) / n);
        for (let k = 1; k < n; k++) { const mid = { ...old, t: [...z.slice(0, zn(k)), ...a.slice(an(k))].join(""), by: [...z.slice(0, zn(k)).map(() => r.to), ...a.slice(an(k)).map(() => old.role)] }, w = last().words.map((q, j) => (j === i ? mid : q)); states.push({ at: Math.round(r.at + ((k - 1) * len) / n), words: w, lay: setWords(film, line, w), blendLen: 0, target: i }); }
        put(Math.round(r.at + ((n - 1) * len) / n), r.to, r.say, 0);
      } else put(r.at, r.to, r.say, r.how === "blend" ? (r.len ?? 10) : 0);
    }
    const enter = line.enter ?? role.enter ?? "cut", exit = line.exit ?? role.exit ?? "cut";
    all.set(line.id, { line, words, on, states, hide, out: line.out ?? film.frames + 99, enter, exit, enterLen: line.enterLen ?? ENTER[enter], exitLen: line.exitLen ?? EXIT[exit], taken: new Map(), source: new Map() });
  }
  // letters that are taken from another line: same role first, then the nearest
  for (const p of all.values()) {
    const fr = p.line.from; if (!fr) continue;
    const src = all.get(fr.line); if (!src) throw new Error(`line "${p.line.id}": from finds no line "${fr.line}"`);
    const len = fr.len ?? 16, there = signsOf(film, src, src.out - 1, true), here = signsOf(film, p, 1e6, true);
    for (const h of here) {
      const same = there.filter((t) => t.ch.toLowerCase() === h.ch.toLowerCase() && !src.taken.has(t.key)).sort((a, b) => Number(a.role !== h.role) - Number(b.role !== h.role) || Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
      if (!same) continue;
      const land = p.on[h.word]!, leaveAt = Math.max(land - len, src.out); src.taken.set(same.key, leaveAt); p.source.set(h.key, { line: fr.line, key: same.key, leave: leaveAt, land });
    }
  }
  return all;
};

const baseOf = (film: Film, p: Plan, f: number) => {
  const l = p.line, align = l.align ?? film.cast[l.role]!.side ?? "c";
  let v = { x: l.x ?? EDGE[align], y: l.y ?? 820, size: 1, rot: l.rot ?? 0, colour: l.colour as string | undefined }, still = true;
  // a stack that climbs: the newest row stands at `climb`, the older ones go up and out; `moves` come on top of it
  if (l.climb !== undefined) { const rows = p.states[0]!.lay.rows, ids = [...new Set(p.words.map((w) => w.row))]; ids.forEach((row, i) => { const to = l.climb! - rows[i]!.y; if (!i || to >= v.y) return; const on = p.on[p.words.findIndex((w) => w.row === row)]!, t = soft(f, on - 3, 11); if (t > 0 && t < 0.998) still = false; v.y = mix(v.y, to, t); }); }
  for (const m of [...(l.moves ?? [])].sort((a, b) => a.at - b.at)) {
    const len = m.len ?? 18, t = CURVES[m.curve ?? "glide"](f, m.at, len); if (t <= 0) continue; if (t < 0.998) still = false;
    v = { x: mix(v.x, m.x ?? v.x, t), y: mix(v.y, m.y ?? v.y, t), size: mix(v.size, m.size ?? v.size, t), rot: mix(v.rot, m.rot ?? v.rot, t), colour: m.colour ? (v.colour && t < 1 ? tint(v.colour, m.colour, t) : m.colour) : v.colour };
  }
  for (const q of l.push ?? []) { const at = planOf(film).get(q.by)?.line.at; if (at === undefined) throw new Error(`line "${l.id}": push finds no line "${q.by}"`); const t = soft(f, at + 1, q.len ?? 9); if (t > 0 && t < 0.998) still = false; v.x += (q.dx ?? 0) * t; v.y += (q.dy ?? 0) * t; }
  for (const q of l.shiver ?? []) { const t = lin(f, q.at, q.at + q.len); if (t > 0 && t < 1) { v.x += Math.sin((f - q.at) * 2.1) * (q.px ?? 7) * (1 - t) ** 1.5; still = false; } }
  // keeps its front on the line it knocks over until it has come to its own place; `x` is that place
  if (l.shove) {
    const q = planOf(film).get(l.shove); if (!q) throw new Error(`line "${l.id}": shove finds no line "${l.shove}"`);
    const mine = p.states[0]!.lay.rows, xh = faceOf(film, l.role).xh, w = Math.max(...mine.map((m) => m.x1)), front = frontOf(film, q, f, v.y - xh * mine[0]!.size / xh, v.y) - 8 - w, k = 40, d = v.x - front;
    const t = d > k ? front : d < -k ? v.x : front - ((k - d) ** 2) / (4 * k); if (Math.abs(t - v.x) > 0.5) still = false; v.x = Math.min(v.x, t);
  }
  if (l.drift) v.size *= 1 + (l.drift - 1) * lin(f, l.at, Math.min(p.out, film.frames));
  return { ...v, still };
};

/** How far a line leans at a frame, and over which point. */
const leanOf = (film: Film, p: Plan, f: number) => {
  const toppling = f >= p.out && p.exit === "topple"; let a = 0, moving = toppling;
  for (const q of p.line.tip ?? []) { const t = CURVES[q.curve ?? "hand"](f, q.at, q.len ?? 12); if (t > 0 && t < 0.998) moving = true; a = mix(a, q.rot, t); }
  const t = toppling ? lin(f, p.out, p.out + p.exitLen) : 0, side = a < 0 ? -1 : 1; a = mix(a, 90 * side, 0.4 * t + 0.6 * t * t);
  const bx = signsOf(film, p, Math.max(f, p.on[p.on.length - 1]!), true).map((q) => q.box), px = side > 0 ? Math.max(...bx.map((q) => q[2])) : Math.min(...bx.map((q) => q[0])), py = Math.max(...bx.map((q) => q[3]));
  const c = Math.cos((a * Math.PI) / 180), z = Math.sin((a * Math.PI) / 180), dx = (side > 0 ? 1120 - px : -40 - px) * t ** 3;
  return { a, moving, turn: (x: number, y: number): [number, number] => [px + (x - px) * c - (y - py) * z + dx, py + (x - px) * z + (y - py) * c] };
};
/** The left edge of a leaning or falling line between two heights: its rows as turned boxes. */
const frontOf = (film: Film, p: Plan, f: number, top: number, bottom: number) => {
  const { turn } = leanOf(film, p, f), rows = new Map<number, number[]>(); let x = 1e4;
  for (const s of signsOf(film, p, Math.max(f, p.on[p.on.length - 1]!), true)) { const y = Math.round(s.y), b = rows.get(y); rows.set(y, b ? [Math.min(b[0]!, s.box[0]), Math.min(b[1]!, s.box[1]), Math.max(b[2]!, s.box[2]), Math.max(b[3]!, s.box[3])] : [...s.box]); }
  for (const b of rows.values()) { const k = [turn(b[0]!, b[1]!), turn(b[2]!, b[1]!), turn(b[2]!, b[3]!), turn(b[0]!, b[3]!)]; k.forEach((u, i) => { const v = k[(i + 1) % 4]!; for (let n = 0; n <= 24; n++) { const t = n / 24, y = mix(u[1], v[1], t); if (y >= top && y <= bottom) x = Math.min(x, mix(u[0], v[0], t)); } }); }
  return x;
};

const signsOf = (film: Film, p: Plan, f: number, bare_ = false): Sign[] => {
  const l = p.line, out: Sign[] = [];
  if (!bare_ && f < Math.min(l.at, ...p.on, ...[...p.source.values()].map((s) => s.leave))) return out;
  const leaving = !bare_ && f >= p.out, lastTaken = Math.max(-1, ...p.taken.values());
  if (leaving && f >= p.out + p.exitLen && f >= lastTaken) return out;
  const b = baseOf(film, p, f), si = bare_ && f > 1e5 ? p.states.length - 1 : Math.max(0, p.states.findLastIndex((s) => s.at <= f)), st = p.states[si]!, before = p.states[si - 1];
  const bt = st.blendLen && before ? hand(f, st.at, st.blendLen) : 1, cells = st.lay.cells, old = before && bt < 1 ? before.lay.cells : null;
  const cr = Math.cos((b.rot * Math.PI) / 180), sr = Math.sin((b.rot * Math.PI) / 180);
  const put = (key: string, d: string, c: Cell, lx: number, ly: number, s: number, fill: string, bx: number[], extra: { dx?: number; dy?: number; k?: number; rot?: number; px?: number; py?: number; clip?: boolean; still?: boolean }) => {
    const k = extra.k ?? 1, px = extra.px ?? lx, py = extra.py ?? ly, qx = (px + (lx - px) * k) * b.size, qy = (py + (ly - py) * k) * b.size, ss = s * k * b.size;
    const x = b.x + qx * cr - qy * sr + (extra.dx ?? 0), y = b.y + qx * sr + qy * cr + (extra.dy ?? 0), g = faceOf(film, c.role);
    out.push({ key, d, x, y, s: ss, rot: b.rot + (extra.rot ?? 0), fill, line: l.id, word: c.word, ch: c.ch, role: c.role, still: b.still && bt >= 1 && (extra.still ?? true),
      box: [x + bx[0]! * ss, y + bx[1]! * ss, x + bx[2]! * ss, y + bx[3]! * ss],
      ...(extra.clip ? { clip: [-200, b.y + ly * b.size - g.asc * s * 1.35 * b.size, 1480, (g.asc * 1.35 + 30) * s * b.size] as [number, number, number, number] } : {}) });
  };
  // pushed out by the ground that comes in over it: the line starts to move when the edge touches its ink
  let shove = 0;
  if (leaving && p.exit === "shoved") { const g = groundAt(film, f).pop()!, bx = signsOf(film, p, f, true).map((q) => q.box), x0 = Math.min(...bx.map((q) => q[0])), x1 = Math.max(...bx.map((q) => q[2])); shove = g.x > 0 ? Math.min(0, g.x - 14 - x1) : Math.max(0, g.w + 14 - x0); }
  // letters step apart, the first one stays
  const opened = (l.open ?? []).reduce((a, q) => a + q.px * CURVES[q.curve ?? "soft"](f, q.at, q.len ?? 14), 0), nth = (c: Cell) => st.lay.cells.filter((q) => q.y === c.y && q.x < c.x).length;
  const all = new Set<string>();
  const walk = [...cells, ...(old ?? []).filter((o) => (st.target === -2 || o.word === st.target) && !cells.some((c) => c.word === o.word && c.n === o.n))];
  for (const c of walk) {
    const key = `${l.id}.${c.word}.${c.n}`; if (all.has(key)) continue; all.add(key);
    if (p.hide.has(c.word)) continue;
    const gone = !cells.includes(c), face = faceOf(film, c.role), g = face.glyphs[c.ch]!, role = film.cast[c.role]!;
    const ink = (r: string) => (r === l.role ? (b.colour ?? film.cast[r]!.colour) : film.cast[r]!.colour);
    let d = g.d, x = c.x + opened * nth(c), y = c.y, s = c.s, fill = ink(c.role), bx = g.b;
    if (old) {
      const o = old.find((q) => q.word === c.word && q.n === c.n);
      if (st.target === -2 || c.word === st.target) {
        const wo = old.filter((q) => q.word === c.word), edge = (q: Cell) => q.x + faceOf(film, q.role).glyphs[q.ch]!.w * q.s;
        const a = gone ? c : (o ?? { ...c, x: edge(wo[wo.length - 1]!), s: 0.001 }), z = gone ? { ...c, x: edge(cells.filter((q) => q.word === c.word).pop() ?? c), s: 0.001 } : c;
        const ga = faceOf(film, a.role).glyphs[a.ch]!; d = blend(ga.d, faceOf(film, z.role).glyphs[z.ch]!.d, bt); x = mix(a.x, z.x, bt); y = mix(a.y, z.y, bt); s = mix(a.s, z.s, bt); fill = tint(ink(a.role), ink(z.role), bt);
      } else if (o) { x = mix(o.x, x, bt); y = mix(o.y, y, bt); s = mix(o.s, s, bt); }
    } else if (gone) continue;
    if (bare_) { put(key, d, c, x, y, s, fill, bx, {}); continue; }
    const at = p.on[c.word]!, src = p.source.get(key), taken = p.taken.get(key);
    if (taken !== undefined && f >= taken) continue;
    if (src) {
      if (f < src.leave) continue;
      const t = hand(f, src.leave, src.land - src.leave);
      if (t < 1) {
        const a = signsOf(film, planOf(film).get(src.line)!, src.leave - 1, true).find((q) => q.key === src.key)!;
        put(key, d, c, x, y, s, fill, bx, { still: false }); const q = out[out.length - 1]!;
        q.d = blend(a.d, d, clamp(t * 1.15 - 0.05)); q.x = mix(a.x, q.x, t); q.y = mix(a.y, q.y, t) ; q.s = mix(a.s, q.s, t); q.fill = tint(a.fill, fill, t); q.rot = mix(a.rot, q.rot, t); q.box = [q.x + bx[0]! * q.s, q.y + bx[1]! * q.s, q.x + bx[2]! * q.s, q.y + bx[3]! * q.s];
        continue;
      }
    } else if (f < at) continue;
    // a word of another role comes in that role's own way, unless the line says how
    const how = p.words[c.word]?.dash ? "cut" : c.role !== l.role && !l.enter && role.enter ? role.enter : p.enter, n = how === p.enter ? p.enterLen : ENTER[how], e: Parameters<typeof put>[8] = {}, word0 = cells.find((q) => q.word === c.word) ?? c, h = face.xh * c.s;
    if (!src && f < at + n + 3) {
      const t = n ? lin(f + 1, at, at + n) : 1;
      if (how === "drop") { const u = f + 1 - at; e.dy = u < n ? -Math.max(420, h * 2.2) * (1 - (u / n) ** 1.9) : [h * 0.05, h * 0.025, 0][u - n] ?? 0; e.still = u >= n + 2; }
      else if (how === "push") { const u = f + 1 - at; e.dy = u < n ? Math.max(460, h * 2.4) * (1 - (u / n) ** 1.7) : [-h * 0.05, -h * 0.02, 0][u - n] ?? 0; e.still = u >= n + 2; }
      else if (how === "rise") { const u = soft(f + 1, at, n); e.dy = h * (l.deep ? 2.6 : 2) * (1 - u); e.clip = u < 1 && !l.deep; e.still = u > 0.99; }
      else if (how === "knock") { const u = f + 1 - at; e.dx = u < n ? -620 * (1 - u / n) : 0; e.still = u >= n; }
      else if (how === "left" || how === "right") { const u = soft(f + 1, at, n); e.dx = (how === "left" ? -1 : 1) * 1100 * (1 - u); e.still = u > 0.99; }
      else if (how === "grow") { const u = soft(f + 1, at, n); e.k = mix(0.25, 1, u); e.px = word0.x; e.py = c.y; e.still = u > 0.99; }
      else if (how === "spell" && f < at + c.n * n) continue;
      else if (t < 1 && how !== "spell") e.still = false;
    }
    if (how === "spell" && !src && f < at + c.n * n) continue;
    if (leaving && taken === undefined) {
      const t = leave(f + 1, p.out, p.exitLen); if (t >= 1 && p.exitLen >= 0 && f >= p.out + p.exitLen - 1) continue; e.still = false;
      if (p.exit === "up") e.dy = -1900 * t; else if (p.exit === "down") e.dy = 1900 * t; else if (p.exit === "left") e.dx = -1300 * t; else if (p.exit === "right") e.dx = 1300 * t;
      else if (p.exit === "shoved") e.dx = shove;
      else if (p.exit === "shrink") { e.k = Math.max(0.001, 1 - t); e.px = 0; e.py = c.y - h / 2; }
      else if (p.exit === "sink") { e.dy = h * 2.6 * t; e.clip = !l.deep; }
      else if (p.exit === "drain") { const late = chance(c.word * 7 + c.n, 3) * 8, u = fall(f + 1, p.out + late, p.exitLen - 6); e.dy = 1900 * u; e.dx = (chance(c.word * 3 + c.n, 5) - 0.5) * 640 * u; e.rot = (chance(c.word * 5 + c.n, 9) - 0.5) * 50 * u; }
    }
    void role; put(key, d, c, x, y, s, fill, bx, e);
  }
  // the whole line leans on the corner of its foot, or falls over it
  if (!bare_ && out.length && (l.tip || (leaving && p.exit === "topple"))) {
    const { a, moving, turn } = leanOf(film, p, f);
    if (a) for (const q of out) { const k = [turn(q.box[0], q.box[1]), turn(q.box[2], q.box[1]), turn(q.box[0], q.box[3]), turn(q.box[2], q.box[3])]; [q.x, q.y] = turn(q.x, q.y); q.rot += a; q.box = [Math.min(...k.map((v) => v[0])), Math.min(...k.map((v) => v[1])), Math.max(...k.map((v) => v[0])), Math.max(...k.map((v) => v[1]))]; delete q.clip; if (moving) q.still = false; }
  }
  // where a ground of its own colour comes over the letters they show in the other one
  if (!bare_ && l.under && f >= l.under.at) { const gs = groundAt(film, f); for (const q of out) { const g = gs.filter((u) => u.colour === q.fill).pop(); if (g) q.under = { fill: l.under.colour, band: [g.x, g.y, g.w, g.h] }; } }
  return out;
};
/** All letters of a frame in the order of the script. */
export const signs = (film: Film, f: number): Sign[] => film.lines.flatMap((l) => signsOf(film, planOf(film).get(l.id)!, f));
/** Ink box of a line at a frame, all words there. For placing one line by another. */
export const boxOf = (film: Film, id: string, f = 1e5): [number, number, number, number] => { const b = signsOf(film, planOf(film).get(id)!, f, true).map((s) => s.box); return [Math.min(...b.map((q) => q[0])), Math.min(...b.map((q) => q[1])), Math.max(...b.map((q) => q[2])), Math.max(...b.map((q) => q[3]))]; };
/** Grounds of a frame, the last one on top: colour and the part of the frame it covers. `top` and `bottom` keep it to a band (a floor, a sky), `from` is the height at which a rising or sinking one starts. */
export const groundAt = (film: Film, f: number) => film.grounds.filter((g) => f >= g.at).map((g) => {
  const h = g.how ?? "cut", t = h !== "cut" ? Math.min(1, CURVES.glide(f + 1, g.at, g.len ?? 12) * 1.012) : 1, top = g.top ?? 0, bottom = g.bottom ?? 1920;
  const y0 = h === "up" ? mix(g.from ?? bottom, top, t) : top, y1 = h === "down" ? mix(g.from ?? top, bottom, t) : bottom;
  return { colour: g.colour, x: h === "left" ? 1080 * (1 - t) : 0, y: y0, w: h === "left" || h === "right" ? 1080 * t : 1080, h: Math.max(0, y1 - y0), done: t >= 1 };
});
/** The colour behind a point of the frame. */
export const behind = (film: Film, f: number, x: number, y: number) => groundAt(film, f).filter((g) => x >= g.x && x <= g.x + g.w && y >= g.y && y <= g.y + g.h).pop()!.colour;
/** How far apart two faces are. Under 1 they look like a mistake, over 1.5 like two people. */
export const apart = (a: FaceName, b: FaceName) => { const p = FACES[a], q = FACES[b], k = (v: number) => Math.log(Math.min(12, Math.max(0.8, v))); return Math.hypot((p.black - q.black) / 0.2, Math.log(p.wide / q.wide) / 0.35, (p.slant - q.slant) / 12, (k(p.contrast) - k(q.contrast)) / 1.3); };
export { FACES };
