import words from "../../../public/vo/51-english-stock-ticker/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_ONE = 0;
export const S_BAD = t(14) - 6;
export const S_CRASH = t(19) - 6;
export const S_SPREAD = t(21) - 6;
export const S_STEADY = t(31) - 6;
export const S_BRAND = t(37) - 6;
export const END_AT = t(39) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
