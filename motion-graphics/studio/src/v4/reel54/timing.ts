import words from "../../../public/vo/54-hinglish-type-tunnel/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_TRUTH = t(3) - 6;
export const S_SETUP = t(6) - 6;
export const S_CAUSES = t(9) - 6;
export const S_SPAM = t(17) - 6;
export const S_FIX = t(19) - 6;
export const S_INBOX = t(27) - 6;
export const END_AT = t(30) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
