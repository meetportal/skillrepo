// The film as data, and what it looks like in a frame. No drawing here: the check uses the same numbers as the picture.
import { clamp, Curve, CURVES, mix, tint } from "./ease";
import { Box, Form } from "./shapes";
import { contourBox, faceOf, Set, setText, union } from "./type";

export type Rect = [number, number, number, number];   // x y w h
export type View = [number, number, number];           // world x, world y, zoom
export type Enter = "rise" | "drop" | "left" | "right" | "cut";
export type Move = { at: number; len?: number; curve?: Curve; x?: number; y?: number; dx?: number; dy?: number; s?: number; sx?: number; sy?: number; rot?: number; step?: number; ink?: string };
export type Thing = {
  id: string; at?: number; out?: number; x: number; y: number; ink?: string; ink2?: string; s?: number; sx?: number; sy?: number; rot?: number; far?: number;
  say?: string; size?: number; align?: "l" | "c" | "r"; track?: number; leading?: number; face?: string; beats?: number[]; nodot?: number[];
  draw?: Form;
  enter?: Enter; len?: number; leave?: Enter; move?: Move[]; with?: string;
  many?: { nx: number; ny: number; dx: number; dy: number; lag?: number; grow?: number; brick?: boolean };
  world?: string; only?: string[]; cut?: boolean; last?: number;
};
export type Outside = Omit<Thing, "world" | "only"> & { inside?: string; over?: boolean };
export type Shape = { at: number; len?: number; box: Rect; curve?: Curve };
export type Camera = { at: number; len?: number; curve?: Curve; v?: View; pan?: number; tilt?: number; dolly?: number; crane?: [number, number]; to?: string; zoom?: number; off?: [number, number] };
export type Push = { at: number; side: "left" | "right" | "top" | "bottom" | "all"; by: number; len?: number; back?: number };
export type Pane = {
  id: string; at?: number; out?: number; box?: Rect; view?: View; hold?: "pane" | "world"; shape?: Shape[]; camera?: Camera[]; push?: Push[];
  ground?: string; tint?: { at: number; len?: number; ink: string }[]; world?: string; from?: string | string[]; piece?: [number, number, "rows" | "columns"];
};
export type Chord = { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number };
export type Sound = { f: number; s: string; db?: number; note?: string; to?: string; len?: number; pan?: number; room?: number };
export type Film = {
  id: string; frames: number; look: { outside: string; inside: string; ink: string; face: string; dark?: { at: number; len?: number; ink: string }[] };
  things: Thing[]; panes: Pane[]; outside?: Outside[]; rest_from: number; bed?: Chord[]; sounds?: Sound[]; fx_db?: number; bed_db?: number;
};

// ---- boxes with a name ----
const RATIO = { scope: 2.39, wide: 1.85, academy: 1.37, square: 1, portrait: 0.8, door: 0.42 } as const;
/** A pane of a known shape, on even pixels: ratio("scope"), ratio("door", { h: 900, cx: 760 }). Without more: 940 wide, middle 540, 820. */
export const ratio = (name: keyof typeof RATIO | "full", o: { w?: number; h?: number; cx?: number; cy?: number } = {}): Rect => {
  if (name === "full") return [0, 0, 1080, 1920];
  const q = RATIO[name]; if (!q) throw new Error(`ratio "${name}" does not exist. Use ${Object.keys(RATIO).join(", ")}, full`);
  const e = (v: number) => 2 * Math.round(v / 2), w = e(o.w ?? (o.h ? o.h * q : q < 1 ? 1000 * q : 940)), h = e(o.h ?? w / q);
  return [Math.round((o.cx ?? 540) - w / 2), Math.round((o.cy ?? 820) - h / 2), w, h];
};
/** A lying slit over the whole width (or w), y is its middle. */
export const slit = (y: number, h = 8, w = 1080): Rect => [Math.round(540 - w / 2), Math.round(y - h / 2), w, h];
/** A standing slit, x is its middle: a door that is not quite shut. */
export const crack = (x: number, w = 8, y = 270, h = 1030): Rect => [Math.round(x - w / 2), y, w, h];
/** The i-th of n equal parts of a box, rows or columns, `gap` px apart. Use it for `shape` after a split. */
export const part = (b: Rect, i: number, n: number, way: "rows" | "columns", gap = 0): Rect => {
  const k = way === "rows" ? 1 : 0, full = b[2 + k]!, a = Math.round((full + gap) * (i / n)), z = Math.round((full + gap) * ((i + 1) / n)) - gap, o = [...b] as Rect;
  o[k] = b[k]! + a; o[2 + k] = z - a; return o;
};

