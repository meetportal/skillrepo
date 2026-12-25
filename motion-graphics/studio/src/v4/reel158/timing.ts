import words from "../../../public/vo/158-english-bento-grid/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1395;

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

export const HOOK = { heres: w(0), every: w(1), your: w(2), cold: w(3), email: w(4), needs: w(5), one: w(6), time: w(10), end: wEnd(10) };
export const ONE = { tile: w(11), domain: w(14), from: w(17), not: w(18), company: w(20), carries: w(23), invoices: w(25), end: wEnd(25) };
export const TWO = { tile: w(26), quiet: w(29), sending: w(30), domain: w(31), just: w(33), outreach: w(35), end: wEnd(35) };
export const THREE = { tile: w(36), warm: w(38), few: w(40), day: w(43), then: w(44), more: w(47), end: wEnd(47) };
export const FOUR = { tile: w(48), daily: w(51), limit: w(52), never: w(55), blast: w(59), end: wEnd(59) };
export const FIVE = { tile: w(60), checks: w(63), nobody: w(64), sees: w(65), all: w(66), green: w(67), end: wEnd(67) };
export const JOIN = { put: w(68), together: w(70), and: w(71), last: w(73), tile: w(74), fills: w(75), itself: w(76), end: wEnd(76) };
export const REPLY = { replies: w(77), end: wEnd(77) };
export const BRAND = { mailinfra: w(78), builds: w(79), every: w(80), tile: w(81), you: w(83), end: wEnd(83) };
export const CTA = { start: w(84), free: w(85), url: w(87), pay: w(88), once: w(89), it: w(90), works: w(91), end: wEnd(91) };

export const MOVE = {
  one: ONE.tile - 30,
  two: TWO.tile - 10,
  three: THREE.tile - 18,
  four: FOUR.tile - 14,
  five: FIVE.tile - 20,
  out: JOIN.put - 8,
  reply: REPLY.replies - 8,
  back: BRAND.mailinfra - 8,
  hero: BRAND.you,
};
