import { bounce, Film, onSlope, tryAndFall } from "../kits/one-bit";

/** A bakery before sunrise, eighteen seconds without a voice. Shows most parts of the kit once; its pictures are examples of parts, not a model of rhythm. */
const T = { rise: 0, steps: 96, wall: 204, turn: 246, oven: 324, name: 414, end: 540 };
const HILL = { w: 760, h: 400, x: 40 };
const NIGHT = "#2B2140", FLOUR = "#F3E6CF", CRUST = "#8A3B12", WARM = "#F6C66B";
export const film: Film = {
  id: "starter-one-bit", frames: T.end, step: 3, cell: 8, law: "ordered", face: "slab",
  scenes: [
    { // a ball in the dark, the light comes round it
      at: T.rise, ink: FLOUR, ground: NIGHT, points: "light", floor: 1330, tilt: 20,
      light: [{ at: 0, az: 150, el: 12 }, { at: 0, len: 96, az: 60, el: 34, curve: "even" }],
      bodies: [{ id: "dough", kind: "ball", r: 300, x: 40 }],
    },
    { // up the slope and back, then steps instead
      at: T.steps, ink: NIGHT, ground: FLOUR, floor: 1380, enter: { how: "wipe", len: 15, angle: -60 },
      light: [{ at: T.steps, az: -40, el: 38 }, { at: T.steps, len: 108, az: -70, el: 26, curve: "even" }],
      bodies: [
        { id: "hill", kind: "slope", ...HILL, d: 300 },
        { id: "bun", kind: "ball", r: 64, move: tryAndFall(HILL, 64, { at: T.steps + 12, up: 30, hang: 3, down: 21, from: 0.05, to: 0.72 }), ...onSlope(HILL, 0.05, 64) },
        { id: "stairs", kind: "steps", n: 4, w: 420, h: 300, d: 240, x: 200, z: 620, edge: true },
      ],
    },
    { // one wall, two words: the light from the left reads a, from the right b
      at: T.wall, ink: FLOUR, ground: NIGHT, points: "light", floor: 1170, tilt: 0, ground_light: false, enter: { how: "density", len: 12 },
      lamp: [{ at: T.wall, x: -1500, y: 300, z: -500 }, { at: T.turn, len: 36, x: 1500, curve: "hand" }],
      bodies: [{ id: "sign", kind: "relief", a: "CLOSED", b: "OPEN", w: 1080, h: 640, size: 150, sizeB: 232 }],
    },
    { // three loaves fall on the board, the two inks get warm
      at: T.oven, ink: CRUST, ground: WARM, floor: 1300, tilt: 30, law: "blue", enter: { how: "density", len: 9 },
      light: [{ at: T.oven, az: -65, el: 30 }, { at: T.oven, len: 90, az: -35, el: 42, curve: "even" }],
      bodies: [0, 1, 2].map((n) => ({ id: `loaf${n}`, kind: "dome" as const, r: 140, x: -320 + n * 320, y: 900, move: bounce(T.oven + 6 + n * 9, { x: -320 + n * 320, height: 260, n: 1, len: 12 }) })),
    },
    { // the name stands in the morning sun, its shadow gets shorter until the end
      at: T.name, ink: NIGHT, ground: FLOUR, floor: 1010, tilt: 34, enter: { how: "density", len: 12 },
      cells: [{ at: T.name, cell: 24 }, { at: T.name + 6, cell: 12 }, { at: T.name + 12, cell: 8 }],
      light: [{ at: T.name, az: 155, el: 12 }, { at: T.name, len: 126, az: 130, el: 32, curve: "even" }],
      bodies: [{ id: "name", kind: "word", say: "Crumb", size: 184, d: 90 }],
    },
  ],
  texts: [
    { say: "Still dark.", x: 90, y: 420, size: 80, at: 9, out: 90, clear: 24 },
    { say: "Again.", x: 90, y: 470, size: 120, at: T.steps + 21, out: T.wall - 3, enter: "wipe" },
    { say: "Warm.", x: 990, y: 520, size: 120, align: "r", at: T.oven + 27, out: T.name },
    { say: "Baked before you wake.", x: 540, y: 470, size: 56, align: "c", at: T.name + 30, beats: [T.name + 30, T.name + 36, T.name + 42, T.name + 48], len: 6 },
  ],
  rest_from: T.name + 48,
  bed: [{ from: 0, to: T.wall, chord: ["D2", "A2", "E3"], db: -40, fade: 30 }, { from: T.wall, to: T.end, chord: ["G2", "D3", "B3"], db: -40, fade: 24 }],
  sounds: [
    { f: T.steps + 42, s: "tick", note: "D4", db: -26 }, { f: T.steps + 66, s: "land", note: "D3", db: -20 }, { f: T.turn, s: "switch", db: -18 }, { f: T.turn, s: "sift", len: 36, db: -30 },
    ...[0, 1, 2].map((n) => ({ f: T.oven + 18 + n * 9, s: "pat", note: ["G3", "B3", "D4"][n], db: -18 })), { f: T.name, s: "deep", note: "G2", db: -20 },
  ],
};
