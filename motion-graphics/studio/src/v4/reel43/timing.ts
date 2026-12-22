import words from "../../../public/vo/43-english-tower-stack/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_STACK = t(9) - 6;
export const S_BLAST = t(15) - 6;
export const S_TOPPLE = t(19) - 6;
export const S_SPAM = t(24) - 6;
export const S_REBUILD = t(25) - 6;
export const S_STEADY = t(37) - 6;
export const END_AT = t(41) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
