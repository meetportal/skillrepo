import words from "../../../public/vo/13-hinglish-marker-board/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const END_AT = t(41) - 10;
export const END_LEN = 96;
export const DURATION = END_AT + END_LEN;
