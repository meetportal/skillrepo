import words from "../../../public/vo/42-english-shell-game/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S_CUP = t(6) - 6;
export const S_SHUFFLE = t(13) - 6;
export const S_BURN = t(17) - 6;
export const S_MORE = t(19) - 6;
export const S_LOSE = t(27) - 6;
export const S_DELIVER = t(29) - 6;
export const S_LIMITS = t(33) - 6;
export const S_PLAYS = t(38) - 6;
export const END_AT = t(43) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
