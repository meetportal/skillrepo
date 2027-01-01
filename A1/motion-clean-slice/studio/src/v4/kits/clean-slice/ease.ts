export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export type Curve = "soft" | "glide" | "hand" | "fall" | "even" | "cut" | "click" | "jam";
/** All take and give 0 to 1. */
export const CURVES: Record<Curve, (t: number) => number> = {
  /** quick arrival, long landing */
  soft: (t) => (1 - Math.pow(0.008, t)) / (1 - 0.008),
  /** takes hold, is quick, lands long: for large parts and the camera */
  glide: (t) => { const k = 0.16, v = 1 / (k / 2 + (1 - k) / 3.2), a = (v * k) / 2; return t < k ? (v * t * t) / (2 * k) : a + (1 - a) * (1 - Math.pow(1 - (t - k) / (1 - k), 3.2)); },
  /** rest to rest */
  hand: (t) => t * t * t * (t * (6 * t - 15) + 10),
  /** speeds up and is gone */
  fall: (t) => Math.pow(t, 2.4),
  even: (t) => t,
  cut: (t) => (t > 0 ? 1 : 0),
  /** pulled together: quicker and quicker, then dead still */
  click: (t) => Math.pow(t, 1.9),
  /** goes, sticks, slips, sticks: the end is where it is stuck */
  jam: (t) => { const s = (a: number, b: number) => CURVES.soft(clamp((t - a) / (b - a))); return 0.62 * s(0, 0.22) + 0.24 * s(0.4, 0.52) + 0.14 * s(0.72, 0.82); },
};
