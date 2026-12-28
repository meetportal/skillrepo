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
  const t = lin(f, a, b);
  return t * t * t * (t * (6 * t - 15) + 10);
};
/** Weight: one overshoot of 5 percent, then rest. Objects only, never words. */
export const land = (f: number, at: number, len = 12) => {
  const t = clamp((f - at) / len);
  return t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) + 0.115 * Math.sin(Math.PI * t) * t;
};
/** Press: three frames down, three up. Returns the scale. */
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
