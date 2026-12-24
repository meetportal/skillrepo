import words from "../../../public/vo/135-hinglish-vending-machine/words.json";
import type { CaptionLine } from "../kits/vending-machine-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1364;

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

export const HOOK = { cut: w(3) };
export const INTRO = { push: w(4) - 6, key: w(5), press: w(6), type: w(6) + 4 };
export const FEED = { cut: w(7) - 3, stack: w(8) - 6, cram: w(10), all: beat(w(11)), spin: w(11) };
export const JAM = { push: w(13), creep: w(13) + 4, catch: w(14) };
export const SHAKE = { cut: w(16) - 3, rock: w(16), hit: w(17), push: w(17) - 10, still: w(18) };
export const INVOICE = { cut: w(20) - 2, move: w(22) - 4, stuck: w(25), pull: w(27), labels: w(28), one: w(29), domain: w(31) };
export const SPAM = { cut: w(35) - 2, trust: w(37), off: w(39), sign: w(39) + 4 };
export const NEW = { cut: beat(w(42)), on: w(44) - 6 };
export const SLOTS = { push: w(45) - 4, names: [w(46), w(48), w(50)] as const };
export const DAILY = { cut: beat(w(51)), feed: w(52), wide: w(54) - 8, days: [w(54), w(56) + 5, w(58) + 7] as const };
export const MAIN = { pan: w(59) - 2, lock: w(65), tag: w(65) + 8, glow: w(60) };
export const KHAT = { cut: beat(w(66)), turn: w(67), drop: w(68), land: w(68) + 10 };
export const REPLY = { follow: w(68) + 4, flap: w(69) - 4, rise: w(69), tick: w(70) };
export const BRAND = { cut: w(71) - 3, tag: w(71), logo: w(73), rows: [w(73) + 4, w(74), w(75)] as const, warm: w(75) + 6, limit: w(75) + 12 };
export const OFFER = { cut: w(76) - 6, free: w(76), url: w(79) + 2, under: w(79) + 16, pay: w(80), payEnd: wEnd(84) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 3], [4, 6], [7, 10], [11, 12], [13, 15], [16, 17], [18, 19], [20, 26], [27, 34], [35, 38], [39, 41], [42, 44], [45, 50], [51, 53], [54, 58], [59, 60], [61, 65], [66, 68], [69, 70], [71, 75],
];

const STARTS: Record<number, number> = { 0: 0 };
const ENDS: Record<number, number> = { 75: OFFER.cut };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? STARTS[next[0]] ?? w(next[0]) - 3 : OFFER.cut);
  return caption(a, b, until, STARTS[a] ?? w(a) - 3);
});
