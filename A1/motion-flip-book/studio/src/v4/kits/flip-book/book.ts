import { chance, clamp, Curve, CURVES, lin, mix } from "./ease";
import { Item } from "./print";

export type Leaf = { front?: Item[]; back?: Item[]; /** the print sits a little differently on each page (px) */ play?: number };
export type Turn = {
  /** frame it starts */ at: number;
  how: "open" | "turn" | "flick" | "peek" | "stick" | "pair" | "back" | "close" | "lift";
  /** frames: of one leaf (turn, open, back), of the whole (flick, stick, close) */ len?: number;
  /** leaves */ n?: number;
  /** flick: frames one leaf is in the air; turn with n: frames from leaf to leaf */ air?: number; every?: number;
  /** flick: how it runs. "thumb" speeds up and brakes, "even", "rush" only speeds up, "brake" only slows down */ run?: "thumb" | "even" | "rush" | "brake";
  /** peek, lift: how far, 0 to 1 (0.3; lift 0.12) */ to?: number; /** peek: frames it stays */ hold?: number; then?: "back" | "over";
};
export type Key = { at: number; v?: [number, number, number]; /** degrees from straight above, seen from the front; 0 to 40 */ tilt?: number; /** degrees the whole picture is turned */ rot?: number; len?: number; curve?: Curve };
export type Sound = { f: number; s: string; db?: number; note?: string; len?: number; to?: string; pan?: number; room?: number };
export type Look = { ground: string; cover: string; paper: string; ink: string; /** second ink */ second?: string; /** third, quiet ink */ pale?: string; /** how dark the shadows are, 1 */ shadow?: number };
export type Film = {
  id: string; frames: number; look: Look;
  book: { bound: "left" | "top"; /** one page */ w: number; h: number; /** empty leaves behind the last written one */ blank?: number; /** px of one leaf, 2.6 */ thick?: number; /** px the cover stands out, 9 */ edge?: number };
  cover?: { front?: Item[]; inside?: Item[]; backInside?: Item[]; back?: Item[] };
  leaves: Leaf[]; turns: Turn[]; camera: Key[];
  /** colour of the ground from a frame on */ grounds?: { at: number; ink: string; len?: number }[];
  rest_from: number; bed?: { from: number; to: number; chord: string[]; db?: number; bright?: number; fade?: number; fall?: number }[]; sounds?: Sound[]; /** level of the sounds of the paper, -24; false: none */ paper?: number | false; fx_db?: number; bed_db?: number;
};

/** n leaves whose drawing moves: u runs from 0 to 1. */
export const run = (n: number, make: (u: number, i: number) => Leaf, play = 1.6): Leaf[] => Array.from({ length: n }, (_, i) => ({ play, ...make(n > 1 ? i / (n - 1) : 0, i) }));

type Seg = { a: number; b: number; from: number; to: number; curve: (t: number) => number; stiff?: boolean; bend: number; kind: string };
const ss = (t: number) => t * t * (3 - 2 * t);
/** A leaf that a hand takes over: taken slowly, falls, caught by the air. */
const TURN = (t: number) => ss(Math.pow(t, 0.92));
const DROP = (t: number) => 1 - Math.pow(1 - Math.pow(t, 1.25), 1.5);
const RUN: Record<string, (u: number) => number> = { even: (u) => u, rush: (u) => Math.pow(u, 0.6), brake: (u) => 1 - Math.pow(1 - u, 0.6), thumb: (u) => (u < 0.5 ? 0.5 * Math.pow(2 * u, 0.72) : 1 - 0.5 * Math.pow(2 - 2 * u, 0.62)) };

