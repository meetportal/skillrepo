import words from "../../../public/vo/152-hinglish-jigsaw-puzzle/words.json";
import type { CaptionLine } from "../kits/jigsaw-puzzle-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1231;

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

export const HOOK = { glide: w(3) };
export const FORCE = { move: w(8), main: w(14), list: w(17) - 2, press: w(18) + 4, buckle: beat(w(19)) };
export const BURST = { tremble: w(22), at: beat(w(25)) };
export const INV = { cam: w(27) - 4, lift: w(28), land: w(31) };
export const FIX = { cut: beat(w(33)), p: [w(35), w(40), w(44)] as const, click: [beat(w(38)), w(43), w(45)] as const };
export const SAFE = { cam: w(47) - 8, grab: w(47) + 14, drop: w(49), tag: w(51) };
export const LAST = { cam: w(52) - 10, enter: w(52), click: beat(w(54)) };
export const BRAND = { pull: w(55) - 4, card: w(57) - 6, rows: [w(57) + 4, w(58), w(59)] as const, warm: w(59) + 8 };
export const OFFER = { cut: beat(w(60)) - 6, free: w(60), url: w(63), pay: w(64), payEnd: wEnd(68) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 2], [3, 7], [8, 10], [11, 13], [14, 16], [17, 18], [19, 21], [22, 26], [27, 29], [30, 32], [33, 34], [35, 36], [37, 39], [40, 43], [44, 46], [47, 48], [49, 51], [52, 54], [55, 59],
];

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = next ? w(next[0]) - 3 : OFFER.cut;
  return caption(a, b, until, a === 0 ? 0 : w(a) - 3);
});

export const HIDDEN: [number, number][] = [[BRAND.card + 12, DURATION]];
