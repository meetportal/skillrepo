import words from "../../../public/vo/29-english-replicate/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_OLD = 0;
export const S_MOST = t(7) - 6;
export const S_OTHER = t(17) - 6;
export const S_RIGHT = t(23) - 6;
export const S_WARM = t(30) - 6;
export const S_SPREAD = t(34) - 6;
export const S_SAFE = t(38) - 6;
export const S_SMART = t(43) - 6;
export const END_AT = t(48) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