export type Plan = { n: number; segs: Seg[][]; bows: { a: number; b: number }[]; landed: { f: number; kind: string; leaf: number; len: number; start: number }[]; cur: (f: number) => number };
const cache = new WeakMap<Film, Plan>();
/** When each leaf moves. Leaf 0 is the cover, the last one the back cover. */
export const plan = (film: Film): Plan => {
  const had = cache.get(film); if (had) return had;
  const n = film.leaves.length + (film.book.blank ?? 8) + 2, segs: Seg[][] = Array.from({ length: n }, () => []), bows: Plan["bows"] = [], landed: Plan["landed"] = [], steps: [number, number][] = [[-1e9, 0]];
  let cur = 0;
  const go = (i: number, a: number, len: number, from: number, to: number, kind: string, o: Partial<Seg> = {}) => {
    if (i < 0 || i >= n) throw new Error(`turn at ${a} (${kind}): there is no leaf left to turn. The book has ${n} leaves with its covers; write more leaves or raise book.blank`);
    const last = segs[i]![segs[i]!.length - 1]; if (last && last.b > a + 0.01) throw new Error(`turn at ${Math.round(a)} (${kind}): leaf ${i} is still moving until ${Math.round(last.b)}`);
    segs[i]!.push({ a, b: a + len, from, to, curve: TURN, bend: 1, kind, stiff: i === 0 || i === n - 1, ...o });
    if (to === 1 || to === 0) landed.push({ f: a + len * (kind === "flick" ? 0.8 : 0.84), kind: i === 0 || i === n - 1 ? "cover" : kind, leaf: i, len, start: a });
  };
  for (const t of [...film.turns].sort((p, q) => p.at - q.at)) {
    const { at } = t;
    if (t.how === "open") { if (cur) throw new Error(`open at ${at}: the book is open already`); go(0, at, t.len ?? 18, 0, 1, "open"); cur = 1; }
    else if (t.how === "turn") { const len = t.len ?? 14, m = t.n ?? 1, ev = t.every ?? Math.round(len * 0.55); for (let i = 0; i < m; i++) go(cur++, at + i * ev, len, 0, 1, "turn"); }
    else if (t.how === "flick") { const m = t.n ?? 20, air = t.air ?? 9, len = t.len ?? m * 2.5, r = RUN[t.run ?? "thumb"]; if (!r) throw new Error(`flick at ${at}: run "${t.run}" does not exist. Use ${Object.keys(RUN).join(", ")}`); for (let i = 0; i < m; i++) go(cur++, at + (len - air) * r(m > 1 ? i / (m - 1) : 0), air, 0, 1, "flick", { curve: DROP, bend: 0.8 }); bows.push({ a: at, b: at + len - air }); }
    else if (t.how === "peek") { const to = t.to ?? 0.3, len = t.len ?? 12, hold = t.hold ?? 20; go(cur, at, len, 0, to, "peek", { curve: (u) => 1 - Math.pow(1 - u, 2.4) }); go(cur, at + len + hold, t.then === "over" ? 12 : 8, to, t.then === "over" ? 1 : 0, "peek", { curve: t.then === "over" ? DROP : (u) => Math.pow(u, 1.7) }); if (t.then === "over") cur++; }
    else if (t.how === "stick") { const len = t.len ?? 42, a = len * 0.2, q = (x: number) => 1 - Math.pow(1 - x, 2); go(cur, at, a, 0, 0.13, "stick", { curve: q }); go(cur, at + a, len * 0.12, 0.13, 0.03, "stick", { curve: (u) => u * u }); go(cur, at + len * 0.36, len * 0.26, 0.03, 0.17, "stick", { curve: q }); go(cur, at + len * 0.7, len * 0.3, 0.17, 1, "stick", { curve: DROP }); cur++; }
    else if (t.how === "pair") { const len = t.len ?? 26; go(cur, at, len * 0.5, 0, 0.36, "pair"); go(cur + 1, at, len * 0.5, 0, 0.33, "pair"); go(cur, at + len * 0.5, len * 0.5, 0.36, 1, "pair", { curve: DROP }); go(cur + 1, at + len * 0.5, len * 0.45, 0.33, 0, "pair", { curve: (u) => Math.pow(u, 1.7) }); cur++; }
    else if (t.how === "back") { const m = Math.min(t.n ?? 1, cur), len = t.len ?? 13, ev = t.every ?? 4; for (let i = 0; i < m; i++) go(--cur, at + i * ev, len, 1, 0, "back"); }
    else if (t.how === "lift") { const to = 1 - (t.to ?? 0.12), len = t.len ?? 12, hold = t.hold ?? 6; if (!cur) throw new Error(`lift at ${at}: nothing has been turned yet`); go(cur - 1, at, len, 1, to, "lift", { curve: (u) => 1 - Math.pow(1 - u, 2.2) }); go(cur - 1, at + len + hold, 7, to, 1, "lift", { curve: (u) => Math.pow(u, 1.8) }); }
    else if (t.how === "close") { const m = n - 1 - cur, len = t.len ?? 34, c = Math.min(18, len * 0.55); for (let i = 0; i < m; i++) go(cur++, at + (len - c - 9) * (m > 1 ? i / (m - 1) : 0), 9, 0, 1, "flick", { curve: DROP, bend: 0.8 }); go(cur++, at + len - c, c, 0, 1, "close"); }
    else throw new Error(`turn at ${at}: how "${t.how}" does not exist. Use open, turn, flick, peek, stick, pair, back, lift, close`);
    steps.push([at, cur]);
  }
  const p = { n, segs, bows, landed: landed.sort((a, b) => a.f - b.f), cur: (f: number) => steps.filter(([a]) => a <= f).pop()![1] };
  cache.set(film, p); return p;
};
/** How far leaf i is over: 0 lies on the right (below), 1 on the left (above). */
export const turnOf = (p: Plan, i: number, f: number) => {
  let t = 0, seg: Seg | undefined;
  for (const s of p.segs[i]!) { if (f < s.a) break; seg = s; t = mix(s.from, s.to, s.curve(lin(f, s.a, s.b))); }
  return { t, seg };
};

