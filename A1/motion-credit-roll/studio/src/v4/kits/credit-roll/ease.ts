export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const lin = (f: number, a: number, b: number) => (b <= a ? (f >= a ? 1 : 0) : clamp((f - a) / (b - a)));
/** Quick arrival, long landing. */
export const soft = (t: number) => (1 - Math.pow(0.71, clamp(t) * 14)) / (1 - Math.pow(0.71, 14));
/** Rest to rest, even on both sides. */
export const hand = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
const start = (k: number, p: number) => (t: number) => { const v = 1 / (k / 2 + (1 - k) / p), a = (v * k) / 2; return t < k ? (v * t * t) / (2 * k) : a + (1 - a) * (1 - Math.pow(1 - (t - k) / (1 - k), p)); };
/** Takes hold in the first sixth, is quick, lands long. */
export const glide = start(0.18, 3.2);
/** Lets go and gets quicker: what falls, or leaves. */
export const fall = (t: number) => Math.pow(clamp(t), 2.1);
/** Falls and is caught softly in the last quarter. */
export const land = (t: number) => { const a = 0.72, s = 2.2, e = 2.6, h = (a / s) / (a / s + (1 - a) / e); return t < a ? h * Math.pow(t / a, s) : h + (1 - h) * (1 - Math.pow(1 - (t - a) / (1 - a), e)); };
export type Curve = "glide" | "hand" | "soft" | "fall" | "land" | "even" | "cut";
export const CURVES: Record<Curve, (t: number) => number> = { glide, hand, soft, fall, land, even: (t) => t, cut: () => 1 };
export const ease = (c: Curve, f: number, at: number, len: number) => CURVES[c](lin(f, at, at + len));
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const tint = (a: string, b: string, t: number) => (t <= 0 ? a : t >= 1 ? b : "#" + hex(a).map((v, i) => Math.round(clamp(mix(v, hex(b)[i]!, t), 0, 255)).toString(16).padStart(2, "0")).join(""));
