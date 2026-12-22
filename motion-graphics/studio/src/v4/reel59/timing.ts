import words from "../../../public/vo/59-hinglish-shadow-puppets/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const SENDER_AT = t(2);
export const ONE_AT = t(5);
export const FLOOD_AT = t(9);
export const GUARD_AT = t(11);
export const DOOR_AT = t(13);
export const SLAM_AT = t(14);
export const SPAM_AT = t(17);
export const DIM_AT = t(17) + 16;
export const DIM_LEN = t(18) - DIM_AT;
export const RETURN_AT = t(18);
export const MSG_AT = t(22);
export const SLOW_AT = t(26);
export const SAFE_AT = t(28);
export const OPEN_AT = t(31);
export const INBOX_AT = t(34) - 10;
export const END_AT = t(35) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
