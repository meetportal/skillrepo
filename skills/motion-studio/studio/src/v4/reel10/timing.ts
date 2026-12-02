import words from "../../../public/vo/10-english-terminal/words.json";

export const tEnd = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.end * 30) + 6;
};

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const CUT = {
  check: t(7) - 4,
  setup: t(24) - 18,
  split: t(29) - 6,
  dns: t(32) - 6,
  limits: t(36) - 4,
  green: t(42) - 8,
};

export const END_AT = t(44) - 2;
export const END_LEN = 120;
export const DURATION = END_AT + END_LEN;
