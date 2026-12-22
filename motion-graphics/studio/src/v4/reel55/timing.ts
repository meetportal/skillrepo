import words from "../../../public/vo/55-english-time-freeze/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const FREEZE = t(0) + 4;
export const S_LOOK = t(11) - 6;
export const S_WHY = t(19) - 6;
export const S_REWIND = t(21) - 4;
export const S_FIX = t(23) - 6;
export const S_PLAY = t(32) - 2;
export const END_AT = t(37) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
