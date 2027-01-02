import { Box, Field, Film, Loose } from "../kits/line-fields/film";

/** Word starts from the voice, in frames. */
const T = { all: 50, today: 64, filter: 98, rushes: 176, close: 212, spam: 263, open: 312, few: 337, more: 363, tomorrow: 388, wide: 438, clear: 488, patience: 504, flood: 566, name: 584, start: 673, co: 706, pay: 754, re: 766, end: 840 };
const TOP: Box = [0, 0, 1080, 640], LOW: Box = [0, 1280, 1080, 640], PUSH = 150, ALL: Box = [0, 0, 1080, 1920], NONE: Box = [0, 1920, 1080, 640];
/** A hair a day: `n` small steps of the same size, one every `gap` frames, from `a` on. */
const hairs = (at: number[], full: number) => at.map((f, i) => ({ at: f, len: 5, curve: "soft" as const, by: (full * (i + 1)) / at.length }));
const DAYS = [343, 363, 377, 390, 400, 409, 417, 424, 431], LATE = [766, 774, 782, 789, 796, 803, 809];

/** The fast one: two fields nearly alike, and the one that is pushed tears. */
const fast: Partial<Field> = {
  pitch: 36, line: 18, x: 540, y: 320, out: T.spam, box: TOP,
  keys: [{ at: T.all - 4, len: 130, curve: "start", slide: 400 }, { at: T.all, len: 124, curve: "hand", box: [0, 0, 1080, 640 + PUSH] }, { at: T.rushes, len: 20, box: ALL }, { at: T.close, len: 48, curve: "hand", line: 36 }],
  unrest: [{ at: T.rushes - 2, len: 10, to: 0.95, how: "torn", spread: 10, from: "middle" }, { at: T.spam - 16, len: 14, to: 0 }],
};
/** The patient one. */
const slow: Partial<Field> = { pitch: 36, line: 18, x: 540, y: 1600, out: T.rushes + 24, box: LOW, keys: [{ at: T.all, len: 124, curve: "hand", y: 1600 + PUSH, box: [0, 1280 + PUSH, 1080, 640] }, { at: T.rushes, len: 18, box: NONE }] };

/** One line a day, every seventh in the other ink; the second of those takes the whole frame. */
const STEP = 62, WEEK = 7, count = 18;
const day = (i: number): Loose => ({ line: -i, ink: i % WEEK === WEEK - 1 ? "second" : "line", keys: [{ at: 0, a: -560, b: -560, line: 31 }, { at: T.patience - 6 + i * 3.5, len: 9, curve: "soft", b: 560 }, ...(i === WEEK * 2 - 1 ? [{ at: T.flood, len: 20, curve: "hand" as const, line: 3000 }] : [])] });
const days = Array.from({ length: count }, (_, i) => day(i)).sort((a, b) => Number(b.line === -(WEEK * 2 - 1)) - Number(a.line === -(WEEK * 2 - 1)));

/** Words between the two fields are pushed down with the gap they stand in. */
const pushed = (y: number) => [{ at: T.all, len: 124, curve: "hand" as const, y: y + PUSH }];

