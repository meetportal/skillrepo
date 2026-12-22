import words from "../../../public/vo/39-english-red-pen/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_FIRST = t(6) - 6;
export const S_SECOND = t(15) - 6;
export const S_WRITE = t(26) - 6;
export const S_APPROVED = t(37) - 6;
export const FOLD_AT = t(38) - 14;
export const END_AT = t(41) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
