import words from "../../../public/vo/130-english-swipe-match/words.json";
import type { CaptionLine } from "../kits/swipe-match-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1307;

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

export const HOOK = { a: w(1) + 2, b: w(3) + 8, c: w(6), cDrag: w(6) - w(4), d: w(11), dDrag: w(11) - w(7), left: [w(4), wEnd(6) + 6] as const, right: [w(7), wEnd(12) - 4] as const };
export const PROFILE = { badge: w(13), flags: [w(17), w(19), w(23)] as const, pour: w(21), zoom: w(16), back: w(25) - 14 };
export const NOPE = { drag: w(25), stamp: w(26), fly: w(26) + 14 };
export const REMEMBER = { tag: w(29), invoice: w(32), drag: w(34), stamp: w(35), fly: w(35) + 8, more: [w(35) + 16, w(35) + 23] as const };
export const EDIT = { cut: w(36), tiles: [w(42), w(43), w(44)] as const, cold: w(46) };
export const PACE = { scroll: w(48) - 10, warm: w(48), more: [w(53), w(56)] as const };
export const MAIN = { scroll: w(57) - 10, off: w(60), safe: w(63) };
export const LIKE = { cut: beat(w(64)), stamp: w(66), fly: w(66) + 10 };
export const MATCH = { at: LIKE.stamp + 22, title: w(67), match: w(69) };
export const CHAT = { cut: beat(w(70)) - 2, reply: w(71) };
export const BRAND = { cut: beat(w(73)), rows: [w(74), w(77), w(78)] as const, warm: w(79), hidden: w(79) + 8 };
export const OFFER = { cut: beat(w(80) - 4), start: w(80), url: w(83), pay: w(84), heart: w(89) + 30 };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 3], [4, 6], [7, 12], [13, 16], [17, 18], [19, 24], [25, 26], [27, 29], [30, 35], [36, 40], [41, 43], [44, 47],
  [48, 52], [53, 56], [57, 59], [60, 63], [64, 66],
];

const STARTS: Record<number, number> = { 0: 0, 36: EDIT.cut, 64: LIKE.cut };
const ENDS: Record<number, number> = { 66: MATCH.at };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? (STARTS[next[0]] ?? w(next[0]) - 3) : OFFER.cut);
  return caption(a, b, until, STARTS[a] ?? w(a) - 3);
});
