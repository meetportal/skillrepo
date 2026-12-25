import words from "../../../public/vo/e27b-english-pixel-quest/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_DRAIN = t(8) - 6;
export const WALK_AT = S_DRAIN;
export const S_SPAM = t(17) - 6;
export const S_FIX = t(22) - 6;
export const SPLIT_AT = t(24) - 4;
export const S_REACH = t(32) - 6;
export const T_GOAL = t(36);
export const S_REPLY = t(37) - 6;
export const END_AT = t(42) + 12;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
