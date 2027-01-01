import { Curve } from "./ease";
import { Body, Cut, Move } from "./film";

/** Cuts for n even strips between two heights (0 top of capitals, 1 base line): cuts: strips(4) */
export const strips = (n: number, from = 0, to = 1, angle?: number): Cut[] => Array.from({ length: n - 1 }, (_, i) => ({ at: from + ((to - from) * (i + 1)) / n, ...(angle !== undefined ? { angle } : {}) }));
/** Offsets that fan n strips out by even steps: along: fan(4, 90) */
export const fan = (n: number, step: number) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step);
/** Offsets that alternate: along: zigzag(4, 120) */
export const zigzag = (n: number, by: number) => Array.from({ length: n }, (_, i) => (i % 2 ? -by : by));

/** One word pushes out another, strip by strip, like trains on parallel tracks. Both need the same size, x, y and cuts.
 *  const t = trade({ at: 60, n: 2 }); bodies: [{ id: "a", ..., ...t.out }, { id: "b", ..., ...t.in }]
 *  `ats`: a frame for each strip instead of `step`: half of one word stands on half of the other in between. */
export const trade = (o: { at: number; n: number; len?: number; step?: number; ats?: number[]; dist?: number; dir?: number[]; curve?: Curve }): { out: Pick<Body, "moves" | "out">; in: Pick<Body, "in" | "start" | "moves"> } => {
  const len = o.len ?? 12, d = o.dist ?? 1300, c = o.curve ?? "glide", when = (k: number) => o.ats?.[k] ?? o.at + k * (o.step ?? 3), dir = (k: number) => o.dir?.[k] ?? (k % 2 ? -1 : 1), ks = Array.from({ length: o.n }, (_, k) => k);
  const last = Math.max(...ks.map(when)) + len;
  return {
    out: { out: last + 1, moves: ks.map((k): Move => ({ at: when(k), len, curve: c, part: k, along: dir(k) * d, sound: "slide" })) },
    in: { in: Math.min(...ks.map(when)), start: { along: ks.map((k) => -dir(k) * d) }, moves: ks.map((k): Move => ({ at: when(k), len, curve: c, part: k, along: 0 })) },
  };
};
