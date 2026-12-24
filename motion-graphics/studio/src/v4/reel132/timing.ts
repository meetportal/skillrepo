import words from "../../../public/vo/132-english-heist-plan/words.json";
import type { CaptionLine } from "../kits/heist-plan-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1351;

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

export const HOOK = { circle: 4, job: w(3), wide: w(4) + 2, inbox: w(8), guard: w(10), filter: w(13) };
export const PLAN_A = { cut: beat(w(15)), title: w(15), lines: [beat(w(15)) + 3, beat(w(15)) + 9, beat(w(15)) + 15] as const, wide: w(17) - 4, arrows: w(17), walk: w(18), rush: w(23), push: w(25), main: w(27) };
export const ALARM = { at: w(29), retreat: w(29) + 16 };
export const KNOWN = { cut: w(30), land: w(30) + 4, circle: w(34), stamp: w(36) };
export const INVOICE = { cut: w(37) - 2, slide: w(37), zap: w(40), stamp: w(42) };
export const PLAN_B = { cut: beat(w(43)), title: w(43), lines: [beat(w(43)) + 2, beat(w(43)) + 7, beat(w(43)) + 12, beat(w(43)) + 17, beat(w(43)) + 22] as const, deal: [w(45), w(45) + 10, w(45) + 20] as const, move: w(45) - 8, names: [w(48), w(49), w(50)] as const };
export const ROUTE = { cut: beat(w(51)), draw: beat(w(51)) + 2, go: [w(51) + 4, w(54) - 2, w(57) + 4] as const, travel: 52, tally: w(58), days: [w(59), w(61), w(62), w(63)] as const };
export const USED = { cut: beat(w(64)), calm: w(67), visor: w(67) + 4, tick: w(69) };
export const CAR = { cut: beat(w(70)), note: [w(71), w(73), w(75)] as const, tick: w(76) };
export const IN = { cut: beat(w(77)), open: w(78), enter: w(79) };
export const REPLY = { at: w(80), stamp: w(81) };
export const BRAND = { cut: beat(w(82)), logo: w(82), rows: [w(83), w(85), w(86)] as const, warm: w(85) + 6, limit: w(86) + 4 };
export const OFFER = { cut: w(87) - 4, free: w(87), url: w(90), under: w(90) + 18, pay: w(91), payEnd: wEnd(96) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 3], [4, 8], [9, 14], [17, 22], [23, 24], [25, 28], [29, 29], [30, 33], [34, 36], [37, 39], [40, 42],
  [45, 47], [48, 50], [51, 57], [58, 61], [62, 63], [64, 69], [70, 72], [73, 76], [77, 79], [80, 81], [82, 83], [84, 86],
];

const STARTS: Record<number, number> = { 0: 0, 17: PLAN_A.wide + 2, 30: KNOWN.cut, 45: PLAN_B.move, 51: ROUTE.cut, 64: USED.cut, 70: CAR.cut, 77: IN.cut, 82: BRAND.cut };
const ENDS: Record<number, number> = { 14: PLAN_A.cut, 29: KNOWN.cut, 42: PLAN_B.cut, 86: OFFER.cut };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? STARTS[next[0]] ?? w(next[0]) - 3 : OFFER.cut);
  return caption(a, b, until, STARTS[a] ?? w(a) - 3);
});
