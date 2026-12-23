import { BORING, DAWN, DOUBT, FILTER, GATE, OFFER, PATIENT, said, SPAM, w, WARM } from "./timing";

export type Caption = { from: number; to: number; rows: { text: string; at: number }[][]; y: number; left?: number; size: number };

const say = (rows: [number, number][], to: number, o: { y: number; left?: number; size?: number; from?: number }): Caption => ({
  from: o.from ?? w(rows[0]![0]) - 3,
  to,
  y: o.y,
  left: o.left,
  size: o.size ?? 68,
  rows: rows.map(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => ({ text: said(a + i), at: w(a + i) }))),
});

const BASE = 1206;
const GAP = 868;
const SIDE = { y: 1084, left: 590, size: 72 };

export const CAPTIONS: Caption[] = [
  say([[0, 1]], w(2) - 3, { y: BASE, from: 0 }),
  say([[2, 3]], w(4) - 3, { y: BASE }),
  say([[4, 6]], w(7) - 3, { y: BASE }),
  say([[7, 10]], w(11) - 3, { y: BASE }),
  say([[11, 15]], w(16) - 3, { y: BASE }),
  say([[16, 20]], FILTER, { y: BASE }),
  say([[25, 27]], w(28) - 3, { y: BASE }),
  say([[28, 32]], GATE, { y: BASE }),
  say([[41, 43], [44, 44], [45, 46]], w(47) - 3, { ...SIDE, from: DOUBT }),
  say([[47, 47], [48, 49], [50, 51]], SPAM - 3, SIDE),
  say([[53, 56]], w(57) - 3, { y: 1092, from: BORING }),
  say([[57, 59]], w(60) - 3, { y: 1092 }),
  say([[60, 61]], WARM, { y: 1092 }),
  say([[62, 66]], w(67) - 3, { y: GAP, from: WARM }),
  say([[67, 70]], DAWN, { y: GAP }),
  say([[71, 74]], w(75) - 3, { y: BASE, from: DAWN }),
  say([[75, 78]], PATIENT, { y: BASE }),
  say([[79, 81]], w(82) - 3, { y: GAP, from: PATIENT }),
  say([[82, 85]], OFFER.cut, { y: GAP }),
];
