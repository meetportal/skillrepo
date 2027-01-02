import { clamp, Curve, CURVES, mix } from "./ease";
import { bounds, Cut, fallback, inter, jag, minus, offset, union } from "./shapes";
import { FontName, FONTS, Form, formed, Pt, typed } from "./type";

/** Where the peeling begins: a corner, an edge, or degrees clockwise (0 right, 90 bottom). */
export type From = "tr" | "br" | "bl" | "tl" | "t" | "r" | "b" | "l" | number;
export type Print = { say?: string; form?: Form; size: number; x?: number; y?: number; color?: string; font?: FontName; track?: number; align?: "c" | "l" | "r"; rot?: number; read?: boolean };
export type Sticker = {
  id: string; shape: Cut; color?: string; x?: number; y?: number; rot?: number; s?: number;
  /** one text in the middle, \n breaks the line */ word?: string; size?: number; ink?: string; font?: FontName; track?: number; /** word moved from the middle */ wx?: number; wy?: number;
  print?: Print[];
  /** print on the back, x and y from the middle of the sticker as it is read while the peel rests at `stop` from corner `from` */
  back?: { color?: string; say?: string; size?: number; x?: number; y?: number; ink?: string; font?: FontName; rot?: number; stop?: number; from?: From };
  /** sticks on that sticker: bends and leaves with it. x and y stay those of the picture */ on?: string;
  /** comes off up to `at` (0 to 1 of the way), the rest stays */ tear?: { at: number; rough?: number; seed?: number };
  /** see-through tape, 0 to 1 */ clear?: number; /** id of a text on the ground that leaves with it */ takes?: string;
  /** the cleaner place it leaves: -1 darker to 1 lighter, 0.12 is a hint */ patch?: number; /** frame in which that place is gone again */ patchOut?: number;
  /** first and last frame; a slap or press sets the first by itself */ at?: number; out?: number;
  /** px of the curl; else 0.1 of its size */ r?: number; /** false: its words need not be read */ read?: boolean;
};
export type Text = { id?: string; say: string; x: number; y: number; size: number; color?: string; font?: FontName; track?: number; align?: "c" | "l" | "r"; rot?: number; at?: number; out?: number; /** printed on that sticker instead of the ground */ on?: string; read?: boolean };
export type Channels = { x: number; y: number; rot: number; s: number; /** share of the way the fold has gone; 1 just free, "off" out of the picture */ peel: number | "off"; /** degrees the free part bends back */ bend: number; r: number; /** px above the ground */ lift: number; /** air under it */ bx: number; by: number; br: number };
export type Move = { id: string; at: number; len?: number; to: Partial<Channels>; from?: From; curve?: Curve; /** sound at its end */ hit?: string | false; db?: number; /** the sticker is not there before */ first?: boolean; /** it is gone after */ last?: boolean; /** begins that far beside its place */ in?: [number, number]; /** and that high */ high?: number };
export type Look = { ground: string; ink: string; /** colour of the paper's back */ back?: string; font: FontName; track?: number; /** 0 no sheen to 1 strong */ sheen?: number; /** 0 to 1 */ shadow?: number };
export type Key = { at: number; v: [number, number, number]; len?: number; curve?: Curve };
export type Film = { id: string; frames: number; look: Look; stickers: Sticker[]; texts?: Text[]; moves: Move[]; grounds?: { at: number; color: string }[]; camera?: Key[]; rest_from: number; bed?: object[]; sounds?: object[]; notes?: string[]; contacts?: boolean | number; fx_db?: number; bed_db?: number };

type Pose = Omit<Channels, "peel"> & { peel: number };
type Step = Move & { start: Partial<Pose>; end: Partial<Pose> };
export type Made = { s: Sticker; i: number; base: Pose; steps: Step[]; shows: number; gone: number; loops: Pt[][]; box: [number, number, number, number]; kids: string[]; word: Print[] };
export type Built = { film: Film; made: Made[]; of: Map<string, Made>; trouble: string[] };

