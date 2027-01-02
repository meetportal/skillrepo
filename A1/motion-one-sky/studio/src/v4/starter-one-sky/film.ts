import { Film } from "../kits/one-sky";

/** A lighthouse keeper's café, closed on Mondays: one week in eighteen seconds. Every part of the kit once. */
export const film: Film = {
  id: "starter-one-sky", frames: 540,
  look: { sky: "north", horizon: 1290, ground: "#A9A08F", forms: "#9B9186", font: "host", wght: 500, disc: 44, stars: 8, hills: [{ line: [[-40, 20], [260, 74], [560, 30], [1120, 12]], far: 0.7 }] },
  sun: { rise: 6, set: 18, from: -28, to: 30, top: 34 },
  moon: {},
  time: [{ at: 0, h: 6.2 }, { at: 0, len: 110, h: 9.2, curve: "even" }, { at: 250, len: 40, h: 12 }, { at: 300, len: 60, h: 19.6 }, { at: 360, len: 60, h: 20.4, curve: "even" }, { at: 418, len: 56, h: 32.4, curve: "calm" }, { at: 474, len: 66, h: 33.4, curve: "even" }],
  weather: [{ at: 96, len: 26, cloud: 0.75, haze: 0.4 }, { at: 236, len: 24, cloud: 0, haze: 0 }],
  forms: [
    { id: "cafe", kind: "house", x: 800, y: 1400, w: 240, h: 170, turn: 24, lights: [{ x: 0.36, y: 0.3, w: 0.28, h: 0.42, on: 338 }] },
    { id: "pole", kind: "pole", x: 585, y: 1470, h: 560 },
  ],
  words: [
    { id: "monday", text: "Monday.", x: 90, y: 560, size: 210, align: "l", at: 2, how: "dawn", out: 88 },
    { id: "closed", text: "Closed.", x: 90, y: 560, size: 210, align: "l", at: 100, out: 150 },
    { id: "every", text: "As on every\nMonday.", x: 540, y: 640, size: 120, at: 170, out: 236 },
    { id: "tuesday", text: "Tuesday?", x: 540, y: 700, size: 200, at: 250, how: "rise", out: 312 },
    { id: "late", text: "Open late.", x: 540, y: 620, size: 170, at: 336, out: 424 },
    { id: "cafe-name", text: "café nord", x: 310, y: 1400, size: 105, at: 440, stand: true },
  ],
  panes: [{ at: 150, len: 20, n: 7, from: 6, to: 18.4, step: 2, close: 224, shut: 18 }],
  rest_from: 455,
  bed: [{ from: 0, to: 540, chord: ["D2", "A2", "F#3"], db: -36, fade: 30 }],
  sounds: [{ f: 100, s: "thud", note: "D2", db: -24 }, { f: 250, s: "pluck", note: "A4", db: -24 }, { f: 338, s: "tick", note: "D5", db: -24 }, { f: 446, s: "deep", note: "D2", db: -24 }],
};
