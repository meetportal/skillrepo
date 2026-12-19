import words from "../../../public/vo/19-hinglish-retro-desktop/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_SETTINGS = t(8) - 6;
export const S_FLOOD = t(17) - 6;
export const S_FIX = t(20) - 6;
export const S_DONE = t(35) - 6;
export const END_AT = t(37) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
