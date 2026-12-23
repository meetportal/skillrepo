import words from "../../../public/vo/124-hinglish-marble-jar/words.json";
import type { CaptionLine } from "../kits/marble-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1396;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const PLACE = w(5) - 1;
export const RAIN = w(10);
export const CLOSE = w(14) - 1;
export const BURST = w(19) - 1;
export const AGAIN = beat(w(24));
export const NAMES = [beat(w(28)), beat(w(30)), beat(w(32))] as const;
export const SAME = w(35) - 1;
export const CRASH = beat(w(40));
export const ROLL = beat(w(41)) + 5;
export const GONE = w(42) - 2;
export const SPAM = w(43);
export const FRESH = w(47) - 1;
export const LANDS = [w(53), w(54), w(55)] as const;
export const OWN = [w(57), w(59), w(62) - 1] as const;
export const DAYS = [w(63) - 1, w(65) - 1, w(66)] as const;
export const HOME = w(69) - 1;
export const FLICK = w(78) - 1;
export const HIT = beat(w(81));
export const LOOK = w(82) - 1;
export const WROTE = w(85);
export const SIGN = w(86) - 1;
export const NAME = w(90);
export const OFFER = { cut: w(92) - 2, start: w(92), karo: w(94), url: w(95) + 4, paise: w(96), jab: w(98) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  { ...caption(0, 1, w(2) - 3, 0), words: words.slice(0, 2).map((x, i) => ({ text: x.text, at: i === 0 ? -9 : w(i) })) },
  caption(2, 4, PLACE),
  caption(5, 9, w(10) - 3, PLACE),
  caption(10, 13, CLOSE),
  caption(14, 16, w(17) - 2, CLOSE),
  caption(17, 19, w(20) - 3),
  caption(20, 22, w(23) - 3),
  caption(23, 27, w(28) - 3),
  caption(35, 39, CRASH, SAME),
  caption(40, 41, GONE),
  caption(42, 42, w(43) - 3, GONE),
  caption(43, 46, FRESH),
  caption(47, 49, w(50) - 2, FRESH),
  caption(50, 52, w(53) - 2),
  caption(53, 57, w(58) - 3),
  caption(58, 62, DAYS[0]),
  caption(63, 65, w(66) - 3, DAYS[0]),
  caption(66, 68, HOME),
  caption(69, 73, w(74) - 3, HOME),
  caption(74, 77, FLICK),
  caption(78, 81, LOOK, FLICK),
  caption(82, 85, SIGN, LOOK),
  caption(86, 89, OFFER.cut, SIGN),
];