const CORNER: Record<string, [number, number]> = { tr: [1, -1], br: [1, 1], bl: [-1, 1], tl: [-1, -1], t: [0, -1], b: [0, 1], r: [1, 0], l: [-1, 0] };
/** The way the fold travels, in the sticker's own px. */
export const way = (m: Made, from: From = "tr"): Pt => {
  if (typeof from === "number") return [-Math.cos((from * Math.PI) / 180), -Math.sin((from * Math.PI) / 180)];
  const c = CORNER[from]; if (!c) throw new Error(`from: "${from}": known are ${Object.keys(CORNER).join(" ")} or degrees`);
  const w = m.box[2] - m.box[0], h = m.box[3] - m.box[1]; if (!c[0] || !c[1]) return [-c[0] || 0, -c[1] || 0];
  const a = (Math.PI / 4 + Math.atan2(h, w)) / 2; return [-c[0] * Math.cos(a), -c[1] * Math.sin(a)];
};
const span = (m: Made, n: Pt) => { let a = Infinity, b = -Infinity; for (const l of m.loops) for (const p of l) { const u = p[0] * n[0] + p[1] * n[1]; a = Math.min(a, u); b = Math.max(b, u); } return [a, b] as const; };

const KEYS = {
  look: "ground ink back font track sheen shadow", sticker: "id shape color x y rot s word size ink font track wx wy print back on tear clear takes patch patchOut at out r read",
  print: "say form size x y color font track align rot read", back: "color say size x y ink font rot stop from", text: "id say x y size color font track align rot at out on read",
  film: "id frames look stickers texts moves grounds camera rest_from bed sounds notes contacts fx_db bed_db", move: "id at len to from curve hit db first last in high", tear: "at rough seed", ground: "at color", key: "at v len curve",
};
/** A misspelt name would otherwise be passed over without a word. */
const known = (kind: keyof typeof KEYS, o: object, who: string) => { const ok = KEYS[kind].split(" "); for (const k of Object.keys(o)) if (!ok.includes(k)) throw new Error(`${who} has "${k}", which does not exist: ${kind} knows ${ok.join(", ")}`); };
const colour = (c: unknown, who: string) => { if (c !== undefined && !/^#[0-9a-fA-F]{6}$/.test(String(c))) throw new Error(`${who}: colours are written "#1E38C8", not "${c}"`); };
const verify = (film: Film) => {
  known("film", film, "the film"); known("look", film.look, "look"); for (const k of ["ground", "ink"] as const) { if (!film.look[k]) throw new Error(`look needs ${k}`); colour(film.look[k], "look." + k); } colour(film.look.back, "look.back");
  for (const s of film.stickers) { const w = `sticker "${s.id}"`; known("sticker", s, w); colour(s.color, w); colour(s.ink, w); if (s.tear) known("tear", s.tear, w + " tear"); if (s.back) { known("back", s.back, w + " back"); colour(s.back.color, w); colour(s.back.ink, w); } for (const p of s.print ?? []) { known("print", p, w + " print"); colour(p.color, w); if (!p.size) throw new Error(`${w}: print needs a size`); } }
  for (const t of film.texts ?? []) { const w = `text "${t.say}"`; known("text", t, w); colour(t.color, w); for (const k of ["x", "y", "size"] as const) if (!Number.isFinite(t[k])) throw new Error(`${w} needs ${k}`); if (t.on && !film.stickers.some((s) => s.id === t.on)) throw new Error(`${w} is on "${t.on}", which does not exist`); }
  for (const m of film.moves) known("move", m, `a move of "${m.id}"`); for (const g of film.grounds ?? []) { known("ground", g, "grounds"); colour(g.color, "grounds"); } for (const k of film.camera ?? []) known("key", k, "camera");
};
const memo = new WeakMap<Film, Built>();
export const build = (film: Film): Built => {
  const had = memo.get(film); if (had) return had;
  verify(film);
  const trouble: string[] = [], of = new Map<string, Made>(), { look } = film;
  if (!FONTS[look.font]) throw new Error(`look.font "${look.font}": known are ${Object.keys(FONTS).join(", ")}`);
  fallback.font = look.font; fallback.track = look.track ?? 0;
  const made = film.stickers.map((s, i): Made => {
    if (of.has(s.id)) throw new Error(`two stickers are called "${s.id}"`);
    if (!s.shape) throw new Error(`"${s.id}" needs a shape: label(w, h, r), dot(d), strip(w, h), burst(d), cut("Word", size), form("tick", size), sheet(), pile([...])`);
    if (s.word && !s.size) throw new Error(`"${s.id}" has a word and no size (px of the letters, 120 to 420)`);
    const ink = s.ink ?? look.ink, word: Print[] = [];
    const loops = s.shape.of ? [] : s.shape.loops;
    if (s.shape.word) word.push({ say: s.shape.word.say, size: s.shape.word.size, font: s.shape.word.font ?? look.font, track: s.shape.word.track, color: ink });
    if (s.word) word.push({ say: s.word, size: s.size!, x: s.wx, y: s.wy, font: s.font, track: s.track, color: ink });
    for (const p of s.print ?? []) { if (!p.say && !p.form) throw new Error(`print on "${s.id}" needs say or form`); word.push({ color: ink, ...p }); }
    const box = loops.length ? bounds(loops) : ([0, 0, 0, 0] as [number, number, number, number]), size = Math.min(box[2] - box[0], box[3] - box[1]);
    const m: Made = { s, i, loops, box, word, kids: [], steps: [], shows: s.at ?? 0, gone: s.out ?? Infinity, base: { x: s.x ?? 540, y: s.y ?? 960, rot: s.rot ?? 0, s: s.s ?? 1, peel: 0, bend: 172, r: s.r ?? (s.shape.sheet ? 90 : clamp(size * 0.09, 12, 56)), lift: 0, bx: 0, by: 0, br: 0 } };
    of.set(s.id, m); return m;
  });
  for (const m of made) { const { s } = m;
    if (s.on) { const q = of.get(s.on); if (!q) throw new Error(`"${s.id}" is on "${s.on}", which does not exist`); q.kids.push(s.id); }
    for (const id of s.shape.of ?? []) { const q = of.get(id); if (!q) throw new Error(`pile "${s.id}" names "${id}", which does not exist`); if (q.s.on) throw new Error(`"${id}" is in pile "${s.id}" and on "${q.s.on}"`); q.s = { ...q.s, on: s.id }; m.kids.push(id); }
    if (s.takes && !film.texts?.some((t) => t.id === s.takes)) throw new Error(`"${s.id}" takes "${s.takes}": no text has this id`);
  }
  // a pile has the outline of all its stickers as they lie at last
  for (const m of made) if (m.s.shape.of) { const all: Pt[][] = []; for (const id of m.kids) { const k = of.get(id)!; let { x, y, rot, s } = k.base; for (const v of film.moves.filter((q) => q.id === id)) { x = v.to.x ?? x; y = v.to.y ?? y; rot = v.to.rot ?? rot; s = v.to.s ?? s; } all.push(...k.loops.map((l) => l.map((p) => turn(p, rot, s, x, y)))); } const u = union(all), b = bounds(u), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; m.loops = u.map((l) => l.map(([x, y]) => [x - cx, y - cy] as Pt)); m.box = bounds(m.loops); m.base.x = cx; m.base.y = cy; m.base.r = m.s.r ?? 80; }
  // moves: what a channel was when the move began, what it is when it ends
  for (const v of [...film.moves].sort((a, b) => a.at - b.at)) {
    const m = of.get(v.id); if (!m) throw new Error(`a move names "${v.id}": there are ${made.map((q) => q.s.id).join(", ")}`);
    if (!Number.isFinite(v.at)) throw new Error(`a move of "${v.id}" has no frame (at)`);
    if (v.curve && !CURVES[v.curve]) throw new Error(`curve "${v.curve}": known are ${Object.keys(CURVES).join(" ")}`);
    const now = poseOf(m, v.at), start: Partial<Pose> = {}, end: Partial<Pose> = {};
    for (const k of Object.keys(v.to) as (keyof Channels)[]) { if (!(k in m.base)) throw new Error(`a move of "${v.id}" changes "${k}": known are ${Object.keys(m.base).join(" ")}`); start[k] = now[k]; if (v.to[k] !== "off") end[k] = v.to[k] as number; }
    if (v.in) { start.x = (end.x ?? now.x) + v.in[0]; start.y = (end.y ?? now.y) + v.in[1]; end.x ??= now.x; end.y ??= now.y; }
    if (v.high !== undefined) start.lift = v.high;
    const st: Step = { ...v, start, end };
    if (v.from !== undefined && now.peel > 0.001 && now.peel < 1 && fromOf(m, v.at) !== undefined && String(fromOf(m, v.at)) !== String(v.from)) trouble.push(`"${v.id}" is half off from ${fromOf(m, v.at)} when it is peeled from ${v.from} at ${v.at}: snap it back first, or go on from ${fromOf(m, v.at)}`);
    if (v.first) m.shows = m.s.at ?? v.at;
    m.steps.push(st);
    if (v.to.peel === "off") { st.end.peel = offAt(film, m, st); if (v.last !== false) m.gone = Math.min(m.gone, v.at + (v.len ?? 1) + 1); } else if (v.last) m.gone = Math.min(m.gone, v.at + (v.len ?? 1) + 1);
  }
  const b = { film, made, of, trouble }; memo.set(film, b); return b;
};
export const poseOf = (m: Made, f: number): Pose => { const p = { ...m.base }; for (const s of m.steps) { if (f < s.at) break; const t = s.len === 0 ? 1 : CURVES[s.curve ?? "glide"](clamp((f - s.at) / (s.len ?? 1))); for (const k in s.end) p[k as keyof Pose] = mix(s.start[k as keyof Pose]!, s.end[k as keyof Pose]!, t); } return p; };
export const fromOf = (m: Made, f: number): From | undefined => { let r: From | undefined; for (const s of m.steps) { if (r !== undefined && f < s.at) break; if (s.from !== undefined && "peel" in s.to) r = s.from; } return r ?? "tr"; };
export const view = (film: Film, f: number): [number, number, number] => { const k = film.camera ?? []; let v = k[0]?.v ?? [540, 960, 1]; for (const q of k.slice(1)) { if (f < q.at) break; const t = CURVES[q.curve ?? "hand"](clamp((f - q.at) / (q.len ?? 24))); v = [mix(v[0], q.v[0], t), mix(v[1], q.v[1], t), v[2] * Math.pow(q.v[2] / v[2], t)]; } return v; };
export const groundAt = (film: Film, f: number) => (film.grounds ?? []).reduce((c, g) => (f >= g.at ? g.color : c), film.look.ground);

/** The free part as a strip of paper seen from the side: for the way `a` along the paper from the fold line, how far back (x), how high (h), how steep (t). A tight bend first, then it eases out. */
type Profile = { at: (a: number) => { x: number; h: number; t: number }; half: number; back: (x: number) => number };
const profiles = new Map<string, Profile>();
export const profile = (r: number, bend: number): Profile => {
  const key = r.toFixed(1) + "|" + bend.toFixed(1), had = profiles.get(key); if (had) return had;
  const B = (bend * Math.PI) / 180, t1 = Math.min(B * 0.86, (150 * Math.PI) / 180), a1 = r * t1, R2 = r * 7, a2 = a1 + R2 * (B - t1);
  const x1 = r * Math.sin(t1), h1 = r * (1 - Math.cos(t1)), x2 = x1 + R2 * (Math.sin(B) - Math.sin(t1)), h2 = h1 + R2 * (Math.cos(t1) - Math.cos(B));
  const at = (a: number) => { if (a <= 0) return { x: a, h: 0, t: 0 }; if (a <= a1) { const t = a / r; return { x: r * Math.sin(t), h: r * (1 - Math.cos(t)), t }; } if (a <= a2) { const t = t1 + (a - a1) / R2; return { x: x1 + R2 * (Math.sin(t) - Math.sin(t1)), h: h1 + R2 * (Math.cos(t1) - Math.cos(t)), t }; } return { x: x2 + (a - a2) * Math.cos(B), h: h2 + (a - a2) * Math.sin(B), t: B }; };
  const half = B > Math.PI / 2 ? (t1 >= Math.PI / 2 ? r * (Math.PI / 2) : a1 + R2 * (Math.PI / 2 - t1)) : Infinity;
  const p: Profile = { at, half, back: (x) => { let lo = half, hi = half + 6000; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (at(m).x > x) lo = m; else hi = m; } return (lo + hi) / 2; } };
  if (profiles.size > 4000) profiles.clear(); profiles.set(key, p); return p;
};
const turn = ([x, y]: Pt, rot: number, s: number, dx: number, dy: number): Pt => { const a = (rot * Math.PI) / 180, c = Math.cos(a) * s, d = Math.sin(a) * s; return [x * c - y * d + dx, x * d + y * c + dy]; };
const unturn = ([x, y]: Pt, rot: number, s: number, dx: number, dy: number): Pt => { const a = (-rot * Math.PI) / 180, X = x - dx, Y = y - dy; return [(X * Math.cos(a) - Y * Math.sin(a)) / s, (X * Math.sin(a) + Y * Math.cos(a)) / s]; };
/** px of height that bring a thing twice as near */
const EYE = 3000;
export const LIGHT: [number, number] = [0.34, 0.6];
export type Fold = { n: Pt; c: number; lo: number; hi: number; pose: Pose; prof: Profile; lifted: boolean; folding: boolean; at: (p: Pt) => { q: Pt; a: number; h: number; t: number; shade: Pt }; cam: [number, number, number] };
export const mapOf = (film: Film, m: Made, f: number, pose = poseOf(m, f), from = fromOf(m, f)): Fold => {
  const n = way(m, from), [lo, hi] = span(m, n), top = m.s.tear ? lo + (hi - lo) * m.s.tear.at : hi, c = lo + (top - lo) * pose.peel, prof = profile(pose.r, pose.bend), cam = view(film, f);
  const see = ([x, y]: Pt, h: number): Pt => { const k = cam[2] * (1 + h / EYE); return [540 + (x - cam[0]) * k, 960 + (y - cam[1]) * k]; };
  const at = ([x0, y0]: Pt) => {
    let x = x0, y = y0; if (pose.br > 1) { const dx = x - pose.bx, dy = y - pose.by, d = (dx * dx + dy * dy) / (pose.br * pose.br); if (d < 1) { const k = 1 + 0.16 * (1 - d) * (1 - d); x = pose.bx + dx * k; y = pose.by + dy * k; } }
    const a = c - (x * n[0] + y * n[1]); let h = 0, t = 0;
    if (a > 0 && pose.peel > 0) { const q = prof.at(a), d = a - q.x; x += n[0] * d; y += n[1] * d; h = q.h; t = q.t; }
    h = h * pose.s + pose.lift; const w = turn([x, y], pose.rot, pose.s, pose.x, pose.y);
    return { q: see(w, h), a, h, t, shade: see([w[0] + h * LIGHT[0], w[1] + h * LIGHT[1]], 0) };
  };
  return { n, c, lo, hi: top, pose, prof, lifted: pose.lift > 0.5, folding: pose.peel > 0.0005, at, cam };
};
/** How far the fold must go until nothing is left in the picture. */
const offAt = (film: Film, m: Made, st: Step): number => { const f = st.at + (st.len ?? 1), pose = { ...poseOf(m, f) }, pts = m.loops.flat().filter((_, i) => i % 3 === 0); for (let p = 1; p < 12; p += 0.05) { pose.peel = p; const g = mapOf(film, m, f, pose, st.from ?? fromOf(m, st.at)); if (pts.every((q) => { if (m.s.tear && q[0] * g.n[0] + q[1] * g.n[1] > g.hi) return true; const e = g.at(q), o = (v: Pt) => v[0] < -60 || v[0] > 1140 || v[1] < -60 || v[1] > 1980; return o(e.q) && o(e.shade); })) return p; } return 12; };

/** Ink as closed lines in the sticker's own px. */
const inks = new WeakMap<object, Pt[][]>();
export const inkOf = (p: Print, look: Look): Pt[][] => { const had = inks.get(p); if (had) return had; const g = p.say ? typed(p.say, p.font ?? look.font, p.size, { track: p.track ?? look.track, align: p.align }) : formed(p.form!, p.size), dx = p.say && p.align === "l" ? g.w / 2 : p.say && p.align === "r" ? -g.w / 2 : 0, out = g.loops.map((l) => l.map(([x, y]) => turn([x + dx, y], p.rot ?? 0, 1, p.x ?? 0, p.y ?? 0))); inks.set(p, out); return out; };
/** One flat thing that bends with its sticker. `key` and `say` only for words. */
export type Flat = { loops: Pt[][]; color: string; key?: string; say?: string; size?: number; alpha?: number; edge?: boolean };
/** What a sticker carries in frame f, in its own px: body, print, and everything that sticks on it. */
const fronts = new Map<string, Pt[][]>();
export const shows = (m: Made, f: number) => f >= m.shows && f < m.gone;
/** Is it in the picture, and what it sticks on too? */
export const there = (b: Built, m: Made, f: number): boolean => shows(m, f) && (!m.s.on || there(b, b.of.get(m.s.on)!, f));
export const carried = (b: Built, m: Made, f: number, deep: boolean): Flat[] => {
  const { film } = b, { look } = film, out: Flat[] = [], id = m.s.id;
  if (!m.s.shape.of) out.push({ loops: m.loops, color: m.s.color ?? "#FFFFFF", alpha: m.s.clear !== undefined ? 1 - m.s.clear : undefined, edge: true });
  m.word.forEach((p, i) => out.push({ loops: inkOf(p, look), color: p.color!, key: p.read === false || m.s.read === false || !p.say ? undefined : `${id}|${i}|${p.say}`, say: p.say, size: p.size }));
  const home = m.base;
  for (const kid of m.kids) { const k = b.of.get(kid)!, at = takenAt(k); if (k.s.patch && f >= at && f < (k.s.patchOut ?? Infinity)) { const p = poseOf(k, at); out.splice(1, 0, { loops: k.loops.map((l) => l.map((v) => unturn(turn(v, p.rot, p.s, p.x, p.y), home.rot, home.s, home.x, home.y))), color: k.s.patch > 0 ? "#FFFFFF" : "#1A1020", alpha: Math.abs(k.s.patch) }); } }
  for (const t of film.texts ?? []) { if (!(t.on === id || (m.s.takes && t.id === m.s.takes && f >= takenAt(m)))) continue; if (f < (t.at ?? 0) || f >= (t.out ?? Infinity)) continue;
    const k = id + ">" + film.texts!.indexOf(t) + film.id; let l = fronts.get(k); if (!l) { l = inkOf({ ...t, x: 0, y: 0, rot: 0 }, look).map((q) => q.map((p) => unturn(turn(p, t.rot ?? 0, 1, t.x, t.y), home.rot, home.s, home.x, home.y))); fronts.set(k, l); }
    out.push({ loops: l, color: t.color ?? look.ink, key: t.read === false ? undefined : `t${film.texts!.indexOf(t)}|${t.say}`, say: t.say, size: t.size }); }
  if (deep) for (const kid of m.kids) { const k = b.of.get(kid)!; if (!shows(k, f)) continue; const p = poseOf(k, f); for (const q of carried(b, k, f, true)) out.push({ ...q, loops: q.loops.map((l) => l.map((v) => unturn(turn(v, p.rot, p.s, p.x, p.y), home.rot, home.s, home.x, home.y))) }); }
  return out;
};
/** The frame from which a taken text belongs to its tape. */
export const takenAt = (m: Made) => m.steps.find((s) => "peel" in s.end && s.end.peel! > s.start.peel! && s.start.peel! < 0.001 && s.end.peel! > 0)?.at ?? Infinity;
/** What is printed on the back, already turned so that it reads right when the peel stands at `stop`. */
export const backOf = (b: Built, m: Made): Flat[] => { const k = m.s.back; if (!k?.say) return []; const key = "back" + b.film.id + m.s.id; let l = fronts.get(key);
  if (!l) { const from = k.from ?? m.steps.find((s) => s.from !== undefined)?.from ?? "tr", n = way(m, from), [lo, hi] = span(m, n), c = lo + (hi - lo) * (k.stop ?? 0.5), pr = profile(m.base.r, m.base.bend); l = inkOf({ say: k.say, size: k.size ?? 120, x: k.x, y: k.y, font: k.font, rot: k.rot }, b.film.look).map((q) => q.map(([x, y]) => { const u = x * n[0] + y * n[1], a = pr.back(c - u), d = c - a - u; return [x + n[0] * d, y + n[1] * d] as Pt; })); l = inter(l, m.loops); fronts.set(key, l); }
  return [{ loops: l, color: k.ink ?? b.film.look.ink, key: `${m.s.id}|back|${k.say}`, say: k.say, size: k.size ?? 120 }]; };

/** Where the free part lies while the peel stands at `stop`: from the edge of the roll to the end of the paper, along the way of the fold, from the middle. For placing print on the back. */
export const flap = (b: Built, m: Made, stop: number, from: From) => { const n = way(m, from), [lo, hi] = span(m, n), c = lo + (hi - lo) * stop, p = profile(m.base.r, m.base.bend), L = c - lo, h = Math.min(L, p.half); return { n, roll: c - p.at(h).x, end: c - p.at(L).x, tight: L < p.half * 1.9 }; };

/** The two halves of a sticker that tears. */
const torn = new Map<string, { off: Pt[][]; rest: Pt[][]; face: Pt[][]; zone: Pt[][] }>();
export const tornOf = (b: Built, m: Made, from: From) => { const key = b.film.id + m.s.id + from, had = torn.get(key); if (had) return had; const t = m.s.tear!, n = way(m, from), e: Pt = [-n[1], n[0]], [lo, hi] = span(m, n), u = lo + (hi - lo) * t.at, H = 1600, zone = (d: number, seed: number): Pt[][] => { const j = jag(H, t.rough ?? 26, seed, 11); return [[...j.map((v, i): Pt => { const w = -H + i * 11, q = u + d + v; return [n[0] * q + e[0] * w, n[1] * q + e[1] * w]; }), [n[0] * 4000 + e[0] * H, n[1] * 4000 + e[1] * H], [n[0] * 4000 - e[0] * H, n[1] * 4000 - e[1] * H]]]; };
  const z = zone(0, t.seed ?? 4), deeper = zone(17, (t.seed ?? 4) + 3), r = { rest: inter(m.loops, z), off: minus(m.loops, z), face: inter(m.loops, deeper), zone: deeper }; torn.set(key, r); return r; };
/** Is there a whole frame of paper over sticker i in the list? Lifted parts stay under it. */
export const wide = (m: Made) => !!m.s.shape.sheet || (m.box[2] - m.box[0] > 1000 && m.box[3] - m.box[1] > 1700);
export const inkCut = (l: Pt[][], z: Pt[][]) => inter(l, z);
export { offset, turn, unturn };
