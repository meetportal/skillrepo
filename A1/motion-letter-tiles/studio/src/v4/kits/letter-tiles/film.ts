import { Curve, CURVES, ease } from "./ease";
import { FACES, FaceName, setLine } from "./faces";

/** [column, row] of the grid, rows go down. */
export type Cell = [number, number];
/** A word that stands ("HELLO", or the id you gave it), one tile ("T", "L2"), a letter of a word ("HELLO.1" is its first), or a list of these. */
export type Group = string | string[];
export type Edge = "left" | "right" | "above" | "below";
export type Way = "auto" | "slide" | "round" | "under" | "hop" | "arc";
export type Order = "left" | "right" | "middle" | "near" | "far" | string[];
type Time = { at: number; len?: number; gap?: number; order?: Order; curve?: Curve; quiet?: boolean; set?: boolean };

export type Spell = Time & { spell: string; place: Cell; align?: "l" | "c" | "r"; id?: string; use?: string[]; way?: Way; from?: Edge; rest?: "stay" | Edge; of?: string; look?: string };
export type Move = Time & { move: Group; by?: Cell; to?: Cell; path?: Cell[]; way?: Way; rot?: number };
export type Swap = Time & { swap: [string, string]; way?: Way };
export type Out = Time & { out: Group; to: Edge };
export type Lie = Time & { lie: Group; spots: [number, number, number?][]; way?: Way };
export type Turn = Time & { turn: Group; into: string; axis?: "x" | "y"; look?: string; id?: string };
export type Knock = { at: number; knock: Group; dir: "left" | "right" | "up" | "down"; far?: number; len?: number; quiet?: boolean };
export type Lift = { at: number; lift: Group; until: number; high?: number; gap?: number; quiet?: boolean };
/** Pushed down into the ground and let go again: a button, a stamp, a thing under a load. `deep` 0 to 1. */
export type Press = { at: number; press: Group; until?: number; deep?: number; quiet?: boolean };
export type Tint = { at: number; tint: Group; look: string; len?: number };
export type Event = Spell | Move | Swap | Out | Lie | Turn | Knock | Lift | Press | Tint;

export type Line = { at: number; out?: number; text: string; place?: Cell; x?: number; y?: number; size: number; align?: "l" | "c" | "r"; how?: "set" | "rise" | "cut"; ink?: string; last?: number; set?: boolean; hold?: boolean; becomes?: { at: number; text: string }[] };
/** `cols: [from, to]` and `rows: [from, to]` in cells, both may be left out. */
export type Field = { color: string; cols?: [number, number]; rows?: [number, number] };
export type CameraKey = { at: number; len?: number; on: Cell; zoom?: number; y?: number; curve?: Curve };
export type LookOf = { tile: string; ink: string };
export type Film = {
  id: string; frames: number;
  look: { ground: string; tile: string | "none"; ink: string; accent?: string; accentInk?: string; text?: string; face: FaceName; step?: number; letter?: number; radius?: number; gapPx?: number; shade?: number; looks?: Record<string, LookOf> };
  set: string; accent?: string[]; paint?: Record<string, string>;
  events: Event[]; lines?: Line[]; camera: CameraKey[];
  /** What a reader must find standing, in this order. tools/tiles_check.ts compares. */
  reads?: string[];
  rest_from: number; key?: string[];
  /** Other grounds: parts of the world with their own colour, in cells. */
  fields?: Field[];
  bed?: { from: number; to: number; chord: string[]; db?: number; fade?: number; fall?: number; bright?: number }[];
  sounds?: { f: number; s: string; note?: string; to?: string; db?: number; len?: number; pan?: number; room?: number }[];
};

type Seg = { at: number; len: number; pts: [number, number][]; cum: number[]; r0: number; r1: number; curve: Curve; way: Way; kind: string; quiet: boolean; late?: number; auto?: boolean };
export type Track = {
  id: string; segs: Seg[];
  turns: { at: number; len: number; ch: string; look: string; axis: "x" | "y" }[];
  tints: { at: number; len: number; look: string }[];
  nudges: { at: number; len: number; dx: number; dy: number }[];
  lifts: { at: number; until: number; high: number }[];
  presses: { at: number; until: number; deep: number }[];
  ch: string; look: string; shown: number; lying: [number, boolean][];
};
export type Word = { id: string; say: string; tiles: string[]; in: number; out: number; kind: "spell" | "turn"; set?: boolean };
export type Compiled = { tracks: Map<string, Track>; words: Word[]; contacts: { f: number; s: "tile" | "knock" | "turn" | "slide" | "press"; x: number; far: number; id: string; len?: number }[] };

