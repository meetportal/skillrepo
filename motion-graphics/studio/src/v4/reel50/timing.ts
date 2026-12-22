import words from "../../../public/vo/50-hinglish-warmup-calendar/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_SPAM = t(8) - 6;
export const S_REWIND = t(12) - 6;
export const S_DAYS = t(14) - 6;
export const S_FIX = t(22) - 6;
export const S_READY = t(28) - 6;
export const END_AT = t(32) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
