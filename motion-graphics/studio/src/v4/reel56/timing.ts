import words from "../../../public/vo/56-english-marble-jar/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_POUR = t(6) - 6;
export const S_OVERFLOW = t(14) - 6;
export const S_CRACK = t(17) - 6;
export const S_SHARE = t(19) - 6;
export const S_LINE = t(28) - 6;
export const S_INBOX = t(33) - 6;
export const S_BRAND = t(39) - 6;
export const END_AT = t(41) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
