import words from "../../../public/vo/16-english-retro-collage/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_TV = t(4) - 6;
export const S_TEAR = t(11) - 5;
export const S_SETUP = t(16) - 5;
export const S_PHONE = t(20) - 5;
export const S_FIX = t(29) - 7;
export const END_AT = t(40) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
