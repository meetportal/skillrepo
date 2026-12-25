import words from "../../../public/vo/99-english-infinite-zoom/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1248;

export const WORDS = words as { text: string; start: number; end: number }[];

export const w = (i: number) => {
  const word = WORDS[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const DIVE = { one: w(11), replied: w(12), two: w(14), spam: w(18), three: w(20) };
export const AT = { there: w(21), sign: w(24), domain: w(26), real: w(28), every: w(30), send: w(35) };
export const FIX = { change: w(36), thing: w(39), only: w(43), sending: w(45), warmed: w(46), never: w(48), rushed: w(49) };
export const BACK = { pull: w(50), inbox: w(56), further: w(57), typing: w(58), typed: w(59) };
export const BRAND = { name: w(60), start: w(64), url: w(67), pay: w(68), works: w(71) };
