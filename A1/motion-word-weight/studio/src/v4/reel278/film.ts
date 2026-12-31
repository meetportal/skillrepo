import { Film } from "../kits/word-weight";

/** One push. Frames are word starts of the voice, taken from the waveform. */
const T = { push: 18, takes: 70, list: 142, from: 163, spam: 256, drops: 330, too: 422, separate: 456, cold: 511, few: 542, day: 561, main: 602, domain: 613, safely: 632, side: 660, start: 688, free: 701, at: 712, name: 722, pay: 764, works: 809, end: 840 };
const STEEL = "#5F7F94", BEAM = 2320, LEVEL = 2760, W = 432, L = 295, R = 785, X2 = 1160, HIGH = 1600, GROUND = 3050, TOP = -480, POST = HIGH + 100, MIDDLE = 850;
export const film: Film = {
  id: "278-english-word-weight",
  frames: T.end,
  look: { ground: "#B9E3DC", ink: "#221B4B", support: "#221B4B", accent: "#CF4420", paper: "#FFE1B8", font: "archivo", wght: 900, wdth: 78, track: -0.012, air: 8 },
  bodies: [
    { id: "one", say: "ONE", size: 165, wdth: 100, x: 145, on: "edge", acts: [{ at: 2, carry: { x: 378 }, len: 32, curve: "hand", then: "hold" }, { at: 104, gone: true }] },
    { id: "push", say: "PUSH", solid: "box", width: W, wdth: 100, x: 620, on: "edge", color: "accent", weight: 1, grip: 0.12, acts: [{ at: 60, grip: 0.7 }, { at: 206, grip: 0.05 }, { at: 43, fly: { x: R, y: BEAM, turns: 1 }, len: 27 }, { at: 92, rest: { x: R, on: "beam" } }, { at: 162, rest: { x: R, on: "beam" } }, { at: 310, gone: true }] },
    { id: "invoices", say: "INVOICES", solid: "box", width: W, x: L, on: "beam", color: "accent", grip: 0.7, acts: [{ at: 94, rest: { x: L, on: "beam" } }, { at: 166, rest: { on: "beam" } }, { at: 407, grip: 0.1 }, { at: 440, gone: true }] },
    { id: "reputation", say: "REPUTATION", solid: "box", width: W, x: L, on: "invoices", grip: 0.9, acts: [{ at: 96, rest: { x: L, on: "invoices" } }, { at: 168, rest: { on: "invoices" } }, { at: 296, grip: 0 }, { at: 440, gone: true }] },
    { id: "list", say: "THE\nWHOLE\nLIST", solid: "box", width: W, wdth: 78, x: R, y: BEAM - 118 - 500 - 960, weight: 1.6, grip: 0.5, in: 84, acts: [{ at: 164, rest: { x: R, on: "push" } }, { at: 292, gone: true }] },
    // the same words, set apart
    { id: "cold0", say: "COLD EMAIL", solid: "box", width: 780, x: X2, y: POST, set: true, drop: { land: T.cold, from: 1000 }, acts: [{ at: 527, rest: { x: X2, on: "post" } }, { at: 528, gone: true }] },
    { id: "mon", say: "MON", solid: "box", size: 104, width: 232, x: X2 - 266, on: "cold", color: "accent", weight: 0.5, drop: { land: T.few, from: 900 }, acts: [{ at: 600, rest: { x: X2 - 266, on: "cold" } }] },
    { id: "tue", say: "TUE", solid: "box", size: 104, width: 232, x: X2, on: "cold", color: "accent", weight: 0.5, drop: { land: T.few + 13, from: 900 }, acts: [{ at: 600, rest: { x: X2, on: "cold" } }] },
    { id: "wed", say: "WED", solid: "box", size: 104, width: 232, x: X2 + 266, on: "cold", color: "accent", weight: 0.5, drop: { land: T.few + 26, from: 900 }, acts: [{ at: 600, rest: { x: X2 + 266, on: "cold" } }] },
    { id: "invoices2", say: "INVOICES", solid: "box", width: W, x: 540, on: "beam", color: "accent", drop: { land: T.domain, from: 1300 }, acts: [{ at: 652, rest: { x: 540, on: "beam" } }] },
    { id: "reputation2", say: "REPUTATION", solid: "box", width: W, x: 540, on: "invoices2", drop: { land: T.safely - 4, from: 1300 }, acts: [{ at: 654, rest: { x: 540, on: "invoices2" } }] },
    { id: "reply", say: "REPLY", solid: "box", size: 150, x: X2, on: "tue", weight: 0.3, drop: { land: 668, from: 700 } },
    { id: "brand", say: "MAILINFRA", solid: "box", width: 1600, x: MIDDLE, on: "ground", in: 470, acts: [{ at: 480, hold: true }] },
    { id: "again", say: "ONE\nPUSH", solid: "box", width: 400, wdth: 100, x: MIDDLE - 1900, on: "ground", color: "accent", bounce: 0.12, in: 470, acts: [{ at: 789, carry: { x: MIDDLE - 1000 }, len: 20, curve: "lin", then: "free" }] },
  ],
  supports: [
    { kind: "ledge", id: "edge", x: 120, y: TOP, w: 1280, h: 30, acts: [{ at: 104, gone: true }] },
    { kind: "beam", id: "beam", say: "MAIN DOMAIN", solid: "box", width: 936, x: 540, y: BEAM, foot: { kind: "post", on: "brand", w: 40, color: STEEL }, stiff: 1.5, limit: 0.5, calm: 0.6, weight: 5, locked: true,
      acts: [{ at: 69, free: true }, { at: 170, limit: 3.5, len: 16 }, { at: 217, limit: 26, len: 36 }, { at: 210, stiff: 0.02, len: 10 }, { at: 262, limit: 5, len: 12 }, { at: 294, limit: 21, len: 18 }, { at: 372, limit: 40, len: 36 }, { at: 418, stiff: 0.5, len: 10 }, { at: 455, limit: 1, len: 10 }] },
    { kind: "cord", id: "cordL", from: { above: -100 }, body: "list", at: "l", in: 84, line: 7, acts: [{ at: 86, pay: 960, len: 30 }, { at: 130, cut: true }] },
    { kind: "cord", id: "cordR", from: { above: -100 }, body: "list", at: "r", in: 84, line: 7, acts: [{ at: 86, pay: 960, len: 30 }, { at: 130, cut: true }] },
    { kind: "pool", id: "spam", x: 540, y: LEVEL, w: 3000, color: "ink", acts: [{ at: 690, level: LEVEL + 2600, len: 40 }] },
    { kind: "beam", id: "cold", say: "COLD EMAIL", set: true, // the falling word cold0 has been read already
      solid: "box", width: 780, x: X2, y: HIGH, in: 528, stiff: 1.2, limit: 12, calm: 0.7, foot: { kind: "post", on: "brand", w: 40, color: STEEL } },
    { kind: "ledge", id: "post", x: X2, y: LEVEL + 40, w: 40, h: 60, legW: 40, leg: GROUND - 220, color: STEEL, acts: [{ at: 458, carry: { y: POST }, len: 30 }] },
    { kind: "floor", id: "ground", y: GROUND, color: "ground" },
  ],
  wishes: [{ body: "list", touch: "spam", at: T.spam }, { body: "reputation", touch: "spam", at: T.drops }, { body: "invoices", touch: "spam", at: T.too }],
  texts: [
    { say: "SPAM", x: 540, y: LEVEL + 320, size: 290, wdth: 100, in: 0, out: 716, color: "ground", with: "spam", how: "cut", set: true },
    { say: "Start free.", x: MIDDLE - 800, y: GROUND + 250, size: 240, in: T.start + 14, at: [T.start + 14, T.start + 17], align: "l" },
    { say: "mailinfra.co", x: MIDDLE - 800, y: GROUND + 500, size: 240, in: T.name, align: "l" },
    { say: "Pay only when it works.", x: MIDDLE - 800, y: GROUND + 700, size: 135, in: T.pay, align: "l" },
  ],
  lens: [
    { at: 0, v: [420, TOP - 40, 1.12] },
    { at: 18, v: [590, TOP - 20, 1.06], len: 22 },
    { at: 41, v: [540, 2250, 1], len: 33, curve: "hand" },
    { at: 82, v: [540, 2010, 0.86], len: 34 },
    { at: 146, v: [540, 2130, 1], len: 34 },
    { at: 216, v: [790, 2400, 0.64], len: 32 },
    { at: 272, v: [260, 2440, 0.66], len: 30 },
    { at: 344, v: [430, 2300, 0.96], len: 34 },
    { at: 398, v: [260, 2440, 0.66], len: 22 },
    { at: 446, v: [MIDDLE, 2050, 0.63], len: 30 },
    { at: 526, v: [X2, HIGH - 270, 1.2], len: 22 },
    { at: 588, v: [MIDDLE, 1990, 0.66], len: 28 },
    { at: 690, v: [MIDDLE - 200, GROUND - 170, 0.46], len: 32 },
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
    { f: 87, s: "drag", len: 22, db: -38 },
    { f: 130, s: "snap", note: "D4", db: -20 },
    { f: 171, s: "creak", note: "A3", len: 14, db: -28 },
    { f: 205, s: "creak", note: "D3", len: 26, db: -24 },
    { f: 294, s: "creak", note: "F3", len: 18, db: -27 },
    { f: 376, s: "creak", note: "D3", len: 24, db: -26 },
    { f: 795, s: "slide", len: 14, db: -34 },
  ], rest_from: 765,
};
