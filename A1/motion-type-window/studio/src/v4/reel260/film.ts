import { fill, startX, type Film } from "../kits/type-window/film";

// "Look behind it." One paused email, seen through its own letters; behind it all that lives in the same water.
const LILAC = "#CDBDF5", L1 = "#D9CCF8", L2 = "#E5DCFB", L3 = "#F1ECFD", INK = "#17101F";
const SEA = ["#0B3D2A", "#17614A", "#0F4C37"], OWN = ["#3F2796", "#5233AC"], WARM = ["#A33205", "#C23C08", "#B23606"];

/** Where "Mail" ends and "infra" begins: the two waters of the last picture meet under this gap. */
const NAME = fill("Mailinfra", { w: 940, font: "mona", track: -0.002 }).line;
const SPLIT = startX(NAME, 540) + (NAME.glyphs[3]!.x1 + NAME.glyphs[4]!.x0) / 2;

const URL = fill("Start free at mailinfra.co", { w: 940, font: "mona", wght: 800, track: -0.004 }).style.size;

/** Frames of the voice, from the waveform. */
export const T = {
  pause: 3, this: 39, is: 60, about: 69, to: 76, hit: 80, spam: 89, now: 116, invoices: 165, letters: 211, replies: 244, all: 273, from: 307, domain: 335,
  stain: 332, so: 373, rewind: 381, give: 430, its: 457, own: 459, dom: 478, warm: 497, play: 549, inbox: 582, and: 622, nothing: 667, start: 721, free: 736, at: 750, url: 755, end: 840,
};
const PAN = 475;                                             // how far the look goes up
const R = (n: number) => 486 - n * 190;                      // top edges of the sheets behind, n = 1 the nearest

