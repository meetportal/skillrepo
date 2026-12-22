import raw from "../../../public/vo/66-english-same-email/words.json";
import type { Word } from "../kits/premium";

export const VO_AT = 0.2;
export const WORDS = raw as Word[];

export const w = (i: number) => {
  const word = WORDS[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * 30);
};

const lastEnd = WORDS[WORDS.length - 1]?.end ?? 0;
export const DURATION = Math.ceil(((VO_AT + lastEnd + 3) * 30) / 15) * 15;

export const CAPTION_BREAKS = [0, 2, 4, 6, 11, 14, 17, 22, 28, 31, 34, 40, 43, 47, 50, 55, 60, 66, 71, 74, 78];

export const T = {
  sent: 4,
  land: 8,
  list: w(2) - 2,
  minute: w(4) - 2,
  bandEnd: 120,
  rowOut: 132,
  tabMove: 138,
  inSpam: 146,
  warn: 156,
  spamPulse: 156,
  reply: 225,
  replyPulse: 236,
  open: 270,
  gutter: 276,
  noChanges: 285,
  fromMove: 312,
  tagOut: 332,
  mark: 352,
  domain: w(33) - 8,
  team: 432,
  spread: [w(36), w(38) - 6, w(39) - 5] as [number, number, number],
  split: 505,
  checks: [555, 570, 585] as [number, number, number],
  toggle: 600,
  curve: [603, 650] as [number, number],
  pace: 660,
  healthy: 675,
  unsplit: 701,
  moved: w(59),
  clear: [750, 765, 780] as [number, number, number],
  shield: w(63),
  brand: w(66),
  grow: 840,
  cut: 915,
  setUp: 870,
  start: w(74) - 3,
  replies: [924, 954, 984] as [number, number, number],
  pay: w(78) - 3,
};
