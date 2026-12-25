import words from "../../../public/vo/93-english-shell-game/words.json";
import type { CaptionLine, Swap } from "../kits/street-shell-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1299;

const word = (i: number) => {
  const found = words[i];
  if (!found) throw new Error(`no word ${i}`);
  return found;
};

export const w = (i: number) => Math.round((VO_AT + word(i).start) * FPS);
export const wEnd = (i: number) => Math.round((VO_AT + word(i).end) * FPS);

export const HOOK = { drop: w(5), lift: w(6), label: w(9), down: w(10) - 9 };

const G = w(10) + 1;
const F1 = w(18);
const F2 = w(19);
export const SHUFFLE: Swap[] = [
  { a: 0, b: 1, at: G, dur: 22 },
  { a: 1, b: 2, at: G + 25, dur: 22 },
  { a: 0, b: 2, at: G + 50, dur: 20 },
  { a: 0, b: 1, at: G + 72, dur: 15 },
  { a: 1, b: 2, at: F1, dur: 11 },
  { a: 0, b: 1, at: F1 + 12, dur: 10 },
  { a: 0, b: 2, at: F1 + 23, dur: 10 },
  { a: 1, b: 2, at: F2, dur: 8 },
  { a: 0, b: 1, at: F2 + 9, dur: 8 },
  { a: 0, b: 2, at: F2 + 18, dur: 7 },
  { a: 1, b: 2, at: F2 + 26, dur: 7 },
  { a: 0, b: 1, at: F2 + 34, dur: 6 },
];
export const FAST = { f1: F1, f2: F2, stop: w(20) };

export const SPAM = { lift: w(25), cut: w(27), open: w(27) + 3, sorry: w(28), close: w(29) - 12 };
export const TRICK = { cut: w(29), liftL: w(33), liftR: w(34), flipL: w(34), flipR: w(34) + 12, glint: w(36), out: w(37) + 8 };
export const SAFE = { grip: w(38) - 12, lift: w(41), carry: w(41) + 10, land: w(46) + 4, lower: w(46) + 14, release: w(48), dome: w(48) + 6, domeLand: w(48) + 22, plaque: w(48) + 24 };
export const PLAY = { cut: w(50), slides: [w(50) - 14, w(50) - 4, w(51) + 2] as const, warm: [w(55), w(56), w(57)] as const, glow: w(58), swap: w(59) - 8 };
export const SLOW: Swap[] = [{ a: 0, b: 1, at: PLAY.swap, dur: 46 }];
export const REPLY = {
  regrip: PLAY.swap + 47,
  lift1: w(61) + 4,
  card1: w(61) + 12,
  down1: w(65) - 6,
  lift2: w(65) + 4,
  card2: w(65) + 12,
  down2: w(69) - 6,
};
export const END = { front: w(69), plate: w(69) + 10, cta: w(73), url: w(76), pay: w(77), brand: w(73) + 14 };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(0, 5, w(6) - 3, 0),
  caption(6, 7, w(9) - 1),
  caption(10, 17, w(18) - 2),
  caption(18, 18, w(19) - 2),
  caption(19, 19, w(20) - 3),
  caption(20, 24, w(25) - 3),
  caption(25, 28, w(29) - 3),
  caption(29, 31, w(32) - 3),
  caption(32, 37, w(38) - 3),
  caption(38, 45, w(46) - 3),
  caption(46, 49, w(50) - 3),
  caption(50, 54, w(55) - 3),
  caption(55, 60, w(61) - 3),
  caption(61, 64, w(65) - 3),
  caption(65, 68, w(69) - 3),
  { ...caption(69, 72, w(73) - 4), y: 988 },
];
