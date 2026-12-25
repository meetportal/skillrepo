import words from "../../../public/vo/81-english-terminal/words.json";
import type { CaptionLine } from "../kits/night-terminal-pro";
import { humanTimes } from "../kits/night-terminal-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1515;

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

export const ASK_TEXT = "why is nobody replying?";
export const FIX_TEXT = "fix it";

export const HOOK = { reveal: w(2) - 8, revealEnd: w(4) + 20, drift: w(5) + 6, pushEnd: w(10) + 30 };
export const ASK = { times: humanTimes(ASK_TEXT, w(11) - 4, 15, "ask"), enter: w(15) - 4 };
export const CHECK = {
  copy: w(15) + 2,
  copyDone: w(19),
  list: w(20),
  listDone: w(24),
  domain: w(25),
  stall: w(29),
  stop: w(31),
};
export const TREE = {
  scroll: w(31) + 12,
  kids: [w(32), w(34), w(35)] as const,
  root: w(37),
  join: w(37) + 4,
  flag: w(48),
  up: w(49),
  rootRed: w(50) + 2,
  down: w(51),
  tags: [w(52) - 2, w(53)] as const,
};
export const FIX = {
  prompt: wEnd(53) + 18,
  times: humanTimes(FIX_TEXT, w(55) - 2, 13, "fix"),
  enter: w(57) - 8,
  panel: w(57) - 2,
  bars: [w(57) + 2, w(58) + 4, w(59) + 2] as const,
  barLen: [34, 30, 32] as const,
  records: [w(60), w(60) + 12, w(61) + 14] as const,
  warm: w(63),
};
export const CLOSE = { pull: w(66) - 6, pullEnd: w(70) + 8, lid: w(68), shut: w(70) + 20 };
export const MORNING = { lampOff: w(71) - 2, dawn: w(71), dawnEnd: w(73) + 12 };
export const PHONE = { cut: beat(w(74)), wake: w(75), card: w(80) - 3 };
export const OPEN = { cut: beat(w(82)), lid: beat(w(82)) + 1, lidEnd: beat(w(82)) + 18, pushEnd: w(84) };
export const CTA = { logo: w(83), free: w(84), url: w(87), pay: w(88), it: w(90), typeLogo: beat(w(82)) - 10, typeFree: beat(w(82)) - 7, typeUrl: beat(w(82)) + 2, typePay: beat(w(82)) + 11, typeIt: beat(w(82)) + 18 };

const GROUPS: [number, number][] = [
  [0, 1],
  [2, 4],
  [5, 8],
  [9, 10],
  [25, 28],
  [29, 31],
  [37, 41],
  [42, 46],
  [47, 48],
  [49, 53],
  [57, 59],
  [60, 62],
  [63, 65],
  [66, 70],
  [71, 73],
  [74, 76],
  [77, 79],
  [80, 81],
];

const CUTS = [PHONE.cut, OPEN.cut];

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const start = w(a) - 3;
  const nextStart = next ? w(next[0]) - 3 : OPEN.cut;
  const cutOut = CUTS.find((c) => c > start && c < wEnd(b) + 16);
  const to = Math.min(nextStart, cutOut ?? wEnd(b) + 16);
  return { from: Math.max(0, start), to, words: words.slice(a, b + 1).map((x, i) => ({ text: x.text, at: w(a + i) })) };
});
