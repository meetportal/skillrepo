import words from "../../../public/vo/e09b-hinglish-myth-or-fact/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const tEnd = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.end * 30) + 6;
};

export const Q1 = t(3) - 8;
export const Q2 = t(12) - 4;
export const Q3 = t(20) - 4;
export const FACT = t(24) - 4;
export const FWD = t(33) - 4;
export const END_AT = t(37) + 2;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
