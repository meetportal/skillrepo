import { CURVES, Curve, mix } from "./ease";
import { Line, Stem, Style, layout, startX, widen, inkWidth } from "./type";

export const FW = 1080, FH = 1920;
export type P2 = [number, number];
type Ink = string;
export type Band = {
  id: string; color: Ink;
  /** ink for words on this band when it is not the one of `look.on` */
  ink?: Ink;
  /** colour that shows where a `span` leaves the band's track free */
  under?: Ink;
  /** a blend along the band, from its start to its end; use with `shifts` */
  blend?: Ink[];
};
/** A complete layout: every open band with its width. A band that is not listed is closed. */
export type LayoutKey = { at: number; w: Record<string, number>; len?: number; curve?: Curve; stagger?: number; from?: "l" | "r" | "c" };
export type Turn = { at: number; to: number; len?: number; curve?: Curve };
export type Span = { band: string; at: number; from: number; to: number; len?: number; curve?: Curve };
export type Shift = { band: string | string[]; at: number; by: number; len?: number; curve?: Curve; stagger?: number };
export type Act = { name: string; axis?: "v" | "h"; bands: Band[]; keys: LayoutKey[]; turns?: Turn[]; spans?: Span[]; shifts?: Shift[]; /** for reading only */ at?: number };
export type Blind = { at: number; to?: string; n?: number; len?: number; stagger?: number; from?: "l" | "r" | "c" | "edges"; axis?: "v" | "h"; gap?: Ink; /** opens only so far (0 to 0.9), waits `hold` frames and shuts again */ peek?: number; hold?: number; /** only these slats turn, counted from 0; for a peek */ slats?: number[]; /** no slats, a hard cut */ cut?: boolean };
export type Move = { at: number; x?: number; y?: number; s?: number; rot?: number; ride?: number; w?: number; h?: number; r?: number; /** letters get wider or narrower, on the frame or on a band */ wdth?: number; len?: number; curve?: Curve };
export type Sheet = { id: string; color?: Ink; swap?: Record<Ink, Ink>; act?: string; keys: Move[] };
export type Run = { id: string; color: Ink; w: number; pts: P2[]; /** head and tail then count in px from the place of the run nearest to this frame point: a piece that stays put while the run changes its shape */ near?: P2; r?: number; act?: string; keys: { at: number; head?: number; tail?: number; /** width in px, to let runs swell until they touch */ w?: number; len?: number; curve?: Curve }[];
  /** other courses of the same run, as many points as `pts`: corners glide there, so a run can be straightened, stretched or led out of the frame */
  shape?: { at: number; pts: P2[]; len?: number; curve?: Curve }[];
  /** made by bundle({ swing }) */ swing?: { mid: P2[]; o: number; r: number; keys: SwingKey[] } };
/** `to`: degrees the last leg has turned out of the first one, right is positive; `reach`: length of the last leg */
export type SwingKey = { at: number; to?: number; reach?: number; len?: number; curve?: Curve };
export type Say = {
  say: string; x?: number; y?: number; size?: number; align?: "c" | "l" | "r";
  /** first and last frame; without `out` it stays */
  in: number; out?: number;
  act?: string;
  /** a band, a sheet or a run (on a run without `ride` the word stands still on the frame and the run uncovers it). Without it the word stands on the frame and changes ink at every edge */
  on?: string; side?: "start" | "mid" | "end";
  /** the word fills this band: its letters get wider and narrower with it */
  fill?: string; pad?: number; /** when the band is narrower than the narrowest letters, they are pressed flat instead of cut */ squeeze?: boolean; /** in a row: how wide the word is to be, by the width of its letters */ wide?: number;
  how?: "rise" | "drop" | "cut" | "wipe" | "edge" | "stems"; leave?: "rise" | "drop" | "cut" | "wipe";
  words?: number[]; color?: Ink; /** another ink for single letters: { l: "sky" } */ inks?: Record<string, Ink>; rot?: number; lead?: number;
  font?: string; wght?: number; wdth?: number; track?: number; pairs?: Record<string, number>;
  keys?: Move[]; ride?: number;
  /** `ride` counts from the place of the run nearest to this frame point, not from its start: stays put while the run changes its shape */
  near?: P2;
  plate?: { color: Ink; w?: number; h?: number; pad?: number; r?: number };
  /** sheets lie over it instead of inverting it */
  below?: boolean;
  /** a set piece: may be cut, run off the frame or be tiny */
  set?: boolean;
  /** frame of the last word when spoken word by word; filled in from `words` */
  last?: number;
};
export type Mark = { kind: "rect" | "disc"; x: number; y: number; w?: number; h?: number; r?: number; color?: Ink; in?: number; out?: number; act?: string; on?: string; side?: "start" | "mid" | "end"; rot?: number; keys?: Move[]; below?: boolean };
export type Look = { colors: Record<string, string>; on: Record<string, string>; font?: string; wght?: number; wdth?: number; track?: number; pairs?: Record<string, number>; gap?: Ink; /** how much a turning slat darkens, 0 to 0.4 */ shade?: number };
export type Film = {
  id: string; frames: number; look: Look; acts: Act[]; blinds?: Blind[]; sheets?: Sheet[]; runs?: Run[]; says?: Say[]; marks?: Mark[];
  lens?: { at: number; v: [number, number, number]; len?: number; curve?: Curve }[];
  rest_from: number; bed?: unknown[]; sounds?: { f: number; s: string; note?: string; db?: number; len?: number; to?: string; pan?: number }[];
  fx_db?: number; bed_db?: number;
};

