import { clamp } from "./ease";

/** One pane at one frame. All lengths in px of the 1080 by 1920 frame. */
export type PaneState = {
  name: string; x: number; y: number; w: number; h: number;
  /** width of one rib */ rib: number;
  /** degrees: 0 upright ribs, 90 lying ribs */ angle: number;
  /** degrees: 0 shut, 88 seen from its edge */ open: number; hinge: "left" | "right";
  /** 0 a clear sheet, 1 fully ribbed */ power: number;
  /** strength of the light on the ribs, 0 to 1 */ light: number;
  profile: "flute" | "reed" | "split"; still: boolean; edge: string; tint: string; stain: number;
};
export type LensState = { name: string; x: number; y: number; r: number; mag: number; clears: boolean; edge: string };

/** Where a picture point is seen from. The thing at distance `far` is sampled at (bx + dx * far, by + dy * far). */
export type Hit = {
  on: boolean; bx: number; by: number; dx: number; dy: number;
  /** how much of the picture one pixel covers: of its own, and per px of far */ gx: number; gy: number; ex: number; ey: number;
  /** place in the rib, -1 to 1, and its number; -9999 outside glass */ u: number; rib: number;
  mul: number; add: number;
};
export const hit = (): Hit => ({ on: false, bx: 0, by: 0, dx: 0, dy: 0, gx: 0, gy: 0, ex: 0, ey: 0, u: 0, rib: -9999, mul: 1, add: 0 });

const EYE = 2600;
// Which way a rib looks at the place u (-1 to 1), see paneAt. flute: hollow ribs, the slices run on and repeat. reed: round ribs, from a certain distance on each slice is turned about. split: two flat faces to a rib.

