import { Film } from "..";

/** Every part once. Four places side by side in the world, the camera steps from one to the next. */
export const film: Film = {
  id: "gallery-water-line", frames: 660,
  look: { ground: "#E9EEF0", water: "#2C6E9E", ink: "#1D2730", wet: "#E9EEF0", accent: "#E39A1F", line: 9, font: "anek", wght: 750, wdth: 100 },
  vessels: [
    // one: two vessels find one level
    { id: "a", form: "flask", x: 300, y: 1150, w: 380, h: 620, neck: 130, level: 0.72 },
    { id: "b", form: "bowl", x: 790, y: 1150, w: 400, h: 420, level: 0 },
    // two: tilted until it runs over the lower rim into the other
    { id: "jug", form: "glass", x: 1390, y: 760, w: 300, h: 420, r: 40, level: 0.9, spill: "low", acts: [{ at: 150, tilt: 62, x: 1420, y: 700, len: 60, curve: "hand" }, { at: 250, tilt: 0, len: 30 }] },
    { id: "low", form: "bottle", x: 1810, y: 1500, w: 420, h: 560, neck: 360, level: 0.1 },
    // three: heavy word pushes the level over the rim, light word floats
    { id: "c", form: "glass", x: 2700, y: 1300, w: 760, h: 620, level: 0.86, over: "r", spill: undefined },
    // four: six on one line
    ...[0, 1, 2, 3].map((i) => ({ id: "s" + i, form: "glass" as const, x: 3500 + i * 230, y: 1300, w: 180, h: 620, r: 24, level: 0, in: 468 + i * 4, arrive: "draw" as const })),
  ],
  pipes: [{ a: "a", b: "b", at: 30, len: 50, y: 1060, w: 44 }],
  pours: [0, 1, 2, 3].map((i) => ({ into: "s" + i, at: 510 + i * 14, len: 70, to: 0.68, w: 16 })),
  drops: [{ into: "s3", x: 4190, at: 640, r: 12 }],
  marks: [0, 1, 2, 3].map((i) => ({ in: "s" + i, level: 0.74, never: true, at: 490 })),
  words: [
    { say: "one level", x: 540, y: 420, size: 130 },
    { say: "tipped", x: 1620, y: 1660, size: 130 },
    { say: "TOO", x: 2560, y: 600, size: 150, in: 350, arrive: "drop", be: "float", up: 0.45, water: "c", tip: 6 },
    { say: "MUCH", x: 2790, y: 600, size: 210, in: 385, arrive: "drop", be: "sink", weight: 1.6, tip: -9, water: "c", bulk: 2.4 },
    ..."FOUR".split("").map((ch, i) => ({ say: ch, x: 3500 + i * 230, y: 1230, size: 210, wdth: 75, wght: 800, color: "ground", water: "s" + i })),
  ],
  lens: [{ at: 0, v: [540, 820, 1] }, { at: 120, v: [1620, 820, 1], len: 24 }, { at: 310, v: [2700, 820, 1], len: 24 }, { at: 455, v: [3845, 820, 1], len: 24 }],
  rest_from: 590,
};
