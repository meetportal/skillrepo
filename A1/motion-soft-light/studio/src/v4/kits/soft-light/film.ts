import { clamp, Curve, curve, keyed, lin, linear } from "./ease";
import { layout, startX, Style } from "./type";
import { Light, lit, LightState, Rgb, stateOf, tone } from "./light";

export type { Light, LightKey, PowerKey, Swing } from "./light";
export type RoomKey = { at: number; len?: number; curve?: Curve; /** paint of the wall */ wall?: string; /** paint of raised letters */ face?: string; /** painted letters */ ink?: string; /** colour of the light that is left when all lamps are out */ dark?: string; /** how much of it, 0.02 to 0.5 */ ambient?: number; /** the eye: 1; more when it gets used to the dark */ eye?: number };
export type FocusKey = { at: number; /** blur in px */ v: number; len?: number; curve?: Curve };
export type Word = {
  say: string; /** first frame, or one for every word */ in: number | number[]; out: number;
  /** centre (or edge, with `align`) and optical middle of the line */ x: number; y: number; size: number; wght?: number; track?: number; pairs?: Record<string, number>; align?: "l" | "c" | "r"; lead?: number; /** stand on the baseline these other words would have: for lists, so that the lines are evenly apart */ level?: string;
  /** raised letters with a shadow, paint on the wall, light in the shape of the word, or its shadow in a light */ as?: "raised" | "ink" | "cast" | "shade";
  /** raised: px off the wall. shade: px of the letters off the wall, makes them soft */ lift?: number;
  /** cast and shade: the light that carries it */ by?: string;
  /** ink: the paint is only there where this window light falls, so an opening window writes the word and a closing one takes it. Once the window is wide open the ends that lie outside are there too */ within?: string;
  color?: string;
  /** light: it is simply there and waits for light. focus: out of the blur, letter by letter. grow: comes out of the wall. fade: paint that dries in. */ how?: "light" | "focus" | "grow" | "fade";
  /** frames between two letters when it comes into focus, 1.2 */ step?: number;
  go?: "light" | "focus" | "grow" | "fade";
  focus?: FocusKey[];
  /** signs, counted from 0, that are not drawn: a dot or a stop that is a lamp */ hide?: number[];
  /** moves after `in`: { at, dx, dy, len } */ moves?: { at: number; len?: number; curve?: Curve; dx?: number; dy?: number }[];
  last?: number; /** runs off the frame on purpose */ loose?: boolean; /** meant to be hard to read: no contrast check */ dim?: boolean;
};
export type Sound = { f: number; s: string; db?: number; note?: string; to?: string; len?: number; pan?: number; room?: number };
export type Bed = { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number };
export type LensKey = { at: number; /** the point in the middle of the picture and the zoom */ x?: number; y?: number; zoom?: number; len?: number; curve?: Curve };
export type Film = {
  id: string; frames: number; rest_from: number; face: string; track?: number;
  room: RoomKey[]; lights: Light[]; words: Word[]; lens?: LensKey[]; /** px of noise that hides steps, 1 */ grain?: number;
  grounds: [string, number][]; bed: Bed[]; sounds: Sound[]; fx_db?: number; bed_db?: number;
};
export type RoomState = { wall: Rgb; face: Rgb; ink: Rgb; dark: Rgb; ambient: number; eye: number };
export const roomAt = (film: Film, f: number): RoomState => {
  const k = keyed(f, [{ wall: "#8A8F96", face: "#F4EEE2", ink: "#1C1A1E", dark: "#1B2438", ambient: 0.05, eye: 1, ...film.room[0]! }, ...film.room.slice(1)], 40), d = linear(k.dark ?? "#1B2438"), y = 0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2];
  return { wall: linear(k.wall ?? "#8A8F96"), face: linear(k.face ?? "#F4EEE2"), ink: linear(k.ink ?? "#1C1A1E"), dark: d.map((v) => v / y) as Rgb, ambient: k.ambient ?? 0.05, eye: k.eye ?? 1 };
};
export const lensAt = (film: Film, f: number) => { const k = film.lens ? keyed(f, [{ x: 540, y: 960, zoom: 1, ...film.lens[0]! }, ...film.lens.slice(1)], 30) : { at: 0 } as LensKey; return { x: k.x ?? 540, y: k.y ?? 960, zoom: k.zoom ?? 1 }; };
export const lightAt = (film: Film, f: number, name: string) => {
  const l = film.lights.find((q) => q.name === name);
  if (!l) throw new Error(`film.lights has no light called "${name}"`);
  return stateOf(l, f);
};
type Styled = { size: number; wght?: number; track?: number; pairs?: Record<string, number> };
/** Light type is set open when small and tighter when large. */
export const styleOf = (film: { face: string; track?: number }, w: Styled): Style => ({ size: w.size, wght: w.wght ?? 300, font: film.face, pairs: w.pairs, track: w.track ?? film.track ?? 0.012 - 0.03 * clamp((w.size - 60) / 200) });
export const drop = (text: string, st: Style) => {
  const l = layout(text, st), tall = [...text].filter((c) => /[A-Zbdfhiıklt@]/.test(c)).length / Math.max(1, [...text].filter((c) => c !== " ").length);
  return (l.xh + (l.cap - l.xh) * clamp(0.35 + tall)) / 2;
};
export type Letter = { ch: string; i: number; word: number; d: string; /** left edge of the outline and baseline */ x: number; y: number; /** ink box */ x0: number; x1: number; y0: number; y1: number };
/** Every letter of a word of the film where it stands (at frame f, if it moves). */
export const place = (film: { face: string; track?: number }, w: Word, f = 0): Letter[] => {
  const st = styleOf(film, w), lines = w.say.split("\n"), lead = (w.lead ?? 1.16) * w.size, out: Letter[] = [];
  let dx = 0, dy = 0;
  for (const m of w.moves ?? []) { const t = curve(m.curve ?? "hand", f, m.at, m.len ?? 24); dx += (m.dx ?? 0) * t; dy += (m.dy ?? 0) * t; }
  let word = 0, base = 0;
  lines.forEach((text, n) => {
    const l = layout(text, st), left = startX(l, w.x, w.align ?? "c") + dx, y = w.y + dy + (n - (lines.length - 1) / 2) * lead + drop(w.level ?? text, st);
    for (const g of l.glyphs) out.push({ ch: g.ch, i: base + g.i, word: word + (text.slice(0, g.i).match(/ /g) ?? []).length, d: g.d, x: left + g.x, y, x0: left + g.x0, x1: left + g.x1, y0: y + g.y0, y1: y + g.y1 });
    word += (text.match(/ /g) ?? []).length + 1; base += text.length + 1;
  });
  return out;
};
export const boxOf = (ls: Letter[]) => [Math.min(...ls.map((l) => l.x0)), Math.min(...ls.map((l) => l.y0)), Math.max(...ls.map((l) => l.x1)), Math.max(...ls.map((l) => l.y1))] as [number, number, number, number];
export const letterOf = (film: { face: string; track?: number }, w: Word, i: number) => {
  const l = place(film, w).find((q) => q.i === i);
  if (!l) throw new Error(`no letter ${i} in "${w.say}"`);
  return { ...l, cx: (l.x0 + l.x1) / 2, cy: (l.y0 + l.y1) / 2 };
};
/** Middle and radius of the dot of an i or j: write the word with "ı" in its place and let a lamp be the dot. */
export const dotOf = (film: { face: string; track?: number }, w: Word, i: number) => {
  const l = letterOf(film, w, i), st = styleOf(film, w), a = layout("i", st).glyphs[0]!, b = layout("ı", st).glyphs[0]!, stem = b.x1 - b.x0;
  const full = layout("i", st), top = full.top, h = full.size, r = Math.max(stem, (a.x1 - a.x0)) / 2;
  return { x: (l.x0 + l.x1) / 2, y: l.y + top + r, r, size: h };
};
/** Middle and radius of the full stop at the end of a word. */
export const stopOf = (film: { face: string; track?: number }, w: Word) => { const ls = place(film, w), l = ls[ls.length - 1]!; return { x: (l.x0 + l.x1) / 2, y: (l.y0 + l.y1) / 2, r: (l.x1 - l.x0) / 2 }; };

