import words from "../../../public/vo/147-english-museum-exhibit/words.json";
import type { GuideLine } from "../kits/museum-exhibit-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1471;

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

export const HOOK = { title: w(3), on: w(13) - 2 };
export const PLAQUE = { push: w(14) - 14, rows: [w(17), w(19), w(23)] as const, tag: w(23) + 4 };
export const FOLDER = { pan: w(25) - 14, spot: w(27), ended: w(33) };
export const RARE = { pan: beat(w(35)), spot: w(38) - 2, stamps: [w(41), w(41) + 9, w(43)] as const, label: w(40) };
export const MODERN = { pan: beat(w(44)) - 2, dur: 46, sign: w(48) };
export const DOMAINS = { lit: [w(50), w(51), w(52)] as const };
export const WARM = { tilt: w(58) - 8, start: w(60), end: wEnd(65), days: 5 };
export const MAIN = { pan: w(66) - 12, dome: w(70), land: w(72), tag: w(72) + 8 };
export const FINAL = { pan: w(73) - 8, spot: w(75), reveal: w(77) - 2, sign: w(79) - 6, clip: w(80) };
export const BRAND = { pan: wEnd(81) - 26, logo: w(82), rows: [w(82) + 4, w(82) + 13, w(82) + 22] as const };
export const SHOP = { pan: w(87) - 11, free: w(87), url: w(90), under: w(90) + 26, pay: w(91), payEnd: wEnd(96) };

const line = (from: number, to: number, until?: number): GuideLine => ({
  from: w(from) - 3,
  to: until ?? (words[to + 1] ? w(to + 1) - 3 : wEnd(to) + 20),
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const GUIDE: GuideLine[] = [
  line(0, 2, w(4)),
  line(7, 13, PLAQUE.push + 10),
  line(25, 28),
  line(29, 34, w(35) - 3),
  line(35, 39),
  line(44, 49, w(50) - 3),
  line(50, 52),
  line(53, 57, w(58) - 3),
  line(58, 60),
  line(61, 65, w(66) - 3),
  line(66, 68),
  line(69, 72, w(73) - 3),
  line(73, 76, w(77) - 3),
  line(79, 81, BRAND.pan),
];
