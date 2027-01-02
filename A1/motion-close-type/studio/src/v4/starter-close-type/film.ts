import type { Film } from "../kits/close-type";

// A bakery, without a voice. Every kind of part once; take out what you do not need.
const T = { flour: 50, water: 128, salt: 206, queue: 312, drop: 400, back: 470, end: 560 };

export const film: Film = {
  id: "starter-close-type",
  frames: T.end,
  look: { ground: "#F6DE8D", ink: "#4A2412", accent: "#E4572E", face: "round" },
  words: [
    { id: "bread", text: "Bread", x: 540, y: 980, wide: 900, come: { at: -3, len: 14, y: 60 } },
    // in a counter: the ground is the paper
    { id: "flour", text: "only flour,", shot: "flour", x: 540, y: 880, wide: 620 },
    // in a stem: the ink is the paper
    { id: "water", text: "water,", shot: "water", x: 540, y: 880, wide: 560, ink: "ground" },
    // on an edge, following it
    { id: "salt", text: "a little salt", shot: "salt", sit: "bread:e/top", size: 88, gap: 30, bend: true, ink: "accent" },
    // in a lane: a street of full stops
    { id: "queue", text: "the queue", shot: "queue", x: 200, y: 900, align: "l", wide: 400, ink: "ground" },
    { id: "time", text: "and time.", shot: "time", x: 540, y: 860, wide: 520 },
    { id: "daily", text: "every morning", shot: "far", x: 540, y: 1100, size: 62, ink: "accent", from: T.back - 30 },
  ],
  shots: {
    far: { see: "bread", px: 900, on: [540, 840] },
    flour: { see: "bread:d/counter", px: 860, on: [540, 850] },
    water: { see: "bread:r/stem", px: 900, on: [540, 850] },
    salt: { see: "bread:e/top", px: 420, on: [540, 900] },
    queue: { see: "bread:B/stem", px: 760, on: [540, 900] },
    time: { see: "bread:a/counter", px: 900, on: [540, 840] },
    end: { see: "bread", px: 900, on: [540, 840] },
  },
  camera: [
    { at: 0, to: "far", drift: 1.04 },
    { at: T.flour, len: 32, to: "flour", how: "dive", drift: 1.05 },
    { at: T.water, len: 36, to: "water", how: "hop", drift: 1.05 },
    { at: T.salt, len: 50, to: "salt", how: "follow", along: "over", lean: 0.5, slide: [-30, 0] },
    { at: T.queue, len: 34, to: "queue", how: "hop" },
    { at: T.drop, len: 34, to: "time", how: "hop", drift: 1.04 },
    { at: T.back, len: 34, to: "end", how: "pull", drift: 0.97 },
  ],
  lanes: {
    over: { of: "bread:e", from: [0.05, 0.6], to: [0.5, 0], off: 0.1 },
    street: { through: ["bread:B/0.215,-0.1", "bread:B/0.215,0.5", "bread:B/0.215,1.1"] },
  },
  queues: [{ lane: "street", n: 12, size: 0.16, gap: 0.3, ink: "accent", at: T.queue - 40, speed: 0.16, stop: 0.62, until: T.back + 4 }],
  rest_from: T.back + 34,
  bed: [{ from: 0, to: T.end, chord: ["G2", "D3", "B3"], db: -37, fade: 30 }],
  sounds: [
    { f: 4, s: "thud", note: "G2", db: -20 },
    { f: T.flour + 20, s: "air", len: 30, db: -28 }, { f: T.flour + 32, s: "pluck", note: "D4", db: -24 },
    { f: T.water + 18, s: "air", len: 30, db: -28 }, { f: T.water + 36, s: "pluck", note: "E4", db: -24 },
    { f: T.salt + 50, s: "tick", note: "G4", db: -24 },
    { f: T.queue + 34, s: "tom", note: "G2", db: -22 },
    { f: T.drop + 34, s: "pluck", note: "B4", db: -24 },
    { f: T.back + 34, s: "deep", note: "G1", db: -18 },
  ],
};
