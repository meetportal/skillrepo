import { fill, startX, type Film } from "../kits/type-window/film";

// "Look behind it." One paused email, seen through its own letters; behind it all that lives in the same water.
const LILAC = "#CDBDF5", L1 = "#D9CCF8", L2 = "#E5DCFB", L3 = "#F1ECFD", INK = "#17101F";
const SEA = ["#0B3D2A", "#17614A", "#0F4C37"], OWN = ["#5A3FB0", "#6B4FBF"], WARM = ["#A33205", "#C23C08", "#B23606"];

/** Where "Mail" ends and "infra" begins: the two waters of the last picture meet under this gap. */
const NAME = fill("Mailinfra", { w: 940, font: "mona", track: -0.002 }).line;
const SPLIT = startX(NAME, 540) + (NAME.glyphs[3]!.x1 + NAME.glyphs[4]!.x0) / 2;

/** Frames of the voice, from the waveform. */
export const T = {
  pause: 3, this: 39, is: 60, about: 69, to: 76, hit: 80, spam: 89, now: 116, invoices: 165, letters: 211, replies: 244, all: 276, domain: 335,
  stain: 346, so: 388, rewind: 398, give: 446, its: 470, own: 475, dom: 488, warm: 512, play: 564, inbox: 598, and: 641, nothing: 685, start: 729, free: 744, at: 758, url: 764, end: 840,
};
const PAN = 560;                                             // how far the look goes up
const R = (n: number) => 486 - n * 225;                      // top edges of the sheets behind, n = 1 the nearest

