import words from "../../../public/vo/21-hinglish-warmup-desk/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_BULK = t(3) - 6;
export const S_WARM = t(8) - 6;
export const S_FIX = t(15) - 8;
export const S_WRITE = t(25) - 8;
export const END_AT = t(28) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
