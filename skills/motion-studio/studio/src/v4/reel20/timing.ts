import words from "../../../public/vo/20-english-burning-collage/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_SIGNS = t(4) - 6;
export const S_OFFER = t(12) - 6;
export const S_ONE = t(17) - 6;
export const S_FIX = t(25) - 6;
export const END_AT = t(39) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
