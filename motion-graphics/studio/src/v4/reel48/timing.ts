import words from "../../../public/vo/48-english-instruction-manual/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const P_ONE = t(5) - 6;
export const P_TWO = t(13) - 6;
export const P_THREE = t(19) - 6;
export const P_FOUR = t(25) - 6;
export const P_SKIP = t(28) - 6;
export const P_BUILT = t(32) - 6;
export const END_AT = t(40) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
