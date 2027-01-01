import { chance, clamp, Curve, CURVES, leave, lin, mix, soft } from "./ease";
import { face, Page, Piece, Set, settle, Shape } from "./type";

const Set_ = globalThis.Set;
export type Look = { paper: string; ink: string; mark: string; face: string; /** ink of a word that lies on the marker, if the page is dark. */ onMark?: string; /** edge softness of all pages, 1 usual, 0 none. */ soft?: number; /** half width and half height of what stays sharp round the slot, px. */ clear?: [number, number] };
export type Mark = {
  /** "@" for the marked word, a name from {name:words}, or both as one stroke: "not+@". */ on: string;
  /** frame the pen is set down; without it the mark is there from the cut on. */ at?: number; len?: number; from?: "l" | "r";
  /** [frame, px, frames it takes]: room the mark takes before the word, step by step; the words there make way. room() works out how much a word needs. */ lead?: [number, number, number?][];
  /** the same behind the word. */ trail?: [number, number, number?][];
  /** taken off again, from the side it began. */ out?: { at: number; len?: number }; ink?: string;
};
export type How = "out" | "in" | "lines" | "pale" | "up" | "down" | "left" | "right" | "cut";
export type Gone = { at: number; len?: number; how?: How; /** names that stay, "@" always. */ keep?: string[]; /** for "pale": what is left of the ink, 0 to 1. */ to?: number };
export type Shot = {
  at: number; page: string;
  /** the page comes nearer about the word by this share until the next cut; the word itself keeps its size. */ push?: number;
  /** softness for this shot, or keys [frame, value]. */ soft?: number | [number, number][];
  marks?: Mark[]; clear?: Gone; build?: Gone; carry?: number | { len: number; /** new name: old name. */ map?: Record<string, string>; curve?: Curve };
  edit?: Edit | Edit[];
  /** names besides the marked ones that are meant to be read: sharp, and checked. */ read?: string[];
  /** not checked for reading time. */ set?: boolean;
};
export type Edit = { at: number; len?: number; page: string; /** frame the new words come, letter by letter. */ arrive?: number; /** frames a letter. */ step?: number; marks?: Mark[]; read?: string[]; curve?: Curve };
export type StageKey = { at: number; len?: number; /** x of the word's middle, y of its base line, its x height in px. A page's name in place of x: so that the column of this page stands in the middle of the frame. */ v: [number | string, number, number]; curve?: Curve };
export type Sound = { f: number; s: string; db?: number; note?: string; to?: string; len?: number; pan?: number };
export type Film = {
  id: string; frames: number; look: Look; slot: { x: number; y: number; xh: number }; pages: Record<string, Page>; shots: Shot[]; stage?: StageKey[];
  /** level of the small paper sound on every cut, false for none (-27). */ cuts?: number | false; /** level of the felt tip, made from the strokes themselves (-26). */ felt?: number | false;
  /** frame of the last information. */ rest_from: number; bed?: { from: number; to: number; chord: string[]; db?: number; fade?: number; fall?: number; bright?: number }[]; sounds?: Sound[]; fx_db?: number; bed_db?: number;
};
/** A run of hard cuts: the pages in turn, each for so many frames. */
export const run = (at: number, pages: string[], each: number[], extra: Partial<Shot> = {}): Shot[] => each.map((_, i) => ({ ...extra, page: pages[i % pages.length]!, at: at + each.slice(0, i).reduce((a, b) => a + b, 0) }));
/** Lengths that go from a to b in n steps: brake(7, 3, 9) slows down, brake(7, 9, 3) gathers speed. */
export const brake = (n: number, a: number, b: number) => Array.from({ length: n }, (_, i) => Math.round(a * Math.pow(b / a, n > 1 ? i / (n - 1) : 0)));
export const sum = (each: number[]) => each.reduce((a, b) => a + b, 0);

