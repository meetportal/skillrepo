import { Film } from "../kits/word-weight";

/** One push. Frames are word starts of the voice, taken from the waveform. */
const T = { push: 18, takes: 70, list: 142, from: 163, spam: 256, drops: 330, invoices: 410, separate: 456, cold: 511, few: 542, day: 561, main: 602, domain: 613, safely: 632, side: 660, start: 688, free: 701, at: 712, name: 722, pay: 764, works: 809, end: 840 };
const STEEL = "#5F7F94", BEAM = 2320, LEVEL = 2760, W = 432, L = 290, R = 778, X2 = 1150, HIGH = 1600, GROUND = 3050, TOP = -480, POST = HIGH + 100, MIDDLE = 800;
export const film: Film = {
  id: "278-english-word-weight",
  frames: T.end,
  look: { ground: "#B9E3DC", ink: "#221B4B", support: "#221B4B", accent: "#CF4420", paper: "#FFE1B8", font: "archivo", wght: 900, wdth: 78, track: -0.012, air: 8 },
  bodies: [
    { id: "one", say: "ONE", size: 165, wdth: 100, x: 145, on: "edge", acts: [{ at: 2, carry: { x: 378 }, len: 32, curve: "hand", then: "hold" }, { at: 104, gone: true }] },
    { id: "push", say: "PUSH", solid: "box", width: W, wdth: 100, x: 620, on: "edge", color: "accent", weight: 1, grip: 0.12, acts: [{ at: 60, grip: 0.7 }, { at: 206, grip: 0.05 }, { at: 43, fly: { x: R, y: BEAM, turns: 1 }, len: 27 }, { at: 92, rest: { x: R, on: "beam" } }, { at: 162, rest: { x: R, on: "beam" } }, { at: 310, gone: true }] },
    { id: "invoices", say: "INVOICES", solid: "box", width: W, x: L, on: "beam", color: "accent", grip: 0.7, acts: [{ at: 94, rest: { x: L, on: "beam" } }, { at: 166, rest: { on: "beam" } }, { at: 395, grip: 0.1 }, { at: 410, weight: 1.12 }, { at: 440, gone: true }] },
    { id: "reputation", say: "REPUTATION", solid: "box", width: W, x: L, on: "invoices", grip: 0.9, acts: [{ at: 96, rest: { x: L, on: "invoices" } }, { at: 168, rest: { on: "invoices" } }, { at: 296, grip: 0 }, { at: 330, weight: 1.12 }, { at: 440, gone: true }] },
    { id: "list", say: "THE\nWHOLE\nLIST", solid: "box", width: 470, wdth: 78, x: R, y: BEAM - 118 - 500 - 960, weight: 1.3, grip: 0.6, in: 94, acts: [{ at: 168, rest: { x: R, on: "push" } }, { at: 440, gone: true }] },
    // the same words, set apart
    { id: "cold0", say: "COLD EMAIL", solid: "box", width: 780, x: X2, y: POST, set: true, drop: { land: 477, from: 1000 }, acts: [{ at: 490, rest: { x: X2, on: "post" } }, { at: 491, gone: true }] },
    { id: "mon", say: "MON", solid: "box", size: 104, width: 232, x: X2 - 266, on: "cold", color: "accent", weight: 0.5, drop: { land: T.few, from: 900 }, acts: [{ at: 600, rest: { x: X2 - 266, on: "cold" } }] },
    { id: "tue", say: "TUE", solid: "box", size: 104, width: 232, x: X2, on: "cold", color: "accent", weight: 0.5, drop: { land: T.few + 13, from: 900 }, acts: [{ at: 600, rest: { x: X2, on: "cold" } }] },
    { id: "wed", say: "WED", solid: "box", size: 104, width: 232, x: X2 + 266, on: "cold", color: "accent", weight: 0.5, drop: { land: T.few + 26, from: 900 }, acts: [{ at: 600, rest: { x: X2 + 266, on: "cold" } }] },
    { id: "invoices2", say: "INVOICES", solid: "box", width: 560, x: 352, on: "beam", color: "accent", drop: { land: T.domain, from: 1300 }, acts: [{ at: 652, rest: { x: 352, on: "beam" } }] },
    { id: "reputation2", say: "REPUTATION", solid: "box", width: 560, x: 352, on: "invoices2", drop: { land: T.safely - 4, from: 1300 }, acts: [{ at: 654, rest: { x: 352, on: "invoices2" } }] },
    { id: "reply", say: "REPLY", solid: "box", size: 150, x: X2, on: "tue", weight: 0.9, drop: { land: 662, from: 700 } },
    { id: "brand", say: "MAILINFRA", solid: "box", width: 1600, x: MIDDLE, on: "ground", in: 692, acts: [{ at: 692, hold: true }] },
    { id: "again", say: "ONE\nPUSH", set: true, solid: "box", width: 460, wdth: 100, x: MIDDLE - 1900, on: "ground", color: "accent", bounce: 0.42, grip: 0.15, in: 720, acts: [{ at: 793, carry: { x: MIDDLE - 1030 }, len: 20, curve: "lin", then: "free" }] },
  ],
  supports: [
    { kind: "ledge", id: "edge", x: 120, y: TOP, w: 1280, h: 30, acts: [{ at: 104, gone: true }] },
    { kind: "beam", id: "beam", say: "MAIN DOMAIN", solid: "box", width: 936, x: 540, y: BEAM, foot: { kind: "post", on: "brand", w: 40, color: STEEL }, stiff: 1.5, limit: 0.5, calm: 0.6, weight: 5, locked: true,
      acts: [{ at: 69, free: true }, { at: 98, lock: true }, { at: 170, free: true }, { at: 170, limit: 2, len: 8 }, { at: 188, limit: 5, len: 10 }, { at: 217, limit: 26, len: 36 }, { at: 210, stiff: 0.02, len: 10 }, { at: 262, limit: 5, len: 12 }, { at: 294, limit: 21, len: 18 }, { at: 360, limit: 40, len: 36 }, { at: 407, stiff: 0.5, len: 10 }, { at: 455, limit: 0.5, len: 10 }, { at: 540, lock: true }] },
    { kind: "cord", id: "cordL", from: { above: -100 }, body: "list", at: "l", in: 94, line: 13, color: STEEL, acts: [{ at: 95, pay: 960, len: 29 }, { at: 130, cut: true }] },
    { kind: "cord", id: "cordR", from: { above: -100 }, body: "list", at: "r", in: 94, line: 13, color: STEEL, acts: [{ at: 95, pay: 960, len: 29 }, { at: 130, cut: true }] },
    // two grounds with a gap, under the level until it drains; at the end they sink and the brand they hid carries both
    { kind: "pool", id: "old", x: 1034 - 2000, y: LEVEL + 20, w: 4000, color: "ground", in: 440, acts: [{ at: 690, level: GROUND, len: 30 }] },
    { kind: "pool", id: "own", x: 1084 + 2000, y: LEVEL + 20, w: 4000, color: "ground", in: 440, acts: [{ at: 690, level: GROUND, len: 30 }] },
    // the gap is filled before they sink, or the brand would show through it as a bar
    { kind: "pool", id: "gap", x: 1059, y: 5600, w: 74, color: "ground", in: 640, acts: [{ at: 662, level: LEVEL + 20, len: 26 }, { at: 690, level: GROUND, len: 30 }] },
    { kind: "pool", id: "spam", x: 540, y: LEVEL, w: 3000, color: "ink", under: "tint", acts: [{ at: 440, level: LEVEL + 4200, len: 44 }] },
    { kind: "beam", id: "cold", say: "COLD EMAIL", set: true, // the falling word cold0 has been read already
      solid: "box", width: 780, x: X2, y: HIGH, in: 491, stiff: 0.2, limit: 12, calm: 0.75, foot: { kind: "post", on: "brand", w: 40, color: STEEL } },
    { kind: "ledge", id: "post", x: X2, y: LEVEL + 180, w: 40, h: 60, legW: 40, leg: GROUND - 220, color: STEEL, in: 446, acts: [{ at: 446, carry: { y: POST }, len: 24 }] },
    { kind: "floor", id: "ground", y: GROUND, color: "ground", in: 688 },
  ],
  wishes: [{ body: "list", touch: "spam", at: T.spam }, { body: "reputation", touch: "spam", at: T.drops }, { body: "invoices", touch: "spam", at: T.invoices }],
  texts: [
    { say: "SPAM", x: 540, y: LEVEL + 262, size: 290, wdth: 100, in: 0, out: 560, color: "ground", with: "spam", how: "cut", set: true },
    { say: "Start free.", x: MIDDLE - 800, y: GROUND + 300, size: 300, in: T.start + 12, at: [T.start + 12, T.start + 15], align: "l" },
    { say: "mailinfra.co", x: MIDDLE - 800, y: GROUND + 610, size: 300, in: T.name, align: "l" },
    { say: "Pay only when it works.", x: MIDDLE - 800, y: GROUND + 850, size: 150, in: T.pay, align: "l" },
  ],
  lens: [
    { at: 0, v: [395, TOP - 40, 1] },
    { at: 18, v: [590, TOP - 20, 1], len: 22 },
    { at: 41, v: [540, 2380, 1], len: 33, curve: "hand" },
    { at: 82, v: [540, 2140, 0.82], len: 34 },
    { at: 146, v: [560, 2300, 0.9], len: 34 },
    { at: 216, v: [790, 2400, 0.64], len: 32 },
    { at: 272, v: [400, 2440, 0.8], len: 30 },
    { at: 306, v: [240, 2480, 0.66], len: 20 },
    { at: 340, v: [500, 2410, 0.96], len: 32 },
    { at: 392, v: [240, 2480, 0.66], len: 20 },
    { at: 436, v: [806, 2050, 0.64], len: 30 },
    { at: 494, v: [X2, HIGH - 270, 1.2], len: 24 },
    { at: 588, v: [806, 1960, 0.64], len: 28 },
    { at: 690, v: [MIDDLE - 251, GROUND - 90, 0.445], len: 32 },
  ],
  grounds: [["#B9E3DC", 0], ["#FFE1B8", 442]],
  bed: [
    { from: 0, to: 262, chord: ["D2", "A2", "E3"], db: -38, fade: 24 },
    { from: 250, to: 428, chord: ["Bb1", "F2", "D3"], db: -38, fade: 24, fall: 30 },
    { from: 450, to: 700, chord: ["F2", "C3", "A3"], db: -38, fade: 30 },
    { from: 680, to: 840, chord: ["F2", "C3", "E3", "G3"], db: -38, fade: 30 },
  ],
  sounds: [
    { f: 3, s: "slide", len: 30, db: -27 },
    { f: 96, s: "drag", len: 22, db: -38 },
    { f: 130, s: "snap", note: "D4", db: -20 },
    { f: 171, s: "creak", note: "A3", len: 9, db: -29 },
    { f: 189, s: "creak", note: "F3", len: 11, db: -27 },
    { f: 205, s: "creak", note: "D3", len: 26, db: -24 },
    { f: 294, s: "creak", note: "F3", len: 18, db: -27 },
    { f: 364, s: "creak", note: "D3", len: 24, db: -26 },
    { f: 796, s: "slide", len: 14, db: -34 },
  ], rest_from: 765,
};
