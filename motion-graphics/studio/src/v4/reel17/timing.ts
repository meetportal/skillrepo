import words from "../../../public/vo/17-hinglish-paper-desk/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_SPAM = t(6) - 6;
export const S_FIX = t(16) - 8;
export const S_WRITE = t(32) - 8;
export const END_AT = t(36) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