export const stageAt = (film: Film, f: number): [number, number, number] => {
  const s = film.slot; let v: [number, number, number] = [s.x, s.y, s.xh];
  for (const k of film.stage ?? []) { if (f < k.at) break; const t = CURVES[k.curve ?? "glide"](f, k.at, k.len ?? 22); const x = typeof k.v[0] === "number" ? k.v[0] : 540 - ((setOf(film, k.v[0]).column[0] + setOf(film, k.v[0]).column[1]) / 2) * (k.v[2] / s.xh); v = [mix(v[0], x, t), mix(v[1], k.v[1], t), v[2] * Math.pow(k.v[2] / v[2], t)]; }
  return v;
};
export const shotAt = (film: Film, f: number) => { let n = 0; film.shots.forEach((s, i) => { if (s.at <= f) n = i; }); return n; };
export const pageOf = (film: Film, name: string): Page => { const p = film.pages[name]; if (!p) throw new Error(`there is no page "${name}". Pages: ${Object.keys(film.pages).join(" ")}`); return p; };
export const setOf = (film: Film, name: string): Set => { const p = pageOf(film, name); try { return settle(p, film.look, film.slot.xh); } catch (e) { throw new Error(`page "${name}": ${(e as Error).message}`); } };
const edits = (s: Shot): Edit[] => (s.edit ? [s.edit].flat() : []);
/** The page that stands at frame f of a shot, and the one before the last edit. */
const pagesAt = (s: Shot, f: number) => { let now = s.page, n = 0, e: Edit | undefined; for (const q of edits(s)) if (f >= q.at) { now = q.page; e = q; n++; } return { now, n, e }; };
export const marksAt = (s: Shot, f: number): Mark[] => { let m = s.marks ?? [{ on: "@" }]; for (const q of edits(s)) if (f >= q.at && q.marks) m = [...m.filter((a) => !q.marks!.some((b) => b.on === a.on)), ...q.marks]; return m; };
const readAt = (s: Shot, f: number) => { let r = s.read ?? []; for (const q of edits(s)) if (f >= q.at && q.read) r = q.read; return r; };

/** One letter run as it stands now: x, y in page px about the slot, s its scale. */
export type Live = { p: Piece; x: number; y: number; s: number; o: number; blur: number; shown: number; hold: boolean };
export type Band = { on: string; d: string; ink: string; x0: number; x1: number; y0: number; y1: number };
export type Now = { shot: number; page: string; paper: string; ink: string; v: [number, number, number]; zoom: number; push: number; blurAt: (x: number, y: number) => number; live: Live[]; bands: Band[]; shapes: (Shape & { o: number; blur: number; dx: number; dy: number })[] };

