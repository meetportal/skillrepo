import type { ReactNode } from "react";
import { CURVES, clamp, contrast, distance, hand, lin, mix, push, type Curve } from "./ease";
import { holeIn, rings, type Box } from "./holes";
import { fill, layout, startX, type Line, type Style } from "./type";

/** One change of one or more values. Only what changes is named; keys for different values may overlap. */
type Key = { at: number; len?: number; curve?: Curve };
/** w, h and round only for shapes: a window grows, shrinks, turns into a dot */
export type PoseKey = Key & { x?: number; y?: number; s?: number; rot?: number; w?: number; h?: number; round?: number };
export type LensKey = Key & { x?: number; y?: number; z?: number };
/** Time of a world: 1 runs, 0 stands, -4 runs back four times as fast. */
export type RateKey = { at: number; to: number; len?: number };

export type Thread = { points?: [number, number][]; d?: string; width: number; color: string; draw?: [number, number]; gone?: [number, number] };
type Common = { rate?: RateKey[]; threads?: Thread[] };
export type WorldSpec = Common & (
  | { kind: "flat"; colors: [string] }
  /** Long flat waves. colors from the back wave to the front one; `level` lets another liquid (a flat color, or another world) rise from below, `y` is its surface on the screen */
  | { kind: "water"; colors: string[]; band?: number; wave?: number; speed?: number; level?: { color?: string; world?: string; edge?: string; keys: (Key & { y: number })[] } }
  /** Flat steps of colour from top to bottom, a sun, flat clouds that pass */
  | { kind: "sky"; colors: string[]; from?: number; to?: number; sun?: { x: number; y: number; r: number; color: string }; clouds?: { color: string; n?: number; size?: number; speed?: number; from?: number; to?: number } }
  /** A second layer of type: rows of one text that run against each other. colors: [ground, type, second type] */
  | { kind: "rows"; text: string; colors: string[]; size?: number; lead?: number; speed?: number; font?: string; wdth?: number }
  /** Straight bands; `angle` 0 is level, 90 upright. They run across their own direction */
  | { kind: "stripes"; colors: string[]; band?: number; angle?: number; speed?: number }
  /** Soft change from colour to colour and back to the first, sliding along `angle` */
  | { kind: "blend"; colors: string[]; length?: number; angle?: number; speed?: number }
  /** A picture of your own. t is the time of the world in frames (it follows `rate`), f the film frame. Name every large colour in `colors`, the check needs them */
  | { kind: "own"; colors: string[]; draw: (t: number, f: number) => ReactNode }
);

