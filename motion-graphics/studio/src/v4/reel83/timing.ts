import words from "../../../public/vo/83-english-marble-jar/words.json";
import type { CaptionLine } from "../kits/marble-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1410;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const ends = (i: number) => Math.round((VO_AT + words[i]!.end) * FPS);

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const HEROES = [beat(w(6)), beat(w(7)), beat(w(8))] as const;
export const DEAR = beat(w(9)) - 1;
export const COLD = w(14) - 2;
export const SAME = w(20) - 1;
export const FINE = beat(w(22));
export const TREMBLE = w(31) - 2;
export const TICK = ends(35);
export const BURST = Math.round((TICK + 12) / 15) * 15;
export const TOSSED = w(41);
export const ROLL = w(48) - 1;
export const EDGE = w(50) + 6;
export const FIX = w(53) - 1;
export const LANDS = [FIX + 3, w(57) - 6, w(60)] as const;
export const DAYS = [w(61), w(63), w(67)] as const;
export const SHELF = w(69) - 1;
export const LOOK = w(78) - 1;
export const WROTE = w(82);
export const PLATE = beat(w(84));
export const TICKS = [w(87), w(89), w(91)] as const;
export const OFFER = { cut: w(92) - 2, start: w(92), url: w(95) - 4, only: w(96), once: w(99) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  { ...caption(0, 3, w(4) - 3, 0), words: words.slice(0, 4).map((x, i) => ({ text: x.text, at: i === 0 ? -9 : w(i) })) },
  caption(4, 5, HEROES[0]),
  caption(9, 13, COLD),
  caption(14, 17, w(18) - 3, COLD),
  caption(18, 19, SAME),
  caption(20, 21, FINE, SAME),
  caption(22, 23, w(24) - 3),
  caption(24, 26, w(27) - 3),
  caption(27, 30, TREMBLE),
  caption(31, 35, TICK + 2, TREMBLE),
  caption(36, 40, w(41) - 3),
  caption(41, 44, w(45) - 3),
  caption(45, 47, ROLL),
  caption(48, 52, FIX, ROLL),
  caption(53, 56, w(57) - 3, FIX),
  caption(57, 60, w(61) - 3),
  caption(61, 62, w(63) - 3),
  caption(63, 68, SHELF),
  caption(69, 72, w(73) - 3, SHELF),
  caption(73, 77, LOOK),
  caption(78, 80, w(81) - 3, LOOK),
  caption(81, 83, PLATE),
  caption(84, 87, w(88) - 3, PLATE),
  caption(88, 91, OFFER.cut),
];
