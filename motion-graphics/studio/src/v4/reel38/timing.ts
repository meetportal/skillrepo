import words from "../../../public/vo/38-english-search-bar/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_HOOK = 0;
export const S_SUGGEST = t(5) - 6;
export const S_RESULTS = t(11) - 6;
export const S_SETUP = t(17) - 6;
export const S_FIX = t(26) - 6;
export const S_BRAND = t(37) - 6;
export const END_AT = t(43) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
