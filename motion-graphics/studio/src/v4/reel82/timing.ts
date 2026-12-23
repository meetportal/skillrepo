import words from "../../../public/vo/82-hinglish-retro-desktop/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1561;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

const between = (from: number, to: number, k: number) => Math.round(from + (to - from) * k);

export const HOOK = { ok: w(0) + 4, gone: w(0) + 8, send: w(2) + 4, fly: w(2) + 10, stall: w(4) + 6 };
export const SPAM = { hit: beat(w(5)), fall: w(7), close: beat(w(11)), ok: w(12) + 20 };
export const BLOCKED = { front: SPAM.ok + 6, hit: w(15), bar: w(19), close: beat(w(20)), ok: w(21) + 10 };
export const INVOICE = { front: BLOCKED.ok + 6, hit: w(23), slide: w(26) - 4, bounce: w(28), reach: w(29) + 8 };
export const STOP = { cut: w(30) - 1, slide: w(34) - 2, click: w(35) + 9 };
export const TREE = { open: STOP.click + 5, full: STOP.click + 16, rows: [STOP.click + 14, STOP.click + 21, STOP.click + 28], climb: w(38) + 3, root: w(41), wide: w(43) };
export const CHECK = { cut: beat(w(46)), good: w(47), push: w(49) - 8, bad: w(50) };
export const SETUP = { cut: beat(w(52)), tap: w(54), open: w(55) };
export const INSTALL = {
  cut: SETUP.open + 4,
  rows: [
    [w(56) - 6, w(60) + 2],
    [w(60) + 2, w(62) + 2],
    [w(62) + 2, w(65) - 8],
  ] as [number, number][],
};
export const LOCK = { cut: beat(w(65)), touch: w(68) + 2, snap: w(69) + 3 };
export const TEASE = { cut: beat(w(72)), tab: w(73) - 4, dip: w(75) - 4, rise: beat(w(76)) };
export const REPLY = { turn: w(77), ok: between(w(79), w(80), 0.6) };
export const MAKER = { cut: beat(w(80)), rows: [w(81), w(82), w(84)] };
export const OFFER = { cut: beat(w(86)) - 1, free: w(86), start: w(88), url: w(89), pay: w(90), when: w(92), finish: w(94) + 26 };

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(0, 2, w(3) - 3, w(0) - 3),
  caption(3, 5, w(6) - 3),
  caption(6, 10, SPAM.close),
  caption(11, 12, w(13) - 3, SPAM.close),
  caption(13, 15, w(16) - 3),
  caption(16, 17, w(18) - 3),
  caption(20, 21, w(22) - 3, BLOCKED.close),
  caption(22, 23, w(24) - 3),
  caption(24, 29, STOP.cut),
  caption(30, 30, w(31) - 3, STOP.cut),
  caption(31, 33, w(34) - 3),
  caption(34, 35, w(36) - 3),
  caption(36, 36, w(37) - 3),
  caption(37, 41, w(42) - 3),
  caption(42, 45, CHECK.cut),
  caption(52, 55, w(56) - 3, SETUP.cut),
  caption(56, 59, w(60) - 3),
  caption(60, 61, w(62) - 3),
  caption(62, 64, LOCK.cut),
  caption(65, 67, w(68) - 3, LOCK.cut),
  caption(68, 71, TEASE.cut),
  caption(72, 73, w(74) - 3, TEASE.cut),
  caption(74, 76, w(77) - 3),
  caption(77, 79, MAKER.cut),
  caption(80, 82, w(83) - 3, MAKER.cut),
  caption(83, 85, OFFER.cut),
];
