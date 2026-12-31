import { Film, fit } from "../kits/two-inks";

/** It is a match. Ink a is the sender, ink b the inbox. They cross all the time; once, the crossing is a word. */
const F = { font: "gabarito", wght: 800 }, K = { ...F, track: -0.03 };
const V = { swiping: 46, left: 78, spam: 97, right: 120, trusts: 153, one: 183, sends: 217, every: 235, day: 253, swipe: 291, gone: 302, fresh: 342, sending: 351, domains: 368, just: 384, few: 434, aday: 455, more: 497, match: 556, she: 590, hi: 612, brand: 637, sets: 662, start: 717, again: 766, end: 828 };
const G = 440, R = 470, Y = 820;
export const film: Film = {
  id: "268-english-two-inks",
  frames: V.end,
  look: { paper: "#F7F0E1", a: "#EE4F7E", b: "#1E9A66", both: "#1D3339", ...F },
  plates: { b: [{ at: V.brand, x: 46, y: -22, len: 1, curve: "cut" }, { at: V.brand + 14, x: 0, y: 0, len: 7, curve: "snap" }] },
  items: [
    // 1 the inbox looks at everything that passes
    { id: "inbox", ink: "b", kind: "disc", x: 580, y: Y, r: G, show: [0, 530], keys: [
      { at: 70, x: 1090, len: 22 }, { at: V.right - 2, x: 650, r: 460, len: 26 },
      { at: V.one - 11, x: 800, y: 1560, r: G, len: 24 }, { at: V.sends + 26, x: 540, y: Y, r: 450, len: 34, curve: "hand" },
      { at: V.fresh - 10, x: 900, y: 1790, r: 400, len: 24 }, { at: V.more - 6, x: 1060, y: 1080, r: 330, len: 24 }, { at: 514, x: 830, y: Y, r: R, len: 16 }] },
    { ink: "b", kind: "word", say: "inbox", cut: true, on: "inbox", y: 84, size: fit("inbox", 690, 600, K), show: [0, 100] },
    { ink: "b", kind: "word", say: "No,\nthanks.", cut: true, on: "inbox", y: -20, size: 206, show: [V.gone - 2, V.fresh + 10] },
    // 2 left
    { ink: "a", kind: "disc", x: 900, y: 690, r: 170, show: [0, 40], keys: [{ at: 0, x: -200, y: 900, len: 38 }] },
    { id: "first", ink: "a", kind: "disc", x: 1320, y: 960, r: 210, show: [0, 124], keys: [{ at: 14, x: 690, y: 800, len: 26, curve: "soft" }, { at: V.swiping, x: 350, y: Y, r: 280, len: 34 }, { at: 108, x: -420, len: 13, curve: "leave" }] },
    { ink: "a", kind: "word", say: "spam", cut: true, on: "first", y: 62, size: 196, show: [V.left - 4, 124], wipe: { at: V.left - 4, len: 12 } },
    // 3 right
    { id: "second", ink: "a", kind: "disc", x: -460, y: Y, r: 420, show: [V.right - 6, V.every + 1], keys: [{ at: V.right - 4, x: 430, len: 26 }, { at: V.one - 11, x: 400, y: 640, r: 320, len: 22 }, { at: V.sends, x: 540, y: 900, r: 1480, len: 22, curve: "hand" }] },
    { ink: "both", kind: "word", say: "trusted", cut: true, within: "second", x: 520, y: 868, size: fit("trusted", 580, 400, K), show: [V.right + 14, V.one - 8], wipe: { at: V.right + 14, len: 16 } },
    // 4 one, then everyone
    { ink: "a", kind: "word", say: "one\ndomain", cut: true, on: "second", y: -8, size: 172, show: [V.one - 2, V.sends + 8], wipe: { at: V.one - 2, len: 12 } },
    { id: "flood", ink: "a", kind: "disc", x: 540, y: 900, r: 1480, show: [V.every + 1, V.swipe + 20], keys: [{ at: V.swipe, x: -2000, len: 18, curve: "leave" }] },
    ...[-1, 0, 1, 2, 3].map((i, k) => ({ ink: "a" as const, kind: "word" as const, say: "everyone", cut: true, on: "flood", y: -478 + 196 * i, size: fit("everyone", 930, 600, K), show: [V.every - 7 + k * 4, V.swipe + 20] as [number, number], wipe: { at: V.every - 7 + k * 4, len: 13 }, set: i < 0 })),
    { ink: "a", kind: "word", say: "on day one", cut: true, on: "flood", y: 336, size: fit("on day one", 930, 600, K), show: [V.day - 2, V.swipe + 20], wipe: { at: V.day - 2, len: 18 } },
    // 5 new domains: each word lies on a disc of its own
    ...([[215, 500, 190, V.fresh], [610, 760, 220, V.sending], [820, 1020, 170, V.domains]] as const).map(([x, y, r, at], i) => ({
      id: `new${i}`, ink: "a" as const, kind: "disc" as const, x, y, r: 0, show: [at - 8, 531] as [number, number],
      keys: [{ at: at - 8, r, len: 16, curve: "soft" as const }, { at: V.few - 12 + i * 3, x: 150 + i * 170, y: 1080, r: 62, len: 18 },
        { at: V.more - 2 + i * 5, x: [136, 330, 640][i]!, r: [66, 128, 200][i]!, len: 16 }, { at: 512, x: 250, y: Y, r: i === 2 ? R : 100, len: 18 }],
    })),
    { ink: "b", kind: "word", say: "new", align: "l", x: 90, y: 560, size: 236, show: [V.fresh - 2, V.few - 8], wipe: [{ at: V.fresh - 2, len: 12 }, { at: V.few - 16, len: 8, out: true }] },
    { ink: "b", kind: "word", say: "sending", align: "l", x: 90, y: 820, size: 236, show: [V.sending - 2, V.few - 6], wipe: [{ at: V.sending - 2, len: 12 }, { at: V.few - 14, len: 8, out: true }] },
    { ink: "b", kind: "word", say: "domains", align: "l", x: 90, y: 1080, size: 236, show: [V.domains - 2, V.few - 4], wipe: [{ at: V.domains - 2, len: 12 }, { at: V.few - 12, len: 8, out: true }] },
    { ink: "both", kind: "word", say: "just for cold email", align: "l", x: 94, y: 1236, size: 96, show: [V.just - 2, V.few - 2], wipe: [{ at: V.just - 4, len: 14 }, { at: V.few - 10, len: 8, out: true }] },
    // 6 a few, a few more
    { ink: "both", kind: "word", say: "a few", align: "l", x: 90, y: 560, size: 300, show: [V.few - 2, 520], wipe: [{ at: V.few - 2, len: 12 }, { at: 510, len: 9, out: true }] },
    { ink: "both", kind: "word", say: "a day", align: "l", x: 90, y: 800, size: 300, show: [V.aday - 2, V.more], wipe: [{ at: V.aday - 2, len: 12 }, { at: V.more - 9, len: 8, out: true }] },
    { ink: "both", kind: "word", say: "more", align: "l", x: 90, y: 800, size: 300, show: [V.more, 524], wipe: [{ at: V.more, len: 10 }, { at: 513, len: 9, out: true }], set: true },
    // 7 each has half of the word
    { kind: "shared", say: "match", x: 540, y: Y, r: R, size: fit("match", 800, 500, K), show: [530, V.hi - 14], open: 0, keys: [{ at: 531, open: 1, len: 12, curve: "soft" }, { at: V.she - 2, open: 0, len: 12 }],
      keysA: [{ at: 0, x: -290, curve: "cut" }, { at: 539, x: -16, len: 16 }, { at: V.match, x: 0, len: 6, curve: "snap" }], keysB: [{ at: 0, x: 290, curve: "cut" }, { at: 539, x: 16, len: 16 }, { at: V.match, x: 0, len: 6, curve: "snap" }] },
    // 8 the answer
    { id: "two", ink: "both", kind: "disc", x: 540, y: Y, r: R, show: [V.hi - 14, V.brand] },
    { ink: "both", kind: "word", say: "she wrote back:", cut: true, x: 540, y: 690, size: 92, show: [V.hi - 14, V.brand], wipe: { at: V.hi - 14, len: 12 } },
    { ink: "both", kind: "word", say: "hi.", cut: true, x: 540, y: 1010, size: 380, show: [V.hi, V.brand] },
    // 9 in register
    { id: "sender", ink: "a", kind: "disc", x: 540, y: Y, r: R, show: [V.brand, V.end], keys: [{ at: V.brand, x: 300, y: 1440, r: 330, len: 24 }, { at: V.again, x: 540, len: 28, curve: "hand" }] },
    { id: "reader", ink: "b", kind: "disc", x: 540, y: Y, r: R, show: [V.brand, V.end], keys: [{ at: V.brand, x: 780, y: 1440, r: 330, len: 24 }, { at: V.again, x: 540, len: 28, curve: "hand" }, { at: V.end - 18, x: 547, y: 1436, len: 18, curve: "hand" }] },
    { ink: "both", kind: "word", say: "Mailinfra", x: 540, y: 700, size: fit("Mailinfra", 900, 500, K), show: [V.brand + 4, V.start - 2], wipe: { at: V.brand + 4, len: 12 } },
    { ink: "both", kind: "word", say: "sets up the profile.", x: 540, y: 850, size: 100, show: [V.sets - 2, V.start - 2], wipe: { at: V.sets - 2, len: 20 } },
    { ink: "both", kind: "word", say: "Start free", x: 540, y: 560, size: 130, show: [V.start - 2, V.end], wipe: { at: V.start - 2, len: 12 } },
    { ink: "both", kind: "word", say: "mailinfra.co", x: 540, y: 760, size: fit("mailinfra.co", 920, 500, K), show: [V.start + 6, V.end], wipe: { at: V.start + 6, len: 14 } },
    { ink: "both", kind: "word", say: "Pay only when it works.", x: 540, y: 900, size: 80, show: [V.start + 18, V.end], wipe: { at: V.start + 18, len: 16 } },
    { ink: "both", kind: "word", say: "hi.", cut: true, x: 540, y: 1540, size: 290, show: [V.again + 32, V.end], set: true },
  ],
  rest_from: V.start + 34,
  bed: [
    { from: 0, to: 215, chord: ["G2", "D3", "B3"], db: -37 }, { from: 200, to: 300, chord: ["E2", "B2", "G3"], db: -35, fade: 24, fall: 8 }, { from: 340, to: 520, chord: ["C2", "G2", "E3"], db: -38 },
    { from: 556, to: 650, chord: ["G2", "D3", "B3", "G4"], db: -34, fade: 6 }, { from: 634, to: 730, chord: ["C2", "G2", "E3"], db: -37 }, { from: 712, to: V.end, chord: ["G2", "D3", "B3"], db: -37 },
  ],
  sounds: [
    { f: 0, s: "press", note: "G2", db: -20 }, { f: 3, s: "slide", len: 24, db: -25 }, { f: 17, s: "slide", len: 14, db: -28 }, { f: V.swiping, s: "slide", len: 18, db: -24, pan: -0.3 }, { f: V.left - 3, s: "press", note: "D2", db: -20, pan: -0.4 }, { f: 108, s: "slide", len: 12, db: -26, pan: -0.6 },
    { f: V.right, s: "slide", len: 18, db: -24, pan: 0.3 }, { f: 137, s: "press", note: "G2", db: -18 }, { f: V.right + 18, s: "pluck", note: "B4", db: -24 }, { f: V.one - 9, s: "slide", len: 16, db: -28 }, { f: V.one, s: "press", note: "D3", db: -22 },
    { f: V.sends + 2, s: "slide", len: 22, db: -18 }, ...[0, 1, 2, 3, 4].map((k) => ({ f: V.every - 5 + k * 4, s: "press", note: ["E3", "D3", "B2", "G2", "E2"][k]!, db: -22 })), { f: V.day, s: "press", note: "E2", db: -17 },
    { f: V.swipe, s: "peel", len: 18, db: -16, pan: -0.4 }, { f: V.gone + 6, s: "tap", note: "D4", db: -22 }, { f: V.fresh - 8, s: "slide", len: 14, db: -28 },
    { f: V.fresh, s: "press", note: "C3", db: -20 }, { f: V.sending, s: "press", note: "E3", db: -20 }, { f: V.domains, s: "press", note: "G3", db: -20 }, { f: V.just, s: "tick", note: "C5", db: -32 },
    { f: 432, s: "slide", len: 12, db: -30 }, { f: V.few + 4, s: "tap", note: "C4", db: -22 }, { f: V.few + 7, s: "tap", note: "D4", db: -23 }, { f: V.few + 10, s: "tap", note: "E4", db: -24 }, { f: V.more + 6, s: "tap", note: "G4", db: -22 }, { f: V.more + 11, s: "tap", note: "A4", db: -21 },
    { f: 513, s: "slide", len: 18, db: -24 }, { f: 531, s: "peel", len: 12, db: -24 }, { f: 540, s: "slide", len: 16, db: -20 },
    { f: V.match + 1, s: "pin", note: "G4", db: -11 }, { f: V.match + 1, s: "press", note: "G2", db: -13 }, { f: V.match + 2, s: "pluck", note: "G4", db: -20 }, { f: V.match + 4, s: "pluck", note: "B4", db: -21 }, { f: V.match + 6, s: "pluck", note: "D5", db: -21 },
    { f: V.she, s: "slide", len: 11, db: -26 }, { f: V.hi, s: "tap", note: "G4", db: -17 }, { f: V.hi + 1, s: "pluck", note: "D5", db: -24 },
    { f: V.brand, s: "slide", len: 18, db: -24 }, { f: V.brand + 15, s: "pin", note: "E4", db: -16 }, { f: V.brand + 16, s: "press", note: "C2", db: -18 }, { f: V.start, s: "press", note: "G2", db: -22 }, { f: V.start + 9, s: "press", note: "D3", db: -24 },
    { f: V.again + 4, s: "slide", len: 20, db: -26 }, { f: V.again + 26, s: "press", note: "G2", db: -20 }, { f: V.again + 32, s: "tap", note: "G4", db: -18 }, { f: V.again + 33, s: "pluck", note: "D5", db: -24 },
  ],
};
