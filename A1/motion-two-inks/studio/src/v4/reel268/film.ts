import { Film, fit } from "../kits/two-inks";

/** It is a match. Ink a is the sender, ink b the inbox. They cross all the time; once, the crossing is a word. */
const F = { font: "gabarito", wght: 800 }, K = { ...F, track: -0.03 };
const V = { swiping: 46, left: 78, spam: 97, right: 120, trusts: 153, one: 183, sends: 217, every: 235, day: 253, swipe: 291, gone: 302, fresh: 342, sending: 351, domains: 368, just: 384, few: 434, aday: 455, then: 481, more: 497, match: 556, she: 590, hi: 612, brand: 637, sets: 662, start: 717, again: 788, end: 828 };
const G = 440, R = 470, Y = 820;
export const film: Film = {
  id: "268-english-two-inks",
  frames: V.end,
  look: { paper: "#F7F0E1", a: "#EE4F7E", b: "#1E9A66", both: "#1D3339", ...F },
  plates: { b: [{ at: V.brand + 7, x: 46, y: -22, len: 1, curve: "cut" }, { at: V.brand + 19, x: 0, y: 0, len: 7, curve: "snap" }] },
  items: [
    // 1 the inbox looks at everything that passes
    { id: "inbox", ink: "b", kind: "disc", x: 580, y: Y, r: G, show: [0, 530], keys: [
      { at: V.left - 5, x: 1100, len: 16, curve: "soft" }, { at: V.right - 2, x: 680, r: 440, len: 26 },
      { at: V.one - 11, x: 800, y: 1600, r: G, len: 24 }, { at: V.sends + 26, x: 540, y: Y, r: 450, len: 34, curve: "hand" },
      { at: V.fresh - 10, x: 900, y: 1790, r: 400, len: 24 }, { at: V.then + 14, x: 960, y: 1650, len: 26 }, { at: 514, x: 830, y: Y, r: R, len: 16 }] },
    { ink: "b", kind: "word", say: "inbox", cut: true, on: "inbox", y: 84, size: fit("inbox", 690, 600, K), show: [0, 120], wipe: { at: 108, len: 9, out: true, from: "right" } },
    { ink: "b", kind: "word", say: "No,\nthanks.", cut: true, on: "inbox", y: -20, size: 206, show: [V.gone - 2, V.fresh + 10] },
    // 2 left
    { ink: "a", kind: "disc", x: 930, y: 700, r: 190, show: [0, 26], keys: [{ at: 0, x: 600, y: 800, len: 9, curve: "soft" }, { at: 12, x: -240, len: 11, curve: "leave" }] },
    { ink: "a", kind: "disc", x: 1300, y: 980, r: 190, show: [12, 50], keys: [{ at: 14, x: 560, y: 830, len: 14, curve: "soft" }, { at: 33, x: -240, len: 11, curve: "leave" }] },
    { id: "first", ink: "a", kind: "disc", x: 1300, y: 760, r: 230, show: [36, 124], keys: [{ at: 38, x: 640, y: Y, len: 16, curve: "soft" }, { at: V.left - 7, x: 345, r: 275, len: 13, curve: "soft" }, { at: 108, x: -420, len: 12, curve: "leave" }] },
    { ink: "a", kind: "word", say: "spam", cut: true, on: "first", y: 60, size: 190, show: [V.left - 1, 124], wipe: { at: V.left - 1, len: 11 } },
    // 3 right
    { id: "second", ink: "a", kind: "disc", x: -460, y: Y, r: 440, show: [V.right - 6, V.every + 1], keys: [{ at: V.right - 4, x: 400, len: 26 }, { at: V.one - 11, x: 430, y: 640, r: 375, len: 22 }, { at: V.sends, x: 540, y: 900, r: 1480, len: 22, curve: "hand" }] },
    { ink: "both", kind: "word", say: "trusted", cut: true, within: "second", x: 540, y: 864, size: fit("trusted", 500, 400, K), show: [V.right + 14, V.one - 8], wipe: { at: V.right + 14, len: 16 } },
    // 4 one, then everyone
    { ink: "a", kind: "word", say: "one\ndomain", cut: true, on: "second", y: -8, size: 184, show: [V.one - 2, V.sends + 8], wipe: { at: V.one - 2, len: 12 } },
    { id: "flood", ink: "a", kind: "disc", x: 540, y: 900, r: 1480, show: [V.every + 1, V.swipe + 20], keys: [{ at: V.swipe, x: -2000, len: 18, curve: "leave" }] },
    ...[-1, 0, 1, 2, 3].map((i, k) => ({ ink: "a" as const, kind: "word" as const, say: "everyone", cut: true, on: "flood", y: -478 + 196 * i, size: fit("everyone", 930, 600, K), show: [V.every - 7 + k * 4, V.swipe + 20] as [number, number], wipe: { at: V.every - 7 + k * 4, len: 13 }, set: i < 0 })),
    { ink: "a", kind: "word", say: "on day one", cut: true, on: "flood", y: 336, size: fit("on day one", 930, 600, K), show: [V.day - 2, V.swipe + 20], wipe: { at: V.day - 2, len: 18 } },
    // 5 three new domains, all alike: each word starts on its own disc
    ...[V.fresh, V.sending, V.domains].map((at, i) => ({
      id: `new${i}`, ink: "a" as const, kind: "disc" as const, x: 210, y: 440 + 280 * i, r: 0, show: [at - 8, 531] as [number, number],
      keys: [{ at: at - 8, r: 140, len: 14, curve: "soft" as const }, { at: V.few - 12 + (2 - i) * 3, x: 160 + i * 200, y: 1090, r: 80, len: 18 },
        { at: V.then + i * 9, x: [170, 430, 790][i]!, r: [100, 160, 240][i]!, len: 14 }, { at: 512, x: 250, y: Y, r: i === 2 ? R : 100, len: 18 }],
    })),
    ...["new", "sending", "domains"].map((say, i) => ({ ink: "b" as const, kind: "word" as const, say, align: "l" as const, x: 96, y: 502 + 280 * i, size: 232, show: [[V.fresh, V.sending, V.domains][i]! - 2, V.few - 4] as [number, number], wipe: [{ at: [V.fresh, V.sending, V.domains][i]! - 2, len: 12 }, { at: V.few - 16 + i * 2, len: 8, out: true }] })),
    { ink: "both", kind: "word", say: "just for cold email", align: "l", x: 94, y: 1240, size: 100, show: [V.just - 4, V.few - 1], wipe: [{ at: V.just - 4, len: 14 }, { at: V.few - 10, len: 8, out: true }] },
    // 6 a few, a few more; the inbox comes nearer with each step
    { ink: "both", kind: "word", say: "a few", align: "l", x: 90, y: 540, size: 320, show: [V.few - 2, 522], wipe: [{ at: V.few - 2, len: 12 }, { at: 512, len: 9, out: true }] },
    { ink: "both", kind: "word", say: "a day", align: "l", x: 90, y: 810, size: 320, show: [V.aday - 2, V.then + 8], wipe: [{ at: V.aday - 2, len: 12 }, { at: V.then, len: 7, out: true }] },
    { ink: "both", kind: "word", say: "more", align: "l", x: 90, y: 810, size: 320, show: [V.then + 8, 524], wipe: [{ at: V.then + 8, len: 12 }, { at: 515, len: 9, out: true }] },
    // 7 each has half of the word
    { kind: "shared", say: "match", x: 540, y: Y, r: R, size: fit("match", 800, 500, K), show: [530, V.hi - 14], open: 0, keys: [{ at: 531, open: 1, len: 12, curve: "soft" }, { at: V.she - 2, open: 0, len: 12 }],
      keysA: [{ at: 0, x: -290, curve: "cut" }, { at: 539, x: -16, len: 16 }, { at: V.match, x: 0, len: 6, curve: "snap" }], keysB: [{ at: 0, x: 290, curve: "cut" }, { at: 539, x: 16, len: 16 }, { at: V.match, x: 0, len: 6, curve: "snap" }] },
    // 8 the answer
    { id: "two", ink: "both", kind: "disc", x: 540, y: Y, r: R, show: [V.hi - 14, V.brand] },
    { ink: "both", kind: "word", say: "she wrote back:", cut: true, x: 540, y: 640, size: 96, show: [V.hi - 14, V.brand], wipe: [{ at: V.hi - 14, len: 12 }, { at: V.brand - 5, len: 5, out: true }], last: 606 },
    { ink: "both", kind: "word", say: "hi.", cut: true, x: 540, y: 980, size: 380, show: [V.hi, V.brand] },
    // 9 the plates part, each keeps its "hi."; the name comes into register
    { id: "sender", ink: "a", kind: "disc", x: 540, y: Y, r: R, show: [V.brand, V.sets], keys: [{ at: V.brand, x: -520, y: 1240, len: 22 }] },
    { id: "reader", ink: "b", kind: "disc", x: 540, y: Y, r: R, show: [V.brand, V.sets], keys: [{ at: V.brand, x: 1600, y: 1240, len: 22 }] },
    { ink: "a", kind: "word", say: "hi.", cut: true, on: "sender", y: 160, size: 380, show: [V.brand, V.sets], set: true },
    { ink: "b", kind: "word", say: "hi.", cut: true, on: "reader", y: 160, size: 380, show: [V.brand, V.sets], set: true },
    { ink: "both", kind: "word", say: "Mailinfra", x: 540, y: 780, size: fit("Mailinfra", 920, 500, K), show: [V.brand + 8, V.start - 1], wipe: [{ at: V.brand + 8, len: 10 }, { at: V.start - 9, len: 8, out: true }] },
    { ink: "both", kind: "word", say: "sets up the profile.", x: 540, y: 930, size: fit("sets up the profile.", 880, 200, K), show: [V.sets - 2, V.start - 1], wipe: [{ at: V.sets - 2, len: 20 }, { at: V.start - 9, len: 8, out: true }] },
    // the same three small discs become one of the right size, next to an inbox
    ...[0, 1, 2].map((i) => ({ id: `part${i}`, ink: "a" as const, kind: "disc" as const, x: -140, y: 1500, r: 80, show: [V.sets - 6, V.end] as [number, number],
      keys: [{ at: V.sets - 6 + (2 - i) * 4, x: 150 + i * 150, len: 14, curve: "soft" as const }, { at: V.sets + 22, x: 300, r: i === 1 ? 225 : 80, len: 14 }, { at: V.again, x: 540, r: i === 1 ? 320 : 80, len: 28, curve: "hand" as const }] })),
    { id: "box", ink: "b", kind: "disc", x: 1400, y: 1500, r: 225, show: [V.sets - 6, V.end], keys: [{ at: V.sets - 4, x: 780, len: 22 }, { at: V.again, x: 540, r: 320, len: 28, curve: "hand" }] },
    { ink: "both", kind: "word", say: "hi.", cut: true, within: ["part1", "box"], x: 540, y: 1600, size: 270, show: [V.again, V.end], set: true },
    { ink: "both", kind: "word", say: "Start free", align: "l", x: 78, y: 490, size: 124, show: [V.start - 1, V.end], wipe: { at: V.start - 1, len: 11 } },
    { ink: "both", kind: "word", say: "mailinfra.co", align: "l", x: 78, y: 680, size: fit("mailinfra.co", 924, 500, K), show: [V.start + 7, V.end], wipe: { at: V.start + 7, len: 12 } },
    { ink: "both", kind: "word", say: "Pay only\nwhen it works.", align: "l", x: 78, y: 850, size: 124, lead: 0.98, show: [V.start + 16, V.end], wipe: { at: V.start + 16, len: 14 } },
  ],
  rest_from: V.start + 34,
  bed: [
    { from: 0, to: 215, chord: ["G2", "D3", "B3"], db: -37 }, { from: 200, to: 300, chord: ["E2", "B2", "G3"], db: -35, fade: 24, fall: 8 }, { from: 340, to: 520, chord: ["C2", "G2", "E3"], db: -38 },
    { from: 556, to: 650, chord: ["G2", "D3", "B3", "G4"], db: -34, fade: 6 }, { from: 634, to: 730, chord: ["C2", "G2", "E3"], db: -37 }, { from: 712, to: V.end, chord: ["G2", "D3", "B3"], db: -37 },
  ],
  sounds: [
    { f: 1, s: "press", note: "G2", db: -20 }, { f: 13, s: "slide", len: 9, db: -22, pan: -0.4 }, { f: 23, s: "press", note: "B2", db: -23 }, { f: 34, s: "slide", len: 9, db: -22, pan: -0.4 }, { f: 47, s: "press", note: "D3", db: -23 },
    { f: V.left - 7, s: "slide", len: 9, db: -20, pan: -0.3 }, { f: V.left - 1, s: "press", note: "D2", db: -17, pan: -0.4 }, { f: 108, s: "slide", len: 12, db: -24, pan: -0.6 },
    { f: V.right, s: "slide", len: 18, db: -24, pan: 0.3 }, { f: 137, s: "press", note: "G2", db: -18 }, { f: V.right + 18, s: "pluck", note: "B4", db: -24 }, { f: V.one - 9, s: "slide", len: 16, db: -28 }, { f: V.one, s: "press", note: "D3", db: -22 },
    { f: V.sends + 2, s: "slide", len: 22, db: -18 }, ...[0, 1, 2, 3, 4].map((k) => ({ f: V.every - 5 + k * 4, s: "press", note: ["E3", "D3", "B2", "G2", "E2"][k]!, db: -22 })), { f: V.day, s: "press", note: "E2", db: -17 },
    { f: V.swipe, s: "peel", len: 18, db: -16, pan: -0.4 }, { f: V.gone + 6, s: "tap", note: "D4", db: -22 }, { f: V.fresh - 8, s: "slide", len: 14, db: -28 },
    { f: V.fresh, s: "press", note: "C3", db: -20 }, { f: V.sending, s: "press", note: "E3", db: -20 }, { f: V.domains, s: "press", note: "G3", db: -20 }, { f: V.just, s: "tick", note: "C5", db: -32 },
    { f: 432, s: "slide", len: 12, db: -30 }, { f: V.few + 4, s: "tap", note: "C4", db: -22 }, { f: V.few + 7, s: "tap", note: "D4", db: -23 }, { f: V.few + 10, s: "tap", note: "E4", db: -24 }, { f: V.then + 5, s: "press", note: "C3", db: -22 }, { f: V.then + 14, s: "press", note: "E3", db: -20 }, { f: V.then + 23, s: "press", note: "G3", db: -18 },
    { f: 513, s: "slide", len: 18, db: -24 }, { f: 531, s: "peel", len: 12, db: -24 }, { f: 540, s: "slide", len: 16, db: -20 },
    { f: V.match + 1, s: "pin", note: "G4", db: -11 }, { f: V.match + 1, s: "press", note: "G2", db: -13 }, { f: V.match + 2, s: "pluck", note: "G4", db: -20 }, { f: V.match + 4, s: "pluck", note: "B4", db: -21 }, { f: V.match + 6, s: "pluck", note: "D5", db: -21 },
    { f: V.she, s: "slide", len: 11, db: -26 }, { f: V.hi, s: "tap", note: "G4", db: -17 }, { f: V.hi + 1, s: "pluck", note: "D5", db: -24 },
    { f: V.brand, s: "slide", len: 18, db: -24 }, { f: V.brand + 20, s: "pin", note: "E4", db: -16 }, { f: V.brand + 21, s: "press", note: "C2", db: -18 }, { f: V.sets + 2, s: "tap", note: "C4", db: -24 }, { f: V.sets + 6, s: "tap", note: "D4", db: -24 }, { f: V.sets + 10, s: "tap", note: "E4", db: -24 }, { f: V.sets + 30, s: "press", note: "G2", db: -19 }, { f: V.start, s: "press", note: "G2", db: -22 }, { f: V.start + 9, s: "press", note: "D3", db: -24 },
    { f: V.again + 4, s: "slide", len: 20, db: -26 }, { f: V.again + 26, s: "press", note: "G2", db: -20 }, { f: V.again + 25, s: "pin", note: "G4", db: -18 }, { f: V.again + 27, s: "pluck", note: "D5", db: -22 },
  ],
};
