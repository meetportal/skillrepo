import { bar, disc, Film, grid, Shape } from "../kits/shape-posters/data";

/** Two jars, same marbles. The jars are two fields, the marbles are discs, the filter is a panel that shuts. */
const D = 1.5, R = D / 2, FLOOR = 13.5, HANG = 6.75, TOP = 6, LINE = 6.9;
/** fifteen marbles of one jar, 3 across and 5 high; n runs from the bottom row up */
const jar = (id: string, x: number, bottom: number, from?: string): Shape[] =>
  Array.from({ length: 15 }, (_, n) => ({ ...disc(`${id}${n}`, x + R + (n % 3) * D, bottom - R - Math.floor(n / 3) * D, R, "tang"), ...(from ? { from } : {}) }));
const FIELD = bar("field", 4.5, 0, 4.5, 16, "ox"), FL = bar("floorL", 0, FLOOR, 4.5, 2.5, "ox"), FR = bar("floorR", 4.5, FLOOR, 4.5, 2.5, "pink");
/** each marble becomes four, each sentence stays */
const fourfold = (id: string, parent: string, cols: number, rows: number): Shape[] => {
  const d = 9 / cols;
  return grid(id, cols, rows, (c, r, me) => ({ ...disc(me, (c + 0.5) * d, FLOOR - (rows - r - 0.5) * d, d / 2, "tang"), from: `${parent}${Math.floor(c / 2)}_${Math.floor(r / 2)}` }));
};
/** thirty marbles in one second: each comes as a streak, hits the pile and is a marble again */
const HAIL = Array.from({ length: 30 }, (_, k) => {
  const row = Math.floor(k / 6), lane = ([[2, 5, 0, 3, 1, 4], [4, 1, 5, 2, 0, 3], [0, 3, 5, 1, 4, 2], [3, 0, 4, 2, 5, 1], [1, 4, 2, 0, 3, 5]][row]!)[k % 6]!;
  return { id: `s${k}`, lane, floor: FLOOR - row * D, long: [5.2, 6.4, 4.4, 5.8, 7][k % 5]!, at: Math.round(385 + k * 1.2) };
});

/** the same fifteen as five days: one, two, three, four, five */
const STAIR = [0, 1, 2, 3, 4].flatMap((c) => Array.from({ length: c + 1 }, (_, k) => ({ c, k })));

