import words from "../../../public/vo/65-hinglish-desktop-fix/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const OPEN_AT = 16;
export const ERR_AT = t(14);
export const CLEAN_AT = t(20);
export const WIZ_AT = t(25);
export const DONE_AT = t(35);
export const FINISH_AT = t(36) + 4;
export const END_AT = t(37) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
