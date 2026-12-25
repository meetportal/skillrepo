import words from "../../../public/vo/120-english-blueprint/words.json";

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

export const HOOK = { wire: -40, building: w(5), one: w(7), wire8: w(8) };
export const EMAIL = { but: w(9), email: w(13) };
export const ROOMS = { billing: w(14), support: w(15), hiring: w(16) };
export const COLD = { and: w(17), cold: w(19), outreach: w(20), on: w(21), same: w(23), line: w(24) };
export const HOLD = { itll: w(25), hold: w(26), until: w(27), doesnt: w(29) };
export const OUT = { lights: w(30), out: w(31), everywhere: w(32) };
export const REV = { heres: w(33), draw: w(36), properly: w(38) };
export const CIRC = { cold: w(39), circuits: w(44), each: w(45), brought: w(47), slowly: w(49), limit: w(52), cross: w(55) };
export const TRIP = { one: w(56), trips: w(57), rest: w(58), building: w(62), notices: w(64) };
export const LIT = { and: w(65), lights: w(67), on: w(69), those: w(70), replies: w(72) };
export const BRAND = { mailinfra: w(73), you: w(77) };
export const CTA = { start: w(78), url: w(81), pay: w(82), works: w(85), end: wEnd(85) };

export const CAPTION_SKIP = [14, 15, 16, 78, 79, 80, 81, 82, 83, 84, 85];
