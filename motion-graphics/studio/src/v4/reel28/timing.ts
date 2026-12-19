import words from "../../../public/vo/28-hinglish-sorting-line/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_RUSH = t(8) - 6;
export const S_FILTER = t(15) - 6;
export const S_FIX = t(21) - 6;
export const S_SPLIT = t(25) - 6;
export const S_INBOX = t(33) - 6;
export const END_AT = t(38) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
