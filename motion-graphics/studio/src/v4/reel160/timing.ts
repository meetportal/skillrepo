import words from "../../../public/vo/160-hinglish-lock-screen/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1490;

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

export const HOOK = { subah: w(0), phone: w(4), nazar: w(7), tap: w(7) + 8, open: w(7) + 14 };
export const NIGHT = { card: w(8) - 4, cold: w(10), company: w(14), domain: w(15) };
export const FLOOD = {
  start: w(17) - 2,
  again: w(19),
  fail1: w(20) - 2,
  fail2: w(22) - 2,
  client: w(24) - 2,
  invoice: w(25),
  zero: w(29) - 2,
  none: w(33),
  spill: wEnd(33) - 16,
  glow: wEnd(33) - 6,
};
export const FLIP = { down: w(34), lapse: w(34) + 16, up: w(40) - 4 };
export const SETUP = {
  page: w(40) + 10,
  domains: w(44) - 4,
  rowA: w(44) + 4,
  rowB: w(46),
  alag: w(47),
  chipB: w(48),
  warm: w(50) - 4,
  week: w(51),
  weekEnd: w(53) + 22,
  roz: w(54),
  mails: w(57),
  main: w(58) - 4,
  sirf: w(60),
  invoices: w(61),
};
export const DAWN = { sleep: w(64) - 4, lapse: w(64), wake: w(66) - 6 };
export const REPLY = { one: w(70) - 2, two: w(71) - 2, kab: w(72) };
export const BRAND = { yeh: w(75), card: w(77) - 6 };
export const CTA = { grow: w(80) - 4, free: w(80), start: w(82), karo: w(83), url: w(83) + 8, paise: w(84), tab: w(85), jab: w(86), kaam: w(87), kare: w(88), end: wEnd(88) };

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

const caption = (a: number, b: number, to: number): CaptionLine => ({
  from: w(a) - 3,
  to,
  words: words.slice(a, b + 1).map((x, k) => ({ text: x.text, at: w(a + k) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(0, 3, w(4) - 3),
  caption(4, 7, HOOK.tap + 6),
  caption(8, 11, w(12) - 3),
  caption(12, 13, w(14) - 3),
  caption(14, 16, w(17) - 3),
  caption(17, 19, FLOOD.fail1),
  caption(29, 33, FLIP.down - 3),
  caption(34, 37, w(38) - 3),
  caption(38, 43, w(44) - 3),
  caption(44, 49, w(50) - 3),
  caption(50, 53, w(54) - 3),
  caption(54, 57, w(58) - 3),
  caption(58, 59, w(60) - 3),
  caption(60, 63, w(64) - 3),
  caption(64, 65, w(66) - 3),
  caption(66, 69, w(70) - 3),
  caption(70, 71, REPLY.kab - 3),
  caption(75, 79, CTA.grow),
];
