import words from "../../../public/vo/61-hinglish-zine-spread/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const SEC = 1640;
export const mid = (i: number) => i * SEC + SEC / 2;

export const S_GALTI = t(5) - 8;
export const S_BURN = t(8) - 8;
export const S_INFRA = t(15) - 8;
export const S_WARM = t(22) - 8;
export const S_AUTH = t(27) - 8;
export const S_LIMIT = t(33) - 8;
export const S_FINAL = t(39) - 8;
export const S_REVEAL = t(42) + 8;
export const END_AT = t(43) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
