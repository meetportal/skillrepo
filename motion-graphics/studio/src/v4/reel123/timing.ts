import words from "../../../public/vo/123-english-swiss-grid/words.json";
import { onBeat } from "../kits/swiss-poster-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1194;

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

export const HOOK = { is: w(4), words: w(6) };
export const ADVICE = { shorter: onBeat(w(7)), friendlier: onBeat(w(8)), joke: onBeat(w(9)), fine: onBeat(w(12)) };
export const ARRIVE = { but: w(13), words: w(15), only: w(16), matter: w(17), ifThey: w(18), arrive: w(20) };
export const PART = { so: w(21), part: w(25), nobody: w(26), posters: w(28) };
export const FROM = { where: w(30), sent: w(32), from: w(33) };
export const NOT = { not: w(34), main: onBeat(w(36)), domain: w(37), never: onBeat(w(38)) };
export const QUIET = { a: w(40), quiet: w(41), made: w(43), end: wEnd(45) };
export const WARM = { warmed: w(46), anything: w(51) };
export const PACE = { sending: onBeat(w(52)), human: w(55), pace: w(56) };
export const WRITE = { then: w(57), write: w(58), like: w(61) };
export const READ = { now: w(62), reading: w(64) };
export const BRAND = { mailinfra: w(65), up: w(68) };
export const CTA = { start: onBeat(w(69)), free: onBeat(w(70)), url: w(72), pay: w(73), once: w(74), it: w(75), works: w(76), end: wEnd(76) };

export const PANS = [
  { at: QUIET.end - 6, dur: 16 },
  { at: READ.now - 12, dur: 16 },
  { at: CTA.start - 17, dur: 16 },
];

export const SHEETS = [
  { from: 0, to: PANS[0]!.at },
  { from: PANS[0]!.at + 16, to: PANS[1]!.at },
  { from: PANS[1]!.at + 16, to: PANS[2]!.at },
  { from: PANS[2]!.at + 16, to: DURATION },
];

export const ENVELOPES = Array.from({ length: 12 }, (_, i) => PACE.sending + i * 15);

export const CAPTION_SKIP = new Set<number>([
  ...Array.from({ length: 13 }, (_, i) => i),
  13, 14, 15, 16, 17, 18, 19, 20,
  34, 35, 36, 37, 38, 39,
  46, 47, 55, 56,
  ...Array.from({ length: 8 }, (_, i) => 69 + i),
]);
