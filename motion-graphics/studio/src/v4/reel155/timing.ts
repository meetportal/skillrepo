import words from "../../../public/vo/155-hinglish-kite-fight/words.json";
import type { CaptionLine } from "../kits/kite-fight-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1351;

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

export const HOOK = { glide: beat(w(8)) };
export const RUSH = { release: beat(w(13)), climb: w(14), list: w(19), strain: w(20), invoice: w(21) };
export const CROSS = { cut: beat(w(25)), kat: w(26) + 2 };
export const FILTER = { cam: w(28) - 6, glint: w(31) };
export const FALL = { cam: w(32) - 4, land: w(38) };
export const TEEN = { cut: beat(w(39)), lift: [w(43), w(43) + 8, w(44) + 6] as const, tag: [w(45), w(48), w(50)] as const };
export const DHEERE = { start: w(51), days: [w(51), w(53), w(54), w(56)] as const };
export const SAFE = { cam: w(57) - 10, tag: w(63) };
export const REPLY = { cam: w(64) - 6, pop: w(66) + 2 };
export const BRAND = { out: w(69), card: w(71) - 10, rows: [w(71), w(72), w(73)] as const, warm: w(73) + 8, mark: w(71) };
export const OFFER = { cut: beat(w(74)), free: beat(w(74)) + 2, url: w(77) + 4, pay: w(78), end: wEnd(82) };

const caption = (from: number, to: number, until: number, at = w(from) - 3): CaptionLine => ({
  from: at,
  to: until,
  words: words.slice(from, to + 1).map((x, i) => ({ text: x.text, at: w(from + i) })),
});

const GROUPS: [number, number][] = [
  [0, 2], [3, 7], [8, 12], [13, 18], [19, 24], [25, 27], [28, 31], [32, 35], [36, 38], [39, 42], [43, 44], [45, 48], [49, 50], [51, 53], [54, 56], [57, 60], [61, 63], [64, 68], [69, 71], [72, 73],
];

export const CAPTIONS: CaptionLine[] = GROUPS.map(([a, b], k) => {
  const next = GROUPS[k + 1];
  const until = next ? w(next[0]) - 3 : OFFER.cut;
  return caption(a, b, until, a === 0 ? 0 : w(a) - 3);
});

export const HIDDEN: [number, number][] = [[OFFER.cut, DURATION]];
