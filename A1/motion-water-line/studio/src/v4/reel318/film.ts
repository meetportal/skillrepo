import { Film } from "../kits/water-line";

/** word starts, heard in the waveform */
const T = { domain: 27, bucket: 50, every: 66, pours: 103, too: 132, fast: 171, over: 205, straight: 236, spam: 261, takes: 295, with: 330, so: 356, separate: 386, each: 442, slowly: 472, never: 499, line: 527, main: 542, stays: 589, dry: 603, that: 628, name: 643, start: 692, co: 729, only: 770, works: 810 };
const S = [0, 1, 2, 3], sx = (i: number) => 187.5 + i * 235; // four sending domains on one line
const FOOT = 1480, BUMP = T.stays - 3, OWN = 0.573, Z = 4.3, SEA = (1920 - 880) / 1920;
const M = 2160, E = 5000; // where the main domain and the last picture lie in the world

/** One flat blue, one level. What is poured into one vessel goes over; four fill slowly to the yellow line; the good one stays dry. */
export const film: Film = {
  id: "318-english-water-line", frames: 840,
  look: { ground: "#F7F5EF", water: "#0E76D6", ink: "#15203A", wet: "#F7F5EF", accent: "#FFC21A", line: 10, font: "anek", wght: 780, wdth: 100, track: -0.025 },
  vessels: [
    { id: "one", form: "glass", x: 540, y: 1270, w: 780, h: 800, taper: 34, r: 70, level: 0, spill: "flood", in: -20, out: 330, arrive: "draw", len: 66 },
    ...S.map((i) => ({ id: "s" + i, form: "glass" as const, x: sx(i), y: FOOT, w: 196, h: 880, r: 30, level: 0, in: 350 })),
    { id: "main", form: "glass", x: M, y: FOOT, w: 500, h: 820, r: 48, level: 0, in: 480, acts: [{ at: BUMP, x: M - 200, len: 20 }] },
    { id: "own", form: "glass", x: M + 760, y: FOOT, w: 260, h: 600, r: 36, level: 0.56, in: 480, calm: 1.6, acts: [{ at: BUMP - 12, x: M + 396, len: 12, curve: "lin" }, { at: BUMP, x: M + 196, len: 20 }] },
    { id: "flood", form: "frame", level: 0, out: 420, acts: [{ at: T.over + 12, level: 0.775, len: T.spam - T.over - 8, curve: "hand" }, { at: T.takes - 8, level: 1.14, len: 56, curve: "hand" }, { at: T.so + 4, level: 0, len: 34, curve: "hand" }] },
    { id: "sea", form: "frame", x: E, level: SEA, in: 560 },
  ],
  pours: [
    { into: "one", at: 84, len: 50, to: 0.46, w: 96, say: "cold email", size: 78, run: 13 },
    { into: "one", at: T.too + 8, len: 92, to: 1.3, w: 210, say: "cold email", size: 170, run: 22 },
    ...S.map((i) => ({ into: "s" + i, at: T.each + 8 + i * 7, len: 60, to: 0.56, w: 15 })),
  ],
  drops: [{ into: "one", x: 540, at: T.bucket + 4, r: 24 }, { into: "own", x: M + 196, at: T.dry, r: 24 }, { into: "sea", x: E - 503, at: 818, r: 28 }],
  marks: [
    { in: "one", level: 0.74, at: 40, len: 16 },
    { in: "s0", level: 0.588, from: -0.7, to: 4.9, at: T.never, len: 30, never: true },
    { in: "own", level: OWN + 0.108, weight: 6 },
    { in: "sea", level: SEA + (0.108 * 600 * Z) / 1920, weight: 6 * Z },
  ],
  words: [
    { say: "your\ndomain", x: 540, y: 1130, width: 600, lead: 0.8, water: "one", out: 330 },
    { say: "Invoice.", x: 300, y: 1560, size: 128, be: "float", up: 0.6, water: "flood", over: true, out: 352 },
    { say: "Lunch?", x: 780, y: 1560, size: 128, be: "float", up: 0.5, water: "flood", over: true, out: 352 },
    { say: "SPAM", x: 540, y: 1120, width: 960, wght: 800, color: "ground", water: "flood", in: 0, out: 420 },
    { say: "Sending\ndomains", x: 540, y: 440, size: 176, lead: 0.84, wet: "water", in: 352, arrive: "cut", out: 444, leave: "drain" },
    ...[..."SLOW"].map((ch, i) => ({ say: ch, x: sx(i), y: 1290, size: 300, wdth: 75, wght: 800, color: "ground", water: "s" + i })),
    { say: "Main\ndomain", x: M, y: 520, size: 176, lead: 0.84, in: 480, arrive: "cut" as const, out: BUMP + 1, leave: "drain" },
    { say: "Invoice.\nLunch?", x: M, y: 1280, width: 392, lead: 1.02, with: "main", in: 480, arrive: "cut" as const },
    { say: "Stays dry.", x: M, y: 520, size: 200, in: T.stays, beats: [T.stays, T.dry - 2], out: 660 },
    { say: "Mailinfra", x: E, y: 880, size: 178, arrive: "surface", in: T.name - 8, be: "ride", up: 1, water: "sea", deep: 120, acts: [{ at: T.co - 4, x: E - 88, len: 14 }] },
    { say: ".co", x: E + 372, y: 880, size: 178, arrive: "drop", in: T.co, be: "ride", up: 1, water: "sea" },
    { say: "Start free.", x: E, y: 1090, size: 150, in: T.start, beats: [T.start, T.start + 15], water: "sea", color: "ground" },
    { say: "Only pay when it works.", x: E, y: 1216, size: 84, in: T.only, beats: [770, 782, 793, 798, 808], water: "sea", color: "ground" },
  ],
  // into the glass until its surface is the horizon, then the same picture as a place of its own
  lens: [
    { at: 0, v: [540, 820, 1] },
    { at: 538, v: [M, 820, 1], len: 20 },
    { at: 613, v: [M + 196, FOOT - OWN * 600 - 60 / Z, Z], len: 25, curve: "hand" },
    { at: 638, v: [E, 820, 1], len: 1, curve: "cut" },
  ],
  bed: [
    { from: 0, to: 236, chord: ["D2", "A2", "F3"], db: -37, fade: 30, fall: 20 },
    { from: 240, to: 356, chord: ["D2", "G#2", "D3"], db: -36, fade: 10, fall: 5 },
    { from: 386, to: 840, chord: ["G2", "D3", "B3"], db: -37, fade: 40, fall: 20 },
  ],
  sounds: [{ f: BUMP, s: "tick", note: "D5", db: -22 }, { f: T.line, s: "pluck", note: "D5", db: -25 }],
  notes: ["G3", "B3", "D4", "G4"],
  rest_from: T.only,
};
