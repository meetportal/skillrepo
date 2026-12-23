import words from "../../../public/vo/126-english-raw-print/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_REPLIES = t(4) - 2;
export const S_OPENS = t(7) - 2;
export const S_BOUNCE = t(9) - 2;
export const S_OFFER = t(12) - 2;
export const S_ONE = t(17) - 2;
export const S_SPREAD = t(25) - 2;
export const S_WARM = t(32) - 2;
export const S_LIMIT = t(37) - 2;
export const END_AT = t(39) - 2;
export const DURATION = END_AT + 102;
