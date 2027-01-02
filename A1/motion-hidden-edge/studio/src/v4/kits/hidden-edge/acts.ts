import type { Move, Word } from "./film";
import type { Curve } from "./ease";
import { setWord } from "./type";

/** Acts give moves for one word: moves: [...rise(4), ...duck(60)]. `at` is the frame on which they begin; each says when it is done. */
type O = Partial<Omit<Move, "at">>;
/** Over the edge and stands. 10 frames, in place to the eye after 6. */
export const rise = (at: number, o: O = {}): Move[] => [{ at, len: 10, up: 1, ...o }];
/** The letters one after another. */
export const letters = (at: number, o: O = {}): Move[] => [{ at, len: 10, step: 3, up: 1, ...o }];
/** Looks over the edge: only the tops (up, 0.34). Under a second, then something must follow. */
export const peek = (at: number, up = 0.34, o: O = {}): Move[] => [{ at, len: 9, up, curve: "land", ...o }];
/** Gone in no time: 5 frames. */
export const duck = (at: number, o: O = {}): Move[] => [{ at, len: 5, up: -0.04, curve: "soft", ...o }];
/** Goes down without haste: 18 frames. */
export const sink = (at: number, o: O = {}): Move[] => [{ at, len: 18, up: -0.04, curve: "glide", ...o }];
/** Lifted with effort, in three pulls; stops where `up` says. 34 frames. */
export const heave = (at: number, up = 1, o: O = {}): Move[] => [{ at, len: 34, up, curve: "heave", ...o }];
/** In equal steps with a rest in each: a little every day. `every` frames from step to step. */
export const steps = (at: number, n = 4, o: O & { every?: number; to?: number; start?: number } = {}): Move[] => { const { every = 14, to = 1, start = 0, ...r } = o; return Array.from({ length: n }, (_, i) => ({ at: at + i * every, len: 7, up: start + ((to - start) * (i + 1)) / n, ...r })); };
/** A tall word: first its half, a look round, then the rest. */
export const twoSteps = (at: number, o: O & { half?: number; wait?: number } = {}): Move[] => { const { half = 0.5, wait = 16, ...r } = o; return [{ at, len: 9, up: half, ...r }, { at: at + 9 + wait, len: 11, up: 1, ...r }]; };
/** Nearly: heaved up to `top`, hangs there for `hang` frames, slips a little, falls. */
export const nearly = (at: number, o: O & { top?: number; hang?: number } = {}): Move[] => { const { top = 0.9, hang = 12, ...r } = o; return [{ at, len: 30, up: top, curve: "heave", ...r }, { at: at + 30 + hang, len: 6, up: top - 0.07, curve: "soft", sound: false, ...r }, { at: at + 36 + hang, len: 8, up: -0.3, curve: "fall", ...r }]; };
/** Comes from outside the picture and stands on the edge. The word needs start: { up: 1, lift: 1600 }. Contact at + len. */
export const dropIn = (at: number, o: O = {}): Move[] => [{ at, len: 11, lift: 0, curve: "fall", ...o }];
/** Jumps a little and is swallowed by the edge; gone after 20 frames. */
export const swallowed = (at: number, o: O & { hop?: number } = {}): Move[] => { const { hop = 60, ...r } = o; return [{ at, len: 8, lift: hop, curve: "toss", sound: false, ...r }, { at: at + 8, len: 12, lift: 0, up: -0.1, curve: "fall", ...r }]; };
/** A short jump on the spot, 12 frames. */
export const jump = (at: number, by = 40, o: O = {}): Move[] => [{ at, len: 6, lift: by, curve: "toss", sound: false, ...o }, { at: at + 6, len: 6, lift: 0, curve: "fall", ...o }];
/** A nod: sinks by a few percent and stands again. */
export const nod = (at: number, by = 0.12, o: O = {}): Move[] => [{ at, len: 5, up: 1 - by, curve: "soft", sound: false, ...o }, { at: at + 5, len: 7, up: 1, sound: false, ...o }];
/** Slides along the edge: `x` px from its place. With curve "slip" it slides off a tilted edge. */
export const slide = (at: number, x: number, o: O = {}): Move[] => [{ at, len: 24, x, curve: "glide", ...o }];
/** One letter rolls along the edge by `x` px on its true outline. */
export const rollTo = (at: number, part: string | number[], x: number, o: O = {}): Move[] => [{ at, len: 40, part, x, roll: true, curve: "even", ...o }];
/** Falls behind the edge or into a hole: the letter or word goes down by its whole height and more. */
export const fallIn = (at: number, o: O = {}): Move[] => [{ at, len: 9, up: -0.3, curve: "fall", ...o }];

/** A row of words on one edge, with even gaps: the skyline. `x` is where the ink of the first begins; `centre: true` puts the row in the middle. ids are `id` + index. */
export const row = (says: string[], o: { id: string; size: number; face: string; gap?: number; x?: number; centre?: boolean } & Partial<Omit<Word, "say" | "align">>): Word[] => {
  const { gap = o.size * 0.3, x: x0 = 70, centre, ...rest } = o, wide = says.map((s) => { const g = setWord(s, o.face, o.size, { track: o.track, align: "l" }); return g.x1 - g.x0; });
  let x = centre ? 540 - (wide.reduce((a, b) => a + b, 0) + gap * (says.length - 1)) / 2 : x0;
  return says.map((say, i) => { const w: Word = { ...rest, id: `${o.id}${i}`, say, x, align: "l", size: o.size }; x += wide[i]! + gap; return w; });
};
/** Gives each word of a row its moves: each(row, (i) => rise(10 + 3 * i)). Call it once with all acts of the row. */
export const each = (words: Word[], moves: (i: number, w: Word) => Move[]): Word[] => words.map((w, i) => ({ ...w, moves: [...(w.moves ?? []), ...moves(i, w)] }));
/** Talk in the row: word i bobs between `low` and `high` from `at` to `to`. Never two at once, no even beat. */
export const chatter = (i: number, at: number, to: number, o: { low?: number; high?: number; curve?: Curve } = {}): Move[] => {
  const { low = 0.55, high = 1 } = o, out: Move[] = []; let f = at + ((i * 5) % 11), n = i;
  while (f + 8 <= to) { const d = [9, 12, 8, 14][n % 4]!; out.push({ at: f, len: 7, up: n % 2 ? high - 0.06 * (n % 3) : low + 0.1 * (n % 3), curve: o.curve ?? "soft", sound: false }); f += d; n++; }
  return out;
};
