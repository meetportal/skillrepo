import words from "../../../public/vo/27-english-pixel-quest/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_ONE = t(10) - 6;
export const S_DROP = t(17) - 6;
export const S_OVER = t(19) - 6;
export const S_FIX = t(22) - 6;
export const S_LEVEL2 = t(26) - 6;
export const S_CLEAR = t(32) - 6;
export const END_AT = t(39) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
