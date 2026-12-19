import words from "../../../public/vo/18-english-brick-phone/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_ARRIVE = t(2) - 6;
export const S_ONE = t(7) - 5;
export const S_BURN = t(13) - 3;
export const S_FIX = t(14) - 6;
export const S_WARM = t(22) - 5;
export const S_AUTH = t(25) - 5;
export const S_SAFE = t(30) - 5;
export const S_DONE = t(37) - 5;
export const END_AT = t(39) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
