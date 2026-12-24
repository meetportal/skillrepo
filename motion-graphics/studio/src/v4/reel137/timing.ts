import words from "../../../public/vo/137-english-choose-path/words.json";
import type { CaptionLine } from "../kits/choose-path-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1351;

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

export const HOOK = { first: w(5), sack: w(6) };
export const ASK = { move: w(9) - 4, today: w(11), domain: w(17), setup: w(19) };
export const CHOSE = { reach: w(24), tick: beat(w(26)), turn: beat(w(26)) + 12 };
export const STORM = { fly: w(27) - 2, spam: beat(w(31)) };
export const INVOICE = { turn: beat(w(32)) - 6, drop: w(34), land: wEnd(38) - 14 };
export const END = { race: wEnd(38) - 8, page: w(39) - 2, stamp: w(40), pin: w(40) + 12 };
export const BACK = { tug: w(41), riffle: w(41) + 6, strike: w(44) };
export const SETUP = { reach: w(46), tick: w(49), turn: w(49) + 6 };
export const DOMAINS = { boards: [w(51), w(51) + 8, w(51) + 16] as const, cold: w(53) };
export const WARM = { turn: beat(w(55)) - 10, climb: w(56), flags: [w(56) + 6, w(57) + 6, w(57) + 22] as const };
export const LIMIT = { turn: w(58) - 14, sign: w(59), pass: [w(59) + 8, w(59) + 18, w(59) + 28] as const, shut: w(59) + 38 };
export const HOME = { turn: w(62), mail: w(62), lock: w(64), shield: w(67) };
export const GOOD = { turn: w(68) - 8, sun: w(70), reply: w(72) - 8, land: w(72) + 4, stamp: w(73) };
export const BRAND = { card: w(75), logo: w(75), rows: [w(76), w(78), w(79)] as const, warm: w(80), limit: w(80) + 8 };
export const OFFER = { cut: beat(w(81)) - 6, free: w(81), url: w(84), under: w(84) + 20, pay: w(85), payEnd: wEnd(88) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [24, 26], [27, 31], [32, 34], [35, 38], [41, 43], [44, 46], [47, 49], [50, 54], [55, 57], [58, 60], [61, 63], [64, 67], [68, 70], [71, 72], [75, 76], [77, 80],
];

const STARTS: Record<number, number> = {};
const ENDS: Record<number, number> = { 38: END.page, 72: GOOD.stamp, 80: OFFER.cut };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? STARTS[next[0]] ?? w(next[0]) - 3 : OFFER.cut);
  return caption(a, b, until, STARTS[a] ?? w(a) - 3);
});
