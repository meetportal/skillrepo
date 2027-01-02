import type { Film } from "../kits/give-and-take";

// One hour is the width of the frame. Five people share it. Copy this folder with tools/new_reel.py and change it.
export const film: Film = {
  id: "starter-give-and-take", frames: 570,
  look: {
    ground: "#E9DCC6", ink: "#3A1D2E",
    tones: { plum: "#5B2447", clay: "#D9693F", milk: "#FFF9EE" },
    on: { plum: "#FFF9EE", clay: "#3A1D2E", milk: "#3A1D2E", ground: "#3A1D2E" },
    font: "gantari", wght: 800, track: -0.03,
  },
  rows: [
    {
      id: "hour", x: 540, y: 860, length: 1080, show: [0, 424],
      circles: [{ id: "a", tone: "clay", share: 1 }, { id: "b", tone: "milk", share: 0.2 }, { id: "boss", tone: "plum", share: 0.1 }, { id: "c", tone: "clay", share: 0.1 }, { id: "d", tone: "milk", share: 0 }],
      keys: [
        { at: 0, len: 26, even: true, wave: 3 },
        { at: 84, len: 30, curve: "greedy", give: { boss: 0.86 } },                            // wants it all
        { at: 144, len: 46, curve: "try", give: { b: 0.31 }, from: ["boss"] },                  // an attempt, and back
        { at: 192, len: 14, give: { boss: 0.5 } },
        { at: 206, len: 26, off: { boss: -560 } },                                              // steps out of the line, the others close up under it
        { at: 264, len: 24, y: 1020, even: ["a", "b", "c", "d"] },
        { at: 300, len: 22, wave: 7, shares: { a: 2.4, b: 1, c: 1, d: 1 } },
        { at: 330, len: 22, shares: { a: 1, b: 1, c: 1, d: 2.4 } },
        { at: 362, len: 22, shares: { a: 1, b: 2.6, c: 1, d: 1 } },
      ],
    },
    {
      id: "end", x: 540, y: 1010, length: 1080, show: [408, 570],
      circles: ["a", "b", "c", "d"].map((id, i) => ({ id, tone: ["clay", "plum", "clay", "plum"][i]!, share: id === "b" ? 1 : 0 })),
      keys: [
        { at: 426, len: 26, even: true },
        { at: 540, len: 22, curve: "try", give: { d: 0.31 } },
      ],
    },
  ],
  words: [
    { in: "hour.boss", say: "I think", at: 104, out: 140, outHow: "rise" },
    { in: "hour.boss", say: "and also", at: 142, out: 200 },
    { in: "hour.b", say: "May I", at: 148, out: 177 },
    { in: "hour.a", say: "Hm.", at: 300, as: "Good", min: 200 },
    { in: "hour.d", say: "Yes", at: 332, as: "Good", min: 200 },
    { in: "hour.b", say: "Good", at: 364, out: 412, outLen: 6, min: 200 },
  ],
  letters: [{ row: "end", say: "HOUR", at: 438, step: 3, cap: 0.44 }],
  texts: [
    { say: "One hour.", x: 90, y: 430, size: 190, at: -6, out: 44 },
    { say: "Five people.", x: 90, y: 430, size: 152, at: 46, out: 92, last: 52 },
    { say: "Thank you.", x: 990, y: 1250, size: 110, align: "r", at: 222, out: 262, tone: "ink" },
    { say: "Share the", x: 540, y: 800, size: 196, align: "c", at: 436 },
  ],
  flood: [{ at: 392, len: 18, of: "hour.b" }],
  rest_from: 450,
  bed: [{ from: 0, to: 392, chord: ["D2", "A2", "F#3"], db: -38, fade: 24, fall: 10 }, { from: 410, to: 570, chord: ["D2", "A2", "E3"], db: -36, fade: 20, fall: 40 }],
  sing: [{ of: "hour.boss", at: 84, len: 30, db: -27 }, { of: "hour.b", at: 144, len: 46, db: -27 }],
  sounds: [
    { f: 26, s: "pluck", of: "hour.a", db: -22 }, { f: 50, s: "tap", note: "A3", db: -24 },
    { f: 114, s: "deep", note: "D2", db: -18 }, { f: 158, s: "pop", of: "hour.b", db: -24 }, { f: 172, s: "tap", note: "D3", db: -22 },
    { f: 196, s: "slide", len: 20, db: -28 }, { f: 222, s: "thud", note: "D2", db: -20 }, { f: 290, s: "pluck", of: "hour.c", db: -24 },
    { f: 310, s: "pluck", of: "hour.a", db: -20 }, { f: 342, s: "pluck", of: "hour.d", db: -20 }, { f: 374, s: "pluck", of: "hour.b", db: -20 },
    { f: 394, s: "air", len: 16, db: -24 }, { f: 410, s: "deep", note: "D2", db: -18 },
    { f: 438, s: "pluck", note: "D4", db: -22 }, { f: 441, s: "pluck", note: "F#4", db: -22 }, { f: 444, s: "pluck", note: "A4", db: -22 }, { f: 447, s: "pluck", note: "D5", db: -22 },
    { f: 550, s: "pluck", note: "D5", db: -24 },
  ],
};
