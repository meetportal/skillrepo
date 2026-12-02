import words from "../../../public/vo/03-english-glass-words/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const CUTS = [0, t(8) - 6, t(16) - 6, t(24) - 6, t(27) - 6, t(33) - 6, t(37) - 6];
export const END_AT = t(41) - 12;
export const END_LEN = 96;
export const DURATION = END_AT + END_LEN;
