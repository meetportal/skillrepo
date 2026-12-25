import words from "../../../public/vo/87-english-receipt-printer/words.json";
import type { CaptionLine } from "../kits/receipt-counter-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1215;

const word = (i: number) => {
  const found = words[i];
  if (!found) throw new Error(`no word ${i}`);
  return found;
};

export const w = (i: number) => Math.round((VO_AT + word(i).start) * FPS);
export const wEnd = (i: number) => Math.round((VO_AT + word(i).end) * FPS);

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const HOOK = { head: -72, tag: -60, rule: -52, title: -9, sub: 5, dash: w(5), push: w(8) - 20, wide: w(12) };
export const ITEMS = {
  one: w(8),
  every: w(10),
  convenient: w(11),
  warm: w(12),
  skipped: w(13),
  huge: w(16),
  day: w(19),
  bold: w(21),
};
export const BOTTOM = { rule: w(22), creep: w(25), creepDur: w(28) - w(25), lead: w(30), name: w(31) };
export const STRIKE = { enter: w(32) - 10, one: w(33) - 4, two: w(34) - 2, len: 9, leave: w(35) + 8 };
export const TEAR = { okay: w(36), pull: w(38) - 7, rip: w(38) - 2, gone: w(38) + 8 };
export const BACK = { cut: w(38) + 4, land: w(38) + 13, stamp: w(39) + 3, lift: w(39) + 19, spiked: w(39) + 30, out: beat(w(40) + 16) };
export const NEW = {
  head: w(39) - 6,
  tag: w(39) + 2,
  rule: w(39) + 8,
  title: w(40),
  sub: w(40) + 9,
  dash: w(40) + 18,
  domains: w(42),
  d: [w(43), w(43) + 12, w(46) + 1] as const,
  warm: w(48),
  ramp: w(49) + 4,
  pace: w(51),
  dots: w(56),
};
export const TOTAL = { rule: w(60) - 12, label: w(60), replies: w(61), cut: w(61) + 12, from: w(61) + 20, msg: w(61) + 30, msg2: w(61) + 40 };
export const BRAND = { display: w(61) + 10, rung: w(63) + 6, logo: w(65) + 2, rule: w(68) - 2, tilt: w(61) + 13, back: w(68) - 6 };
export const OFFER = { start: w(69), url: w(72), pay: w(75), until: w(77), feed: wEnd(79) - 10, end: wEnd(79) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(0, 3, w(4) - 3, 0),
  caption(4, 6, w(7) - 3),
  caption(7, 10, w(11) - 3),
  caption(11, 11, w(12) - 3),
  caption(12, 13, w(14) - 3),
  caption(14, 19, w(20) - 3),
  caption(20, 21, w(22) - 3),
  caption(22, 25, w(26) - 3),
  caption(26, 28, w(29) - 3),
  caption(29, 31, w(32) - 3),
  caption(32, 35, w(36) - 3),
  caption(36, 36, w(37) - 3),
  caption(37, 39, w(40) - 3),
  caption(40, 41, w(42) - 3),
  caption(42, 43, w(44) - 3),
  caption(44, 46, w(47) - 3),
  caption(47, 49, w(50) - 3),
  caption(50, 53, w(54) - 3),
  caption(54, 56, w(57) - 3),
  caption(57, 59, w(60) - 3),
  caption(62, 64, w(65) - 3),
  caption(65, 68, w(69) - 3),
];
