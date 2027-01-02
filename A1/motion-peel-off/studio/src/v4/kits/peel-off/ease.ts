export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Curves take the share of the way in time, 0 to 1, and give the share of the way in space. */
export const CURVES = {
  /** constant speed */
  even: (t: number) => t,
  /** rest to rest, long landing: a hand puts a card somewhere */
  glide: (t: number) => { const k = 0.16, v = 1 / (k / 2 + (1 - k) / 3.2), a = (v * k) / 2; return t < k ? (v * t * t) / (2 * k) : a + (1 - a) * (1 - Math.pow(1 - (t - k) / (1 - k), 3.2)); },
  /** thrown, then slowed by friction only: even braking, a clear stop */
  slide: (t: number) => 1 - Math.pow(1 - t, 2.1),
  /** quick arrival, long landing */
  soft: (t: number) => (1 - Math.pow(0.71, t * 14)) / (1 - Math.pow(0.71, 14)),
  /** rest to rest, the same at both ends: for the camera and for things that must be followed */
  hand: (t: number) => t * t * t * (t * (6 * t - 15) + 10),
  /** gathers speed and hits */
  fall: (t: number) => Math.pow(t, 2.2),
  /** gone */
  leave: (t: number) => t * t * t,
  /** arrives with weight: 4 percent too far, once, and back */
  knock: (t: number) => { const s = 1.05, q = t - 1; return 1 + (s + 1) * q * q * q + s * q * q; },
  /** glue: holds, gives a little, holds, then lets go all at once */
  release: (t: number) => 0.1 * t + 0.9 * Math.pow(t, 3.4),
  /** a thumb pulls by steps: three small slips */
  slips: (t: number) => { const n = 3, k = Math.min(n - 1, Math.floor(t * n)), q = t * n - k; return (k + (1 - Math.pow(1 - Math.min(1, q * 1.5), 3))) / n; },
  /** at once, on the last frame of len */
  cut: (t: number) => (t >= 1 ? 1 : 0),
};
export type Curve = keyof typeof CURVES;
/** Steady, repeatable chance, 0 to 1. */
export const chance = (n: number, seed = 1) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const tint = (a: string, b: string, t: number) => "#" + hex(a).map((v, i) => Math.round(clamp(mix(v, hex(b)[i]!, t), 0, 255)).toString(16).padStart(2, "0")).join("");
export const rgba = (c: string, a: number) => `rgba(${hex(c).join(",")},${a.toFixed(3)})`;
