import { Film, sizeFor, Stack } from "../kits/echo-type";

// 283, Pip aur uske bhai. An echo is what you hear when nobody answers: every row says pip, until one says haan.
const YELLOW = "#FFD010", BLACK = "#17140E", WHITE = "#FFFFFF";
const PIP = 390, STEP = 1.45, P = STEP * PIP, ON = 740, FLOOR = 1090;      // crowd: height of a capital, one push, a row that stands on the floor
const z = (zoom: number): [number, number, number] => [540, 1085 - 125 / zoom, zoom]; // pulls back, the floor stays where it is
const LANES = [[70, 370], [390, 690], [710, 1010]] as const, LONG = (say: string) => { const size = sizeFor(say, 800, "tight"); return { size, step: 320 / size }; };
const BED = 120, LIE: [number, number] = [0.42, 10], DOWN = STEP * LIE[0] * BED + LIE[1], ALL = 12, TOP = 1096, FOOT = TOP + (ALL - 1) * DOWN; // the brothers who wait, lying down in all three ways
const NAME = sizeFor("mailinfra.co", 940, "tight");

export const film: Film = {
  id: "283-hinglish-echo-type", frames: 840,
  look: { ground: YELLOW, ink: BLACK, accent: WHITE, face: "tight" },
  grounds: [{ at: 252, ground: BLACK, ink: YELLOW, accent: WHITE }, { at: 586, ground: YELLOW, ink: BLACK, accent: WHITE }],
  blocks: [
    { id: "domain", ink: BLACK, y0: 1920, at: 28, out: 252, keys: [{ at: 34, len: 12, y0: FLOOR }] },
    { id: "filter", ink: BLACK, y0: 0, y1: 0, at: 208, out: 252, keys: [{ at: 210, len: 12, y1: 445, curve: "soft" }, { at: 243, len: 7, y1: FLOOR + 4, curve: "fall" }] },
    ...[1, 0, 2].map((i) => ({ id: `lane${i}`, ink: YELLOW, x0: LANES[i]![0], x1: LANES[i]![1], y0: 1920, at: 300, out: 586, keys: [{ at: [343, 303, 349][i]!, len: 16, y0: 0, curve: "glide" as const }, { at: 574, len: 11, x0: i * 360 - 1, x1: i * 360 + 361, curve: "glide" as const }] })),
    { id: "band", ink: BLACK, y0: 740, y1: 740, at: 371, out: 586, keys: [{ at: 372, len: 10, y0: 630, y1: 850 }, { at: 576, len: 8, y0: 740, y1: 740 }] },
    { id: "answer", ink: WHITE, y0: 1920, at: 604, out: 688, keys: [{ at: 606, len: 13, y0: 975 }, { at: 674, len: 12, y0: 1920, curve: "fall" }] },
  ],
  stacks: [
    // one small word goes out, and it is not alone
    { id: "hello", say: "pip", x: 540, y: 735, size: 430, out: 45, behind: true, keys: [{ at: 0, len: 10, y: 690 }, { at: 33, len: 13, y: 1500 }] },
    { id: "what", say: "ek cold email.", x: 540, y: 1150, width: 860, out: 45, behind: true, keys: [{ at: 2, len: 11, y: 1190 }, { at: 34, len: 12, y: 1700 }] },
    { id: "crowd", say: "pip", x: 540, y: ON + P, size: PIP, rows: 18, step: STEP, at: 45, out: 252, behind: true, read: 0, ink: WHITE,
      keys: [{ at: 45, len: 11, y: ON }, { at: 92, len: 7, y: ON - 62 }, { at: 102, len: 7, y: ON, curve: "fall" }, { at: 124, len: 10, y: ON - P }, { at: 163, len: 9, y: ON - 2 * P }, { at: 175, len: 9, y: ON - 3 * P }, { at: 186, len: 22, y: ON - 7 * P, curve: "glide" }],
      odd: [{ row: 0, at: 0, ink: BLACK }] },
    { id: "sides", say: "pip", x: 540, y: ON + 2 * P, size: PIP, rows: 18, step: STEP, at: 130, out: 252, behind: true, read: false, ink: WHITE, across: { gap: 145 },
      keys: [{ at: 163, len: 10, y: ON - 2 * P }, { at: 175, len: 9, y: ON - 3 * P }, { at: 186, len: 22, y: ON - 7 * P, curve: "glide" }], odd: [{ row: "all", col: 0, at: 0, hide: true }] },
    { id: "where", say: "main domain", x: 540, y: 1215, size: 98, rows: 0, at: 45, out: 252, fixed: true, ink: WHITE, keys: [{ at: 46, len: 9, rows: 1 }, { at: 244, len: 6, rows: 0 }], change: [{ at: 192, say: "ek hi din mein" }] },
    { id: "spam", say: "spam filter", x: 540, y: -110, width: 860, at: 208, out: 276, fixed: true, ink: WHITE, keys: [{ at: 210, len: 12, y: 335 }, { at: 243, len: 7, y: 740, curve: "fall" }, { at: 260, len: 7, rows: 0, curve: "glide" }] },
    // in the dark: the echo dies away. Then a way, and the way says itself again
    { id: "us", say: "pip", x: 540, y: 900, size: 105, rows: 0, step: STEP, taper: 0.82, fade: 0.26, at: 256, out: 430, fixed: true, behind: "band",
      keys: [{ at: 264, len: 7, rows: 1 }, { at: 268, len: 10, rows: 5 }, { at: 292, len: 9, rows: 1, curve: "glide" }, { at: 307, len: 12, y: 330, curve: "glide" }, { at: 412, len: 14, y: TOP, size: BED, curve: "glide" }],
      odd: [{ row: 0, at: 309, ink: BLACK }, { row: 0, at: 418, len: 9, high: LIE[0], curve: "glide" }] },
    ...([[0, 343], [2, 352]] as const).map(([i, at]) => ({ id: `too${i}`, say: "pip", x: (LANES[i]![0] + LANES[i]![1]) / 2, y: 2000, size: 105, at, out: 430, fixed: true, behind: "band", read: false as const, ink: WHITE, keys: [{ at, len: 13, y: 330, curve: "glide" as const }, { at: 412 + i, len: 14, y: TOP, size: BED, curve: "glide" as const }], odd: [{ row: 0, at: 418 + i, len: 9, high: LIE[0], curve: "glide" as const }] })),
    { id: "way", say: "naya raasta", x: 528, y: 895, rot: -90, dir: "both", ...LONG("naya raasta"), rows: 0, at: 305, out: 424, fixed: true, ink: BLACK, read: 0,
      keys: [{ at: 314, len: 8, rows: 1 }, { at: 345, curve: "cut", ...LONG("alag domain") }, { at: 360, len: 8, rows: 3 }, { at: 371, len: 6, rows: 0, curve: "glide" }],
      change: [{ at: 341, say: "alag domain" }] },
    { id: "only", say: "sirf cold email", x: 540, y: 738, width: 940, rows: 0, at: 372, out: 586, fixed: true, ink: WHITE,
      keys: [{ at: 377, len: 8, rows: 1 }, { at: 428, curve: "cut", size: sizeFor("roz thode.", 940, "tight") }, { at: 546, curve: "cut", size: sizeFor("baaki kal.", 940, "tight") }, { at: 574, len: 6, rows: 0, curve: "glide" }],
      change: [{ at: 424, say: "roz thode." }, { at: 542, say: "baaki kal." }] },
    // the rest lie down in the ways and wait for their day: two get up, then five
    ...([[0, [0], 2, [1, 2]], [1, [0], 1, [1]], [2, [], 2, [0, 1]]] as [number, number[], number, number[]][]).map(([i, two, five, them]): Stack => ({ id: `bed${i}`, say: "pip", x: (LANES[i]![0] + LANES[i]![1]) / 2, y: FOOT, size: BED, rows: ALL, step: STEP, lie: LIE, awake: 0, hold: "last", at: 418, fixed: true, behind: "band", read: false, ink: WHITE,
      keys: [{ at: 482 + i * 4, len: 9, awake: two.length }, { at: 508 + i * 3, len: 10, awake: two.length + five }, { at: 640, curve: "cut", y: FOOT + 1372 - (TOP + (two.length + five) * DOWN) }, ...(i === 1 ? [{ at: 780, len: 9, awake: 3 }, { at: 801, len: 7, awake: 2, curve: "glide" as const }] : [])],
      odd: [...(i === 1 ? [{ row: 0, at: 0, ink: BLACK }] : []), { row: "all", at: 0, len: 1, high: 0 }, { row: "all", at: 421 + i * 2, each: 2, len: 9, high: 1 }, { row: 0, at: 0, hide: true }, { row: 0, at: 430, len: 1, hide: false, high: 1 },
        ...(two.length ? [{ row: two, at: 503 + i * 2, len: 13, y: -1800, curve: "fall" as const }] : []), { row: them, at: 534 + i * 2, each: 3, len: 12, y: -1800, curve: "fall" },
        ...(i === 1 ? [{ row: 2, at: 780, len: 9, s: 1.95, y: -215 }, { row: 2, at: 801, len: 7, s: 1, y: 0, curve: "glide" as const }] : []), { row: "all", at: 813, each: 1, len: 12, high: 0.35, curve: "glide" }],
      ...(i === 1 ? { change: [{ at: 780, say: "pip?", row: 2, how: "cut" as const }, { at: 803, say: "pip", row: 2, how: "cut" as const }] } : {}) })),
    // one comes back, and the next row is not an echo
    { id: "back", say: "pip", x: 540, y: -420, size: 430, at: 580, out: 690, fixed: true, ink: BLACK, keys: [{ at: 585, len: 11, y: 560 }, { at: 674, len: 12, y: -420, curve: "fall" }] },
    { id: "haan", say: "haan.", x: 540, y: 1152, width: 930, rows: 0, at: 620, out: 688, fixed: true, keys: [{ at: 626, len: 9, rows: 1 }, { at: 674, len: 12, y: 2097, curve: "fall" }] },
    // the name gets up out of the row of those who wait
    { id: "name", say: "mailinfra.co", x: 70, y: 1290, align: "l", size: NAME, at: 682, fixed: true, keys: [{ at: 683, len: 17, y: 390, curve: "glide" }], odd: [{ row: 0, at: 0, len: 1, high: 0.1 }, { row: 0, at: 687, len: 12, high: 1 }] },
    ...([["free mein", "paise tab,", 575, 724, 757], ["start karo.", "jab kaam kare.", 723, 733, 764]] as const).map(([say, then, y, at, turn]) => ({ id: say.replace(/\W/g, ""), say, x: 540, y, size: sizeFor("jab kaam kare.", 940, "tight"), rows: 0, at, fixed: true, keys: [{ at, len: 9, rows: 1 }], change: [{ at: turn, say: then }] })),
    { id: "kal", say: "kal.", x: 540, y: 1112, size: 340, rows: 0, at: 803, fixed: true, keys: [{ at: 806, len: 8, rows: 1 }] },
  ],
  camera: [{ at: 0, v: z(1) }, { at: 45, v: z(0.72), len: 1, curve: "cut" }, { at: 120, v: z(0.5), len: 15, curve: "glide" }, { at: 161, v: z(0.26), len: 20, curve: "glide" }, { at: 184, v: z(0.13), len: 24, curve: "glide" }],
  rest_from: 765,
  // one note is pip, and its echoes are the same note; the answer is the first other one
  bed: [
    { from: 0, to: 242, chord: ["E3", "B3", "F#4"], db: -38, fade: 24, fall: 6 },
    { from: 304, to: 612, chord: ["E3", "B3", "G#4"], db: -37, fade: 26, fall: 12 },
    { from: 626, to: 840, chord: ["A2", "E3", "C#4"], db: -37, fade: 26, fall: 24 },
  ],
  sounds: [
    { f: 2, s: "tap", note: "E5", db: -23 }, { f: 45, s: "land", note: "E2", db: -22 }, { f: 47, s: "tap", note: "E5", db: -24 }, 
    { f: 93, s: "tap", note: "E5", db: -33 }, { f: 108, s: "thud", note: "E2", db: -30 }, { f: 125, s: "tap", note: "E5", times: 2, each: 5, decay: 3, db: -23 }, { f: 164, s: "tap", note: "E5", times: 3, each: 3, decay: 1, db: -24 }, { f: 164, s: "thud", note: "E2", db: -24 },
    { f: 176, s: "tap", note: "E5", times: 3, each: 3, decay: 1, db: -23 }, { f: 176, s: "thud", note: "E2", db: -23 }, { f: 188, s: "tap", note: "E5", times: 10, each: 2, decay: 1, db: -22 }, { f: 188, s: "deep", note: "E2", db: -21 },
    { f: 214, s: "draw", len: 10, db: -32 }, { f: 249, s: "stamp", note: "E2", db: -17 }, { f: 265, s: "tap", note: "E5", times: 5, each: 4, decay: 4, db: -24 },
    { f: 310, s: "air", len: 18, db: -30 }, { f: 314, s: "pluck", note: "G#4", db: -25 }, { f: 350, s: "pluck", note: "G#4", db: -27 }, { f: 356, s: "pluck", note: "G#4", db: -28 }, { f: 377, s: "rim", db: -27 },
    { f: 415, s: "air", len: 14, db: -31 }, { f: 426, s: "rim", db: -29 }, { f: 422, s: "tick", note: "B3", times: 10, each: 2, decay: 1, db: -32 },
    { f: 484, s: "tap", note: "E5", times: 2, each: 5, decay: 1, db: -22 }, { f: 509, s: "tap", note: "E5", times: 5, each: 2.5, decay: 1, db: -23 }, { f: 536, s: "tick", note: "E5", times: 5, each: 2, decay: 2, db: -30 }, { f: 548, s: "rim", db: -30 },
    { f: 589, s: "tap", note: "E5", db: -21 }, { f: 589, s: "land", note: "E2", db: -23 }, { f: 611, s: "sheet", len: 12, db: -30 }, { f: 627, s: "pluck", notes: ["A4", "C#5"], times: 2, each: 5, decay: 0, db: -19 },
    { f: 678, s: "air", len: 14, db: -31 }, { f: 690, s: "pluck", note: "A3", db: -23 }, { f: 725, s: "rim", db: -29 }, { f: 762, s: "rim", db: -29 }, { f: 766, s: "rim", db: -31 },
    { f: 781, s: "tap", note: "E5", db: -25 }, { f: 807, s: "pluck", note: "A4", db: -21 }, { f: 807, s: "thud", note: "A2", db: -24 },
  ],
};
