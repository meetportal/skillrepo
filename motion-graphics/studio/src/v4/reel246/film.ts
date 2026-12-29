import { bar, disc, Film, grid, half, Shape } from "../kits/shape-posters/data";

/** Two jars, same marbles. The jars are two fields, the marbles are discs; the filter is never drawn, it only counts how fast they land. */
const D = 1.5, R = D / 2, ROWS = 5;
/** fifteen marbles of one jar: 3 across, 5 high. n runs from the bottom row up. */
const jar = (id: string, x: number, bottom: number, fill = "tang", from?: string): Shape[] =>
  Array.from({ length: 15 }, (_, n) => ({ ...disc(`${id}${n}`, x + R + (n % 3) * D, bottom - R - Math.floor(n / 3) * D, R, fill), ...(from ? { from } : {}) }));
const FLOOR = 16, HANG = 6.75, Q = 96;
const FIELD = bar("field", 4.5, 0, 4.5, 16, "ox");

/** lane, top and bottom of each streak; the last lane takes its time and stays a disc */
const STREAKS = [[0, 6.3, 12.2], [0, 13.7, 20], [1, 8.7, 18], [2, 5.9, 9.9], [2, 11.4, 20], [3, 7.4, 14.6], [4, 9.9, 19]] as const;
const STAIR = [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [3, 2], [3, 3], [4, 0], [4, 1], [4, 2], [4, 3], [4, 4]] as const;

