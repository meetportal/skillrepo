import words from "../../../public/vo/156-english-comic-page/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1515;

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

export const TURN_LEN = 26;

export const COVER = { issue: w(0), our: w(2), hero: w(3), email: w(7), great: w(8), subject: w(9), kind: w(11), words: w(12), ready: w(13), save: w(15), day: w(17) };
export const TWIST = { but: w(18), twist: w(21), turn: wEnd(17) };
export const LAUNCH = { it: w(22), flies: w(23), main: w(28), domain: w(29) };
export const INVOICES = { same: w(30), invoices: w(34), use: w(35) };
export const SPAM = { one: w(36), spam: w(37), report: w(38), later: w(39), thud: w(39) - 2 };
export const JAIL = { nobody: w(40), through: w(43), not: w(44), invoices: w(47), end: wEnd(47) };
export const BASE = { turn: w(48) - 6, next: w(48), issue: w(49), secret: w(51), base: w(52) };
export const DOMAINS = { separate: w(53), domains: w(54), built: w(55), cold: w(57), only: w(59) };
export const TRAIN = { each: w(60), trains: w(62), slowly: w(63), before: w(64), mission: w(67) };
export const HOME = { and: w(68), main: w(70), stays: w(72), home: w(73), safe: w(74) };
export const FINAL = { turn: w(75) - 6, final: w(75), page: w(76), reply: w(78), lands: w(79) };
export const CONT = { to: w(80), continued: w(82), on: w(83), call: w(85), end: wEnd(85) };
export const AD = { turn: wEnd(85) + 1, mailinfra: w(86), builds: w(87), base: w(89), start: w(92), free: w(93), url: w(95), pay: w(96), works: w(99), end: wEnd(99) };
