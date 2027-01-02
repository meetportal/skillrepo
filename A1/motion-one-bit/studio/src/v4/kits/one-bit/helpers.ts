import type { PoseKey } from "./types";

type Slope = { w: number; h: number; x?: number; y?: number };
/** Place of a ball of radius r on a slope, share 0 foot to 1 top, as x and y of its foot point (what a ball takes). */
export const onSlope = (s: Slope, share: number, r: number) => {
  const g = Math.sign(s.w), q = Math.abs(s.w), a = Math.atan2(s.h, q), u = -q / 2 + q * share;
  return { x: (s.x ?? 0) + g * (u - Math.sin(a) * r), y: (s.y ?? 0) + s.h * share + Math.cos(a) * r - r };
};
/** Up a slope, slower and slower, a moment of hope, and back down quicker and quicker. Returns keys for `move`; the last frame is at + up + hang + down. */
export const tryAndFall = (s: Slope, r: number, o: { at: number; up?: number; hang?: number; down?: number; from?: number; to: number }): PoseKey[] => [
  { at: o.at, ...onSlope(s, o.from ?? 0, r) },
  { at: o.at, len: o.up ?? 24, ...onSlope(s, o.to, r), curve: "rise" },
  { at: o.at + (o.up ?? 24) + (o.hang ?? 4), len: o.down ?? 18, ...onSlope(s, o.from ?? 0, r), curve: "fall" },
];
/** A thing falls to y and jumps n times, each lower. dx: px to the side with each jump. */
export const bounce = (at: number, o: { x: number; y?: number; dx?: number; height: number; n?: number; len?: number }): PoseKey[] => {
  const out: PoseKey[] = []; let f = at, h = o.height, len = o.len ?? 16, x = o.x;
  out.push({ at: f, len, y: o.y ?? 0, curve: "fall" }); f += len;
  for (let i = 0; i < (o.n ?? 2); i++) { h *= 0.28; len = Math.max(4, Math.round(len * 1.05 * (i ? 0.55 : 0.9))); x += o.dx ?? 0; out.push({ at: f, len, x, arc: h, curve: "even" }); f += len; }
  return out;
};
/** The frame a list of keys has ended. */
export const endOf = (keys: PoseKey[]) => Math.max(...keys.map((k) => k.at + (k.len ?? 0)));
