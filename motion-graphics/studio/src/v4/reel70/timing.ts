import words from "../../../public/vo/70-english-red-pen/words.json";

export const VO_AT = 0.2;
export const WORDS = words;
export const DURATION = 1336;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * 30);
};

export const onBeat = (frame: number) => {
  const beat = Math.round(frame / 15) * 15;
  return Math.abs(beat - frame) <= 4 ? beat : frame;
};

export const T = {
  hookUnderline: w(3) - 6,
  arrow: w(7) + 6,
  camSubject: w(8) + 4,
  subjectLine: w(9) + 10,
  subjectTick: w(12) - 1,
  nice: w(13) + 4,
  camFirst: w(14) - 14,
  short: w(16),
  kestrel: w(17) - 13,
  personal: w(17),
  fine: w(18),
  camAsk: w(19) - 20,
  midTick: w(19) + 1,
  question: w(21),
  perfect: w(23),
  perfectLine: w(23) + 20,
  camAll: w(24) - 10,
  taps: [w(27), w(27) + 8, w(28)],
  whip: w(29) + 9,
  circle: w(31) + 1,
  circleAgain: w(34) - 2,
  mainLine: w(41) - 2,
  camInvoice: w(43) - 12,
  invoiceIn: w(43) - 5,
  invoiceCircle: w(46),
  same: w(47) + 5,
  invoiceOut: w(50) - 11,
  camCross: w(50) - 13,
  strikes: [onBeat(w(51)), w(52) + 4] as const,
  write: w(53),
  tryLine: w(57) + 5,
  camCard: w(58) - 2,
  cardIn: w(58) + 6,
  clipIn: w(58) + 18,
  warm: w(62) + 1,
  pace: w(66),
  fresh: onBeat(w(67)),
  wordTicks: [w(69) - 4, w(71), w(72), w(73)] as const,
  camBody: w(71) - 20,
  payoff: onBeat(w(74)),
  slips: [onBeat(w(74)) + 4, onBeat(w(74)) + 13, onBeat(w(74)) + 22],
  stamp: Math.ceil(w(76) / 15) * 15,
  tag: w(77),
  tagClip: w(77) + 11,
  pad: w(81) - 14,
  start: w(81),
  domain: w(84),
  domainLines: [w(84) + 36, w(84) + 42] as const,
  pay: w(85),
  payEnd: w(88) + 12,
  finalLoop: w(88) + 20,
  rest: w(88) + 46,
};
