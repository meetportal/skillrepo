import words from "../../../public/vo/12-english-swiss-grid/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const tEnd = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.end * 30) + 6;
};

export const S = {
  domains: t(6) - 11,
  inboxes: t(15) - 2,
  auth: t(20) - 11,
  limits: t(27) - 8,
  brand: t(33) - 9,
  result: t(41) - 3,
};

export const END_AT = t(45) - 12;
export const END_LEN = 96;
export const DURATION = END_AT + END_LEN;
