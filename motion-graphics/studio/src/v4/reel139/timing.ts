import words from "../../../public/vo/139-hinglish-isometric-city/words.json";
import type { CaptionLine } from "../kits/isometric-city-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1397;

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

export const HOOK = { cut: beat(w(3)) };
export const CITY = { push: w(4), sign: w(9) };
export const SAB = { tilt: w(10) + 8, vans: [w(11), w(12), w(15)] as const };
export const COLD = { ease: w(19), first: w(21), isi: w(25) };
export const FLOOD = { pull: w(29) };
export const JAM = { stop: w(35), cut: beat(w(35)) };
export const SPAM = { cut: w(36), beacon: w(37), band: w(42) };
export const INV = { push: w(45) };
export const NEW = { cut: beat(w(51)), rise: [w(54), w(56), w(58)] as const };
export const SIGN = { on: [w(59), w(62), w(64)] as const, move: w(59) + 20, moved: w(59) + 72 };
export const ROZ = { vans: [w(65), w(66), w(67)] as const, lamps: w(65) - 14 };
export const OLD = { cut: w(68), inv: w(73), tick: w(74) };
export const REPLY = { cut: w(75), stop: w(77), card: w(77) + 2, tick: w(79) };
export const BRAND = { tilt: w(80), panel: w(82), rows: [w(82) + 8, w(83) + 2, w(84)] as const, warm: w(84) + 8, limit: w(84) + 14 };
export const OFFER = { wipe: w(85) - 10, free: w(85), start: w(87), url: w(88) + 4, pay: w(89), payEnd: wEnd(93) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 3], [4, 6], [7, 10], [11, 14], [15, 18], [19, 22], [23, 24], [25, 28], [29, 34], [35, 35], [36, 39], [40, 44], [45, 47], [48, 50], [51, 55], [56, 58], [59, 62], [63, 64], [65, 67], [68, 71], [72, 74], [75, 79], [80, 82], [83, 84],
];

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = next ? w(next[0]) - 3 : OFFER.wipe;
  return caption(a, b, until, a === 0 ? 0 : w(a) - 3);
});
