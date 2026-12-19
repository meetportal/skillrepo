import words from "../../../public/vo/31-english-evidence-board/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_CASE = t(5) - 6;
export const S_CLUES = t(10) - 6;
export const S_SUSPECT = t(25) - 6;
export const S_FIX = t(29) - 6;
export const END_AT = t(39) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
