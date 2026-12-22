import words from "../../../public/vo/69-english-lock-screen/words.json";
import type { CaptionLine, ClockKey, OfferTimes, PanelTimes } from "../kits/lock-screen-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1409;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const REWIND_ONE = w(0);
export const HOOK_OUT = { spam: w(0) + 10, second: w(0) + 14, first: w(0) + 18 };

export const ONE = {
  card: w(3) + 9,
  press: w(6),
  done: w(10) + 6,
  compact: w(11) - 10,
  reply: w(11) - 1,
  failed: w(15) - 2,
  failedAgain: w(17) - 2,
  spam: w(19) - 2,
};

export const SLEEP = w(22);
export const WAKE = beat(w(30));
export const IN_SPAM = w(33) - 2;

export const SOURCE = {
  cut: beat(w(35)),
  group: w(38),
  hero: w(41),
  touch: w(44) - 4,
  swipe: w(45) - 12,
};
export const SWIPED = SOURCE.swipe + 13;

export const REWIND_TWO = w(45);
export const NINE_AGAIN = w(48) + 4;

export const FIX = w(49) - 5;
export const PANEL: PanelTimes = {
  rows: [FIX - 2, FIX + 1, FIX + 4],
  healthy: [w(51), w(53), w(54)],
  warm: w(55),
  toggle: w(56) + 4,
  pace: w(58),
  safe: w(61),
};

export const TWO = {
  cut: beat(w(63)),
  press: w(66),
  done: w(66) + 10,
  compact: w(67) - 12,
  first: w(67) - 2,
  second: w(68) - 2,
  third: w(69) - 2,
};

export const PAID_CUT = beat(w(73));
export const PAID = w(76);
export const NOTE = w(77) + 1;
export const OFFER: OfferTimes = {
  grow: w(83) - 4,
  start: w(83) - 2,
  free: w(84) - 2,
  url: w(86),
  offer: w(87),
  tap: w(91) + 40,
};

export const CLOCK_ONE: ClockKey[] = [
  { at: -99, word: "Five" },
  { at: REWIND_ONE, word: "Nine", back: true },
  { at: w(11) - 4, word: "Ten" },
  { at: w(14), word: "Noon" },
  { at: w(17) - 2, word: "Two" },
  { at: w(19) - 2, word: "Five" },
];

export const CLOCK_REWIND: ClockKey[] = [
  { at: -99, word: "Five" },
  { at: REWIND_TWO + 3, word: "Two", back: true },
  { at: REWIND_TWO + 8, word: "Noon", back: true },
  { at: REWIND_TWO + 13, word: "Ten", back: true },
  { at: NINE_AGAIN - 2, word: "Nine", back: true },
];

export const CLOCK_TWO: ClockKey[] = [
  { at: -99, word: "Nine" },
  { at: TWO.first, word: "Ten" },
  { at: TWO.third, word: "Noon" },
];

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(4, 6, w(7) - 3),
  caption(7, 10, w(11) - 3),
  caption(11, 12, w(13) - 3),
  caption(13, 13, w(14) - 3),
  caption(14, 14, ONE.failed),
  caption(35, 39, w(40) - 3, SOURCE.cut),
  caption(40, 43, w(44) - 3),
  caption(44, 44, w(45) - 3),
  caption(45, 48, FIX),
  caption(49, 51, w(52) - 3),
  caption(52, 54, w(55) - 3),
  caption(55, 57, w(58) - 3),
  caption(58, 62, TWO.cut),
  caption(63, 64, w(65) - 3, TWO.cut),
  caption(65, 66, TWO.first),
  caption(73, 75, PAID - 2, PAID_CUT),
];
