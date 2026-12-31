import { Film, fit, layout, startX } from "../kits/two-inks";

/** It is a match. Ink a is the sender, ink b the inbox. They cross all the time; once, the crossing is a word. */
const F = { font: "gabarito", wght: 800 }, K = { ...F, track: -0.012 };
const V = { swiping: 46, left: 78, spam: 97, right: 120, trusts: 153, one: 183, sends: 217, every: 235, day: 253, swipe: 291, gone: 302, fresh: 342, sending: 351, domains: 368, just: 384, few: 434, aday: 455, then: 481, more: 497, match: 556, she: 590, hi: 612, brand: 637, sets: 662, start: 717, again: 764, end: 836 };
const PAY = { size: 112, ...K }, stop = layout("when it works.", PAY), left = startX(stop, 0), dot = stop.glyphs[stop.glyphs.length - 1]!;
const DOT = { x: left + (dot.x0 + dot.x1) / 2, r: (dot.x1 - dot.x0) / 2 }, works = left - startX(layout("when it works", PAY), 0);
const G = 440, R = 470, Y = 820;
export const film: Film = {
  id: "268-english-two-inks",
  frames: V.end,
  look: { paper: "#F7F0E1", a: "#EE4F7E", b: "#1E9A66", both: "#1D3339", ...F, track: -0.012 },
  items: [
    // 1 the inbox looks at everything that passes
    { id: "inbox", ink: "b", kind: "disc", x: 540, y: 610, r: 360, show: [0, 530], keys: [
      { at: 14, x: 551, y: 603, len: 4, curve: "soft" }, { at: 18, x: 540, y: 610, len: 12 }, { at: 34, x: 551, y: 603, len: 4, curve: "soft" }, { at: 38, x: 540, y: 610, len: 12 },
      { at: V.left - 9, x: 705, y: 500, s: 0.86, len: 16, curve: "soft" }, { at: V.right - 2, x: 680, y: Y, s: 1, r: 440, len: 26 },
      { at: V.one - 11, x: 800, y: 1600, r: G, len: 24 }, { at: V.sends + 26, x: 540, y: Y, r: 450, len: 34, curve: "hand" },
      { at: V.fresh - 12, y: 2060, r: 600, len: 22 }, { at: V.few - 12, x: 860, y: 1170, r: R, len: 24 }, { at: 512, x: 830, y: Y, len: 18 }] },
    { ink: "b", kind: "word", say: "inbox", cut: true, on: "inbox", y: 56, size: fit("inbox", 590, 600, K), show: [0, 124], wipe: { at: V.right - 5, len: 8, out: true } },
    { ink: "b", kind: "word", say: "is swiping", cut: true, on: "inbox", y: 184, size: 104, show: [V.swiping - 12, 84], wipe: [{ at: V.swiping - 12, len: 14 }, { at: V.left - 9, len: 7, out: true }] },
    { ink: "b", kind: "word", say: "no,\nthanks.", cut: true, on: "inbox", x: -10, y: -20, size: 206, show: [V.gone - 2, V.fresh + 14] },
    // 2 left
    { ink: "a", kind: "disc", x: 540, y: 1240, r: 120, show: [0, 34], keys: [{ at: 0, y: 1090, len: 9, curve: "soft" }, { at: 14, x: -180, y: 1170, len: 16, curve: "soft" }] },
    { ink: "a", kind: "disc", x: 540, y: 2060, r: 120, show: [18, 54], keys: [{ at: 19, y: 1090, len: 13, curve: "soft" }, { at: 34, x: -180, y: 1170, len: 16, curve: "soft" }] },
    { id: "first", ink: "a", kind: "disc", x: 540, y: 2060, r: 120, show: [44, 124], keys: [{ at: 46, y: 1090, len: 14, curve: "soft" }, { at: V.left - 7, x: 370, y: 1060, len: 14, curve: "soft" }, { at: V.left - 5, r: 290, len: 14, curve: "soft" }, { at: 108, x: -420, len: 12, curve: "leave" }] },
    { ink: "a", kind: "word", say: "spam", cut: true, on: "first", y: 64, size: 206, show: [V.left - 1, 124], wipe: { at: V.left - 1, len: 11 } },
    // 3 right
    { id: "second", ink: "a", kind: "disc", x: -460, y: Y, r: 440, show: [V.right - 6, V.every + 1], keys: [{ at: V.right - 4, x: 400, len: 26 }, { at: V.one - 11, x: 430, y: 640, r: 375, len: 22 }, { at: V.sends, x: 540, y: 900, r: 1480, len: 22, curve: "hand" }] },
    { ink: "both", kind: "word", say: "trusted", cut: true, within: "second", x: 540, y: 864, size: fit("trusted", 470, 400, K), show: [V.right + 14, V.one - 8], wipe: { at: V.right + 14, len: 16 } },
    // 4 one, then everyone
    { ink: "a", kind: "word", say: "one\ndomain", cut: true, on: "second", y: -20, size: 180, show: [V.one - 2, V.sends + 8], wipe: { at: V.one - 2, len: 12 } },
    { id: "flood", ink: "a", kind: "disc", x: 540, y: 900, r: 1480, show: [V.every + 1, V.swipe + 20], keys: [{ at: V.swipe, x: -2000, len: 18, curve: "leave" }] },
    ...[-1, 0, 1, 2, 3].map((i, k) => ({ ink: "a" as const, kind: "word" as const, say: "everyone", cut: true, on: "flood", y: -478 + 196 * i, size: fit("everyone", 930, 600, K), show: [V.every - 7 + k * 4, V.swipe + 20] as [number, number], wipe: { at: V.every - 7 + k * 4, len: 13 }, set: i < 0 })),
    { ink: "a", kind: "word", say: "on day one", cut: true, on: "flood", y: 336, size: fit("on day one", 930, 600, K), show: [V.day - 2, V.swipe + 20], wipe: { at: V.day - 2, len: 18 } },
    // 5 one disc more with each word, and the last word lies across all three
    ...[V.fresh, V.sending, V.domains].map((at, i) => ({
      id: `new${i}`, ink: "a" as const, kind: "disc" as const, x: 245 + 295 * i, y: 880, r: 0, show: [at - (i ? 8 : 1), 531] as [number, number],
      keys: [{ at: at - (i ? 8 : 1), r: 175, len: 14, curve: "soft" as const }, { at: V.few - 12, x: -24, y: 1170, r: i === 1 ? R : 165, len: 24 }, { at: V.then, x: 90, len: 14 }, { at: V.then + 16, x: 210, len: 14 }, { at: 512, x: 250, y: Y, len: 18 }],
    })),
    { ink: "both", kind: "word", say: "new sending", x: 540, y: 620, size: fit("new sending", 900, 400, K), show: [V.fresh - 2, V.few - 4], wipe: [{ at: V.fresh - 2, len: 20 }, { at: V.few - 15, len: 7, out: true }] },
    { ink: "b", kind: "word", say: "domains", x: 540, y: 955, size: fit("domains", 850, 400, K), show: [V.domains - 2, V.few - 2], wipe: [{ at: V.domains - 2, len: 12 }, { at: V.few - 13, len: 7, out: true }] },
    { ink: "both", kind: "word", say: "just for cold email", x: 540, y: 1190, size: 112, show: [V.just - 4, V.few - 1], wipe: [{ at: V.just - 4, len: 14 }, { at: V.few - 10, len: 7, out: true }] },
    // 6 a sliver of overlap, then more: how far they cover each other is how far they trust
    { ink: "both", kind: "word", say: "a few", x: 540, y: 435, size: 226, show: [V.few - 2, 520], wipe: [{ at: V.few - 2, len: 12 }, { at: 510, len: 9, out: true }] },
    { ink: "both", kind: "word", say: "emails a day", x: 540, y: 590, size: fit("emails a day", 780, 300, K), show: [V.few + 9, V.then + 8], last: V.aday + 5, wipe: [{ at: V.few + 9, len: 18 }, { at: V.then, len: 7, out: true }] },
    { ink: "both", kind: "word", say: "more", x: 540, y: 620, size: 226, show: [V.then + 7, 522], wipe: [{ at: V.then + 7, len: 11 }, { at: 512, len: 8, out: true }] },
    // 7 each has half of the word
    { kind: "shared", say: "match", x: 540, y: Y, r: R, size: fit("match", 800, 500, K), show: [530, V.hi - 14], open: 0, keys: [{ at: 531, open: 1, len: 12, curve: "soft" }, { at: V.she - 2, open: 0, len: 12 }],
      keysA: [{ at: 0, x: -290, curve: "cut" }, { at: 539, x: -16, len: 16 }, { at: V.match, x: 0, len: 6, curve: "snap" }], keysB: [{ at: 0, x: 290, curve: "cut" }, { at: 539, x: 16, len: 16 }, { at: V.match, x: 0, len: 6, curve: "snap" }] },
    // 8 the answer
    { id: "two", ink: "both", kind: "disc", x: 540, y: Y, r: R, show: [V.hi - 14, V.brand] },
    { ink: "both", kind: "word", say: "she wrote back:", cut: true, x: 540, y: 640, size: 100, show: [V.hi - 14, V.brand], wipe: [{ at: V.hi - 14, len: 12 }, { at: V.brand - 5, len: 5, out: true }], last: 606 },
    { ink: "both", kind: "word", say: "hi.", cut: true, x: 520, y: 1010, size: 380, show: [V.hi, V.brand] },
    // 9 the plates part, each keeps its "hi."; the name comes into register
    ...(["a", "b"] as const).map((ink, i) => ({ id: ["sender", "reader"][i]!, ink, kind: "disc" as const, x: 540, y: Y, r: R, show: [V.brand, V.end] as [number, number],
      keys: [{ at: V.brand, x: [160, 920][i]!, r: 900, len: 24 }, { at: V.start - 8, x: [100, 980][i]!, len: 44 }, { at: V.again, x: 540, y: 810, r: 512, len: 30 }] })),
    { ink: "both", kind: "word", say: "hi.", cut: true, x: 520, y: 1010, size: 380, show: [V.brand, V.brand + 8], wipe: { at: V.brand - 1, len: 6, out: true, from: "right", curve: "soft" }, set: true },
    { ink: "both", kind: "word", say: "Mailinfra", cut: true, x: 540, y: 810, size: fit("Mailinfra", 830, 500, K), show: [V.brand + 9, V.start - 1], wipe: [{ at: V.brand + 9, len: 10 }, { at: V.start - 9, len: 8, out: true }] },
    { ink: "both", kind: "word", say: "sets up the profile.", cut: true, x: 540, y: 950, size: 98, show: [V.sets - 2, V.start - 1], wipe: [{ at: V.sets - 2, len: 20 }, { at: V.start - 9, len: 8, out: true }] },
    { ink: "both", kind: "word", say: "start free", cut: true, x: 540, y: 590, size: 112, show: [V.start - 1, V.end], wipe: { at: V.start - 1, len: 10 } },
    { ink: "both", kind: "word", say: "mailinfra.co", cut: true, x: 540, y: 800, size: fit("mailinfra.co", 810, 500, K), show: [V.start + 6, V.end], wipe: { at: V.start + 6, len: 13 } },
    // the promise lies on each plate: it can be read when they match
    ...(["a", "b"] as const).flatMap((ink, i) => ["pay only", "when it works"].map((say, k) => ({ ink, kind: "word" as const, say, cut: true, on: ["sender", "reader"][i]!, x: k ? works : 0, y: 150 + k * 112, size: PAY.size, show: [V.again + 2, V.end] as [number, number], wipe: { at: V.again + 2, len: 8 }, set: i > 0 }))),
    { ink: "both", kind: "disc", cut: true, x: 540 + DOT.x, y: 960 + 112 - DOT.r, r: 0, show: [V.end - 18, V.end], keys: [{ at: V.end - 18, r: DOT.r, len: 6, curve: "soft" }] },
  ],
  rest_from: V.start + 40,
  bed: [
    { from: 0, to: 215, chord: ["G2", "D3", "B3"], db: -37 }, { from: 200, to: 300, chord: ["E2", "B2", "G3"], db: -35, fade: 24, fall: 8 }, { from: 340, to: 520, chord: ["C2", "G2", "E3"], db: -38 },
    { from: 556, to: 650, chord: ["G2", "D3", "B3", "G4"], db: -34, fade: 6 }, { from: 634, to: 730, chord: ["C2", "G2", "E3"], db: -37 }, { from: 712, to: V.end, chord: ["G2", "D3", "B3"], db: -37 },
  ],
  sounds: [
    { f: 6, s: "tap", note: "G3", db: -18 }, { f: 14, s: "slide", len: 11, db: -21, pan: -0.5 }, { f: 28, s: "tap", note: "B3", db: -18 }, { f: 34, s: "slide", len: 11, db: -21, pan: -0.5 }, { f: 56, s: "tap", note: "D4", db: -18 },
    { f: V.left - 7, s: "slide", len: 9, db: -20, pan: -0.3 }, { f: V.left - 1, s: "press", note: "D2", db: -17, pan: -0.4 }, { f: 108, s: "slide", len: 12, db: -24, pan: -0.6 },
    { f: V.right, s: "slide", len: 18, db: -24, pan: 0.3 }, { f: 137, s: "press", note: "G2", db: -18 }, { f: V.right + 18, s: "pluck", note: "B4", db: -24 }, { f: V.one - 9, s: "slide", len: 16, db: -28 }, { f: V.one, s: "press", note: "D3", db: -22 },
    { f: V.sends + 2, s: "slide", len: 22, db: -18 }, ...[0, 1, 2, 3, 4].map((k) => ({ f: V.every - 5 + k * 4, s: "press", note: ["E3", "D3", "B2", "G2", "E2"][k]!, db: -22 })), { f: V.day, s: "press", note: "E2", db: -17 },
    { f: V.swipe, s: "peel", len: 18, db: -16, pan: -0.4 }, { f: V.gone + 6, s: "tap", note: "D4", db: -22 }, { f: V.fresh - 8, s: "slide", len: 14, db: -28 },
    { f: V.fresh, s: "press", note: "C3", db: -20 }, { f: V.sending, s: "press", note: "E3", db: -20 }, { f: V.domains, s: "press", note: "G3", db: -20 }, { f: V.just, s: "tick", note: "C5", db: -32 },
    { f: V.few - 11, s: "slide", len: 18, db: -25 }, { f: V.few + 6, s: "press", note: "C3", db: -20 }, { f: V.then + 1, s: "slide", len: 9, db: -28 }, { f: V.then + 9, s: "press", note: "E3", db: -20 }, { f: V.then + 17, s: "slide", len: 9, db: -28 }, { f: V.then + 25, s: "press", note: "G3", db: -20 },
    { f: 513, s: "slide", len: 18, db: -24 }, { f: 531, s: "peel", len: 12, db: -24 }, { f: 540, s: "slide", len: 16, db: -20 },
    { f: V.match + 1, s: "pin", note: "G4", db: -11 }, { f: V.match + 1, s: "press", note: "G2", db: -13 }, { f: V.match + 2, s: "pluck", note: "G4", db: -20 }, { f: V.match + 4, s: "pluck", note: "B4", db: -21 }, { f: V.match + 6, s: "pluck", note: "D5", db: -21 },
    { f: V.she, s: "slide", len: 11, db: -26 }, { f: V.hi, s: "tap", note: "G4", db: -17 }, { f: V.hi + 1, s: "pluck", note: "D5", db: -24 },
    { f: V.brand, s: "slide", len: 18, db: -24 }, { f: V.brand + 18, s: "press", note: "C2", db: -18 }, { f: V.sets + 12, s: "press", note: "G2", db: -21 }, { f: V.start, s: "press", note: "G2", db: -22 }, { f: V.start + 9, s: "press", note: "D3", db: -24 },
    { f: V.start - 7, s: "slide", len: 18, db: -30 }, { f: V.end - 17, s: "tap", note: "G4", db: -15 },
    { f: V.again + 1, s: "slide", len: 24, db: -22 }, { f: V.again + 24, s: "pin", note: "G4", db: -13 }, { f: V.again + 24, s: "press", note: "G2", db: -15 }, { f: V.again + 25, s: "pluck", note: "G4", db: -21 }, { f: V.again + 27, s: "pluck", note: "B4", db: -22 }, { f: V.again + 29, s: "pluck", note: "D5", db: -22 },
  ],
};