const FAR: Cell = [0, -400];
const KEYS: Record<string, string[]> = {
  film: ["id", "frames", "look", "set", "accent", "paint", "events", "lines", "camera", "reads", "rest_from", "key", "bed", "sounds", "fields"],
  look: ["ground", "tile", "ink", "accent", "accentInk", "text", "face", "step", "letter", "radius", "gapPx", "shade", "looks"],
  spell: ["spell", "place", "align", "id", "use", "way", "from", "rest", "of", "look", "at", "len", "gap", "order", "curve", "quiet", "set"],
  move: ["move", "by", "to", "path", "way", "rot", "at", "len", "gap", "order", "curve", "quiet"],
  swap: ["swap", "way", "at", "len", "gap", "order", "curve", "quiet"],
  out: ["out", "to", "at", "len", "gap", "order", "curve", "quiet"],
  lie: ["lie", "spots", "way", "at", "len", "gap", "order", "curve", "quiet"],
  turn: ["turn", "into", "axis", "look", "id", "at", "len", "gap", "order", "curve", "quiet", "set"],
  knock: ["knock", "dir", "far", "len", "at", "quiet"], lift: ["lift", "until", "high", "gap", "at", "quiet"], press: ["press", "until", "deep", "at", "quiet"], tint: ["tint", "look", "len", "at"],
  line: ["at", "out", "text", "place", "x", "y", "size", "align", "how", "ink", "last", "set", "hold", "becomes"],
  field: ["color", "cols", "rows"],
  camera: ["at", "len", "on", "zoom", "y", "curve"],
};
const KINDS = ["spell", "move", "swap", "out", "lie", "turn", "knock", "lift", "press", "tint"] as const;
const one = (v: unknown, list: readonly string[], what: string) => { if (v !== undefined && !list.includes(v as string)) throw new Error(`${what}: "${String(v)}" is not one of ${list.join(" ")}`); };
const only = (o: object, kind: string, what: string) => { for (const k of Object.keys(o)) if (!KEYS[kind]!.includes(k)) throw new Error(`${what}: there is no "${k}"; known: ${KEYS[kind]!.join(" ")}`); };
const num = (v: unknown, what: string) => { if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`${what} must be a number, is ${JSON.stringify(v)}`); };
const cell = (v: unknown, what: string) => { if (!Array.isArray(v) || v.length < 2 || v.some((q) => typeof q !== "number")) throw new Error(`${what} must be [column, row], is ${JSON.stringify(v)}`); };

export const stepOf = (film: Film) => film.look.step ?? 156;

/** Camera at a frame: the cell point `on` stands at screen x 540 and y `y` (820), `zoom` times. */
export const cameraAt = (film: Film, f: number) => {
  const ks = film.camera;
  let v = [ks[0]!.on[0], ks[0]!.on[1], ks[0]!.zoom ?? 1, ks[0]!.y ?? 820];
  for (const k of ks.slice(1)) {
    if (f < k.at) break;
    const u = ease(k.curve ?? "glide", (f - k.at) / Math.max(1, k.len ?? 20)), to = [k.on[0], k.on[1], k.zoom ?? 1, k.y ?? 820];
    v = v.map((a, i) => (i === 2 ? a * (to[2]! / a) ** u : a + (to[i]! - a) * u));
  }
  return { c: v[0]!, r: v[1]!, zoom: v[2]!, y: v[3]! };
};
/** Cells to screen px. */
export const toScreen = (film: Film, f: number, c: number, r: number): [number, number] => {
  const k = cameraAt(film, f), s = stepOf(film) * k.zoom;
  return [540 + (c - k.c) * s, k.y + (r - k.r) * s];
};
/** A field in screen px: left, top, width, height. */
export const fieldBox = (film: Film, g: Field, f: number) => { const [x0, y0] = toScreen(film, f, g.cols?.[0] ?? -999, g.rows?.[0] ?? -999), [x1, y1] = toScreen(film, f, g.cols?.[1] ?? 999, g.rows?.[1] ?? 999); return [x0, y0, x1 - x0, y1 - y0].map(Math.round) as [number, number, number, number]; };
/** The colour under a screen point. */
export const groundAt = (film: Film, f: number, x: number, y: number) => [...(film.fields ?? [])].reverse().find((g) => { const b = fieldBox(film, g, f); return x >= b[0] && x < b[0] + b[2] && y >= b[1] && y < b[1] + b[3]; })?.color ?? film.look.ground;
const edgeCell = (film: Film, f: number, edge: Edge, c: number, r: number): Cell => {
  const k = cameraAt(film, Math.max(0, f)), s = stepOf(film) * k.zoom;
  if (edge === "left") return [k.c - 540 / s - 0.7, r];
  if (edge === "right") return [k.c + 540 / s + 0.7, r];
  if (edge === "above") return [c, k.r - k.y / s - 0.7];
  return [c, k.r + (1920 - k.y) / s + 0.7];
};

