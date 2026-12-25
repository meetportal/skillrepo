import words from "../../../public/vo/92-english-search-bar/words.json";
import { type CaptionLine, deleteTimes, keyFor, type Press, typeParts } from "../kits/night-search-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1245;

const word = (i: number) => {
  const found = words[i];
  if (!found) throw new Error(`no word ${i}`);
  return found;
};

export const w = (i: number) => Math.round((VO_AT + word(i).start) * FPS);
export const wEnd = (i: number) => Math.round((VO_AT + word(i).end) * FPS);

export const OLD_Q = "why do my cold emails go to spam";
export const FIX_Q = "fix my cold email setup";

export const HOOK = { push: w(2), pushEnd: w(2) + 66, select: w(3), clear: w(5) };
export const TYPE1 = typeParts([
  ["why", w(6)],
  ["do", w(7)],
  ["my", w(8)],
  ["cold", w(9)],
  ["emails", w(10)],
]);
export const SUGG = {
  histOut: TYPE1.times[TYPE1.times.length - 1]! + 22,
  rows: [w(11), w(14), w(17)] as const,
  hot: [w(13), w(15), w(17) + 6] as const,
};
export const WALL = { pull: w(19), pullEnd: w(19) + 62, flip: w(24), push: w(24) + 1, pushEnd: w(24) + 41 };
export const RESULT = { top: w(25), trick: w(25) + 6, strike: w(29) + 2, trickOut: w(33) - 2, open: w(30) - 8, words: [w(30), w(31), w(32)] as const, snippet: wEnd(32) - 4 };
export const DIAGRAM = { grow: w(33), node: w(34) - 4, loads: [w(34) + 8, w(35) - 2, w(35) + 8, w(36)] as const, over: w(36) + 6, footer: w(35) };
export const FIX = { out: w(37), grow: w(37) + 2, del: deleteTimes(OLD_Q.length, w(37) + 6) };
export const TYPE2 = typeParts([
  ["fix", w(40) + 3, 1.3],
  ["my", w(40) + 9, 1.3],
  ["cold", w(40) + 14, 1.3],
  ["email", w(40) + 21, 1.3],
  ["setup", w(40) + 29, 1.3],
]);
export const FIX_ENTER = TYPE2.times[TYPE2.times.length - 1]! + 4;
export const CARDS = { at: [w(42), w(45), w(48)] as const, check: [w(44) + 6, w(47) + 6, w(49) + 8] as const };
export const MORNING = { pull: 802, pullEnd: 852, dawnFrom: 808, dawnTo: 872, sleep: 824, wake: w(52), push: w(52) + 12, pushEnd: w(52) + 56, card: w(52) + 4, reply: w(56) };
export const BRAND = { at: w(57) + 2 };
export const CTA = {
  out: w(63) - 10,
  grow: w(63) - 10,
  select: w(63) - 6,
};
export const TYPE3 = typeParts([
  ["start", w(63)],
  ["free", w(64)],
  ["at", w(65)],
  ["mailinfra.co", w(66), 2.3],
]);
export const CTA_ENTER = TYPE3.times[TYPE3.times.length - 1]! + 5;
export const CTA_CARD = CTA_ENTER + 3;
export const PAY = [w(67), w(68), w(69), w(70)] as const;

export const PRESSES: Press[] = [
  { at: HOOK.select - 1, key: "cmd" },
  { at: HOOK.select, key: "a" },
  { at: HOOK.clear, key: "delete" },
  ...TYPE1.text.split("").map((c, i) => ({ at: TYPE1.times[i]!, key: keyFor(c) })),
  ...FIX.del.filter((t, i, a) => a.indexOf(t) === i).map((t) => ({ at: t, key: "delete" })),
  ...TYPE2.text.split("").map((c, i) => ({ at: TYPE2.times[i]!, key: keyFor(c) })),
  { at: FIX_ENTER, key: "return" },
  { at: CTA.select - 1, key: "cmd" },
  { at: CTA.select, key: "a" },
  ...TYPE3.text.split("").map((c, i) => ({ at: TYPE3.times[i]!, key: keyFor(c) })),
  { at: CTA_ENTER, key: "return" },
];

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

export const CAPTIONS: CaptionLine[] = [
  caption(0, 1, w(2) - 3, 0),
  caption(2, 5, w(6) - 2),
  caption(19, 23, w(24) - 3, w(19) + 7),
  caption(37, 41, w(42) - 2, w(37) + 10),
  caption(50, 54, w(55) - 3),
];
