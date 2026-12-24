import words from "../../../public/vo/134-english-tarot-reading/words.json";
import type { CaptionLine } from "../kits/tarot-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1397;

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

export const HOOK = { hand: w(1), tap: w(3), pull: w(5) - 4, deal: [w(5) - 2, w(5) + 7, w(5) + 16] as const };
export const PAST = { move: w(7) + 2, hand: w(10) - 18, flip: w(10) };
export const TOWER = { push: w(11), stream: w(12), plaque: w(16), strike: w(20) - 2, spam: w(21) };
export const INVOICE = { move: w(22) - 4, drop: w(22), land: w(24) + 10 };
export const PRESENT = { move: w(25) - 10, hand: w(28) - 18, flip: w(28), push: w(29), sign: w(33) };
export const FUTURE = { cut: beat(w(35)), hand: w(35) + 4, tap: w(37), hm: w(38), pan: w(39) - 6 };
export const LANTERNS = { drop: [w(41) - 6, w(41) + 4, w(42) - 4] as const, cold: w(43), warm: [w(47), w(47) + 8, w(47) + 16] as const, few: w(50), day: w(54) };
export const SAFE = { cut: beat(w(55)), glow: w(58), lid: w(59) - 2, lock: w(60) + 2, seal: w(64), push: w(60) };
export const STAR = { cut: w(65) - 3, hand: w(66) - 14, flip: w(66) };
export const REPLY = { rise: w(67), land: w(68) + 8, seal: w(70) };
export const BRAND = { cut: beat(w(71)), logo: w(71), rows: [w(72), w(73), w(74)] as const, warm: w(75) - 4, limit: w(75) + 6 };
export const OFFER = { cut: w(76) - 6, open: w(76) - 4, free: w(76), url: w(79), under: w(79) + 18, pay: w(80), payEnd: wEnd(85) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 4], [5, 6], [7, 8], [11, 16], [17, 21], [22, 24], [25, 26], [29, 34], [35, 37], [38, 40], [41, 42], [43, 46], [47, 49], [50, 54], [55, 59], [60, 64], [67, 70], [71, 75],
];

const STARTS: Record<number, number> = { 0: 0 };
const ENDS: Record<number, number> = { 8: PAST.flip, 26: PRESENT.flip, 34: FUTURE.cut, 64: STAR.cut, 75: OFFER.cut };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? STARTS[next[0]] ?? w(next[0]) - 3 : OFFER.cut);
  return caption(a, b, until, STARTS[a] ?? w(a) - 3);
});