const cumOf = (p: [number, number][]) => { const o = [0]; for (let i = 1; i < p.length; i++) o.push(o[i - 1]! + Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1])); return o; };
/** A way with soft corners. */
const soften = (p: [number, number][], r = 0.42): [number, number][] => {
  const o: [number, number][] = [p[0]!];
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1]!, p[i]!, p[i + 1]!], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    if (la < 1e-6 || lc < 1e-6) continue;
    const q = Math.min(r, la / 2, lc / 2), s = [b[0] + (a[0] - b[0]) * q / la, b[1] + (a[1] - b[1]) * q / la], e = [b[0] + (c[0] - b[0]) * q / lc, b[1] + (c[1] - b[1]) * q / lc];
    for (let n = 0; n <= 8; n++) { const t = n / 8; o.push([(1 - t) ** 2 * s[0]! + 2 * t * (1 - t) * b[0] + t * t * e[0]!, (1 - t) ** 2 * s[1]! + 2 * t * (1 - t) * b[1] + t * t * e[1]!]); }
  }
  o.push(p[p.length - 1]!);
  return o;
};
const wayPoints = (way: Way, a: Cell, b: Cell, n: number): [number, number][] => {
  if (way === "round" || way === "under") {
    const d = way === "round" ? -1 : 1, y = way === "round" ? Math.min(a[1], b[1]) + d : Math.max(a[1], b[1]) + d;
    return soften([a, [a[0], y], [b[0], y], b]);
  }
  if (way === "arc") {
    const d = (n % 2 ? 1 : -1) * Math.min(3.2, 0.5 + 0.5 * Math.hypot(b[0] - a[0], b[1] - a[1]));
    return Array.from({ length: 33 }, (_, i) => { const t = i / 32; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + d * Math.sin(Math.PI * t)]; });
  }
  return [a, b];
};

export type State = { id: string; c: number; r: number; rot: number; h: number; ch: string; look: string; tintFrom?: string; tint: number; turn: number; axis: "x" | "y"; moving: boolean; lying: boolean; shown: boolean };
export const stateOf = (t: Track, f: number): State => {
  let c = FAR[0], r = FAR[1], rot = 0, h = 0, moving = false;
  let s: Seg | undefined;
  for (const q of t.segs) if (q.at <= f) s = q;
  if (s) {
    const raw = s.len <= 0 ? 1 : Math.min(1, (f - s.at) / s.len), u = ease(s.curve, raw), L = s.cum[s.cum.length - 1]! * u;
    let i = 1; while (i < s.cum.length - 1 && s.cum[i]! < L) i++;
    const d = s.cum[i]! - s.cum[i - 1]!, k = d > 1e-9 ? (L - s.cum[i - 1]!) / d : 1, [a, b] = [s.pts[i - 1]!, s.pts[i]!];
    c = a[0] + (b[0] - a[0]) * k; r = a[1] + (b[1] - a[1]) * k; rot = s.r0 + (s.r1 - s.r0) * u; moving = raw < 1;
    if (moving && (s.way === "hop" || s.way === "arc")) h = Math.sin(Math.PI * Math.min(1, raw * 1.04)) ** 0.8;
  }
  for (const n of t.nudges) if (f >= n.at && f < n.at + n.len) { const u = (f - n.at) / n.len, k = u < 0.25 ? 0.55 + 1.8 * u : 1 - ease("glide", (u - 0.25) / 0.75); c += n.dx * k; r += n.dy * k; }
  for (const l of t.lifts) if (f >= l.at - 5 && f < l.until + 5) h = Math.max(h, l.high * ease("glide", (f - l.at + 5) / 7) * (1 - ease("glide", (f - l.until + 2) / 7)));
  for (const p of t.presses) if (f >= p.at && f < p.until + 5) h -= p.deep * ease("soft", (f - p.at + 1) / 3) * (1 - ease("glide", (f - p.until) / 5));
  let ch = t.ch, look = t.look, turn = 0, axis: "x" | "y" = "x";
  for (const q of t.turns) if (f >= q.at) {
    const u = ease("glide", (f - q.at) / q.len); axis = q.axis;
    if (u < 1) { turn = u; h = Math.max(h, 0.75 * Math.sin(Math.PI * u)); moving = true; }
    else turn = 0;
    if (u >= 0.5) { ch = q.ch; look = q.look; }
  }
  let tint = 1, tintFrom: string | undefined;
  for (const q of t.tints) if (f >= q.at) { tintFrom = look; look = q.look; tint = q.len <= 0 ? 1 : Math.min(1, (f - q.at) / q.len); }
  let lying = false; for (const [at, v] of t.lying) if (at <= f) lying = v;
  return { id: t.id, c, r, rot, h, ch, look, tintFrom, tint, turn, axis, moving, lying, shown: f >= t.shown && r > -300 && !(s?.kind === "out" && !moving) };
};

