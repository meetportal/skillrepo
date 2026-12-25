import words from "../../../public/vo/102-english-time-freeze/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1365;

export const WORDS = words as { text: string; start: number; end: number }[];

export const w = (i: number) => {
  const word = WORDS[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const HOOK = { pause: w(0), email: w(1), spam: w(7), know: w(8) };
export const ORBIT = { walk: w(12), second: w(17), subject: w(19), kind: w(20), words: w(21), typos: w(22) };
export const BEHIND = { now: w(24), look: w(25), invoices: w(28), offer: w(29), support: w(31), all: w(33), domain: w(39), hurt: w(40), hurtEnd: w(45) };
export const REWIND = { so: w(46), back: w(48) };
export const FIX = { give: w(52), domain: w(57), warm: w(58), leave: w(61), own: w(66) };
export const PLAY = { okay: w(67), play: w(68), inbox: w(69), behind: w(70), nothing: w(73) };
export const BRAND = { name: w(77), mailinfra: w(78), start: w(79), url: w(82), pay: w(83), works: w(86) };
