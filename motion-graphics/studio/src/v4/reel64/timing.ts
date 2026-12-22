import words from "../../../public/vo/64-english-collage-show/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const P_SPAM = t(4) - 8;
export const P_SETUP = t(11) - 8;
export const P_CAUSES = t(20) - 8;
export const P_FIX = t(29) - 8;
export const END_AT = t(40) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
