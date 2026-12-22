import words from "../../../public/vo/74-hinglish-sorting-line/words.json";

export const VO_AT = 0.2;

const at = (i: number, edge: "start" | "end") => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word[edge]) * 30);
};

export const w = (i: number) => at(i, "start");
export const wEnd = (i: number) => at(i, "end");

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const DURATION = 1123;

const PHRASES: [number, number][] = [
  [0, 0],
  [1, 4],
  [5, 7],
  [8, 12],
  [13, 14],
  [15, 18],
  [19, 21],
  [22, 23],
  [24, 27],
  [28, 29],
  [31, 33],
  [34, 35],
  [36, 38],
  [40, 41],
  [42, 44],
  [45, 47],
  [48, 49],
  [50, 52],
  [53, 55],
  [56, 58],
  [59, 62],
  [63, 63],
  [66, 68],
  [69, 71],
];

const sorry = w(40) - 3;
const spam = beat(w(30));
const gate = beat(w(63));

export const T = {
  hit: 3,
  greet: w(0),
  slide: w(1) + 1,
  wide: 45,
  letter: beat(w(5)),
  read: w(8),
  confide: w(13),
  lens: w(15) - 1,
  sender: w(17),
  mark: w(20),
  fresh: beat(w(22)),
  flood: w(24),
  together: w(28),
  spam,
  cold: beat(w(31)),
  coldHit: w(35) + 3,
  invoice: w(36) + 3,
  invoiceHit: beat(w(39)),
  follow: beat(w(39)) + 9,
  sorry,
  boss: w(41),
  dekho: beat(w(42)),
  list: w(45),
  warm: w(48),
  warmEnd: w(52),
  papers: w(53),
  stamps: [w(53) + 6, w(54) + 2, w(55) + 2] as [number, number, number],
  nose: w(56),
  shrug: w(60),
  nod: w(62),
  gate,
  inbox: beat(w(64)),
  replies: w(64) + 5,
  panel: w(68) - 2,
  cta: beat(w(72)) - 2,
  start: w(74),
  url: w(75) + 8,
  pay: w(76),
  payEnd: wEnd(80),
};

export const CUTS = [T.wide, T.letter, T.lens, T.fresh, T.spam, T.cold, T.follow, T.sorry, T.dekho, T.list, T.papers, T.nose, T.gate, T.replies, T.panel, T.cta];

const captionIn = (i: number) => {
  const from = w(i) - 2;
  return CUTS.find((cut) => cut >= from && cut - from <= 6) ?? from;
};

export const PHRASE_SPANS = PHRASES.map(([a, b]) => ({ words: words.slice(a, b + 1), from: captionIn(a), to: Math.min(wEnd(b) + 12, words[b + 1] ? captionIn(b + 1) : DURATION) }));