export const colorOf = (film: Film, name: string) => {
  const c = film.look.colors[name];
  if (!c) throw new Error(`no colour called "${name}"; look.colors has ${Object.keys(film.look.colors).join(", ")}`);
  return c;
};
const inkOn = (film: Film, color: string) => {
  const c = film.look.on[color];
  if (!c) throw new Error(`look.on says no ink for "${color}": add ${color}: "<a colour name>"`);
  return c;
};
const curve = (c: Curve | undefined, dflt: Curve) => { const g = CURVES[c ?? dflt]; if (!g) throw new Error(`no curve called "${c}"; there are ${Object.keys(CURVES).join(", ")}`); return g; };
const actOf = (film: Film, name: string) => { const a = film.acts.find((q) => q.name === name); if (!a) throw new Error(`no act called "${name}"; there are ${film.acts.map((q) => q.name).join(", ")}`); return a; };

/** Value of keyed numbers at a frame. Every key starts from wherever the value is, so keys may overlap. */
export const track = <K extends string>(keys: ({ at: number; len?: number; curve?: Curve } & { [k in K]?: number })[] | undefined, name: K, base: number, f: number, dflt: Curve = "glide") => {
  let v = base;
  for (const k of keys ?? []) { const to = k[name] as number | undefined; if (to === undefined || f < k.at) continue; v = k.len ? mix(v, to, curve(k.curve, dflt)(f, k.at, k.len)) : to; }
  return v;
};

/** One closed area of a single colour. `path` is its outline in frame pixels. */
export type Region = { id: string; color: string; ink: string; path: string; box: [number, number, number, number]; kind: "band" | "under" | "sheet" | "run"; swap?: Record<string, string>; blend?: { colors: string[]; p0: P2; p1: P2 } };
export type BandAt = { id: string; color: string; a: number; b: number; w: number; mid: number; from: number; to: number };
export type State = { act: Act; angle: number; size: number; n: P2; u: P2; bands: BandAt[]; regions: Region[]; fills: { path: string; color: string; blend?: Region["blend"] }[]; runs: Record<string, Rail> };

const poly = (pts: P2[]) => "M" + pts.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join("L") + "Z";
const boxOf = (pts: P2[]): Region["box"] => [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];

/** Edges of all bands as shares of the frame, 0 to 1. Edges are what moves, so the bands always fill the frame exactly. */
const edgesAt = (act: Act, f: number) => {
  const ids = act.bands.map((b) => b.id), n = ids.length;
  const line = (k: LayoutKey) => {
    for (const id of Object.keys(k.w)) if (!ids.includes(id)) throw new Error(`act "${act.name}", key at ${k.at}: no band "${id}"; there are ${ids.join(", ")}`);
    const total = ids.reduce((s, id) => s + (k.w[id] ?? 0), 0);
    if (!(total > 0)) throw new Error(`act "${act.name}", key at ${k.at}: no band is open`);
    let s = 0; return [0, ...ids.map((id) => (s += (k.w[id] ?? 0) / total))];
  };
  if (!act.keys.length) throw new Error(`act "${act.name}" has no layout: keys: [{ at: 0, w: { ${ids[0]}: 1080 } }]`);
  let e = line(act.keys[0]!);
  for (const k of act.keys.slice(1)) {
    const to = line(k);
    if (f < k.at) continue;
    const g = curve(k.curve, "glide"), st = k.stagger ?? 0;
    // the delay counts only the edges that really move in this key
    const all = act.keys, prev = line(all[all.indexOf(k) - 1]!);
    const moving = to.map((v, i) => i).filter((i) => Math.abs(to[i]! - prev[i]!) > 1e-6), m = moving.length;
    e = e.map((v, i) => {
      const q = Math.max(0, moving.indexOf(i));
      const wait = st * (k.from === "r" ? m - 1 - q : k.from === "c" ? Math.abs(q - (m - 1) / 2) : q);
      return k.len ? mix(v, to[i]!, g(f, k.at + wait, k.len)) : to[i]!;
    });
  }
  for (let i = 1; i <= n; i++) e[i] = Math.max(e[i]!, e[i - 1]!);
  return e;
};

