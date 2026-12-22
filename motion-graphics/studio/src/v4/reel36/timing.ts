import words from "../../../public/vo/36-english-lock-screen/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_HOOK = 0;
export const S_BAD = t(9) - 6;
export const S_BLOCK = t(15) - 6;
export const S_REPLAY = t(21) - 6;
export const S_FIX = t(27) - 6;
export const S_FLOOD = t(33) - 6;
export const END_AT = t(40) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
