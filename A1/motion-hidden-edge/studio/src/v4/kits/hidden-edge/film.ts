import { CURVES, Curve, clamp, mix } from "./ease";
import { Glyph, Pt, SetWord, setWord } from "./type";

export type Ink = "ink" | "signal" | "ground" | (string & {});
export type EdgeMove = { at: number; len: number; curve?: Curve; x?: number; y?: number; tilt?: number };
/** A line nobody sees. It runs through x, y over the whole picture; `shows` is the side on which things can be seen; `tilt` in degrees, clockwise. */
export type Edge = { id: string; x?: number; y?: number; shows?: "above" | "below" | "left" | "right"; tilt?: number; moves?: EdgeMove[] };
export type Move = {
  at: number; len?: number; curve?: Curve;
  /** 0 just hidden, 1 stands on the edge, 0.3 the first third looks out */ up?: number;
  /** px more, away from the edge */ lift?: number;
  /** px along the edge, measured from the place of the word */ x?: number;
  /** degrees, each letter about its own foot */ rot?: number;
  /** size, times the drawn size (whole word only) */ s?: number;
  ink?: Ink;
  /** letters: "o", "ab" (the first place where this stands) or indices */ part?: string | number[];
  /** frames from letter to letter */ step?: number; from?: "left" | "right" | "middle" | "ends";
  /** the letter rolls on its outline while `x` moves it, and ends upright; "free": ends as it comes, `spin` brings it upright later */ roll?: boolean | "free";
  /** degrees the letter has turned */ spin?: number;
  /** false: no sound of its own; or the name of one */ sound?: false | string;
};
export type Push = [string, number?, number?, number?];
export type Word = {
  id: string; say: string; edge?: string; cut?: string[]; x?: number; y?: number; align?: "c" | "l" | "r"; size: number; track?: number; pairs?: Record<string, number>; face?: string; ink?: Ink;
  start?: { up?: number; lift?: number; x?: number; rot?: number; s?: number }; in?: number; out?: number; moves?: Move[]; stand?: "base" | "ink"; level?: boolean;
  /** is pushed: never lower than the top of that word plus a gap in px, from frame, to frame; or a list of such */ on?: Push | Push[];
  /** stands on the letters right under it instead of on the highest letter of the word: closer, as if it had settled */ nest?: boolean;
  /** goes with every move of the other word, from frame, to frame */ with?: string | [string, number?, number?];
  /** from this frame it keeps its place in the picture when its edge moves */ stays?: number;
  /** from this frame its own edge cuts it no more */ loose?: number;
  /** is a tease: may be seen in part for longer */ tease?: boolean;
  /** picture, need not be read */ set?: boolean;
  /** frame of its last spoken word */ last?: number;
};
export type Sound = { f: number; s: string; db?: number; note?: string; len?: number; to?: string; pan?: number; room?: number };
export type Film = {
  id: string; frames: number; look: { ground: string; ink: string; signal: string; face: string };
  edges: Edge[]; words: Word[]; camera?: { at: number; len?: number; curve?: Curve; v: [number, number, number] }[];
  /** the ground changes at once, on purpose; `ink` may change with it */ grounds?: { at: number; ground: string; ink?: string; signal?: string }[];
  rest_from: number; bed?: { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number }[]; sounds?: Sound[];
  /** sounds made from the moves: false for none */ auto?: false | { db?: number; notes?: string[] }; fx_db?: number; bed_db?: number;
};

export const byId = (film: Film, id: string) => { const w = film.words.find((q) => q.id === id); if (!w) throw new Error(`no word with the id "${id}"`); return w; };
export const edgeById = (film: Film, id?: string) => { const e = id === undefined ? film.edges[0] : film.edges.find((q) => q.id === id); if (!e) throw new Error(`no edge with the id "${id}"`); return e; };
export const lookAt = (film: Film, f: number) => { let l = film.look; for (const g of film.grounds ?? []) if (f >= g.at) l = { ...l, ground: g.ground, ...(g.ink ? { ink: g.ink } : {}), ...(g.signal ? { signal: g.signal } : {}) }; return l; };
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const blend = (a: string, b: string, t: number) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i]! - v) * clamp(t)).toString(16).padStart(2, "0")).join("");
export const colourOf = (film: Film, c: Ink, f: number) => { const l = lookAt(film, f); return c === "ink" ? l.ink : c === "signal" ? l.signal : c === "ground" ? l.ground : c; };

