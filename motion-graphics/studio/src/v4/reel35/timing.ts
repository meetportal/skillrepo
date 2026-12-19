import words from "../../../public/vo/35-hinglish-recipe/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_MISTAKE = t(6) - 6;
export const S_BURN = t(15) - 6;
export const S_FIX = t(20) - 6;
export const S_PAY = t(29) - 6;
export const END_AT = t(34) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
