import words from "../../../public/vo/24-english-metro-map/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_LINE = t(6) - 6;
export const S_JAM = t(14) - 6;
export const S_SPAM = t(18) - 6;
export const S_FIX = t(23) - 6;
export const S_ARRIVE = t(33) - 6;
export const END_AT = t(38) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
