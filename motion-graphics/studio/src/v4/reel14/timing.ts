import words from "../../../public/vo/14-english-versus-split/words.json";

export const VO_AT = 6;

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + VO_AT;
};

export const HARD = t(13) - 4;
export const GOOD = t(27) - 4;
export const FINAL = t(44) - 6;
export const SPAM_AT = t(26);
export const INBOX_AT = t(47);
export const IRIS_AT = t(47) + 24;
export const END_AT = IRIS_AT + 12;
export const END_LEN = 100;
export const DURATION = END_AT + END_LEN;