const cache = new WeakMap<Film, Compiled>();
/** Work the events out into one track a tile. Throws a clear message for anything it does not know. */
export const compile = (film: Film): Compiled => {
  const had = cache.get(film); if (had) return had;
  only(film, "film", "film"); only(film.look, "look", "look");
  if (!(film.look.face in FACES)) throw new Error(`look.face: "${film.look.face}" is not one of ${Object.keys(FACES).join(" ")}`);
  if (!film.camera?.length || film.camera[0]!.at > 0) throw new Error("camera needs a first key at 0");
  film.camera.forEach((k, i) => { only(k, "camera", `camera ${i}`); num(k.at, `camera ${i}: at`); cell(k.on, `camera ${i}: on`); one(k.curve, Object.keys(CURVES), `camera ${i}: curve`); if (i && !k.len) throw new Error(`camera ${i} at ${k.at} needs len`); });
  film.lines?.forEach((l, i) => { only(l, "line", `line ${i}`); num(l.at, `line ${i}: at`); num(l.size, `line ${i}: size`); l.becomes?.forEach((b) => { num(b.at, `line ${i}, becomes: at`); if (typeof b.text !== "string") throw new Error(`line ${i}, becomes: text is missing`); }); one(l.how, ["set", "rise", "cut"], `line ${i}: how`); one(l.align, ["l", "c", "r"], `line ${i}: align`); if (!l.place === (l.x === undefined)) throw new Error(`line "${l.text}" needs either place: [column, row] or x and y`); });
  film.fields?.forEach((g, i) => { only(g, "field", `field ${i}`); if (!/^#[0-9a-f]{6}$/i.test(g.color)) throw new Error(`field ${i}: color "${g.color}" must look like #AABBCC`); for (const k of ["cols", "rows"] as const) if (g[k]) cell(g[k], `field ${i}: ${k}`); });
  const looks = new Set(["tile", "accent", ...Object.keys(film.look.looks ?? {})]);
  const lookOk = (v: string | undefined, what: string) => { if (v !== undefined && !looks.has(v)) throw new Error(`${what}: no look called "${v}"; known: ${[...looks].join(" ")}`); };
  const tracks = new Map<string, Track>(), count: Record<string, number> = {};
  for (const part of film.set.split(/\s+/).filter(Boolean)) {
    const many = /^_\*(\d+)$/.exec(part);
    for (const ch of many ? "_".repeat(Number(many[1])) : part) {
      count[ch] = (count[ch] ?? 0) + 1; const id = count[ch] === 1 ? ch : `${ch}${count[ch]}`;
      if (ch !== "_" && !FACES[film.look.face].tile.glyphs[ch]) throw new Error(`set: the face has no sign "${ch}"`);
      tracks.set(id, { id, segs: [], turns: [], tints: [], nudges: [], lifts: [], presses: [], ch, look: "tile", shown: 1e9, lying: [] });
    }
  }
  const tile = (id: string, what: string) => { const t = tracks.get(id); if (!t) throw new Error(`${what}: no tile or standing word "${id}"; tiles: ${[...tracks.keys()].join(" ")}; words so far: ${[...new Set(words.map((w) => w.id))].join(", ") || "none"}`); return t; };
  const words: Word[] = [], contacts: Compiled["contacts"] = [];
  for (const id of film.accent ?? []) tile(id, "accent").look = "accent";
  for (const [id, l] of Object.entries(film.paint ?? {})) { lookOk(l, "paint"); tile(id, "paint").look = l; }

  const group = (g: Group, what: string): Track[] => (Array.isArray(g) ? g : [g]).flatMap((s) => {
    const w = [...words].reverse().find((q) => q.id === s); if (w && !(tracks.has(s) && s.length === 1)) return w.tiles.map((id) => tracks.get(id)!);
    if (tracks.has(s)) return [tracks.get(s)!];
    const nth = /^(.+)\.(\d+)$/.exec(s), v = nth && [...words].reverse().find((q) => q.id === nth[1]);
    if (v) { const id = v.tiles[Number(nth![2]) - 1]; if (!id) throw new Error(`${what}: "${v.id}" has no letter ${nth![2]}`); return [tracks.get(id)!]; }
    return [tile(s, what)];
  });
  const goal = (t: Track): Cell => { const s = t.segs[t.segs.length - 1]; return s ? s.pts[s.pts.length - 1]! as Cell : FAR; };
  const sorted = (ts: Track[], order: Order | undefined, to: Map<Track, Cell>, what: string) => {
    const a = [...ts]; if (!order) return a;
    if (Array.isArray(order)) return order.map((id) => { const t = tile(id, `${what}: order`); if (!ts.includes(t)) throw new Error(`${what}: order names "${id}", which does not move here`); return t; }).concat(a.filter((t) => !order.includes(t.id)));
    one(order, ["left", "right", "middle", "near", "far"], `${what}: order`);
    const mid = a.reduce((s, t) => s + to.get(t)![0], 0) / a.length, d = (t: Track) => Math.hypot(goal(t)[0] - to.get(t)![0], goal(t)[1] - to.get(t)![1]);
    const key = { left: (t: Track) => to.get(t)![0], right: (t: Track) => -to.get(t)![0], middle: (t: Track) => Math.abs(to.get(t)![0] - mid), near: d, far: (t: Track) => -d(t) }[order];
    return a.sort((x, y) => key(x) - key(y));
  };
  /** How many frames the two lie in one another while both are down. */
  const meet = (a: State[], b: State[]) => { let n = 0; for (let i = 0; i < a.length; i++) { const p = a[i]!, q = b[i]!; if (p.shown && q.shown && p.h < 0.3 && q.h < 0.3 && Math.abs(p.c - q.c) < 0.9 && Math.abs(p.r - q.r) < 0.9) n++; } return n; };
  const leaveWords = (ts: Track[], f: number, whole?: boolean) => { for (const w of words) if (w.out > f && w.tiles.some((id) => ts.some((t) => t.id === id && stateOf(t, Math.max(w.in, f)).ch !== "_")) && !(whole && w.tiles.every((id) => ts.some((t) => t.id === id)))) w.out = Math.max(w.in, f); };
  /** Send tiles to cells. The ways are chosen one after the other so that nobody runs through anybody. */
  const send = (ts: Track[], to: Map<Track, Cell>, e: Time & { way?: Way }, what: string, kind: string, opt: { rot?: (t: Track, i: number) => number; path?: Cell[]; off?: boolean; curve?: Curve; order?: Order }) => {
    one(e.way, ["auto", "slide", "round", "under", "hop", "arc"], `${what}: way`); one(e.curve, Object.keys(CURVES), `${what}: curve`);
    const gap = e.gap ?? 2, list = sorted(ts, e.order ?? opt.order, to, what); let last = e.at;
    type Plan = { t: Track; i: number; here: State; b: Cell; r1: number; dist: number; mk: (way: Way, late: number) => Seg; seg: Seg };
    const plans: Plan[] = [];
    let i = -1;
    list.forEach((t) => {
      const q = to.get(t)!, g0 = goal(t); if (Math.hypot(g0[0] - q[0], g0[1] - q[1]) < 1e-3 && !opt.rot && !opt.path && Math.abs(t.segs[t.segs.length - 1]?.r1 ?? 0) < 1e-3) return;
      i++; const at = e.at + i * gap, here = stateOf(t, at), a: Cell = here.r > -300 ? [here.c, here.r] : FAR, b = to.get(t)!;
      const r1 = opt.rot ? opt.rot(t, ts.indexOf(t)) : opt.off ? here.rot : 0, dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (dist < 1e-3 && Math.abs(here.rot - r1) < 1e-3) return;
      const mk = (way: Way, late: number): Seg => {
        const pts = opt.path ? soften([a, ...opt.path]) : wayPoints(way, a, b, i), cum = cumOf(pts), L = cum[cum.length - 1]!;
        const len = e.len ?? Math.round(Math.min(20, Math.max(8, 7 + 1.5 * L)));
        return { at: at + late, len, pts, cum, r0: here.rot, r1, curve: e.curve ?? opt.curve ?? (way === "round" || way === "under" || way === "arc" || opt.path ? "glide" : "soft"), way, kind, quiet: !!e.quiet };
      };
      plans.push({ t, i, here, b, r1, dist, mk, seg: mk(e.way && e.way !== "auto" ? e.way : "slide", 0) });
    });
    if ((!e.way || e.way === "auto") && !opt.path && !opt.off && plans.length) {
      // every tile tries its ways against the present plan of all others, a few rounds; cheapest clean way wins
      const f0 = Math.floor(e.at), f1 = Math.ceil(Math.max(...plans.map((p) => p.seg.at)) + 30), run = (t: Track, seg?: Seg) => { const v: Track = seg ? { ...t, segs: [...t.segs, seg], shown: Math.min(t.shown, seg.at), nudges: [], lifts: [] } : t; return Array.from({ length: f1 - f0 + 1 }, (_, k) => stateOf(v, f0 + k)); };
      const moving = new Set(plans.map((p) => p.t)), fixed = [...tracks.values()].filter((t) => !moving.has(t) && t.shown <= f1).map((t) => run(t)), now = plans.map((p) => run(p.t, p.seg));
      const options = plans.map((p) => (["slide", "round", "under", "hop"] as Way[]).flatMap((w, n) => [0, 3, 6, 10, 15, 20].map((late) => { const seg = p.mk(w, late); seg.late = late; seg.auto = true; return { seg, st: run(p.t, seg), base: [0, 1.4, 1.5, 2.2][n]! + late * 0.35 + (n === 1 || n === 2 ? 0.15 * seg.cum[seg.cum.length - 1]! : 0) }; })));
      for (let round = 0; round < 6; round++) {
        let changed = false;
        plans.forEach((p, k) => {
          const cost = options[k]!.map((o) => ({ o, v: o.base + 8 * (fixed.reduce((n, q) => n + meet(o.st, q), 0) + now.reduce((n, q, j) => (j === k ? n : n + meet(o.st, q)), 0)) })).sort((x, y) => x.v - y.v)[0]!;
          if (cost.o.seg !== p.seg) { p.seg = cost.o.seg; now[k] = cost.o.st; changed = true; }
        });
        if (!changed) break;
      }
    }
    for (const { t, b, seg } of plans) {
      const at = seg.at;
      t.segs.push(seg); t.shown = Math.min(t.shown, at); last = Math.max(last, at + seg.len);
      const f = at + seg.len, L = seg.cum[seg.cum.length - 1]!;
      if (!seg.quiet) {
        if (seg.way !== "hop" && L > 1.5) contacts.push({ f: at, s: "slide", x: b[0], far: L, id: t.id, len: seg.len });
        if (!opt.off) contacts.push({ f, s: seg.curve === "hit" ? "knock" : "tile", x: b[0], far: L, id: t.id });
      }
      if (seg.curve === "hit" && !opt.off) {
        const p = seg.pts[seg.pts.length - 2]!, dx = b[0] - p[0], dy = b[1] - p[1], across = Math.abs(dx) >= Math.abs(dy), sg = Math.sign(across ? dx : dy);
        let n = 0; for (let q = 1; q < 12; q++) {
          const o = [...tracks.values()].find((v) => { const s = stateOf(v, f); return v !== t && s.shown && Math.abs(s.c - (b[0] + (across ? sg * q : 0))) < 0.3 && Math.abs(s.r - (b[1] + (across ? 0 : sg * q))) < 0.3; });
          if (!o) break; o.nudges.push({ at: f + Math.floor(q / 2), len: 8, dx: across ? sg * 0.07 * 0.85 ** q : 0, dy: across ? 0 : sg * 0.07 * 0.85 ** q }); n++;
        }
        if (n) t.nudges.push({ at: f, len: 8, dx: across ? sg * 0.05 : 0, dy: across ? 0 : sg * 0.05 });
      }
    }
    return last;
  };
  const events = film.events.map((e, i) => [e, i] as const).sort((a, b) => a[0].at - b[0].at || a[1] - b[1]);
  for (const [e, n] of events) {
    const kind = KINDS.find((k) => k in e); if (!kind) throw new Error(`event ${n} (${JSON.stringify(e)}) needs one of ${KINDS.join(" ")}`);
    const what = `event ${n}, ${kind} at ${e.at}`; only(e, kind, what); num(e.at, `${what}: at`);
    if ("spell" in e) {
      cell(e.place, `${what}: place`); one(e.from, ["left", "right", "above", "below"], `${what}: from`); one(e.align, ["l", "c", "r"], `${what}: align`); one(e.rest, ["stay", "left", "right", "above", "below"], `${what}: rest`); lookOk(e.look, what);
      const rows = e.spell.split("/"), wide = Math.max(...rows.map((r) => r.length));
      const need = rows.flatMap((row, r) => [...row].map((ch, c) => ({ ch, to: [e.place[0] + c + (e.align === "r" ? wide - row.length : e.align === "c" ? (wide - row.length) / 2 : 0), e.place[1] + r] as Cell })).filter((q) => q.ch !== " "));
      const before = e.of ? words.filter((w) => w.id === e.of).pop() : [...words].reverse().find((w) => w.out > e.at); if (e.of && !before) throw new Error(`${what}: of: no word "${e.of}"`);
      const used = new Set<Track>(), pick: (Track | undefined)[] = need.map(() => undefined);
      e.use?.forEach((id) => { const t = tile(id, `${what}: use`), s = stateOf(t, e.at); const i = need.findIndex((q, k) => !pick[k] && q.ch === s.ch); if (i < 0) throw new Error(`${what}: use: "${id}" shows ${s.ch}, which is not needed in "${e.spell}"`); pick[i] = t; used.add(t); });
      // letters of words that still stand are taken last. Only the word spelled last gives its letters, when the new one is laid on one of its rows or asks for it with `of`
      const rowsNow = new Set(need.map((q) => Math.round(q.to[1]))), near = before && (e.of || before.tiles.some((id) => rowsNow.has(Math.round(goal(tracks.get(id)!)[1]))));
      const held = new Set(words.filter((w) => !(w === before && near) && w.out > e.at && (e.id ?? e.spell) !== w.id).flatMap((w) => w.tiles).filter((id) => !(near && before.tiles.includes(id))));
      // a word with the id of an earlier one comes back with the same tiles
      const old = [...words].reverse().find((w) => w.id === (e.id ?? e.spell));
      const pairs = need.flatMap((q, i) => pick[i] ? [] : [...tracks.values()].filter((t) => !used.has(t) && stateOf(t, e.at).ch === q.ch).map((t) => { const g = goal(t); return { i, t, d: (old?.tiles.includes(t.id) ? -5000 + 20 * Math.abs(old.tiles.indexOf(t.id) - i) : 0) + (held.has(t.id) ? 2000 : 0) + (g[1] < -300 ? 1000 : Math.hypot(g[0] - q.to[0], g[1] - q.to[1])) }; })).sort((a, b) => a.d - b.d || a.i - b.i);
      for (const p of pairs) if (!pick[p.i] && !used.has(p.t)) { pick[p.i] = p.t; used.add(p.t); }
      need.forEach((q, i) => { if (!pick[i]) throw new Error(`${what}: no tile left that shows "${q.ch}" for "${e.spell}"; the set is "${film.set}"`); });
      const ts = pick as Track[], to = new Map(ts.map((t, i) => [t, need[i]!.to]));
      const all = [...to.values()], rs = all.map((q) => q[1]), cs = all.map((q) => q[0]), tight = (e.gap ?? 2) === 0;
      const block = (edge: Edge, q: Cell): Cell => edge === "above" ? [0, q[1] - Math.max(...rs)] : edge === "below" ? [0, q[1] - Math.min(...rs)] : !tight ? [0, 0] : edge === "left" ? [q[0] - Math.max(...cs), 0] : [q[0] - Math.min(...cs), 0];
      const gone = (t: Track) => e.from && t.segs[t.segs.length - 1]?.kind === "out";
      for (const t of ts) if (goal(t)[1] < -300 || gone(t)) {
        const fresh = goal(t)[1] < -300;
        if (!e.from) throw new Error(`${what}: tile "${t.id}" is not on the ground yet: give from: "left" "right" "above" or "below"`);
        const q = to.get(t)!, i = ts.indexOf(t), a = edgeCell(film, e.at + i * (e.gap ?? 2), e.from, ...q);
        // what comes together keeps its shape on the way in
        a[0] += block(e.from, q)[0]; a[1] += block(e.from, q)[1]; if (e.look) { if (fresh) t.look = e.look; else t.tints.push({ at: e.at - 1, len: 0, look: e.look }); }
        t.segs.push({ at: fresh ? -9999 : e.at - 1, len: 0, pts: [a, a], cum: [0, 0], r0: 0, r1: 0, curve: "cut", way: "slide", kind: "wait", quiet: true });
      }
      const left = before?.tiles.map((id) => tracks.get(id)!).filter((t) => !used.has(t)) ?? [];
      leaveWords(ts.filter((t) => { const g = goal(t), q = to.get(t)!; return Math.hypot(g[0] - q[0], g[1] - q[1]) > 1e-3; }), e.at); if (left.length && e.rest && e.rest !== "stay") leaveWords(left, e.at);
      if (left.length && e.rest && e.rest !== "stay") { const edge = e.rest; send(left, new Map(left.map((t) => [t, edgeCell(film, e.at, edge, ...goal(t))])), { at: e.at, gap: 1, len: 12, quiet: e.quiet }, what, "out", { off: true, curve: "fall" }); }
      for (const t of ts) t.lying.push([e.at, false]);
      const last = send(ts, to, e, what, kind, { order: e.from === "left" ? "right" : e.from === "right" ? "left" : undefined });
      const say = rows.map((r) => r.trim()).join(" ").replace(/_/g, "").replace(/\s+/g, " ").trim();
      words.push({ id: e.id ?? e.spell, say, tiles: ts.map((t) => t.id), in: last, out: film.frames, kind: "spell", set: e.set });
    } else if ("move" in e) {
      const ts = group(e.move, what); if ([e.by, e.to, e.path].filter(Boolean).length > 1 || (!e.by && !e.to && !e.path && e.rot === undefined)) throw new Error(`${what}: needs one of by: [columns, rows], to: [column, row] (place of the first tile), path: [[c, r], ...], or rot`);
      const o = goal(ts[0]!), p = e.path?.[e.path.length - 1], by: Cell = e.by ?? (e.to ? [e.to[0] - o[0], e.to[1] - o[1]] : p ? [p[0] - o[0], p[1] - o[1]] : [0, 0]);
      if (e.path && ts.length > 1) throw new Error(`${what}: path is for one tile`);
      const own = e.rot; leaveWords(ts, e.at, true); if (own !== undefined) for (const t of ts) t.lying.push([e.at, Math.abs(own) > 3]);
      for (const t of ts) if (goal(t)[1] < -300) throw new Error(`${what}: tile "${t.id}" is not on the ground yet, bring it with spell and from`);
      send(ts, new Map(ts.map((t) => [t, [goal(t)[0] + by[0], goal(t)[1] + by[1]] as Cell])), { gap: 0, way: ts.length > 1 ? "slide" : "auto", ...e }, what, kind, { path: e.path, rot: own === undefined ? undefined : () => own, curve: ts.length > 1 ? "glide" : undefined });
    } else if ("swap" in e) {
      if (!Array.isArray(e.swap) || e.swap.length !== 2) throw new Error(`${what}: swap: two tiles, for example ["T", "L2"]`);
      const [a] = group(e.swap[0], what), [b] = group(e.swap[1], what), A = goal(a!), B = goal(b!); leaveWords([a!, b!], e.at);
      const t = { len: 14, ...e, gap: 0 }; send([a!], new Map([[a!, B]]), { way: e.way ?? "round", ...t }, what, kind, {}); send([b!], new Map([[b!, A]]), { way: e.way === undefined ? "under" : e.way, ...t }, what, kind, {});
    } else if ("out" in e) {
      one(e.to, ["left", "right", "above", "below"], `${what}: to`); if (!e.to) throw new Error(`${what}: to: "left" "right" "above" or "below"`);
      const ts = group(e.out, what); leaveWords(ts, e.at);
      const far = Math.max(...ts.map((t, i) => { const q = edgeCell(film, e.at + (e.len ?? 12), e.to, ...goal(t)); return Math.hypot(q[0] - goal(t)[0], q[1] - goal(t)[1]); })), d: Cell = e.to === "left" ? [-far, 0] : e.to === "right" ? [far, 0] : e.to === "above" ? [0, -far] : [0, far];
      send(ts, new Map(ts.map((t) => [t, [goal(t)[0] + d[0], goal(t)[1] + d[1]] as Cell])), { len: 12, gap: 1, order: e.to === "right" ? "right" : e.to === "left" ? "left" : undefined, ...e }, what, kind, { off: true, curve: "fall" });
    } else if ("lie" in e) {
      const ts = group(e.lie, what); if (!Array.isArray(e.spots) || e.spots.length !== ts.length) throw new Error(`${what}: spots: one [column, row, degrees] for each of the ${ts.length} tiles`);
      leaveWords(ts, e.at); for (const t of ts) { if (goal(t)[1] < -300) { const i = ts.indexOf(t), s = e.spots[i]!, a = edgeCell(film, e.at, s[1] > cameraAt(film, Math.max(0, e.at)).r ? "below" : "above", s[0], s[1]); t.segs.push({ at: -9999, len: 0, pts: [a, a], cum: [0, 0], r0: 0, r1: 0, curve: "cut", way: "slide", kind: "wait", quiet: true }); } t.lying.push([e.at, true]); }
      send(ts, new Map(ts.map((t, i) => [t, [e.spots[i]![0], e.spots[i]![1]] as Cell])), e, what, kind, { rot: (_, i) => e.spots[i]![2] ?? 0 });
    } else if ("turn" in e) {
      one(e.axis, ["x", "y"], `${what}: axis`); lookOk(e.look, what);
      const ts = group(e.turn, what), rowsOf = [...ts].sort((a, b) => Math.round(goal(a)[1] * 50) - Math.round(goal(b)[1] * 50) || goal(a)[0] - goal(b)[0]), into = [...e.into.replace(/[\/ ]/g, "")];
      if (into.length !== ts.length) throw new Error(`${what}: into "${e.into}" has ${into.length} letters for ${ts.length} tiles (_ is a blank one)`);
      for (const ch of into) if (ch !== "_" && !FACES[film.look.face].tile.glyphs[ch]) throw new Error(`${what}: the face has no sign "${ch}"`);
      const to = new Map(rowsOf.map((t) => [t, goal(t)])), list = sorted(rowsOf, e.order, to, what), len = e.len ?? 12, gap = e.gap ?? 2; leaveWords(ts, e.at);
      const now = new Map(rowsOf.map((t) => [t, t.turns[t.turns.length - 1]?.look ?? t.look]));
      list.forEach((t, i) => { const q = { at: e.at + i * gap, len, ch: into[rowsOf.indexOf(t)]!, look: e.look ?? now.get(t)!, axis: e.axis ?? "x" }; t.turns.push(q); if (!e.quiet) contacts.push({ f: q.at + Math.round(len * 0.86), s: "turn", x: goal(t)[0], far: 1, id: t.id }); });
      words.push({ id: e.id ?? e.into, say: e.into.split("/").map((q) => q.replace(/_/g, "").trim()).filter(Boolean).join(" "), tiles: rowsOf.map((t) => t.id), in: e.at + (list.length - 1) * gap + len, out: film.frames, kind: "turn", set: e.set });
    } else if ("knock" in e) {
      one(e.dir, ["left", "right", "up", "down"], `${what}: dir`); const d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[e.dir]!, far = e.far ?? 0.1;
      const ts = group(e.knock, what), to = new Map(ts.map((t) => [t, goal(t)])); sorted(ts, e.dir === "left" ? "right" : "left", to, what).forEach((t, i) => t.nudges.push({ at: e.at + Math.floor(i / 2), len: e.len ?? 9, dx: d[0]! * far, dy: d[1]! * far }));
      if (!e.quiet) contacts.push({ f: e.at, s: "knock", x: goal(ts[0]!)[0], far: 1, id: ts[0]!.id });
    } else if ("press" in e) {
      const until = e.until ?? e.at + 5; num(until, `${what}: until`); if (until <= e.at) throw new Error(`${what}: until must lie after at`);
      if (e.deep !== undefined && !(e.deep > 0 && e.deep <= 1)) throw new Error(`${what}: deep lies between 0 and 1`);
      for (const t of group(e.press, what)) { t.presses.push({ at: e.at, until, deep: e.deep ?? 0.7 }); if (!e.quiet) contacts.push({ f: e.at + 1, s: "press", x: goal(t)[0], far: 0, id: t.id }); }
    } else if ("lift" in e) {
      num(e.until, `${what}: until`); for (const [i, t] of group(e.lift, what).entries()) { const d = i * (e.gap ?? 0); t.lifts.push({ at: e.at + d, until: e.until + d, high: e.high ?? 1 }); if (!e.quiet) contacts.push({ f: e.until + d + 3, s: "tile", x: goal(t)[0], far: 1, id: t.id }); }
    } else { lookOk(e.look, what); for (const t of group(e.tint, what)) t.tints.push({ at: e.at, len: e.len ?? 5, look: e.look }); }
  }
  const out = { tracks, words, contacts }; cache.set(film, out); return out;
};

/** Every tile at a frame, in cells. */
export const states = (film: Film, f: number) => [...compile(film).tracks.values()].map((t) => stateOf(t, f));
/** Where a tile is on the screen: middle and edge length in px. */
export const at = (film: Film, id: string, f: number) => {
  const t = compile(film).tracks.get(id); if (!t) throw new Error(`no tile "${id}"`);
  const s = stateOf(t, f), [x, y] = toScreen(film, f, s.c, s.r); return { x, y, size: stepOf(film) * cameraAt(film, f).zoom, rot: s.rot };
};
/** Place of a plain line: left edge and base line in screen px at a frame. */
export const linePlace = (film: Film, l: Line, f: number) => {
  const k = l.place ? cameraAt(film, f).zoom : 1, size = l.size * (l.hold ? 1 : k), w = setLine(film.look.face, l.text, size).w, a = l.align ?? (l.place ? "l" : "c");
  let x = l.x ?? 540, y = l.y ?? 1100;
  if (l.place) { const s = stepOf(film) * k, half = (s - (film.look.gapPx ?? 7) * k) / 2; [x, y] = toScreen(film, f, ...l.place); y += size / 2; x += a === "l" ? -half : a === "r" ? half : 0; }
  return { x: a === "l" ? x : a === "r" ? x - w : x - w / 2, y, size, w };
};
