import { clamp, Curve, CURVES } from "./ease";
import { between, even, Path, Pt, Sub, subLength, uAt } from "./path";
import { setText, Setting } from "./type";

/** Three colours of one light: hot at the head, cooling behind it, nearly out. */
export type Light = { head: string; tail: string; ember: string };
export const LIGHTS: Record<string, Light> = {
  warm: { head: "#FFF1DA", tail: "#FFA63D", ember: "#B4470F" }, cool: { head: "#EFFAFF", tail: "#5CC4FF", ember: "#1C54B8" },
  rose: { head: "#FFE9EE", tail: "#FF6F91", ember: "#A11A4E" }, green: { head: "#F2FFE8", tail: "#8DE06A", ember: "#2C7A3B" }, white: { head: "#FFFFFF", tail: "#C9D3E6", ember: "#5B6A8C" },
};
export type Key = { at: number; v: number; len?: number; curve?: Curve };
/** u: share of the way, or [x, y]: the place on the path nearest to that point (the path's own px). */
export type U = number | Pt;
export type Run = {
  keys: { at: number; u: U; len?: number; curve?: Curve }[];   // the first key is where the head appears; the others travel for `len` frames from `at` on
  fade?: number;      // frames the afterglow needs to die, 24
  keep?: number;      // 0 to 1, what stays on the edge where the light has passed
  head?: number;      // length of the bright head in px, 30
  each?: boolean;     // a path of several pieces: every piece has its own head
  light?: string | Light; level?: Key[]; out?: number;   // out: frame the head is gone; its afterglow dies by itself
};
export type Line = {
  id: string; path: Path; x?: number; y?: number; s?: number; rot?: number; width?: number; light?: string | Light;
  at?: number; out?: number;              // the line exists from .. to
  runs?: Run[];
  base?: Key[];                           // the whole edge glows by itself: 0.05 ember, 0.4 clearly there, 1 full
  level?: Key[];                          // everything on this line times this
  becomes?: { at: number; len?: number; path: Path; x?: number; y?: number; s?: number; how?: "bend" | "glide"; hold?: "middle" | "start" | "end"; curve?: Curve }[];
  move?: { at: number; len?: number; x?: number; y?: number; s?: number; rot?: number; curve?: Curve }[];
  gaps?: { u: U; width: number | Key[] }[];
  touch?: { at: number; u: U; reach?: number; len?: number; v?: number }[];
  flare?: { at: number; v?: number; len?: number }[];
  side?: "both" | "in" | "out"; cover?: boolean; fixed?: boolean; glow?: number;
};
export type Word = {
  id: string; text: string; x: number; y: number; size: number; align?: "l" | "c" | "r"; track?: number; leading?: number; font?: string; color?: string; rot?: number;
  at?: number; out?: number; fadeOut?: number;
  lit?: "near" | "on";                    // near: by the light that comes close (default). on: by itself from `at`
  in?: number; spread?: number;           // on: frames a letter needs (7), frames from the first letter to the last (5)
  reach?: number; keep?: number;          // near: px from which the light is felt (320, or look.reach); what stays afterwards, 0 to 1 (0.92)
  by?: string[];                          // near: only these lines light it
  full?: number;                          // near: by this frame every letter is at full strength, wherever the light went
  level?: Key[]; move?: { at: number; len?: number; x?: number; y?: number; s?: number; rot?: number; curve?: Curve }[];
  warm?: boolean;                         // letters come up like a filament: ember, then the light's colour, then the colour of the type
  fixed?: boolean; set?: boolean; last?: number;
};
export type Cam = { at: number; len?: number; curve?: Curve; v?: [number, number, number]; follow?: { line: string; run?: number; dx?: number; dy?: number; z?: number } };
export type Look = { ground: string; light?: string | Light; font: string; type?: string; width?: number; glow?: number; reach?: number };
export type Film = {
  id: string; frames: number; look: Look; lines: Line[]; words: Word[]; camera?: Cam[]; rest_from: number;
  bed?: unknown[]; sounds?: { f: number; s: string; note?: string; db?: number; len?: number; to?: string; pan?: number; room?: number }[]; hum?: number | false; fx_db?: number; bed_db?: number;
};
export const lightOf = (film: Film, l?: string | Light): Light => { const q = l ?? film.look.light ?? "warm"; if (typeof q !== "string") return q; const g = LIGHTS[q]; if (!g) throw new Error(`light "${q}" does not exist. Use ${Object.keys(LIGHTS).join(", ")} or { head, tail, ember }`); return g; };
export const keyed = (ks: Key[] | undefined, f: number, none: number) => { if (!ks?.length) return none; let v = ks[0]!.v; for (const k of ks.slice(1)) { if (f < k.at) break; v += (k.v - v) * CURVES[k.curve ?? "hand"](f, k.at, k.len ?? 12); } return v; };
const uNum = (u: U, p: Path) => (typeof u === "number" ? u : uAt(p, u[0], u[1]));
/** The path a line has (or is turning into) at frame f: places given as [x, y] are looked up on it. */
const pathAt = (l: Line, f: number) => { let p = l.path; for (const b of l.becomes ?? []) if (f >= b.at + (b.len ?? 24) / 2) p = b.path; return p; };
const cacheU = new WeakMap<object, number>();
export const headAt = (l: Line, r: Run, f: number) => {
  const at = (k: Run["keys"][number]) => { let v = cacheU.get(k); if (v === undefined) { v = uNum(k.u, pathAt(l, k.at + (k.len ?? 0))); cacheU.set(k, v); } return v; };
  let u = at(r.keys[0]!); for (const k of r.keys.slice(1)) { if (f < k.at) break; u += (at(k) - u) * CURVES[k.curve ?? "glide"](f, k.at, k.len ?? 24); } return u;
};
export type Shape = { subs: Sub[]; lens: number[]; total: number };
const shapes = new WeakMap<Line, { key: string; shape: Shape }>();
const place = (subs: Sub[], x: number, y: number, s: number): Sub[] => subs.map((q) => ({ closed: q.closed, p: q.p.map((v) => [v[0] * s + x, v[1] * s + y] as Pt) }));
/** The form of a line in the world at frame f. */
export const shapeAt = (l: Line, f: number): Shape => {
  const bs = (l.becomes ?? []).filter((b) => f > b.at), t = bs.map((b) => CURVES[b.curve ?? "glide"](f, b.at, b.len ?? 24)), k = Math.max(0, t.lastIndexOf(1));
  let x = l.x ?? 540, y = l.y ?? 960, s = l.s ?? 1, rot = l.rot ?? 0; const ms = (l.move ?? []).filter((m) => f > m.at);
  const key = JSON.stringify([bs.length, t[bs.length - 1] ?? 0, ms.length ? f : 0]), had = shapes.get(l); if (had?.key === key) return had.shape;
  let subs = place(l.path.make(), x, y, s), px = x, py = y, ps = s;
  bs.forEach((b, i) => { px = b.x ?? px; py = b.y ?? py; ps = b.s ?? ps; if (i < k && t[k] === 1) return; subs = between(subs, place(b.path.make(), px, py, ps), t[i]!, b.how ?? "bend", b.hold ?? "middle"); });
  if (bs.length) { x = px; y = py; }
  if (ms.length || rot) { let mx = x, my = y, g = 1; for (const m of ms) { const q = CURVES[m.curve ?? "glide"](f, m.at, m.len ?? 24); mx += ((m.x ?? mx) - mx) * q; my += ((m.y ?? my) - my) * q; g += ((m.s ?? g) - g) * q; rot += ((m.rot ?? rot) - rot) * q; } const c = Math.cos((rot * Math.PI) / 180) * g, d = Math.sin((rot * Math.PI) / 180) * g; subs = subs.map((q) => ({ closed: q.closed, p: q.p.map(([a, b]) => [mx + (a - x) * c - (b - y) * d, my + (a - x) * d + (b - y) * c] as Pt) })); }
  const lens = subs.map(subLength), shape = { subs, lens, total: lens.reduce((a, b) => a + b, 0) };
  shapes.set(l, { key, shape }); return shape;
};
/** World point at u on a shape. */
export const pointOn = (sh: Shape, u: number): Pt => {
  const closed = sh.subs.every((s) => s.closed); let d = (closed ? ((u % 1) + 1) % 1 : clamp(u)) * sh.total, i = 0; while (i < sh.subs.length - 1 && d > sh.lens[i]!) d -= sh.lens[i++]!;
  const s = sh.subs[i]!, p = s.closed ? [...s.p, s.p[0]!] : s.p; for (let k = 1; k < p.length; k++) { const a = p[k - 1]!, b = p[k]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || k === p.length - 1) { const t = l ? Math.min(1, d / l) : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } d -= l; } return p[0]!;
};
export const lineOf = (film: Film, id: string) => { const l = film.lines.find((q) => q.id === id); if (!l) throw new Error(`no line "${id}". Lines: ${film.lines.map((q) => q.id).join(", ")}`); return l; };
/** Where a head is in the world. */
export const headPoint = (film: Film, id: string, f: number, run = 0): Pt => { const l = lineOf(film, id), r = l.runs?.[run]; if (!r) throw new Error(`line "${id}" has no run ${run}`); return pointOn(shapeAt(l, f), headAt(l, r, f)); };
export const view = (film: Film, f: number): [number, number, number] => {
  const ks = film.camera; if (!ks?.length) return [540, 960, 1];
  const val = (k: Cam): [number, number, number] => { if (k.follow) { const [x, y] = headPoint(film, k.follow.line, f, k.follow.run ?? 0), z = k.follow.z ?? 1; return [x + (k.follow.dx ?? 0), y + (k.follow.dy ?? 0), z]; } return k.v!; };
  let v = val(ks[0]!); for (const k of ks.slice(1)) { if (f < k.at) break; const t = CURVES[k.curve ?? "glide"](f, k.at, k.len ?? 30), w = val(k), z = Math.exp(Math.log(v[2]) + (Math.log(w[2]) - Math.log(v[2])) * t), q = Math.abs(w[2] - v[2]) < 1e-6 ? t : (1 / v[2] - 1 / z) / (1 / v[2] - 1 / w[2]); v = [v[0] + (w[0] - v[0]) * q, v[1] + (w[1] - v[1]) * q, z]; } return v;
};
export const screen = (film: Film, f: number, x: number, y: number): Pt => { const [cx, cy, z] = view(film, f); return [540 + (x - cx) * z, 960 + (y - cy) * z]; };

