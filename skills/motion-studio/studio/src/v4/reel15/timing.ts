import words from "../../../public/vo/15-hinglish-exploded-view/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const OPEN = t(3) - 4;
export const GAP_AT = [t(10) - 2, t(14) - 2, t(18) - 2, t(22) - 2];
export const SPLIT_AT = [t(11), t(12)];
export const WARM_AT = t(16);
export const LOCK_AT = [t(19), t(20), t(21)];
export const DIAL_AT = t(28) - 2;
export const BRAND_AT = t(30);
export const CLOSE_AT = t(37) - 6;
export const CLOSE_STEP = 5;
export const CLUNK_AT = CLOSE_AT + CLOSE_STEP * 4 + 8;
export const SWEEP_AT = CLUNK_AT + 4;
export const END_AT = t(40) + 16;
export const END_LEN = 116;
export const DURATION = END_AT + END_LEN;
