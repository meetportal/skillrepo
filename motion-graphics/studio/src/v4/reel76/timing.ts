import words from "../../../public/vo/76-hinglish-myth-or-fact/words.json";
import type { CaptionLine } from "../kits/myth-or-fact-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 50 * FPS;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const wEnd = (i: number) => Math.round((VO_AT + words[i]!.end) * FPS);

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const HOOK = { myth: w(0), fact: w(2), lean: w(9), dip: w(5) + 2, hot: [w(10), w(11)] };
export const SLAM_ONE = { cut: beat(w(13)) - 6, hit: beat(w(13)) };
export const SENDER = { cut: beat(w(14) - 6), flip: w(14) - 5, scan: w(16), from: w(20) };
export const NEXT = { cut: w(23), land: w(24) - 2, fire: w(32) - 3, hot: [w(29), w(30)] };
export const SLAM_TWO = { hit: beat(w(34)) };
export const WARM = { cut: w(35) - 3, flip: w(35) - 2, steps: [w(37), w(37) + 6, w(38), w(38) + 6, w(39), w(39) + 6, w(39) + 12] };
export const MAIN = { cut: w(40) - 11, land: w(40), hot: [w(40) + 6], tempt: w(44) - 6 };
export const COSTLY = { cut: w(47), hit: beat(w(50)) };
export const TRAP = { cut: w(52), email: w(54), invoice: w(54) + 6, tip: w(59) - 3, drop: w(61), shut: w(62) + 13 };
export const DARK = { cut: beat(w(63)), spot: beat(w(63)) + 6 };
export const FACT = { hit: beat(w(67)) };
export const PANEL = { cut: w(69), rise: w(69), rows: [w(71) + 6, w(72) + 3, w(72) + 13], toggle: w(75), steps: [0, 1, 2, 3, 4, 5, 6].map((i) => w(75) + 4 + i * 8) };
export const REPLY = { cut: w(80), lower: w(80), flip: w(82) + 10 };
export const BRAND = { cut: beat(w(84) + 3), rows: [w(84) + 13, w(85) + 1, w(86) + 3] };
export const OFFER = { cut: beat(w(91)), start: w(92), url: w(94) + 9, pay: w(95), kare: w(97) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(14, 15, w(16) - 3, SENDER.cut),
  caption(16, 19, w(20) - 3),
  caption(20, 22, NEXT.cut),
  caption(35, 36, w(37) - 3, WARM.cut),
  caption(37, 39, MAIN.cut),
  caption(47, 49, COSTLY.hit, COSTLY.cut),
  caption(52, 55, w(56) - 3, TRAP.cut),
  caption(56, 58, w(59) - 3),
  caption(59, 62, DARK.cut),
  caption(63, 66, FACT.hit - 2, DARK.cut),
  caption(67, 70, w(71) - 3, FACT.hit - 2),
  caption(71, 72, w(73) - 3),
  caption(73, 75, w(76) - 3),
  caption(76, 79, REPLY.cut),
  caption(80, 82, w(83) - 3, REPLY.cut),
  caption(83, 83, BRAND.cut),
  caption(85, 90, OFFER.cut, BRAND.cut),
];
