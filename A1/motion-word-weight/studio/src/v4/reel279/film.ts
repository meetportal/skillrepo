import { Film } from "../kits/word-weight";

/** Pakda, pakda, gir gaya. Frames are word starts of the voice, taken from the waveform. */
export const T = { domain: 12, poori: 48, list: 59, saath: 82, pakda: 111, pakda2: 146, gir: 181, spam: 223, invoice: 288, le: 308, alag: 343, sending: 355, domains: 366, har: 399, apni: 413, baari: 427, main: 454, haath: 490, lagao: 515, ab: 532, got: 572, reply: 595, name: 661, free: 704, start: 720, paise: 747, jab: 778, end: 840 };
const OLIVE = "#2E3216", LILAC = "#DCCFFA", VIOLET = "#A48EE0", DEEP = "#7458C8", TANGERINE = "#FF7F45", RUST = "#C93A0C", CREAM = "#FFF4DF";
/** first load: four words on one cord */
const W = 860, G0 = 1240, GAP = 92, X1 = 1150;
/** the pan and the ledge beside it */
const PAN = 1900, SHELF = 900;
/** the light half stands on the dark one */
const E = -800, XM = 2560, XR = 3800, B = E - 2860, COL = 335, UP = 334;
const cols = [X1 - COL, X1, X1 + COL], ups = [386, 407, T.baari], high = [560, 370, 180], tugs = [T.alag, T.sending, T.domains];
/** what hangs under the name, one below the other: baselines */
const FREE = B + 480, PAISE = B + 800, URL = B + 1010;
const hang = (id: string, a: string, b: string, at: number, pay: number, len: number, slack = 0): Film["supports"] => [-1, 1].map((side) => ({ kind: "cord", id: `${id}${side}`, from: { body: a, at: 300 * side }, body: b, at: 300 * side, in: at, color: OLIVE, line: 7, slack, acts: [{ at, pay, len }] }));