export type Shape = "disc" | "box" | "arch" | "play" | "pause" | { path: string };
export type CutSpec = {
  id: string;
  /** the word, or a shape instead of it */
  say?: string; shape?: Shape;
  /** corners of a box, lower corners of an arch: 0 square to 1 round. An arch with w = h and round 1 is a disc */
  round?: number;
  /** centre of the ink (or with align the left or right ink edge) and the baseline; for a shape its lower edge */
  x: number; y: number; align?: "c" | "l" | "r";
  /** ink width and cap height; both: the letter width follows */
  w?: number; h?: number;
  font?: string; wght?: number; wdth?: number; track?: number; pairs?: Record<string, number>;
  /** what is seen through it: the name of a world, or a flat colour */
  world: string;
  /** name of the sheet it is cut in; default the ground */
  on?: string;
  in: number; out?: number;
  /** how it opens and shuts: a blind in each letter, one after the other; or at once */
  how?: "blind" | "cut"; from?: Side; each?: number; len?: number; shut?: "blind" | "cut";
  /** another world comes into the letters, one after the other */
  turns?: { at: number; world: string; from?: Side; each?: number; len?: number; only?: number[] }[];
  keys?: PoseKey[];
  /** top: the window ends flat or in an arch. side: wall left standing between letter and window, px (below 0 the window grows over the place of a letter that is shut). The letters part after letter `after` (from 0) by `by` px; the gap is a window on `world`. by 0 closes. rise: how far the window climbs above the capitals, px. pin: which part stands still */
  open?: (Key & { after: number; by: number; rise?: number; side?: number; top?: "flat" | "arch"; world?: string; pin?: "l" | "c" | "r" })[];
  /** the word is cut in two along a line (scene pixels, left end first) and the halves slip along it by `slip` px and stand `gap` px apart. slip 0, gap 0 heals it */
  slice?: Slice[];
  letters?: (Key & { n: number[]; dx?: number; dy?: number; show?: number })[];   // show 0 shuts these letters, 1 opens them
  /** a set piece: may be cropped, covered or short; not checked for reading */
  set?: boolean;
  /** frame of the last spoken word, when the word stands with the voice */
  last?: number;
};
/** Two points, left end first: `const CRACK: CutLine = [[0, 900], [1080, 760]]` */
export type CutLine = [[number, number], [number, number]];
export type Slice = Key & { line: CutLine; slip?: number; gap?: number };
export type Side = "down" | "up" | "left" | "right";
export type SaySpec = {
  /** size in px, or w: the ink width the longest line shall have */
  say: string; x: number; y: number; size?: number; w?: number; align?: "c" | "l" | "r"; color?: string; font?: string; wght?: number; wdth?: number; track?: number; lead?: number; pairs?: Record<string, number>;
  on?: string; in: number; out?: number; words?: number[]; how?: "rise" | "cut"; keys?: PoseKey[]; set?: boolean; last?: number; id?: string;
};
export type SheetSpec = { id: string; color: string; box?: Box; r?: number; keys?: (Key & { x?: number; y?: number })[]; in?: number; out?: number };
export type SceneSpec = { id: string; from: number; to: number; ground: string; colors?: { at: number; color: string; len?: number }[]; sheets?: SheetSpec[]; cuts: CutSpec[]; says?: SaySpec[]; lens?: LensKey[] };
/** The view goes through one letter (or a shape: letter 0). The next scene is already there, small, and grows to its place. */
export type Pass = { at: number; len?: number; from: string; cut: string; letter?: number; into: "stroke" | "counter"; to: string;
  /** the other way round: the view draws back and scene `from` turns out to have been inside a letter of scene `to` (cut and letter are in `to`) */
  back?: boolean };
/** The scene with the letter, and the scene inside it. */
export const passScenes = (p: Pass) => (p.back ? { outer: p.to, inner: p.from } : { outer: p.from, inner: p.to });
/** A sheet with everything on it is cut along a line (screen pixels) and its halves leave across it; scene `to` lies behind. `from` ends and `to` begins at `at`. */
export type Split = { at: number; len?: number; from: string; to: string; line: [[number, number], [number, number]]; curve?: Curve; slip?: number };
/** The film itself runs back: in `len` frames from picture `from` to picture `to`. After it the film goes on from picture `to`; keys between them are forgotten. */
export type Rewind = { at: number; len: number; from: number; to: number };
export type Sound = { f: number; s: string; note?: string; db?: number; len?: number; to?: string; pan?: number; room?: number };
export type Film = {
  id: string; frames: number;
  look: { font: string; wght?: number; track?: number; ink: string };
  worlds: Record<string, WorldSpec>;
  scenes: SceneSpec[]; passes?: Pass[]; rewind?: Rewind[]; splits?: Split[];
  rest_from: number;
  bed?: { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number }[];
  sounds?: Sound[]; fx_db?: number; bed_db?: number;
};
export const W = 1080, H = 1920;

/** Which picture of the film is shown at frame f, and which stretches were taken back before it. */
export const when = (film: Film, f: number): { g: number; skip: [number, number][] } => {
  const skip: [number, number][] = [];
  for (const r of film.rewind ?? []) {
    if (f < r.at) break;
    if (f < r.at + r.len) return { g: mix(r.from, r.to, hand(f, r.at, r.len)), skip };
    skip.push([r.to, r.at + r.len]);
  }
  return { g: f, skip };
};
const gone = (at: number, skip: [number, number][]) => skip.some(([a, b]) => at > a && at < b);
/** Value of one property at frame g: each key pulls it from where it is to its own value. */
export const value = <K extends Key>(keys: K[] | undefined, prop: keyof K, base: number, g: number, skip: [number, number][] = [], curve: Curve = "glide") => {
  let v = base;
  for (const k of [...(keys ?? [])].sort((a, b) => a.at - b.at)) {
    if (k[prop] === undefined || k.at > g || gone(k.at, skip)) continue;
    v = mix(v, k[prop] as number, k.len === 0 ? 1 : CURVES[k.curve ?? curve](g, k.at, k.len));
  }
  return v;
};
const shown = (from: number, to: number, g: number, skip: [number, number][]) => g >= from && g < to && !gone(from, skip) || g >= to && gone(to, skip) && from <= g && !gone(from, skip);

