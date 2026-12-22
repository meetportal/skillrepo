import words from "../../../public/vo/44-hinglish-pocket-pet/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_FEED = t(7) - 6;
export const S_SICK = t(13) - 6;
export const S_SPAM = t(17) - 6;
export const S_CARE = t(18) - 6;
export const S_ROUTINE = t(23) - 6;
export const S_HAPPY = t(31) - 6;
export const END_AT = t(35) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
