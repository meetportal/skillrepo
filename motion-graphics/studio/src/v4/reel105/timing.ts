import words from "../../../public/vo/105-english-metro-map/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1317;

export const WORDS = words as { text: string; start: number; end: number }[];

export const w = (i: number) => {
  const word = WORDS[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const HOOK = { this: w(0), service: w(3), announcement: w(4) };
export const ONE = { all: w(5), mail: w(8), one: w(12), line: w(13) };
export const TRACK = { sales: w(14), billing: w(15), hiring: w(16), same: w(17), track: w(18) };
export const COLD = { cold: w(19), morning: w(24), brought: w(26), everyone: w(27) };
export const HELD = { we: w(28), held: w(32), spam: w(34), may: w(35), while: w(40) };
export const NEW = { please: w(41), lines: w(45), separate: w(46), domains: w(47), cold: w(49), only: w(51), open: w(53), gently: w(54), few: w(56), time: w(60) };
export const MAIN = { your: w(61), line: w(63), running: w(64), normally: w(65), should: w(68) };
export const ARRIVE = { next: w(69), stop: w(70), inbox: w(71), someone: w(72), waiting: w(73), there: w(76) };
export const BRAND = { these: w(77), mailinfra: w(82), start: w(83), free: w(84), url: w(86), pay: w(87), once: w(88), works: w(90) };
export const CTA = BRAND.start - 1;
