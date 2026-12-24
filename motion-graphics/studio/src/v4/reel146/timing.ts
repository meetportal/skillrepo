import words from "../../../public/vo/146-hinglish-kirana-ledger/words.json";
import type { CaptionLine } from "../kits/kirana-ledger-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1322;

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

export const HOOK = { khaata: w(6), glide: w(7) - 8, bola: w(14), poora: w(15), udhaar: w(17), end: wEnd(18) };
export const ASK = { lift: w(19), push: w(19) };
export const MANA = { cross: w(24), word: w(25) - 2 };
export const SPAM = { cut: beat(w(27)), title: beat(w(27)) + 1, sub: w(30), naya: w(34), list: w(37), listEnd: wEnd(41) - 2, mana: w(42) };
export const INV = { glide: wEnd(42) + 7, dom: w(45), sub: w(47) + 2, list: w(49) - 2, cross: w(50), slip: w(51) - 8, pin: w(53), stamp: w(54) };
export const FIX = { cut: beat(w(56)), title: w(56) + 4, rules: w(61), tabs: [w(61) + 4, w(61) + 9, w(61) + 14] as const, doms: [w(63) + 1, w(64) + 9, w(65) + 15] as const };
export const ROZ = { days: w(66) + 2, ticks: w(70) + 2 };
export const TRUST = { stars: w(74) + 2 };
export const REPLY = { hold: w(80), note: w(82) - 6, pin: w(82) + 4 };
export const BRAND = { glide: w(85) - 6, card: w(87) - 8, rows: [w(87) + 6, w(88), w(88) + 8] as const, warm: w(89) - 4 };
export const OFFER = { glide: w(89) - 2, free: w(90), url: wEnd(93) - 2, pay: w(94) + 18, payEnd: wEnd(98) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 2], [3, 6], [7, 9], [10, 14], [15, 18], [19, 23], [24, 26], [27, 29], [30, 33], [34, 35], [36, 41], [42, 42], [43, 46], [47, 49], [50, 55], [56, 60], [61, 62], [63, 65], [66, 69], [70, 73], [74, 76], [77, 79], [80, 81], [82, 84], [85, 86], [87, 89],
];

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = next ? w(next[0]) - 3 : OFFER.free - 2;
  return caption(a, b, until, a === 0 ? 0 : w(a) - 3);
});

export const HIDDEN: [number, number][] = [
  [w(15) - 3, w(19) - 3],
  [MANA.cross - 3, w(27) - 3],
  [SPAM.mana - 3, INV.glide + 6],
];
