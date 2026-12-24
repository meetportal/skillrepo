import words from "../../../public/vo/126-hinglish-snakes-ladders/words.json";
import type { CaptionLine } from "../kits/snakes-ladders-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1501;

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

export const HOOK = { flick: [w(1), w(3)] as const, glint: w(2) };
export const BOARD = { cut: beat(w(4)), token: w(5) };
export const LOOK = { at: w(10), inbox: w(11) + 4 };
export const DICE = { throw: w(15) - 8, land: w(17) + 2 };
export const RACE = { start: w(21), land: beat(w(25)) };
export const SNAP = { eye: w(25) + 14, open: w(26) - 12, hit: w(26) };
export const SLIDE = { cut: beat(w(27)), start: beat(w(27)) + 2, home: w(30) - 4 };
export const INVOICE = { cut: w(31) - 6, drop: w(31), home: w(35) - 4, stamp: w(35) + 4 };
export const SAME = { cut: w(35), token: w(39) - 4, card: w(39) + 6 };
export const ASK = { cut: beat(w(44)), shimmer: w(45) };
export const ONE = { cut: w(48), lit: w(48) + 4, drops: [w(50), w(50) + 8, w(50) + 16] as const, words: [w(54), w(55)] as const, climb: w(55) + 10, top: wEnd(55) + 2 };
export const TWO = { cut: beat(w(56)), lit: beat(w(56)) + 4, days: [w(57), w(58) + 6, w(60) + 4] as const, words: [w(57) + 4, w(60)] as const };
export const THREE = { cut: beat(w(61)), lit: beat(w(61)) + 4, day: w(62), words: [w(65), w(67), w(68)] as const };
export const MAIN = { cut: beat(w(69)), lift: w(73), land: w(75) + 6, safe: w(76) };
export const CLIMB = { cut: w(77), up: w(77) + 4, top: w(80), arrive: w(82) + 4 };
export const REPLY = { pop: beat(w(83)) };
export const BRAND = { cut: beat(w(86)), rows: [w(87), w(88) + 8, w(89)] as const, toggle: w(89) + 8, limit: w(90) - 2, logo: w(90) };
export const OFFER = { cut: beat(w(92)), free: beat(w(92)), start: w(94) - 4, url: w(95) + 4, pay: w(96), kare: w(98) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(0, 3, BOARD.cut, 0),
  caption(4, 9, w(10) - 3, BOARD.cut),
  caption(10, 13, w(14) - 3),
  caption(14, 16, w(17) - 3),
  caption(17, 23, w(24) - 3),
  caption(24, 26, w(27) - 3),
  caption(27, 29, w(30) - 3),
  caption(30, 34, w(35) - 3),
  caption(35, 38, w(39) - 3),
  caption(39, 43, w(44) - 3),
  caption(44, 47, w(48) - 3),
  caption(48, 49, w(50) - 3),
  caption(50, 53, w(54) - 3),
  caption(54, 55, w(56) - 3),
  caption(56, 57, w(58) - 3),
  caption(58, 60, w(61) - 3),
  caption(61, 64, w(65) - 3),
  caption(65, 68, w(69) - 3),
  caption(69, 71, w(72) - 3),
  caption(72, 76, w(77) - 3),
  caption(77, 78, w(79) - 3),
  caption(79, 82, REPLY.pop - 2),
  caption(86, 89, w(90) - 3, BRAND.cut),
  caption(90, 91, OFFER.cut),
];