const clocks = new WeakMap<Film, Record<string, number[]>>();
/** Time of a world at film frame f. */
export const worldTime = (film: Film, name: string, f: number) => {
  let all = clocks.get(film);
  if (!all) clocks.set(film, (all = {}));
  let c = all[name];
  if (!c) {
    const keys = film.worlds[name]?.rate ?? [];
    all[name] = c = [0];
    for (let i = 1; i <= film.frames; i++) {
      const { g, skip } = when(film, i);
      const r = film.rewind?.find((q) => i >= q.at && i < q.at + q.len);
      if (r) { const a = Math.min(Math.floor(g), i - 1), b = Math.min(a + 1, i - 1); c.push(mix(c[a]!, c[b]!, g - a)); continue; }
      let v = 1;
      for (const k of keys) if (k.at <= i && !gone(k.at, skip)) v = mix(v, k.to, k.len === 0 ? 1 : lin(i, k.at, k.at + (k.len ?? 6)));
      c.push(c[i - 1]! + v);
    }
  }
  const a = clamp(Math.floor(f), 0, film.frames), b = Math.min(a + 1, film.frames);
  return mix(c[a]!, c[b]!, clamp(f - a));
};

export type Mat = { x: number; y: number; s: number; rot: number };               // p -> (x, y) + s * turn(p)
export type CutState = { spec: CutSpec; m: Mat; line: Line | null; short: number; letters: { d: string; x: number; dx: number; dy: number; box: Box; open: number }[]; panes: { box: Box; world: string; gap: number; side?: number; arch?: boolean }[]; turns: { world: string; from: Side; t: number[] }[]; flat: string | null; slice: { line: [[number, number], [number, number]]; dx: number; dy: number } | null };

const shapeOf = (s: Shape, w: number, h: number, round = 0): string => {
  const x = w / 2, r = Math.min(w, h) / 2;
  if (round > 0 && (s === "box" || s === "arch")) { const t = s === "arch" ? r : r * round, b = r * round, k = 0.4477; return `M${-x} ${-b}L${-x} ${-h + t}C${-x} ${-h + t * k} ${-x + t * k} ${-h} ${-x + t} ${-h}L${x - t} ${-h}C${x - t * k} ${-h} ${x} ${-h + t * k} ${x} ${-h + t}L${x} ${-b}C${x} ${-b * k} ${x - b * k} 0 ${x - b} 0L${-x + b} 0C${-x + b * k} 0 ${-x} ${-b * k} ${-x} ${-b}Z`; }
  if (typeof s === "object") return s.path;
  if (s === "disc") return `M${-x} ${-h / 2}C${-x} ${-h / 2 - h * 0.2761} ${-w * 0.2761} ${-h} 0 ${-h}C${w * 0.2761} ${-h} ${x} ${-h / 2 - h * 0.2761} ${x} ${-h / 2}C${x} ${-h / 2 + h * 0.2761} ${w * 0.2761} 0 0 0C${-w * 0.2761} 0 ${-x} ${-h / 2 + h * 0.2761} ${-x} ${-h / 2}Z`;
  if (s === "arch") return `M${-x} 0L${-x} ${-h + r}C${-x} ${-h + r * 0.4477} ${-r * 0.5523} ${-h} 0 ${-h}C${r * 0.5523} ${-h} ${x} ${-h + r * 0.4477} ${x} ${-h + r}L${x} 0Z`;
  if (s === "play") return `M${-x} ${-h}L${x} ${-h / 2}L${-x} 0Z`;
  if (s === "pause") return `M${-x} ${-h}L${-x + w * 0.36} ${-h}L${-x + w * 0.36} 0L${-x} 0ZM${x - w * 0.36} ${-h}L${x} ${-h}L${x} 0L${x - w * 0.36} 0Z`;
  return `M${-x} ${-h}L${x} ${-h}L${x} 0L${-x} 0Z`;
};