const first = (w: Word) => (Array.isArray(w.in) ? w.in[0]! : w.in);
/** How a letter is there at frame f: v how much, blur in px, up how far it stands off the wall (0 to 1). */
export const showOf = (w0: Word, l: { i: number; word: number }, f: number, frames: number) => {
  // what is there at the end of the film stays
  const w = w0.out >= frames ? { ...w0, out: 1e9 } : w0;
  const at = Array.isArray(w.in) ? w.in[Math.min(l.word, w.in.length - 1)]! : w.in, how = w.how ?? "light", go = w.go ?? (how === "focus" ? "fade" : how);
  let v = f >= at ? 1 : 0, blur = 0, up = 1;
  if (how === "focus") { const a = at + (Array.isArray(w.in) ? 0 : l.i * (w.step ?? 1.2)), t = curve("soft", f, a - 1, 14); v = Math.min(1, t * 1.3); blur = (1 - t) * w.size * 0.16; }
  if (how === "grow") { up = curve("hand", f, at - 1, 16); v = lin(f, at - 1, at + 5); }
  if (how === "fade") v = curve("hand", f, at - 1, 14);
  if (go === "light") { if (f >= w.out) v = 0; } else if (go === "focus") { const t = lin(f, w.out - 8, w.out); v *= 1 - t * t; blur += t * w.size * 0.12; }
  else if (go === "grow") { const t = curve("hand", f, w.out - 12, 12); up *= 1 - t; v *= 1 - lin(f, w.out - 5, w.out); } else v *= 1 - lin(f, w.out - 9, w.out);
  if (w.focus) { let b = 0; w.focus.forEach((k, q) => { b = q ? b + (k.v - b) * curve(k.curve ?? "hand", f, k.at, k.len ?? 20) : k.v; }); blur += b; }
  return { v: clamp(v), blur, up };
};
export const onScreen = (w: Word, f: number) => f >= first(w) - 1 && f < w.out;
/** Share of an ink word that is seen at a point when it lives `within` a window. */
export const withinOf = (film: Film, w: Word, f: number): ((x: number, y: number) => number) | null => {
  if (!w.within) return null;
  const s = lightAt(film, f, w.within), on = clamp(s.p * 4) * clamp((s.h - 12) / 18);
  const open = clamp((s.h / w.size - 0.62) / 0.25) * (s.light.slats ? clamp((s.tilt - 0.18) / 0.25) : 1) * on;
  if (open >= 1) return null;
  const e = lit({ ...s, light: { ...s.light, bounce: 0 } });
  return (x, y) => Math.max(open, clamp(e(x, y) * 1.5) * on);
};
export const statesAt = (film: Film, f: number): LightState[] => film.lights.map((l) => stateOf(l, f));
/** The light that is left in a dark room is not flat: more on the upper half, less in the corners. */
export const sky = (x: number, y: number) => 1.18 - 0.85 * (((x - 540) / 1500) ** 2 * 1.6 + ((y - 760) / 1500) ** 2);
/** Light that arrives at a point of the wall, as linear colour, without shadows of letters. */
export const lightOn = (film: Film, f: number, x: number, y: number): Rgb => {
  const r = roomAt(film, f), sum: Rgb = r.dark.map((v) => v * r.ambient * sky(x, y)) as Rgb;
  for (const s of statesAt(film, f)) if (s.p > 0.0005) { const e = lit(s)(x, y) * s.p; for (let c = 0; c < 3; c++) sum[c]! += e * s.rgb[c]!; }
  return sum.map((v) => v * r.eye) as Rgb;
};
const lum = (c: Rgb) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
/** How bright a paint is on screen at a point, 0 to 1. For the checks, and to choose colours. */
export const luxAt = (film: Film, f: number, x: number, y: number, paint: "wall" | "face" | "ink" | string = "wall") => {
  const r = roomAt(film, f), a = paint[0] === "#" ? linear(paint) : r[paint as "wall"], e = lightOn(film, f, x, y);
  return lum(e.map((v, i) => tone(v * a[i]!)) as Rgb);
};
