import words from "../../../public/vo/117-english-stock-ticker/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1408;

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

export const HOOK = { every: w(0), reputation: w(4), never: w(6), feel: w(11) };
export const GOOD = { good: w(13), mail: w(14), climbs: w(17), little: w(19) };
export const BLAST = { one: w(20), big: w(21), cold: w(22), blast: w(23) };
export const CRASH = { that: w(24), land: w(24) + 8, halt: w(24) + 16 };
export const RIDE = { and: w(25), everything: w(26), riding: w(30), name: w(34), fall: wEnd(34) - 6 };
export const DOWN = {
  invoices: w(35),
  invoicesDown: w(36),
  hiring: w(37),
  hiringDown: w(38),
  support: w(39),
  supportDown: w(40),
};
export const TICKET = { so: w(43), dont: w(44), company: w(47), cold: w(50), reject: wEnd(51) - 10 };
export const SPREAD = { cut: w(52) - 1, domains: w(56), warm: w(60), slow: w(62), strategy: w(65) };
export const QUIET = { some: w(66), quiet: w(69), reply: w(72), another: w(76) };
export const BRAND = { mailinfra: w(77), manages: w(78) };
export const CTA = { start: w(82), url: w(85), pay: w(86), works: w(89), voiceEnd: wEnd(89) };
