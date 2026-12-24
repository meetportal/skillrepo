import words from "../../../public/vo/138-english-chain-reaction/words.json";
import type { CaptionLine } from "../kits/chain-reaction-pro";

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

export const HOOK = { push: w(1), pull: w(2) };
export const RUN = { first: w(1) + 6, gap: 7, n: 20, list: w(11) };
export const MAIN = { hit: w(13) - 2, tip: w(16) + 4, land: w(17) };
export const FILTER = { flick: w(17) + 1, land: w(19) - 2, flag: w(19) + 2 };
export const POUR = { start: w(20) + 2, gap: 6, n: 7, bin: w(24) };
export const SCALE = { push: w(25) - 6, dip: w(27), drop: w(29) };
export const SHELF = { tilt: w(30) - 6, yank: w(30) + 4, gap: 6, invoice: w(32) - 2, fall: w(33), bin: w(35) };
export const BUILD = { cut: beat(w(37)), chute: w(44) + 6 };
export const TRACKS = { drop: [beat(w(37)) + 6, w(39) + 3, w(42)] as const, hop: [w(43), w(43) + 9, w(44)] as const, tags: [w(45), w(46), w(46) + 13] as const, cold: w(49) };
export const ROLL = { open: w(51), day: w(58) - 6, few: w(56) };
export const SIDE = { pan: w(59) - 6, dome: w(63) - 4, safe: w(64) + 4 };
export const END = { cut: beat(w(68)), roll: w(74) - 14, bell: w(76), card: w(76) + 4 };
export const BRAND = { tilt: w(77) - 6, logo: w(77), rows: [w(77) + 4, w(77) + 14, w(78), w(78) + 10, w(80)] as const, warm: w(78) + 8 };
export const OFFER = { cut: w(81) - 3, free: w(81), url: w(84), under: w(84) + 20, pay: w(85), payEnd: wEnd(90) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 1], [2, 5], [6, 8], [9, 12], [13, 16], [17, 19], [20, 24], [25, 27], [28, 29], [30, 32], [33, 36], [37, 39], [40, 42], [43, 44], [45, 46], [47, 50], [51, 54], [55, 58], [59, 62], [63, 67], [68, 71], [72, 76], [77, 78], [79, 80],
];

const STARTS: Record<number, number> = { 0: 0 };
const ENDS: Record<number, number> = { 36: BUILD.cut, 76: END.card, 80: OFFER.cut };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? STARTS[next[0]] ?? w(next[0]) - 3 : OFFER.cut);
  return caption(a, b, until, STARTS[a] ?? w(a) - 3);
});