const N = 36, ROWS = 5;
export type Row = { a: Float32Array; z: Float32Array; th: Float32Array };
export type Bent = { rows: Row[]; len: number };
export type Scene = { A: number; B: number; E: number; n: number; thick: (i: number) => number; total: number; t: number[]; HL: number; HR: number; rest: (i: number, side: 0 | 1, len: number) => Row; curve: (i: number, len: number) => Bent; flying: number[]; right: number[]; left: number[]; cam: Cam };
export type Cam = { x: number; y: number; zoom: number; tilt: number; rot: number };

export const camera = (film: Film, f: number): Cam => {
  const c = { x: 0, y: 0, zoom: 1, tilt: 0, rot: 0 };
  [...film.camera].sort((a, b) => a.at - b.at).forEach((k, i) => {
    const u = i === 0 ? 1 : CURVES[k.curve ?? "glide"](f, k.at, k.len ?? 22); if (u <= 0) return;
    if (k.v) { c.x = mix(c.x, k.v[0], u); c.y = mix(c.y, k.v[1], u); c.zoom = i === 0 ? k.v[2] : Math.exp(mix(Math.log(c.zoom), Math.log(k.v[2]), u)); }
    if (k.tilt !== undefined) c.tilt = mix(c.tilt, k.tilt, u);
    if (k.rot !== undefined) c.rot = mix(c.rot, k.rot, u);
  });
  return c;
};
/** Camera on a part of the book: "spread", "right" and "left" (left bound), "below" and "above" (bound at the top). zoom: 1 fills the width with 60 px of air at each side. y: where its middle stands on the screen. */
export const shot = (film: { book: Film["book"] }, part: "spread" | "right" | "left" | "below" | "above", zoom = 1, y = 860): [number, number, number] => {
  const { w, h, bound } = film.book, top = bound === "top";
  if (top && (part === "right" || part === "left")) throw new Error(`shot "${part}": this book is bound at the top, use "below" or "above"`);
  if (!top && (part === "below" || part === "above")) throw new Error(`shot "${part}": this book is bound at the left, use "right" or "left"`);
  const z = (960 / (part === "spread" && !top ? 2 * w : w)) * zoom, cx = part === "right" ? w / 2 : part === "left" ? -w / 2 : 0, cy = part === "below" ? h / 2 : part === "above" ? -h / 2 : 0;
  return [cx, cy + (960 - y) / z, z];
};

