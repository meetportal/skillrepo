import words from "../../../public/vo/79-hinglish-pocket-pet/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1276;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

const even = (frame: number) => frame - (frame % 2);

const spread = (from: number, to: number, count: number) => Array.from({ length: count }, (_, i) => Math.round(from + ((to - from) * i) / Math.max(1, count - 1)));

export const HOOK = { back: w(1) - 5, happy: w(2) + 2, name: w(3) - 2, cheer: w(6) - 2 };
export const TREAT = { cut: beat(w(8)), presses: [w(10), w(12), w(16)] };
export const MASH = { cut: beat(w(18)), ask: w(21), presses: spread(w(22), w(25) - 4, 8) };
export const POUR = { cut: beat(w(25)), end: w(27) + 6 };
export const SICK = { cut: beat(w(28)), turn: w(30) - 3, burst: even(w(31)) };
export const SIREN = { cut: beat(w(32)), hit: even(w(33)) };
export const INVOICE = { cut: beat(w(35)), land: w(37), stamp: even(w(41)), drop: w(42) + 13 };
export const SOOTHE = { cut: beat(w(43)), press: w(44) + 2, steps: [w(46), w(47) + 2, w(48), w(48) + 7, w(48) + 14] };
export const NEST = { cut: beat(w(49)), hatch: [w(53), w(54), w(55)], days: [w(56), w(57), w(58), w(59), w(59) + 7, w(59) + 14] };
export const SLEEP = { cut: beat(w(60)), dim: w(63) };
export const REPLY = { cut: beat(w(66)), open: even(w(68)) };
export const CARE = { cut: beat(w(70)), clunk: w(71), boot: w(71) + 12, tilt: w(71) + 3, rows: [w(73) + 3, w(73) + 11, w(74) - 7] };
export const OFFER = { cut: beat(w(76)), free: w(76), start: w(78), url: even(w(79)), pay: w(80), tab: w(82), tap: w(84) + 34 };

export type CaptionLine = { from: number; to: number; words: { text: string; at: number }[] };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(0, 3, w(4) - 3, HOOK.back),
  caption(4, 7, TREAT.cut),
  caption(8, 11, w(12) - 3, TREAT.cut),
  caption(12, 14, w(15) - 3),
  caption(15, 17, MASH.cut),
  caption(18, 21, w(22) - 3, MASH.cut),
  caption(22, 25, w(26) - 3),
  caption(26, 27, SICK.cut),
  caption(28, 29, SICK.turn, SICK.cut),
  caption(32, 34, INVOICE.cut, SIREN.cut),
  caption(35, 37, w(38) - 3, INVOICE.cut),
  caption(38, 40, w(41) - 3),
  caption(41, 42, SOOTHE.cut),
  caption(43, 45, w(46) - 3, SOOTHE.cut),
  caption(46, 48, NEST.cut),
  caption(49, 52, w(53) - 3, NEST.cut),
  caption(53, 55, w(56) - 3),
  caption(56, 59, SLEEP.cut),
  caption(60, 62, w(63) - 3, SLEEP.cut),
  caption(63, 65, REPLY.cut),
  caption(66, 69, CARE.cut, REPLY.cut),
  caption(70, 73, w(74) - 3, CARE.cut),
  caption(74, 75, OFFER.cut),
];
