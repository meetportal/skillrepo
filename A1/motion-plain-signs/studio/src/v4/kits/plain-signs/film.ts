/** A film as data. Pixels, y down, 1080 x 1920; the grid of a sign is 32 units wide: size 800 means 25 px a unit, ink 700 px wide. */
import { type Curve, ease, lin, mix } from "./ease";
import { bounds, type Part, type Pt, type Sign } from "./shape";
import { haloAt, morph } from "./morph";
import { sign } from "./signs";
import { faceOf, line, type Style, widthOf } from "./type";

export type Dir = "left" | "right" | "up" | "down";
export const ACTS = ["hop", "bump", "refuse", "tip", "nod", "press", "ring", "spin", "peek", "push", "jolt"] as const;
export type Act = (typeof ACTS)[number];
export type Do = {
  at: number; len?: number; curve?: Curve;
  /** The next sign or the next state. how: morph (block by block), flip (the sign or its plate turns round), slide (the next one pushes it out), cut. */
  to?: string; how?: "morph" | "flip" | "slide" | "cut"; part?: Record<string, string>; spin?: number; dir?: Dir;
  /** The sign does its one thing. only: these blocks alone. by: how far (units, for tip, nod and ring degrees). */
  act?: Act; only?: string[]; by?: number;
  x?: number; y?: number; size?: number; rot?: number; ink?: "ink" | "paper" | "ground" | "accent" | (string & {});
  /** Several signs (grid): frames from one to the next, and where it begins. */
  wave?: number; first?: Dir | "middle";
  snd?: false;
};
export type Actor = {
  id: string; sign: string; x: number; y: number; size: number; rot?: number; ink?: string;
  at?: number; in?: "cut" | "grow" | "build" | "rise" | "drop" | "left" | "right"; len?: number; wave?: number; first?: Dir | "middle";
  plate?: "round" | "square" | "wide" | "tall"; plateInk?: string;
  grid?: { cols: number; rows: number; dx: number; dy: number };
  /** Lies inside another sign: drawn just before its block `under`. with: goes, turns and grows with that sign. */
  inside?: { of: string; under: string }; with?: string;
  do?: Do[]; out?: { at: number; len?: number; how?: "cut" | "shrink" | "drop" | "up" | "left" | "right"; wave?: number };
  over?: boolean;
};
export type WordDo = { at: number; len?: number; curve?: Curve; x?: number; y?: number; size?: number; say?: string; from?: Dir; ink?: string };
export type Word = {
  id?: string; say: string; x: number; y: number; size: number; align?: "l" | "c" | "r"; at?: number; in?: "cut" | Dir; len?: number; by?: "line" | "word" | "letter"; gap?: number; beats?: number[];
  out?: number | { at: number; how?: "cut" | Dir; len?: number }; ink?: string; font?: string; wght?: number; track?: number; rot?: number; do?: WordDo[];
  /** Stands on a sign: x, y and size are units of its grid, and it goes with the sign. */
  on?: string; set?: boolean;
};
export type View = { at: number; v: [number, number, number]; len?: number; curve?: Curve };
export type Ground = { at: number; color: string; len?: number; how?: "cut" | "disc" | Dir; from?: [number, number] };
export type Film = {
  id: string; frames: number;
  look: { ground: string; ink: string; paper: string; accent?: string; font: string; wght: number; track?: number };
  signs: Actor[]; words: Word[]; view?: View[]; grounds?: Ground[]; rest_from: number;
  bed?: unknown[]; sounds?: { f: number; s: string; note?: string; db?: number; len?: number; to?: string; pan?: number }[];
};
export type Out = { d?: never; p: Pt[]; ink: string };
export type Xf = { x: number; y: number; s: number; rot: number };

