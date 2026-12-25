import words from "../../../public/vo/86-english-tier-list/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1323;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const WORDS = words;

export const HOOK = { push: w(1), sticker: w(5) };
export const C = { pick: w(6) - 12, drop: w(9) - 13, land: w(9), note: w(11) };
export const D = { pick: w(16) - 12, drop: w(20) - 13, land: w(20), note: w(22) };
export const F = { pick: w(28) - 12, invoice: w(33), lift: w(35), drop: w(35) + 8, land: w(37), note: w(38) };
export const S = { up: w(41), top: w(43), one: w(45) - 10, two: w(48) - 10, three: w(51) - 10, square: w(54) + 2, flip: w(54) + 10, drop: w(55) - 9, land: w(55) + 4, easy: w(57) };
export const R = { rise: S.land + 54, hero: S.land + 70, fly: S.land + 108, land: S.land + 121 };
export const BRAND = { at: w(62), back: w(68) - 2, down: w(68) + 12 };
export const CTA = { at: w(69), free: w(70), url: w(72), pay: w(73), works: w(76), more: [w(72) - 14, w(73) + 4, w(76) + 2] as const };

export const HIDE: [number, number][] = [
  [w(6) - 3, w(9) - 3],
  [w(11) - 3, w(16) - 3],
  [w(16) - 3, w(20) - 3],
  [w(22) - 3, w(28) - 3],
  [w(35) - 3, w(41) - 3],
  [w(45) - 3, w(55) - 3],
  [w(57) - 3, w(58) - 3],
  [w(69) - 3, 99999],
];
