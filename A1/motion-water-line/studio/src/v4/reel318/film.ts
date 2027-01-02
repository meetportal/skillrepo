import { Film } from "../kits/water-line";

/** word starts, heard in the waveform */
const T = { domain: 27, bucket: 50, every: 66, pours: 103, too: 132, fast: 171, over: 205, straight: 236, spam: 261, takes: 295, with: 330, so: 356, separate: 386, each: 442, slowly: 472, never: 499, line: 527, main: 542, stays: 589, dry: 603, that: 628, name: 643, start: 692, co: 729, only: 770, works: 810 };
const S = [0, 1, 2, 3], sx = (i: number) => 165 + i * 250; // four sending domains on one line
const FOOT = 1480, LOW = 1270, BUMP = 585, OWN = 0.6, LINE = OWN + 0.108, Z = 4.3, SEA = (1920 - 880) / 1920;
const M = 2160, E = 5000; // where the main domain and the last picture lie in the world

/** One flat blue, one level. What is poured into one vessel goes over; four fill slowly to the yellow line; the good one stays dry. */
export const film: Film = {
  id: "318-english-water-line", frames: 840,
  look: { ground: "#F7F5EF", water: "#0E76D6", ink: "#0C1430", wet: "#F7F5EF", accent: "#FFC21A", line: 10, font: "anek", wght: 780, wdth: 100, track: -0.025 },
  vessels: [
    { id: "one", form: "glass", x: 540, y: 1270, w: 780, h: 800, taper: 34, r: 70, level: 0, spill: "flood", in: -2, out: 330, arrive: "draw", len: 26 },
    { id: "again", form: "glass", x: 540, y: FOOT, w: 830, h: 840, r: 30, level: 0, in: 350, out: T.separate },
    ...S.map((i) => ({ id: "s" + i, form: "glass" as const, x: 540 + (i - 1.5) * 210, y: FOOT, w: 200, h: 840, r: 30, level: 0, in: T.separate, acts: [{ at: T.separate + 3, x: sx(i), len: 20 }] })),
    { id: "main", form: "glass", x: M, y: LOW, w: 500, h: 800, r: 48, level: 0, in: 480, acts: [{ at: BUMP, x: M - 200, len: 18 }] },
    { id: "own", form: "glass", x: M + 760, y: LOW, w: 260, h: 600, r: 36, level: 0.1, in: 480, calm: 1.6, acts: [{ at: BUMP - 11, x: M + 396, len: 11, curve: "lin" }, { at: BUMP, x: M + 196, len: 18 }] },
    { id: "flood", form: "frame", level: 0, out: 420, acts: [{ at: T.over + 12, level: 0.775, len: T.spam - T.over - 8, curve: "hand" }, { at: T.takes - 8, level: 1.14, len: 40, curve: "hand" }, { at: T.so + 4, level: 0, len: 34, curve: "hand" }] },
    { id: "sea", form: "frame", x: E, level: SEA, in: 560, acts: [{ at: 655, level: (1920 - 826) / 1920, len: 150, curve: "hand" }, { at: 818, level: (1920 - 764) / 1920, len: 16, curve: "soft" }] },
  ],
  pours: [
    { into: "one", x: 244, at: 84, len: 50, to: 0.46, w: 96, say: "cold email", size: 78, run: 13 },
    { into: "one", x: 302, at: T.too + 8, len: 92, to: 1.3, w: 210, say: "cold email", size: 170, run: 22 },
    { into: "own", x: M + 196, at: 600, len: 20, to: OWN, w: 96, say: "cold email", size: 78, run: 20 },
    ...S.map((i) => ({ into: "s" + i, at: T.each + 2 + i * 9, len: 62, to: 0.56, w: 15 })),
  ],
  drops: [{ into: "one", x: 244, at: T.bucket + 4, r: 24 }, { into: "sea", x: E - 503, at: 818, r: 28 }],
  marks: [
    { in: "one", level: 0.74, weight: 14, at: 40, len: 16 },
    { in: "s0", level: 0.588, weight: 14, from: -0.7, to: 5.3, at: T.never, len: 30, never: true },
    { in: "own", level: LINE, weight: 6 },
    { in: "sea", level: SEA + (0.108 * 600 * Z) / 1920, weight: 6 * Z },
  ],
  words: [
    { say: "your\ndomain", x: 540, y: 1130, width: 452, lead: 0.8, water: "one", out: 330 },
    { say: "Re: invoice", x: 150, y: 1540, align: "l", size: 84, be: "float", up: 0.6, water: "flood", over: true, floor: 1540, out: 420, set: true, acts: [{ at: 288, be: "sink", weight: 8, floor: 800, tip: 9 }, { at: 362, floor: 2400 }] },
    { say: "Re: lunch", x: 930, y: 1540, align: "r", size: 84, be: "float", up: 0.5, water: "flood", over: true, floor: 1540, out: 420, set: true, acts: [{ at: 310, be: "sink", weight: 8, floor: 800, tip: -7 }, { at: 362, floor: 2400 }] },
    { say: "SPAM", x: 540, y: 1070, width: 936, wght: 800, color: "ground", water: "flood", in: 0, out: 420 },
    { say: "Sending\ndomains", x: 540, y: 545, size: 176, lead: 0.84, wet: "water", in: 400, beats: [T.separate + 15, 414], out: 436, leave: "drain" },
    ...[..."SLOW"].map((ch, i) => ({ say: ch, x: sx(i), y: 1285, size: 262, wdth: 75, wght: 800, color: "ground", water: "s" + i })),
    { say: "main\ndomain", x: M, y: 1130, width: 400, lead: 0.8, with: "main", in: 480, arrive: "cut" as const, out: T.stays, leave: "drain" },
    { say: "stays\ndry", x: M, y: 1130, size: 151, lead: 0.8, with: "main", in: T.stays, beats: [T.stays, T.dry - 3] },
    { say: "Re: invoice", x: M - 390, align: "l", y: 1540, size: 84, in: 480, arrive: "cut" as const, set: true },
    { say: "Re: lunch", x: M + 390, align: "r", y: 1540, size: 84, in: 480, arrive: "cut" as const, set: true },
    { say: "Mailinfra", x: E, y: 880, size: 178, arrive: "surface", in: T.name - 8, be: "ride", up: 1, water: "sea", deep: 120, acts: [{ at: T.co - 4, x: E - 92, len: 14 }] },
    { say: ".co", x: E + 360, y: 880, size: 178, arrive: "drop", in: T.co, be: "ride", up: 1, water: "sea" },
    { say: "Start free.", x: E, y: 1066, size: 200, in: T.start, beats: [T.start, T.start + 15], water: "sea", color: "ground" },
    { say: "Only pay when it works.", x: E, y: 1180, size: 78, in: T.only - 5, water: "sea", color: "ground" },
  ],
  // into the glass until its surface is the horizon, then the same picture as a place of its own
  lens: [
    { at: 0, v: [540, 820, 1] },
    { at: 538, v: [M, 820, 1], len: 20 },
    { at: 616, v: [M + 196, LOW - OWN * 600 - 60 / Z, Z], len: 24, curve: "hand" },
    { at: 640, v: [E, 820, 1], len: 1, curve: "cut" },
  ],
  bed: [
    { from: 0, to: 236, chord: ["D2", "A2", "F3"], db: -37, fade: 30, fall: 20 },
    { from: 240, to: 356, chord: ["D2", "G#2", "D3"], db: -36, fade: 10, fall: 5 },
    { from: 386, to: 840, chord: ["G2", "D3", "B3"], db: -37, fade: 40, fall: 20 },
  ],
  sounds: [{ f: T.separate, s: "tick", note: "G4", db: -20 }, { f: BUMP, s: "tick", note: "D5", db: -22 }, { f: T.line, s: "pluck", note: "D5", db: -25 }],
  notes: ["G3", "B3", "D4", "G4"],
  rest_from: T.only - 5,
};
