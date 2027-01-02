import { Film, lineNear } from "../kits/line-fields/film";

/** A piano tuner, eighteen seconds. Two strings that are nearly the same beat against each other; the nearer they come, the slower the beat; then it is still, and the word is there. */
const T = { nearly: 4, closer: 104, still: 176, word: 200, hard: 292, comb: 340, round: 372, name: 436, line: 452, end: 540 };
export const film: Film = {
  id: "starter-line-fields",
  frames: T.end,
  look: { ground: "#F6E7B4", inks: { line: "#27315E", second: "#C9472F" }, type: "line", font: "reddit", wght: 900, track: -0.03 },
  fields: [
    // two strings in the same ink
    { id: "one", ink: "line", pitch: 32, line: 16, x: 540, y: 1100, box: [0, 720, 1080, 1200], out: T.word,
      keys: [{ at: T.still, len: 22, box: [0, 0, 1080, 1920] }] },
    { id: "two", ink: "line", pitch: 35, line: 16, x: 540, y: 1100, drift: 0.12, box: [0, 720, 1080, 1200], out: T.word,
      keys: [{ at: T.closer, len: 66, curve: "hand", pitch: 32, slide: -12.5 }, { at: T.still, len: 22, box: [0, 0, 1080, 1920] }] },
    // the same lines, and a second field exactly under them: only its word can be seen
    { id: "top", ink: "line", pitch: 32, line: 16, x: 540, y: 1100, at: T.word, out: T.hard + 130,
      swell: [{ disc: 250, soft: 90, x: 540, y: 1560, to: 27, keys: [{ at: T.word + 30, len: 24, amount: 1 }, { at: T.hard - 20, len: 14, amount: 0 }] }],
      unrest: [{ at: T.hard, len: 12, to: 1, how: "tilt", spread: 8, from: "middle" }, { at: T.comb, len: 20, to: 0, spread: 14, from: "first" }],
      bend: [{ kind: "round", x: 540, y: 820, r: 330, keys: [{ at: T.round, len: 34, by: 1, curve: "glide" }] }],
      keys: [{ at: T.name - 14, len: 14, curve: "leave", line: 0 }] },
    { id: "under", like: "top", ink: "second", out: T.hard, relief: [{ word: "true", size: 480, x: 540, y: 960, keys: [{ at: T.word + 4, len: 40, curve: "hand", by: 0.5 }, { at: T.hard - 18, len: 14, by: 0 }] }] },
    // one line that stays when the field has gone, and is the underline of the name
    { id: "left", ink: "second", pitch: 32, line: 0, x: 540, y: 1100, at: T.name - 14, loose: [{ line: lineNear(32, 1100, 960), keys: [{ at: T.line, len: 20, curve: "hand", a: -430, b: 430, line: 22, shift: 4 }] }] },
  ],
  says: [
    { say: "Nearly.", x: 540, y: 560, size: 270, in: T.nearly, out: T.closer - 4 },
    { say: "Closer.", x: 540, y: 560, size: 270, in: T.closer, out: T.still + 4 },
    { say: "Play.", x: 540, y: 905, size: 230, in: T.round + 14, out: T.name - 6, ink: "second" },
    { say: "Tuned\nby ear.", x: 540, y: 660, size: 230, lead: 0.98, in: T.name + 4, how: "rise", words: [T.name + 4, T.name + 10, T.name + 14] },
  ],
  rest_from: T.line + 20,
  bed: [{ from: 0, to: 200, chord: ["D3", "A3"], db: -38, fade: 30 }, { from: 190, to: 540, chord: ["D3", "A3", "F#4"], db: -37, fade: 30 }],
  sounds: [{ f: T.nearly, s: "pluck", note: "D4", db: -24 }, { f: T.closer, s: "pluck", note: "D4", db: -24 }, { f: T.word + 44, s: "glass", note: "A4", db: -24 }, { f: T.hard, s: "slide", len: 12, note: "D3", db: -22 }, { f: T.comb + 30, s: "stop", note: "D3", db: -22 }, { f: T.round + 20, s: "pop", note: "A3", db: -26 }, { f: T.line + 20, s: "pluck", note: "D5", db: -24 }],
};
