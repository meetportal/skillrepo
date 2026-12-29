import { clamp, lin } from "../gradient-flow/ease";
export * from "../gradient-flow/ease";

/** A damped spring that is exactly at rest after `len` frames. `over` is the overshoot as a share of the way. */
export const spring = (f: number, at: number, len: number, over = 0.02) => {
  const t = clamp((f - at) / len);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const l = Math.log(1 / Math.max(over, 0.0001)), z = l / Math.hypot(Math.PI, l);
  const a = 7, b = (a / z) * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-a * t) * (Math.cos(b * t) + (a / b) * Math.sin(b * t));
};
/** The one curve of the form. It leaves from rest, is there after about half of `len`, goes 2 percent past and settles. */
export const move = (f: number, at: number, len = 18) => spring(f, at, len, 0.02);
/** The same without overshoot, for things as wide as the frame. */
export const settle = (f: number, at: number, len = 22) => spring(f, at, len, 0.0005);
/** How far a control is pushed in, 0 to 1. Contact is on `at`: three frames down, `hold`, then eight frames up that swing 12 percent past zero. */
export const pressed = (f: number, at: number, hold = 2) => {
  if (f <= at) return Math.pow(lin(f, at - 3, at), 1.6);
  return f <= at + hold ? 1 : 1 - spring(f, at + hold, 11, 0.12);
};
/** The control says no: a sideways shake in pixels that starts on `at` and has died after 24 frames. Add it to the x of the form. A list of frames makes several knocks. */
export const refuse = (f: number, at: number | number[], px = 26): number =>
  Array.isArray(at) ? at.reduce((x, a) => x + refuse(f, a, px), 0) : f < at || f > at + 26 ? 0 : px * Math.sin((f - at - 2) * 0.62) * Math.exp(-Math.max(0, f - at - 2) / 6.5) * lin(f, at + 1, at + 4);
/** A wheel: takes hold in the first fifth, runs, and lets the last value glide in. */
export const roll = (f: number, at: number, len = 26) => {
  const t = clamp((f - at) / len), k = 0.2;
  const v = 2 / (k + 1); // speed ramps up until k, then falls as a cube
  const area = (k * v) / 2, tail = 1 - area;
  return t < k ? (v * t * t) / (2 * k) : area + tail * (1 - Math.pow(1 - (t - k) / (1 - k), 3.2));
};
/** A switch knob: ten frames, no overshoot past the track. */
export const knob = (f: number, at: number, len = 10) => spring(f, at, len, 0.0005);
/** Steady, repeatable chance for typing and small variation. */
export const chance = (n: number, seed = 1) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
