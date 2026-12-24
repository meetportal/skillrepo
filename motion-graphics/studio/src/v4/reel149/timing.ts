import words from "../../../public/vo/149-english-smartwatch-rings/words.json";
import type { Wd } from "../kits/smartwatch-rings-pro";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1366;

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

export const HOOK = { at: 0 };
export const ALLIN = { cut: cut(7), go: w(7), lap: w(11), list: w(13), day: w(15), adds: [w(9), w(10), w(11), w(13), w(14), w(15), w(16)] as const };
export const ALERT = { cut: cut(17), slow: w(17), fast: w(21) };
export const FILTER = { cut: cut(23), shield: w(25), snap: w(28) };
export const INJURED = { cut: cut(29), badge: w(34), invoice: w(35), stamp: w(35) + 5 };
export const PLAN = { cut: cut(37), lit: [w(42), w(43), w(44)] as const, goal: w(50), today: w(52), todaySteps: [w(53), w(54), w(55)] as const, tomorrow: w(56), tomorrowSteps: [w(57), w(58), w(59)] as const };
export const REST = { cut: cut(60), moon: w(62) };
export const CLOSED = { cut: cut(64), ring: [w(64), w(66), w(68)] as const, close: [w(65), w(67), w(69)] as const };
export const ACH = { cut: cut(70), title: w(72), reply: cut(70) + 16, logo: w(74) };
export const COACH = { cut: beat(w(75)), rows: [beat(w(75)) - 14, beat(w(75)) - 11, beat(w(75)) - 8, beat(w(75)) - 5] as const };
export const CTA = { cut: cut(78), start: w(78), url: w(81), pay: w(82) };

export const RIPPLES = [ALERT.slow, ALERT.fast, FILTER.snap, INJURED.badge, ...CLOSED.close, ACH.cut + 2, CTA.start];