const lines = new WeakMap<CutSpec, { line: Line | null; short: number }>();
/** The set word of a cut: exact outlines, size and letter width solved for w and h. */
export const lineOf = (film: Film, c: CutSpec) => {
  let hit = lines.get(c);
  if (!hit) {
    if (!c.say === !c.shape) throw new Error(`cut "${c.id}" needs either say or shape`);
    if (c.say) { const r = fill(c.say, { w: c.w, h: c.h, font: c.font ?? film.look.font, wght: c.wght ?? film.look.wght ?? 900, wdth: c.wdth, track: c.track ?? film.look.track, pairs: c.pairs }); hit = { line: r.line, short: r.short }; }
    else { if (!c.w || !c.h) throw new Error(`shape "${c.id}" needs w and h`); hit = { line: null, short: 0 }; }
    lines.set(c, hit);
  }
  return hit;
};

const sheetShift = (scene: SceneSpec, id: string | undefined, g: number, skip: [number, number][]) => {
  if (!id) return { dx: 0, dy: 0 };
  const s = scene.sheets?.find((q) => q.id === id);
  if (!s) throw new Error(`no sheet "${id}" in scene "${scene.id}"`);
  const [x, y] = s.box ?? [0, 0];
  return { dx: value(s.keys, "x", x, g, skip) - x, dy: value(s.keys, "y", y, g, skip) - y };
};
/** Sheet as it lies at picture g: box on the scene. */
export const sheetAt = (scene: SceneSpec, s: SheetSpec, g: number, skip: [number, number][] = []): Box | null => {
  if (!shown(s.in ?? -1e9, s.out ?? 1e9, g, skip)) return null;
  const [x, y, w, h] = s.box ?? [0, 0, W, H], d = sheetShift(scene, s.id, g, skip);
  return [x + d.dx, y + d.dy, w, h];
};

