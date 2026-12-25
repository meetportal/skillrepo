import words from "../../../public/vo/90-english-split-flap/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1410;

export const WORDS = words as { text: string; start: number; end: number }[];

export const w = (i: number) => {
  const word = WORDS[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const HOOK = { all: [w(5), w(6), w(7)] as const, oneGate: w(9) };
export const ROWS = { invoices: w(11), support: w(12), cold: w(15), push1: w(17), push2: w(19) + 4 };
export const FAIL = { delay1: w(21), delay2: w(22), divert: w(23), spam: w(25) };
export const GATE = { pan: w(26), passenger: w(30), gate: w(31), gateWord: w(34) };
export const FIX = { so: w(35), b: w(36), hopB: w(38), c: w(41), d: w(44), open: [w(46), w(47), w(48)] as const, slowly: w(49), crowd: w(54) };
export const MAIN = { keep: w(57), clear: w(62), arrive: w(69) };
export const NOW = { boarding: w(71), landed: w(73), now: w(74), replying: w(75) };
export const BRAND = { name: w(76), gates: w(79) };
export const CTA = { start: w(80), url: w(83), pay: w(84), works: w(87) };
export const OFFSCREEN = 1150;
