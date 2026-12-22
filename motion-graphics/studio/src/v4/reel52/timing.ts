import words from "../../../public/vo/52-english-one-shape/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_PUSH = t(5) - 6;
export const S_BURN = t(14) - 6;
export const S_SPLIT = t(16) - 6;
export const S_WARM = t(18) - 6;
export const S_LIMIT = t(21) - 6;
export const S_CHECK = t(25) - 6;
export const S_BACK = t(30) - 6;
export const END_AT = t(36) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
