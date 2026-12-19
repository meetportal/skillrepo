import words from "../../../public/vo/33-english-vital-signs/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_STRESS = t(5) - 6;
export const S_FLAT = t(19) - 6;
export const S_FIX = t(25) - 6;
export const SHOCK = t(29);
export const S_PAY = t(35) - 6;
export const END_AT = t(39) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
