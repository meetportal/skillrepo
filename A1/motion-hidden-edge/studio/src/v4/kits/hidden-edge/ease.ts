export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export type Curve = "land" | "fall" | "glide" | "even" | "heave" | "slip" | "hop" | "soft" | "cut" | "toss";
const glide = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
/** All take 0 to 1 and end on 1. */
export const CURVES: Record<Curve, (t: number) => number> = {
  /** quick over the edge, dead still at the end: the arrival of a word */
  land: (t) => 1 - Math.pow(1 - t, 3.4),
  /** weight: quicker and quicker, stops hard; down, or gone */
  fall: (t) => t * t,
  /** rest to rest: edges, camera, long ways */
  glide,
  even: (t) => t,
  /** three pulls, each shorter, with a breath between: something heavy is lifted */
  heave: (t) => 0.5 * glide(clamp(t / 0.3)) + 0.3 * glide(clamp((t - 0.38) / 0.26)) + 0.2 * glide(clamp((t - 0.74) / 0.26)),
  /** holds, lets go, is gone: sliding off a tilted edge */
  slip: (t) => Math.pow(t, 3.2),
  /** 6 percent too high, then down on the edge: small light words */
  hop: (t) => (t < 0.62 ? 1.06 * Math.sin((t / 0.62) * Math.PI / 2) : 1 + 0.06 * (1 - Math.pow((t - 0.62) / 0.38, 2))),
  /** slow end, for leaning and for small corrections */
  soft: (t) => 1 - Math.pow(1 - t, 2.2),
  /** thrown up: quick away, slow at the top (the other half is `fall`) */
  toss: (t) => 1 - (1 - t) * (1 - t),
  cut: (t) => (t > 0 ? 1 : 0),
};