const pairs = (a: Piece[], b: Piece[]) => { // longest common run of words, named phrases first
  const m = new Map<Piece, Piece>(), named = new Map<string, Piece[]>();
  for (const p of a) if (p.name) named.set(p.name, [...(named.get(p.name) ?? []), p]);
  for (const q of b) if (q.name) { const l = named.get(q.name), p = l?.find((v) => v.text === q.text) ?? (q.name === "@" ? l?.[0] : undefined); if (p) { m.set(q, p); l!.splice(l!.indexOf(p), 1); } }
  const A = a.filter((p) => !p.name), B = b.filter((p) => !p.name), L = Array.from({ length: A.length + 1 }, () => new Int16Array(B.length + 1));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i]![j] = A[i]!.text === B[j]!.text ? L[i + 1]![j + 1]! + 1 : Math.max(L[i + 1]![j]!, L[i]![j + 1]!);
  for (let i = 0, j = 0; i < A.length && j < B.length; ) if (A[i]!.text === B[j]!.text) m.set(B[j++]!, A[i++]!); else if (L[i + 1]![j]! >= L[i]![j + 1]!) i++; else j++;
  return m;
};
/** A page set anew in place: lines stay as they are, a new word pushes its neighbours away from the marked word, a word that goes lets them close up. */
const respell = (A: Set, B: Set): { set: Set; from: Map<Piece, Piece> } => {
  const m = pairs(A.pieces, B.pieces), anchor = A.pieces.find((p) => p.name === "@")!, bl = B.pieces, home: Piece[] = [], out: Piece[] = [], from = new Map<Piece, Piece>();
  bl.forEach((q, i) => { let h = m.get(q); for (let d = 1; !h && d < bl.length; d++) for (const o of [bl[i - d], bl[i + d]]) if (!h && o && o.line === q.line) h = m.get(o); home.push(h ?? { ...q, line: 1000 + q.line }); });   // a new word belongs to its own line; a line that is new altogether stands where its page has it
  const lines = new Map<number, number[]>(); bl.forEach((_, i) => { const l = home[i]!.line; lines.set(l, [...(lines.get(l) ?? []), i]); });
  for (const [l, ids] of lines) {
    if (l >= 1000) { for (const i of ids) { const p = { ...bl[i]!, line: l }, o = m.get(bl[i]!); out.push(p); if (o) from.set(p, o); } continue; }
    const old = A.pieces.filter((p) => p.line === l), y = home[ids[0]!]!.y, same = old.length === ids.length && ids.every((i, n) => m.get(bl[i]!) === old[n]);
    const put = (i: number, x: number) => { const q = bl[i]!, p = { ...q, x, x0: x + q.x0 - q.x, x1: x + q.x1 - q.x, y, line: l }; out.push(p); const o = m.get(q); if (o) from.set(p, o); return p; };
    if (same) { ids.forEach((i, n) => put(i, old[n]!.x)); continue; }
    const gap = (i: number, j: number) => { const p = bl[i]!, q = bl[j]!; if (p.line === q.line) return Math.min(q.x - p.x - p.w, face(p.face).space * p.k * 1.3); const a = m.get(p), b = m.get(q); return a && b && a.line === b.line && old.indexOf(b) === old.indexOf(a) + 1 ? b.x - a.x - a.w : face(p.face).space * p.k; };
    const pin = Math.max(0, ids.findIndex((i) => bl[i]!.name === "@")), i0 = ids[pin]!, x0 = bl[i0]!.name === "@" ? anchor.x + (anchor.x0 + anchor.x1) / 2 - anchor.x - ((bl[i0]!.x0 + bl[i0]!.x1) / 2 - bl[i0]!.x) : old[0]!.x;
    put(i0, x0); let x = x0; for (let n = pin + 1; n < ids.length; n++) { x += bl[ids[n - 1]!]!.w + gap(ids[n - 1]!, ids[n]!); put(ids[n]!, x); }
    x = x0; for (let n = pin - 1; n >= 0; n--) { x -= bl[ids[n]!]!.w + gap(ids[n]!, ids[n + 1]!); put(ids[n]!, x); }
  }
  return { set: { ...A, pieces: out, missing: B.missing }, from };
};
const memo = new Map<string, { set: Set; from: Map<Piece, Piece> }>();
/** The set of a shot after its first n edits. */
export const editedSet = (film: Film, s: Shot, n: number): { set: Set; from: Map<Piece, Piece> } => {
  if (n === 0) return { set: setOf(film, s.page), from: new Map() };
  const all = edits(s), key = JSON.stringify([film.id, film.slot.xh, film.pages[s.page], ...all.slice(0, n).map((e) => pageOf(film, e.page))]); let r = memo.get(key);
  if (!r) memo.set(key, (r = respell(editedSet(film, s, n - 1).set, setOf(film, all[n - 1]!.page))));
  return r;
};

