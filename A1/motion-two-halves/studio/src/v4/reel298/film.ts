import { Film, hesitate } from "../kits/two-halves/film";

// One blanket, 18 s, no voice. All frames in one place.
const T = { you: -5, me: 24, one: 62, pull: 108, mine: 116, back: 176, no: 184, tug: 244, turn: 300, cold: 320, warm: 348, two: 404, each: 428, sleep: 470 };
export const film: Film = {
  id: "298-english-two-halves", frames: 540,
  look: { a: { ground: "#F2D7A2", ink: "#1E2A5A" }, b: { ground: "#3350C4", ink: "#FFF6E4" }, font: "madefor", wght: 800, track: -0.045 },
  border: {
    x: 540, y: 785, angle: 90,
    keys: [
      { at: T.pull, len: 20, curve: "heavy", x: 860 },
      ...hesitate(T.back, { from: 860, to: 200, axis: "x", wait: 4 }),
      { at: T.tug, len: 18, curve: "heavy", x: 540 },
      { at: T.turn, len: 26, curve: "hand", angle: 0 },
      { at: T.sleep, len: 68, curve: "hand", y: 740 },
    ],
  },
  tones: [{ at: T.sleep, len: 66, b: { ground: "#1C2A66" } }],   // the light goes out
  quiet: [{ at: T.warm - 8, a: 0.55 }, { at: T.two - 8, a: 0 }],
  items: [
    { side: "both", kind: "word", say: "you", x: 0, y: 40, size: 210, in: { at: T.you, from: "border" }, out: { at: T.pull - 6, len: 8 }, b: { say: "me", in: { at: T.me, from: "border" } } },
    { side: "across", kind: "word", say: "one blanket", x: 540, y: 1120, size: 168, in: { at: T.one, from: "bottom", len: 14 }, out: { at: T.pull - 4, len: 8, to: "top" } },
    { side: "a", kind: "word", say: "mine.", x: 166, y: 60, size: 290, in: { at: T.mine, from: "border", len: 14 }, show: [T.mine, T.back + 48] },
    { side: "b", kind: "word", say: "mine.", x: -166, y: 60, size: 290, in: { at: T.no + 26, from: "border", len: 14 }, out: { at: T.tug, len: 9, to: "edge" } },
    { side: "both", kind: "word", say: "cold", x: 0, y: 70, size: 260, in: { at: T.cold, from: "border" }, out: { at: T.two - 8, len: 8 }, b: { say: "warm", in: { at: T.warm, from: "border" } } },
    { side: "both", kind: "word", say: "Two blankets.", x: 0, y: 40, size: 136, in: { at: T.two, from: "border", len: 14 }, b: { say: "One good night.", size: 120, in: { at: T.each, from: "border", len: 14 } } },
  ],
  rest_from: 450,
  bed: [{ from: 0, to: 300, chord: ["E3", "B3"], db: -39 }, { from: 312, to: 540, chord: ["A2", "E3", "C#4"], db: -37 }],
  sounds: [
    { f: 2, s: "tap", note: "E4" }, { f: T.me, s: "tap", note: "B3" }, { f: T.one, s: "slide", len: 14, db: -30 }, { f: T.pull, s: "drag", len: 14, db: -24 }, { f: T.pull + 14, s: "press", note: "E2", db: -18 }, { f: T.back, s: "drag", len: 12, db: -28 }, { f: T.back + 31, s: "drag", len: 12, db: -22 }, { f: T.back + 40, s: "press", note: "E2", db: -16 },
    { f: T.tug, s: "drag", len: 12, db: -26 }, { f: T.tug + 12, s: "press", note: "B2", db: -20 }, { f: T.turn, s: "slide", len: 26, db: -24 }, { f: T.cold, s: "tap", note: "C#5" }, { f: T.warm, s: "tap", note: "A3" }, { f: T.two, s: "pluck", note: "A3", db: -22 }, { f: T.each, s: "pluck", note: "E4", db: -22 }, { f: T.sleep, s: "slide", len: 60, db: -34 },
  ],
};
