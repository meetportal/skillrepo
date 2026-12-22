import words from "../../../public/vo/58-english-fable-book/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const HARE_AT = t(5);
export const SENT_AT = t(7);
export const BURST_AT = t(13);
export const GATE_AT = t(16);
export const SLAM_AT = t(18);
export const SPAM_AT = t(20);
export const TURN_AT = t(21) - 24;
export const TURN_LEN = 36;
export const BOX_AT = t(25);
export const WARM_AT = t(27);
export const LIMITS_AT = t(31);
export const REACH_AT = t(35);
export const INBOX_AT = t(38);
export const MORAL_AT = t(39);
export const BRAND_AT = t(41);
export const END_AT = t(43) - 6;
export const END_LEN = 132;
export const DURATION = END_AT + END_LEN;
