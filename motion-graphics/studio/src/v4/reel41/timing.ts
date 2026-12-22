import words from "../../../public/vo/41-hinglish-slot-machine/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_GAMBLE = t(5) - 6;
export const S_PULLS = t(9) - 6;
export const S_REBUILD = t(18) - 6;
export const S_FIX = t(25) - 6;
export const S_JACKPOT = t(31) - 6;
export const END_AT = t(34) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