export const film: Film = {
  id: "246-english-shape-posters",
  frames: 840,
  face: "schibsted",
  palette: { ox: "#4A0F26", pink: "#F6A9C1", tang: "#FF6A2B", cream: "#FBEFDD" },
  posters: [
    {
      name: "two jars", at: 0, ground: "pink",
      shapes: [FIELD, disc("one", 4.5, 0.4, 3.3, "tang")],
      acts: [{ id: "one", at: 0, len: 22, to: { y: 4.9 } }],
      type: [{ text: "Two jars.", x: 0.6, y: 9.8, size: Q, fill: "ox", at: [7, 15], out: 80 }],
    },
    {
      name: "same marbles", at: 38, len: 18, ground: "pink",
      shapes: [FIELD, ...jar("a", 0, HANG, "tang", "one"), ...jar("b", 4.5, HANG, "tang", "one")],
      type: [
        { text: "Same", x: 5.1, y: 9.8, size: Q, fill: "cream", at: 45, out: 80 },
        { text: "marbles.", x: 5.1, y: 10.64, size: Q, fill: "cream", at: 54, out: 80 },
      ],
    },
    {
      // the left jar gets everything at once, the right one three at a time
      name: "all and a few", at: 100, len: 14, ease: "fall", ground: "pink",
      shapes: [FIELD, ...jar("a", 0, 16), ...jar("b", 4.5, HANG)],
      acts: [
        ...[0, 1, 2].map((n) => ({ id: `b${n}`, at: 160 + n * 7, len: 17, ease: "fall" as const, to: { y: 15.25 } })),
        ...[3, 4, 5].map((n) => ({ id: `b${n}`, at: 206 + (n - 3) * 7, len: 16, ease: "fall" as const, to: { y: 13.75 } })),
      ],
      type: [
        { text: "All", x: 0.6, y: 4.9, size: 290, fill: "ox", at: 111, big: true },
        { text: "today.", x: 0.6, y: 6.1, size: Q, fill: "ox", at: 127 },
        { text: "A few.", x: 5.1, y: 9.0, size: Q, fill: "cream", at: [172, 179] },
        { text: "A few more", x: 5.1, y: 9.84, size: 72, fill: "cream", at: [213, 215, 220] },
        { text: "tomorrow.", x: 5.1, y: 10.56, size: 72, fill: "cream", at: 227 },
      ],
    },
    {
      name: "how many", at: 244, len: 20, ground: "ox", groundFrom: "field", stagger: 1, order: "left", ease: "fall",
      shapes: grid("m", 6, 5, (c, r, id) => ({ ...disc(id, 0.75 + c * D, 9.25 + r * D, R, "tang"), from: `${c < 3 ? "a" : "b"}${(c % 3) + (4 - r) * 3}` })),
      type: [
        { text: "A spam filter", x: 0.6, y: 3.9, size: 100, fill: "cream", at: [270, 278, 288], out: 370 },
        { text: "doesn\u2019t care", x: 0.6, y: 4.84, size: 100, fill: "cream", at: [302, 324], out: 370 },
        { text: "how many.", x: 0.6, y: 5.78, size: 100, fill: "cream", at: [333, 339], out: 370 },
      ],
    },
    {
      // twice as many, four times as many: the sentence does not move
      name: "still does not care", at: 336, len: 12, stagger: 1, order: "diagonal", ground: "ox", still: true,
      shapes: grid("n", 12, 10, (c, r, id) => ({ ...disc(id, 0.375 + c * 0.75, 8.875 + r * 0.75, 0.375, "tang"), from: `m${Math.floor(c / 2)}_${Math.floor(r / 2)}` })),
    },
    {
      name: "how fast", at: 370, len: 22, ground: "pink",
      shapes: [
        ...STREAKS.map(([lane, top, end], k) => {
          const two = STREAKS.filter((q) => q[0] === lane), second = two.length > 1 && two[1]![1] === top;
          const rows = two.length === 1 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : second ? [5, 6, 7, 8, 9] : [0, 1, 2, 3, 4];
          return { ...bar(`s${k}`, lane * D, top, D, end - top, "tang", true), melt: true, from: rows.flatMap((r) => [`n${lane * 2}_${r}`, `n${lane * 2 + 1}_${r}`]) };
        }),
        { ...disc("slow", 8.25, 4.2, R, "tang"), melt: true, from: ["n10_*", "n11_*"] },
      ],
      acts: [
        { id: "slow", at: 392, len: 60, ease: "linear", to: { y: 5 } },
        { id: STREAKS.map((_, k) => `s${k}`), at: 402, len: 40, ease: "in", to: (s) => ({ y: s.y + 4 }) },
      ],
      type: [
        { text: "It watches", x: 0.6, y: 3.9, size: 100, fill: "ox", at: [378, 385] },
        { text: "how fast.", x: 0.6, y: 4.84, size: 100, fill: "ox", at: [399, 408] },
      ],
    },
    {
      name: "spam", at: 434, len: 9, ease: "fall", ground: "ox",
      shapes: Array.from({ length: 6 }, (_, c) => ({ ...half(`h${c}`, 0.75 + c * D, 16, R, "top", "tang"), from: [["s0", "s1"], ["s2"], ["s3", "s4"], ["s5"], ["s6"], ["slow"]][c]! })),
      acts: [{ id: "h*", at: 448, len: 22, step: 1, ease: "in", to: { y: 17 } }],
      type: [{ text: "Spam.", x: 0.6, y: 9.4, size: 330, fill: "cream", at: 443, big: true, in: "cut" }],
    },
    {
      name: "the boring jar", at: 478, len: 20, ground: "ox",
      shapes: [{ ...bar("left", 0, 0, 4.5, 16, "cream"), from: "left" }, ...jar("b", 4.5, 16)],
      type: [
        { text: "Meanwhile,", x: 0.6, y: 4, size: 80, fill: "ox", at: 480 },
        { text: "the boring", x: 0.6, y: 5.2, size: 80, fill: "ox", at: [502, 509] },
        { text: "jar just", x: 0.6, y: 5.92, size: 80, fill: "ox", at: [520, 530] },
        { text: "sits there.", x: 0.6, y: 6.64, size: 80, fill: "ox", at: [538, 546] },
        { text: "Being", x: 5.1, y: 5.92, size: 80, fill: "cream", at: 565 },
        { text: "trusted.", x: 5.1, y: 6.64, size: 80, fill: "cream", at: 578 },
      ],
    },
    {
      name: "patience", at: 600, len: 14, ground: "cream", groundFrom: "left",
      // one column a day: each waits for the one before
      shapes: STAIR.map(([c, k], n) => ({ ...disc(`b${n}`, 0.9 + c * 1.8, 15.1 - k * 1.8, 0.9, "tang"), delay: c * 8 })),
      type: [
        { text: "Patience,", x: 0.6, y: 4, size: 170, fill: "ox", at: 606, big: true, out: 660 },
        { text: "with a schedule.", x: 0.6, y: 5.1, size: 88, fill: "ox", at: [635, 640, 646], out: 660 },
      ],
    },
    {
      name: "mailinfra", at: 662, len: 22, ground: "tang", groundFrom: "b14",
      shapes: [{ ...bar("floor", 0, 12.6, 9, 3.4, "ox"), from: "bottom" }, { ...disc("last", 10, 11.7, 0.9, "pink"), from: "right" }],
      acts: [{ id: "last", at: 772, len: 34, to: { x: 6.9 } }],
      type: [
        { text: "Mailinfra", x: 0.6, y: 4.6, size: 228, fill: "ox", at: 670, big: true },
        { text: "Start free at", x: 0.6, y: 6.5, size: 72, fill: "ox", at: [675, 688, 701] },
        { text: "mailinfra.co", x: 0.6, y: 7.6, size: 120, fill: "ox", at: 707 },
        { text: "Only pay when it works.", x: 0.6, y: 9.2, size: 72, fill: "ox", at: 757 },
      ],
    },
  ],
};
