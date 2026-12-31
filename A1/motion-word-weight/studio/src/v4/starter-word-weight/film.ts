import { Film } from "../kits/word-weight";

/** Moving house, eighteen seconds: heavy words tip the beam, a light one levels it; then a cord, a bowl and a level. */
export const film: Film = {
  id: "starter-word-weight",
  frames: 540,
  look: { ground: "#E9D9C3", ink: "#3B2A24", support: "#3B2A24", accent: "#C4512D", paper: "#FBF4E8", font: "gabarito", wght: 900 },
  bodies: [
    // a beam that weighs
    { id: "books", say: "BOOKS", solid: "box", grip: 0.9, size: 150, x: 330, on: "beam", load: 2, drop: { land: 12, from: 420 } },
    { id: "plants", say: "PLANTS", solid: "box", grip: 0.9, size: 110, x: 775, on: "beam", color: "accent", load: 1.56, drop: { land: 56, from: 900 }, acts: [{ at: 122, rest: { on: "beam" } }] },
    // a word on two cords that is let down, then cut
    { id: "lamp", say: "LAMP", size: 230, x: 1720, y: 700, acts: [{ at: 246, rest: { x: 1720, on: "shelf" } }] },
    // small things in a bowl
    { id: "a", disc: 46, x: 2700, y: 900, color: "accent", drop: { land: 300, from: 700, side: 1 } },
    { id: "b", disc: 46, x: 2790, y: 900, drop: { land: 308, from: 800, side: -2 } },
    { id: "c", disc: 46, x: 2870, y: 900, color: "paper", drop: { land: 316, from: 900, side: -3 } },
    // floats and sinks
    { id: "home", say: "HOME", size: 290, x: 3930, y: 980, weight: 0.45, drop: { land: 400, from: 900 }, acts: [{ at: 480, rest: {} }] },
  ],
  supports: [
    { kind: "beam", id: "beam", x: 540, y: 860, w: 900, h: 26, foot: { h: 150 }, limit: 9, stiff: 0.8, calm: 0.9 },
    { kind: "cord", id: "left", from: { above: -300 }, body: "lamp", at: "l", acts: [{ at: 158, pay: 300, len: 34 }, { at: 214, cut: true }] },
    { kind: "cord", id: "right", from: { above: -300 }, body: "lamp", at: "r", acts: [{ at: 158, pay: 300, len: 34 }, { at: 214, cut: true }] },
    { kind: "ledge", id: "shelf", x: 1720, y: 1200, w: 780, h: 26 },
    { kind: "bowl", id: "bowl", x: 2800, y: 800, w: 560, h: 260 },
    { kind: "pool", id: "sea", x: 3930, y: 960, w: 1400, color: "accent", under: "tint" },
  ],
  lens: [{ at: 0, v: [540, 820, 1] }, { at: 134, v: [1720, 820, 1], len: 26 }, { at: 262, v: [2800, 820, 1], len: 24 }, { at: 360, v: [3930, 820, 1], len: 26 }],
  grounds: [["#E9D9C3", 0]],
  bed: [{ from: 0, to: 270, chord: ["D2", "A2", "F3"], db: -48, fade: 30 }, { from: 250, to: 540, chord: ["G2", "D3", "B3"], db: -48, fade: 30 }],
  sounds: [], rest_from: 440,
};