export const film: Film = {
  id: "260-english-type-window", frames: T.end,
  look: { font: "mona", wght: 900, track: -0.002, ink: INK },
  worlds: {
    sea: { kind: "water", colors: SEA, speed: 7, band: 150, wave: 20,
      rate: [{ at: 6, to: 0, len: 5 }, { at: T.rewind + 40, to: 0, len: 0 }, { at: T.play - 2, to: 1, len: 12 }],
      level: { color: INK, keys: [{ at: T.stain, y: 260, len: 40, curve: "hand" }] } },
    own: { kind: "water", colors: OWN, speed: 5, band: 170, wave: 20, rate: [{ at: 0, to: 0, len: 0 }, { at: T.play - 2, to: 1, len: 12 }] },
    warm: { kind: "water", colors: WARM, speed: 7, band: 190, wave: 26, rate: [{ at: 0, to: 0, len: 0 }, { at: T.play - 2, to: 1, len: 12 }] },
  },
  scenes: [
    { id: "now", from: 0, to: 684, ground: LILAC,
      lens: [{ at: 20, y: 968, z: 1.012, len: 90, curve: "hand" }, { at: T.now + 8, y: 960 - PAN, z: 1, len: 30 }, { at: T.rewind + 40, y: 960, z: 1, len: 0 }],
      sheets: [
        { id: "replies", color: L3, box: [0, R(3), 1080, 3000], keys: [{ at: 0, y: 500, len: 0 }, { at: T.replies - 8, y: R(3), len: 14, curve: "settle" }] },
        { id: "letters", color: L2, box: [0, R(2), 1080, 3000], keys: [{ at: 0, y: 500, len: 0 }, { at: T.letters - 8, y: R(2), len: 14, curve: "settle" }] },
        { id: "invoices", color: L1, box: [0, R(1), 1080, 3000], keys: [{ at: 0, y: 500, len: 0 }, { at: T.invoices - 8, y: R(1), len: 14, curve: "settle" }] },
        // the sheet of the email itself: its upper edge is not seen until something comes out from behind it
        { id: "front", color: LILAC, box: [0, 486, 1080, 3000] },
        { id: "spam", color: INK, box: [0, 880, 1080, 1500], keys: [{ at: T.give - 8, y: 2100, len: 16, curve: "fall" }] },
        { id: "old", color: L2, box: [0, 1180, 1080, 1500], keys: [{ at: 0, y: 2000, len: 0 }, { at: T.give + 2, y: 1180, len: 20, curve: "settle" }, { at: T.play - 2, y: 2000, len: 18, curve: "fall" }] },
        { id: "above", color: L1, box: [0, -2100, 1080, 3014], keys: [{ at: 0, y: -6000, len: 0 }, { at: T.inbox - 19, y: -3100, len: 0 }, { at: T.inbox - 18, y: -2100, len: 18, curve: "fall" }] },
        { id: "below", color: L1, box: [0, 912, 1080, 1500], keys: [{ at: 0, y: 1950, len: 0 }, { at: T.inbox - 18, y: 912, len: 18, curve: "fall" }] },
      ],
      cuts: [
        { id: "email", say: "EMAIL", x: 540, y: 866, w: 940, h: 320, world: "sea", on: "front", in: -30, how: "cut", keys: [{ at: 0, y: 590, len: 0 }, { at: 1, y: 866, len: 8, curve: "fall" }, { at: T.give - 8, y: 860, len: 22 }],
          turns: [{ at: T.own, world: "own", each: 3, len: 14 }, { at: T.warm, world: "warm", each: 9, len: 16 }] },
        { id: "spam", say: "SPAM", x: 540, y: 1290, w: 940, h: 290, world: LILAC, on: "spam", in: -30, how: "cut" },
        { id: "invoices", say: "INVOICES", x: 540, y: R(1) + 203, w: 940, h: 178, world: "sea", on: "invoices", in: 0, how: "cut" },
        { id: "letters", say: "LETTERS", x: 540, y: R(2) + 203, w: 940, h: 178, world: "sea", on: "letters", in: 0, how: "cut" },
        { id: "replies", say: "REPLIES", x: 540, y: R(3) + 203, w: 940, h: 178, world: "sea", on: "replies", in: 0, how: "cut" },
        ...["INVOICES", "LETTERS", "REPLIES"].map((say, i) => ({ id: `old${i}`, say, x: 540, y: 1440 + i * 230, w: 940, h: 195, world: "sea", on: "old", in: T.give, how: "cut" as const, set: true })),
        { id: "in", say: "IN", x: 540, y: 894, w: 940, world: "warm", wdth: 125, on: "above", in: T.play, how: "cut" },
        { id: "box", say: "BOX", x: 540, y: 1266, w: 940, h: 330, world: "warm", on: "below", in: T.play, how: "cut" },
      ],
      says: [
        { say: "Pause.", x: 70, y: 470, size: 100, in: T.pause + 5, out: 36 },
        { say: "This", x: 72, y: 470, size: 100, in: T.this, out: T.now + 4 },
        { say: "is about to hit", last: 80, x: 72, y: 976, size: 84, color: LILAC, on: "spam", in: T.is, words: [T.is, T.about, T.to, T.hit] },
        { say: "all from one domain", x: 540, y: 338 - PAN, align: "c", size: 70, in: T.all, words: [T.all, 314, 324, T.domain], set: true },
        { say: "its own domain", x: 70, y: 1010, size: 92, on: "front", in: T.its, words: [T.its, T.own, T.dom], out: T.warm - 2 },
        { say: "Warm it up", x: 1010, y: 1010, align: "r", size: 92, on: "front", in: T.warm, words: [T.warm, 520, 526], out: T.play - 2 },
      ],
    },
    { id: "nothing", from: T.and + 3, to: 742, ground: L1, cuts: [],
      says: [{ say: "Nothing", x: 540, y: 830, align: "c", size: 156, in: T.nothing, words: [T.nothing] }, { say: "to worry about.", x: 540, y: 938, align: "c", size: 80, in: 689, words: [689, 693, 702] }] },
    { id: "brand", from: 712, to: T.end, ground: "sea",
      sheets: [{ id: "cover", color: L1, box: [0, 0, 1080, 1920], keys: [{ at: T.url + 6, y: -390, len: 26 }] }],
      cuts: [
        { id: "own", shape: "box", x: SPLIT / 2 - 20, y: 1940, w: SPLIT + 40, h: 1960, world: "warm", in: 700, how: "cut", set: true },
        { id: "mail", say: "Mailinfra", x: 540, y: 1120, w: 940, world: "sea", on: "cover", in: 700, how: "cut", turns: [{ at: 0, world: "warm", only: [0, 1, 2, 3], len: 1, each: 0 }] },
      ],
      says: [{ say: "Start free at mailinfra.co", x: 540, y: 1262, align: "c", size: 74, on: "cover", in: T.free, words: [T.free, T.free + 4, T.at, T.url] }, { say: "Pay only when it works.", x: 540, y: 1350, align: "c", size: 56, wght: 700, on: "cover", in: 754 }] },
  ],
  passes: [
    { at: T.and + 3, len: 40, from: "now", cut: "box", letter: 1, into: "counter", to: "nothing" },
    { at: 712, len: 30, from: "nothing", cut: "mail", letter: 8, into: "counter", to: "brand", back: true },
  ],
  rewind: [{ at: T.rewind, len: 40, from: T.rewind, to: 0 }],
  rest_from: T.url - 4,
  // D minor while it stands, D major when it runs. The bed is braked with the picture and stays away until Play.
  bed: [
    { from: 0, to: 9, chord: ["D2", "A2", "F3"], db: -30, fade: 1, fall: 2 },
    { from: 120, to: 350, chord: ["D2", "A2"], db: -40, fade: 40, fall: 20 }, { from: 346, to: 398, chord: ["D2", "G#2", "D3"], db: -33, fade: 30, fall: 3 },
    { from: 446, to: 566, chord: ["A2", "E3"], db: -40, fade: 24, fall: 10 },
    { from: 564, to: 660, chord: ["D2", "A2", "F#3", "A3"], db: -33, fade: 10, fall: 24 },
    { from: 706, to: 840, chord: ["D2", "A2", "F#3", "D4"], db: -34, fade: 30, fall: 34 },
  ],
  sounds: [
    { f: 0, s: "wash", len: 9, db: -24 }, { f: 7, s: "stop", note: "D4", db: -15 },
    { f: T.now + 8, s: "part", note: "D3", len: 22, db: -25 },
    ...[["invoices", "F3"], ["letters", "G3"], ["replies", "A3"]].flatMap(([k, note]) => [{ f: T[k as "invoices"] - 9, s: "slab", note: note!, len: 11, db: -20 }]),
    { f: T.stain, s: "wash", len: 42, db: -17 }, { f: T.stain + 4, s: "draw", note: "D3", to: "G#2", len: 38, db: -20 }, { f: T.stain + 38, s: "deep", note: "D2", db: -14 },
    { f: T.rewind, s: "back", note: "D3", to: "D5", len: 40, db: -15 }, { f: T.rewind + 38, s: "stop", note: "A4", db: -24 },
    { f: T.give - 8, s: "air", len: 14, db: -26 }, { f: T.give + 2, s: "slab", note: "D3", len: 18, db: -21 },
    { f: T.own, s: "swell", note: "D4", len: 16, db: -25 },
    ...["D4", "E4", "F#4", "A4", "D5"].map((note, i) => ({ f: T.warm + 4 + i * 9, s: "pluck", note, db: -23 + i })),
    { f: T.play - 1, s: "go", note: "D4", db: -15 }, { f: T.play, s: "wash", len: 34, db: -24 },
    { f: T.inbox - 18, s: "air", len: 34, db: -26 }, { f: T.inbox, s: "shut", note: "D3", db: -12 }, { f: T.inbox + 1, s: "deep", note: "D2", db: -18 }, { f: T.inbox + 4, s: "glass", note: "A4", db: -24 },
    { f: T.and + 3, s: "through", note: "D3", to: "A3", len: 38, db: -19 },
    { f: 689, s: "tick", note: "A4", db: -34 },
    { f: 712, s: "through", note: "A3", to: "D3", len: 30, db: -20 }, { f: 741, s: "glass", note: "D4", db: -20 }, { f: 741, s: "deep", note: "D2", db: -21 },
    { f: T.url + 6, s: "slab", note: "D3", len: 24, db: -22 }, { f: T.url + 10, s: "wash", len: 60, db: -27 }, { f: 800, s: "pluck", note: "F#4", db: -26 }, { f: 806, s: "pluck", note: "A4", db: -27 },
  ],
};
