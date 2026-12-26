import words from "../../../public/vo/164-hinglish-clay-stopmotion/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1524;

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

export const HOOK = { yeh: w(0), pip: w(2), ek: w(3), chhota: w(4), clay: w(6), envelope: w(7) };
export const JOB = { pip: w(8), kaam: w(10), naye: w(11), logon: w(12), pahunchna: w(14) };
export const OUT = { par: w(15), pip: w(16), nikla: w(17), company: w(18), main: w(20), domain: w(21), se: w(22), aur: w(23), akela: w(24), nahi: w(25) };
export const CROWD = { uske: w(26), saath: w(27), paanch: w(28), sau: w(29), bhai: w(30), ek: w(31), din: w(33), mein: w(34) };
export const CATCH = { spam: w(35), filter: w(36), sabko: w(38), pakda: w(39), aur: w(40), bade: w(42), dabbe: w(43), band: w(45) };
export const STUCK = { saath: w(46), invoice: w(48), phas: w(50), gaya: w(51) };
export const ROAD = { toh: w(52), pip: w(53), naya: w(55), raasta: w(56), banaya: w(57) };
export const HOMES = { apne: w(58), chhote: w(59), ghar: w(60), alag: w(61), domains: w(62), sirf: w(63), cold: w(64), email: w(65), liye: w(67) };
export const DAYS = { roz: w(68), thode: w(69), dost: w(70), bahar: w(71), jaate: w(72), pehle: w(73), two: w(74), phir: w(75), five: w(76), phir2: w(77), ten: w(78) };
export const OPEN = { filter: w(79), dekha: w(81), aur: w(82), raasta: w(83), khol: w(84), diya: w(85) };
export const MAIN = { main: w(86), domain: w(87), sirf: w(88), invoices: w(89), liye: w(91) };
export const BACK = { aur: w(92), ek: w(93), din: w(94), pip: w(95), wapas: w(96), aaya: w(97), haath: w(98), reply: w(101) };
export const BRAND = { yeh: w(102), setup: w(103), mailinfra: w(104), karta: w(105), hai: w(106) };
export const CTA = { free: w(107), start: w(109), karo: w(110), paise: w(111), tab: w(112), jab: w(113), kaam: w(114), kare: w(115), end: wEnd(115) };

export const CUT = {
  job: JOB.pip - 4,
  office: OUT.par - 4,
  crowd: CROWD.uske - 3,
  filter: CATCH.spam - 3,
  stuck: STUCK.saath - 4,
  road: ROAD.toh - 4,
  homes: HOMES.apne - 2,
  days: DAYS.roz - 4,
  open: OPEN.filter - 4,
  main: MAIN.main - 3,
  back: BACK.aur - 4,
  cta: BRAND.setup + 2,
};

export const CAPTION_HIDE: [number, number][] = [[CUT.cta, DURATION]];