/** Samples of a line with their light: x, y in the world, r g b linear. g: the same light as the air shows it, nearer to the colour of its tail. */
export type Lit = { x: Float64Array; y: Float64Array; c: Float32Array; g: Float32Array; start: Uint8Array; n: number };
const seenHex = new Map<string, number[]>();
const hexLin = (h: string) => { let v = seenHex.get(h); if (!v) { v = hexRaw(h); seenHex.set(h, v); } return v; };
const hexRaw = (h: string) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
export const lin3 = hexLin;
const ramps = new Map<string, number[][]>();
/** Colour of a light at strength a: ember, then tail, then head. */
export const warmth = (L: Light, a: number, out: number[]) => { const id = L.head + L.tail + L.ember; let r = ramps.get(id); if (!r) { r = [L.ember, L.tail, L.head].map(hexLin); ramps.set(id, r); } const q = clamp(a), t = q < 0.35 ? q / 0.35 : (q - 0.35) / 0.65, A = q < 0.35 ? r[0]! : r[1]!, B = q < 0.35 ? r[1]! : r[2]!; for (let i = 0; i < 3; i++) out[i] = A[i]! + (B[i]! - A[i]!) * t; return out; };
export const levelOf = (l: Line, f: number) => { let v = keyed(l.level, f, 1); for (const q of l.flare ?? []) if (f >= q.at - 1) { const a = f - q.at, n = q.len ?? 14; v *= 1 + (q.v ?? 1) * (a < 0 ? 0.5 : Math.exp((-3 * a) / n)); } return v; };
export const shine = (film: Film, l: Line, f: number, step = 4): Lit | null => {
  if (f < (l.at ?? 0) || f >= (l.out ?? 1e9)) return null;
  const sh = shapeAt(l, f), z = l.fixed ? 1 : view(film, f)[2], level = levelOf(l, f), X: number[] = [], Y: number[] = [], S: number[] = [], B: number[] = [];
  sh.subs.forEach((s, i) => { const n = Math.max(3, Math.min(4000, Math.ceil((sh.lens[i]! * z) / step) + 1)), before = sh.lens.slice(0, i).reduce((a, b) => a + b, 0), q = s.closed ? [...even(s, n - 1), s.p[0]!] : even(s, n); q.forEach((v, k) => { X.push(v[0]); Y.push(v[1]); S.push(before + (sh.lens[i]! * k) / (n - 1)); B.push(k ? 0 : 1); }); });
  const n = X.length, c = new Float32Array(n * 3), G = new Float32Array(n * 3), T = sh.total, loop = sh.subs.every((s) => s.closed), one = [0, 0, 0], pathNow = pathAt(l, f);
  const add = (i: number, a: number, L: Light, m: number) => { if (a < 1e-4) return; warmth(L, a, one); const t = lin3(L.tail), k = (0.5 * (one[0]! + one[1]! + one[2]!)) / (t[0]! + t[1]! + t[2]! || 1); for (let q = 0; q < 3; q++) { c[i * 3 + q]! += one[q]! * a * m; G[i * 3 + q]! += (0.5 * one[q]! + k * t[q]!) * a * m; } };
  const base = keyed(l.base, f, 0), LL = lightOf(film, l.light); if (base > 0) for (let i = 0; i < n; i++) add(i, base, LL, 1);
  for (const r of l.runs ?? []) {
    const f0 = r.keys[0]!.at; if (f < f0) continue;
    const L = lightOf(film, r.light ?? l.light), m = keyed(r.level, f, 1), fade = r.fade ?? 24, keep = r.keep ?? 0, end = Math.min(f, r.out ?? 1e9), parts = r.each ? sh.subs.map((s, i) => ({ from: sh.lens.slice(0, i).reduce((a, b) => a + b, 0), len: sh.lens[i]!, loop: s.closed, i })) : [{ from: 0, len: T, loop, i: -1 }], starts = B.flatMap((v, i) => (v ? [i] : []));
    const U0: number[] = [], stepT = 0.25; for (let t = f0; t < end; t += stepT) U0.push(headAt(l, r, t)); U0.push(headAt(l, r, end));
    for (const p of parts) {
      const a = p.i < 0 ? 0 : starts[p.i]!, b = p.i < 0 ? n : starts[p.i + 1] ?? n;
      const when = new Float64Array(b - a).fill(-1e9), dl = (S[a + 1]! - S[a]!) || 1, nowU = U0[U0.length - 1]!;
      for (let k = 1; k < U0.length; k++) { const u0 = U0[k - 1]!, u1 = U0[k]!; if (u0 === u1) continue; const lo = Math.min(u0, u1), hi = Math.max(u0, u1), t0 = f0 + (k - 1) * stepT; for (let lap = p.loop ? Math.floor(lo) : 0; lap <= (p.loop ? Math.floor(hi) : 0); lap++) { for (let i = Math.max(0, Math.floor(((lo - lap) * p.len) / dl) - 2); i < b - a; i++) { const su = (S[a + i]! - p.from) / p.len + lap; if (su > hi) break; if (su < lo) continue; when[i] = t0 + stepT * ((su - u0) / (u1 - u0)); } } }
      const still = U0.length < 2 || U0[U0.length - 2] === nowU, head = (r.head ?? 30) / z, on = f <= (r.out ?? 1e9) ? 1 : Math.exp((-3 * (f - r.out!)) / 6), here = p.from + (p.loop ? ((nowU % 1) + 1) % 1 : clamp(nowU)) * p.len;
      for (let i = a; i < b; i++) {
        let d = S[i]! - here; if (p.loop) { if (d > p.len / 2) d -= p.len; if (d < -p.len / 2) d += p.len; }
        const back = U0.length > 1 && U0[U0.length - 2]! > nowU ? -d : d, h = on * Math.exp(-((d / (back > 0 ? head * 0.35 : head)) ** 2)), w = when[i - a]!, edge = still ? 1 : clamp(-back / dl + 1) || (Math.abs(d) > dl * 2 ? 1 : 0), g = w > -1e8 ? (keep + (1 - keep) * 0.92 * Math.exp((-3 * Math.max(0, f - w)) / fade)) * edge : 0;
        add(i, Math.max(h * 1.15, g), L, m);
      }
    }
  }
  for (const q of l.touch ?? []) { const a = f - q.at; if (a < 0) continue; const len = q.len ?? 30, v = (q.v ?? 1) * Math.exp((-3 * a) / len) * clamp((a + 1) / 2); if (v < 0.002) continue; const reach = (q.reach ?? 220) * (0.25 + 0.75 * CURVES.soft(f, q.at, len)), p = uNum(q.u, pathNow) * T; for (let i = 0; i < n; i++) { let d = Math.abs(S[i]! - p); if (loop) d = Math.min(d, T - d); add(i, v * Math.exp(-((d / reach) ** 2)), LL, 1); } }
  for (const g of l.gaps ?? []) { const w = typeof g.width === "number" ? g.width : keyed(g.width, f, 0); if (w <= 0) continue; const p = uNum(g.u, pathNow) * T; for (let i = 0; i < n; i++) { let d = Math.abs(S[i]! - p); if (loop) d = Math.min(d, T - d); const k = clamp((d - w / 2) / 5 + 0.5); if (k < 1) for (let q = 0; q < 3; q++) { c[i * 3 + q]! *= k; G[i * 3 + q]! *= k; } } }
  for (let i = 0; i < c.length; i++) { c[i]! *= level; G[i]! *= level; }
  return { x: Float64Array.from(X), y: Float64Array.from(Y), c, g: G, start: Uint8Array.from(B), n };
};

