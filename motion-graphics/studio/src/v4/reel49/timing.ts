import words from "../../../public/vo/49-english-gps-reroute/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_ROUTE = 0;
export const S_WARN = t(9) - 6;
export const S_CALC = t(12) - 6;
export const S_NEW = t(13) - 6;
export const S_CLEAR = t(22) - 6;
export const S_ARRIVE = t(26) - 6;
export const S_BRAND = t(32) - 6;
export const END_AT = t(36) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
