import words from "../../../public/vo/159-english-versus-split/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1404;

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

export const HOOK = { two: w(0), founders: w(1), product: w(3), same: w(4), monday: w(5), end: wEnd(5) };
export const L1 = { left: w(6), sends: w(8), five: w(9), cold: w(11), company: w(15), domain: w(16), end: wEnd(16) };
export const R1 = { right: w(17), sends: w(19), twenty: w(20), separate: w(23), warming: w(27), weeks: w(30), end: wEnd(30) };
export const TUE = { day: w(31), left: w(32), wow: w(34), sends: w(39), right: w(40), one: w(42), reply: w(43), end: wEnd(43) };
export const WED = { day: w(44), left: w(45), invoices: w(47), bouncing: w(49), right: w(50), three: w(52), replies: w(53), end: wEnd(53) };
export const FRI = { day: w(54), left: w(55), googling: w(58), spam: w(64), right: w(65), booking: w(68), calls: w(69), end: wEnd(69) };
export const SAME = { same: w(70), effort: w(71), different: w(72), setup: w(73), end: wEnd(73) };
export const BRAND = { mailinfra: w(74), gives: w(75), right: w(78), side: w(79), end: wEnd(79) };
export const CTA = { start: w(80), free: w(81), url: w(83), pay: w(84), once: w(85), works: w(87), end: wEnd(87) };

export const FLIPS = [TUE.day - 3, WED.day - 3, FRI.day - 3];
export const DAY_AT = FLIPS.map((f) => f + 5);

export const MOVE = {
  send: L1.sends,
  rsend: R1.twenty,
  rinbox: TUE.right,
  calendar: FRI.right - 4,
  typing: SAME.same - 6,
  slide: SAME.setup + 4,
  slideEnd: SAME.setup + 42,
  panel: SAME.setup + 30,
  hero: CTA.start - 10,
};

export const SIDES: { from: number; to: number; side: -1 | 0 | 1 }[] = [
  { from: 0, to: L1.left - 4, side: 0 },
  { from: L1.left - 4, to: R1.right - 4, side: -1 },
  { from: R1.right - 4, to: TUE.day - 4, side: 1 },
  { from: TUE.day - 4, to: TUE.left - 4, side: 0 },
  { from: TUE.left - 4, to: TUE.right - 4, side: -1 },
  { from: TUE.right - 4, to: WED.day - 4, side: 1 },
  { from: WED.day - 4, to: WED.left - 4, side: 0 },
  { from: WED.left - 4, to: WED.right - 4, side: -1 },
  { from: WED.right - 4, to: FRI.day - 4, side: 1 },
  { from: FRI.day - 4, to: FRI.left - 4, side: 0 },
  { from: FRI.left - 4, to: FRI.right - 4, side: -1 },
  { from: FRI.right - 4, to: SAME.same - 4, side: 1 },
  { from: SAME.same - 4, to: DURATION, side: 0 },
];
