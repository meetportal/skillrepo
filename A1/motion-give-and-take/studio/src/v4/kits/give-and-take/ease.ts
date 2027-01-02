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
/** Arrives 5 percent past, comes back, still. 7 to 12 frames, for something pushed that has weight. */
export const snap = (f: number, at: number, len = 9) => { const t = lin(f, at, at + len); return t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * Math.cos(t * Math.PI * 1.15); };
/** One speed. For a slow creep. */
export const even = (f: number, at: number, len = 60) => lin(f, at, at + len);
/** First hardly, then all at once, then a hard landing: wants it all. 20 to 34 frames. */
export const greedy = (f: number, at: number, len = 26) => { const t = lin(f, at, at + len), k = 0.62; return t < k ? 0.34 * Math.pow(t / k, 2.2) : 0.34 + 0.66 * (1 - Math.pow(1 - (t - k) / (1 - k), 2.6)); };
/** An attempt: pushes, holds for a moment, has to go back. Ends where it began; the key then changes nothing for good. 20 to 50 frames, a third of it at the top. */
export const tryIt = (f: number, at: number, len = 22) => { const t = lin(f, at, at + len); return t < 0.34 ? 1 - Math.pow(1 - t / 0.34, 3) : t < 0.66 ? 1 : 1 - hand(t, 0.66, 0.34); };
export type Curve = "glide" | "soft" | "hand" | "greedy" | "snap" | "even" | "leave" | "try" | "cut";
export const CURVES: Record<Curve, (f: number, at: number, len?: number) => number> = { glide, soft, hand, greedy, snap, even, leave, try: tryIt, cut: (f, at) => (f >= at ? 1 : 0) };
/** Steady, repeatable chance. */
export const chance = (n: number, seed = 1) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