// ---- things ----
const byId = <T extends { id: string }>(l: T[], id: string, what: string): T => { const t = l.find((q) => q.id === id); if (!t) throw new Error(`${what} "${id}" does not exist. There are: ${l.map((q) => q.id).join(", ")}`); return t; };
export const thing = (film: Film, id: string) => byId(film.things, id, "thing");
export const pane = (film: Film, id: string) => byId(film.panes, id, "pane");
export const setOf = (film: Film, t: Thing): Set => setText(t.say!, t.size ?? 200, t.face ?? film.look.face, t);
/** Size of a thing round its own 0,0, before it is moved or scaled. */
export const ownBox = (film: Film, t: Thing): Box => (t.say !== undefined ? setOf(film, t).box : t.draw!.box);
export type State = { x: number; y: number; s: number; sx: number; sy: number; rot: number; step: number; ink: string };
/** Where a thing is at a frame, without what it hangs on. Every key starts from what the one before has reached, so keys may overlap. */
export const stateOf = (film: Film, t: Thing, f: number): State => {
  let x = t.x, y = t.y, step = 1, tst = 1, sx = t.sx ?? 1, sy = t.sy ?? 1, tsx = sx, tsy = sy, s = t.s ?? 1, rot = t.rot ?? 0, ink = t.ink ?? film.look.ink, tx = x, ty = y, ts = s, tr = rot;
  for (const k of t.move ?? []) {
    const c = CURVES[k.curve ?? "glide"](f, k.at, k.len ?? 20), nx = k.x ?? tx + (k.dx ?? 0), ny = k.y ?? ty + (k.dy ?? 0), ns = k.s ?? ts, nr = k.rot ?? tr;
    x += (nx - tx) * c; y += (ny - ty) * c; s += (ns - ts) * c; sx += ((k.sx ?? tsx) - tsx) * c; sy += ((k.sy ?? tsy) - tsy) * c; tsx = k.sx ?? tsx; tsy = k.sy ?? tsy; step += ((k.step ?? tst) - tst) * c; tst = k.step ?? tst; rot += (nr - tr) * c; [tx, ty, ts, tr] = [nx, ny, ns, nr];
    if (k.ink && c > 0) ink = tint(ink, k.ink, c);
  }
  return { x, y, s, sx, sy, rot, step, ink };
};
/** The same with everything it hangs on. */
export const worldState = (film: Film, t: Thing, f: number, list: Thing[] = film.things): State => {
  const a = stateOf(film, t, f); if (!t.with) return a;
  const p = worldState(film, byId(list, t.with, `thing "${t.id}" hangs on "${t.with}", which`), f, list), r = (p.rot * Math.PI) / 180, px = a.x * p.sx, py = a.y * p.sy;
  return { x: p.x + p.s * (px * Math.cos(r) - py * Math.sin(r)), y: p.y + p.s * (px * Math.sin(r) + py * Math.cos(r)), s: a.s * p.s, sx: a.sx, sy: a.sy, step: a.step, rot: a.rot + p.rot, ink: a.ink };
};
export const isOn = (t: { at?: number; out?: number }, f: number) => f >= (t.at ?? 0) && f < (t.out ?? 1e9);
export const turn = (b: Box, s: State): Box => { const r = (s.rot * Math.PI) / 180, c = Math.cos(r), n = Math.sin(r), p = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(([x, y]) => [x! * s.sx, y! * s.sy]).map(([x, y]) => [s.x + s.s * (x! * c - y! * n), s.y + s.s * (x! * n + y! * c)]); return [Math.min(...p.map((q) => q[0]!)), Math.min(...p.map((q) => q[1]!)), Math.max(...p.map((q) => q[0]!)), Math.max(...p.map((q) => q[1]!))]; };
export type Copy = { i: number; dx: number; dy: number; s: number; lag: number };
/** The copies of a crowd, far rows first. Row 0 is the nearest; with `grow` under 1 every row behind is that much smaller and closer. */
export const copies = (t: Thing): Copy[] => {
  const m = t.many; if (!m) return [{ i: 0, dx: 0, dy: 0, s: 1, lag: 0 }];
  const out: Copy[] = []; let y = 0, s = 1;
  for (let r = 0; r < m.ny; r++) { const row: Copy[] = []; for (let c = 0; c < m.nx; c++) row.push({ i: r * m.nx + c, dx: (c - (m.nx - 1) / 2 + (m.brick && r % 2 ? 0.5 : 0)) * m.dx * s, dy: y, s, lag: (m.lag ?? 0) * (r + Math.abs(c - (m.nx - 1) / 2) * 0.35) }); out.unshift(...row); y -= m.dy * s; s *= m.grow ?? 1; }
  return out;
};
/** Box of a thing in the world at a frame, all copies. */
export const boxAt = (film: Film, t: Thing, f: number, list?: Thing[]): Box => { const b = ownBox(film, t), s = worldState(film, t, f, list); return union(copies(t).map((c) => turn(b, { ...s, x: s.x + c.dx * s.step * s.s, y: s.y + c.dy * s.step * s.s, s: s.s * c.s }))); };
/** The dot of the n-th i or j (or the full stop, which is the same round form) of a text: middle and half width, in the world. dotOf(film, "title", 0) -> { x, y, r } */
export const dotOf = (film: Film, id: string, n = 0) => {
  const t = thing(film, id), set = setOf(film, t), F = faceOf(t.face ?? film.look.face); let k = 0;
  for (const w of set.words) for (const g of w.glyphs) if ("ij.".includes(g.c) && k++ === n) { const b = F.path[g.c]!.map(contourBox).sort((p, q) => p[1] - q[1])[0]!, s = t.s ?? 1; return { x: t.x + s * (g.x + ((b[0] + b[2]) / 2) * set.k), y: t.y + s * (g.y + ((b[1] + b[3]) / 2) * set.k), r: (s * (b[2] - b[0]) * set.k) / 2 }; }
  throw new Error(`dotOf "${id}": "${t.say}" has ${k} dots, number ${n} does not exist (count from 0)`);
};

