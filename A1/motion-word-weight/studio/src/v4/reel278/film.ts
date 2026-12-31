import { Film } from "../kits/word-weight";

/** One push. Frames are word starts of the voice, taken from the waveform. */
const T = { push: 18, takes: 70, list: 142, from: 163, spam: 256, drops: 330, too: 422, separate: 456, cold: 511, few: 542, day: 561, main: 602, side: 660, start: 688, free: 701, at: 712, name: 722, pay: 764, works: 809, end: 840 };
const BEAM = 2320, LEVEL = 2960, W = 432, L = 295, R = 785, X1 = 3065, X2 = 3685, XB = 3375, MAIN = 1150, POST = BEAM + 121.4, GROUND = 4500, TOP = -480;
export const film: Film = {
  id: "278-english-word-weight",
  frames: T.end,
  look: { ground: "#B9E3DC", ink: "#221B4B", support: "#221B4B", accent: "#CF4420", paper: "#FFE1B8", font: "archivo", wght: 900, wdth: 78, track: -0.012 },
  bodies: [
    { id: "one", say: "ONE", size: 165, wdth: 100, x: 145, on: "edge", acts: [{ at: 2, carry: { x: 378 }, len: 32, curve: "hand", then: "hold" }, { at: 104, gone: true }] },
    { id: "push", say: "PUSH", solid: "box", width: W, wdth: 100, x: 620, on: "edge", color: "accent", weight: 1, grip: 0.12, acts: [{ at: 60, grip: 0.7 }, { at: 206, grip: 0.05 }, { at: 43, fly: { x: R, y: BEAM, turns: 1 }, len: 27 }, { at: 92, rest: { x: R, on: "beam" } }, { at: 176, rest: { x: R, on: "beam" } }, { at: 310, gone: true }] },
    { id: "invoices", say: "INVOICES", solid: "box", width: W, x: L, on: "beam", color: "accent", grip: 0.7, acts: [{ at: 94, rest: { x: L, on: "beam" } }, { at: 180, rest: { on: "beam" } }, { at: 400, grip: 0.1 }, { at: 440, gone: true }] },
    { id: "reputation", say: "REPUTATION", solid: "box", width: W, x: L, on: "invoices", grip: 0.9, acts: [{ at: 96, rest: { x: L, on: "invoices" } }, { at: 184, rest: { on: "invoices" } }, { at: 296, grip: 0 }, { at: 440, gone: true }] },
    { id: "list", say: "THE\nWHOLE\nLIST", solid: "box", width: W, wdth: 100, x: R, y: BEAM - 96 - 500 - 760, weight: 2.4, grip: 0.5, in: 96, acts: [{ at: 178, rest: { x: R, on: "push" } }, { at: 292, gone: true }] },
    // the same words, set apart
    { id: "invoices2", say: "INVOICES", solid: "box", width: W, x: X1, on: "main", color: "accent", set: true },
    { id: "reputation2", say: "REPUTATION", solid: "box", width: W, x: X1, on: "invoices2", set: true },
    { id: "cold0", say: "COLD EMAIL", solid: "box", width: 936, x: X2, on: "post", set: true, drop: { land: T.cold, from: 1000 }, acts: [{ at: 531, rest: { x: X2, on: "post" } }, { at: 532, gone: true }] },
    { id: "mon", say: "MON", solid: "box", size: 122, width: 266, x: X2 - 318, on: "cold", color: "accent", weight: 0.5, drop: { land: T.few, from: 900 }, acts: [{ at: 600, rest: { x: X2 - 318, on: "cold" } }] },
    { id: "tue", say: "TUE", solid: "box", size: 122, width: 266, x: X2, on: "cold", color: "accent", weight: 0.5, drop: { land: T.few + 14, from: 900 }, acts: [{ at: 600, rest: { x: X2, on: "cold" } }] },
    { id: "wed", say: "WED", solid: "box", size: 122, width: 266, x: X2 + 318, on: "cold", color: "accent", weight: 0.5, drop: { land: T.few + 28, from: 900 }, acts: [{ at: 600, rest: { x: X2 + 318, on: "cold" } }] },
    { id: "reply", say: "REPLY", size: 150, x: X2, on: "tue", weight: 0.3, drop: { land: 668, from: 880 } },
    { id: "brand", say: "MAILINFRA", solid: "box", width: 1250, x: XB, on: "ground" },
    { id: "again", say: "ONE\nPUSH", solid: "box", width: 232, wdth: 100, x: XB - 1400, on: "ground", color: "accent", bounce: 0.25, acts: [{ at: 790, carry: { x: XB - 744 }, len: 19, curve: "lin", then: "free" }] },
  ],
  supports: [
    { kind: "ledge", id: "edge", x: 120, y: TOP, w: 1280, h: 30, acts: [{ at: 104, gone: true }] },
    { kind: "beam", id: "beam", say: "MAIN DOMAIN", solid: "box", width: 936, x: 540, y: BEAM, foot: { kind: "post", h: 1400, w: 44 }, stiff: 1.5, limit: 0.5, calm: 0.6, weight: 5, locked: true,
      acts: [{ at: 69, free: true }, { at: 212, limit: 26, len: 36 }, { at: 206, stiff: 0.02, len: 10 }, { at: 262, limit: 5, len: 12 }, { at: 294, limit: 21, len: 18 }, { at: 372, limit: 40, len: 36 }, { at: 418, stiff: 0.5, len: 10 }] },
    { kind: "cord", id: "cordL", from: { above: 300 }, body: "list", at: "l", in: 96, line: 7, acts: [{ at: 98, pay: 760, len: 26 }, { at: 130, cut: true }] },
    { kind: "cord", id: "cordR", from: { above: 300 }, body: "list", at: "r", in: 96, line: 7, acts: [{ at: 98, pay: 760, len: 26 }, { at: 130, cut: true }] },
    { kind: "pool", id: "spam", x: 540, y: LEVEL, w: 3000, color: "ink", acts: [{ at: 446, level: LEVEL + 1500, len: 36 }] },
    { kind: "beam", id: "main", say: "MAIN DOMAIN", solid: "box", width: 936, x: X1, y: MAIN, locked: true, foot: { kind: "post", on: "brand", w: 44 } },
    { kind: "beam", id: "cold", say: "COLD EMAIL", set: true, // the falling word cold0 has been read already
      solid: "box", width: 936, x: X2, y: BEAM, in: 532, stiff: 1.2, limit: 12, calm: 0.7, foot: { kind: "post", on: "brand", w: 44 } },
    { kind: "ledge", id: "post", x: X2, y: POST, w: 44, h: 60, legW: 44, leg: GROUND - 176 },
    { kind: "floor", id: "ground", y: GROUND, color: "ground" },
  ],
  wishes: [{ body: "list", touch: "spam", at: T.spam }, { body: "reputation", touch: "spam", at: T.drops }, { body: "invoices", touch: "spam", at: T.too }],
  texts: [
    ...[-560, 540, 1640].map((x) => ({ say: "SPAM", x, y: LEVEL + 320, size: 290, wdth: 100, in: 0, out: 480, color: "ground", with: "spam", how: "cut" as const, set: true })),
    { say: "Start free.", x: XB - 625, y: GROUND + 215, size: 190, in: T.start, at: [T.start, T.free], align: "l" },
    { say: "mailinfra.co", x: XB - 625, y: GROUND + 430, size: 190, in: T.name, align: "l" },
    { say: "Pay only when it works.", x: XB - 625, y: GROUND + 620, size: 100, in: T.pay, align: "l" },
  ],
  lens: [
    { at: 0, v: [420, TOP - 40, 1.12] },
    { at: 18, v: [590, TOP - 20, 1.06], len: 22 },
    { at: 41, v: [540, 2250, 1], len: 33, curve: "hand" },
    { at: 92, v: [540, 2110, 0.9], len: 30 },
    { at: 150, v: [540, 2230, 1], len: 34 },
    { at: 224, v: [1110, 2700, 0.82], len: 30 },
    { at: 274, v: [240, 2620, 0.7], len: 32 },
    { at: 344, v: [430, 2360, 0.96], len: 34 },
    { at: 398, v: [240, 2660, 0.7], len: 22 },
    { at: 448, v: [X2, 2250, 1], len: 34 },
    { at: 588, v: [X1, MAIN - 40, 1], len: 30 },
    { at: 642, v: [XB, 1880, 0.59], len: 26 },
    { at: 690, v: [XB - 116, GROUND - 60, 0.62], len: 34 },
  ],
  grounds: [["#B9E3DC", 0], ["#FFE1B8", 454]],
  bed: [
    { from: 0, to: 262, chord: ["D2", "A2", "E3"], db: -38, fade: 24 },
    { from: 250, to: 440, chord: ["Bb1", "F2", "D3"], db: -38, fade: 24, fall: 30 },
    { from: 462, to: 700, chord: ["F2", "C3", "A3"], db: -38, fade: 30 },
    { from: 680, to: 840, chord: ["F2", "C3", "E3", "G3"], db: -38, fade: 30 },
  ],
  sounds: [
    { f: 3, s: "slide", len: 30, db: -27 },
    { f: 99, s: "drag", len: 22, db: -38 },
    { f: 130, s: "snap", note: "D4", db: -20 },
    { f: 205, s: "creak", note: "D3", len: 26, db: -24 },
    { f: 294, s: "creak", note: "F3", len: 18, db: -27 },
    { f: 376, s: "creak", note: "D3", len: 24, db: -26 },
    { f: 795, s: "slide", len: 14, db: -34 },
  ], rest_from: 765,
};
