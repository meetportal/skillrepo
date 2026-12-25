import words from "../../../public/vo/154-english-movie-trailer/words.json";
import type { CaptionLine } from "../kits/movie-trailer-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1066;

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

export const HOOK = { lines: [-8, w(3), w(5), w(7)] as const, glow: w(8) };
export const CO = { cut: beat(w(9)), sent: w(11), domain: w(13), sign: w(15) };
export const ALL = { cut: beat(w(16)), words: [w(16), w(17), w(18)] as const };
export const SPAM = { cut: beat(w(19)) };
export const INV = { cut: beat(w(20)), stamp: w(26) };
export const NOW = { cut: beat(w(27)) };
export const STAR = { cut: beat(w(28)), lit: [w(28), w(29), w(30)] as const };
export const WARM = { cut: beat(w(31)), rise: w(32) - 2, end: wEnd(33) + 6 };
export const SAFE = { cut: beat(w(34)), dome: w(37) - 4, badge: w(38) };
export const REPLY = { cut: beat(w(39)), card: w(40) - 6, tag: wEnd(40), change: beat(w(41)), more: [w(41) + 6, w(42)] as const };
export const BRAND = { cut: beat(w(43)), presents: w(44), rows: [beat(w(43)) - 8, beat(w(43)) - 6, beat(w(43)) - 4, beat(w(43)) - 2, beat(w(43))] as const };
export const CTA = { cut: beat(w(45)), free: w(45), url: w(48), under: w(48) + 14, pay: w(49), payEnd: wEnd(52) };

const caption = (from: number, to: number, start: number, until: number): CaptionLine => ({
  from: start,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(9, 12, CO.cut, w(13) - 3),
  caption(13, 15, w(13) - 3, ALL.cut),
  caption(20, 21, INV.cut, w(22) - 3),
  caption(22, 26, w(22) - 3, NOW.cut),
  caption(28, 30, STAR.cut, WARM.cut),
  caption(31, 33, WARM.cut, SAFE.cut),
  caption(34, 38, SAFE.cut, REPLY.cut),
];
