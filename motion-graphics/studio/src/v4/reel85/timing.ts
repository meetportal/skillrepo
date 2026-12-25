import words from "../../../public/vo/85-hinglish-slot-machine/words.json";
import type { CaptionLine } from "../kits/mela-slot-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1083;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

const stops = (last: number, gap = 6) => [last - gap * 2, last - gap, last];

export const HOOK = { pull: -3, start: -26, stops: [30, 36, 42] };
export const FEED = { cut: beat(w(6)), gleam: w(7), stream: w(8), count: 14, every: 2 };
export const PULL1 = { cut: w(11), pull: w(12) + 4, start: w(12) + 6, stops: stops(w(14)) };
export const PULL2 = { pull: w(15) + 3, start: w(15) + 5, stops: stops(w(17)) };
export const PULL3 = { pull: w(18) + 3, start: w(18) + 5, stops: stops(w(20)) };
export const DROP = { cut: w(20) + 5, out: w(20) + 6, tray: w(20) + 14, chute: w(20) + 17, bin: w(20) + 32 };
export const KISMAT = { cut: beat(w(23)), arrive: w(25), fade: w(27), faded: w(28) + 14 };
export const OPEN = { cut: w(29), latch: w(32), swing: w(32) + 2, swung: w(32) + 24, push: w(32) + 10 };
export const PLATES = { at: [w(35), w(36), w(37)], swap: w(37) + 18 };
export const DIAL = { cut: beat(w(38) - 2), steps: [0, 1, 2, 3, 4, 5].map((i) => w(38) + 8 + i * 8) };
export const GOV = { cut: w(41), spin: w(38), limit: w(42) + 6 };
export const SHUT = { cut: w(43) - 8, close: w(43) - 10, thud: w(43) + 1, labels: [w(43) + 2, w(43) + 6, w(43) + 10] };
export const INBOX = { pull: w(44) - 2, start: w(44), stops: stops(w(46), 7) };
export const JACKPOT = { pull: w(48), start: w(48) + 2, stops: stops(w(50)), pour: w(50) + 4, tilt: w(50) + 8 };
export const REPLY = { pop: w(51) };
export const BRAND = { cut: w(54), turn: w(54) + 2, mark: w(55) };
export const OFFER = { turn: w(57) - 8, free: w(57), start: w(59), url: w(60), pay: w(61), kare: w(63) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(0, 5, w(6) - 3, 0),
  caption(6, 9, w(10) - 3),
  caption(10, 13, w(14) - 4),
  caption(15, 16, w(17) - 2),
  caption(18, 19, w(20) - 3),
  caption(20, 22, w(23) - 3),
  caption(23, 24, w(25) - 3),
  caption(25, 28, w(29) - 3),
  caption(29, 34, w(35) - 3),
  caption(35, 37, w(38) - 3),
  caption(38, 40, w(41) - 3),
  caption(41, 42, w(43) - 3),
  caption(43, 45, w(46) - 2),
  caption(47, 49, w(50) - 2),
  caption(51, 53, w(54) - 3),
  caption(54, 56, w(57) - 6),
];