const go = (m: { at: number; len?: number; curve?: Curve }, f: number, d = 0, def: Curve = "land") => (f <= m.at + d ? 0 : m.len === 0 ? 1 : CURVES[m.curve ?? def](clamp((f - m.at - d) / (m.len ?? 10))));
const flat = (e: Edge) => !e.shows || e.shows === "above" || e.shows === "below";
export type EdgeState = { x: number; y: number; tilt: number };
export const edgeAt = (film: Film, id: string | undefined, f: number): EdgeState => {
  const e = edgeById(film, id), s = { x: e.x ?? 540, y: e.y ?? 960, tilt: e.tilt ?? 0 };
  for (const m of e.moves ?? []) { const t = go(m, f, 0, "glide"); if (t) for (const k of ["x", "y", "tilt"] as const) if (m[k] !== undefined) s[k] = mix(s[k], m[k]!, t); }
  return s;
};
const turn = ([x, y]: Pt, deg: number): Pt => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
/** How far a point of the picture is on the visible side of an edge, in px. */
export const over = (film: Film, id: string | undefined, f: number, p: Pt) => {
  const e = edgeById(film, id), s = edgeAt(film, id, f), q = turn([p[0] - s.x, p[1] - s.y], -s.tilt);
  return e.shows === "below" ? q[1] : e.shows === "right" ? q[0] : e.shows === "left" ? -q[0] : -q[1];
};

