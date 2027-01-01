export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const lin = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
const decay = (k: number, n: number) => (f: number, at: number, len = n) => (1 - Math.pow(k, clamp((f - at) / len) * n)) / (1 - Math.pow(k, n));
/** Quick arrival, long landing. */
export const soft = decay(0.71, 14);
/** Speeds up and is gone. */
export const leave = (f: number, at: number, len = 7) => Math.pow(lin(f, at, at + len), 3);
/** Rest to rest. */
export const hand = (f: number, at: number, len = 24) => { const t = lin(f, at, at + len); return t * t * t * (t * (6 * t - 15) + 10); };
/** For camera and moves: takes hold in the first eighth, is quick, lands long. For poses and the camera. */
export const glide = (f: number, at: number, len = 22) => { const t = lin(f, at, at + len), k = 0.16, v = 1 / (k / 2 + (1 - k) / 3.2), a = (v * k) / 2; return t < k ? (v * t * t) / (2 * k) : a + (1 - a) * (1 - Math.pow(1 - (t - k) / (1 - k), 3.2)); };
/** Falls: slow start, no landing curve. */
export const fall = (f: number, at: number, len = 14) => Math.pow(lin(f, at, at + len), 2.1);
/** A ball on a floor: quick at once, the floor takes its speed evenly. */
export const roll = (f: number, at: number, len = 30) => { const t = lin(f, at, at + len); return 1 - (1 - t) * (1 - t); };
/** Something with weight that goes 4 percent too far and sits. */
export const click = (f: number, at: number, len = 12) => { const t = lin(f, at, at + len); return t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * Math.cos(t * 4.4); };
export type Curve = "even" | "glide" | "soft" | "hand" | "fall" | "roll" | "click" | "cut";
export const CURVES: Record<Curve, (f: number, at: number, len?: number) => number> = { even: (f, at, len = 20) => lin(f, at, at + len), glide, soft, hand, fall, roll, click, cut: (f, at) => (f >= at ? 1 : 0) };
/** Steady, repeatable chance. */
export const chance = (n: number, seed = 1) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const tint = (a: string, b: string, t: number) => "#" + hex(a).map((v, i) => Math.round(clamp(mix(v, hex(b)[i]!, t), 0, 255)).toString(16).padStart(2, "0")).join("");
