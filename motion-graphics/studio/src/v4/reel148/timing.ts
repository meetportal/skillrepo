import words from "../../../public/vo/148-hinglish-claw-machine/words.json";
import type { CaptionLine } from "../kits/claw-machine-pro";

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

export const HOOK = { slips: [14, 40] as const };
export const INTRO = { cut: beat(w(4)), try: w(6), press: w(6) + 2 };
export const GRAB = { cut: w(8) - 3, domain: w(10), down: w(11), close: w(13), shut: w(14) };
export const LIFT = { rise: w(15), move: w(16) };
export const DROP = { at: w(17), spam: w(19) };
export const INVOICE = { push: w(21) - 4, name: w(24), fall: w(24) + 12 };
export const RULE = { cut: beat(w(28)), jaldi: w(32), nahi: w(36), aaram: w(37) + 4, ok: w(37) + 14 };
export const SPLIT = { cut: beat(w(38) - 3), lit: [w(40), w(41), w(42)] as const, dips: [w(43) - 3, w(45) + 2, w(46) + 22] as const };
export const DAYS = { go: [w(48) + 4, w(49) + 10, w(50) + 4] as const };
export const MAIN = { pan: w(52) - 4, sign: w(54), lock: w(56) };
export const WIN = { cut: beat(w(57)), down: w(58), grab: w(59), carry: w(59) + 16 };
export const REPLY = { follow: w(60) + 2, flap: w(61) + 6, rise: w(62) - 2, tick: w(62) + 10 };
export const BRAND = { cut: w(63) - 3, tag: w(63), logo: w(65), rows: [w(65) + 4, w(66), w(67)] as const, warm: w(67) + 8, limit: w(67) + 14 };
export const OFFER = { cut: w(68) - 6, free: w(68), url: w(71), under: w(71) + 16, pay: w(72), payEnd: wEnd(76) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 3], [4, 7], [8, 10], [11, 14], [15, 16], [17, 18], [19, 20], [21, 23], [24, 27], [28, 30], [31, 34], [35, 37], [38, 42], [43, 47], [48, 51], [52, 53], [57, 59], [60, 62], [63, 67],
];

const STARTS: Record<number, number> = { 0: 0 };
const ENDS: Record<number, number> = { 53: MAIN.sign, 67: OFFER.cut };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = ENDS[b] ?? (next ? STARTS[next[0]] ?? w(next[0]) - 3 : OFFER.cut);
  return caption(a, b, until, STARTS[a] ?? w(a) - 3);
});
