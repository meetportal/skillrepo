import type { Film } from "../kits/type-window/film";

// Sea bath, early. One idea a word: dawn, swim, cold, again.
const PAPER = "#F6EBD3", DEEP = "#12355B", FOAM = "#2E6F95", NIGHT = "#0D2440";

export const film: Film = {
  id: "starter-type-window", frames: 560,
  look: { font: "mona", wght: 900, track: -0.004, ink: DEEP },
  worlds: {
    sky: { kind: "sky", colors: ["#12355B", "#5B3A73", "#93385A", "#B0452C"], from: 640, to: 1100, sun: { x: 690, y: 960, r: 120, color: "#A8641C" }, clouds: { color: "#6E3563", n: 4, speed: 5, from: 660, to: 1000 } },
    sea: { kind: "water", colors: [DEEP, FOAM, "#1D4E78"], speed: 6 },
    names: { kind: "rows", text: "again and again", colors: [DEEP, FOAM], size: 130, speed: 5 },
  },
  scenes: [
    { id: "dawn", from: 0, to: 122, ground: PAPER,
      cuts: [{ id: "dawn", say: "DAWN", x: 540, y: 1020, w: 940, world: "sky", in: -8 }],
      says: [{ say: "The sea bath opens at", x: 70, y: 590, size: 78, in: 14, words: [14, 19, 24, 29, 36] }],
    },
    { id: "swim", from: 92, to: 262, ground: PAPER,
      cuts: [{ id: "swim", say: "SWIM", x: 540, y: 940, w: 900, h: 300, world: "sea", in: 92, how: "cut", open: [{ at: 144, after: 1, by: 300, len: 16 }, { at: 192, after: 1, by: 0, len: 14 }] }],
    },
    { id: "two", from: 232, to: 560, ground: "sea",
      sheets: [
        { id: "back", color: "#E8B4A0", box: [0, 560, 1080, 1500], keys: [{ at: 264, y: 560, len: 0 }] },
        { id: "front", color: PAPER, box: [0, 560, 1080, 1500], keys: [{ at: 316, y: 960, len: 22, curve: "settle" }, { at: 452, y: 2000, len: 22 }] },
      ],
      cuts: [
        { id: "cold", say: "COLD", x: 540, y: 1080, w: 900, world: "sea", on: "front", in: 232, how: "cut", keys: [{ at: 316, y: 860, s: 0.62, len: 22 }] },
        { id: "bold", say: "BOLD", x: 540, y: 900, w: 900, h: 270, world: "sea", on: "back", in: 232, how: "cut", out: 446 },
        { id: "again", say: "Again.", x: 540, y: 980, w: 860, world: "sea", on: "back", in: 462, turns: [{ at: 494, world: "names", each: 4 }] },
      ],
    },
  ],
  passes: [{ at: 92, len: 30, from: "dawn", cut: "dawn", letter: 0, into: "counter", to: "swim" }, { at: 232, len: 30, from: "swim", cut: "swim", letter: 2, into: "stroke", to: "two" }],
  rewind: [{ at: 380, len: 20, from: 380, to: 306 }],
  rest_from: 476,
  bed: [{ from: 0, to: 232, chord: ["D2", "A2", "F#3"], db: -46 }, { from: 228, to: 560, chord: ["G2", "D3", "B3"], db: -47 }],
  sounds: [
    { f: 0, s: "swell", note: "D4", len: 16, db: -24 }, { f: 92, s: "through", note: "D3", to: "A3", len: 30, db: -20 }, { f: 146, s: "part", note: "A3", len: 12, db: -22 }, { f: 204, s: "shut", note: "D3", db: -18 },
    { f: 232, s: "through", note: "D3", to: "G3", len: 30, db: -19 }, { f: 316, s: "slab", note: "G2", len: 18, db: -17 }, { f: 380, s: "back", note: "D4", to: "G3", len: 20, db: -20 }, { f: 452, s: "slab", note: "D3", len: 18, db: -18 }, { f: 462, s: "swell", note: "B3", len: 20, db: -20 },
    { f: 494, s: "tap", note: "G4", db: -24 }, { f: 502, s: "tap", note: "B4", db: -24 }, { f: 510, s: "tap", note: "D5", db: -24 },
  ],
};
