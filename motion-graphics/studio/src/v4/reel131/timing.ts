import words from "../../../public/vo/131-english-courtroom/words.json";
import type { CaptionLine } from "../kits/courtroom-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1545;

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

export const HOOK = { raps: [w(0), w(3)] as const };
export const DOCK = { cut: beat(w(4)), tag: w(6), charge: w(9), spam: w(12) };
export const EXA = { cut: beat(w(13)) - 2, tag: w(14) - 4, from: w(15), circle: w(19) - 2, note: w(20) + 2 };
export const EXB = { cut: beat(w(21)), tag: w(22) - 4, rows: w(23), bracket: w(26), day: w(28), circle: w(30) };
export const GUILTY = { cut: w(31) - 12, hit: w(31) };
export const SENTENCE = { cut: w(32), flip: w(32) + 6, stamps: [w(36), w(36) + 8, w(37) + 2, w(38), w(39) + 6, w(40) + 2] as const, push: w(41) - 4, invoice: w(42) };
export const APPEAL = { cut: beat(w(43)), sign: w(46), signed: w(48) + 18 };
export const EXC = { cut: beat(w(49)), tag: w(50) - 4, cards: [w(51), w(52), w(52) + 12] as const, only: w(55) - 4 };
export const LOG = { cut: beat(w(57)), rows: [w(59), w(60), w(61), w(62), w(62) + 10] as const, limit: w(63), tick: w(66) };
export const MAIN = { cut: w(67) - 1, stamp: w(72) };
export const ACQUIT = { cut: w(73) - 12, hit: w(74) };
export const RELEASE = { cut: w(75) - 3, gate: w(75) + 6, stamp: w(77), out: w(77) + 12 };
export const REPLY = { cut: beat(w(78)), arm: w(78) + 2, land: w(82) };
export const BRIEF = { cut: beat(w(83)), rows: [w(84), w(85) + 4, w(86)] as const };
export const RECORD = { cut: w(87) - 2 };
export const END = DURATION;

export const typeAt = (text: string, from: number, to: number) => [...text].map((_, i) => Math.round(from + ((to - from) * i) / Math.max(1, text.length - 1)));

export const LINES = {
  start: { text: "Start free", at: typeAt("Start free", w(87), w(88) + 10) },
  url: { text: "mailinfra.co", at: typeAt("mailinfra.co", w(90), w(90) + 30) },
  pay: { text: "Pay once it works.", at: typeAt("Pay once it works.", w(91), wEnd(94) - 2) },
};

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(0, 3, DOCK.cut, 0),
  caption(4, 5, w(6) - 3, DOCK.cut),
  caption(6, 8, w(9) - 3),
  caption(9, 12, EXA.cut),
  caption(13, 14, w(15) - 3, EXA.cut),
  caption(15, 18, w(19) - 3),
  caption(19, 20, EXB.cut),
  caption(21, 22, w(23) - 3, EXB.cut),
  caption(23, 27, w(28) - 3),
  caption(28, 30, GUILTY.cut),
  caption(32, 35, w(36) - 3, SENTENCE.cut),
  caption(36, 40, w(41) - 3),
  caption(41, 42, APPEAL.cut),
  caption(43, 48, EXC.cut, APPEAL.cut),
  caption(49, 50, w(51) - 3, EXC.cut),
  caption(51, 52, w(53) - 3),
  caption(53, 56, LOG.cut),
  caption(57, 62, w(63) - 3, LOG.cut),
  caption(63, 66, MAIN.cut),
  caption(67, 72, ACQUIT.cut, MAIN.cut),
  caption(75, 77, REPLY.cut, RELEASE.cut),
  caption(78, 82, BRIEF.cut, REPLY.cut),
  caption(83, 86, RECORD.cut, BRIEF.cut),
];
