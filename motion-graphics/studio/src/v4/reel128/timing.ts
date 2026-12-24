import words from "../../../public/vo/128-hinglish-cricket-commentary/words.json";
import type { CaptionLine } from "../kits/cricket-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1321;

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

export const HOOK = { bounce: w(3) - 14, hit: w(3), gone: w(3) + 12 };
export const LIST = { cut: beat(w(6)), first: beat(w(6)) + 4, every: 7, count: 10 };
export const CATCH = { cut: beat(w(12)), leap: w(14) - 12, take: w(14), land: w(14) + 12 };
export const NAME = { cut: beat(w(15)), plate: w(18) };
export const REVIEW = { cut: w(20), domain: w(26), same: w(27), invoice: w(29), invoiceRow: w(30), pending: wEnd(32) - 18 };
export const OUT = { at: beat(w(33)) };
export const ORDER = { cut: beat(w(34)), rows: [beat(w(34)) + 4, beat(w(34)) + 18, beat(w(34)) + 32] as const, own: [w(41), w(44), w(45)] as const, bench: w(46) };
export const RUNS = { cut: w(47), runs: [w(47) + 4, w(49) + 14] as const, len: 34, days: [w(50), w(50) + 8, w(51)] as const, safe: w(52) };
export const REST = { cut: beat(w(55)), sign: w(57), safe: w(59) };
export const SHOT = { cut: beat(w(60)), lift: w(63) - 6, hit: beat(w(64)) };
export const SIX = { cut: beat(w(64)) + 10, land: w(66), reply: w(68) };
export const BRAND = { cut: beat(w(71)), rows: [w(72), w(72) + 8, w(73)] as const, logo: w(73), warm: w(74), limit: w(75) };
export const OFFER = { cut: beat(w(76)), free: w(76), start: w(78), url: w(79) + 4, pay: w(80), kare: w(84) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 1], [2, 5], [6, 7], [8, 11], [12, 14], [15, 17], [20, 21], [22, 25], [26, 28], [29, 32],
  [34, 37], [38, 40], [41, 44], [45, 46], [47, 49], [50, 51], [52, 54], [55, 56], [57, 59],
  [60, 61], [62, 64], [65, 67], [71, 72], [73, 75],
];

const STARTS: Record<number, number> = { 0: 0, 6: LIST.cut, 12: CATCH.cut, 15: NAME.cut, 20: REVIEW.cut + 6, 34: ORDER.cut, 47: RUNS.cut, 55: REST.cut, 60: SHOT.cut, 65: SIX.cut + 6, 71: BRAND.cut };
const ENDS: Record<number, number> = { 14: CATCH.take, 17: NAME.plate - 2, 32: OUT.at - 2, 46: RUNS.cut - 1, 54: REST.cut, 59: SHOT.cut, 64: SIX.cut + 6, 67: SIX.reply - 3, 75: OFFER.cut, 5: LIST.cut, 11: CATCH.cut };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? w(next[0]) - 3 : OFFER.cut);
  return caption(a, b, until, STARTS[a] ?? w(a) - 3);
});