export const SPAN = { to: 12, act: 14, move: 22, in: 10, out: 8, word: 9 };
export const ACT_LEN: Record<Act, number> = { hop: 14, bump: 12, refuse: 16, tip: 16, nod: 16, press: 10, ring: 36, spin: 18, peek: 40, push: 24, jolt: 8 };
const V: Record<Dir, [number, number]> = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
/** What an act does to the sign at time t (0 to 1): a shift in units and a turn in degrees round a foot point. Every act ends where it began, except tip (stays tipped). */
export const actAt = (d: Do, t: number): { dx: number; dy: number; rot: number; px: number; py: number } => {
  const o = { dx: 0, dy: 0, rot: 0, px: 0, py: 14 }, by = d.by, [vx, vy] = V[d.dir ?? "right"];
  if (t <= 0 || (t >= 1 && d.act !== "tip")) return o;
  const die = Math.pow(1 - t, 1.6);
  switch (d.act) {
    case "hop": { const h = by ?? 4; o.dy = t < 0.74 ? -h * (1 - Math.pow((t / 0.74) * 2 - 1, 2)) : -h * 0.1 * (1 - Math.pow(((t - 0.74) / 0.26) * 2 - 1, 2)); break; }
    case "bump": { const k = t < 0.35 ? Math.pow(t / 0.35, 2) : 1 - (1 - Math.pow(1 - (t - 0.35) / 0.65, 2.4)); o.dx = vx * (by ?? 2.5) * k; o.dy = vy * (by ?? 2.5) * k; break; }
    case "refuse": o.dx = (by ?? 1.4) * Math.sin(t * Math.PI * 4) * (1 - t * 0.75); break;
    case "tip": { const k = t >= 1 ? 1 : t < 0.72 ? Math.pow(t / 0.72, 2.2) : 1 - 0.05 * Math.sin(((t - 0.72) / 0.28) * Math.PI); o.rot = (d.dir === "left" ? -1 : 1) * (by ?? 90) * k; o.px = d.dir === "left" ? -14 : 14; break; }
    case "nod": o.rot = (by ?? 9) * (d.dir === "left" ? -1 : 1) * Math.sin(t * Math.PI * 2) * (1 - t * 0.6); break;
    case "press": o.dy = (by ?? 1.5) * Math.sin(Math.PI * Math.pow(t, 0.6)); break;
    case "ring": o.rot = (by ?? 16) * Math.sin(t * Math.PI * 5) * die; o.py = -13; break;
    case "spin": o.rot = (by ?? 360) * ease("hand", t, 0, 1); o.py = 0; break;
    case "peek": { const h = by ?? 8, k = t < 0.25 ? ease("soft", t, 0, 0.25) : t < 0.75 ? 1 : 1 - Math.pow((t - 0.75) / 0.25, 2); o.dx = vx * h * k; o.dy = vy * h * k; if (!d.dir) { o.dx = 0; o.dy = -h * k; } break; }
    case "push": { const h = by ?? 3, k = t < 0.5 ? ease("hand", t, 0, 0.5) + 0.06 * Math.sin(t * 60) : 1 - ease("soft", t, 0.7, 0.3); o.dx = vx * h * k; o.dy = vy * h * k; break; }
    case "jolt": o.dy = (by ?? 1.2) * Math.sin(t * Math.PI * 3) * die; break;
  }
  return o;
};
export const lenOf = (d: Do) => d.len ?? (d.to ? SPAN.to : d.act ? ACT_LEN[d.act] : SPAN.move);
export const actor = (film: Film, id: string) => { const a = film.signs.find((q) => q.id === id); if (!a) throw new Error(`no sign with the id "${id}"; there are ${film.signs.map((q) => q.id).join(", ")}`); return a; };

