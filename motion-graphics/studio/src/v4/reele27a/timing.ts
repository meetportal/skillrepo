import words from "../../../public/vo/e27a-english-pixel-quest/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const RUN_AT = t(2) - 4;
export const S_RUN = t(5) - 6;
export const FLOOD_AT = t(11);
export const S_BOSS = t(18) - 6;
export const S_OVER = t(23) - 6;
export const S_RESPAWN = t(25) - 6;
export const S_LEVEL2 = t(29) - 8;
export const T_POP = t(33) + 2;
export const T_GOAL = t(34);
export const S_REPLY = t(36) - 8;
export const END_AT = t(41) + 12;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
