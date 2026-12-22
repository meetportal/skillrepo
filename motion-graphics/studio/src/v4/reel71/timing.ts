import words from "../../../public/vo/71-english-gps-reroute/words.json";

export const VO_AT = 0.2;
export const FPS = 30;
export const DURATION = 1306;
export const WORDS = words.map((x) => (x.text === "Mailinfra" ? { ...x, text: "Mailinfra." } : x));

export const w = (i: number) => {
  const word = words[i];
  if (!word) throw new Error(`no word ${i}`);
  return Math.round((VO_AT + word.start) * FPS);
};

export const beat = (frame: number) => {
  const b = Math.round(frame / 15) * 15;
  return Math.abs(b - frame) <= 4 ? b : frame;
};

export const T = {
  plate: w(5),
  oneDomain: w(8) - 2,
  fullSpeed: w(10) - 1,
  freeze: beat(w(12)),
  blink: w(14) + 6,
  arrive: beat(w(15)),
  stop: w(17) + 8,
  spam: w(19) - 1,
  invoices: beat(w(20)),
  invoiceHit: w(21),
  recalc: beat(w(25)),
  sideRoad: beat(w(26)),
  peel: w(28),
  domains: w(30) - 2,
  branches: [w(30), w(31), w(32)] as [number, number, number],
  slow: w(33),
  warm: w(37),
  hold: beat(w(39)),
  safe: w(41) - 2,
  no: w(43) - 1,
  slower: w(44) - 2,
  home: beat(w(45)),
  parked: w(49) - 2,
  scratch: w(52) - 1,
  arrived: beat(w(55)),
  inbox: w(58) - 1,
  replies: [w(58) + 1, w(58) + 9, w(58) + 17] as [number, number, number],
  credit: w(59) - 2,
  route: w(61) - 5,
  brand: w(61) + 1,
  start: w(62) - 2,
  url: w(65) - 2,
  offer: w(66) - 2,
  press: w(70) + 24,
};
