import words from "../../../public/vo/129-hinglish-breaking-news/words.json";
import type { SuperWord } from "../kits/breaking-news-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1381;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const OPEN = { land: w(0), news: w(1) };
export const WALL = { cut: beat(w(2)), slam: w(7) };
export const SPLIT = { cut: beat(w(9)), rows: [w(9), w(12), w(14)] as const };
export const CHECK = { cut: beat(w(18)), q1: w(19), no1: w(22), q2: w(24), no2: w(27) };
export const TRUTH = { cut: beat(w(28)), pipes: w(31), domain: w(35) };
export const DAY = { cut: beat(w(40)), pour: w(43), full: w(45), over: w(46) };
export const TURN = { cut: beat(w(47)), title: w(49) };
export const FIX = { cut: beat(w(54)), rows: [w(54) + 2, w(58), w(59)] as const, warm: w(60), up: w(62) };
export const MAIN = { cut: beat(w(63)), shield: w(66) };
export const TAAZA = { cut: beat(w(71)), land: w(72), reply: w(73) };
export const BRAND = { cut: beat(w(76)), logo: w(78) };
export const OFFER = { cut: w(81) - 2, free: w(81), start: w(83), url: w(84) + 6, pay: w(85), kare: w(88) };

const LINES: [number, number][] = [
  [2, 8], [9, 17], [28, 39], [40, 46], [47, 53], [54, 62], [63, 70], [73, 75], [76, 80],
];

export const lineAt = (f: number): { at: number; words: SuperWord[] } | null => {
  let cur: [number, number] | null = null;
  for (const l of LINES) if (f >= w(l[0]) - 3) cur = l;
  if (!cur) return null;
  return { at: w(cur[0]) - 3, words: words.slice(cur[0], cur[1] + 1).map((x, k) => ({ text: x.text, at: w(cur![0] + k) })) };
};
