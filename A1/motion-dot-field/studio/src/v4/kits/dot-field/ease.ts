export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const lin = (f: number, a: number, b: number) => clamp((f - a) / (b - a));

const decay = (k: number, n: number) => (f: number, at: number, len = n) => {
  const t = clamp((f - at) / len);
  return (1 - Math.pow(k, t * n)) / (1 - Math.pow(k, n));
};
/** Quick arrival, long landing: 0.71 of the distance is left after each frame. Words, pills, cards. */
export const soft = decay(0.71, 14);
/** The same curve over 22 frames. Camera, wipes, large cards. */
export const glide = decay(0.8, 22);
/** Speeds up and is gone. Exits, always shorter than the entry. */
export const leave = (f: number, at: number, len = 7) => Math.pow(lin(f, at, at + len), 3);
/** Starts and ends at rest. Hands, drags, camera moves with a start you should see. */
export const hand = (f: number, a: number, b: number) => {
  if (b < a) throw new Error(`hand(f, ${a}, ${b}): the second and third number are the frames of start and end, not start and length`);
  const t = lin(f, a, b);
  return t * t * t * (t * (6 * t - 15) + 10);
};
/** Weight: one overshoot of 5 percent, then rest. Objects only, never words. */
export const land = (f: number, at: number, len = 12) => {
  const t = clamp((f - at) / len);
  return t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) + 0.115 * Math.sin(Math.PI * t) * t;
};
/** Press: three frames down, four up. Returns the scale. */
export const press = (f: number, at: number, depth = 0.1) => 1 - depth * (f <= at ? lin(f, at - 3, at) : 1 - lin(f, at, at + 4));

export type Key = { at: number; v: number[]; len?: number; ease?: "glide" | "soft" | "hand" };
/** Values that move from key to key and rest in between. `at` is when the move starts, `len` how long it takes. */
export const track = (f: number, keys: Key[]): number[] => {
  let cur = keys[0]!.v;
  for (const k of keys.slice(1)) {
    if (f < k.at) break;
    const len = k.len ?? 22;
    const t = k.ease === "hand" ? hand(f, k.at, k.at + len) : k.ease === "soft" ? soft(f, k.at, len) : glide(f, k.at, len);
    cur = cur.map((c, i) => mix(c, k.v[i] ?? c, t));
  }
  return cur;
};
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
/** Steady, repeatable chance for typing and small variation. */
export const chance = (n: number, seed = 1) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