/** Way of the upper half of something cut along a line: `slip` along it, `gap` off it. The lower half goes the opposite way. */
export const apart = ([a, b]: Slice["line"], slip: number, gap: number) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / n, uy = (b[1] - a[1]) / n; return { dx: (ux * slip + uy * gap) / 2, dy: (uy * slip - ux * gap) / 2 }; };
/** Everything about one cut at picture g, before the lens. null while it is not there. */
export const cutState = (film: Film, scene: SceneSpec, c: CutSpec, g: number, skip: [number, number][] = []): CutState | null => {
  if (!shown(c.in, c.out ?? 1e9, g, skip)) return null;
  const { line, short } = lineOf(film, c), d = sheetShift(scene, c.on, g, skip);
  const x = value(c.keys, "x", c.x, g, skip) + d.dx, y = value(c.keys, "y", c.y, g, skip) + d.dy, s = value(c.keys, "s", 1, g, skip), rot = value(c.keys, "rot", 0, g, skip);
  const cw = c.w === undefined ? 0 : value(c.keys, "w", c.w, g, skip), ch = c.h === undefined ? 0 : value(c.keys, "h", c.h, g, skip);
  const shift = line ? startX(line, 0, c.align ?? "c") : c.align === "l" ? cw / 2 : c.align === "r" ? -cw / 2 : 0;
  const glyphs = line ? line.glyphs.map((p) => ({ d: p.d, x: p.x + shift, box: [p.x0 + shift, Math.min(p.y0, -line.cap), p.x1 - p.x0, Math.max(p.y1, 0) - Math.min(p.y0, -line.cap)] as Box })) : [{ d: shapeOf(c.shape!, cw, ch, value(c.keys, "round", c.round ?? 0, g, skip)), x: shift, box: [shift - cw / 2, -ch, cw, ch] as Box }];
  const n = glyphs.length, each = c.each ?? 2, len = c.len ?? 10;
  const panes: CutState["panes"] = [], push_ = new Array<number>(n).fill(0);
  for (const after of new Set((c.open ?? []).map((o) => o.after))) {
    const ks = c.open!.filter((o) => o.after === after);
    if (after < 0 || after >= n - 1) throw new Error(`cut "${c.id}": open after ${after}, there are letters 0 to ${n - 1}`);
    const gap = value(ks, "by", 0, g, skip, "soft"), pin = ks[0]!.pin ?? "c", l = pin === "l" ? 0 : pin === "r" ? 1 : 0.5;
    for (let i = 0; i < n; i++) push_[i]! += i <= after ? -gap * l : gap * (1 - l);
    if (gap > 0.5) panes.push({ gap, arch: ks.some((k) => k.top === "arch"), side: ks.some((k) => k.side !== undefined) ? value(ks, "side", ks.find((k) => k.side !== undefined)!.side!, g, skip, "soft") : undefined, world: ks.find((k) => k.world)?.world ?? c.world, box: [after, value(ks, "rise", 0, g, skip, "soft"), 0, 0] });
  }
  const out = glyphs.map((p, i) => {
    let open = 1;
    if ((c.how ?? "blind") === "blind") open = CURVES.soft(g, c.in + i * each, len);
    if (c.out !== undefined && (c.shut ?? "blind") === "blind" && !gone(c.out, skip)) open *= 1 - CURVES.hand(g, c.out - (n - 1) * 1 - 8 + i, 8);
    if (c.letters?.some((k) => k.show !== undefined && k.n.includes(i))) open *= value(c.letters.filter((k) => k.n.includes(i)), "show", 1, g, skip, "hand");
    const dx = push_[i]! + value(c.letters?.filter((k) => k.n.includes(i)), "dx", 0, g, skip), dy = value(c.letters?.filter((k) => k.n.includes(i)), "dy", 0, g, skip);
    return { ...p, dx, dy, open };
  });
  for (const p of panes) {
    const a = out[p.box[0]]!, b = out[p.box[0] + 1]!, was = b.box[0] - (a.box[0] + a.box[2]), side = p.side !== undefined ? Math.min(p.side, p.gap / 2) : Math.max(6, Math.min(was, (line?.cap ?? 0) * 0.06));
    const x0 = a.box[0] + a.box[2] + a.dx + side, x1 = b.box[0] + b.dx - side;
    const up = p.box[1]; p.box = [x0, -(line?.cap ?? 0) - up, Math.max(0, x1 - x0), (line?.cap ?? 0) + up];
  }
  const turns = (c.turns ?? []).filter((t) => g >= t.at && !gone(t.at, skip)).sort((a, b) => a.at - b.at).map((t) => {
    const order = t.only ?? out.map((_, i) => i);
    return { world: t.world, from: t.from ?? "down", t: out.map((_, i) => (order.includes(i) ? CURVES.glide(g, t.at + order.indexOf(i) * (t.each ?? 3), t.len ?? 14) : 0)) };
  });
  const sl = c.slice?.filter((k) => k.at <= g && !gone(k.at, skip)).at(-1);
  const slice = sl ? { line: sl.line, ...apart(sl.line, value(c.slice, "slip", 0, g, skip, "soft"), value(c.slice, "gap", 0, g, skip, "soft")) } : null;
  return { spec: c, m: { x, y, s, rot }, line, short, letters: out, panes, turns, flat: c.world.startsWith("#") ? c.world : null, slice };
};

/** Size of a say: given, or found from its width. */
export const sizeOf = (film: Film, q: SaySpec) => {
  if (q.size && q.w) throw new Error(`"${q.say}": size and w are both given; w finds the size by itself, leave one out`);
  if (q.size) return q.size;
  if (!q.w) throw new Error(`"${q.say}" needs size or w`);
  return Math.min(...q.say.split("\n").map((t) => fill(t, { w: q.w, font: q.font ?? film.look.font, wght: q.wght ?? 800, wdth: q.wdth, track: q.track, pairs: q.pairs }).style.size));
};
/** The dot of an i or j as a thing of its own: centre, size and the top of the stem, on the frame when the word stands with its ink centre at x and its baseline at y. Set the word with "ı" and draw the dot yourself. */
export const dotOf = (line: Line, n: number, x: number, y: number) => {
  const g = line.glyphs[n], parts = (g ? rings(g.d) : []).map((r) => ({ x0: Math.min(...r.map((p) => p[0])), x1: Math.max(...r.map((p) => p[0])), y0: Math.min(...r.map((p) => p[1])), y1: Math.max(...r.map((p) => p[1])) })).sort((a, b) => a.y0 - b.y0);
  if (!g || parts.length < 2) throw new Error(`letter ${n} has no dot`);
  const d = parts[0]!, x0 = startX(line, x) + g.x;
  return { x: x0 + (d.x0 + d.x1) / 2, y: y + (d.y0 + d.y1) / 2, w: d.x1 - d.x0, h: d.y1 - d.y0, stem: y + parts[1]!.y0 };
};
/** What a scene stands on at picture g: the front sheet that covers the whole frame, else the ground. */
export const standsOn = (scene: SceneSpec, g: number, skip: [number, number][] = []) => {
  const over = [...(scene.sheets ?? [])].reverse().find((s) => { const b = sheetAt(scene, s, g, skip); return b && b[0] <= 0 && b[1] <= 0 && b[0] + b[2] >= W && b[1] + b[3] >= H; });
  return over ? over.color : scene.ground;
};

