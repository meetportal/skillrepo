import words from "../../../public/vo/08-english-globe-arcs/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S = {
  hook: 0,
  never: t(6) - 4,
  one: t(9) - 6,
  spread: t(20) - 8,
  warm: t(28) - 6,
  auth: t(31) - 6,
  limit: t(36) - 4,
  land: t(44) - 6,
};

export const END_AT = t(46) + 12;
export const END_LEN = 116;
export const DURATION = END_AT + END_LEN;
