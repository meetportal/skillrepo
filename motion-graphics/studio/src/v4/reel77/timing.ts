import words from "../../../public/vo/77-english-glass-words/words.json";
import type { CaptionLine } from "../kits/glass-words-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1321;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const SEND = w(7);
export const NOTHING = w(10);
export const REWRITE = w(13);
export const CASTS = [beat(w(15)), beat(w(16)), beat(w(17))] as const;
export const STILL = w(20);
export const SIDE = beat(w(22));
export const BACK = beat(w(27));
export const CLEAR = w(29);
export const DROP = w(33) - 12;
export const ADDRESS = w(37);
export const MAIN = w(41);
export const REST = beat(w(49));
export const LIFT = w(52);
export const GLIDE = w(53);
export const LAND = w(58) + 6;
export const ROWS = [w(60), w(62), w(63) + 9] as const;
export const SAME = beat(w(64));
export const DIFFERENT = w(66);
export const THEN = w(68);
export const REPLY = beat(w(70));
export const PLATE = w(75) - 3;
export const TICKS = [w(76) + 2, w(78), w(79) + 4] as const;
export const OFFER = { cut: beat(w(80)), url: w(83), pay: w(84), once: w(87) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  { ...caption(0, 3, w(4) - 3, 0), words: words.slice(0, 4).map((x, i) => ({ text: x.text, at: i === 0 ? -9 : w(i) })) },
  caption(4, 7, w(8) - 3),
  caption(8, 10, w(11) - 3),
  caption(11, 14, w(15) - 4),
  caption(15, 15, w(16) - 3),
  caption(16, 16, w(17) - 3),
  caption(17, 19, w(20) - 3),
  caption(20, 21, w(22) - 3),
  caption(22, 26, BACK),
  caption(27, 32, w(33) - 3, BACK),
  caption(33, 37, w(38) - 3),
  caption(38, 40, w(41) - 3),
  caption(41, 44, w(45) - 3),
  caption(45, 48, w(49) - 3),
  caption(49, 52, w(53) - 3),
  caption(53, 55, w(56) - 3),
  caption(56, 58, w(59) - 3),
  caption(59, 63, SAME),
  caption(64, 65, w(66) - 1, SAME),
  caption(66, 67, w(68) - 2, w(66) - 1),
  caption(68, 69, w(70) - 8, w(68) - 2),
  caption(75, 79, w(80) - 1),
];
