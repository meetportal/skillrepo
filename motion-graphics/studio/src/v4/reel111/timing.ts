import words from "../../../public/vo/111-english-vital-signs/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1293;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const wEnd = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.end) * FPS);
};

export const CALM = { listen: w(0), domain: w(3), healthy: w(4), boring: w(5), perfect: w(6) };
export const SEND = { now: w(7), cold: w(10), spike: w(11), it: w(13) };
export const SPAM = { one: w(18), two: w(21) };
export const INVOICE = { row: w(24) - 4, sending: w(24), never: w(29), stamp: w(30) };
export const RUN = { banner: w(31), running: w(37) };
export const SPLIT = { so: w(38), off: w(42), pull: w(38) + 4, left: w(43), right: w(45), domains: w(49), calm: w(42) + 70 };
export const WARM = { they: w(50), slowly: w(53), resting: w(56), pace: w(57) };
export const HEAR = { hear: w(58), back: w(58) - 6, that: w(59) };
export const AGAIN = { boring: w(60), invoice: w(61) };
export const REPLY = { card: w(62) - 4, blip: w(65), out: w(66) - 2 };
export const BRAND = { panel: w(66), steady: w(69) };
export const CTA = { start: w(70), url: w(73), pay: w(74), voiceEnd: wEnd(77) };

export const CAPTION_SKIP = [4, 5, 6, 60, 61];
