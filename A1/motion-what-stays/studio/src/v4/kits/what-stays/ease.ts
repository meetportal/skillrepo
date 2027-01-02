export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const lin = (f: number, at: number, len: number) => (len <= 0 ? (f >= at ? 1 : 0) : clamp((f - at) / len));
export type Curve = "glide" | "soft" | "leave" | "fall" | "hand" | "even" | "cut" | "knock";
/** All curves run from 0 to 1. glide: takes hold in the first fifth, lands long (rows that travel, posters). soft: quick, long landing (rows that make way).
 *  knock: soft with 5 percent over the mark and back (a row pushed down by another). leave, fall: speed up and are gone. hand: rest to rest. */
export const CURVES: Record<Curve, (t: number) => number> = {
  glide: (t) => { const k = 0.22, v = 1 / (k / 2 + (1 - k) / 3.3), a = (v * k) / 2; return t < k ? (v * t * t) / (2 * k) : a + (1 - a) * (1 - Math.pow(1 - (t - k) / (1 - k), 3.3)); },
  soft: (t) => (1 - Math.pow(0.006, t)) / 0.994,
  knock: (t) => (t >= 1 ? 1 : 1 - Math.pow(1 - t, 2.2) * Math.cos(t * 4.4) * (1 - 0.1 * t)),
  leave: (t) => Math.pow(t, 2.6),
  fall: (t) => t * t,
  hand: (t) => t * t * t * (t * (6 * t - 15) + 10),
  even: (t) => t,
  cut: (t) => (t > 0 ? 1 : 0),
};
export const ease = (curve: Curve, f: number, at: number, len: number) => (curve === "cut" ? (f >= at ? 1 : 0) : CURVES[curve](lin(f, at, len)));

/** A value that can be sent somewhere else while it is still on its way: every order adds its difference, nothing ever jumps. */
export class Track {
  last: number; steps: { at: number; len: number; d: number; curve: Curve }[] = [];
  constructor(public start: number) { this.last = start; }
  to(v: number, at: number, len: number, curve: Curve) { if (Math.abs(v - this.last) > 1e-9) this.steps.push({ at, len, d: v - this.last, curve }); this.last = v; }
  at(f: number) { let v = this.start; for (const s of this.steps) if (f >= s.at) v += s.d * ease(s.curve, f, s.at, s.len); return v; }
}
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const tint = (a: string, b: string, t: number) => { if (t <= 0) return a; if (t >= 1) return b; const p = rgb(a), q = rgb(b); return "#" + p.map((v, i) => Math.round(mix(v, q[i]!, t)).toString(16).padStart(2, "0")).join(""); };
export const contrast = (a: string, b: string) => {
  const l = (h: string) => { const [r, g, v] = rgb(h).map((c) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }); return 0.2126 * r! + 0.7152 * g! + 0.0722 * v!; };
  const [x, y] = [l(a), l(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
};
/** Steady, repeatable chance. */
export const chance = (n: number, seed = 1) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
