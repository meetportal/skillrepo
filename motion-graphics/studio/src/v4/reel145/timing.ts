import words from "../../../public/vo/145-english-crossword/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1321;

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

export const HOOK = { title: w(2) - 2, push: 20, out: w(4) - 10 };
export const CLUE1 = { cam: w(4) - 10, lines: [w(6), w(10), w(14)] as const };
export const SPAM = { cam: w(15) + 4, ink: w(16), step: 6 };
export const CLUE2 = { cam: w(17) - 6, lines: [w(19), w(22)] as const };
export const INV = { cam: w(24) - 4, pull: w(25) + 18, ink: w(25), step: 6, loop: w(25) + 44 };
export const FIX = { cam: w(27) + 24, line: w(28) + 18, row: w(29) + 24, domains: w(30) + 15, warm: w(33), limits: w(34) + 4, wide: w(32) + 24, step: 6 };
export const MAIN = { clue: w(36) - 2, lines: [w(38), w(42)] as const, cam: w(44) - 2, ink: w(45), step: 5, strike: wEnd(47) + 1 };
export const LAST = { clue: w(48) + 7, lines: [w(52), w(55)] as const, cam: w(56) - 8, ink: w(57), step: 6, loop: w(57) + 26 };
export const REPLY = { cut: beat(w(58) + 11), lit: beat(w(58) + 11) - 2, card: beat(w(58) + 11) + 4, second: beat(w(58) + 11) + 10 };
export const BRAND = { cam: w(59) + 11, cup: w(59) + 9, ticks: [w(61) + 3, w(63) + 3, w(64) + 7] as const };
export const OFFER = { cut: beat(w(65) - 5), pull: w(66) + 31, free: w(65) + 13, url: w(68), under: w(68) + 37, pay: w(69) + 1, rest: wEnd(72) - 6 };