export const film: Film = {
  id: "246-english-shape-posters",
  frames: 840,
  face: "schibsted",
  palette: { ox: "#4A0F26", pink: "#F6A9C1", tang: "#FF6A2B", cream: "#FBEFDD" },
  posters: [
    {
      name: "two jars", at: 0, ground: "pink",
      shapes: [FIELD, disc("one", 4.5, 0.4, 3.3, "tang"), FL, FR],
      acts: [{ id: "one", at: 0, len: 22, to: { y: 4.9 } }],
      type: [{ text: "Two jars.", x: 0.6, y: 9.8, size: 96, fill: "ox", at: [7, 15], out: 97 }],
    },
    {
      name: "same marbles", at: 38, len: 14, ground: "pink",
      shapes: [FIELD, ...jar("a", 0, HANG, "one"), ...jar("b", 4.5, HANG, "one"), FL, FR],
      type: [
        { text: "Same", x: 5.1, y: 9.8, size: 96, fill: "cream", at: 45, out: 97 },
        { text: "marbles.", x: 5.1, y: 10.7, size: 96, fill: "cream", at: 54, out: 97 },
      ],
    },
    {
      // the left jar gets everything in one blow, the right one three at a time
      name: "all and a few", at: 100, len: 13, ease: "fall", ground: "pink",
      shapes: [FIELD, ...jar("a", 0, FLOOR), ...jar("b", 4.5, HANG), FL, FR],
      acts: [
        ...[0, 1, 2].map((n) => ({ id: `b${n}`, at: 150 + n * 7, len: 13, ease: "fall" as const, to: { y: FLOOR - R } })),
        ...[3, 4, 5].map((n) => ({ id: `b${n}`, at: 199 + (n - 3) * 5, len: 12, ease: "fall" as const, to: { y: FLOOR - R - D } })),
      ],
      type: [
        { text: "All", x: 0.6, y: 4.55, size: 290, fill: "ox", at: 111, big: true, pairs: { Al: 0.012 } },
        { text: "today.", x: 0.6, y: 5.6, size: 96, fill: "ox", at: 127 },
        { text: "A few.", x: 5.1, y: 8.6, size: 96, fill: "cream", at: 176, out: 198 },
        { text: "A few", x: 5.1, y: 7.86, size: 82, fill: "cream", at: [220, 222] },
        { text: "more", x: 5.1, y: 8.6, size: 82, fill: "cream", at: 224 },
        { text: "tomorrow.", x: 5.1, y: 9.34, size: 82, fill: "cream", at: 227 },
      ],
    },
    {
      name: "how many", at: 246, len: 20, ground: "ox", groundFrom: "field", stagger: 1, order: "left", ease: "fall",
      shapes: [{ ...bar("floor", 0, FLOOR, 9, 2.5, "pink"), from: ["floorL", "floorR"] },
        ...grid("m", 6, 5, (c, r, id) => ({ ...disc(id, R + c * D, TOP + R + r * D, R, "tang"), from: `${c < 3 ? "a" : "b"}${(c % 3) + (4 - r) * 3}` }))],
      type: [
        { text: "A spam filter", x: 0.6, y: 2.95, size: 72, fill: "cream", at: [270, 278, 288], out: 370 },
        { text: "doesn\u2019t care", x: 0.6, y: 3.6, size: 72, fill: "cream", at: [302, 324], out: 370 },
        { text: "how many.", x: 0.6, y: 5.1, size: 190, fill: "cream", at: [333, 339], out: 370 },
      ],
    },
    {
      name: "four times", at: 300, len: 9, stagger: 0.4, order: "diagonal", ground: "ox", still: true,
      shapes: [bar("floor", 0, FLOOR, 9, 2.5, "pink"), ...fourfold("n", "m", 12, 10)],
    },
    {
      name: "sixteen times", at: 333, len: 9, stagger: 0.1, order: "diagonal", ground: "ox",
      shapes: [bar("floor", 0, FLOOR, 9, 2.5, "pink"), ...fourfold("t", "n", 24, 20)],
    },
    {
      // the dark ground is drawn up into a panel, the floor is cleared; then they come
      name: "how fast", at: 370, len: 13, ground: "pink", leave: { "t*": "bottom" },
      shapes: [
        ...HAIL.map((s) => ({ ...bar(s.id, s.lane * D, -0.2 - s.long, D, s.long, "tang", true), from: "top" })),
        { ...bar("panel", 0, 0, 9, TOP, "ox"), from: "ground" }, bar("floor", 0, FLOOR, 9, 2.5, "ox"),
      ],
      acts: HAIL.flatMap((s) => [
        { id: s.id, at: s.at, len: 7, ease: "linear" as const, to: { y: s.floor - s.long / 2 } },
        { id: s.id, at: s.at + 7, len: 4, ease: "soft" as const, to: { y: s.floor - R, h: D } },
      ]),
      type: [
        { text: "It watches", x: 0.6, y: 2.95, size: 72, fill: "cream", at: [378, 385] },
        { text: "how fast", x: 0.6, y: 4.42, size: 190, fill: "cream", at: [399, 408], big: true, pairs: { "w ": 0.03 } },
        { text: "they land.", x: 0.6, y: 5.3, size: 72, fill: "cream", at: [418, 422] },
      ],
    },
    {
      name: "spam", at: 438, len: 8, ease: "fall", ground: "pink", leave: { "s*": "bottom" },
      shapes: [bar("panel", 0, 0, 9, 16, "ox"), bar("floor", 0, FLOOR, 9, 2.5, "ox"), { ...disc("stop", 7.96, 9.04, 0.41, "tang"), from: "s22" }],
      type: [{ text: "Spam", x: 0.6, y: 9.45, size: 322, fill: "cream", at: 446, big: true, in: "cut" }],
    },
    {
      // a hard cut back to the other jar, exactly as we left it; it fills up a row a day and nobody minds
      name: "the boring jar", at: 478, len: 0, ground: "pink",
      shapes: [FIELD, ...jar("b", 4.5, HANG).map((s, n) => (n < 6 ? { ...s, y: FLOOR - R - Math.floor(n / 3) * D } : s)), FL, FR],
      acts: [2, 3, 4].map((row, i) => ({ id: [0, 1, 2].map((c) => `b${row * 3 + c}`), at: 480 + i * 18, len: 15, ease: "fall" as const, to: { y: FLOOR - R - row * D } })),
      type: [
        { text: "Meanwhile,", x: 0.6, y: 4.2, size: 72, fill: "ox", at: 478, in: "cut", out: 558 },
        { text: "Being", x: 5.1, y: 4.2, size: 110, fill: "cream", at: 566, out: 594 },
        { text: "trusted.", x: 5.1, y: 5.25, size: 110, fill: "cream", at: 578, out: 594 },
      ],
    },
    {
      // the same fifteen marbles, dealt again: one more every day
      name: "patience", at: 598, len: 13, ground: "pink", leave: { "b*": "bottom", field: "right" },
      shapes: [...STAIR.map(({ c, k }) => ({ ...disc(`d${c}_${k}`, 0.9 + c * 1.8, FLOOR - 0.9 - k * 1.8, 0.9, "tang"), from: "bottom", delay: 6 + c * 8 })),
        { ...bar("floor", 0, FLOOR, 9, 2.5, "ox"), from: ["floorL", "floorR"] }],
      type: [
        { text: "Patience,", x: 0.6, y: 3.6, size: 160, fill: "ox", at: 606, big: true, out: 658, pairs: { Pa: 0.015 } },
        { text: "with a schedule.", x: 0.6, y: 4.6, size: 82, fill: "ox", at: [635, 640, 646], out: 658 },
      ],
    },
    {
      // the top marble grows and comes to rest; it lets one small marble go, the stop in the address
      name: "mailinfra", at: 660, len: 20, ground: "pink", leave: { "d*": "bottom", floor: "bottom" },
      shapes: [{ ...disc("great", 6.55, LINE - 5.2, 5.2, "tang"), from: "d4_4" }, { ...bar("line", 0, LINE, 9, 16 - LINE, "cream"), from: "bottom" }, { ...disc("last", 6.55, 5.8, 0.21, "tang"), from: "point", delay: 20 }],
      acts: [{ id: "last", at: 715, len: 15, ease: "fall", to: { y: 9.24 } }],
      type: [
        { text: "Start free at", x: 0.6, y: 8.0, size: 82, fill: "ox", at: [674, 688, 701] },
        { text: "Mailinfra", x: 0.6, y: 9.45, size: 168, fill: "ox", at: 706, pairs: { ra: 0.015 } },
        { text: "co", x: 6.84, y: 9.45, size: 168, fill: "ox", at: 734 },
        { text: "Only pay when it works.", x: 0.6, y: 10.6, size: 82, fill: "ox", at: 757 },
      ],
    },
  ],
};
