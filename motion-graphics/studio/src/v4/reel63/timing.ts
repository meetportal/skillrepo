import words from "../../../public/vo/63-hinglish-exploded-stack/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const EXPLODE = t(9) - 4;
export const L_DOM = t(10);
export const SPLIT_AT = [t(11), t(12)] as const;
export const L_INB = t(14);
export const WARM_AT = t(16);
export const L_AUTH = t(18);
export const LOCK_AT = [t(19), t(20), t(21)] as const;
export const L_LIM = t(22);
export const DIAL_AT = t(28);
export const L_BRAND = t(30);
export const CLOSE = t(34) - 4;
export const CLOSE_DUR = 9;
export const SAFE_AT = t(37);
export const END_AT = t(41) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