export const setOf = (film: Film, w: Word): SetWord => setWord(w.say, w.face ?? film.look.face, w.size, { track: w.track, align: w.align, pairs: w.pairs });
export const life = (film: Film, w: Word): [number, number] => [w.in ?? 0, w.out ?? film.frames];
/** px between the edge and the base line of a standing word: round letters hang a hair lower than flat ones and are not shaved; the same for all words of one size, so that base lines agree. With tails (stand "ink") it stands on the tail. */
const sill = (film: Film, w: Word) => { const g = setOf(film, w), face = w.face ?? film.look.face; return (w.stand ?? (g.y1 > w.size * 0.06 ? "ink" : "base")) === "ink" ? g.y1 : setWord("o", face, w.size).y1; };
/** t: from the base line to the far end of the ink, b: to the end that stands on the edge. Measured away from the edge. */
const reach = (film: Film, w: Word) => {
  const g = setOf(film, w), e = edgeById(film, w.edge);
  if (e.shows === "below") return { far: -g.y1, foot: -g.y0, sign: 1 };      // y of the base line = edge + foot when up is 1, edge + far when 0
  if (e.shows === "right") return { far: -g.x1, foot: -g.x0, sign: 1 };
  if (e.shows === "left") return { far: -g.x0, foot: -g.x1, sign: -1 };
  return { far: -g.y0, foot: -sill(film, w), sign: -1 };
};
const partOf = (w: Word, g: SetWord, p?: string | number[]) => {
  if (p === undefined) return g.glyphs.map((q) => q.i); if (Array.isArray(p)) return p;
  const s = g.glyphs.map((q) => q.ch).join("").indexOf(p); if (s < 0) throw new Error(`"${w.id}": there is no "${p}" in "${w.say}"`);
  return [...p].map((_, i) => s + i);
};
const rank = (i: number, n: number, from: Move["from"] = "left") => (from === "left" ? i : from === "right" ? n - 1 - i : from === "middle" ? Math.round(Math.abs(i - (n - 1) / 2)) : Math.round((n - 1) / 2 - Math.abs(i - (n - 1) / 2)));
export type Letter = { up: number; lift: number; x: number; rot: number; spin: number; ink: Ink; ink2?: [Ink, number] };
export type State = { letters: Letter[]; s: number; push: number };
const own = (film: Film, w: Word, f: number): State => {
  const g = setOf(film, w), a = w.start ?? {}; let s = a.s ?? 1;
  const letters: Letter[] = g.glyphs.map(() => ({ up: a.up ?? 0, lift: a.lift ?? 0, x: a.x ?? 0, rot: a.rot ?? 0, spin: 0, ink: w.ink ?? "ink" }));
  for (const m of w.moves ?? []) {
    const ids = partOf(w, g, m.part);
    ids.forEach((i, n) => {
      const l = letters[i]!, t = go(m, f, (m.step ?? 0) * rank(n, ids.length, m.from)); if (!t) return;
      if (m.roll && m.x !== undefined) { const q = g.glyphs[i]!, r = (q.x1 - q.x0 + q.y1 - q.y0) / 4, d = m.x - l.x, big = (w.moves ?? []).reduce((v, k) => k.s ?? v, a.s ?? 1), half = Math.abs(d) / (Math.PI * r * big); l.spin += Math.sign(d) * 180 * (m.roll === "free" ? half : Math.max(1, Math.round(half))) * t; }
      for (const k of ["up", "lift", "x", "rot", "spin"] as const) if (m[k] !== undefined) l[k] = mix(l[k], m[k]!, t);
      if (m.ink !== undefined) { if (t >= 1) { l.ink = m.ink; delete l.ink2; } else l.ink2 = [m.ink, t]; }
    });
    if (m.s !== undefined) s = mix(s, m.s, go(m, f));
  }
  return { letters, s, push: 0 };
};
/** Where a letter is, before the edge tilts: along and away from it, px. */
const height = (film: Film, w: Word, st: State, l: Letter) => { const r = reach(film, w); return r.sign === -1 && flat(edgeById(film, w.edge)) ? mix(-r.far, -r.foot, l.up) * st.s + l.lift + st.push : 0; };
export const pushesOf = (w: Word): Push[] => (!w.on ? [] : Array.isArray(w.on[0]) ? (w.on as Push[]) : [w.on as Push]);
const pushed = (film: Film, w: Word, f: number, st: State): number => Math.max(0, ...pushesOf(w).map((p) => pushedBy(film, w, f, st, p)));
const pushedBy = (film: Film, w: Word, f: number, st: State, [id, gap = 0, a = 0, z = film.frames]: Push): number => {
  const [i, e] = life(film, byId(film, id)); if (f < Math.max(a, i) || f >= Math.min(z, e)) return 0;
  const o = byId(film, id), os = stateOf(film, id, f), og = setOf(film, o), g = setOf(film, w), x = w.x ?? 540, ox = o.x ?? 540;
  const lo = Math.min(...g.glyphs.map((q, i) => x + q.x0 * st.s + st.letters[i]!.x)), hi = Math.max(...g.glyphs.map((q, i) => x + q.x1 * st.s + st.letters[i]!.x));
  let top = -1e9; og.glyphs.forEach((q, i) => { const l = os.letters[i]!; if (!w.nest || (ox + q.x1 * os.s + l.x > lo && ox + q.x0 * os.s + l.x < hi)) top = Math.max(top, height(film, o, os, l) - q.y0 * os.s); });
  const foot = Math.min(...g.glyphs.map((_, i) => height(film, w, { ...st, push: 0 }, st.letters[i]!))) - sill(film, w) * st.s;
  const rise = edgeAt(film, w.edge, f).y - edgeAt(film, o.edge, f).y;   // the other may stand on an edge at another height
  return top <= 0 ? 0 : Math.max(0, top + Math.min(gap, top) + rise - foot);   // it pushes only from the moment it looks over the edge
};
const memo = new WeakMap<Film, Map<string, State>>();
export const stateOf = (film: Film, id: string, f: number): State => {
  let m = memo.get(film); if (!m) memo.set(film, (m = new Map())); const key = id + "@" + f, hit = m.get(key); if (hit) return hit;
  const w = byId(film, id), st = own(film, w, f);
  if (w.with) { const [o, a = w.in ?? 0, z = film.frames] = Array.isArray(w.with) ? w.with : [w.with], W = byId(film, o), p = stateOf(film, o, a), q = stateOf(film, o, clamp(f, a, z)); const dv = height(film, W, q, q.letters[0]!) - height(film, W, p, p.letters[0]!), dx = q.letters[0]!.x - p.letters[0]!.x; st.letters.forEach((l) => { l.lift += dv; l.x += dx; }); }
  st.push = pushed(film, w, f, st); m.set(key, st); return st;
};
export type M6 = [number, number, number, number, number, number];
export const mul = (a: M6, b: M6): M6 => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
export const css = (m: M6) => `matrix(${m.map((v) => Number(v.toFixed(4))).join(" ")})`;
const T = (x: number, y: number): M6 => [1, 0, 0, 1, x, y], S = (s: number): M6 => [s, 0, 0, s, 0, 0], R = (d: number): M6 => { const a = (d * Math.PI) / 180; return [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]; };
export const put = (m: M6, [x, y]: Pt): Pt => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
/** Matrix of one letter, in the picture. */
export const letterM = (film: Film, w: Word, st: State, i: number, f: number): M6 => {
  const e = edgeById(film, w.edge), es = edgeAt(film, w.edge, w.stays !== undefined && f >= w.stays ? w.stays : f), g = setOf(film, w).glyphs[i]!, l = st.letters[i]!, r = reach(film, w), v = mix(r.far, r.foot, l.up) * st.s;
  let x: number, y: number;
  if (!flat(e)) { x = es.x + v + r.sign * l.lift; y = (w.y ?? 960) + l.x; }
  else if (e.shows === "below") { x = (w.x ?? 540) + l.x; y = es.y + v + l.lift; }
  else { x = (w.x ?? 540) + l.x; y = es.y - height(film, w, st, l); }
  let m: M6 = mul(T(x, y), S(st.s));
  if (l.spin) { const cx = (g.x0 + g.x1) / 2, cy = (g.y0 + g.y1) / 2, a = (l.spin * Math.PI) / 180, low = Math.max(...g.pts.map((p) => (p[0] - cx) * Math.sin(a) + (p[1] - cy) * Math.cos(a))); m = mul(m, mul(T(0, g.y1 - cy - low), mul(T(cx, cy), mul(R(l.spin), T(-cx, -cy))))); }
  if (l.rot) { const cx = (g.x0 + g.x1) / 2; m = mul(m, mul(T(cx, 0), mul(R(l.rot), T(-cx, 0)))); }
  if (!es.tilt) return m;
  return w.level ? mul(T(...put(mul(T(es.x, es.y), mul(R(es.tilt), T(-es.x, -es.y))), [x, y])), mul(T(-x, -y), m)) : mul(mul(T(es.x, es.y), mul(R(es.tilt), T(-es.x, -es.y))), m);
};
/** Edges that cut a word at a frame. */
export const cutsOf = (film: Film, w: Word, f: number) => [...(w.loose !== undefined && f >= w.loose ? [] : [edgeById(film, w.edge).id]), ...(w.cut ?? [])];
/** The visible half of the picture, as a polygon. */
export const halfOf = (film: Film, id: string, f: number): Pt[] => { const e = edgeById(film, id), s = edgeAt(film, id, f), B = 6000, q: Pt[] = e.shows === "below" ? [[-B, 0], [B, 0], [B, B], [-B, B]] : e.shows === "right" ? [[0, -B], [B, -B], [B, B], [0, B]] : e.shows === "left" ? [[0, -B], [-B, -B], [-B, B], [0, B]] : [[-B, 0], [B, 0], [B, -B], [-B, -B]]; return q.map((p) => { const t = turn(p, s.tilt); return [t[0] + s.x, t[1] + s.y]; }); };
export const cameraAt = (film: Film, f: number): M6 => { const c = film.camera; if (!c?.length) return [1, 0, 0, 1, 0, 0]; let v = c[0]!.v.slice() as [number, number, number]; for (const k of c.slice(1)) { const t = go(k, f, 0, "glide"); if (t) v = [mix(v[0], k.v[0], t), mix(v[1], k.v[1], t), v[2] * Math.pow(k.v[2] / v[2], t)]; } return [v[2], 0, 0, v[2], 540 - v[0] * v[2], 960 - v[1] * v[2]]; };
/** Share of a letter that can be seen, measured across the edge: 0 to 1. */
export const seen = (film: Film, w: Word, st: State, g: Glyph, f: number) => {
  const m = letterM(film, w, st, g.i, f), pts = g.pts.map((p) => put(m, p)); let share = 1;
  for (const id of cutsOf(film, w, f)) { const d = pts.map((p) => over(film, id, f, p)), a = Math.min(...d), b = Math.max(...d); share = Math.min(share, clamp(b / Math.max(1, b - a))); }
  return share;
};
/** Where a word stands on the screen: left, top, right, bottom of its ink (hidden parts too). */
export const boxAt = (film: Film, id: string, f: number) => { const w = byId(film, id), st = stateOf(film, id, f), c = cameraAt(film, f), p = setOf(film, w).glyphs.flatMap((g) => { const m = mul(c, letterM(film, w, st, g.i, f)); return g.pts.map((q) => put(m, q)); }); return [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))] as const; };
