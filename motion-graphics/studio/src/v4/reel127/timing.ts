import words from "../../../public/vo/127-english-fight-game/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1455;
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
  roundOut: wEnd(1) + 6,
  domain: beat(w(2)),
  filter: w(6) - 2,
  slamShield: w(7),
  fight: beat(wEnd(7) + 6),
  charge: w(8),
  big: w(12),
  list: w(14),
  oneDay: w(17),
  launch1: beat(w(19)),
  block1: beat(w(20)),
  again: w(21),
  launch2: beat(w(25)),
  block2: beat(w(26)),
  watch: beat(w(27)),
  lock: beat(w(30)),
  counter: beat(w(32)),
  bash: beat(w(32)) + 8,
  wall: beat(w(35)),
  ko: beat(w(35)) + 15,
  invoices: w(36) + 6,
  down: beat(w(42)),
  round2: beat(w(43)),
  drops: [w(45) + 2, w(45) + 12, w(46) + 14] as [number, number, number],
  names: [w(47), w(48), w(49)] as [number, number, number],
  corner: w(50) - 4,
  ring: w(58),
  small: beat(w(59)),
  jabs: [beat(w(60)), w(62) + 2, w(64) - 6] as [number, number, number],
  days: [w(59), w(61), w(63)] as [number, number, number],
  limit: w(65),
  noBlock: beat(w(66)),
  lower: w(68),
  clean: w(70),
  slot: beat(w(71)),
  reply: w(72),
  perfect: beat(w(73)),
  trainer: beat(w(75)),
  cta: beat(w(81)),
  free: w(82),
  url: w(84),
  offer: w(85),
};

export const STOPS: [number, number][] = [
  [T.block1, 4],
  [T.block2, 6],
  [T.bash, 8],
  [T.wall, 6],
  [T.jabs[0], 2],
  [T.jabs[1], 2],
  [T.jabs[2], 2],
  [T.clean, 4],
];
