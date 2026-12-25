import words from "../../../public/vo/157-hinglish-sorting-line/words.json";
import type { CaptionLine } from "../kits/sorting-floor-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1680;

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

export const HOOK = { cut: w(3) - 2 };
export const INTRO = { belt: w(5), one: w(7), push: w(10) };
export const NAMES = { invoice: w(11), offer: w(12), support: w(14) };
export const FLOOD = { cut: w(16) - 1, pour: w(17), big: w(22), cold: w(24), stop: w(25) + 20 };
export const SAME = { cut: w(26) - 3, domain: w(28), speed: w(30), fast: w(32) };
export const SCAN = { cut: w(34) - 3, stop: w(36), red: w(37), open: w(38), spam: w(39), bin: w(40) };
export const INV = { tip: w(43), fall: w(45), tag: w(48), sad: w(49) };
export const REDO = { toh: w(50), wipe: w(53) - 8, draw: w(54), out: w(56) - 8 };
export const LINES = { cut: w(56) - 8, lights: [w(58), w(60), w(61) + 6] as const, domains: [w(62), w(63), w(64)] as const };
export const OVEN = { move: w(65) - 4, oven: w(67), slow: w(68), warm: wEnd(70) };
export const GATE = { move: w(71) - 4, gate: w(73), roz: w(74), utne: w(76), sahi: w(78) };
export const MAIN = { cut: w(80) - 1, sign: w(81), invoices: w(83), kaam: w(85) };
export const REPLY = { move: w(88), end: w(91), drop: w(93) - 12, fill: w(96), card: w(96) - 4 };
export const BRAND = { pull: w(99), logo: w(101), rows: [w(101) + 6, w(102), w(103)] as const };
export const OFFER = { cut: w(104) - 8, free: w(104), url: w(106), under: w(106) + 14, pay: w(108), payEnd: wEnd(112) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 4],
  [5, 10],
  [16, 21],
  [22, 25],
  [26, 29],
  [30, 33],
  [34, 36],
  [37, 40],
  [41, 45],
  [46, 49],
  [50, 55],
  [56, 61],
  [62, 64],
  [65, 67],
  [68, 70],
  [71, 73],
  [74, 79],
  [80, 81],
  [82, 87],
  [88, 92],
  [93, 98],
  [99, 103],
];

const STARTS: Record<number, number> = { 0: 0 };
const ENDS: Record<number, number> = { 10: NAMES.invoice - 4, 103: OFFER.cut };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? STARTS[next[0]] ?? w(next[0]) - 3 : OFFER.cut);
  return caption(a, b, until, STARTS[a] ?? w(a) - 3);
});
