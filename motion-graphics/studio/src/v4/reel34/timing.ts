import words from "../../../public/vo/34-english-bento-grid/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_A = t(7) - 6;
export const S_B = t(16) - 6;
export const S_C = t(24) - 6;
export const S_D = t(30) - 6;
export const S_ALL = t(37) - 6;
export const END_AT = t(40) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
