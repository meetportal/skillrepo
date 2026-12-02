import words from "../../../public/vo/11-hinglish-clay-diorama/words.json";

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + 6;
};

export const S = {
  room: t(7) - 6,
  crack: t(17) - 3,
  rooms: t(21) - 8,
  warm: t(27) - 8,
  auth: t(32) - 10,
  limit: t(37) - 6,
  wide: t(43) - 8,
};

export const END_AT = t(47) - 14;
export const END_LEN = 135;
export const DURATION = END_AT + END_LEN;