export type Lens = { x: number; y: number; z: number; cx: number; cy: number };       // point (x, y) stands at (cx, cy), z times as large
export const lensAt = (scene: SceneSpec, g: number, skip: [number, number][] = []): Lens => ({ x: value(scene.lens, "x", W / 2, g, skip), y: value(scene.lens, "y", H / 2, g, skip), z: value(scene.lens, "z", 1, g, skip), cx: W / 2, cy: H / 2 });
export const onScreen = (l: Lens, [x, y]: [number, number]): [number, number] => [l.cx + (x - l.x) * l.z, l.cy + (y - l.y) * l.z];
const turn = (m: Mat, [x, y]: [number, number]): [number, number] => { const a = (m.rot * Math.PI) / 180; return [m.x + m.s * (x * Math.cos(a) - y * Math.sin(a)), m.y + m.s * (x * Math.sin(a) + y * Math.cos(a))]; };

export const sceneOf = (film: Film, id: string) => { const s = film.scenes.find((q) => q.id === id); if (!s) throw new Error(`no scene "${id}"; there are ${film.scenes.map((q) => q.id).join(", ")}`); return s; };
export const cutOf = (scene: SceneSpec, id: string) => { const c = scene.cuts.find((q) => q.id === id); if (!c) throw new Error(`no cut "${id}" in scene "${scene.id}"; there are ${scene.cuts.map((q) => q.id).join(", ")}`); return c; };

/** The free place a pass flies into, in scene coordinates, and how far the lens must go so that it covers the frame. */
export const passTarget = (film: Film, p: Pass, skip: [number, number][] = []) => {
  const scene = sceneOf(film, passScenes(p).outer), c = cutOf(scene, p.cut), st = cutState(film, scene, c, p.at, skip);
  if (!st) throw new Error(`pass at ${p.at}: "${p.cut}" is not there`);
  const n = p.letter ?? 0, letter = st.letters[n];
  if (!letter) throw new Error(`pass at ${p.at}: letter ${n}, "${c.say}" has 0 to ${st.letters.length - 1}`);
  let b: Box | null;
  if (st.line) { b = holeIn(st.line, n, p.into); if (b) b = [b[0] + letter.x - st.line.glyphs[n]!.x + letter.dx, b[1] + letter.dy, b[2], b[3]]; }
  else { const like = { d: letter.d, x: 0, x0: -c.w! / 2, x1: c.w! / 2, y0: -c.h!, y1: 0, ch: "", i: 0, adv: 0 }; b = holeIn({ glyphs: [like] } as unknown as Line, 0, "stroke"); if (b) b = [b[0] + letter.x, b[1], b[2], b[3]]; }
  if (!b) throw new Error(`pass at ${p.at}: letter "${c.say?.replace(/ /g, "")[n]}" has no closed counter; take one of A B D O P Q R a b d e g o p q, or into: "stroke"`);
  const mid = turn(st.m, [b[0] + b[2] / 2, b[1] + b[3] / 2]), width = b[2] * st.m.s;
  return { x: mid[0], y: mid[1], w: width, z: (W / width) * 1.06, letter: n, rot: st.m.rot };
};
export const passLen = (p: Pass) => p.len ?? 30;
/** The lens during a pass, and the place and size of the next scene inside the letter. */
export const passAt = (film: Film, p: Pass, f: number, skip: [number, number][] = []) => {
  const scene = sceneOf(film, passScenes(p).outer), t = passTarget(film, p, skip), l0 = lensAt(scene, p.at, skip), q = push(f, p.at, passLen(p)), e = p.back ? 1 - q : q;
  const s0 = onScreen(l0, [t.x, t.y]), z = l0.z * Math.pow(t.z / l0.z, e), go = 1 - Math.pow(1 - e, 1.8);
  const cx = mix(s0[0], W / 2, go), cy = mix(s0[1], H / 2, go), u = Math.pow((l0.z * Math.pow(t.z / l0.z, e)) / t.z, 0.82);
  const turnBack = -t.rot * go;
  return { e, lens: { x: t.x, y: t.y, z, cx, cy } as Lens, next: { cx, cy: cy + 140 * u * (1 - e), u }, rot: turnBack, done: f >= p.at + passLen(p) };
};