const steps = (keys: [number, number, number?][] | undefined, f: number) => { let v = 0; for (const [at, px, len] of keys ?? []) if (f >= at) v = mix(v, px, len === 0 ? 1 : soft(f, at, len ?? 7)); return v; };
/** The marker: flat, its edges as steady as a hand on a good day, the same on every page so that it never flickers. */
const band = (x0: number, x1: number, y0: number, y1: number, seed: number) => {
  const h = y1 - y0, a = 0.012 * h, r = Math.min(0.09 * h, (x1 - x0) / 2), lean = Math.min(0.055 * h, (x1 - x0) / 3), w = (x: number, n: number) => a * (Math.sin((x - x0) / (1.15 * h) + 6.3 * chance(n, seed)) + 0.6 * Math.sin((x - x0) / (0.46 * h) + 6.3 * chance(n + 3, seed)));
  const top: string[] = [], bot: string[] = [], n = Math.max(2, Math.ceil((x1 - x0 - 2 * r) / (0.16 * h)));
  for (let i = 0; i <= n; i++) { const x = mix(x0 + lean + r, x1 - r, i / n); top.push(`${x.toFixed(1)} ${(y0 + w(x, 1)).toFixed(2)}`); const u = mix(x1 - lean - r, x0 + r, i / n); bot.push(`${u.toFixed(1)} ${(y1 + w(u, 2)).toFixed(2)}`); }
  return `M${top.join("L")}Q${x1} ${y0} ${(x1 - 0.02 * h).toFixed(1)} ${(y0 + r).toFixed(1)}L${(x1 - lean).toFixed(1)} ${(y1 - r).toFixed(1)}Q${(x1 - lean).toFixed(1)} ${y1} ${bot[0]}L${bot.slice(1).join("L")}Q${x0} ${y1} ${(x0 + 0.02 * h).toFixed(1)} ${(y1 - r).toFixed(1)}L${(x0 + lean).toFixed(1)} ${(y0 + r).toFixed(1)}Q${(x0 + lean).toFixed(1)} ${y0} ${top[0]}Z`;
};
export const BAND = { up: 1.8, down: 0.62, side: 0.25 };   // in x heights of the word
const WAY: Partial<Record<How, [number, number]>> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const gone = (g: Gone | undefined, f: number, x: number, y: number, back: boolean): { o: number; dx: number; dy: number } => {
  const still = { o: 1, dx: 0, dy: 0 }; if (!g) return still;
  const how = g.how ?? "out", len = g.len ?? 12, way = WAY[how];
  if (back ? f >= g.at + len : f < g.at) return still;
  if (how === "cut") return back ? { ...still, o: 0 } : { ...still, o: 0 };
  if (way) { const t = back ? 1 - soft(f, g.at, len) : leave(f, g.at, len), far = 2100; return { o: back && f < g.at ? 0 : t >= 1 ? 0 : 1, dx: -way[0] * far * t * (back ? 1 : -1), dy: -way[1] * far * t * (back ? 1 : -1) }; }
  const t = lin(f, g.at, g.at + len);
  if (how === "pale") { const o = mix(1, g.to ?? 0, t * t * (3 - 2 * t)); return { ...still, o: back ? 1 - o : o }; }
  const d = how === "lines" ? clamp((y + 1000) / 2000) : clamp(Math.hypot(x / 760, y / 1150)), when = back ? (how === "in" ? 1 - d : d) : how === "in" ? 1 - d : d;
  return { ...still, o: back ? (f >= g.at && t >= when * 0.96 ? 1 : 0) : t >= when * 0.96 + 0.001 ? 0 : 1 };
};
const keyed = (k: number | [number, number][] | undefined, f: number, other: number) => { if (k === undefined) return other; if (typeof k === "number") return k; let v = k[0]![1]; k.forEach(([a, n], i) => { if (i && f >= k[i - 1]![0]) v = mix(k[i - 1]![1], n, CURVES.hand(f, k[i - 1]![0], a - k[i - 1]![0])); }); return v; };

const readNames = (s: Shot, f: number) => [...new Set_([...marksAt(s, f).filter((m) => (m.at ?? 0) <= f).flatMap((m) => m.on.split("+")), ...readAt(s, f)])];
/** Names that are marked or meant to be read at a frame. */
export const readable = (film: Film, f: number) => readNames(film.shots[shotAt(film, f)]!, f);

