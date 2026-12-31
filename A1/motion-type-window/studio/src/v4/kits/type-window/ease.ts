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
/** The curve of a hand that moves a sheet: takes hold in the first eighth, is quick, lands long. For poses and the camera. */
export const glide = (f: number, at: number, len = 22) => { const t = lin(f, at, at + len), k = 0.16, v = 1 / (k / 2 + (1 - k) / 3.2), a = (v * k) / 2; return t < k ? (v * t * t) / (2 * k) : a + (1 - a) * (1 - Math.pow(1 - (t - k) / (1 - k), 3.2)); };
/** Falls: slow start, no landing curve. */
export const fall = (f: number, at: number, len = 14) => Math.pow(lin(f, at, at + len), 2.1);
/** A heavy sheet that slides home: 5 percent too far, then lies still. */
export const settle = (f: number, at: number, len = 18) => { const t = lin(f, at, at + len), k = 1.28, u = t - 1; return 1 + (k + 1) * u * u * u + k * u * u; };
/** The view through a letter: almost unseen at first, quick in the middle, lands on the next picture. */
export const push = (f: number, at: number, len = 30) => { const t = Math.pow(lin(f, at, at + len), 1.25); return t * t * t * (t * (6 * t - 15) + 10); };
export type Curve = "settle" | "push" | "line" | "glide" | "soft" | "hand" | "fall" | "cut";
export const CURVES: Record<Curve, (f: number, at: number, len?: number) => number> = { settle, push, line: (f, at, len = 24) => lin(f, at, at + len), glide, soft, hand, fall, cut: (f, at) => (f >= at ? 1 : 0) };
/** Steady, repeatable chance. */
export const chance = (n: number, seed = 1) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const tint = (a: string, b: string, t: number) => "#" + hex(a).map((v, i) => Math.round(clamp(mix(v, hex(b)[i]!, t), 0, 255)).toString(16).padStart(2, "0")).join("");

const lum = (c: string) => { const [r, g, b] = hex(c).map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!; };
const lab = (c: string) => { const [r, g, b] = hex(c).map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }) as [number, number, number]; const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116); const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
/** How far two colours are apart for the eye, hue counted (Lab). 25 is clear, 60 strong. */
export const distance = (a: string, b: string) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]!));
/** Contrast of two flat colours, 1 to 21. */
export const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
