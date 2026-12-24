import words from "../../../public/vo/136-english-trading-cards/words.json";
import type { CaptionLine } from "../kits/trading-cards-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1426;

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

export const HOOK = { pull: w(4) - 4 };
export const PLAY = { lift: w(9) - 8, slam: w(10), main: w(12), push: w(13) + 10 };
export const ART = { push: w(14), gem: w(15), invoice: w(21), contract: w(24) };
export const SPAMMING = { pull: w(27) - 6, slams: [w(29), w(32), w(34), w(36), w(36) + 13, w(37) - 4] as const };
export const BURN = { start: w(37), peak: w(39), end: w(39) + 26 };
export const SPAM = { stamp: w(40), touch: w(41), touchEnd: wEnd(44) };
export const DECK = { cut: beat(w(45)), deal: [beat(w(45)) - 8, w(46) + 2, w(48) + 4] as const };
export const COMMON = { flip: [w(50), w(51), w(51) + 14] as const, cold: w(52), tag: w(56), spare: w(58) };
export const LEVEL = { push: w(61) - 6, stars: w(62), few: w(66), day: w(70) };
export const BINDER = { cut: w(71) - 3, slide: w(72), land: w(74), safe: w(77) };
export const DRAW = { cut: beat(w(78)), draw: w(80), flip: w(83), holo: w(84) };
export const BRAND = { cut: beat(w(85)), logo: w(85), rows: [w(86), w(88), w(89)] as const, warm: w(90) - 4, safe: w(90) + 4 };
export const OFFER = { cut: w(91) - 6, free: w(91), url: w(94), under: w(94) + 18, pay: w(95), payEnd: wEnd(100) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 4], [5, 10], [11, 13], [14, 16], [17, 21], [22, 26], [27, 30], [31, 33], [34, 36], [37, 39], [41, 44], [45, 49], [50, 51], [52, 55], [56, 57], [58, 60], [61, 65], [66, 70], [71, 73], [74, 77], [78, 82], [85, 88], [89, 90],
];

const STARTS: Record<number, number> = { 0: 0 };
const ENDS: Record<number, number> = { 39: SPAM.stamp, 44: DECK.cut, 77: DRAW.cut, 82: DRAW.flip, 90: OFFER.cut };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? STARTS[next[0]] ?? w(next[0]) - 3 : OFFER.cut);
  return caption(a, b, until, STARTS[a] ?? w(a) - 3);
});
