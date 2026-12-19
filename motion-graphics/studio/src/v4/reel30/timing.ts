import words from "../../../public/vo/30-english-launch-film/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_PROBLEM = t(6) - 6;
export const S_FIX = t(17) - 6;
export const S_SWAP = t(29) - 6;
export const S_PAY = t(36) - 6;
export const END_AT = t(41) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
