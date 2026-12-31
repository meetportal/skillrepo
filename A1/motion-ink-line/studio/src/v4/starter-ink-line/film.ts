import { circle, Film, flourish, road, strike } from "../kits/ink-line";

/** The way home, eighteen seconds: a word runs on as a road, a word is crossed out and written better, a sun turns into the last word. */
const T = { walk: -6, road: 32, quick: 78, no: 138, long: 150, sun: 226, home: 262, sweep: 306, end: 540 };
export const film: Film = {
  id: "starter-ink-line",
  frames: T.end,
  look: { paper: "#F1E3C6", ink: "#12343B", dry: "#3F747A", second: "#A8430F", secondDry: "#BC5A22", hand: "letter", pen: "point" },
  marks: [
    { id: "walk", write: "Walk", x: 540, y: 860, size: 400, at: T.walk, len: 36 },
    { id: "road", from: "walk", draw: road([[0, 0], [110, 40], [190, 330], [420, 560], [820, 500], [1200, 610], [1640, 540], [2060, 600]]), weight: 18, at: T.road, len: 60 },
    { id: "the", write: "the", x: 1330, y: 520, size: 200, at: T.quick, len: 14 },
    { id: "quick", write: "quick", x: 1620, y: 800, size: 330, at: T.quick + 15, len: 30 },
    { id: "no", draw: strike(740), x: 1250, y: 750, weight: 24, ink: "second", at: T.no, len: 7 },
    { id: "long", write: "long", x: 1460, y: 1110, size: 290, ink: "second", at: T.long, len: 26 },
    { id: "way", write: "way", x: 1925, y: 1110, size: 170, at: T.long + 28, len: 16 },
    { id: "sun", draw: circle(190), x: 2700, y: 800, at: T.sun, len: 26, weight: 20, becomes: [{ at: T.home, len: 34, how: "thread", write: "home", x: 2700, y: 900, size: 400 }] },
    { id: "sweep", draw: flourish(700), x: 2340, y: 1060, at: T.sweep, len: 30, weight: 14 },
  ],
  camera: [
    { at: 0, v: [540, 960, 1] },
    { at: T.road + 14, v: [1620, 960, 1], len: 46, curve: "hand" },
    { at: T.sun - 8, v: [2700, 960, 1], len: 36, curve: "hand" },
  ],
  rest_from: T.sweep + 30,
  bed: [{ from: 0, to: 250, chord: ["D3", "A3", "F#4"], db: -44, fade: 30 }, { from: 230, to: 540, chord: ["G2", "D3", "B3"], db: -44, fade: 30 }],
  sounds: [{ f: T.no, s: "swish", len: 7, db: -18 }, { f: T.home + 30, s: "pluck", note: "D4", db: -22 }, { f: T.sweep + 30, s: "tap", note: "D4", db: -24 }],
};
