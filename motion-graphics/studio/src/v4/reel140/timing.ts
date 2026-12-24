import words from "../../../public/vo/140-english-safety-card/words.json";
import type { CaptionLine } from "../kits/safety-card-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1336;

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

export const HOOK = { review: w(5), card: w(7) };
export const EMAIL = { pan: w(8) - 10, tag: w(11) };
export const CROWD = { pan: w(13) - 8, first: w(15), last: w(23) + 4, n: 12 };
export const MASKS = { push: w(24) - 4, drop: w(26) - 2, red: w(26), title: w(28), grab: w(28) + 8 };
export const INVOICE = { pan: w(29) - 10, slide: w(30) + 2, land: w(35), same: w(40), ring: w(41) };
export const BRACE = { cut: beat(w(42)), pose: w(42) };
export const EXITS = { pan: beat(w(43)), lit: [w(46), w(47), w(49)] as const, tags: [w(50), w(51), w(52)] as const, walk: w(53), cold: w(55) };
export const WARM = { pan: w(57) - 8, meter: w(58), days: [w(58), w(61), w(63)] as const, end: w(64) + 8 };
export const FIRST = { pan: w(65) - 10, drop: w(66), on: w(67), check: w(71), assist: w(72), done: w(74) };
export const REPLY = { pan: w(75) - 10, card: w(76) - 2, tick: w(79) };
export const BRAND = { pan: w(80) - 14, logo: w(80), rows: [w(80) + 6, w(81), w(83), w(84)] as const, secure: w(85) - 4 };
export const OFFER = { flip: w(86) - 8, back: w(86) + 1, free: w(86) + 4, url: w(89), under: w(89) + 20, pay: w(90), payEnd: wEnd(93) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [13, 16], [17, 23], [29, 32], [33, 35], [36, 41], [43, 45], [46, 49], [50, 52], [53, 56], [57, 59], [60, 64], [65, 68], [69, 71], [72, 74], [75, 76], [80, 82], [83, 85],
];

const STARTS: Record<number, number> = {};
const ENDS: Record<number, number> = { 23: MASKS.drop - 4, 41: BRACE.cut, 76: w(77) + 6, 85: OFFER.flip };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? STARTS[next[0]] ?? w(next[0]) - 3 : OFFER.flip);
  return caption(a, b, until, STARTS[a] ?? w(a) - 3);
});
