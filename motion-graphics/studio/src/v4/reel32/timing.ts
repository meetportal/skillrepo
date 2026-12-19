import words from "../../../public/vo/32-hinglish-neon-sign/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_BREAK = t(8) - 6;
export const S_FIX = t(20) - 6;
export const S_PAY = t(30) - 6;
export const END_AT = t(35) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
