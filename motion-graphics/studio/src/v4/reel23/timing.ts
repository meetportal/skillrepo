import words from "../../../public/vo/23-hinglish-comic-page/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_TIRED = t(6) - 6;
export const S_SPAM = t(16) - 6;
export const S_FIX = t(19) - 6;
export const S_PAGE = t(29) - 6;
export const END_AT = t(36) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
