import { clamp, hand, leave, lin, mix, soft } from "../gradient-flow/ease";

/** What a letter does. dx, dy in px, rot in degrees round its foot (px, py move that pivot, 0 to 1 of the ink box), s is always uniform. */
export type Act = { dx?: number; dy?: number; rot?: number; s?: number; o?: number; px?: number; py?: number };
/** Several acts on one letter. */
export const both = (...a: (Act | undefined)[]): Act => a.reduce<Act>((m, q) => (q ? { dx: (m.dx ?? 0) + (q.dx ?? 0), dy: (m.dy ?? 0) + (q.dy ?? 0), rot: (m.rot ?? 0) + (q.rot ?? 0), s: (m.s ?? 1) * (q.s ?? 1), o: (m.o ?? 1) * (q.o ?? 1), px: q.px ?? m.px, py: q.py ?? m.py } : m), {});

/** Goes up quickly, comes back quickly, rests. 0 to 1 to 0, for `per` (swell in weight, width, size) or any act. */
export const swell = (f: number, at: number, len = 16, hold = 0) => soft(f, at, len * 0.6) * (1 - hand(f, at + len * 0.6 + hold, at + len * 1.3 + hold));
/** Leaves its place for good: bends forward, then runs. dist in px, negative to the left. */
export const leaveRow = (f: number, at: number, dist: number, len = 14): Act => ({ rot: Math.sign(dist) * 7 * soft(f, at - 5, 6), dx: dist * leave(f, at, len) });
/** Comes in late from dist px away and stops short, upright. */
export const arrive = (f: number, at: number, dist: number, len = 14): Act => {
  const t = soft(f, at, len);
  return { dx: dist * (1 - t), rot: -Math.sign(dist) * 7 * (1 - hand(f, at + len * 0.35, at + len)), o: f < at ? 0 : 1 };
};
/** Impatience: taps with its toe `n` times from `at`, every `every` frames, then stands still. */
export const wait = (f: number, at: number, n = 3, every = 9, deg = 5): Act => {
  const k = (f - at) / every;
  if (k < 0 || k >= n) return {};
  const t = k % 1;
  return { rot: -deg * (t < 0.45 ? Math.sin((t / 0.45) * Math.PI * 0.5) : t < 0.6 ? 1 - (t - 0.45) / 0.15 : 0), px: 0 };
};
/** Leans on its neighbour by deg and stays. px 1: pivot on the right foot when it leans right. */
export const lean = (f: number, at: number, deg: number, len = 12, until = Infinity): Act => ({ rot: deg * soft(f, at, len) * (1 - soft(f, until, len)), px: deg > 0 ? 1 : 0 });
/** Ducks below its line by dist px until `until`. Use `floor` on the Word to hide what is under the baseline. */
export const duck = (f: number, at: number, until: number, dist: number, len = 8): Act => ({ dy: dist * (soft(f, at, len) - soft(f, until, len + 3)) });
/** Drops by dist px with gravity, one small bounce, rests. From above with a negative start: fall(f, at, 900) plus dy -900. Contact is at `fallHit`. */
export const fall = (f: number, at: number, dist: number, o: { g?: number; rot?: number; bounce?: number } = {}): Act => {
  const g = o.g ?? 2.6, hit = Math.sqrt((2 * dist) / g), t = f - at;
  if (t <= 0) return {};
  if (t < hit) return { dy: (g * t * t) / 2, rot: (o.rot ?? 0) * (t / hit) ** 2 };
  const b = (o.bounce ?? 0.04) * dist, T = 2 * Math.sqrt((2 * b) / g) || 1, q = clamp((t - hit) / T);
  return { dy: dist - 4 * b * q * (1 - q), rot: o.rot ?? 0 };
};
/** The frame on which `fall` touches down: put the sound here. */
export const fallHit = (at: number, dist: number, g = 2.6) => Math.round(at + Math.sqrt((2 * dist) / g));
/** One hop of `high` px and `dx` px along; crouches first, lands on at + len. */
export const hop = (f: number, at: number, len = 10, high = 120, dx = 0): Act => {
  const t = lin(f, at, at + len);
  return { dy: -4 * high * t * (1 - t), dx: dx * t };
};
/** Pushed by something: moves dist px at once and settles there, or comes back when `back` is a frame. */
export const nudge = (f: number, at: number, dist: number, back = Infinity): Act => ({ dx: dist * (soft(f, at, 9) - soft(f, back, 12)) });
/** Tips over round its foot to deg with gravity and one tiny rebound, then lies. */
export const topple = (f: number, at: number, deg = 90, len = 13): Act => {
  const t = lin(f, at, at + len), b = lin(f, at + len, at + len + 7);
  return { rot: deg * (t < 1 ? t * t * t : 1 - 0.035 * 4 * b * (1 - b)), px: deg > 0 ? 1 : 0 };
};
export const between = mix;
/** Comes down from `high` px above and lands on its line at `fallHit(at, high)`. */
export const drop = (f: number, at: number, high: number, o: { g?: number; rot?: number; bounce?: number } = {}): Act => {
  const a = fall(f, at, high, { ...o, rot: 0 });
  return { dy: (a.dy ?? 0) - high, rot: (o.rot ?? 0) * (1 - lin(f, at, fallHit(at, high, o.g))), o: f < at ? 0 : 1 };
};
/** A row that leaves like coupled carriages: the first letter of the direction pulls, each next one follows `step` frames later. n: letters in the row; dist negative to the left. */
export const pullOut = (f: number, at: number, i: number, n: number, dist: number, step = 1.6, len = 12): Act => ({ dx: dist * leave(f, at + (dist > 0 ? n - 1 - i : i) * step, len) });
/** The same row coming in from `dist` px away and stopping, letter after letter, without touching. */
export const pullIn = (f: number, at: number, i: number, n: number, dist: number, step = 1.6, len = 14): Act => {
  const k = at + (dist > 0 ? i : n - 1 - i) * step;
  return { dx: dist * (1 - soft(f, k, len)), o: f < k ? 0 : 1 };
};
