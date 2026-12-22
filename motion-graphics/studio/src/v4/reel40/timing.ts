import words from "../../../public/vo/40-english-tier-list/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_ONE = t(5) - 6;
export const F_DROP = t(9);
export const S_TWO = t(11) - 6;
export const D_DROP = t(18);
export const S_THREE = t(20) - 6;
export const S_DROP = t(27);
export const S_BRAND = t(32);
export const END_AT = t(37) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
