import { Film, loud, sizeFor } from "../kits/echo-type";

// "Five more minutes." A morning told by one word. 16 s, no voice.
const LATER = sizeFor("LATER", 900);
export const film: Film = {
  id: "282-english-echo-type", frames: 560,
  look: { ground: "#F2C9B4", ink: "#4A1526", accent: "#B8360F", face: "block" },
  grounds: [{ at: 318, ground: "#4A1526", ink: "#F2C9B4", accent: "#FFF6DC", from: 700, len: 22 }],
  stacks: [
    // the word says itself louder each time: row count is loudness; then the new word runs through the rows as a wave
    { id: "later", say: "LATER", x: 540, y: 420, size: LATER, rows: 1, step: 1.2, squeeze: 0.86, out: 150,
      keys: [...loud([[4, 2], [22, 4], [44, 9]], 10), { at: 126, len: 20, step: 0, curve: "glide" }],
      change: [{ at: 80, say: "SOON", each: 2, len: 9 }] },
    // a wall on a strict rhythm; one place changes
    { id: "wall", say: "SOON", x: 540, y: 120, size: 118, rows: 14, step: 1.26, at: 146, out: 250, across: { gap: 44, shift: 130 },
      run: 0, keys: [{ at: 146, len: 104, run: -60, curve: "even" }],
      odd: [{ row: 5, at: 184, len: 1, ink: "accent" }, { row: { not: 5 }, at: 226, len: 16, high: 0, each: 0, curve: "glide" }] },
    // one row stays and is pressed against a line; its echoes queue behind it
    { id: "queue", say: "SOON", x: 540, y: 1240, size: 210, rows: 1, step: 1.2, at: 250, out: 318, ink: "accent", gate: { y: 700, reach: 260, flat: 0.03 },
      keys: [{ at: 252, len: 12, rows: 6 }, { at: 262, len: 44, y: 720, curve: "glide" }] },
    // echoes that follow a way with lag, then run together into one crisp word
    { id: "up", say: "UP", x: 540, y: 820, size: 300, rows: 7, step: 0, lag: 4, edge: 7, at: 330, out: 470, ink: "ink",
      path: [[300, 2150], [300, 1500], [760, 1150], [540, 760]], keys: [{ at: 330, len: 52, go: 1, curve: "glide" }], odd: [{ row: 0, at: 330, ink: "accent" }] },
    // an echo that dies away
    { id: "end", say: "UP.", x: 540, y: 620, size: 300, rows: 1, step: 1.16, taper: 0.72, fade: 0.2, at: 470, keys: [{ at: 474, len: 30, rows: 6, curve: "soft" }, { at: 524, len: 24, rows: 1, curve: "glide" }], odd: [{ row: 0, at: 470, ink: "accent" }] },
  ],
  rest_from: 474,
  bed: [{ from: 0, to: 250, chord: ["E3", "B3", "G#4"], db: -37, fade: 24 }, { from: 320, to: 560, chord: ["E3", "B3", "G#4"], db: -36, fade: 20, fall: 30 }],
  sounds: [{ f: 4, s: "tap", note: "E4" }, { f: 22, s: "tap", note: "E4", times: 2, each: 3 }, { f: 44, s: "tap", note: "E4", times: 5, each: 3, decay: 2 }, { f: 80, s: "tick", note: "B4", times: 9, each: 2, db: -30 },
    { f: 146, s: "thud", note: "E2" }, { f: 184, s: "pluck", note: "B4" }, { f: 300, s: "deep", note: "E2" }, { f: 330, s: "air", len: 30, db: -30 }, { f: 378, s: "pluck", note: "E5" }, { f: 474, s: "tap", note: "E5", times: 6, each: 4, decay: 4 }, { f: 546, s: "tick", note: "E5" }],
};
