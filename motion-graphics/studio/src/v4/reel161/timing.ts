import words from "../../../public/vo/161-hinglish-paper-desk/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1665;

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

export const HOOK = { desk: w(4), chai: w(5), laptop: w(6), badi: w(9), planning: w(10) };
export const PLAN = { aaj: w(11), cold: w(13), shuru: w(15), poori: w(16), list: w(17), ek: w(18), saath: w(19) };
export const FROM = { aur: w(20), kahan: w(22), company: w(24), main: w(26), domain: w(27), se: w(28) };
export const SEND = { send: w(29), press: w(30), aur: w(31), desk: w(32), toofan: w(34) };
export const HIT = { bounce: w(35), spam: w(36), aur: w(37), client: w(38), call: w(40), invoice: w(41), hai: w(43), end: wEnd(43) };
export const RESET = { ruko: w(44), desk: w(45), saaf: w(46), karo: w(47), plan: w(48), dobara: w(49), banao: w(50) };
export const SPLIT = { cold: w(51), alag: w(55), domains: w(56), teen: w(57), chhote: w(58), laptop: w(59) };
export const WARM = { har: w(60), warm: w(63), karega: w(64), roz: w(65), thoda: w(66), thoda2: w(67) };
export const LIMIT = { limit: w(68), set: w(69), koi: w(70), jald: w(71), nahi: w(72) };
export const MAIN = { main: w(73), domain: w(74), sirf: w(75), invoices: w(76), kaam: w(78), baat: w(80) };
export const LATER = { do: w(81), hafte: w(82), baad: w(83), desk: w(84), sirf: w(86), replies: w(87) };
export const BRAND = { yeh: w(88), setup: w(89), mailinfra: w(90), hai: w(92) };
export const CTA = { free: w(93), start: w(95), karo: w(96), paise: w(97), tab: w(98), jab: w(99), kaam: w(100), kare: w(101), end: wEnd(101) };

export const CAPTION_HIDE: [number, number][] = [
  [PLAN.poori - 3, FROM.aur - 3],
  [HIT.bounce - 3, HIT.aur - 3],
  [HIT.invoice - 3, RESET.ruko - 3],
  [MAIN.sirf - 3, MAIN.kaam - 3],
  [CTA.free - 4, DURATION],
];