/** A run as points every few pixels with direction; exact arcs of radius r in its corners. */
const offset = (P: P2[], o: number): P2[] => P.map((p, k): P2 => {
  const d = (a: P2, c: P2): P2 => { const l = Math.hypot(c[0] - a[0], c[1] - a[1]); return [(c[0] - a[0]) / l, (c[1] - a[1]) / l]; };
  const u = k ? d(P[k - 1]!, p) : d(p, P[1]!), v = k < P.length - 1 ? d(p, P[k + 1]!) : u, z = 1 + u[0] * v[0] + u[1] * v[1];
  return [p[0] + ((-u[1] - v[1]) / z) * o, p[1] + ((u[0] + v[0]) / z) * o];
});
const swung = (q: Run, f: number): Run => {
  if (!q.swing) return q;
  const { mid, o, r, keys } = q.swing, [a, c, e] = mid as [P2, P2, P2], l = Math.hypot(c[0] - a[0], c[1] - a[1]), u: P2 = [(c[0] - a[0]) / l, (c[1] - a[1]) / l];
  const deg = track(keys, "to", 0, f, "hand"), reach = track(keys, "reach", Math.hypot(e[0] - c[0], e[1] - c[1]), f, "hand"), t = (deg * Math.PI) / 180;
  const last: P2 = [c[0] + reach * (u[0] * Math.cos(t) - u[1] * Math.sin(t)), c[1] + reach * (u[0] * Math.sin(t) + u[1] * Math.cos(t))];
  return { ...q, pts: offset([a, c, last], o), r: r - o * Math.sign(deg) };
};
export type Rail = { pts: P2[]; dir: P2[]; at: number[]; length: number };
const rails = new WeakMap<Run, Rail>();
export const railOf = (run: Run): Rail => {
  const hit = rails.get(run);
  if (hit) return hit;
  const pts: P2[] = [], P = run.pts, unit = (a: P2, b: P2): P2 => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  pts.push(P[0]!);
  for (let i = 1; i < P.length - 1; i++) {
    const a = unit(P[i - 1]!, P[i]!), b = unit(P[i]!, P[i + 1]!), turn = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]);
    const r = run.r ?? run.w, t = r * Math.tan(Math.abs(turn) / 2);
    if (r < run.w / 2) throw new Error(`run "${run.id}": r ${r} is smaller than half its width ${run.w}`);
    const s: P2 = [P[i]![0] - a[0] * t, P[i]![1] - a[1] * t], sg = Math.sign(turn), c: P2 = [s[0] - a[1] * r * sg, s[1] + a[0] * r * sg];
    const steps = Math.max(1, Math.ceil(Math.abs(turn) / 0.026));
    for (let k = 0; k <= steps; k++) { const q = (turn * k) / steps, x = s[0] - c[0], y = s[1] - c[1]; pts.push([c[0] + x * Math.cos(q) - y * Math.sin(q), c[1] + x * Math.sin(q) + y * Math.cos(q)]); }
  }
  pts.push(P[P.length - 1]!);
  // two bends that meet share a point: once is enough, twice gives a wrong direction and a hairline
  for (let i = pts.length - 1; i > 0; i--) if (Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]) < 0.05) pts.splice(i, 1);
  const at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  const seg = pts.slice(1).map((p, i) => unit(pts[i]!, p));
  const dir = pts.map((_, i): P2 => { const a = seg[Math.max(0, i - 1)]!, b = seg[Math.min(seg.length - 1, i)]!; const d = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1; return [(a[0] + b[0]) / d, (a[1] + b[1]) / d]; });
  const rail = { pts, dir, at, length: at[at.length - 1]! };
  rails.set(run, rail);
  return rail;
};
/** The run as it lies at frame f, with its `shape` keys worked in. */
const shaped = new WeakMap<Run, Map<string, Rail>>();
export const railAt = (run: Run, f: number): Rail => {
  if (!run.shape?.length || f < run.shape[0]!.at) return railOf(run);
  let pts = run.pts;
  for (const k of run.shape) {
    if (k.pts.length !== run.pts.length) throw new Error(`run "${run.id}", shape at ${k.at}: ${k.pts.length} points, but pts has ${run.pts.length}`);
    if (f < k.at) continue;
    const t = k.len ? curve(k.curve, "glide")(f, k.at, k.len) : 1;
    pts = pts.map((p, i): P2 => [mix(p[0], k.pts[i]![0], t), mix(p[1], k.pts[i]![1], t)]);
  }
  const key = pts.join(" ");
  let m = shaped.get(run); if (!m) shaped.set(run, (m = new Map()));
  let hit = m.get(key); if (!hit) { hit = railOf({ ...run, pts }); if (m.size > 60) m.clear(); m.set(key, hit); }
  return hit;
};
/** Distance along a run of the place nearest to a frame point. */
export const nearOn = (rail: Rail, p: P2) => { let best = 0, d = Infinity; for (let s = 0; s <= rail.length; s += 4) { const q = onRail(rail, s).p, e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (e < d) { d = e; best = s; } } return best; };
/** Place and direction at a distance along a run; before the start and after the end it goes straight on. */
export const onRail = (rail: Rail, s: number): { p: P2; dir: P2 } => {
  const { pts, dir, at, length } = rail, last = pts.length - 1;
  if (s <= 0) return { p: [pts[0]![0] + dir[0]![0] * s, pts[0]![1] + dir[0]![1] * s], dir: dir[0]! };
  if (s >= length) return { p: [pts[last]![0] + dir[last]![0] * (s - length), pts[last]![1] + dir[last]![1] * (s - length)], dir: dir[last]! };
  let lo = 0, hi = last; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (at[m]! <= s) lo = m; else hi = m; }
  const t = (s - at[lo]!) / (at[hi]! - at[lo]! || 1), d: P2 = [mix(dir[lo]![0], dir[hi]![0], t), mix(dir[lo]![1], dir[hi]![1], t)], k = Math.hypot(d[0], d[1]) || 1;
  return { p: [mix(pts[lo]![0], pts[hi]![0], t), mix(pts[lo]![1], pts[hi]![1], t)], dir: [d[0] / k, d[1] / k] };
};