const delay = (a: Actor, i: number, wave: number | undefined, first: Do["first"]) => {
  if (!a.grid || !wave) return 0;
  const { cols, rows } = a.grid, c = i % cols, r = Math.floor(i / cols);
  return Math.round(wave * (first === "right" ? cols - 1 - c : first === "up" ? r : first === "down" ? rows - 1 - r : first === "middle" ? Math.hypot(c - (cols - 1) / 2, r - (rows - 1) / 2) : c));
};
export const cellsOf = (a: Actor) => (a.grid ? a.grid.cols * a.grid.rows : 1);
export const isOn = (a: Actor, f: number, i = 0) => f >= (a.at ?? 0) + delay(a, i, a.wave, a.first) && (!a.out || f < a.out.at + delay(a, i, a.out.wave, a.first) + (a.out.how === "cut" ? 0 : a.out.len ?? SPAN.out));

/** Place, size and turn of a sign, without its acts. */
export const placeOf = (film: Film, a: Actor, f: number, i = 0): Xf => {
  let x = a.x, y = a.y, s = a.size, rot = a.rot ?? 0;
  let lx = x, ly = y, ls = s, lr = rot;
  for (const d of a.do ?? []) {
    const k = ease(d.curve ?? "glide", f, d.at + delay(a, i, d.wave, d.first), d.len ?? SPAN.move);
    if (d.x !== undefined) { x += (d.x - lx) * k; lx = d.x; }
    if (d.y !== undefined) { y += (d.y - ly) * k; ly = d.y; }
    if (d.size !== undefined) { s += (d.size - ls) * k; ls = d.size; }
    if (d.rot !== undefined) { rot += (d.rot - lr) * k; lr = d.rot; }
  }
  if (a.grid) { const { cols, rows, dx, dy } = a.grid; x += ((i % cols) - (cols - 1) / 2) * dx; y += (Math.floor(i / cols) - (rows - 1) / 2) * dy; }
  const len = a.len ?? SPAN.in, at = (a.at ?? 0) + delay(a, i, a.wave, a.first), p = ease("soft", f, at, len), how = a.in ?? "cut";
  if (how === "grow") s *= p; else if (how === "rise") y += (1 - p) * (1920 + s / 2 - a.y); else if (how === "drop") y -= (1 - ease("fall", f, at, len)) * (a.y + s / 2); else if (how === "left") x -= (1 - p) * (a.x + s / 2); else if (how === "right") x += (1 - p) * (1080 + s / 2 - a.x);
  if (a.out) { const q = ease("leave", f, a.out.at + delay(a, i, a.out.wave, a.first), a.out.len ?? SPAN.out); const o = a.out.how ?? "shrink"; if (o === "shrink") s *= 1 - q; else if (o === "drop") y += q * (1920 + s / 2 - y); else if (o === "up") y -= q * (y + s / 2); else if (o === "left") x -= q * (x + s / 2); else if (o === "right") x += q * (1080 + s / 2 - x); }
  if (a.with) {
    const b = actor(film, a.with), p0 = placeOf(film, { ...b, in: "cut", out: undefined }, a.at ?? 0), p1 = xfOf(film, b, f), q = p1.s / p0.s, r = ((p1.rot - p0.rot) * Math.PI) / 180;
    const ux = (x - p0.x) * q, uy = (y - p0.y) * q; x = p1.x + ux * Math.cos(r) - uy * Math.sin(r); y = p1.y + ux * Math.sin(r) + uy * Math.cos(r); s *= q; rot += p1.rot - p0.rot;
  }
  return { x, y, s, rot };
};
const applyAct = (p: Xf, d: Do, t: number): Xf => {
  const o = actAt(d, t), u = p.s / 32, r0 = (p.rot * Math.PI) / 180, r = (o.rot * Math.PI) / 180;
  const vx = o.px - (o.px * Math.cos(r) - o.py * Math.sin(r)) + o.dx, vy = o.py - (o.px * Math.sin(r) + o.py * Math.cos(r)) + o.dy;
  return { s: p.s, rot: p.rot + o.rot, x: p.x + u * (vx * Math.cos(r0) - vy * Math.sin(r0)), y: p.y + u * (vx * Math.sin(r0) + vy * Math.cos(r0)) };
};
/** Place with the acts of the whole sign. */
export const xfOf = (film: Film, a: Actor, f: number, i = 0): Xf => {
  let p = placeOf(film, a, f, i);
  for (const d of a.do ?? []) if (d.act && !d.only) p = applyAct(p, d, lin(f, d.at + delay(a, i, d.wave, d.first), lenOf(d)));
  return p;
};
const turnPts = (p: Pt[], o: ReturnType<typeof actAt>): Pt[] => { const r = (o.rot * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return p.map(([x, y, q]) => [o.px + (x - o.px) * c - (y - o.py) * s + o.dx, o.py + (x - o.px) * s + (y - o.py) * c + o.dy, q]); };
export type Drawn = { key: string; p: Pt[]; hole?: Pt[]; ink: NonNullable<Part["ink"]> };
const still = (s: Sign): Drawn[] => Object.entries(s).map(([key, q]) => ({ key, p: q.p, hole: q.hole, ink: q.ink ?? "ink" }));
/** The blocks of a sign at a frame, in units; during flip and slide also the sign that comes. */
export const blocksOf = (a: Actor, f: number, i = 0): { now: Drawn[]; next?: Drawn[]; flip?: number; halo?: number; slide?: { t: number; dir: Dir } } => {
  let name = a.sign, out: ReturnType<typeof blocksOf> = { now: still(sign(name)) };
  for (const d of a.do ?? []) {
    if (!d.to) continue;
    const at = d.at + delay(a, i, d.wave, d.first), len = lenOf(d), how = d.how ?? "morph", t = lin(f, at, len);
    if (f < at) break;
    if (t >= 1 || how === "cut") out = { now: still(sign(d.to)) };
    else if (how === "morph") { const k = ease(d.curve ?? "hand", f, at, len); out = { now: morph(sign(name), sign(d.to), d.part, d.spin).map((q) => ({ key: q.key, p: q.at(k), hole: q.hole?.(k), ink: q.ink ?? "ink" })), halo: haloAt(k) }; }
    else if (how === "flip") { const k = ease(d.curve ?? "hand", f, at, len); out = { now: still(sign(k < 0.5 ? name : d.to)), flip: Math.cos(k * Math.PI) }; }
    else out = { now: still(sign(name)), next: still(sign(d.to)), slide: { t: ease(d.curve ?? "glide", f, at, len), dir: d.dir ?? "left" } };
    name = d.to;
  }
  for (const d of a.do ?? []) if (d.act && d.only) { const o = actAt(d, lin(f, d.at + delay(a, i, d.wave, d.first), lenOf(d))); out.now = out.now.map((q) => (d.only!.includes(q.key) ? { ...q, p: turnPts(q.p, o), hole: q.hole && turnPts(q.hole, o) } : q)); }
  if (a.in === "build") {
    const at = (a.at ?? 0) + delay(a, i, a.wave, a.first), n = out.now.length, len = a.len ?? SPAN.in;
    out.now = out.now.flatMap((q, j) => { const k = ease("soft", f, at + Math.round(((len * 0.6) / Math.max(1, n - 1)) * j), Math.round(len * 0.6)); if (k <= 0) return []; const b = bounds([q.p]), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; const g = (p: Pt[]) => p.map(([x, y, r]): Pt => [mix(cx, x, k), mix(cy, y, k), (r ?? 0) * k]); return [{ ...q, p: g(q.p), hole: q.hole && g(q.hole) }]; });
  }
  return out;
};
/** Plates: outline in units, and how much smaller the sign stands on it. */
export const PLATES = { round: { w: 16, h: 16, r: 16, s: 0.62 }, square: { w: 16, h: 16, r: 1.5, s: 0.72 }, wide: { w: 24, h: 13, r: 1.5, s: 0.62 }, tall: { w: 13, h: 22, r: 1.5, s: 0.68 } };
/** Box of a sign on the picture, for checks: x0 y0 x1 y1 in pixels of the world. */
export const boxOf = (film: Film, a: Actor, f: number, i = 0): [number, number, number, number] => {
  const p = xfOf(film, a, f, i), pl = a.plate && PLATES[a.plate], pts: Pt[] = pl ? [[-pl.w, -pl.h], [pl.w, -pl.h], [pl.w, pl.h], [-pl.w, pl.h]] : blocksOf(a, f, i).now.flatMap((q) => q.p), r = (p.rot * Math.PI) / 180, u = p.s / 32;
  const q = pts.map(([x, y]): Pt => [p.x + u * (x * Math.cos(r) - y * Math.sin(r)), p.y + u * (x * Math.sin(r) + y * Math.cos(r))]), b = bounds([q]);
  return [b.x0, b.y0, b.x1, b.y1];
};
export const styleOf = (film: Film, w: Pick<Word, "font" | "wght" | "track">): Style => ({ font: w.font ?? film.look.font, wght: w.wght ?? film.look.wght, track: w.track ?? film.look.track ?? 0 });
export const wordOut = (w: Word) => (w.out === undefined ? undefined : typeof w.out === "number" ? { at: w.out, how: undefined, len: 6 } : { how: undefined, len: 6, ...w.out });
/** Words: where a text stands at a frame, in pixels (or units with `on`). */
export const wordAt = (w: Word, f: number) => {
  let x = w.x, y = w.y, size = w.size, lx = x, ly = y, ls = size, say = w.say, next: { say: string; t: number; from: Dir } | undefined;
  for (const d of w.do ?? []) {
    const k = ease(d.curve ?? "glide", f, d.at, d.len ?? 18);
    if (d.x !== undefined) { x += (d.x - lx) * k; lx = d.x; } if (d.y !== undefined) { y += (d.y - ly) * k; ly = d.y; } if (d.size !== undefined) { size += (d.size - ls) * k; ls = d.size; }
    if (d.say !== undefined && f >= d.at) { const t = ease(d.curve ?? "glide", f, d.at, d.len ?? 14); if (t >= 1) { say = d.say; next = undefined; } else next = { say: d.say, t, from: d.from ?? "down" }; }
  }
  return { x, y, size, say, next };
};
export const leftOf = (w: Word, x: number, size: number, say: string, st: Style) => x - (w.align === "c" ? 0.5 : w.align === "r" ? 1 : 0) * widthOf(say, size, st);
export const wordBox = (film: Film, w: Word, f: number): [number, number, number, number] => {
  const st = styleOf(film, w), q = wordAt(w, f), l = line(q.say, st), x = leftOf(w, q.x, q.size, q.say, st);
  let b: [number, number, number, number] = [x, q.y + Math.min(...l.map((v) => v.y0)) * q.size, x + widthOf(q.say, q.size, st), q.y + Math.max(...l.map((v) => v.y1)) * q.size];
  if (w.on) { const p = xfOf(film, actor(film, w.on), f), u = p.s / 32; b = [p.x + b[0] * u, p.y + b[1] * u, p.x + b[2] * u, p.y + b[3] * u]; }
  return b;
};
export const viewAt = (film: Film, f: number): [number, number, number] => {
  const k = film.view ?? [], s = k[0]?.v ?? [540, 960, 1]; let [x, y, z] = [s[0], s[1], Math.log(s[2])], last = s;
  k.slice(1).forEach((q) => { const t = ease(q.curve ?? "hand", f, q.at, q.len ?? 24); x += (q.v[0] - last[0]) * t; y += (q.v[1] - last[1]) * t; z += (Math.log(q.v[2]) - Math.log(last[2])) * t; last = q.v; });
  return [x, y, Math.exp(z)];
};
export const capOf = (st: Style) => faceOf(st).cap;
