import words from "../../../public/vo/125-english-marble-jar/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1350;

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};
export const said = (i: number) => words[i]!.text;

const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const ALL = w(4) - 2;
export const FEW = w(11) - 1;
export const NIGHT = w(16) - 1;
export const FILTER = w(21) - 2;
export const SWEEP = { start: w(23) - 6, turn: w(28), end: w(33) - 4 };
export const GATE = w(33) - 2;
export const FAST = w(39) - 1;
export const DOUBT = w(41) - 1;
export const REDDEN = w(43);
export const SLAM = beat(w(46));
export const SPAM = w(52);
export const BORING = w(53) - 2;
export const CLINK = w(59) + 4;
export const TRUSTED = beat(w(61));
export const WARM = w(62) - 3;
export const DAYS = [w(67), w(67) + 17, w(67) + 34, w(67) + 51] as const;
export const DAWN = w(71) - 3;
export const ARRIVE = w(75) - 2;
export const BACK = w(77);
export const PATIENT = w(79) - 2;
export const CHECKS = [w(80), w(82), w(84)] as const;
export const LAST = w(93) + 32;
export const OFFER = { cut: w(86) - 3, start: w(86) - 1, url: w(88), pay: w(90) - 1 };
