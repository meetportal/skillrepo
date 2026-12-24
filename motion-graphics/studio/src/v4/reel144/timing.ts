import words from "../../../public/vo/144-english-loading-screen/words.json";
import type { Wd } from "../kits/loading-screen-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1246;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

const cut = (i: number) => beat(w(i) - 4);

export const wd = (i: number, extra: Partial<Wd> = {}): Wd => ({ text: words[i]!.text, at: w(i), ...extra });

export const range = (a: number, b: number, extra: (i: number) => Partial<Wd> = () => ({})) => Array.from({ length: b - a + 1 }, (_, k) => wd(a + k, extra(a + k)));

export const HOOK = { at: 0, still: w(1) };
export const WAIT = { flip: cut(3) };
export const TIP = { flip: cut(13), open: w(15) };
export const ONCE = { flip: cut(19), main: w(24), rush: w(26), full: w(27) + 14 };
export const FILTER = { flip: cut(28), filter: w(30), snap: w(34) };
export const INVOICE = { flip: cut(35), refill: w(38), stamp: w(38) + 4 };
export const MENU = { cut: cut(43), select: w(44) - 8, press: w(44) + 2, dawn: w(44) + 2 };
export const SPLIT = { cut: cut(45), lit: [w(45) + 2, w(46) + 2, w(47) + 2] as const };
export const WARM = { flip: cut(51), first: w(52), steps: Array.from({ length: 11 }, (_, k) => w(52) + k * 14) };
export const SAFE = { flip: cut(57), shield: w(58) };
export const DONE = { at: w(64), full: w(65) };
export const REPLY = { flip: cut(66), body: w(69) + 4 };
export const BRAND = { flip: cut(70), rows: [cut(70) + 10, cut(70) + 16, cut(70) + 22, w(73), w(74) + 4] as const };
export const CTA = { cut: cut(76), start: w(76), url: w(79), pay: w(80) };