export const scene = (film: Film, f: number): Scene => {
  const p = plan(film), { w, h, bound } = film.book, A = bound === "left" ? w : h, B = bound === "left" ? h : w, E = film.book.edge ?? 9, paper = film.book.thick ?? 2.6, n = p.n;
  const thick = (i: number) => (i === 0 || i === n - 1 ? 6 : paper), t = Array.from({ length: n }, (_, i) => turnOf(p, i, f).t);
  let HL = 0, HR = 0; for (let i = 0; i < n; i++) { HL += thick(i) * t[i]!; HR += thick(i) * (1 - t[i]!); }
  const total = HL + HR, valley = 0.7 * ss(clamp(Math.min(HL - thick(0), HR - thick(n - 1)) / (0.16 * total)));
  let bow = 0; for (const b of p.bows) bow = Math.max(bow, lin(f, b.a - 7, b.a + 3) * (1 - Math.pow(lin(f, b.a, b.b + 2), 2.5)));
  const g = Math.min(70, 0.17 * A);
  const under = (i: number, side: 0 | 1) => { let z = 0; if (side === 0) for (let j = i + 1; j < n; j++) z += thick(j) * (1 - t[j]!); else for (let j = 0; j < i; j++) z += thick(j) * t[j]!; return z + thick(i); };
  const rest = (i: number, side: 0 | 1, len: number): Row => {
    const cover = i === 0 || i === n - 1, Z = under(i, side), v = cover ? 0 : valley, a = new Float32Array(N + 1), z = new Float32Array(N + 1), th = new Float32Array(N + 1), ds = len / N;
    z[0] = Z * (1 - v);
    for (let k = 0; k <= N; k++) {
      const s = k * ds; th[k] = Math.asin(clamp((Z * v * Math.exp(-s / g)) / g, 0, 0.92)) + (side === 0 && !cover ? 0.4 * bow * Math.pow(s / A, 1.6) : 0);
      if (k) { const m = (th[k]! + th[k - 1]!) / 2; a[k] = a[k - 1]! + Math.cos(m) * ds; z[k] = z[k - 1]! + Math.sin(m) * ds; }
    }
    return { a, z, th };
  };
  const curve = (i: number, len: number): Bent => {
    const { t: T, seg } = turnOf(p, i, f), R = rest(i, 0, len), L = rest(i, 1, len), stiff = seg?.stiff, bell = Math.sin(Math.PI * clamp(T)), ds = len / N, bend = stiff ? 0 : (seg?.bend ?? 1), corner = stiff ? 0 : seg?.kind === "flick" ? 0.04 * (chance(i, 5) - 0.3) * 2 : seg?.kind === "peek" || seg?.kind === "stick" ? 0.16 : 0.09;
    const down = (seg?.to ?? 1) < (seg?.from ?? 0), rows: Row[] = [];
    for (let r = 0; r < ROWS; r++) {
      const y = r / (ROWS - 1) - 0.5, Ty = clamp(T + corner * y * bell), a = new Float32Array(N + 1), z = new Float32Array(N + 1), th = new Float32Array(N + 1);
      z[0] = mix(R.z[0]!, L.z[0]!, T);
      for (let k = 0; k <= N; k++) {
        const s = k / N, lead = down ? -0.42 * (1 - T) : 0.5 * (1 - T) - 0.52 * T, ph = clamp(Ty + bend * bell * lead * (s - 0.42));
        th[k] = mix(R.th[k]!, Math.PI - L.th[k]!, ph);
        if (k) { const m = (th[k]! + th[k - 1]!) / 2; a[k] = a[k - 1]! + Math.cos(m) * ds; z[k] = Math.max(z[k - 1]! + Math.sin(m) * ds, 0); }
      }
      rows.push({ a, z, th });
    }
    return { rows, len };
  };
  const flying: number[] = [], right: number[] = [], left: number[] = [];
  for (let i = 0; i < n; i++) (t[i]! <= 0.0005 ? right : t[i]! >= 0.9995 ? left : flying).push(i);
  return { A, B, E, n, thick, total, t, HL, HR, rest, curve, flying, right: right.reverse(), left, cam: camera(film, f) };
};
export const SAMPLES = N;

const FAR = 3600;
/** From the book (a away from the spine, b along it from its middle, z up) to the screen. */
export const project = (film: Film, c: Cam) => {
  const top = film.book.bound === "top", T = (c.tilt * Math.PI) / 180, ct = Math.cos(T), st = Math.sin(T), R = (c.rot * Math.PI) / 180, cr = Math.cos(R), sr = Math.sin(R);
  return (a: number, b: number, z: number): [number, number] => {
    const X = top ? b : a, Y = top ? a : b, d = Y * st + z * ct, k = FAR / (FAR - d), x = (X * k - c.x) * c.zoom, y = ((Y * ct - z * st) * k - c.y) * c.zoom;
    return [540 + x * cr - y * sr, 960 + x * sr + y * cr];
  };
};
