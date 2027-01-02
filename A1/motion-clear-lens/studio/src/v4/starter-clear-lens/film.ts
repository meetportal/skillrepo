import type { Film } from "../kits/clear-lens";

// A page of house notes. One lens looks for the key; the last note is the one that matters. 18 s, every part of the kit once.
const NOTES = ["the tap drips only at night", "a window that will not shut", "who took the good umbrella", "milk, bread, a new bulb", "the stairs creak on the left", "call the plumber before noon", "one glove, the wrong one", "the key is under the blue pot", "no post on Monday", "the cat is on the roof again", "water the fern, not the cactus", "the radio hums when it rains"];
const T = { window: 2, glove: 62, slides: 120, pot: 146, truth: 200, two: 262, grow: 340, home: 364 };
export const film: Film = {
  id: "starter-clear-lens", frames: 540,
  look: { paper: "#DDE5E1", ink: "#1D2B2A", faint: "#8A9794", accent: "#B4472B", glass: "#F0F6F5", face: "instrument", wght: 500, fringe: 0.3 },
  pages: {
    main: [{ id: "notes", fill: NOTES, x: -20, y: 40, w: 1120, h: 1900, size: 26, lead: 46, gap: 44, slide: [{ at: T.slides, len: 24, step: 0.3, word: "blue pot", x: 540 }], dim: [{ at: T.slides, len: 20, to: 0.45, but: "blue pot", only: "page" }] }],
    truth: [{ id: "note", rows: ["it was", "in the door"], x: 540, y: 790, size: 30, lead: 46, align: "c" }],
  },
  lenses: [
    { id: "a", at: 0, x: 200, y: 520, size: 640, strength: 4.6, out: T.home, moves: [
      { at: T.window, len: 26, on: "window@420,700", how: "over" },
      { at: T.glove, len: 26, on: "wrong one@600,900", size: [920, 300], how: "over", bow: 0.15 },
      { at: T.pot, len: 24, on: "blue pot@540,800", size: 720, how: "over" },
      { at: T.truth, len: 16, layer: "truth", x: 540, y: 800, strength: 5 },
      { at: T.grow, len: 24, size: "frame", x: 540, y: 808 },
    ] },
    { id: "b", at: T.two, from: "a", layer: "main", out: T.grow, moves: [{ at: T.two, len: 24, on: "blue pot@540,1130", size: [700, 240], lift: 0.1 }] },
  ],
  words: [{ on: "blue pot", all: true, ink: "accent" }, { on: "in the door", page: "truth", line: "under", at: T.home + 4, len: 12 }],
  camera: [{ at: T.home, through: "a" }],
  rest_from: T.home - 30,
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "F#4"], db: -38, fade: 30 }],
  sounds: [{ f: 20, s: "find", note: "D5", db: -27 }, { f: 80, s: "find", note: "E5", db: -27 }, { f: 164, s: "find", note: "A5", db: -24 }, { f: 206, s: "set", note: "D4", db: -24 }, { f: T.home + 4, s: "drag", len: 12, db: -30 }],
};
