import words from "../../../public/vo/133-english-nature-doc/words.json";
import type { CaptionLine } from "../kits/nature-doc-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1501;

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

export const HOOK = { title: 0, inbox: w(3), blink: w(4) + 12 };
export const YOUNG = { cut: w(5), label: w(7), eager: w(8), seen: w(11) };
export const SEND = { cut: w(12), stream: w(13), whole: w(16), burst: w(18), once: w(20) };
export const MISTAKE = { cut: w(21), focus: w(23) };
export const WATCH = { cut: beat(w(24)), label: w(27), turn: w(34) };
export const THERE = { cut: w(37), lock: w(38), leap: w(40) };
export const FALL = { cut: w(41), hit: w(43), drift: w(44), drop: w(47) };
export const INVOICE = { cut: beat(w(50)), claw: w(52), stamp: w(52) + 10 };
export const ELDER = { cut: beat(w(53)), label: w(54) };
export const HERD = { cut: beat(w(58)), tags: [w(60), w(61) + 4, w(62) + 8] as const, slow: w(63), days: [w(64), w(66), w(67) + 4] as const, end: beat(w(69)) };
export const MAIN = { cut: beat(w(69)), label: w(70), guard: w(74), safe: w(77) };
export const WATER = { cut: beat(w(78)), label: w(82), bird: w(83), reply: w(85), tick: w(85) + 14, remark: w(86) };
export const BRAND = { cut: w(87), rows: [w(87) + 6, w(87) + 14, w(87) + 22] as const, warm: w(88) + 2, main: w(90) };
export const OFFER = { cut: beat(w(92)), start: beat(w(92)) + 2, url: w(95), pay: w(96) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [5, 7], [8, 11], [12, 17], [18, 20], [21, 23], [24, 28], [29, 31], [32, 36], [37, 40], [41, 43], [44, 49], [50, 52],
  [53, 57], [58, 62], [63, 63], [64, 68], [69, 73], [74, 77], [78, 80], [81, 83], [84, 85], [86, 86], [87, 91],
];

const STARTS: Record<number, number> = { 5: YOUNG.cut, 12: SEND.cut, 21: MISTAKE.cut, 37: THERE.cut, 41: FALL.cut, 53: ELDER.cut, 58: HERD.cut, 69: MAIN.cut, 78: WATER.cut, 87: BRAND.cut };

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = next ? (STARTS[next[0]] ?? w(next[0]) - 3) : OFFER.cut;
  return caption(a, b, until, STARTS[a] ?? w(a) - 3);
});
