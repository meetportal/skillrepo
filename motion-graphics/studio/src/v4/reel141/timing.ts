import words from "../../../public/vo/141-english-nutrition-label/words.json";
import type { CaptionLine } from "../kits/nutrition-label-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1365;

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

export const HOOK = { push: w(4) - 8, healthy: w(8), subject: w(10), copy: w(12) };
export const TURN = { at: beat(w(13)), dur: 34 };
export const INGR = { look: w(17), from: w(18), main: w(21), to: w(23), list: w(26), listEnd: wEnd(27), today: w(28) };
export const WARN = { pan: w(29) - 14, head: w(29), stamp: beat(w(32)), also: w(33), bars: [w(36), w(38), w(40)] as const };
export const SWAP = { pan: w(42) - 6, dur: 38, turn: w(46) - 16, turnDur: 30 };
export const FIX = { domains: [w(47) + 2, w(48) + 2, w(48) + 16] as const, warm: w(49), warmEnd: wEnd(51) + 50 };
export const SERVE = { pan: w(52) - 16, dots: w(53), dotsEnd: wEnd(56), main: w(57), strike: w(59), not: w(60) };
export const EFFECT = { pan: w(61) - 16, head: w(61), word: w(63) - 2, slips: [w(63) + 12, w(63) + 26, w(63) + 38] as const };
export const MAKER = { pan: w(64) - 18, logo: w(64), line: w(65), pills: [w(66), w(67) + 2, w(68)] as const };
export const OFFER = { turn: w(69) - 16, dur: 32, free: w(70) - 6, url: w(72), under: w(72) + 24, pay: w(73), payEnd: wEnd(78) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [caption(42, 45, SWAP.turn + 4)];
