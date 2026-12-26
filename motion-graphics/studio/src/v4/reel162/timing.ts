import words from "../../../public/vo/162-english-shadow-puppets/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1740;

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

export const HOOK = { tonight: w(0), play: w(1), tale: w(3), cold: w(6), email: w(7) };
export const HERO = { our: w(8), hero: w(9), castle: w(14), gate: w(15), company: w(17), main: w(18), domain: w(19) };
export const MARCH = { behind: w(20), march: w(22), five: w(23), hundred: w(24), brothers: w(25), all: w(26), once: w(28) };
export const SLAM = { the: w(29), keeper: w(30), inbox: w(33), sees: w(34), crowd: w(36), slams: w(38), gate: w(40) };
export const LOCK = { now: w(41), castle: w(44), messengers: w(46), locked: w(48), out: w(49), invoices: w(50), too: w(51) };
export const ACT = { act: w(52), two: w(53), wiser: w(55), path: w(56) };
export const COTTAGE = { small: w(57), cottages: w(58), outside: w(59), walls: w(62), separate: w(63), domains: w(64), built: w(65), cold: w(67) };
export const LEAVE = { each: w(69), messenger: w(70), quietly: w(72), few: w(74), today: w(75), few2: w(77), more: w(78), tomorrow: w(79) };
export const NOD = { the: w(80), keeper: w(81), nods: w(82), through: w(84) };
export const CLEAR = { and: w(85), castle: w(87), gate: w(88), clear: w(90), invoices: w(92), only: w(93) };
export const FINAL = { the: w(94), scene: w(96), letter: w(98), back: w(100), reply: w(102) };
export const BRAND = { mailinfra: w(103), builds: w(104), cottages: w(106), you: w(108) };
export const CTA = { start: w(109), free: w(110), url: w(112), pay: w(113), works: w(116), end: wEnd(116) };

export const PAN_TO_GATE = SLAM.the - 6;
export const CURTAIN_SHUT = ACT.act - 4;
export const CURTAIN_OPEN = ACT.path + 14;
export const PAN_TO_NOD = NOD.the - 12;
export const CUT_CASTLE = CLEAR.and - 2;
export const CUT_FINAL = FINAL.the - 2;

export const CAPTION_HIDE: [number, number][] = [
  [0, HERO.our - 4],
  [ACT.act - 2, CURTAIN_OPEN + 8],
  [CTA.start - 4, DURATION],
];
