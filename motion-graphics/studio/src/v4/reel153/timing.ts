import words from "../../../public/vo/153-english-radio-show/words.json";
import type { CaptionLine } from "../kits/radio-show-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1260;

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

export const HOOK = { title: w(3) };
export const CALL = { cut: beat(w(6)), rows: [w(10), w(10) + 7, w(11) + 4] as const, invoices: w(18) - 6, gone: w(20) };
export const DESK = { cut: beat(w(22)), tape: w(30) - 2, tapeEnd: w(31) + 6, slam: w(32), tilt: w(32) + 10, tiltDur: 44, red: w(35), spam: w(41) - 2 };
export const TURN = { cut: w(42) - 3 };
export const FIX = {
  cut: w(46) - 3,
  labels: [w(47), w(48) + 2, w(49) + 2] as const,
  green: w(51) - 2,
  steps: [w(53), w(53) + 20, w(53) + 40, w(53) + 60] as const,
  pan: w(61) - 3,
  mute: w(62),
  cover: w(66) - 6,
  safe: w(66) + 8,
};
export const UPDATE = { cut: beat(w(67)), lamp: w(71) - 2, reply: w(75) - 4 };
export const BRAND = { cut: w(76) - 3, logo: w(82), rows: [w(82) + 10, w(82) + 18, w(82) + 26] as const };
export const CTA = { flip: w(83) - 10, free: w(83), url: w(86), under: w(86) + 22, pay: w(87), payEnd: wEnd(92) };

const CUTS = [CALL.cut, DESK.cut, TURN.cut, FIX.cut, FIX.pan, UPDATE.cut, BRAND.cut];

const GROUPS: [number, number][] = [
  [0, 5], [6, 11], [12, 14], [15, 18], [19, 21], [22, 24], [25, 28], [29, 31], [32, 34], [35, 39], [40, 41],
  [42, 45], [46, 48], [49, 52], [53, 56], [57, 60], [61, 63], [64, 66], [67, 71], [72, 75],
];

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const start = w(a) - 3;
  const cutIn = CUTS.find((c) => c > start && c <= w(a) + 3);
  const nextStart = next ? w(next[0]) - 3 : BRAND.cut;
  const cutOut = CUTS.find((c) => c >= wEnd(b) - 4 && c < nextStart);
  const to = Math.min(nextStart, cutOut ?? wEnd(b) + 16);
  return { from: Math.max(0, cutIn ?? start), to, words: words.slice(a, b + 1).map((x, i) => ({ text: x.text, at: w(a + i) })) };
});
