import words from "../../../public/vo/46-english-sports-broadcast/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const FAST_AT = t(9);
export const DOWN_AT = t(15);
export const SPAM_AT = t(18);
export const REPLAY_AT = t(19) - 4;
export const PLAY_AT = REPLAY_AT + 9;
export const S_DOMAINS = t(23);
export const S_WARM = t(26);
export const S_LIMITS = t(28);
export const SHOT_AT = t(30) - 14;
export const GOAL_AT = t(34);
export const S_SETUP = t(35);
export const END_AT = t(41) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
