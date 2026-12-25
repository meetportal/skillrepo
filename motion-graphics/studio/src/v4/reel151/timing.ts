import words from "../../../public/vo/151-english-poker-table/words.json";
import type { CaptionLine } from "../kits/poker-table-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1231;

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

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const HOOK = { stack: w(4), domain: w(6) };
export const PUSH = { hands: w(8) - 6, go: w(10), land: w(13) + 6, allin: w(12), cold: w(15) };
export const LIST = { move: w(17) - 4, whole: w(18), deal: w(20) - 4, flips: [w(20) + 4, w(20) + 10, w(21) + 8] as const };
export const CALL = { move: beat(w(22)), push: w(23), slam: w(24) + 6, turn: w(24) + 14, river: w(24) + 22 };
export const LOSE = { cut: w(25) - 6, flip: w(25), face: w(26) };
export const SWEEP = { cut: w(27) - 4, go: w(27), out: w(27) + 34 };
export const INVOICE = { cut: w(28) - 4, slide: w(28), stop: w(30) + 20 };
export const PROS = { cut: beat(w(31)), lift: w(34) };
export const STACKS = { land: [w(36), w(36) + 8, w(37) + 2] as const, plaques: [w(38), w(39) + 2, w(40)] as const, cold: w(43) };
export const BETS = { move: w(45) - 10, first: [w(46), w(46) + 5, w(46) + 10] as const, day: [w(48), w(49), w(51)] as const };
export const RAIL = { cut: w(52) - 4, never: w(55), safe: w(58) };
export const DEAL = { cut: beat(w(59)), slide: w(60) };
export const REPLY = { flip: w(61), face: w(62), push: w(63), pot: w(65) };
export const BRAND = { cut: w(66) - 4, logo: w(66), rows: [w(67), w(68), w(69)] as const, warm: w(69) + 4, safe: w(69) + 10 };
export const OFFER = { cut: w(70) - 6, free: w(70), url: w(73), under: w(73) + 18, pay: w(74), payEnd: wEnd(79) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 4], [5, 7], [8, 13], [14, 16], [17, 19], [20, 21], [22, 24], [25, 26], [27, 27], [28, 30], [31, 35], [36, 37], [38, 40], [41, 44], [45, 46], [47, 51], [52, 54], [55, 58], [59, 60], [63, 65], [66, 69],
];

const STARTS: Record<number, number> = { 0: 0, 63: REPLY.push + 24 };
const ENDS: Record<number, number> = { 60: REPLY.flip, 69: OFFER.cut };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? STARTS[next[0]] ?? w(next[0]) - 3 : OFFER.cut);
  return caption(a, b, until, STARTS[a] ?? w(a) - 3);
});
