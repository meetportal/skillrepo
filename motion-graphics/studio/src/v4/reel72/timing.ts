import words from "../../../public/vo/72-hinglish-xray-scanner/words.json";

export const VO_AT = 0.2;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * 30);
};

const wEnd = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.end) * 30);
};

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const WORDS = words;
export const DURATION = 1379;

const PHRASES: [number, number][] = [
  [0, 1],
  [2, 5],
  [6, 9],
  [10, 11],
  [13, 13],
  [16, 19],
  [20, 20],
  [21, 22],
  [23, 23],
  [24, 27],
  [28, 32],
  [33, 35],
  [36, 37],
  [40, 42],
  [43, 46],
  [47, 48],
  [49, 51],
  [52, 55],
  [56, 58],
  [61, 63],
  [64, 64],
  [67, 72],
];

export const PHRASE_SPANS = PHRASES.map(([a, b]) => ({ words: words.slice(a, b + 1), from: w(a) - 2, to: Math.min(wEnd(b) + 12, words[b + 1] ? w(b + 1) - 2 : DURATION) }));

const domain = beat(w(23));
const spam = beat(w(38));
const inbox = beat(w(65));
const slip = w(66) - 5;
const cta = beat(w(73));

export const T = {
  scanOut: w(6) + 8,
  scanOutEnd: w(9) + 21,
  subjectTag: beat(w(12)),
  toCopy: w(13) - 7,
  copyTag: w(15) - 1,
  search: w(16),
  stop: beat(w(20)),
  look: w(21) - 2,
  domain,
  limbs: w(24),
  invoices: beat(w(27)),
  oneDomain: beat(w(29)),
  tiltDown: w(36) - 2,
  spam,
  cure: beat(w(40)),
  split: w(42) - 6,
  trio: w(47) - 2,
  warm: beat(w(49)),
  limit: w(54),
  main: w(56) - 10,
  cast: w(57) + 4,
  rest: beat(w(59)),
  rescan: w(61) + 4,
  rescanEnd: w(63) + 24,
  see: w(64) + 2,
  inbox,
  slip,
  card: slip + 8,
  cta,
  write1: cta + 2,
  write2: w(75) - 2,
  url: w(76) + 14,
  pay1: w(77) + 2,
  pay2: w(79),
  payEnd: wEnd(81),
};
