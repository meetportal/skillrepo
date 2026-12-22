import words from "../../../public/vo/53-english-infinite-zoom/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_FOLDER = t(5) - 6;
export const S_DOMAIN = t(11) - 6;
export const S_SERVER = t(15) - 6;
export const S_OUT = t(20) - 4;
export const S_BACK = t(27) - 6;
export const S_FIX = t(34) - 6;
export const S_DIVE = t(38);
export const END_AT = t(40) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
