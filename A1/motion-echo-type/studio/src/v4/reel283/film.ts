import { Film, sizeFor } from "../kits/echo-type";

// 283, Pip aur uske bhai. An echo is what you hear when nobody answers: every row says pip, until one says haan.
const YELLOW = "#FFD010", BLACK = "#17140E", WHITE = "#FFFFFF";
const PIP = 390, STEP = 1.45, P = STEP * PIP, ON = 740, FLOOR = 1090;      // crowd: height of a capital, one push, a row that stands on the floor
const z = (zoom: number): [number, number, number] => [540, 1085 - 125 / zoom, zoom]; // pulls back, the floor stays where it is
const WIDE = (say: string) => sizeFor(say, 940, "tight"), LANES = [[70, 356], [397, 683], [724, 1010]] as const;
const BED = 170, FOOT = 1850, ALL = 17;                                    // the brothers who wait, lying down
const NAME = sizeFor("mailinfra.co", 940, "tight"), FREE = sizeFor("free mein start karo.", 940, "tight"), PAY = sizeFor("paise tab, jab kaam kare.", 940, "tight");

export const film: Film = {
  id: "283-hinglish-echo-type", frames: 840,
  look: { ground: YELLOW, ink: BLACK, accent: WHITE, face: "tight" },
  grounds: [{ at: 259, ground: BLACK, ink: YELLOW, accent: WHITE }, { at: 430, ground: YELLOW, ink: BLACK, accent: WHITE }],
  blocks: [
    { id: "domain", ink: BLACK, y0: 1920, at: 28, out: 259, keys: [{ at: 34, len: 12, y0: FLOOR }] },
    { id: "filter", ink: BLACK, y0: 0, y1: 0, at: 216, out: 259, keys: [{ at: 217, len: 12, y1: 250, curve: "soft" }, { at: 246, len: 9, y1: FLOOR + 4, curve: "fall" }] },
    ...[1, 0, 2].map((i) => ({ id: `lane${i}`, ink: YELLOW, x0: LANES[i]![0], x1: LANES[i]![1], y0: 1920, at: 300, out: 430, keys: [{ at: [354, 310, 361][i]!, len: 15, y0: 620, curve: "soft" as const }, { at: 414, len: 14, x0: i * 360 - 1, x1: i * 360 + 361, y0: 0, curve: "glide" as const }] })),
    { id: "answer", ink: WHITE, y0: 1920, at: 612, out: 684, keys: [{ at: 614, len: 14, y0: 975 }, { at: 668, len: 12, y0: 1920, curve: "fall" }] },
  ],
  stacks: [
    // one small word goes out, and it is not alone
    { id: "hello", say: "pip", x: 540, y: 735, size: 430, out: 47, behind: true, keys: [{ at: 0, len: 10, y: 690 }, { at: 33, len: 13, y: 1500 }] },
    { id: "what", say: "ek cold email.", x: 540, y: 1150, width: 860, out: 47, behind: true, keys: [{ at: 2, len: 11, y: 1190 }, { at: 34, len: 12, y: 1700 }] },
    { id: "crowd", say: "pip", x: 540, y: ON + P, size: PIP, rows: 12, step: STEP, at: 47, out: 259, behind: true, read: 0, ink: WHITE,
      keys: [{ at: 50, len: 11, y: ON }, { at: 128, len: 10, y: ON - P }, { at: 172, len: 9, y: ON - 2 * P }, { at: 184, len: 9, y: ON - 3 * P }, { at: 195, len: 11, y: ON - 5 * P }],
      odd: [{ row: 0, at: 0, ink: BLACK }] },
    { id: "sides", say: "pip", x: 540, y: ON + 2 * P, size: PIP, rows: 12, step: STEP, at: 130, out: 259, behind: true, read: false, ink: WHITE, across: { gap: 145 },
      keys: [{ at: 172, len: 10, y: ON - 2 * P }, { at: 184, len: 9, y: ON - 3 * P }, { at: 195, len: 11, y: ON - 5 * P }], odd: [{ row: "all", col: 0, at: 0, hide: true }] },
    { id: "where", say: "main domain", x: 540, y: 1215, size: 98, rows: 0, at: 70, out: 259, fixed: true, ink: WHITE, keys: [{ at: 77, len: 9, rows: 1 }, { at: 250, len: 6, rows: 0 }], change: [{ at: 198, say: "ek hi din mein" }] },
    { id: "spam", say: "spam filter", x: 540, y: -120, width: 940, at: 216, out: 282, fixed: true, ink: WHITE, keys: [{ at: 217, len: 12, y: 130 }, { at: 246, len: 9, y: 740, curve: "fall" }, { at: 270, len: 7, rows: 0, curve: "glide" }] },
    // in the dark: the echo dies away. Then a way, and the way says itself again
    { id: "us", say: "pip", x: 540, y: 1000, size: 110, rows: 0, step: STEP, taper: 0.8, fade: 0.3, at: 270, out: 445, fixed: true,
      keys: [{ at: 264, len: 8, rows: 1 }, { at: 272, len: 14, rows: 5 }, { at: 290, len: 9, rows: 1, curve: "glide" }, { at: 418, len: 12, y: FOOT - 16 * (STEP * 0.16 * BED + 10), size: BED, curve: "glide" }],
      odd: [{ row: 0, at: 314, ink: BLACK }, { row: 0, at: 420, len: 10, high: 0.16, curve: "glide" }] },
    ...[0, 2].map((i) => ({ id: `too${i}`, say: "pip", x: (LANES[i]![0] + LANES[i]![1]) / 2, y: 1000, size: 110, rows: 0, at: 350, out: 430, fixed: true, read: false as const, ink: WHITE, keys: [{ at: i ? 367 : 360, len: 9, rows: 1 }, { at: 412, len: 8, rows: 0 }] })),
    { id: "say", say: "naya raasta", x: 70, y: 430, align: "l", size: WIDE("naya raasta"), rows: 0, at: 305, out: 424, fixed: true, ink: WHITE, keys: [{ at: 312, len: 9, rows: 1 }, { at: 349, curve: "cut", size: WIDE("alag domain") }, { at: 381, curve: "cut", size: WIDE("sirf cold email") }, { at: 412, len: 7, rows: 0, curve: "glide" }], change: [{ at: 346, say: "alag domain" }, { at: 378, say: "sirf cold email" }] },
    // the rest lie down and wait for their day
    { id: "bed", say: "pip", x: 540, y: FOOT, size: BED, rows: ALL, step: STEP, lie: [0.16, 10], awake: 0, hold: "last", at: 424, fixed: true, read: false, ink: WHITE,
      keys: [{ at: 488, len: 12, awake: 2 }, { at: 513, len: 14, awake: 7 }, { at: 786, len: 9, awake: 8 }, { at: 806, len: 8, awake: 7, curve: "glide" }],
      odd: [{ row: 0, at: 0, ink: BLACK }, { row: "all", at: 0, len: 1, high: 0 }, { row: "all", at: 426, each: 0.9, len: 8, high: 1 }, { row: 0, at: 0, hide: true }, { row: 0, at: 442, hide: false }, { row: [0, 1], at: 508, each: 3, len: 13, y: -2000, curve: "fall" }, { row: [2, 3, 4, 5, 6], at: 537, each: 2, len: 14, y: -2200, curve: "fall" }, { row: 7, at: 786, ink: BLACK }, { row: 7, at: 812, ink: WHITE }],
      change: [{ at: 786, say: "pip?", row: 7, how: "cut" }, { at: 814, say: "pip", row: 7, how: "cut" }] },
    { id: "few", say: "roz thode.", x: 540, y: 740, width: 940, rows: 0, at: 430, out: 490, fixed: true, keys: [{ at: 434, len: 9, rows: 1 }, { at: 480, len: 8, rows: 0, curve: "glide" }] },
    { id: "later", say: "baaki kal.", x: 540, y: 740, width: 940, rows: 0, at: 545, out: 590, fixed: true, keys: [{ at: 549, len: 9, rows: 1 }, { at: 580, len: 7, rows: 0, curve: "glide" }] },
    // one comes back, and the next row is not an echo
    { id: "back", say: "pip", x: 540, y: -420, size: 430, at: 580, out: 690, fixed: true, keys: [{ at: 585, len: 12, y: 560 }, { at: 668, len: 12, y: -420, curve: "fall" }] },
    { id: "haan", say: "haan.", x: 540, y: 1130, width: 930, rows: 0, at: 625, out: 684, fixed: true, keys: [{ at: 633, len: 9, rows: 1 }, { at: 668, len: 12, y: 2075, curve: "fall" }] },
    { id: "name", say: "mailinfra.co", x: 540, y: 1325, size: NAME, at: 678, fixed: true, keys: [{ at: 681, len: 16, y: 480, curve: "glide" }], odd: [{ row: 0, at: 0, len: 1, high: 0.1 }, { row: 0, at: 684, len: 12, high: 1 }] },
    { id: "free", say: "free mein start karo.", x: 540, y: 640, size: FREE, rows: 0, at: 715, fixed: true, keys: [{ at: 724, len: 9, rows: 1 }] },
    { id: "pay", say: "paise tab, jab kaam kare.", x: 540, y: 760, size: PAY, rows: 0, at: 750, fixed: true, keys: [{ at: 760, len: 9, rows: 1 }] },
    { id: "kal", say: "kal.", x: 540, y: 1170, size: 200, rows: 0, at: 808, fixed: true, keys: [{ at: 813, len: 8, rows: 1 }] },
  ],
  camera: [{ at: 0, v: z(1) }, { at: 124, v: z(0.55), len: 15, curve: "glide" }, { at: 170, v: z(0.24), len: 36, curve: "glide" }],
  rest_from: 765,
  // one note is pip, and its echoes are the same note; the answer is the first other one
  bed: [
    { from: 0, to: 250, chord: ["E3", "B3", "F#4"], db: -38, fade: 24, fall: 6 },
    { from: 312, to: 620, chord: ["E3", "B3", "G#4"], db: -37, fade: 26, fall: 12 },
    { from: 634, to: 840, chord: ["A2", "E3", "C#4"], db: -37, fade: 26, fall: 24 },
  ],
  sounds: [
    { f: 2, s: "tap", note: "E5", db: -23 }, { f: 45, s: "land", note: "E2", db: -22 }, { f: 52, s: "tap", note: "E5", db: -24 }, { f: 79, s: "rim", db: -29 },
    { f: 129, s: "tap", note: "E5", times: 2, each: 5, decay: 3, db: -23 }, { f: 173, s: "tap", note: "E5", times: 3, each: 3, decay: 1, db: -24 }, { f: 173, s: "thud", note: "E2", db: -24 },
    { f: 185, s: "tap", note: "E5", times: 3, each: 3, decay: 1, db: -23 }, { f: 185, s: "thud", note: "E2", db: -23 }, { f: 196, s: "tap", note: "E5", times: 6, each: 3, decay: 2, db: -22 }, { f: 196, s: "thud", note: "E2", db: -21 },
    { f: 222, s: "draw", len: 10, db: -32 }, { f: 255, s: "stamp", note: "E2", db: -17 }, { f: 265, s: "tap", note: "E5", times: 6, each: 5, decay: 4, db: -24 },
    { f: 312, s: "air", len: 18, db: -30 }, { f: 320, s: "pluck", note: "G#4", db: -25 }, { f: 358, s: "pluck", note: "G#4", db: -27 }, { f: 365, s: "pluck", note: "G#4", db: -28 }, { f: 381, s: "rim", db: -30 },
    { f: 420, s: "air", len: 16, db: -31 }, { f: 428, s: "tick", note: "B3", times: 10, each: 2, decay: 1, db: -33 },
    { f: 490, s: "tap", note: "E5", times: 2, each: 5, decay: 1, db: -22 }, { f: 515, s: "tap", note: "E5", times: 5, each: 3, decay: 1, db: -23 }, { f: 538, s: "tick", note: "E5", times: 5, each: 2, decay: 2, db: -30 }, { f: 550, s: "rim", db: -30 },
    { f: 589, s: "tap", note: "E5", db: -21 }, { f: 589, s: "land", note: "E2", db: -23 }, { f: 617, s: "sheet", len: 12, db: -30 }, { f: 634, s: "pluck", notes: ["A4", "C#5"], times: 2, each: 5, decay: 0, db: -19 },
    { f: 672, s: "air", len: 14, db: -31 }, { f: 690, s: "pluck", note: "A3", db: -23 }, { f: 725, s: "rim", db: -29 }, { f: 761, s: "rim", db: -30 },
    { f: 787, s: "tap", note: "E5", db: -25 }, { f: 814, s: "pluck", note: "A4", db: -21 }, { f: 814, s: "thud", note: "A2", db: -24 },
  ],
};