/** The act on screen, or the two sides of a blind that is turning. */
export const showing = (film: Film, f: number): { act: string; blind?: Blind & { to: string; n: number }; back?: string } => {
  let act = film.acts[0]!.name;
  for (const b of film.blinds ?? []) {
    if (f < b.at) break;
    const to = b.to ?? act, n = b.n ?? 6;
    actOf(film, to);
    if (b.cut) { act = to; continue; }
    if (f < b.at + blindLen(b)) return { act, back: to, blind: { ...b, to, n } };
    if (b.peek === undefined) act = to;
  }
  return { act };
};
/** Frames from the first slat that moves to the last one that lies. */
export const blindLen = (b: Blind) => b.cut ? 0 : (b.peek === undefined ? (b.len ?? 14) : 2 * (b.len ?? 14) + (b.hold ?? 10)) + (b.stagger ?? 2) * (Math.max(...Array.from({ length: b.n ?? 6 }, (_, i) => order(b, i))));
const order = (b: Blind, i: number) => { const n = b.n ?? 6; return b.from === "r" ? n - 1 - i : b.from === "c" ? Math.ceil(Math.abs(i - (n - 1) / 2) - 0.5) : b.from === "edges" ? Math.floor((n - 1) / 2) - Math.ceil(Math.abs(i - (n - 1) / 2) - 0.5) : i; };
/** 0 front, 1 back; 0.5 stands on its edge. */
export const slatAt = (b: Blind, i: number, f: number) => {
  const at = b.at + (b.stagger ?? 2) * order(b, i), len = b.len ?? 14, t = CURVES.hand(f, at, len) * 0.35 + CURVES.glide(f, at, len) * 0.65;
  return b.peek === undefined ? t : (t - CURVES.glide(f, at + len + (b.hold ?? 10), len)) * b.peek * 0.5;
};
/** The act a say belongs to. */
export const actFor = (film: Film, q: { act?: string; on?: string; fill?: string; in?: number }): string => {
  if (q.act) return q.act;
  const id = q.fill ?? q.on;
  if (id) {
    const own = film.acts.filter((a) => a.bands.some((b) => b.id === id));
    if (own.length === 1) return own[0]!.name;
    const other = [...(film.sheets ?? []), ...(film.runs ?? [])].find((s) => s.id === id);
    if (other) return other.act ?? film.acts[0]!.name;
    if (!own.length) throw new Error(`no band, sheet or run called "${id}"`);
  }
  if (film.acts.length === 1) return film.acts[0]!.name;
  const s = showing(film, q.in ?? 0);
  return s.back ?? s.act;
};

