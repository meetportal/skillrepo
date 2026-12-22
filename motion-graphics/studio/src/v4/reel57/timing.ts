import words from "../../../public/vo/57-english-stained-glass/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_BLOCK = t(7) - 6;
export const S_STAMP = t(18) - 6;
export const S_CLEAR = t(21) - 6;
export const LIGHT = t(26);
export const S_FIX = t(28) - 6;
export const S_BRAND = t(33) - 6;
export const END_AT = t(35) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