/** The split that is under way at picture g, and how far its halves have gone (px off the line). */
export const splitAt = (film: Film, g: number, skip: [number, number][] = []) => {
  const p = film.splits?.find((q) => g >= q.at && g < q.at + (q.len ?? 16) && !gone(q.at, skip));
  if (!p) return null;
  const e = CURVES[p.curve ?? "fall"](g, p.at, p.len ?? 16);
  return { split: p, scene: sceneOf(film, p.from), ...apart(p.line, (p.slip ?? 0) * e, e * 2300) };
};
export type Shown = { scene: SceneSpec; lens: Lens; rot: number; inside?: { pass: Pass; next: { cx: number; cy: number; u: number } } };
/** What stands on the screen at film frame f. */
export const view = (film: Film, f: number) => {
  const { g, skip } = when(film, f);
  const pass = film.passes?.find((p) => g >= p.at && g < p.at + passLen(p) && !gone(p.at, skip));
  if (pass) { const a = passAt(film, pass, g, skip); return { g, skip, scene: sceneOf(film, passScenes(pass).outer), lens: a.lens, rot: a.rot, pass, next: { scene: sceneOf(film, passScenes(pass).inner), e: a.e, ...a.next } }; }
  const live = film.scenes.filter((s) => shown(s.from, s.to, g, skip));
  const scene = live[live.length - 1];
  if (!scene) throw new Error(`no scene at picture ${Math.round(g)}`);
  return { g, skip, scene, lens: lensAt(scene, g, skip), rot: 0, pass: undefined, next: undefined };
};

/** Box of a cut on the screen at film frame f (its ink, with parted letters), its letters' boxes and what is open. For threads, sounds and own drawings. */
export const cutAt = (film: Film, id: string, f: number) => {
  const v = view(film, f);
  if (!v.scene.cuts.some((q) => q.id === id) && film.scenes.some((q) => q.cuts.some((k) => k.id === id))) return null;   // it belongs to another scene
  const c = cutOf(v.scene, id), st = cutState(film, v.scene, c, v.g, v.skip);
  if (!st) return null;
  const letters = st.letters.map((l) => { const [x, y, w, h] = l.box; const ps = ([[x, y], [x + w, y], [x, y + h], [x + w, y + h]] as [number, number][]).map(([a, b]) => onScreen(v.lens, turn(st.m, [a + l.dx, b + l.dy]))); const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as const; });
  return { x0: Math.min(...letters.map((l) => l[0])), y0: Math.min(...letters.map((l) => l[1])), x1: Math.max(...letters.map((l) => l[2])), y1: Math.max(...letters.map((l) => l[3])), letters, open: Math.min(...st.letters.map((l) => l.open)), state: st, lens: v.lens };
};
/** The colours a world can show at all. */
export const colorsOf = (film: Film, world: string): string[] => {
  if (world.startsWith("#")) return [world];
  const w = film.worlds[world];
  if (!w) throw new Error(`no world "${world}"; there are ${Object.keys(film.worlds).join(", ")}`);
  return [...w.colors, ...(w.kind === "water" && w.level ? (w.level.world ? colorsOf(film, w.level.world) : [w.level.color!]) : []), ...(w.kind === "sky" ? [...(w.sun ? [w.sun.color] : []), ...(w.clouds ? [w.clouds.color] : [])] : [])];
};
export const groundAt = (s: SceneSpec) => (s.ground.startsWith("#") ? { flat: s.ground, world: null } : { flat: null, world: s.ground });
export { contrast, distance, fill, layout, startX };
export type { Style };
