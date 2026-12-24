import words from "../../../public/vo/143-hinglish-railway-platform/words.json";
import type { CaptionLine } from "../kits/railway-platform-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1410;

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

export const HOOK = { talk: w(0), cut: beat(w(4)) };
export const EXP = { name: w(4), plate: w(9), list: w(11), roll: w(15) };
export const INV = { cut: beat(w(18)), inv: w(20), jode: w(24) };
export const HEAVY = { cut: beat(w(27)), bhaari: w(29) };
export const POINTS = { cut: beat(w(31)), blades: w(32) + 10, spam: w(33), mod: w(37) };
export const YARD = { saare: w(41), inv: w(43), gate: wEnd(44) - 14 };
export const NEW = { cut: beat(w(45)), title: w(45), rows: [w(47), w(48), w(49)] as const };
export const TRACKS = { cut: beat(w(50)), plates: [w(50), w(53), w(55)] as const, coaches: [w(56), w(57), w(58)] as const, time: w(59), go: [w(59), w(60), w(60) + 10] as const };
export const MAIN = { cut: beat(w(61)), glide: w(65), safe: w(68) };
export const JN = { cut: beat(w(69)), stop: w(74), reply: w(75), tick: w(77) };
export const TT = { cut: beat(w(78)), rows: [w(79), w(80), w(81) - 6] as const, brand: w(81), safe: w(82) };
export const OFFER = { glide: w(84) - 18, free: w(84), url: w(87), pay: w(88), payEnd: wEnd(92) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 3], [4, 6], [7, 10], [11, 14], [15, 17], [18, 22], [23, 26], [27, 30], [31, 32], [33, 36], [37, 40], [41, 42], [43, 44], [47, 49], [50, 53], [54, 55], [56, 58], [59, 60], [61, 64], [65, 68], [69, 71], [72, 74], [75, 77], [78, 80], [81, 83],
];

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = !next ? OFFER.free - 4 : next[0] - b > 1 ? NEW.cut : w(next[0]) - 3;
  return caption(a, b, until, a === 0 ? 0 : w(a) - 3);
});
