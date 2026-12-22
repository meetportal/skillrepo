import words from "../../../public/vo/45-english-word-guess/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_PUZZLE = 0;
export const S_GUESS = t(8) - 6;
export const S_WRONG = t(12) - 6;
export const S_HINTS = t(14) - 6;
export const S_ANSWER = t(25) - 6;
export const S_SOLVED = t(30) - 6;
export const END_AT = t(35) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
