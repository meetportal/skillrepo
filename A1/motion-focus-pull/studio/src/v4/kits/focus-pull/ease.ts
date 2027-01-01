export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const lin = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
const jerk = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
const decay = (k: number, n: number) => (t: number) => (1 - Math.pow(k, t * n)) / (1 - Math.pow(k, n));
const glide = (t: number) => { const k = 0.16, v = 1 / (k / 2 + (1 - k) / 3.2), a = (v * k) / 2; return t < k ? (v * t * t) / (2 * k) : a + (1 - a) * (1 - Math.pow(1 - (t - k) / (1 - k), 3.2)); };
/** All curves run from 0 to 1 over t = 0 to 1. */
export const CURVES = {
  /** A focus ring turned by a hand: takes hold at once, arrives, goes a hair too far and sits. */
  pull: (t: number) => (t < 0.74 ? 1.025 * glide(t / 0.74) : mix(1.025, 1, jerk((t - 0.74) / 0.26))),
  /** Searches: goes clearly past, comes back. */
  hunt: (t: number) => (t < 0.5 ? 1.2 * jerk(t / 0.5) : t < 0.8 ? mix(1.2, 0.95, jerk((t - 0.5) / 0.3)) : mix(0.95, 1, jerk((t - 0.8) / 0.2))),
  /** Takes hold quickly, lands long. Camera and objects. */
  glide,
  /** Rest to rest, like a heavy head. */
  hand: jerk,
  /** Quick arrival, long landing. */
  soft: decay(0.71, 14),
  /** Starts slowly and goes through: for passing a word, leaving. */
  fall: (t: number) => Math.pow(t, 2.1),
  even: (t: number) => t,
  cut: (t: number) => (t > 0 ? 1 : 0),
} as const;
export type Curve = keyof typeof CURVES;
export const ease = (c: Curve | undefined, f: number, at: number, len: number, other: Curve) => {
  const k = c ?? other; if (!CURVES[k]) throw new Error(`no curve "${k}": there are ${Object.keys(CURVES).join(", ")}`);
  return k === "cut" ? (f >= at ? 1 : 0) : CURVES[k](clamp((f - at) / len));
};
/** Steady, repeatable chance. */
export const chance = (n: number, seed = 1) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
