import { Film, widthOf } from "../kits/focus-pull";

/** Oh. There it is. A letter as an eye chart; the line at the back is the one nobody reads. */
const T = { dive: 42, subject: 74, good: 105, ask: 146, perfect: 170, why: 200, oh: 274, there: 293, from: 337, sent: 369, give: 438, own: 477, now: 513, word: 556, read: 606, brand: 640, free: 691, co: 745, all: 689, whole: 756, end: 838 };

const BLOCK = widthOf("your main", "madefor", 88, -4);

export const film: Film = {
  id: "292-english-focus-pull",
  frames: T.end,
  look: { ground: [[0, "#F5F3EE", "#D9D4CB"]], light: [470, 700, 1600], ink: "#1D1B19", soft: "#5D5852", accent: "#D5390F", face: "madefor" },
  lens: { mm: 85, blades: 0, breath: 0.4 },
  poses: {
    home: {}, lean: { z: 0.16 }, chart: { z: 2.2 },
    ask: { show: "ask", x: 540, y: 520, d: 1.7 },
    why: { show: "from", x: 640, y: 1050, d: 6.2 },
    step: { show: "oh", x: 540, y: 760, d: 1.5 },
    through: { show: "from", x: 540, y: 693, d: 7.2 },
    line: { show: "from", x: 540, y: 640, d: 4.7 },
    main: { show: "main", x: 540, y: 810, d: 2.3 }, main2: { show: "main", x: 540, y: 810, d: 2.2 },
    apart: { show: "main", x: 760, y: 420, d: 5.6 }, apart2: { show: "main", x: 768, y: 418, d: 5.7 },
    brand: { z: 1 }, whole: { z: 0.557 },
  },
  things: [
    { id: "fix", text: "fix their", x: 128, y: 420, size: 128, z: 1.3, align: "l", track: -4, out: 90 },
    { id: "cold", text: "cold\nemail", x: 128, y: 716, size: 314, z: 1.3, align: "l", lead: 0.86, track: -14, out: 90 },
    // the letter, as an eye chart
    { id: "subject", text: "Subject line", seen: "chart", x: 540, y: 470, wide: 900, z: 1.6, track: -8, in: 24, gather: 30, out: T.ask + 10 },
    { id: "first", text: "First sentence", seen: "chart", x: 540, y: 640, wide: 740, z: 2.6, track: -6, in: 24, gather: 30, out: T.ask + 10, scatter: 14, set: true },
    { id: "ask", text: "The ask", seen: "chart", x: 540, y: 780, size: 102, z: 4.2, track: -4, in: T.ask - 20, gather: 12, out: T.why + 12, scatter: 14 },
    // the line at the back: four words on one plane; later "main" stays and the others come past the lens
    { id: "from", text: "From", seen: "chart", x: 540, y: 1130, size: 88, z: 9, track: -4, ink: "accent", move: [{ at: T.sent + 8, len: 22, z: 5.6, curve: "fall" }], out: T.sent + 32 },
    { id: "your", text: "your", seen: "chart", x: 540 - BLOCK / 2, y: 1218, size: 88, z: 9, align: "l", track: -4, ink: "accent", move: [{ at: T.sent + 8, len: 22, z: 5.6, curve: "fall" }], out: T.sent + 32 },
    { id: "main", text: "main", seen: "chart", x: 540 + BLOCK / 2, y: 1218, size: 88, z: 9, align: "r", track: -4, ink: "accent", out: T.now + 10, scatter: 16 },
    { id: "domain", text: "domain", seen: "chart", x: 540, y: 1306, size: 88, z: 9, track: -4, ink: "accent", move: [{ at: T.sent + 8, len: 22, z: 5.6, curve: "fall" }], out: T.sent + 32 },
    { id: "good", text: "good.", seen: "chart", x: 540, y: 1000, size: 330, z: 0.9, track: -10, in: T.good - 16, gather: 14, out: T.ask + 6 },
    { id: "perfect", text: "perfect.", seen: "ask", x: 540, y: 880, size: 232, z: 2.7, track: -7, in: T.perfect - 16, gather: 14, out: T.why + 14, scatter: 12 },
    { id: "nobody", text: "nobody\nreplying?", seen: "why", x: 76, y: 650, size: 212, z: 1.3, align: "l", lead: 0.98, track: -7, in: T.why - 2, gather: 20, out: T.oh + 2, scatter: 14, last: 240 },
    { id: "oh", text: "Oh.", seen: "through", x: 1017, y: 1210, size: 1120, z: 0.75, in: T.oh - 9, gather: 11, out: T.sent },
    // apart: the camera steps away from the red one
    { id: "give", text: "give it", seen: "apart", x: 80, y: 690, size: 122, z: 1.5, align: "l", track: -4, in: T.give + 8, gather: 14, out: T.now + 16, scatter: 10 },
    { id: "own", text: "its own\ndomain", seen: "apart", x: 76, y: 930, size: 244, z: 1.5, align: "l", lead: 0.9, track: -8, in: T.give + 8, gather: 14, out: T.now + 16, scatter: 10, last: T.own + 6 },
    { id: "subject2", text: "Subject line", seen: "chart", x: 540, y: 470, wide: 900, z: 1.6, track: -8, in: T.now, gather: 16, out: T.read + 4, scatter: 15 },
    { id: "first2", text: "First sentence", seen: "chart", x: 540, y: 640, wide: 740, z: 2.6, track: -6, in: T.now, gather: 16, out: T.read + 4, scatter: 15 },
    { id: "ask2", text: "The ask", seen: "chart", x: 540, y: 780, size: 102, z: 4.2, track: -4, in: T.now, gather: 16, out: T.read + 4, scatter: 15 },
    { id: "own2", text: "From\nits own domain", seen: "chart", x: 540, y: 975, size: 98, z: 7, lead: 1.02, track: -4, in: T.now, gather: 16, out: T.read + 4, scatter: 15 },
    { id: "read", text: "read.", seen: "chart", x: 540, y: 960, size: 412, z: 0.9, track: -12, in: T.read - 18, gather: 14, out: T.brand + 4, scatter: 12 },
    // the end: again a small line at the back, seen through the O
    { id: "eye", text: "O", face: "madeforlight", seen: "brand", x: 540, y: 1680, size: 2400, z: 0.55, in: T.brand - 14, set: true },
    { id: "brand", text: "Mailinfra", seen: "brand", x: 540, y: 768, size: 140, z: 1.6, in: T.brand - 10, gather: 16, move: [{ at: T.co - 14, len: 18, x: 440 }] },
    { id: "setup", text: "handles the setup.", seen: "brand", x: 540, y: 896, size: 84, z: 1.6, in: T.brand + 2, gather: 16, out: T.free + 3, scatter: 14 },
    { id: "co", text: ".co", seen: "brand", x: 919, y: 768, size: 140, z: 1.6, align: "r", in: T.co - 8, gather: 14 },
    { id: "small", text: "Start free.\nPay only\nwhen it works.", seen: "brand", x: 540, y: 905, size: 74, z: 7, lead: 1.1, in: T.free - 16, gather: 16 },
  ],
  focus: [
    { at: 0, z: 0.7 }, { at: 1, on: "cold", len: 14 },
    { at: T.dive + 6, on: "subject", len: 24 },
    { at: T.good - 7, on: "good", len: 13 },
    { at: T.ask - 14, on: "ask", len: 15 },
    { at: T.perfect - 7, on: "perfect", len: 13 },
    { at: T.why, on: "nobody", len: 22 },
    { at: T.oh - 10, on: "oh", len: 12 },
    { at: T.there - 2, on: "from", len: 24 },
    { at: T.sent + 6, on: "main", len: 12 },
    { at: T.give + 10, on: "own", len: 18 },
    { at: T.now + 4, on: "own2", len: 16 },
    { at: T.read - 9, on: "read", len: 13 },
    { at: T.brand - 10, on: "brand", len: 16 },
  ],
  stop: [
    { at: 0, f: 2.8 }, { at: T.ask - 8, f: 1.4, len: 20 }, { at: T.give, f: 2.4, len: 20 },
    { at: T.word + 6, f: 200, len: 16 }, { at: T.read - 12, f: 2, len: 12 }, { at: T.all, f: 200, len: 16 },
  ],
  camera: [
    { at: 0, pose: "home" }, { at: 2, pose: "lean", len: T.dive - 2, curve: "even" }, { at: T.dive - 2, pose: "chart", len: 36 },
    { at: T.ask - 20, pose: "ask", len: 24 }, { at: T.why - 4, pose: "why", len: 28 },
    { at: T.oh - 14, pose: "step", len: 18 }, { at: T.there - 4, pose: "through", len: 30 }, { at: T.from - 2, pose: "line", len: 32 }, { at: T.sent + 10, pose: "main", len: 22 }, { at: T.sent + 32, pose: "main2", len: 34, curve: "even" },
    { at: T.give - 8, pose: "apart", len: 34 }, { at: T.own, pose: "apart2", len: 36, curve: "even" },
    { at: T.now - 8, pose: "chart", len: 32 },
    { at: T.brand - 16, pose: "brand", len: 30 }, { at: T.whole, pose: "whole", len: 30 },
  ],
  rest_from: T.co,
  bed: [
    { from: 0, to: T.oh - 6, chord: ["D3", "A3", "F#4"], db: -39, fade: 24, fall: 14 },
    { from: T.there + 16, to: T.give + 6, chord: ["B2", "F#3", "D4"], db: -40, fade: 24, fall: 20 },
    { from: T.give, to: T.brand, chord: ["G2", "D3", "B3"], db: -40, fade: 26 },
    { from: T.brand - 8, to: T.co, chord: ["A2", "E3", "C#4"], db: -40, fade: 24, fall: 10 },
    { from: T.co - 2, to: T.end, chord: ["D3", "A3", "F#4"], db: -37, fade: 14, fall: 20 },
  ],
  sounds: [
    { f: 1, s: "ring", len: 10, note: "D3", db: -30 }, { f: 10, s: "lock", note: "D4", db: -24 },
    { f: T.dive + 14, s: "by", len: 26, pan: -0.3, db: -24 }, { f: T.subject - 13, s: "lock", note: "D4", db: -27 },
    { f: T.good - 1, s: "lock", note: "F#4", db: -24 },
    { f: T.ask - 9, s: "by", len: 20, pan: 0.4, db: -28 }, { f: T.ask - 1, s: "lock", note: "D4", db: -27 },
    { f: T.perfect - 1, s: "lock", note: "A4", db: -24 },
    { f: T.why + 2, s: "ring", len: 16, note: "D3", db: -32 }, { f: T.why + 18, s: "lock", note: "E4", db: -28 },
    { f: T.oh + 1, s: "lock", note: "D3", db: -22 },
    // the long pull: the ring is heard, then two notes that come back at the end
    { f: T.there - 2, s: "ring", len: 22, note: "D3", db: -24 }, { f: T.there + 20, s: "lock", note: "A4", db: -22 }, { f: T.there + 21, s: "pluck", note: "D5", db: -25 },
    { f: T.from + 14, s: "by", len: 24, db: -23 },
    { f: T.sent + 24, s: "deep", note: "D2", db: -24 }, { f: T.give + 10, s: "by", len: 26, pan: 0.2, db: -23 }, { f: T.give + 23, s: "lock", note: "G4", db: -25 },
    { f: T.now + 16, s: "by", len: 24, pan: -0.2, db: -28 }, { f: T.now + 18, s: "lock", note: "D4", db: -27 },
    { f: T.word + 6, s: "iris", len: 15, db: -26 }, { f: T.word + 18, s: "lock", note: "A4", db: -25 }, { f: T.read - 3, s: "lock", note: "D5", db: -23 }, { f: T.read - 3, s: "deep", note: "D2", db: -27 },
    { f: T.brand + 3, s: "by", len: 30, db: -23 }, { f: T.brand + 6, s: "lock", note: "A3", db: -24 },
    { f: T.co + 5, s: "lock", note: "F#4", db: -25 }, { f: T.whole + 24, s: "deep", note: "D2", db: -19 }, { f: T.whole + 25, s: "pluck", note: "D5", db: -24 },
    { f: T.all, s: "iris", len: 15, db: -22 }, { f: T.all + 11, s: "lock", note: "A4", db: -21 }, { f: T.all + 12, s: "pluck", note: "D5", db: -23 },
  ],
};
