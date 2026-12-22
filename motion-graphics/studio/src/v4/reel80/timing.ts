import words from "../../../public/vo/80-english-pixel-quest/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1396;
export const WORDS = words;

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

export const T = {
  menu: w(1) - 1,
  press: w(2) + 2,
  title: [w(3) - 1, w(4) - 1, w(5) - 1] as [number, number, number],
  drag: w(6) - 2,
  crack: w(18) - 1,
  ohNo: w(19) - 1,
  snap: beat(w(20)),
  pit: beat(w(21) - 7),
  spam: w(21) - 1,
  invoice: beat(w(22) - 4),
  unfair: beat(w(27) - 4),
  fine: w(30) - 1,
  retry: w(31) - 2,
  again: w(32) + 1,
  iris: w(32) + 9,
  select: w(33) - 5,
  picks: [w(36) - 2, w(37) - 1, w(38) - 1] as [number, number, number],
  ones: w(39) - 1,
  fire: beat(w(44) - 1),
  warmFrom: w(45) + 1,
  healthy: w(51) - 1,
  climb: w(52) - 1,
  hops: [w(52) + 6, w(53) - 1, w(54) - 1, w(56), w(58) - 3, w(58) + 11] as number[],
  tower: beat(w(59) - 1),
  watching: w(66) - 1,
  safe: w(67) - 1,
  door: w(69) - 8,
  knocks: [w(69), w(69) + 8] as [number, number],
  reply: beat(w(70)),
  cards: [w(70) + 7, w(70) + 16, w(70) + 25] as [number, number, number],
  win: beat(w(74)),
  start: w(76) - 1,
  free: w(77) - 1,
  url: w(79) - 1,
  offer: w(80) - 1,
  press2: wEnd(83) + 10,
};

export const LINES: [number, number][] = [
  [0, 0],
  [6, 9],
  [10, 13],
  [14, 17],
  [18, 18],
  [19, 20],
  [22, 26],
  [27, 29],
  [30, 30],
  [33, 33],
  [34, 36],
  [37, 38],
  [39, 43],
  [44, 47],
  [48, 51],
  [52, 52],
  [53, 53],
  [54, 56],
  [57, 58],
  [59, 62],
  [63, 65],
  [66, 66],
  [67, 68],
  [69, 69],
  [71, 75],
];