/** Blur in px at a place of the page; letters far from the middle of the frame and from the line of the slot are soft. */
const lens = (film: Film, softness: number, v: [number, number, number]) => { const [rx, ry] = film.look.clear ?? [680, 400]; return (x: number, y: number) => { const z = v[2] / film.slot.xh, d = Math.hypot((v[0] - 540 + x * z) / rx, y / ry), t = clamp((d - 0.95) / 1.5); return 9 * t * t * (3 - 2 * t) * softness; }; };
export const now = (film: Film, f: number): Now => {
  const n = shotAt(film, f), s = film.shots[n]!, next = film.shots[n + 1]?.at ?? film.frames, v = stageAt(film, f), { now: name, n: done, e } = pagesAt(s, f), page = pageOf(film, name), { set, from } = editedSet(film, s, done), ink = page.ink ?? film.look.ink;
  const marks = marksAt(s, f), read = readAt(s, f), held = new Set_(["@", ...marks.flatMap((m) => m.on.split("+")), ...read]), keep = new Set_(["@", ...(s.clear?.keep ?? [])]), stay = new Set_(["@", ...(s.build?.keep ?? [])]);
  const push = 1 + (s.push ?? 0) * lin(f, s.at, next), softness = keyed(s.soft, f, film.look.soft ?? 1), blurAt = lens(film, softness, v);
  let live: Live[] = [];
  const add = (p: Piece, x: number, y: number, k: number, o: number, shown = 99, hold = !!p.name && held.has(p.name)) => live.push({ p, x, y, s: k, o, shown, hold, blur: hold ? 0 : blurAt(x + p.w / 2, y) });
  if (e && f < e.at + (e.len ?? 14) + 90 && !(s.clear && f >= s.clear.at)) {
    const t = CURVES[e.curve ?? "glide"](f, e.at, e.len ?? 14), come = e.arrive ?? e.at + Math.round((e.len ?? 14) * 0.6), step = Math.max(0.01, e.step ?? 2);
    let count = 0;
    for (const p of set.pieces) { const a = from.get(p); if (a) add(p, mix(a.x0, p.x0, t) - (p.x0 - p.x), mix(a.y, p.y, t), 1, 1); else { const k = Math.floor((f - come) / step) + 1 - count; count += p.glyphs.length; if (k > 0) add(p, p.x, p.y, 1, 1, k); } }
  } else {
    for (const p of set.pieces) {
      const free = !(p.name && keep.has(p.name)), fresh = !(p.name && stay.has(p.name)), a = free ? gone(s.clear, f, p.x + p.w / 2, p.y, false) : { o: 1, dx: 0, dy: 0 }, b = fresh ? gone(s.build, f, p.x + p.w / 2, p.y, true) : { o: 1, dx: 0, dy: 0 };
      if (a.o * b.o > 0) add(p, p.x + a.dx + b.dx, p.y + a.dy + b.dy, 1, a.o * b.o);
    }
  }
  const car = s.carry === undefined ? null : typeof s.carry === "number" ? { len: s.carry } : s.carry;
  if (car && n > 0 && f < s.at + car.len) {
    const before = now(film, s.at - 1), t = CURVES[(car as { curve?: Curve }).curve ?? "glide"](f, s.at - 1, car.len + 1), map = (car as { map?: Record<string, string> }).map ?? {}, seen: Record<string, number> = {};
    live = live.map((l) => { const nm = l.p.name; if (!nm) return l; const old = before.live.filter((q) => q.p.name === (map[nm] ?? nm)); if (!old.length) return l; const i = (seen[nm] = (seen[nm] ?? -1) + 1), o = old[Math.min(i, old.length - 1)]!, k = (o.p.xh * o.s) / l.p.xh; if (nm === "@" && !map[nm]) return l;
      const ox = o.x + ((o.p.x0 + o.p.x1) / 2 - o.p.x) * o.s, nx = (l.p.x0 + l.p.x1) / 2, kk = mix(k, 1, t); return { ...l, x: mix(ox, nx, t) - (nx - l.p.x) * kk, y: mix(o.y, l.y, t), s: kk, hold: true, blur: 0 }; });
  }
  // the mark takes room beside the word: what stands there makes way, unless a new word has already made it
  const at = set.pieces.find((p) => p.name === "@")!, own = marks.find((m) => m.on.split("+").includes("@"));
  if (own?.lead || own?.trail) {
    const lead = steps(own.lead, f) - (page.before ?? 0) * (done ? 0 : 1), trail = steps(own.trail, f), moved = (p: Piece) => { const a = from.get(p); return a ? Math.abs(p.x0 - a.x0) : 0; }, made = [...from.keys()].filter((p) => p.line === at.line), R = Math.max(0, ...made.filter((p) => p.x > at.x && p.x > (from.get(p)?.x ?? p.x) + 1).map(moved));
    const fresh = done ? editedSet(film, s, done).set.pieces.filter((p) => p.line === at.line && !from.has(p)) : [];   // words that are new in this line are not pushed
    live = live.map((l) => { if (l.p.line !== at.line || l.p.name === "@" || fresh.includes(l.p)) return l; const a = from.get(l.p), base = a ? a.x0 - a.x + a.x : l.p.x0, mv = a ? l.x + (l.p.x0 - l.p.x) - base : 0; return l.p.x < at.x ? { ...l, x: l.x - (done ? 0 : lead) } : { ...l, x: l.x + Math.max(0, trail - Math.max(0, mv)) * (R || !done ? 1 : 0) }; });
  }
  if (push !== 1) live = live.map((l) => (l.p.name === "@" ? l : { ...l, x: l.x * push, y: l.y * push, s: l.s * push }));
  // a full stop or comma that hangs on the phrase lies on the marker with it
  const stop = (x1: number, a: Live, xh: number) => { const q = live.find((l) => !l.p.name && l.p.line === a.p.line && /^[.,:;!?…]/.test(l.p.text) && Math.abs(l.x - x1) < 0.35 * xh); return q ? Math.max(x1, q.x + (q.p.glyphs[1]?.x ?? q.p.x1 - q.p.x) * q.s - (q.p.glyphs[1] ? 0.1 * xh : 0)) : x1; };
  const bands: Band[] = [];
  for (const [mi, m] of marks.entries()) {
    const mine = live.filter((l) => l.p.name && m.on.split("+").includes(l.p.name) && l.shown > 0); if (!mine.length) continue;
    const rows = new Map<string, Live[]>(); for (const l of mine) { const k = `${l.p.line}`; rows.set(k, [...(rows.get(k) ?? []), l]); }
    const list = [...rows.values()].map((r) => { const xh = r[0]!.p.xh * r[0]!.s, b = r[0]!.y; return { x0: Math.min(...r.map((l) => l.x + (l.p.x0 - l.p.x) * l.s)) - BAND.side * xh, x1: stop(Math.max(...r.map((l) => l.x + (l.p.x1 - l.p.x) * l.s)), r[0]!, xh) + BAND.side * xh, y0: b - BAND.up * xh, y1: b + BAND.down * xh }; });
    const all = list.reduce((a, r) => a + r.x1 - r.x0, 0); let gone_ = 0;
    const p = m.at === undefined ? 1 : f < m.at ? 0 : CURVES.glide(f + 1, m.at, m.len ?? 12), q = m.out ? CURVES.glide(f + 1, m.out.at, m.out.len ?? 10) : 0;
    for (const r of list) {
      const w = r.x1 - r.x0, lead = steps(m.lead, f), trail = steps(m.trail, f), a = clamp((p * all - gone_) / w), b = clamp((q * all - gone_) / w); gone_ += w; if (a - b <= 0.002) continue;
      const X0 = r.x0 - lead, X1 = r.x1 + trail, W = X1 - X0, [x0, x1] = m.from === "r" ? [X1 - W * a, X1 - W * b] : [X0 + W * b, X0 + W * a];
      if (x1 - x0 < (q > 0 ? 0.2 * (r.y1 - r.y0) : 3)) continue; bands.push({ on: m.on, d: band(x0, x1, r.y0, r.y1, 7 + mi), ink: m.ink ?? page.mark ?? film.look.mark, x0, x1, y0: r.y0, y1: r.y1 });
    }
  }
  const shapes = set.shapes.map((r) => { const a = gone(s.clear, f, r.x + r.w / 2, r.y, false), b = gone(s.build, f, r.x + r.w / 2, r.y, true); return { ...r, o: a.o * b.o, dx: a.dx + b.dx, dy: a.dy + b.dy, blur: blurAt(clamp(0, r.x, r.x + r.w), r.y) }; }).filter((r) => r.o > 0);
  return { shot: n, page: name, paper: page.paper ?? film.look.paper, ink, v, zoom: v[2] / film.slot.xh, push, blurAt, live, bands, shapes };
};

/** Where a named phrase stands on the screen at a frame: [x0, y0, x1, y1] and its x height. */
export const onScreen = (film: Film, name: string, f: number) => {
  const s = now(film, f), l = s.live.filter((q) => q.p.name === name); if (!l.length) return null;
  const [x, y] = s.v, z = s.zoom;
  return { box: [x + z * Math.min(...l.map((q) => q.x + (q.p.x0 - q.p.x) * q.s)), y + z * Math.min(...l.map((q) => q.y - (/^[a-z]+$/.test(q.p.text) && !/[bdfhijklt]/.test(q.p.text) ? q.p.xh : q.p.asc) * q.s)), x + z * Math.max(...l.map((q) => q.x + (q.p.x1 - q.p.x) * q.s)), y + z * Math.max(...l.map((q) => q.y + (/[gjpqyQ,;()]/.test(q.p.text) ? q.p.desc : 0.04 * q.p.xh) * q.s))] as [number, number, number, number], xh: z * l[0]!.p.xh * l[0]!.s, text: l.map((q) => q.p.text).join(" ") };
};
