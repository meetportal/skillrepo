/** Share of the way covered `t` frames after the start. rate 0.71 = quick and soft, 0.8 = a longer glide. */
export const arrive = (f: number, start: number, rate = 0.71) => {
  const t = f - start;
  if (t <= 0) return 0;
  const v = 1 - Math.pow(rate, t);
  return v > 0.9985 ? 1 : v;
};
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Exits speed up. */
export const leave = (f: number, start: number, dur: number) => Math.pow(clamp((f - start) / dur), 3);
/** Rest to rest, for hands and cameras. */
export const glide = (f: number, a: number, b: number) => {
  const t = clamp((f - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** One press: down in three frames, back in four. */
export const press = (f: number, hit: number) => (f < hit - 3 || f > hit + 4 ? 0 : f <= hit ? (f - hit + 3) / 3 : 1 - (f - hit) / 4);
