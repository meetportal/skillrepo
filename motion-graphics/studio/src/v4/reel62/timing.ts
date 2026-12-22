import words from "../../../public/vo/62-hinglish-clay-house/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_ROOM = t(7) - 6;
export const S_CROWD = t(13) - 6;
export const S_TOOT = t(17) - 6;
export const COLLAPSE_AT = t(18) - 2;
export const S_FIX = t(21) - 6;
export const HOUSE_AT = [t(21) + 4, t(23), t(24)];
export const S_WARM = t(27) - 6;
export const WARM_AT = [t(28), t(29), t(30)];
export const S_AUTH = t(32) - 10;
export const LOCK_AT = [t(32), t(33), t(34)];
export const S_LIMIT = t(37) - 6;
export const S_PAYOFF = t(43) - 6;
export const SCALE_AT = t(45);
export const END_AT = t(47) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
