import { clamp, mix } from "./ease";

export type P2 = [number, number];
/** A form is N points along the line, left to right. `floor` 1: its field reaches down to the bottom of the frame, 0: the field lies inside the form. */
export type Form = { pts: P2[]; floor: number; closed: boolean };
export const N = 361;
const us = Array.from({ length: N }, (_, i) => i / (N - 1));
const make = (at: (u: number) => P2, closed = false, floor = 1): Form => {
  const pts = us.map(at);
  if (pts.some((p) => !Number.isFinite(p[0]) || !Number.isFinite(p[1]))) throw new Error("a form has a point that is not a number: check its arguments, all are pixels");
  return { pts, closed, floor };
};
/** Points of any curve, set again at equal distances. */
const even = (q: P2[]): P2[] => {
  const len = [0];
  for (let i = 1; i < q.length; i++) len.push(len[i - 1]! + Math.hypot(q[i]![0] - q[i - 1]![0], q[i]![1] - q[i - 1]![1]));
  const all = len[len.length - 1]!;
  let k = 1;
  return us.map((u) => { const s = u * all; while (k < q.length - 1 && len[k]! < s) k++; const t = clamp((s - len[k - 1]!) / Math.max(1e-6, len[k]! - len[k - 1]!)); return [mix(q[k - 1]![0], q[k]![0], t), mix(q[k - 1]![1], q[k]![1], t)]; });
};
const curve = (at: (u: number) => P2) => even(Array.from({ length: 1200 }, (_, i) => at(i / 1199)));
const fromPts = (pts: P2[], closed = false, floor = 1) => make((u) => pts[Math.round(u * (N - 1))]!, closed, floor);

/** Straight and level. Without x it runs over both edges of the frame. */
export const flat = (y: number, x0 = -40, x1 = 1120): Form => make((u) => [mix(x0, x1, u), y]);
/** Straight from one point to another. */
export const slope = (x0: number, y0: number, x1: number, y1: number): Form => make((u) => [mix(x0, x1, u), mix(y0, y1, u)]);
/** Level, then a smooth drop (or rise) between x = from and x = to, then level again. */
export const step = (y0: number, y1: number, from: number, to: number, x0 = -40, x1 = 1120): Form => fromPts(curve((u) => { const x = mix(x0, x1, u), t = clamp((x - from) / (to - from)); return [x, mix(y0, y1, t * t * (3 - 2 * t))]; }));
/** A level line with a round hill (h above 0) or a dent (h below 0) at x, `wide` px across. Several: give a list of [x, h, wide]. */
export const hill = (y: number, x: number | [number, number, number][], h = 0, wide = 400, x0 = -40, x1 = 1120): Form => {
  const all = Array.isArray(x) ? x : [[x, h, wide] as [number, number, number]];
  return fromPts(curve((u) => { const px = mix(x0, x1, u); return [px, y - all.reduce((s, [cx, hh, w]) => { const t = clamp(Math.abs(px - cx) / (w / 2)); return s + hh * (0.5 + 0.5 * Math.cos(Math.PI * t)); }, 0)]; }));
};
/** Part of a big circle: a horizon (rise above 0) or a cord that sags (rise below 0). */
export const arc = (y: number, rise: number, x0 = -40, x1 = 1120): Form => fromPts(curve((u) => [mix(x0, x1, u), y - rise * 4 * u * (1 - u)]));
/** A calm, still wave with `n` full waves. */
export const swing = (y: number, high: number, n = 2, x0 = -40, x1 = 1120): Form => fromPts(curve((u) => [mix(x0, x1, u), y - high * Math.sin(u * n * 2 * Math.PI)]));
/** A circle. Its ends meet at the top (a level line curls up into it) or at the bottom. `part` below 1 leaves it open there. */
export const ring = (cx: number, cy: number, r: number, open: "top" | "bottom" = "top", part = 1): Form => {
  const d = open === "top" ? 1 : -1, span = Math.PI * 2 * part;
  return make((u) => { const a = (u - 0.5) * span; return [cx + r * Math.sin(a), cy + d * r * Math.cos(a)]; }, part >= 0.999, 0);
};
/** A flat coil that ends in the middle: a line wound up. */
export const coil = (cx: number, cy: number, r: number, turns = 3): Form => { const p = curve((u) => { const a = u * turns * 2 * Math.PI + Math.PI, q = r * (1 - 0.88 * u); return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; }); return fromPts(p, false, 0); };
/** A line that goes through given points, softly. */
export const through = (p: P2[]): Form => {
  if (p.length < 2) throw new Error("through() needs at least two points");
  return fromPts(curve((u) => { const s = u * (p.length - 1), i = Math.min(p.length - 2, Math.floor(s)), t = s - i, q = (k: number) => p[clamp(k, 0, p.length - 1)]!; const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); return [f(0), f(1)]; }));
};
export const moved = (a: Form, dx: number, dy: number): Form => ({ ...a, pts: a.pts.map(([x, y]) => [x + dx, y + dy]) });

/** From one form to another by bending: every piece turns and stretches evenly, so a level line curls into a ring instead of shrinking into it. */
export const blendForm = (a: Form, b: Form, t: number): Form => {
  if (t <= 0 || a === b) return a;
  if (t >= 1) return b;
  const turn = (f: Form) => { const out: { l: number; r: number }[] = []; let last = 0; for (let i = 1; i < N; i++) { const dx = f.pts[i]![0] - f.pts[i - 1]![0], dy = f.pts[i]![1] - f.pts[i - 1]![1], l = Math.hypot(dx, dy); let r = l < 1e-6 ? last : Math.atan2(dy, dx); if (out.length) while (r - last > Math.PI) r -= 2 * Math.PI; if (out.length) while (r - last < -Math.PI) r += 2 * Math.PI; out.push({ l, r }); last = r; } const mid = out[(N - 1) >> 1]!.r, k = Math.round(mid / (2 * Math.PI)) * 2 * Math.PI; out.forEach((q) => { q.r -= k; }); return out; };
  const A = turn(a), B = turn(b), pts: P2[] = [[0, 0]];
  for (let i = 0; i < N - 1; i++) { const l = mix(A[i]!.l, B[i]!.l, t), r = mix(A[i]!.r, B[i]!.r, t), p = pts[i]!; pts.push([p[0] + l * Math.cos(r), p[1] + l * Math.sin(r)]); }
  const mean = (q: P2[]): P2 => [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length];
  const c = mean(pts), ca = mean(a.pts), cb = mean(b.pts), dx = mix(ca[0], cb[0], t) - c[0], dy = mix(ca[1], cb[1], t) - c[1];
  return { pts: pts.map(([x, y]) => [x + dx, y + dy]), closed: false, floor: mix(a.floor, b.floor, t) };
};
