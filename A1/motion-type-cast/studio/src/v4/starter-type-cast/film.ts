import { Film } from "../kits/type-cast";

/** Two people plan a party, eighteen seconds: one promises, one remembers the last time. Shows every part once. */
const INK = "#14213D", RED = "#B23A12", CREAM = "#F3E9D8", PINK = "#F2B5A7";
export const film: Film = {
  id: "starter-type-cast", frames: 540,
  cast: {
    host: { face: "unbounded", colour: INK, side: "l", enter: "drop", exit: "up", tempo: 6 },
    guest: { face: "instrument-italic", colour: RED, side: "r", enter: "cut", exit: "cut", tempo: 5, scale: 1.1 },
  },
  grounds: [{ at: 0, colour: CREAM }, { at: 214, colour: PINK, how: "up", len: 14 }, { at: 366, colour: CREAM, how: "down", len: 14 }],
  lines: [
    { id: "small", role: "host", say: "Just a\nsmall\nparty.", at: -6, beats: [-6, 2, 12, 26], width: 900, block: true, y: 560, out: 84, exit: "drain" },
    { id: "hm", role: "guest", manner: "aside", say: "small?", at: 56, size: 62, y: 1210, out: 84 },
    { id: "last", role: "host", say: "Nobody will\neven notice\nthe music", at: 96, size: 64, y: 560, stop: { at: 136, after: 3 }, push: [{ by: "cops", dy: -150 }], out: 204, exit: "left" },
    { id: "cops", role: "guest", say: "The police\nnoticed.", at: 138, size: 104, y: 860, out: 204, exit: "right" },
    { id: "quiet", role: "host", say: "This time it is\nquite [host*1.9:loud].", at: 224, size: 62, x: 80, y: 640, enter: "rise", recast: [{ at: 272, word: "loud", to: "guest", say: "quiet", how: "blend", len: 12 }], out: 360, exit: "sink" },
    { id: "promise", role: "guest", manner: "whisper", say: "promise?", at: 300, size: 56, y: 1040, out: 360 },
    { id: "friday", role: "host", say: "Friday", at: 380, width: 840, x: 540, align: "c", y: 800, recast: [{ at: 410, word: 0, to: "host", how: "run", via: ["guest", "host", "guest"], len: 24 }], moves: [{ at: 440, len: 18, y: 700, size: 0.8 }] },
    { id: "both", role: "host", say: "Eight? [guest:Eight.]", at: 448, beats: [448, 462], size: 66, x: 540, align: "c", y: 930, shiver: [{ at: 518, len: 14, px: 5 }] },
  ],
  rest_from: 462,
  bed: [{ from: 0, to: 220, chord: ["D3", "A3", "F#4"], db: -44, fade: 30 }, { from: 210, to: 540, chord: ["G2", "D3", "B3"], db: -44, fade: 30 }],
  sounds: [{ f: 2, s: "thud", note: "D3", db: -18 }, { f: 138, s: "tap", note: "A4", db: -20 }, { f: 272, s: "pluck", note: "D4", db: -22 }, { f: 462, s: "tap", note: "D5", db: -22 }],
};
