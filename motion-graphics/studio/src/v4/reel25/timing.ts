import words from "../../../public/vo/25-english-newsprint/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_CAUSE = t(7) - 6;
export const S_FIX = t(19) - 6;
export const S_BACK = t(32) - 6;
export const END_AT = t(35) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
