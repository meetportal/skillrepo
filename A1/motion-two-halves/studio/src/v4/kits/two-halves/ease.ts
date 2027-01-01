export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const lin = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
const decay = (k: number, n: number) => (f: number, at: number, len = n) => (1 - Math.pow(k, clamp((f - at) / len) * n)) / (1 - Math.pow(k, n));
/** Quick arrival, long landing. */
export const soft = decay(0.71, 14);
/** Speeds up and is gone. */
export const leave = (f: number, at: number, len = 9) => Math.pow(lin(f, at, at + len), 2.6);
/** Rest to rest, slow at both ends: something heavy or something meant. */
export const hand = (f: number, at: number, len = 28) => { const t = lin(f, at, at + len); return t * t * t * (t * (6 * t - 15) + 10); };
/** The default. Something that is slid: takes hold in the first eighth, is quick, lands long. The default. */
export const glide = (f: number, at: number, len = 22) => { const t = lin(f, at, at + len), k = 0.16, v = 1 / (k / 2 + (1 - k) / 3.2), a = (v * k) / 2; return t < k ? (v * t * t) / (2 * k) : a + (1 - a) * (1 - Math.pow(1 - (t - k) / (1 - k), 3.2)); };
/** Into register: 5 percent past, back, still. Never longer than 9 frames. */
export const snap = (f: number, at: number, len = 7) => { const t = lin(f, at, at + len); return t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * Math.cos(t * Math.PI * 1.15); };
/** The border has weight: takes hold slowly, arrives, goes 3 percent too far and settles. For pushes and turns that mean it; 20 to 30 frames. */
export const heavy = (f: number, at: number, len = 24) => { const t = lin(f, at, at + len); if (t >= 1) return 1; const u = clamp(t / 0.68), a = u * u * u * (u * (6 * u - 15) + 10); return t < 0.68 ? a * 1.03 : 1 + 0.03 * (1 - hand(t, 0.68, 0.32)); };
/** Nothing bends it: one speed. For a border that creeps. */
export const even = (f: number, at: number, len = 60) => lin(f, at, at + len);
export type Curve = "heavy" | "even" | "glide" | "soft" | "hand" | "leave" | "snap" | "cut";
export const CURVES: Record<Curve, (f: number, at: number, len?: number) => number> = { heavy, even, glide, soft, hand, leave, snap, cut: (f, at) => (f >= at ? 1 : 0) };
/** Steady, repeatable chance. */
export const chance = (n: number, seed = 1) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
