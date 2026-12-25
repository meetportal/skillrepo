import words from "../../../public/vo/84-english-newsprint/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1359;

const word = (i: number) => {
  const found = words[i];
  if (!found) throw new Error(`no word ${i}`);
  return found;
};

export const w = (i: number) => Math.round((VO_AT + word(i).start) * FPS);
export const wEnd = (i: number) => Math.round((VO_AT + word(i).end) * FPS);

export const WORDS = words;

export const HOOK = { settle: w(2), headline: w(6) - 6, photo: w(12) - 4 };
export const WITNESS = { quote: w(15) - 8, push: w(21) - 4 };
export const TEASE = { at: w(24) - 4 };
export const TURN = { at: w(27) - 14, dur: 52 };
export const PROBE = { domain: w(36) - 12, invoices: w(39) - 6, lunch: w(44) - 4, missing: w(47) - 6 };
export const FIX = { pan: w(51) - 4, stamp: w(53) + 2, one: w(60) + 2, two: w(63) + 2, three: w(68) + 1, step2: w(61) - 6, step3: w(64) - 6 };
export const TOMORROW = { drop: w(69) - 6, dur: 24, reply: w(73) - 6, another: w(74) - 4 };
export const AD = { at: w(76) - 2, start: w(84), site: w(87), offer: w(88), end: wEnd(91) };

export const CAPTION_HIDE = [
  { from: 0, to: w(6) - 3 },
  { from: w(6) - 3, to: w(15) - 3 },
  { from: w(24) - 3, to: w(44) - 3 },
  { from: FIX.stamp, to: DURATION + 1 },
];