const memo = new WeakMap<Film, Map<string, State>>();
/** Everything the frame is made of at frame f, for one act. */
export const solve = (film: Film, name: string, f: number): State => {
  let m = memo.get(film);
  if (!m) memo.set(film, (m = new Map()));
  const key = name + f, hit = m.get(key);
  if (hit) return hit;
  const act = actOf(film, name), base = act.axis === "h" ? 90 : 0;
  let angle = base;
  for (const t of act.turns ?? []) if (f >= t.at) angle = mix(angle, t.to, t.len ? curve(t.curve, "hand")(f, t.at, t.len) : 1);
  const r = (angle * Math.PI) / 180, n: P2 = [Math.cos(r), Math.sin(r)], size = FW * Math.abs(n[0]) + FH * Math.abs(n[1]);
  const level = Math.abs(Math.sin(r)) > 0.707, L = level ? FW : FH;
  const u: P2 = level ? [Math.abs(n[1]), -n[0] * Math.sign(n[1])] : [-n[1] * Math.sign(n[0]), Math.abs(n[0])];
  const C: P2 = [FW / 2, FH / 2], pt = (p: number, l: number): P2 => { const a = p - size / 2, b = l - L / 2; return [C[0] + n[0] * a + u[0] * b, C[1] + n[1] * a + u[1] * b]; };
  const e = edgesAt(act, f).map((v) => v * size), far = 4000;
  const bands: BandAt[] = [], regions: Region[] = [], fills: State["fills"] = [];
  act.bands.forEach((b, i) => {
    const a = e[i]!, z = e[i + 1]!, sp = (act.spans ?? []).filter((q) => q.band === b.id);
    let from = 0, to = L;
    for (const q of sp) if (f >= q.at) { const t = q.len ? curve(q.curve, "glide")(f, q.at, q.len) : 1; from = mix(from, q.from, t); to = mix(to, q.to, t); }
    bands.push({ id: b.id, color: b.color, a, b: z, w: z - a, mid: (a + z) / 2, from, to });
    if (z - a < 0.01) return;
    const lo = from <= 0.01 ? -far : from, hi = to >= L - 0.01 ? far : to, end = i === act.bands.length - 1 ? far : size + 2, first = i === 0 ? -far : a;
    let blend: Region["blend"];
    if (b.blend) {
      let by = 0;
      for (const q of act.shifts ?? []) { const list = Array.isArray(q.band) ? q.band : [q.band], k = list.indexOf(b.id); if (k >= 0 && f >= q.at) by = mix(by, q.by, q.len ? curve(q.curve, "glide")(f, q.at + k * (q.stagger ?? 0), q.len) : 1); }
      blend = { colors: b.blend.map((c) => colorOf(film, c)), p0: pt(a, by), p1: pt(a, L + by) };
    }
    const under = b.under;
    const cut = lo > -far || hi < far;
    if (cut && !under) throw new Error(`band "${b.id}" has a span: give it under: "<colour>" for the part it leaves free`);
    // every fill runs on under its right neighbours, so no gap can show at an edge
    if (cut) fills.push({ path: poly([pt(first, -far), pt(end, -far), pt(end, far), pt(first, far)]), color: under! });
    const quad = (x0: number, x1: number, l0: number, l1: number) => [pt(x0, l0), pt(x1, l0), pt(x1, l1), pt(x0, l1)];
    if (hi > lo) fills.push({ path: poly(quad(first, cut ? z : end, lo, hi)), color: b.color, blend });
    const add = (id: string, color: string, kind: Region["kind"], l0: number, l1: number, ink?: string) => { if (l1 > l0) { const q = quad(first, i === act.bands.length - 1 ? far : z, l0, l1); regions.push({ id, color, ink: ink ?? inkOn(film, color), path: poly(q), box: boxOf(quad(a, z, Math.max(0, l0), Math.min(L, l1))), kind }); } };
    add(b.id, b.color, "band", lo, hi, b.ink);
    if (cut) { add(b.id + ":under", under!, "under", -far, Math.min(lo, hi)); add(b.id + ":under", under!, "under", Math.max(lo, hi), far); }
  });
  const runs: Record<string, Rail> = {};
  for (const q0 of film.runs ?? []) {
    const q = swung(q0, f), rail = railAt(q, f); runs[q.id] = rail;
    if ((q.act ?? film.acts[0]!.name) !== name) continue;
    const from = q.near ? nearOn(rail, q.near) : 0, unit = q.near ? 1 : rail.length, head = from + track(q.keys, "head", 0, f, "even") * unit, tail = from + track(q.keys, "tail", 0, f, "even") * unit;
    if (head - tail < 0.5 || f < (q.keys[0]?.at ?? 0)) continue;
    const mids = [tail, ...rail.at.filter((s) => s > tail && s < head), head].map((s) => onRail(rail, s)), h = track(q.keys, "w", q.w, f) / 2;
    const side = (k: number) => mids.map(({ p, dir }): P2 => [p[0] - dir[1] * h * k, p[1] + dir[0] * h * k]);
    const outline = [...side(-1), ...side(1).reverse()];
    regions.push({ id: q.id, color: q.color, ink: inkOn(film, q.color), path: poly(outline), box: boxOf(outline), kind: "run" });
  }
  for (const q of film.sheets ?? []) {
    if ((q.act ?? film.acts[0]!.name) !== name) continue;
    if (!q.color && !q.swap) throw new Error(`sheet "${q.id}" needs a color or a swap`);
    if (f < (q.keys[0]?.at ?? 0)) continue;
    const v = (k: "x" | "y" | "w" | "h", d: number) => track(q.keys, k, d, f);
    const x = v("x", 0), y = v("y", 0), w = v("w", FW), h = v("h", FH);
    if (w < 0.5 || h < 0.5) continue;
    const quad: P2[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    regions.push({ id: q.id, color: q.color ?? "", ink: q.color ? inkOn(film, q.color) : "", path: poly(quad), box: boxOf(quad), kind: "sheet", swap: q.swap });
  }
  const s: State = { act, angle, size, n, u, bands, regions, fills, runs };
  if (m.size > 60) m.clear();
  m.set(key, s);
  return s;
};

/** A band at a frame: a and b its edges, w its width, mid its middle, from and to its span. */
export const bandAt = (film: Film, f: number, id: string, act = actFor(film, { on: id })) => {
  const b = solve(film, act, f).bands.find((q) => q.id === id);
  if (!b) throw new Error(`no band called "${id}" in act "${act}"`);
  return b;
};

export type PlacedSay = {
  say: Say; act: string; lines: { line: Line; x: number; y: number; words: { from: number; to: number; at: number }[] }[];
  /** placement of the block: glyphs are drawn at 0,0 and moved here */
  at: P2; rot: number; scale: number; size: number;
  /** ink box in frame pixels, without rotation */
  box: [number, number, number, number]; plate?: [number, number, number, number]; /** pressed: scale in x only */ press: number; ride?: { rail: Rail; s: number }; fits: boolean;
};
export const styleOf = (film: Film, q: Say, size: number, wdth?: number): Style => ({ size, font: q.font ?? film.look.font ?? "archivo", wght: q.wght ?? film.look.wght ?? 800, wdth: wdth ?? q.wdth ?? film.look.wdth ?? 100, track: q.track ?? film.look.track ?? -0.02, pairs: { ...film.look.pairs, ...q.pairs } });

/** Where a say stands at frame f, with all its lines. */
export const place = (film: Film, q: Say, f: number): PlacedSay => {
  const act = actFor(film, q), st = solve(film, act, f), level = st.act.axis === "h", id = q.fill ?? q.on;
  const band = id ? st.bands.find((b) => b.id === id) : undefined, run = film.runs?.find((r) => r.id === q.on), sheet = id && !band ? st.regions.find((r) => r.id === id && r.kind === "sheet") : undefined;
  if (id && !band && !run && !(film.sheets ?? []).some((s) => s.id === id)) throw new Error(`"${q.say}": no band, sheet or run called "${id}" in act "${act}"`);
  let size = q.size ?? 100, wdth: number | undefined = q.keys?.some((k) => k.wdth !== undefined) ? track(q.keys, "wdth", q.wdth ?? film.look.wdth ?? 100, f) : undefined, fits = true, press = 1;
  const text = q.say.split("\n"), pad = Math.min(q.pad ?? 50, (band?.w ?? 1e4) * 0.16);   // a slim band keeps its proportions
  if (q.fill && band) {
    if (level) {
      size = Math.max(1, (band.w - 2 * pad) / (layout("H", styleOf(film, q, 1000)).cap / 1000));
      if (q.wide) { const got = widen(text[0]!, q.wide, styleOf(film, q, size)); wdth = got.wdth; fits = got.ok; }
    }
    else {
      const long = text.reduce((a, b) => (layout(a, styleOf(film, q, 100)).width > layout(b, styleOf(film, q, 100)).width ? a : b));
      const got = widen(long, Math.max(1, band.w - 2 * pad), styleOf(film, q, size)); wdth = got.wdth; fits = got.ok;
      if (q.squeeze && !got.ok) press = Math.min(1, Math.max(1, band.w - 2 * pad) / inkWidth(long, styleOf(film, q, size, got.wdth)));
    }
  }
  const style = styleOf(film, q, size, wdth), align = q.align ?? (q.fill || q.side === "mid" || q.ride !== undefined || q.plate ? "c" : q.side === "end" ? "r" : "l");
  const X = track(q.keys, "x", q.x ?? 0, f), Y = track(q.keys, "y", q.y ?? 0, f), scale = track(q.keys, "s", 1, f), own = track(q.keys, "rot", q.rot ?? 0, f);
  let at: P2 = [X, Y], rot = own;
  if (band) {
    const side = q.side ?? (q.fill ? "mid" : "start"), p = side === "start" ? band.a : side === "end" ? band.b : band.mid;
    const base = level ? 90 : 0;
    if (Math.abs(st.angle - base) < 0.01) at = level ? [q.fill && q.x === undefined ? FW / 2 : X, p + Y + (q.fill && q.y === undefined ? layout("H", style).cap / 2 : 0)] : [p + X, Y];
    else {
      // the word is fixed to its band and goes round with it
      const P = p + (level ? Y : X) - st.size / 2, l = (level ? X - FW / 2 : Y - FH / 2), d = ((st.angle - base) * Math.PI) / 180;
      const ux: P2 = level ? [Math.cos(d), Math.sin(d)] : [-Math.sin(d), Math.cos(d)];
      at = [FW / 2 + st.n[0] * P + ux[0] * l, FH / 2 + st.n[1] * P + ux[1] * l]; rot = own + st.angle - base;
    }
  } else if (sheet) {
    const [x0, y0, x1] = sheet.box; at = [(q.side === "mid" ? (x0 + x1) / 2 : q.side === "end" ? x1 : x0) + X, y0 + Y];
  }
  const ride = run && (q.ride !== undefined || q.near || q.keys?.some((k) => k.ride !== undefined)) ? { rail: st.runs[run.id]!, s: (q.near ? nearOn(st.runs[run.id]!, q.near) : 0) + track(q.keys, "ride", q.ride ?? 0, f, "even") } : undefined;
  const lead = (q.lead ?? 0.98) * size, lines: PlacedSay["lines"] = [];
  let count = 0;
  text.forEach((t, i) => {
    const line = layout(t, style), words: { from: number; to: number; at: number }[] = [];
    let from = 0;
    [...t, " "].forEach((ch, k) => { if (ch === " ") { if (k > from) { words.push({ from, to: k, at: q.words?.[count] ?? (q.words ? q.words[q.words.length - 1]! : q.in) }); count++; } from = k + 1; } });
    lines.push({ line, x: startX(line, 0, align, !q.fill), y: i * lead, words });
  });
  if (q.words && q.words.length !== count) throw new Error(`"${q.say}": ${q.words.length} frames in words, but ${count} words`);
  const x0 = Math.min(...lines.map((l) => l.x + l.line.x0)), x1 = Math.max(...lines.map((l) => l.x + l.line.x1)), y0 = Math.min(...lines.map((l) => l.y + l.line.top)), y1 = Math.max(...lines.map((l) => l.y + l.line.bottom));
  let plate: PlacedSay["plate"];
  if (q.plate) { const h = q.plate.h ?? size * 1.3, w = q.plate.w ?? x1 - x0 + 2 * (q.plate.pad ?? size * 0.35), cy = -lines[0]!.line.cap / 2 + ((lines.length - 1) * lead) / 2; plate = [(x0 + x1) / 2 - w / 2, cy - h / 2, (x0 + x1) / 2 + w / 2, cy + h / 2]; }
  const quad = ([[x0 * press, y0], [x1 * press, y0], [x1 * press, y1], [x0 * press, y1]] as P2[]).map(([x, y]): P2 => { const a = (rot * Math.PI) / 180; return [at[0] + scale * (x * Math.cos(a) - y * Math.sin(a)), at[1] + scale * (x * Math.sin(a) + y * Math.cos(a))]; });
  return { say: q, act, lines, at, rot, scale, size: size * scale, box: boxOf(quad), plate, press, ride, fits };
};
export const lensAt = (film: Film, f: number): [number, number, number] => { let v: [number, number, number] = [FW / 2, FH / 2, 1]; for (const k of film.lens ?? []) if (f >= k.at) { const t = k.len ? curve(k.curve, "hand")(f, k.at, k.len) : 1; v = v.map((a, i) => mix(a, k.v[i]!, t)) as typeof v; } return v; };

// ---- layouts

/** All named bands equally wide. */
export const equal = (ids: string[], total = FW): Record<string, number> => Object.fromEntries(ids.map((id) => [id, total / ids.length]));
/** One band wide, the others slim: the accordion. */
export const peak = (ids: string[], open: string, slim = 72, total = FW): Record<string, number> => { if (!ids.includes(open)) throw new Error(`peak: "${open}" is not one of ${ids.join(", ")}`); return Object.fromEntries(ids.map((id) => [id, id === open ? total - slim * (ids.length - 1) : slim])); };
/** Runs side by side round the same corners. `pts` is the middle line of the whole bundle, r the radius of that middle line. */
export const bundle = (b: { id: string; colors: Ink[]; w: number; /** ground between the bands */ gap?: number; pts: P2[]; r: number; keys: Run["keys"]; act?: string; stagger?: number; /** the leg after the corner turns; with this `pts` are the straight or bent start */ swing?: SwingKey[] }): Run[] => b.colors.map((color, i) => {
  const o = (i - (b.colors.length - 1) / 2) * (b.w + (b.gap ?? 0)), P = b.pts, wide = b.colors.length * b.w + (b.colors.length - 1) * (b.gap ?? 0);
  if (P.length > 3 || (b.swing && P.length !== 3)) throw new Error(`bundle "${b.id}": give two points, or three with one corner`);
  const [a, c, e] = P as [P2, P2, P2], sum = e ? Math.sign((c[0] - a[0]) * (e[1] - c[1]) - (c[1] - a[1]) * (e[0] - c[0])) : 0, r = b.r - o * sum;
  if (b.r <= wide / 2) throw new Error(`bundle "${b.id}": r ${b.r} is too small for ${b.colors.length} bands that are ${wide} wide together; take more than ${wide / 2}`);
  const pts = offset(P, o);
  return { id: `${b.id}${i}`, color, w: b.w, pts, r, act: b.act, ...(b.swing ? { swing: { mid: P, o, r: b.r, keys: b.swing } } : {}), keys: b.keys.map((k) => ({ ...k, at: k.at + i * (b.stagger ?? 0) })) };
});
/** Bands that shrink into the stems of a word. Gives the layout `w` for bands `ground0 line0 ground1 line1 .. groundN` and the `spans` for the lines. */
export const intoStems = (list: Stem[], grounds: string[], lines: string[], at: number, len = 16, stagger = 1): { w: Record<string, number>; spans: Span[] } => {
  if (grounds.length !== list.length + 1 || lines.length !== list.length) throw new Error(`intoStems: ${list.length} stems (${list.map((s) => s.ch).join(" ")}) need ${list.length} lines and ${list.length + 1} grounds, got ${lines.length} and ${grounds.length}`);
  const w: Record<string, number> = {}; let x = 0;
  list.forEach((s, i) => { w[grounds[i]!] = s.x - x; w[lines[i]!] = s.w; x = s.x + s.w; });
  w[grounds[list.length]!] = FW - x;
  return { w, spans: list.map((s, i) => ({ band: lines[i]!, at: at + i * stagger, from: s.y, to: s.y + s.h, len })) };
};
