export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const lin = (f: number, a: number, b: number) => (b <= a ? (f >= b ? 1 : 0) : clamp((f - a) / (b - a)));
/** Quick start, long landing, no overshoot. Single letters that make way, notes, flags. */
export const settle = (f: number, at: number, len = 12) => { const t = clamp((f - at) / len); return (1 - Math.pow(0.004, t)) / 0.996; };
/** Takes hold in the first quarter, lands long. Lines that part, words that close up, the camera. */
export const glide = (f: number, at: number, len = 20) => {
  const t = clamp((f - at) / len), k = 0.24, v = 1 / (k / 2 + (1 - k) / 3.4), a = (k * v) / 2;
  return t < k ? (v * t * t) / (2 * k) : a + (1 - a) * (1 - Math.pow(1 - (t - k) / (1 - k), 3.4));
};
/** Speeds up and is gone. */
export const leave = (f: number, at: number, len = 6) => Math.pow(lin(f, at, at + len), 2.4);
/** A hand on its way: starts from rest, slows down early to aim. */
export const reach = (f: number, a: number, b: number) => { const t = lin(f, a, b), u = 1 - Math.pow(1 - t, 1.7); return u * u * (3 - 2 * u); };
/** An even stroke with soft ends, for strokes and drags. */
export const stroke = (f: number, a: number, b: number) => { const t = lin(f, a, b); return mix(t, t * t * (3 - 2 * t), 0.7); };
/** Steady, repeatable chance. */
export const chance = (n: number, seed = 1) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Mix two flat colours, "#rrggbb" only. */
export const tint = (a: string, b: string, t: number) => {
  const p = rgb(a), q = rgb(b);
  return "#" + p.map((v, i) => Math.round(mix(v, q[i]!, clamp(t))).toString(16).padStart(2, "0")).join("");
};
export const contrast = (a: string, b: string) => {
  const l = (h: string) => { const [r, g, v] = rgb(h).map((c) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }); return 0.2126 * r! + 0.7152 * g! + 0.0722 * v!; };
  const [x, y] = [l(a), l(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
};
