export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const lin = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
const decay = (k: number, n: number) => (f: number, at: number, len = n) => (1 - Math.pow(k, clamp((f - at) / len) * n)) / (1 - Math.pow(k, n));
/** Quick arrival, long landing. For words. */
export const soft = decay(0.71, 14);
/** Speeds up and is gone. */
export const leave = (f: number, at: number, len = 7) => Math.pow(lin(f, at, at + len), 3);
/** Rest to rest, slow and meant. */
export const hand = (f: number, at: number, len = 24) => { const t = lin(f, at, at + len); return t * t * t * (t * (6 * t - 15) + 10); };
/** An edge that is pushed: takes hold in the first sixth, is quick, lands long. The default of every edge. */
export const glide = (f: number, at: number, len = 18) => { const t = lin(f, at, at + len), k = 0.17, v = 1 / (k / 2 + (1 - k) / 3.4), a = (v * k) / 2; return t < k ? (v * t * t) / (2 * k) : a + (1 - a) * (1 - Math.pow(1 - (t - k) / (1 - k), 3.4)); };
/** Runs at one speed. For things on a track. */
export const even = (f: number, at: number, len = 30) => lin(f, at, at + len);
/** Runs at one speed and brakes: enters at full speed, stops softly. */
export const brake = (f: number, at: number, len = 30) => { const t = lin(f, at, at + len), k = 0.55, v = 1 / (k + (1 - k) / 2.2); return t < k ? v * t : v * k + (1 - v * k) * (1 - Math.pow(1 - (t - k) / (1 - k), 2.2)); };
/** Starts slowly and keeps its speed. */
export const start = (f: number, at: number, len = 30) => 1 - brake(at + len - (f - at), at, len);
export type Curve = "glide" | "soft" | "hand" | "even" | "brake" | "start" | "leave" | "cut";
export const CURVES: Record<Curve, (f: number, at: number, len?: number) => number> = { glide, soft, hand, even, brake, start, leave, cut: (f, at) => (f >= at ? 1 : 0) };
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const tint = (a: string, b: string, t: number) => "#" + hex(a).map((v, i) => Math.round(clamp(mix(v, hex(b)[i]!, t), 0, 255)).toString(16).padStart(2, "0")).join("");
const lum = (c: string) => { const [r, g, b] = hex(c).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!; };
/** WCAG contrast of two hex colours, 1 to 21. */
export const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** Steady, repeatable chance, 0 to 1. */
export const chance = (n: number, seed = 1) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
