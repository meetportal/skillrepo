import words from "../../../public/vo/96-english-instruction-manual/words.json";
import type { CaptionLine } from "../kits/assembly-manual-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1263;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const wEnd = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.end) * FPS);
};

export const COVER = { thanks: w(0), cold: w(4), sticker: w(7), required: w(8) };
export const WARN = { turn: w(9) - 16, l1: w(9), l2: w(12), l3: w(14), cross: w(14) + 2, sad: w(14) + 10 };
export const SKIP = { lift: w(15), peek: w(16), drop: w(19) - 14, again: w(20), go: w(21) + 6, done: w(24) - 4 };
export const SEP = { boards: [w(24) + 4, w(27), w(28)] as const, gaps: w(32) - 4, apart: w(34), tick: w(34) + 4 };
export const REC = { turn: w(35) - 16, tear: w(37), out: w(37) + 4, push: w(38) - 4, spare: w(40), gone: w(42) + 4, back: w(42) + 2, away: w(43) - 30 };
export const WARM = { turn: w(43) - 14, cell: w(46), slow: w(47) - 8, slowDur: 30, bored: w(50) - 10, sleep: w(50) + 10, full: w(54), tick: w(54) + 2 };
export const SEND = { turn: w(55) - 14, checks: [w(55) + 4, w(56), w(56) + 10] as const, reach: w(57) - 14, press: w(57), launch: w(58), listen: w(59) + 4 };
export const REPLY = { card: w(63) - 2, land: w(63) + 10, out: w(64) + 2 };
export const RIFFLE = { a: w(64) + 4, len: 16 };
export const END = { logo: w(68), unit: w(69), land: w(70), cheer: w(70) + 6, free: w(71), url: w(74), under: w(74) + 18, pay: [w(75), w(76), w(77), w(78)] as const, voiceEnd: wEnd(78) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number, number?][] = [
  [15, 18],
  [19, 23],
  [24, 28],
  [29, 32],
  [33, 34],
  [35, 37],
  [38, 39],
  [40, 42],
  [43, 46],
  [48, 50],
  [51, 54],
  [55, 56],
  [57, 58],
  [59, 63],
  [64, 67],
];

const ENDS: Record<number, number> = { 46: w(47) - 4, 23: w(24) - 4, 63: REPLY.out, 67: w(68) - 4, 58: w(59) - 3 };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? w(next[0]) - 3 : w(68) - 4);
  return caption(a, b, until);
});
