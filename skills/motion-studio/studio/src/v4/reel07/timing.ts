import words from "../../../public/vo/07-hinglish-paper-zine/words.json";

export const VO_AT = 6;

export const t = (i: number) => {
  const w = words[i];
  if (!w) throw new Error(`no word ${i}`);
  return Math.round(w.start * 30) + VO_AT;
};

export const ev = (n: number) => n - (n % 2);

export const CUT = {
  galti: ev(t(5) - 2),
  burn: ev(t(8) - 8),
  infra: ev(t(15) - 8),
  warm: ev(t(22) - 6),
  auth: ev(t(27) - 8),
  limit: ev(t(34) - 4),
  final: ev(t(39)),
};

export const END_AT = ev(t(43) + 6);
export const END_LEN = 130;
export const DURATION = END_AT + END_LEN;
