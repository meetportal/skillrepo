import words from "../../../public/vo/75-english-evidence-board/words.json";
import type { CaptionLine } from "../kits/evidence-board-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1352;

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

export const HOOK = { travel: w(3) + 14 };
export const SLIPS = { land: w(5) + 10, stopped: beat(w(9)), leave: w(10) - 14 };
export const COPY = { land: w(11) + 8, name: beat(w(13)), stamp: beat(w(16)), note: beat(w(17)), leave: w(20) - 12 };
export const LIST = { land: w(21) + 4, name: beat(w(23)), stamp: beat(w(24)), ticks: [w(25), w(26), w(29), w(30)] as const };
export const RACE = { from: w(31) - 1, to: beat(w(39)) + 2 };
export const WEB = { pull: w(41) - 30, cards: [beat(w(41)), beat(w(43)), beat(w(44))] as const, dye: beat(w(45)), push: beat(w(48)), strain: w(52), over: beat(w(57)) };
export const SNIP = { cut: w(58) - 1, snip: w(62) - 1 };
export const TAGS = { lift: w(63) - 3, land: w(65), tags: [w(65) + 3, w(67) + 3, w(68) + 1] as const, warm: [w(69) - 1, w(70) - 2, w(71)] as const, lit: w(71) + 14 };
export const DAWN = { cut: beat(w(72)), reply: beat(w(76)) };
export const FILE = { cut: beat(w(77)), rows: [w(77) + 11, w(77) + 19, w(77) + 27] as const, warm: w(79), close: w(81) - 2, shut: w(81) + 10, stamp: w(81) + 16 };
export const OFFER = { free: w(82), url: beat(w(85)), pay: w(86), end: wEnd(89) };

export const swingAt = (f: number): [number, number] => {
  const bump = (at: number, a: number) => (f < at ? 0 : a * Math.exp(-(f - at) / 60) * Math.cos((f - at) * 0.085));
  const s = Math.sin(f * 0.043) * 0.7 + bump(0, 3.2) + bump(SLIPS.stopped, 1.6) + bump(RACE.to, 2.6) + bump(WEB.over, 1.8) + bump(SNIP.snip, 1.4);
  return [s, s * 0.35];
};

export const typeAt = (text: string, from: number, to: number) => [...text].map((_, i) => Math.round(from + ((to - from) * i) / Math.max(1, text.length - 1)));

export const LINES = {
  start: { text: "Start free", at: typeAt("Start free", OFFER.free, OFFER.free + 21) },
  url: { text: "mailinfra.co", at: typeAt("mailinfra.co", OFFER.url, OFFER.url + 26) },
  pay: { text: "Pay once it works.", at: typeAt("Pay once it works.", OFFER.pay, OFFER.pay + 27) },
};

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(0, 3, w(4) - 3, 0),
  caption(4, 5, w(6) - 3),
  caption(6, 9, w(10) - 3),
  caption(10, 11, w(12) - 3),
  caption(12, 13, w(14) - 3),
  caption(14, 16, w(17) - 3),
  caption(17, 19, w(20) - 3),
  caption(20, 21, w(22) - 3),
  caption(22, 23, w(24) - 3),
  caption(24, 24, w(25) - 3),
  caption(25, 30, w(31) - 3),
  caption(31, 33, w(34) - 3),
  caption(34, 38, w(39) - 3),
  caption(39, 40, w(41) - 3),
  caption(45, 47, w(48) - 3),
  caption(48, 51, w(52) - 3),
  caption(52, 57, SNIP.cut),
  caption(58, 62, w(63) - 3, SNIP.cut),
  caption(63, 65, w(66) - 3),
  caption(66, 68, w(69) - 3),
  caption(69, 71, DAWN.cut),
  caption(72, 74, w(75) - 3, DAWN.cut),
  caption(75, 76, FILE.cut),
  caption(77, 81, w(82) - 3, FILE.cut),
];