export const film: Film = {
  id: "279-hinglish-word-weight",
  frames: T.end,
  gravity: 6,
  look: { ground: OLIVE, ink: LILAC, support: LILAC, accent: TANGERINE, paper: CREAM, font: "rubik", wght: 900, track: -0.025 },
  bodies: [
    // everything on one cord
    { id: "saath", say: "EK SAATH", solid: "box", width: W, x: 540, on: "start" },
    { id: "list", say: "LIST", solid: "box", width: W, x: 540, on: "saath", color: VIOLET },
    { id: "poori", say: "POORI", solid: "box", width: W, x: 540, on: "list" },
    { id: "dom", say: "EK DOMAIN", solid: "box", width: W, x: 540, on: "poori", color: "accent", weight: 1.6 },
    { id: "invoice", say: "INVOICE", solid: "box", width: 540, x: 2130, on: "shelf", color: "paper", grip: 0.2, acts: [{ at: 303, spin: -0.8, vary: 4 }, { at: 331, hold: true }] },
    // each on its own cord
    ...cols.flatMap((x, i): Film["bodies"] => [
      { id: `few${i}`, say: "MAIL", solid: "box", width: 280, x, on: "earth", in: UP, color: DEEP, weight: 0.4, set: i > 0 },
      { id: `own${i}`, say: "ALAG\nDOMAIN", solid: "box", width: 280, gap: 18, x, on: `few${i}`, in: UP, color: OLIVE, weight: 0.8, set: i > 0 },
    ]),
    // hands off
    { id: "main", say: "MAIN\nDOMAIN", solid: "box", width: W, x: XM, on: "earth", in: UP, color: RUST, weight: 3 },
    { id: "invoice2", say: "INVOICE", solid: "box", width: 600, x: XM, on: "main", in: UP, color: OLIVE },
    { id: "knot", disc: 26, x: XM, y: E - 1700, in: UP, color: OLIVE, layer: 2, sound: false },
    { id: "knot2", disc: 26, x: XR, y: E - 1250, in: UP, color: OLIVE, layer: 2, sound: false, acts: [{ at: 571, gone: true }] },
    { id: "reply", say: "REPLY", solid: "box", width: W, x: XR, y: E + 930, color: RUST, in: 556, weight: 0.6, acts: [{ at: 676, gone: true }] },
    // hoisted, one after the other
    { id: "free", say: "FREE MEIN\nSTART KARO", solid: "box", width: W, gap: 26, x: XR, y: FREE + 1200, in: 680, color: RUST, weight: 0.5 },
    { id: "paise", say: "PAISE TAB,\nJAB KAAM KARE", solid: "box", width: W, gap: 26, x: XR, y: PAISE + 1200, in: 728, color: OLIVE, weight: 0.4 },
    { id: "url", say: "mailinfra.co", width: 640, solid: "box", x: XR, y: URL + 1200, in: 754, color: DEEP, weight: 0.3 },
  ],
  supports: [
    { kind: "ledge", id: "start", x: 540, y: G0, w: 1300, h: 1000, color: "#434A20", acts: [{ at: 88, carry: { y: G0 + 1700 }, len: 34, curve: "hand" }, { at: 124, gone: true }] },
    { kind: "cord", id: "one", from: { above: -1500 }, body: "dom", line: 9, acts: [
      { at: 3, pay: -GAP, len: 26 }, { at: 46, pay: -GAP, len: 12 }, { at: 59, pay: -GAP, len: 16 }, { at: 78, pay: -470, len: 76 },
      { at: 90, carry: { x: X1 - 40 }, len: 82, curve: "hand" }, { at: T.gir + 1, cut: true }] },
    ...([["dom", "poori"], ["poori", "list"], ["list", "saath"]] as const).map(([a, b], i): Film["supports"][number] => ({ kind: "cord", id: `l${i}`, from: { body: a }, body: b, line: 9, slack: GAP, acts: [{ at: 216, cut: true }] })),
    { kind: "cord", id: "tow", from: { body: "dom", at: "r" }, body: "invoice", at: "l", line: 10, length: 1640, acts: [{ at: 266, pay: -480, len: 30 }, { at: 303, cut: true }] },
    { kind: "ledge", id: "shelf", x: 2450, y: SHELF, w: 1180, h: 26 },
    { kind: "bowl", id: "pan", x: X1, y: PAN, w: 1320, h: 700, line: 20, in: 196, acts: [{ at: 268, carry: { y: PAN + 380 }, len: 44, curve: "hand" }] },
    { kind: "ledge", id: "earth", x: X1, y: E, w: 4000, h: 2450, color: OLIVE, in: UP - 1 },
    ...cols.map((_, i): Film["supports"][number] => ({ kind: "cord", id: `c${i}`, from: { above: E - 2200 }, body: `own${i}`, in: UP, color: OLIVE, line: 7, acts: [{ at: tugs[i]!, pay: -12, len: 6 }, { at: ups[i]!, pay: -high[i]!, len: 26 }] })),
    ...cols.map((_, i): Film["supports"][number] => ({ kind: "cord", id: `k${i}`, from: { body: `own${i}` }, body: `few${i}`, in: UP, color: OLIVE, line: 7, slack: 70 })),
    { kind: "cord", id: "hand", from: { above: E - 3200 }, body: "knot", in: UP, color: OLIVE, line: 7, acts: [{ at: 446, pay: 1110, len: 30 }, { at: T.haath, pay: -90, len: 7 }, { at: 510, pay: -900, len: 24 }] },
    { kind: "cord", id: "hand2", from: { above: E - 3200 }, body: "knot2", in: UP, color: OLIVE, line: 7, acts: [{ at: 524, pay: 2030, len: 46 }, { at: 570, cut: true }] },
    { kind: "beam", id: "brand", say: "MAILINFRA", solid: "box", width: W, x: XR, y: B, in: UP, color: OLIVE, limit: 3, stiff: 4, calm: 0.5, weight: 2 },
    { kind: "cord", id: "topL", from: { above: B - 1600 }, body: "brand", at: -300, in: UP, color: OLIVE, line: 7 },
    { kind: "cord", id: "topR", from: { above: B - 1600 }, body: "brand", at: 300, in: UP, color: OLIVE, line: 7 },
    { kind: "cord", id: "pull", from: { body: "brand" }, body: "reply", in: 556, color: OLIVE, line: 7, acts: [{ at: 565, pay: -1200, len: 32 }, { at: 675, cut: true }] },
    ...hang("f", "brand", "free", 680, -1200, 34),
    ...hang("p", "free", "paise", 728, -1200, 32, 1200),
    ...hang("u", "paise", "url", 754, -1200, 30, 1200),
    { kind: "bowl", id: "pan2", x: XR, y: B + 1700, w: 900, h: 520, line: 18, color: OLIVE, in: 770, acts: [{ at: 778, carry: { y: B + 1200 }, len: 18 }, { at: 816, carry: { y: B + 1720 }, len: 20, curve: "hand" }] },
  ],
  texts: [
    { say: "pakda…", x: 230, y: 372, size: 146, in: T.pakda, out: 139, with: "dom" },
    { say: "pakda…", x: 850, y: 372, size: 146, in: T.pakda2, out: 176, with: "dom" },
    { say: "gir gaya.", x: X1 + 230, y: -330, size: 220, in: T.gir + 2, out: 212, at: [T.gir + 2, 191] },
    { say: "SPAM", x: X1, y: PAN + 955, size: 300, in: 196, with: "pan", how: "cut" },
    { say: "haath mat lagao.", x: XM - 430, y: E + 160, size: 102, in: T.haath, at: [T.haath, 506, T.lagao], out: 560, color: LILAC, align: "l" },
    { say: "ab", x: XR - 50, y: E - 600, size: 106, in: T.ab, out: 570, align: "r", color: OLIVE },
    { say: "dekho…", x: XR - 50, y: E - 480, size: 106, in: 539, out: 570, align: "r", color: OLIVE },
    { say: "pakda!", x: XR + 50, y: E - 480, size: 112, in: 572, out: 590, align: "l", color: OLIVE, how: "cut" },
    { say: "SPAM", x: XR, y: B + 1700 + 330, size: 150, in: 770, with: "pan2", how: "cut", color: OLIVE, set: true },
  ],
  takes: 80,
  wishes: [{ body: "invoice", at: 326, in: [650, 1700, 1700, 2900], rot: 35 }],
  lens: [
    { at: 0, v: [540, 830, 1] },
    { at: 60, v: [540, 560, 0.86], len: 50 },
    { at: 104, v: [1496, 260, 0.57], len: 76, curve: "hand" },
    { at: 201, v: [1440, 1830, 0.53], len: 22, curve: "hand" },
    { at: 327, v: [X1, E - 380, 1], len: 28, curve: "hand" },
    { at: 450, v: [XM, E - 380, 1], len: 26 },
    { at: 528, v: [XR, E - 380, 1], len: 28, curve: "hand" },
    { at: 634, v: [XR, B + 490, 1], len: 34, curve: "hand" },
  ],
  grounds: [[OLIVE, 0], [LILAC, 342, 1]],  bed: [
    { from: 0, to: 183, chord: ["C2", "G2", "Eb3"], db: -38, fade: 24, fall: 4 },
    { from: 215, to: 330, chord: ["Ab1", "Eb2", "C3"], db: -39, fade: 16 },
    { from: 330, to: 640, chord: ["Eb2", "Bb2", "G3"], db: -38, fade: 24 },
    { from: 630, to: 840, chord: ["Ab2", "Eb3", "G3", "C4"], db: -38, fade: 26 },
  ],
  notes: ["C2", "G2", "C3", "Eb3", "G3", "Bb3", "C4", "Eb4"],
  sounds: [
    { f: 2, s: "stretch", note: "C3", to: "Eb3", len: 36, db: -36 },
    { f: 47, s: "tick", note: "C4", db: -27 }, { f: 59, s: "tick", note: "Eb4", db: -26 }, { f: 82, s: "tick", note: "G4", db: -25 },
    { f: 90, s: "drag", len: 30, db: -38 },
    { f: 126, s: "creak", note: "C3", len: 26, db: -31 }, { f: 160, s: "creak", note: "Eb3", len: 20, db: -29 },
    { f: 182, s: "snap", note: "C4", db: -17 },
    { f: 268, s: "creak", note: "G2", len: 24, db: -28 },
    { f: 284, s: "slide", len: 14, db: -29 },
    { f: 326, s: "air", len: 24, db: -36 },
    { f: 343, s: "pluck", note: "Eb4", db: -26, pan: -0.4 }, { f: 355, s: "pluck", note: "G4", db: -26 }, { f: 366, s: "pluck", note: "Bb4", db: -26, pan: 0.4 },
    { f: 400, s: "tick", note: "Eb4", db: -28, pan: -0.4 }, { f: 419, s: "tick", note: "G4", db: -28 }, { f: 433, s: "tick", note: "Bb4", db: -28, pan: 0.4 },
    { f: 476, s: "tick", note: "C4", db: -30 }, { f: 490, s: "pluck", note: "C4", db: -30 },
    { f: 540, s: "drag", len: 26, db: -40 },
    { f: 571, s: "pluck", note: "Eb3", db: -21 },
    { f: 597, s: "pluck", note: "Bb3", db: -25 },
    { f: 676, s: "tick", note: "Eb4", db: -28 }, { f: 712, s: "pluck", note: "Ab3", db: -23 }, { f: 758, s: "pluck", note: "C4", db: -24 }, { f: 780, s: "pluck", note: "Eb4", db: -25 },
    { f: 796, s: "tick", note: "C4", db: -33 }, { f: 817, s: "draw", note: "Ab2", to: "Eb2", len: 18, db: -32 },
  ],
  rest_from: 800,
};
