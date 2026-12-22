import words from "../../../public/vo/37-english-receipt-printer/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_ITEMS = t(9) - 6;
export const S_TOTAL = t(16) - 6;
export const S_TEAR = t(23) - 6;
export const S_FIX = t(25) - 6;
export const S_INBOX = t(33) - 6;
export const END_AT = t(35) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
