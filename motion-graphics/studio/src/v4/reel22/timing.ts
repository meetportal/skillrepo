import words from "../../../public/vo/22-english-split-flap/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_FLIGHT = t(4) - 6;
export const S_FAIL = t(17) - 6;
export const S_FIX = t(21) - 6;
export const S_BOARD = t(35) - 6;
export const END_AT = t(40) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