/** The n-th letter of a text (from 0, spaces not counted) as a box in the world [x0, y0, x1, y1]: for a pane that looks at one letter. */
export const letterOf = (film: Film, id: string, n: number): Box => {
  const t = thing(film, id), set = setOf(film, t), F = faceOf(t.face ?? film.look.face), all = set.words.flatMap((w) => w.glyphs), g = all[n], s = t.s ?? 1; if (!g) throw new Error(`letterOf "${id}": "${t.say}" has ${all.length} letters, number ${n} does not exist (count from 0)`);
  const b = union((F.path[g.c] ?? []).map(contourBox)); return [t.x + s * (g.x + b[0] * set.k), t.y + s * (g.y + b[1] * set.k), t.x + s * (g.x + b[2] * set.k), t.y + s * (g.y + b[3] * set.k)];
};

// ---- panes ----
export type PaneState = { box: Rect; view: View };
type T3 = [number, number, number];   // screen = (a + z * x, b + z * y)
export const toScreen = (p: Pane, s: PaneState): T3 => { const [cx, cy] = p.hold === "world" ? [540, 960] : [s.box[0] + s.box[2] / 2, s.box[1] + s.box[3] / 2], z = s.view[2]; return [cx - s.view[0] * z, cy - s.view[1] * z, z]; };
/** Last frame + 1 of a pane: its own `out`, or the start of a pane that grows from it. */
export const paneEnd = (film: Film, p: Pane) => Math.min(p.out ?? 1e9, ...film.panes.filter((q) => [q.from ?? []].flat().includes(p.id)).map((q) => q.at ?? 0));
const start = (film: Film, p: Pane): PaneState => {
  if (!p.from) { if (!p.box || !p.view) throw new Error(`pane "${p.id}" needs box: [x, y, w, h] and view: [x, y, zoom], or from: "another pane"`); return { box: p.box, view: p.view }; }
  const ids = [p.from].flat(), par = ids.map((q) => pane(film, q)), at = p.at ?? 0, st = par.map((q) => paneState(film, q, at));
  const bs = st.map((q) => q.box), x = Math.min(...bs.map((b) => b[0])), y = Math.min(...bs.map((b) => b[1])), all: Rect = [x, y, Math.max(...bs.map((b) => b[0] + b[2])) - x, Math.max(...bs.map((b) => b[1] + b[3])) - y];
  const box = p.box ?? (p.piece ? part(all, p.piece[0], p.piece[1], p.piece[2]) : all); if (p.view) return { box, view: p.view };
  const [a, b, z] = toScreen(par[0]!, st[0]!), [cx, cy] = p.hold === "world" ? [540, 960] : [box[0] + box[2] / 2, box[1] + box[3] / 2];
  return { box, view: [(cx - a) / z, (cy - b) / z, z] };
};
/** How far the picture of a pane has travelled over the world since its first frame: things with `far` stay behind by their share of it. */
export const travel = (film: Film, p: Pane, f: number): [number, number] => { const a = start(film, p).view, b = paneState(film, p, f).view, q = p.from ? travel(film, pane(film, [p.from].flat()[0]!), p.at ?? 0) : [0, 0]; return [q[0]! + b[0] - a[0], q[1]! + b[1] - a[1]]; };
/** The shift of a thing in a pane by parallax. What hangs on a thing goes with it. */
export const parallax = (film: Film, p: Pane, t: Thing, f: number): [number, number] => { let q = t; while (q.with) q = thing(film, q.with); if (q.far === undefined || q.far === 1) return [0, 0]; const d = travel(film, p, f); return [d[0] * (1 - q.far), d[1] * (1 - q.far)]; };
const memo = new WeakMap<Film, Map<string, PaneState>>();
/** Box and view of a pane at a frame. */
export const paneState = (film: Film, p: Pane, f: number): PaneState => {
  if (!memo.has(film)) memo.set(film, new Map()); const m = memo.get(film)!, key = `${p.id}@${f}`, old = m.get(key); if (old) return old;
  const s0 = start(film, p), b = [...s0.box] as Rect, last = [...s0.box] as Rect;
  for (const k of p.shape ?? []) { const c = CURVES[k.curve ?? "glide"](f, k.at, k.len ?? 20); for (let i = 0; i < 4; i++) { b[i]! += (k.box[i]! - last[i]!) * c; last[i] = k.box[i]!; } }
  for (const q of p.push ?? []) {
    const len = q.len ?? 5, d = q.by * (CURVES.soft(f, q.at, len) - (q.back ?? 1) * CURVES.hand(f, q.at + len, Math.round(len * 2.4)));
    if (q.side === "left" || q.side === "all") { b[0] -= d; b[2] += d; } if (q.side === "right" || q.side === "all") b[2] += d;
    if (q.side === "top" || q.side === "all") { b[1] -= d; b[3] += d; } if (q.side === "bottom" || q.side === "all") b[3] += d;
  }
  let [x, y, z] = s0.view, [tx, ty, tz] = s0.view;
  for (const k of p.camera ?? []) {
    const c = CURVES[k.curve ?? "glide"](f, k.at, k.len ?? 24); let n: View = [tx, ty, tz];
    if (k.v) n = [...k.v] as View;
    if (k.to) { const q = boxAt(film, thing(film, k.to), k.at + (k.len ?? 24)); n = [(q[0] + q[2]) / 2 + (k.off?.[0] ?? 0), (q[1] + q[3]) / 2 + (k.off?.[1] ?? 0), k.zoom ?? tz]; }
    if (k.pan) n[0] += k.pan; if (k.tilt) n[1] += k.tilt; if (k.dolly) n[2] *= k.dolly; if (k.crane) { n[1] += k.crane[0]; n[2] *= k.crane[1]; }
    const q = n[2] / tz, now = Math.pow(q, c), u = Math.abs(q - 1) < 0.01 ? c : (1 - 1 / now) / (1 - 1 / q);   // with a zoom the middle travels so that the picture grows round one still point
    x += (n[0] - tx) * u; y += (n[1] - ty) * u; z *= now; [tx, ty, tz] = n;
  }
  // edges on whole pixels in every frame, or a form in the colour of the outside would leave a hair of ground along them
  const e = b.map(Math.round), out: PaneState = { box: [e[0]!, e[1]!, Math.round(b[0] + b[2]) - e[0]!, Math.round(b[1] + b[3]) - e[1]!], view: [x, y, z] };
  m.set(key, out); return out;
};
export const groundOf = (film: Film, p: Pane, f: number): string => { const par = p.from ? pane(film, [p.from].flat()[0]!) : null; let c = p.ground ?? (par ? groundOf(film, par, p.at ?? 0) : film.look.inside); for (const k of p.tint ?? []) { const t = CURVES.even(f, k.at, k.len ?? 1); if (f >= k.at) c = tint(c, k.ink, k.len ? t : 1); } return c; };
export const outsideOf = (film: Film, f: number): string => { let c = film.look.outside; for (const k of film.look.dark ?? []) if (f >= k.at) c = tint(c, k.ink, k.len ? CURVES.even(f, k.at, k.len) : 1); return c; };
export const livePanes = (film: Film, f: number) => film.panes.filter((p) => f >= (p.at ?? 0) && f < paneEnd(film, p));
export const worldOf = (film: Film, p: Pane): string => p.world ?? (p.from ? worldOf(film, pane(film, [p.from].flat()[0]!)) : "main");
export const seenIn = (film: Film, p: Pane, f: number) => film.things.filter((t) => isOn(t, f) && (t.world ?? "main") === worldOf(film, p) && (!t.only || t.only.includes(p.id)));
/** Shares for the entrance of the n-th word: 0 hidden, 1 there. */
export const entered = (t: Thing, i: number, f: number) => { const at = t.beats?.[i] ?? t.at ?? 0; return !t.enter || t.enter === "cut" ? (f >= at ? 1 : 0) : f < at ? 0 : CURVES.soft(f + 1, at, t.len ?? 12); };
export const left = (t: Thing, f: number) => (t.leave && t.leave !== "cut" && t.out !== undefined ? CURVES.fall(f, t.out - 8, 8) : 0);
export { clamp, mix };