// ---- words
export const setting = (film: Film, w: Word): Setting => setText(w.text, w.size, w.font ?? film.look.font, w.align ?? "c", w.track ?? 0, w.leading ?? 1.08);
export const wordPlace = (w: Word, f: number) => { let x = w.x, y = w.y, s = 1, rot = w.rot ?? 0; for (const m of w.move ?? []) { if (f < m.at) break; const t = CURVES[m.curve ?? "glide"](f, m.at, m.len ?? 20); x += ((m.x ?? x) - x) * t; y += ((m.y ?? y) - y) * t; s += ((m.s ?? s) - s) * t; rot += ((m.rot ?? rot) - rot) * t; } return { x, y, s, rot }; };
const memory = new WeakMap<Word, Float32Array>();
/** What the light that came close has left on each letter, for every frame: this is how a word stays readable after the head has gone by. */
const remembered = (film: Film, w: Word) => {
  let m = memory.get(w); if (m) return m; const g = setting(film, w).glyphs, n = g.length, from = Math.max(0, w.at ?? 0), to = Math.min(film.frames, (w.out ?? film.frames) + 20); m = new Float32Array(film.frames * n); const top = new Float32Array(n), keep = w.keep ?? 0.92, reach = w.reach ?? film.look.reach ?? 320;
  for (const l of w.by ?? []) lineOf(film, l);
  for (let f = from; f < to; f++) {
    const p = wordPlace(w, f), lights: [number, number, number][] = [];
    for (const l of film.lines) { if (w.by && !w.by.includes(l.id)) continue; if (f < (l.at ?? 0) || f >= (l.out ?? 1e9)) continue; const lv = Math.min(1.2, levelOf(l, f)); if (lv < 0.03) continue;
      for (const r of l.runs ?? []) { if (f < r.keys[0]!.at || f > (r.out ?? 1e9)) continue; const sh = shapeAt(l, f), u = headAt(l, r, f), q = lv * keyed(r.level, f, 1); if (r.each) sh.subs.forEach((s, i) => lights.push([...pointOn({ subs: [s], lens: [sh.lens[i]!], total: sh.lens[i]! }, u), q])); else lights.push([...pointOn(sh, u), q]); }
      for (const t of l.touch ?? []) if (f >= t.at && f < t.at + 3) lights.push([...pointOn(shapeAt(l, f), uNum(t.u, pathAt(l, f))), lv * (t.v ?? 1)]);
      const b = keyed(l.base, f, 0) * lv; if (b > 0.15) { const sh = shapeAt(l, f); for (let k = 0; k < 24; k++) lights.push([...pointOn(sh, k / 24), b]); } }
    const a = (p.rot * Math.PI) / 180;
    for (let i = 0; i < n; i++) { const q = g[i]!, rx = ((q.x0 + q.x1) / 2) * p.s, ry = ((q.y0 + q.y1) / 2) * p.s, x = p.x + rx * Math.cos(a) - ry * Math.sin(a), y = p.y + rx * Math.sin(a) + ry * Math.cos(a); let now = 0; for (const [lx, ly, v] of lights) { const d = Math.hypot(lx - x, ly - y); now = Math.max(now, v * Math.min(1, 1.35 * Math.exp(-((d / reach) ** 2)))); } top[i] = Math.max(top[i]!, now * keep); m[f * n + i] = Math.max(now, top[i]!); }
  }
  memory.set(w, m); return m;
};
/** Brightness 0 to 1 of each letter of a word at frame f. */
export const wordLevels = (film: Film, w: Word, f: number): number[] => {
  const g = setting(film, w).glyphs, n = g.length, at = w.at ?? 0, out = w.out ?? film.frames + 99, fo = w.fadeOut ?? 7; if (f < at || f >= out + fo) return g.map(() => 0);
  const k = keyed(w.level, f, 1) * (f >= out ? 1 - CURVES.soft(f, out, fo) : 1);
  if ((w.lit ?? "near") === "near") { const m = remembered(film, w), q = w.full === undefined ? 0 : CURVES.hand(f, w.full - 14, 14); return g.map((_, i) => clamp(Math.max(m[f * n + i]!, 0.97 * q + (1 - q) * m[f * n + i]!) * k)); }
  const b = setting(film, w).box; return g.map((q) => clamp(CURVES.soft(f + 1, at + (w.spread ?? 5) * (q.x0 - b[0]) / Math.max(1, b[2] - b[0]), w.in ?? 7) * k));
};
