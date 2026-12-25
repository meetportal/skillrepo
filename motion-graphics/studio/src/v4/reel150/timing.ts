import words from "../../../public/vo/150-english-escape-room/words.json";
import type { CaptionLine } from "../kits/escape-room-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1246;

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

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const HOOK = { rattle: w(1), pulse: w(4), out: w(8), tryAt: w(9) - 4, room: w(11) };
export const CLUE1 = { cut: beat(w(12)), sweep: w(14), domain: w(19), ring: w(20) };
export const CLUE2 = { cut: beat(w(21)), sweep: w(23), day: w(28), ring: w(29) };
export const CAGE = { cut: beat(w(30)), light: w(33), stamp: w(36), pulse: w(36) + 2, too: w(39) };
export const CODE = { cut: beat(w(40)), spin: w(43) - 4 };
export const FIX = {
  start: [w(44) - 2, w(50) - 4, w(53), w(58) + 6] as const,
  land: [w(45) + 4, w(51) + 4, w(54) + 6, w(61) + 2] as const,
  click: w(65),
};
export const OUT = { cut: beat(w(66)), open: beat(w(66)) + 2, reply: w(68) - 2, badge: w(72) };
export const BRAND = { cut: beat(w(73)), rows: [w(73) + 6, w(73) + 12, w(73) + 18, w(74), w(75), w(76)] as const };
export const CTA = { cut: beat(w(77)), free: w(77), url: w(80), under: w(80) + 16, pay: w(81), payEnd: wEnd(84) };

const caption = (from: number, to: number, start: number, until: number): CaptionLine => ({
  from: start,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 5], [6, 11], [12, 13], [14, 16], [17, 20], [21, 22], [23, 29], [30, 32], [33, 36], [37, 39], [40, 43],
  [44, 45], [46, 48], [49, 51], [52, 54], [55, 57], [58, 61], [62, 64], [65, 65], [66, 67], [68, 72], [73, 76],
];

const STARTS: Record<number, number> = { 0: 0, 12: CLUE1.cut, 21: CLUE2.cut, 30: CAGE.cut, 40: CODE.cut, 66: OUT.cut, 73: BRAND.cut };
const ENDS: Record<number, number> = { 11: CLUE1.cut, 20: CLUE2.cut, 29: CAGE.cut, 39: CODE.cut, 65: OUT.cut, 72: BRAND.cut, 76: CTA.cut };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? STARTS[next[0]] ?? w(next[0]) - 3 : CTA.cut);
  return caption(a, b, STARTS[a] ?? w(a) - 3, until);
});