type Frame = { p: PaneState; c: number; s: number; oc: number; os: number; bind: number; lx: number };
export const frameOf = (p: PaneState): Frame => {
  const a = (p.angle * Math.PI) / 180, o = (clamp(p.open, 0, 88) * Math.PI) / 180;
  return { p, c: Math.cos(a), s: Math.sin(a), oc: Math.cos(o), os: Math.sin(o), bind: p.still ? (p.x - 540) * Math.cos(a) + (p.y - 960) * Math.sin(a) : 0, lx: p.w / 2 };
};
// The result of the last call of local(), kept outside so that two million calls a frame leave no rubbish behind.
let La = 0, Lq = 0, Lrate = 1, Llean = 0;
/** From the screen to the pane: across the ribs and along them, before turning like a door. */
const local = (F: Frame, x: number, y: number): boolean => {
  const p = F.p, X = x - p.x, Y = y - p.y;
  La = X * F.c + Y * F.s; Lq = -X * F.s + Y * F.c; Lrate = 1; Llean = 0;
  if (p.open > 0.05) {
    const left = p.hinge === "left", d = left ? La + F.lx : F.lx - La, den = F.oc * EYE + d * F.os;
    if (den < 1) return false;
    const pp = (d * EYE) / den, k = EYE / Math.max(1, EYE - pp * F.os);
    La = left ? pp - F.lx : F.lx - pp; Lq /= k; Lrate = (F.oc * EYE * EYE) / (den * den); Llean = pp * F.os;
  }
  return Math.abs(La) <= p.w / 2 && Math.abs(Lq) <= p.h / 2;
};
/** Is the point behind this pane, and if so what does the glass do there? */
export const paneAt = (F: Frame, x: number, y: number, h: Hit): boolean => {
  if (!local(F, x, y)) return false;
  const p = F.p, a = La, rate = Lrate, lean = Llean;
  const v = (a + F.bind) / p.rib + 0.5, n = Math.floor(v), u = 2 * (v - n) - 1;
  let s = u * (0.86 + 0.14 * u * u), ds = 0.86 + 0.42 * u * u;
  if (p.profile === "reed") { s = -2 * u; ds = -2; } else if (p.profile === "split") { s = Math.tanh(u * 9) * 0.9; ds = 0.12; }
  const bend = s * p.power, away = lean * 0.16 * bend, e = (ds * 2 * p.power * rate) / p.rib;
  h.on = true; h.bx = x + away * F.c; h.by = y + away * F.s; h.dx = bend * F.c; h.dy = bend * F.s;
  h.gx = (1 + lean * 0.16 * e) * F.c; h.gy = (1 + lean * 0.16 * e) * F.s; h.ex = e * F.c; h.ey = e * F.s; h.u = u; h.rib = n;
  // Light: a fine bright line on one side of each edge, a dark one on the other, and a soft swell over the rib. Widths in px, so that they never fall between pixels.
  const px = p.rib / 2 / Math.max(0.2, rate), left = (1 + u) * px, right = (1 - u) * px, li = p.light * Math.min(1, p.power * 1.5) * Math.min(1, rate * 1.6);
  h.add = li * (0.34 * Math.exp(-((left - 1.6) ** 2) / 3.4) + 0.05 * (1 - u) * 0.5);
  h.mul = 1 - li * (0.24 * Math.exp(-((right - 1.2) ** 2) / 4.5) + 0.11 * (1 + u) * 0.5);
  return true;
};
/** Soft shadow that a pane throws beside itself. */
export const shadeAt = (F: Frame, x: number, y: number) => {
  const { p } = F; if (p.open > 1) return 1;
  const X = x - p.x, Y = y - p.y - 10, a = Math.abs(X * F.c + Y * F.s) - p.w / 2, q = Math.abs(-X * F.s + Y * F.c) - p.h / 2;
  if (a > 90 || q > 90) return 1;
  const A = Math.max(a, 0), Q = Math.max(q, 0), d = Math.sqrt(A * A + Q * Q); return d > 90 ? 1 : 1 - 0.13 * p.light * Math.exp(-d / 20);
};
/** A round magnifier: true and even in the middle, bent only near the rim, where the picture runs back to its real place. */
export const lensAt = (L: LensState, x: number, y: number) => {
  const X = x - L.x, Y = y - L.y, d = Math.hypot(X, Y), t = d / L.r;
  if (t > 1) return null;
  const g = 1 / L.mag, k = Math.max(0, 1.02 * L.mag - 1), t6 = t ** 8, m = g * (1 + k * t6), dm = g * (1 + 9 * k * t6), n = d < 0.01 ? 0 : 1 / d;
  return { x: L.x + X * m, y: L.y + Y * m, rate: dm, nx: X * n, ny: Y * n, t };
};
const H0 = hit();
const plain = (panes: Frame[], X: number, Y: number, o: Hit, clear = false) => {
  o.on = false; o.bx = X; o.by = Y; o.dx = o.dy = o.gx = o.gy = o.ex = o.ey = 0; o.u = 0; o.rib = -9999; o.mul = 1; o.add = 0;
  if (!clear) { for (let i = panes.length - 1; i >= 0; i--) if (paneAt(panes[i]!, X, Y, o)) return o; for (const F of panes) o.mul *= shadeAt(F, X, Y); }
  return o;
};
/** Everything the glass does at one place of the screen: the panes, last one wins, and over them the lenses. */
export const opticAt = (panes: Frame[], lenses: LensState[], x: number, y: number, h: Hit): Hit => {
  for (let i = lenses.length - 1; i >= 0; i--) {
    const L = lenses[i]!; if (Math.abs(x - L.x) > L.r || Math.abs(y - L.y) > L.r) continue; const q = lensAt(L, x, y);
    if (!q) continue;
    plain(panes, q.x, q.y, h, L.clears);
    // the footprint of the lens adds to that of the glass
    h.gx += q.nx * q.rate; h.gy += q.ny * q.rate; h.on = true;
    const rim = q.t ** 14;
    h.mul *= 1 - 0.16 * rim; h.add += 0.10 * Math.max(0, -(q.nx + q.ny) * 0.7) * q.t ** 10;
    return h;
  }
  return plain(panes, x, y, h);
};
export const opticOf = (panes: PaneState[], lenses: LensState[]) => { const F = panes.filter((p) => p.w > 0.5 && p.h > 0.5).map(frameOf); return (x: number, y: number, h: Hit = H0) => opticAt(F, lenses, x, y, h); };
