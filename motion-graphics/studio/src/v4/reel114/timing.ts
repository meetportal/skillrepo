import words from "../../../public/vo/114-english-fable-book/words.json";
import type { StoryLine } from "../kits/fable-book-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1350;

const word = (i: number) => {
  const found = words[i];
  if (!found) throw new Error(`no word ${i}`);
  return found;
};

export const w = (i: number) => Math.round((VO_AT + word(i).start) * FPS);
export const wEnd = (i: number) => Math.round((VO_AT + word(i).end) * FPS);

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

const turn = (from: number, to: number) => ({ from, to });

export const TURN = {
  castle: turn(w(1) - 5, w(1) + 15),
  gate: turn(w(31) - 18, w(31) + 1),
  houses: turn(w(51) - 6, w(51) + 14),
  dawn: turn(w(70) - 9, w(70) + 10),
  offer: turn(w(88) - 8, w(88) + 11),
};

export const LETTER = { pop: w(4) - 1, open: w(7) + 1, close: w(13) - 1, seal: w(14) + 8, go: w(18) - 4 };
export const PULL = { from: w(13) + 2, to: w(20) + 2 };
export const FLAG = w(18) + 8;
export const BURST = { from: beat(w(21)), more: w(25), away: w(29) - 8 };
export const EYE = { push: TURN.gate.to - 6, narrow: w(33), back: w(34) - 6, settle: w(37) };
export const SLAM = beat(w(41));
export const SPAM = SLAM + 5;
export const REFUSED = { down: w(42) - 6, dark: w(44), cart: w(45) - 2, stop: w(50) };
export const HOUSES = { pop: [w(54) - 3, w(55) + 4, w(56) + 8] as const, send: [w(61), w(62) - 2, w(64) + 2] as const, days: w(65), daysEnd: wEnd(69) };
export const NAMES = { ticks: [w(72) + 3, w(73) - 3, w(74) + 2] as const, roll: w(75) - 7, lift: w(75) - 2 };
export const REPLY = { from: w(77) - 3, land: w(78) + 1, open: w(79) - 1 };
export const MAKER = { cut: beat(w(83)), rise: w(84) - 6, stamp: w(86) + 2, ticks: [w(87) + 3, w(87) + 8, w(87) + 13] as const };
export const OFFER = { start: w(88) + 6, free: w(89) - 2, url: w(91), pay: w(92), end: wEnd(95) };

const line = (from: number, to: number, until: number, text?: string): StoryLine => ({
  from: w(from) - 3,
  to: until,
  text: text ?? words.slice(from, to + 1).map((x) => x.text).join(" "),
});

export const STORY: StoryLine[] = [
  line(0, 0, w(1) - 3),
  line(1, 6, w(7) - 3),
  line(7, 9, w(10) - 3),
  line(10, 12, w(13) - 3),
  line(13, 16, w(17) - 3),
  line(17, 20, w(21) - 3),
  line(21, 24, w(25) - 3),
  line(25, 28, w(29) - 3),
  line(29, 31, w(32) - 3),
  line(32, 33, w(34) - 3),
  line(34, 37, w(38) - 3, "\u201cNothing from that castle,\u201d"),
  line(38, 39, w(40) - 3),
  line(40, 41, w(42) - 3, "\u201cshall pass.\u201d"),
  line(42, 44, w(45) - 3),
  line(45, 48, w(49) - 3),
  line(49, 50, w(51) - 3),
  line(51, 54, w(55) - 3),
  line(55, 56, w(57) - 3),
  line(57, 59, w(60) - 3),
  line(60, 64, w(65) - 3),
  line(65, 69, w(70) - 3),
  line(70, 72, w(73) - 3),
  line(73, 75, w(76) - 3),
  line(76, 77, w(78) - 3),
  line(78, 81, w(82) - 3),
  line(82, 85, MAKER.stamp),
];
