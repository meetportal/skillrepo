import words from "../../../public/vo/04-hinglish-glass-ui/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const END_AT = t(43) + 32;
export const END_LEN = 84;
export const DURATION = END_AT + END_LEN;
