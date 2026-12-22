import words from "../../../public/vo/60-english-clay-stopmotion/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_MORNING = t(6) - 6;
export const S_LEAVE = t(8) - 6;
export const S_DAY = t(14) - 6;
export const SPAM_AT = t(17);
export const S_FIX = t(18) - 6;
export const S_DOMAINS = t(25) - 6;
export const S_WARM = t(27) - 6;
export const S_LIMITS = t(30) - 6;
export const S_INBOX = t(32) - 6;
export const END_AT = t(38) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