export const film: Film = {
  id: "260-english-type-window", frames: T.end,
  look: { font: "mona", wght: 900, track: -0.002, ink: INK },
  worlds: {
    sea: { kind: "water", colors: SEA, speed: 7, band: 150, wave: 20,
      rate: [{ at: 6, to: 0, len: 5 }, { at: T.rewind + 40, to: 0, len: 0 }, { at: T.play - 2, to: 1, len: 12 }],
      level: { color: INK, keys: [{ at: T.all + 20, y: 1306, len: 34, curve: "hand" }, { at: T.stain, y: 260, len: 36, curve: "hand" }] } },
    own: { kind: "water", colors: OWN, speed: 5, band: 170, wave: 20, level: { world: "warm", keys: [[2, 960], [11, 750], [21, 530], [32, 200]].map(([d, y]) => ({ at: T.warm + d!, y: y!, len: 12 })) }, rate: [{ at: 0, to: 0, len: 0 }, { at: T.play - 2, to: 1, len: 12 }] },
    warm: { kind: "water", colors: WARM, speed: 7, band: 190, wave: 26, rate: [{ at: 0, to: 0, len: 0 }, { at: T.play - 2, to: 1, len: 12 }] },
  },
  scenes: [
    { id: "now", from: 0, to: 663, ground: LILAC,
      lens: [{ at: 20, y: 968, z: 1.012, len: 90, curve: "hand" }, { at: T.now + 8, y: 960 - PAN, z: 1, len: 30 }, { at: T.rewind + 40, y: 960, z: 1, len: 0 }],
      sheets: [
        { id: "replies", color: L3, box: [0, R(3), 1080, 3000], keys: [{ at: 0, y: 500, len: 0 }, { at: T.replies - 8, y: R(3), len: 14, curve: "settle" }] },
        { id: "letters", color: L2, box: [0, R(2), 1080, 3000], keys: [{ at: 0, y: 500, len: 0 }, { at: T.letters - 8, y: R(2), len: 14, curve: "settle" }] },
        { id: "invoices", color: L1, box: [0, R(1), 1080, 3000], keys: [{ at: 0, y: 500, len: 0 }, { at: T.now + 22, y: 462, len: 12 }, { at: T.invoices - 8, y: R(1), len: 14, curve: "settle" }] },
        // the sheet of the email itself: its upper edge is not seen until something comes out from behind it
        { id: "front", color: LILAC, box: [0, 486, 1080, 3000], keys: [{ at: T.its, y: 432, len: 18, curve: "settle" }] },
        { id: "spam", color: INK, box: [0, 880, 1080, 1500], keys: [{ at: T.give - 8, y: 2100, len: 16, curve: "fall" }] },
        { id: "old", color: L2, box: [0, 1040, 1080, 1500], keys: [{ at: 0, y: 2000, len: 0 }, { at: T.give - 6, y: 890, len: 20, curve: "settle" }, { at: T.its, y: 1040, len: 18, curve: "settle" }, { at: T.warm + 14, y: 2000, len: 0 }] },
        // the step that takes days gets the whole frame: the warmth comes up through three words
        { id: "heat", color: LILAC, box: [0, 0, 1080, 2200], keys: [{ at: 0, y: 2000, len: 0 }, { at: T.warm - 7, y: 0, len: 14, curve: "soft" }, { at: T.play - 1, y: 2000, len: 16, curve: "fall" }] },
        { id: "above", color: L1, box: [0, -2100, 1080, 3014], keys: [{ at: 0, y: -6000, len: 0 }, { at: T.inbox - 19, y: -3100, len: 0 }, { at: T.inbox - 18, y: -2100, len: 18, curve: "fall" }] },
        { id: "below", color: L1, box: [0, 912, 1080, 1500], keys: [{ at: 0, y: 1950, len: 0 }, { at: T.inbox - 18, y: 912, len: 18, curve: "fall" }] },
      ],
      cuts: [
        { id: "email", say: "EMAIL", x: 540, y: 866, w: 940, h: 320, world: "sea", on: "front", in: -30, how: "cut", keys: [{ at: 0, y: 590, len: 0 }, { at: 1, y: 866, len: 8, curve: "fall" }, { at: T.give - 8, y: 860, len: 22 }],
          turns: [{ at: T.own, world: "own", each: 3, len: 14 }] },
        { id: "spam", say: "SPAM", x: 540, y: 1296, w: 940, h: 236, world: LILAC, on: "spam", in: -30, how: "cut" },
        { id: "invoices", say: "INVOICES", x: 540, y: R(1) + 171, w: 940, h: 151, world: "sea", on: "invoices", in: 0, how: "cut" },
        { id: "letters", say: "LETTERS", x: 540, y: R(2) + 171, w: 940, h: 151, world: "sea", on: "letters", in: 0, how: "cut" },
        { id: "replies", say: "REPLIES", x: 540, y: R(3) + 171, w: 940, h: 151, world: "sea", on: "replies", in: 0, how: "cut" },
        ...["INVOICES", "LETTERS", "REPLIES"].map((say, i) => ({ id: `old${i}`, say, x: 540, y: 1235 + i * 190, w: 940, h: 151, world: "sea", on: "old", in: T.give, how: "cut" as const, set: true })),
        { id: "h1", say: "WARM", x: 540, y: 640, w: 940, h: 298, world: "own", on: "heat", in: T.its, how: "cut" },
        { id: "h2", say: "IT UP", x: 540, y: 1080, w: 940, h: 404, world: "own", on: "heat", in: T.its, how: "cut" },
        { id: "in", say: "IN", x: 540, y: 894, w: 940, world: "warm", wdth: 125, on: "above", in: T.play, how: "cut" },
        { id: "box", say: "BOX", x: 540, y: 1266, w: 940, h: 330, world: "warm", on: "below", in: T.play, how: "cut" },
      ],
      says: [
        { say: "Pause.", x: 70, y: 470, size: 100, in: T.pause + 5, out: 36 },
        { say: "This cold", x: 72, y: 470, size: 100, in: T.this, words: [T.this, T.this + 5], out: T.now + 4 },
        { say: "is about to hit", set: true, x: 72, y: 1000, size: 84, color: LILAC, on: "spam", in: T.is, words: [T.is, T.about, T.to, T.hit], out: T.invoices - 4 },
        { say: "all from one domain", x: 70, y: 363 - PAN, w: 940, track: -0.004, in: T.all, words: [T.all, T.all + 3, T.all + 6, T.all + 9] },
        { say: "Mailinfra gives", x: 70, y: 474, w: 940, on: "front", in: T.its - 3, words: [T.its - 3, T.its], out: T.warm + 12 },
        { say: "Play.", x: 70, y: 474, size: 100, on: "front", in: T.play + 3, out: T.play + 32 },
        { say: "its own domain", x: 70, y: 1016, w: 940, on: "front", in: T.its + 4, words: [T.its + 4, T.its + 7, T.its + 11], out: T.warm + 12 },
      ],
    },
    { id: "nothing", from: T.and + 3, to: 732, ground: L1,
      cuts: [{ id: "none", say: "Nothing", x: 540, y: 830, w: 940, world: "sea", in: T.nothing, len: 7, each: 1 }],
      says: [{ say: "to worry about.", x: 70, y: 1016, w: 940, in: 675 }] },
    { id: "brand", from: 704, to: T.end, ground: "sea",
      sheets: [{ id: "cover", color: L1, box: [0, 0, 1080, 1920], keys: [{ at: 732, y: -540, len: 24 }] }],
      cuts: [
        { id: "own", shape: "box", x: SPLIT / 2 - 20, y: 1940, w: SPLIT + 40, h: 1960, world: "warm", in: 690, how: "cut", set: true },
        { id: "mail", say: "Mailinfra", x: 540, y: 1240, w: 940, world: "sea", on: "cover", in: 690, how: "cut", turns: [{ at: 0, world: "warm", only: [0, 1, 2, 3], len: 1, each: 0 }] },
      ],
      says: [
        { say: "Start free at mailinfra.co", x: 70, y: 1396, size: URL, track: -0.004, on: "cover", in: T.free, words: [T.free, T.free + 3, T.at, T.url] },
        { say: "Pay only when it works.", x: 70, y: 1522, w: 940, wght: 700, on: "cover", in: T.url + 8 },
        { say: "cold email", x: 72, y: 1512, size: 64, color: L3, in: 690, set: true }, { say: "everything else", x: SPLIT + 48, y: 1512, size: 64, color: L3, in: 690, set: true },
      ] },
  ],
  passes: [
    { at: T.and + 3, len: 38, from: "now", cut: "box", letter: 1, into: "counter", to: "nothing" },
    { at: 704, len: 28, from: "nothing", cut: "mail", letter: 8, into: "counter", to: "brand", back: true },
  ],
  rewind: [{ at: T.rewind, len: 40, from: T.rewind, to: 0 }],
  rest_from: T.url + 8,
  // D minor while it stands, D major when it runs. The bed is braked with the picture and stays away until Play.
  bed: [
    { from: 0, to: 9, chord: ["D2", "A2", "F3"], db: -30, fade: 1, fall: 2 },
    { from: 120, to: 332, chord: ["D2", "A2"], db: -40, fade: 40, fall: 20 }, { from: 328, to: 381, chord: ["D2", "G#2", "D3"], db: -33, fade: 30, fall: 3 },
    { from: 430, to: 550, chord: ["A2", "E3"], db: -40, fade: 24, fall: 10 },
    { from: 548, to: 642, chord: ["D2", "A2", "F#3", "A3"], db: -33, fade: 10, fall: 24 },
    { from: 698, to: 840, chord: ["D2", "A2", "F#3", "D4"], db: -34, fade: 30, fall: 34 },
  ],
  sounds: [
    { f: 0, s: "wash", len: 9, db: -24 }, { f: 7, s: "stop", note: "D4", db: -15 },
    { f: T.now + 8, s: "part", note: "D3", len: 22, db: -25 },
    ...[["invoices", "F3"], ["letters", "G3"], ["replies", "A3"]].flatMap(([k, note]) => [{ f: T[k as "invoices"] - 9, s: "slab", note: note!, len: 11, db: -20 }]),
    { f: T.all + 20, s: "wash", len: 34, db: -30 }, { f: T.stain, s: "wash", len: 38, db: -17 }, { f: T.stain + 4, s: "draw", note: "D3", to: "G#2", len: 34, db: -20 }, { f: T.stain + 34, s: "deep", note: "D2", db: -14 },
    { f: T.rewind, s: "back", note: "D3", to: "D5", len: 40, db: -15 }, { f: T.rewind + 38, s: "stop", note: "A4", db: -24 },
    { f: T.give - 8, s: "air", len: 14, db: -26 }, { f: T.give - 6, s: "slab", note: "D3", len: 17, db: -21 }, { f: T.its, s: "part", note: "D3", len: 16, db: -20 }, { f: T.its + 14, s: "tom", note: "A2", db: -26 },
    { f: T.own, s: "swell", note: "D4", len: 16, db: -25 },
    ...[[2, "D4"], [11, "F#4"], [21, "A4"], [32, "D5"]].map(([d, note], i) => ({ f: T.warm + (d as number) + 3, s: "pluck", note: note as string, db: -23 + i })),
    { f: T.play - 1, s: "go", note: "D4", db: -15 }, { f: T.play, s: "wash", len: 34, db: -24 }, { f: T.warm - 7, s: "slab", note: "A2", len: 12, db: -21 },
    { f: T.inbox - 18, s: "air", len: 34, db: -26 }, { f: T.inbox, s: "shut", note: "D3", db: -12 }, { f: T.inbox + 1, s: "deep", note: "D2", db: -18 }, { f: T.inbox + 4, s: "glass", note: "A4", db: -24 },
    { f: T.and + 3, s: "through", note: "D3", to: "A3", len: 38, db: -19 },
    { f: 668, s: "tap", note: "D4", db: -30 },
    { f: 704, s: "through", note: "A3", to: "D3", len: 28, db: -20 }, { f: 731, s: "glass", note: "D4", db: -20 }, { f: 731, s: "deep", note: "D2", db: -21 },
    { f: 732, s: "slab", note: "D3", len: 22, db: -21 }, { f: 736, s: "wash", len: 70, db: -27 }, { f: T.url + 8, s: "pluck", note: "F#4", db: -25 }, { f: 802, s: "pluck", note: "A4", db: -26 }, { f: 808, s: "pluck", note: "D5", db: -27 },
  ],
};
