import words from "../../../public/vo/78-english-launch-film/words.json";
import type { CaptionLine } from "../kits/launch-film-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1141;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const HOOK = { off: w(4) - 6 };
export const DOLLY = { from: w(4) - 2, to: w(11) + 6 };
export const WIDE = { cut: beat(w(17)), a: w(21), slam: w(22) };
export const CHECK = { cut: w(23) - 1, turn: w(23) + 2, faced: w(25) + 2, scan: w(29) - 2, read: w(32), held: w(32) + 3 };
export const BUILT = { cut: w(33) - 1, words: [w(33) - 6, w(34), w(35), w(36), w(37), w(38), w(39)] };
export const SLOTS = { cut: w(40) - 1, out: [w(40), w(41), w(41) + 14] };
export const YOURS = { cut: w(42) - 1 };
export const WARM = { cut: w(46) - 1, ember: w(46), white: [w(48), w(49) + 1, w(50) + 1], ready: w(51) };
export const PACE = { cut: w(53) - 1, first: Math.floor((w(53) - 45) / 15) * 15, every: 15 };
export const WRITE = { cut: w(62) - 1, scan: w(63) + 2, read: w(65), go: w(65) + 4, cross: w(65) + 16, home: w(68), reply: w(68) + 2, landed: w(71) - 2 };
export const NAME = { cut: beat(w(73)) };
export const OFFER = { move: w(74) - 6, start: w(74), free: w(75), url: w(77), pay: w(78), once: w(81), last: w(83) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(4, 9, w(10) - 3),
  caption(10, 13, w(14) - 3),
  caption(14, 16, WIDE.cut),
  caption(17, 20, WIDE.a - 1, WIDE.cut),
  caption(23, 25, w(26) - 3, CHECK.cut),
  caption(26, 27, w(28) - 3),
  caption(28, 32, BUILT.cut),
  caption(40, 41, YOURS.cut, SLOTS.cut),
  caption(42, 45, WARM.cut, YOURS.cut),
  caption(46, 49, w(50) - 3, WARM.cut),
  caption(50, 52, PACE.cut),
  { ...caption(53, 57, w(58) - 3, PACE.cut), y: 286 },
  { ...caption(58, 61, WRITE.cut), y: 286 },
  caption(62, 65, w(66) - 3, WRITE.cut),
  caption(66, 69, w(70) - 3),
  caption(70, 72, NAME.cut),
];
