import { bar, disc, Film, grid, Shape } from "../kits/shape-posters/data";

/** Two jars, same marbles. The jars are two fields, the marbles are discs, the filter is a panel that shuts. */
const D = 1.5, R = D / 2, FLOOR = 13.5, HANG = 6.75, TOP = 6;
/** fifteen marbles of one jar, 3 across and 5 high; n runs from the bottom row up */
const jar = (id: string, x: number, bottom: number, from?: string): Shape[] =>
  Array.from({ length: 15 }, (_, n) => ({ ...disc(`${id}${n}`, x + R + (n % 3) * D, bottom - R - Math.floor(n / 3) * D, R, "tang"), ...(from ? { from } : {}) }));
const FIELD = bar("field", 4.5, 0, 4.5, 16, "ox"), FL = bar("floorL", 0, FLOOR, 4.5, 2.5, "ox"), FR = bar("floorR", 4.5, FLOOR, 4.5, 2.5, "pink");
/** each marble becomes four, each sentence stays */
const fourfold = (id: string, parent: string, cols: number, rows: number): Shape[] => {
  const d = 9 / cols;
  return grid(id, cols, rows, (c, r, me) => ({ ...disc(me, (c + 0.5) * d, FLOOR - (rows - r - 0.5) * d, d / 2, "tang"), from: `${parent}${Math.floor(c / 2)}_${Math.floor(r / 2)}` }));
};
/** the pour: lane, length, frame. The first six are made of the marbles that were lying there. */
const POUR = Array.from({ length: 18 }, (_, k) => ({ id: `s${k}`, lane: [0, 3, 1, 4, 2, 5][k % 6]!, long: [5, 3.6, 5.8, 4.2, 3.2, 5.4, 4.6][k % 7]!, at: 385 + k * 2.75, first: k < 6 }));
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
        { text: "All", x: 0.6, y: 4.55, size: 290, fill: "ox", at: 111, big: true },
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
        { text: "how many.", x: 0.6, y: 5.35, size: 190, fill: "cream", at: [333, 339], out: 370 },
      ],
    },
    {
      name: "four times", at: 333, len: 9, stagger: 0.4, order: "diagonal", ground: "ox", still: true,
      shapes: [bar("floor", 0, FLOOR, 9, 2.5, "pink"), ...fourfold("n", "m", 12, 10)],
    },
    {
      name: "sixteen times", at: 352, len: 9, stagger: 0.1, order: "diagonal", ground: "ox",
      shapes: [bar("floor", 0, FLOOR, 9, 2.5, "pink"), ...fourfold("t", "n", 24, 20)],
    },
    {
      // the dark ground is drawn up into a panel; the marbles pour out from under it
      name: "how fast", at: 370, len: 15, ground: "pink",
      shapes: [
        ...POUR.map((s) => s.first
          ? { ...bar(s.id, s.lane * D, TOP + 0.6 + (s.lane % 3) * 0.9, D, 7.5 - (s.lane % 3) * 0.9, "tang", true), melt: true, from: [0, 1, 2, 3].map((c) => `t${s.lane * 4 + c}_*`) }
          : { ...bar(s.id, s.lane * D, -0.1 - s.long, D, s.long, "tang", true), from: "top" }),
        { ...bar("panel", 0, 0, 9, TOP, "ox"), from: "ground" }, bar("floor", 0, FLOOR, 9, 2.5, "ox"),
      ],
      acts: POUR.map((s) => ({ id: s.id, at: s.first ? s.at : s.at - 6, len: s.first ? 13 : 22, ease: s.first ? "in" as const : "linear" as const, to: { y: 20 } })),
      type: [
        { text: "It watches", x: 0.6, y: 2.95, size: 72, fill: "cream", at: [378, 385] },
        { text: "how fast", x: 0.6, y: 4.7, size: 225, fill: "cream", at: [399, 408], big: true },
        { text: "they land.", x: 0.6, y: 5.5, size: 72, fill: "cream", at: [418, 422] },
      ],
    },
    {
      name: "spam", at: 436, len: 8, ease: "fall", ground: "pink", leave: Object.fromEntries(POUR.map((s) => [s.id, "bottom" as const])),
      shapes: [bar("panel", 0, 0, 9, 16, "ox"), bar("floor", 0, FLOOR, 9, 2.5, "ox"), { ...disc("stop", 7.96, 9.04, 0.41, "tang"), from: "point", delay: 2 }],
      type: [{ text: "Spam", x: 0.6, y: 9.45, size: 322, fill: "cream", at: 444, big: true, in: "cut" }],
    },
    {
      // a hard cut to something that was never moving
      name: "the boring jar", at: 478, len: 0, ground: "cream",
      shapes: [FIELD, ...jar("b", 4.5, FLOOR), FL, { ...FR, fill: "cream" }],
      type: [
        { text: "The boring", x: 0.6, y: 4.2, size: 82, fill: "ox", at: [502, 509] },
        { text: "jar.", x: 0.6, y: 5.0, size: 82, fill: "ox", at: 520 },
        { text: "Being", x: 5.1, y: 4.2, size: 82, fill: "cream", at: 565 },
        { text: "trusted.", x: 5.1, y: 5.0, size: 82, fill: "cream", at: 578 },
      ],
    },
    {
      // one column a day
      name: "patience", at: 598, len: 13, ground: "cream", leave: { "b*": "bottom", field: "right" },
      shapes: [...STAIR.map(({ c, k }) => ({ ...disc(`d${c}_${k}`, 0.9 + c * 1.8, FLOOR - 0.9 - k * 1.8, 0.9, "tang"), from: "bottom", delay: 6 + c * 8 })),
        { ...bar("floor", 0, FLOOR, 9, 2.5, "ox"), from: ["floorL", "floorR"] }],
      type: [
        { text: "Patience,", x: 0.6, y: 3.6, size: 160, fill: "ox", at: 606, big: true, out: 659 },
        { text: "with a schedule.", x: 0.6, y: 4.6, size: 82, fill: "ox", at: [635, 640, 646], out: 659 },
      ],
    },
    {
      name: "mailinfra", at: 660, len: 20, ground: "tang", groundFrom: "d4_4", leave: { "d*": "bottom" },
      shapes: [{ ...disc("last", 10, FLOOR - 0.9, 0.9, "cream"), from: "right" }, bar("floor", 0, FLOOR, 9, 2.5, "ox")],
      acts: [{ id: "last", at: 716, len: 34, to: { x: 7.1 } }, { id: "last", at: 752, len: 88, ease: "linear", to: { x: 6.96 } }],
      type: [
        { text: "Mailinfra", x: 0.6, y: 5.2, size: 228, fill: "ox", at: 677, big: true },
        { text: "Start free at", x: 0.6, y: 7.2, size: 72, fill: "ox", at: 688 },
        { text: "mailinfra.co", x: 0.6, y: 8.25, size: 120, fill: "ox", at: 707 },
        { text: "Only pay when it works.", x: 0.6, y: 9.9, size: 72, fill: "ox", at: 757 },
      ],
    },
  ],
};
