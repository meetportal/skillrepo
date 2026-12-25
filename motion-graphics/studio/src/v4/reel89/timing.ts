import words from "../../../public/vo/89-english-word-guess/words.json";
import type { CaptionLine } from "../kits/tile-game-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1185;

const word = (i: number) => {
  const found = words[i];
  if (!found) throw new Error(`no word ${i}`);
  return found;
};

export const w = (i: number) => Math.round((VO_AT + word(i).start) * FPS);
export const wEnd = (i: number) => Math.round((VO_AT + word(i).end) * FPS);

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const STEP = 5;
export const FLIP = 16;

export const HOOK = { five: w(2), letters: w(3), ask: w(4) };
export const WORDS = { hop: w(11), flip: w(12) + 2 };
export const LINKS = { refill: w(15) + 2, hop: w(16), flip: w(17) + 2 };
export const LEFT = { refill: w(18) + 6, push: w(20), glint: w(21) };
export const TRUST = { hop: w(23) - 12, flip: w(23) + 12, step: 6 };
export const SOLVED = TRUST.flip + 4 * TRUST.step + FLIP + 2;
export const EXPLAIN = { flip: SOLVED + 8, one: SOLVED + 26, two: w(30), move: SOLVED + 10 };
export const BUILD = { travel: w(35) - 2 };
export const STANDS = { lit: [w(40) + 2, w(40) + 14, w(41)] as const, timer: w(43) - 6, cols: w(43) + 3, step: 10 };
export const TOMORROW = { cut: beat(w(48)), hop: w(48) + 4, flip: w(49) + 3 };
export const REPLY_DONE = TOMORROW.flip + 4 * STEP + FLIP;
export const CARD = { slide: REPLY_DONE - 4, ding: REPLY_DONE + 8, move: REPLY_DONE - 10 };
export const BRAND = { lid: w(51) + 2, land: w(51) + 24 };
export const OFFER = { start: w(56), free: w(57), url: w(59), pay: [w(60), w(61), w(62), w(63)] as const, end: wEnd(63) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(0, 1, w(2) - 3, 0),
  caption(2, 3, w(4) - 3),
  caption(11, 11, w(12) - 3),
  caption(12, 12, w(13) - 3),
  caption(13, 15, w(16) - 3),
  caption(16, 16, w(17) - 3),
  caption(17, 17, w(18) - 3),
  caption(18, 19, w(20) - 3),
  caption(20, 22, w(23) - 3),
  caption(35, 39, w(40) - 3),
  caption(40, 41, w(42) - 3),
  caption(42, 44, w(45) - 3),
  caption(45, 47, TOMORROW.cut),
];

export const CAPTION_HIDE: [number, number][] = [
  [HOOK.ask - 3, w(11) - 3],
  [w(23) - 3, w(35) - 3],
  [TOMORROW.cut, DURATION],
];
