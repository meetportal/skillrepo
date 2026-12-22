import words from "../../../public/vo/73-hinglish-warmup-calendar/words.json";
import type { CaptionLine } from "../kits/gym-pro";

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

export const HOOK = { slams: [w(4), w(5), w(6)], push: w(7) };
export const NO = beat(w(8));
export const DAY_ONE = beat(w(14));
export const LIST = { cut: beat(w(17)), slams: [w(17) + 2, w(18), w(20)], give: w(21) };
export const CRASH = { cut: beat(w(22)), hit: beat(w(23)) };
export const WARM = beat(w(24));
export const TICKS = [w(27), w(29), w(30), w(31), w(31) + 8, w(32), w(33), w(33) + 6, w(33) + 11, w(33) + 16, w(33) + 21, w(33) + 25];
export const RACK = { cut: beat(w(34)), rows: [beat(w(34)) + 1, w(36), w(38)] };
export const MAIN = { cut: beat(w(41)), sign: w(44) };
export const WEEKS = beat(w(47));
export const LIFT = { same: w(50), go: beat(w(52)), lock: w(53), replies: [w(53) - 4, w(53) + 4, w(53) + 12] };
export const FIX = { cut: w(55) - 1, rows: [w(55) + 7, w(55) + 15, w(55) + 23], toggle: w(58) };
export const OFFER = { cut: beat(w(61)), free: w(61), start: w(63), karo: w(64), url: w(64) + 9, pay: w(65), tap: w(69) + 28 };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(0, 3, w(4) - 3, 0),
  caption(4, 7, NO),
  caption(8, 9, w(10) - 3, NO),
  caption(10, 13, DAY_ONE),
  caption(14, 16, LIST.cut, DAY_ONE),
  caption(17, 21, CRASH.cut, LIST.cut),
  caption(22, 22, CRASH.hit, CRASH.cut),
  caption(26, 27, w(28) - 3),
  caption(28, 30, w(31) - 3),
  caption(31, 33, RACK.cut),
  caption(34, 37, w(38) - 3, RACK.cut),
  caption(38, 40, MAIN.cut),
  caption(41, 43, MAIN.sign, MAIN.cut),
  caption(47, 49, LIFT.same, WEEKS),
  caption(50, 51, LIFT.go, LIFT.same),
  caption(52, 54, FIX.cut, LIFT.go),
  caption(55, 57, w(58) - 3, FIX.cut),
  caption(58, 60, OFFER.cut),
];