export const film: Film = {
  id: "340-english-line-fields",
  frames: T.end,
  look: { ground: "#FAF5EA", inks: { line: "#0C4453", second: "#F4813A" }, type: "line", font: "kumbh", wght: 900, track: -0.035 },
  grounds: [{ at: T.spam, ink: "line" }, { at: T.open, ink: "ground" }, { at: T.flood + 20, ink: "second" }],
  fields: [
    { id: "fast", ink: "line", ...fast },
    { id: "fast2", like: "fast", ink: "line", pitch: 38.4 },
    { id: "slow", ink: "line", ...slow },
    { id: "slow2", like: "slow", ink: "line", pitch: 38.4, drift: 0.08 },

    // the dark frame opens into lines; the orange lies exactly under them
    { id: "day", ink: "line", pitch: 32, line: 32, x: 540, y: 1000, at: T.open, out: T.patience, box: ALL,
      keys: [{ at: T.open, len: 24, curve: "hand", line: 16 }, { at: T.open + 2, len: 24, box: [0, 770, 1080, 1150] }, { at: T.more, len: 70, curve: "hand", line: 13 }, { at: T.wide, len: 22, box: ALL }, { at: T.clear, len: 14, curve: "leave", line: 0 }] },
    { id: "warm", like: "day", ink: "second",
      relief: [{ word: "warm", track: -0.01, size: 354, x: 540, y: 1210, keys: [...hairs(DAYS, 0.5), { at: T.wide, len: 22, y: 1010 }, { at: T.clear - 2, len: 10, curve: "leave", by: 0 }] }],
      swell: [{ word: "warm", track: -0.01, size: 354, x: 540, y: 1210, to: 19, set: true, keys: [{ at: T.tomorrow, len: 44, curve: "hand", amount: 1 }, { at: T.wide, len: 22, y: 1010 }, { at: T.clear - 2, len: 10, curve: "leave", amount: 0 }] }] },

    { id: "week", ink: "line", pitch: STEP, line: 0, x: 540, y: 1889, at: T.patience - 6, out: T.flood + 20, loose: days },

    // the last field keeps its answer until everything has been said
    { id: "last", ink: "line", pitch: 32, line: 0, x: 540, y: 784, at: T.flood + 20, box: [0, 560, 1080, 1360],
      keys: [{ at: T.name + 8, len: 20, curve: "hand", line: 16 }, { at: T.start - 16, len: 22, box: [0, 560, 1080, 448] }, { at: T.re, len: 44, curve: "hand", line: 13 }] },
    { id: "foot", ink: "line", pitch: 32, line: 16, x: 540, y: 784, at: T.start - 16, box: [0, 1008, 1080, 912], keys: [{ at: T.start - 16, len: 22, box: [0, 1312, 1080, 608] }] },
    { id: "answer", like: "last", ink: "ground",
      relief: [{ word: "Re:", size: 440, x: 540, y: 942, set: true, keys: hairs(LATE, 0.5) }],
      swell: [{ word: "Re:", size: 440, x: 540, y: 942, to: 19, set: true, keys: [{ at: T.re, len: 44, curve: "hand", amount: 1 }] }] },
  ],
  says: [
    { say: "Same emails.\nTwo domains.", x: 540, y: 918, size: 154, lead: 1.08, in: -8, out: 46 },
    { say: "All of them.", x: 540, y: 838, size: 118, in: T.all, out: T.filter - 3, words: [50, 54, 58], keys: pushed(838) },
    { say: "Today.", x: 540, y: 1092, size: 300, in: T.today, out: T.filter - 3, keys: pushed(1092) },
    { say: "Spam filters\nwatch speed.", x: 540, y: 918, size: 159, lead: 1.08, in: T.filter + 2, out: T.rushes + 2, words: [107, 117, 142, 150], keys: pushed(918) },
    { say: "Spam.", x: 540, y: 965, size: 334, in: T.spam + 1, out: T.open + 2, ink: "ground", how: "cut", leave: "cut" },
    { say: "A few.\nAnd a few more\ntomorrow.", x: 70, y: 400, size: 132, align: "l", lead: 1.06, in: T.few, out: T.wide + 4, words: [337, 343, 363, 374, 377, 382, 388] },
    { say: "Patience,", x: 540, y: 520, size: 228, in: T.patience, out: T.flood + 12 },
    { say: "with a schedule.", x: 540, y: 690, size: 125, in: T.patience + 27, out: T.flood + 12, words: [531, 537, 543] },
    { say: "Mailinfra", x: 540, y: 466, size: 220, pairs: { nf: 0.018 }, in: T.name + 4, how: "rise" },
    { say: "Start free at mailinfra.co", x: 540, y: 1140, size: 84, track: -0.02, in: T.start, words: [673, 688, 700, 706] },
    { say: "Pay only when it works.", x: 540, y: 1246, size: 84, track: -0.02, in: T.pay, words: [754, 759, 772, 778, 785] },
  ],
  rest_from: 760,
  bed: [{ from: 0, to: 262, chord: ["D3", "A3", "E4"], db: -37, fade: 24, fall: 5 }, { from: 312, to: 580, chord: ["D3", "A3", "F#4"], db: -38, fade: 30 }, { from: 566, to: 840, chord: ["G2", "D3", "B3"], db: -37, fade: 24, fall: 40 }],
  sounds: [
    { f: 0, s: "pluck", note: "D4", db: -26 }, { f: T.all - 2, s: "beat", note: "D3", len: 128, hz: 1, hz2: 9, db: -27 },
    { f: T.rushes, s: "torn", len: 40, db: -22 }, { f: T.rushes, s: "slide", len: 16, note: "D3", db: -20 }, { f: T.close, s: "drag", len: 44, db: -30 }, { f: T.spam, s: "deep", note: "D2", db: -12 }, { f: T.spam, s: "stop", note: "D3", db: -18 },
    { f: T.open, s: "comb", len: 20, n: 14, note: "D4", to: "A4", db: -27 },
    ...DAYS.map((f, i) => ({ f, s: "pluck", note: ["D4", "E4", "F#4", "A4", "B4", "D5", "E5", "F#5", "A5"][i]!, db: -26 })), { f: 440, s: "glass", note: "D5", db: -23 },
    ...Array.from({ length: count }, (_, i) => ({ f: Math.round(T.patience - 4 + i * 3.5), s: i % WEEK === WEEK - 1 ? "pluck" : "tick", note: i % WEEK === WEEK - 1 ? "A4" : "D4", db: i % WEEK === WEEK - 1 ? -23 : -30 })),
    { f: T.flood + 2, s: "air", len: 20, db: -27 }, { f: T.name + 4, s: "thud", note: "D3", db: -19 }, { f: T.start - 14, s: "slide", len: 14, note: "D3", db: -27 }, { f: T.co, s: "tap", note: "D4", db: -26 },
    ...LATE.map((f, i) => ({ f, s: "pluck", note: ["G4", "A4", "B4", "D5", "E5", "F#5", "G5"][i]!, db: -26 })), { f: 813, s: "glass", note: "G5", db: -21 },
  ],
};
