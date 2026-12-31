import { Film } from "../kits/word-weight";

/** Pakda, pakda, gir gaya. Frames are word starts of the voice, taken from the waveform. */
export const T = { domain: 12, poori: 48, list: 59, saath: 82, pakda: 111, pakda2: 146, gir: 181, spam: 223, invoice: 288, le: 308, alag: 343, sending: 355, domains: 366, har: 399, apni: 413, baari: 427, main: 454, haath: 490, lagao: 515, ab: 532, got: 572, reply: 595, name: 661, free: 704, start: 720, paise: 747, jab: 778, end: 840 };
const OLIVE = "#2E3216", LILAC = "#DCCFFA", VIOLET = "#A48EE0", DEEP = "#7458C8", TANGERINE = "#FF7F45", RUST = "#C93A0C", CREAM = "#FFF4DF";
/** first load: four words on one cord */
const W = 860, G0 = 1240, GAP = 84, X1 = 1150;
/** the pan and the ledge beside it */
const PAN = 1900, SHELF = 900;
/** the light half stands on the dark one */
const E = -2620, XM = 2560, XR = 3800, B = -5480, COL = 312;
const cols = [X1 - COL, X1, X1 + COL], ups = [T.har, T.apni, T.baari], tugs = [T.alag, T.sending, T.domains];

export const film: Film = {
  id: "279-hinglish-word-weight",
  frames: T.end,
  gravity: 6,
  look: { ground: OLIVE, ink: LILAC, support: LILAC, accent: TANGERINE, paper: CREAM, font: "rubik", wght: 900, track: -0.025 },
  bodies: [
    // everything on one cord
    { id: "saath", say: "EK SAATH", solid: "box", width: W, x: 540, on: "start", weight: 1, acts: [{ at: 217, break: true }] },
    { id: "list", say: "LIST", solid: "box", width: W, x: 540, on: "saath", color: VIOLET, weight: 1, acts: [{ at: 217, break: true }] },
    { id: "poori", say: "POORI", solid: "box", width: W, x: 540, on: "list", weight: 1, acts: [{ at: 217, break: true }] },
    { id: "dom", say: "EK DOMAIN", solid: "box", width: W, x: 540, on: "poori", color: "accent", weight: 1.6 },
    { id: "invoice", say: "INVOICE", solid: "box", width: 500, x: 2010, on: "shelf", color: "paper", grip: 0.2 },
    // each on its own cord
    ...cols.flatMap((x, i): Film["bodies"] => [
      { id: `few${i}`, say: "THODE\nMAIL", solid: "box", width: 280, gap: 18, x, on: "earth", color: DEEP, weight: 0.4, set: i > 0 },
      { id: `own${i}`, say: "EK\nDOMAIN", solid: "box", width: 280, gap: 18, x, on: `few${i}`, color: OLIVE, weight: 0.8, set: i > 0 },
    ]),
    // hands off
    { id: "main", say: "MAIN\nDOMAIN", solid: "box", width: W, x: XM, on: "earth", color: RUST, weight: 3 },
    { id: "invoice2", say: "INVOICE", solid: "box", width: 560, x: XM, on: "main", color: OLIVE },
    { id: "knot", disc: 26, x: XM, y: E - 1700, color: OLIVE, layer: 2, sound: false },
    { id: "knot2", disc: 26, x: XR, y: E - 1250, color: OLIVE, layer: 2, sound: false, acts: [{ at: 592, gone: true }] },
    { id: "reply", say: "REPLY", width: W, x: XR, y: E + 1150, solid: "box", color: RUST, in: 556, weight: 0.6 },
    // falls, and is held
    { id: "free", say: "FREE MEIN\nSTART KARO", solid: "box", width: 452, gap: 22, x: XR - 250, y: B - 1000, color: OLIVE, weight: 0.5, layer: 3, through: ["brand"], in: T.free - 18 },
    { id: "paise", say: "PAISE TAB,\nJAB KAAM KARE", solid: "box", width: 452, gap: 22, x: XR + 250, y: B - 1000, color: OLIVE, weight: 0.5, layer: 4, through: ["brand"], in: T.paise - 14 },
  ],
  supports: [
    { kind: "ledge", id: "start", x: 540, y: G0, w: 1300, h: 26, acts: [{ at: 100, carry: { x: -1300 }, len: 40 }] },
    { kind: "cord", id: "one", from: { above: -1500 }, body: "dom", line: 9, acts: [
      { at: 2, pay: -GAP, len: 40 }, { at: 48, pay: -GAP, len: 13 }, { at: 62, pay: -GAP, len: 22 }, { at: 86, pay: -430, len: 80 },
      { at: 92, carry: { x: X1 }, len: 86, curve: "hand" }, { at: T.gir + 1, cut: true }] },
    ...([["dom", "poori"], ["poori", "list"], ["list", "saath"]] as const).map(([a, b], i): Film["supports"][number] => ({ kind: "cord", id: `l${i}`, from: { body: a }, body: b, line: 9, slack: GAP, acts: [{ at: 216, cut: true }] })),
    { kind: "cord", id: "tow", from: { body: "dom", at: "r" }, body: "invoice", at: "l", line: 7, length: 1250, acts: [{ at: 304, cut: true }] },
    { kind: "ledge", id: "shelf", x: 2350, y: SHELF, w: 1180, h: 26 },
    { kind: "bowl", id: "pan", x: X1, y: PAN, w: 1320, h: 700, line: 20, in: 120, acts: [{ at: 268, carry: { y: PAN + 380 }, len: 44, curve: "hand" }] },
    { kind: "ledge", id: "earth", x: X1, y: E, w: 4000, h: 2300, color: OLIVE },
    ...cols.map((_, i): Film["supports"][number] => ({ kind: "cord", id: `c${i}`, from: { above: E - 2200 }, body: `own${i}`, color: OLIVE, line: 7, acts: [{ at: tugs[i]!, pay: -10, len: 6 }, { at: ups[i]!, pay: -300, len: 22 }] })),
    ...cols.map((_, i): Film["supports"][number] => ({ kind: "cord", id: `k${i}`, from: { body: `own${i}` }, body: `few${i}`, color: OLIVE, line: 7, slack: 60 })),
    { kind: "cord", id: "hand", from: { above: E - 3200 }, body: "knot", color: OLIVE, line: 7, acts: [{ at: 446, pay: 1110, len: 30 }, { at: T.haath, pay: -90, len: 7 }, { at: 510, pay: -900, len: 24 }] },
    { kind: "cord", id: "hand2", from: { above: E - 3200 }, body: "knot2", color: OLIVE, line: 7, acts: [{ at: 524, pay: 2030, len: 46 }, { at: 590, cut: true }] },
    { kind: "beam", id: "brand", say: "MAILINFRA", solid: "box", width: 940, x: XR, y: B, color: OLIVE, limit: 9, stiff: 0.5, calm: 0.5, weight: 2 },
    { kind: "cord", id: "top", from: { above: B - 1600 }, body: "brand", color: OLIVE, line: 9 },
    { kind: "cord", id: "pull", from: { body: "brand" }, body: "reply", in: 556, color: OLIVE, line: 7, acts: [{ at: T.got + 2, pay: -1400, len: 34 }, { at: 634, pay: -1830, len: 44 }] },
    { kind: "cord", id: "freeC", from: { body: "brand", at: -250 }, body: "free", in: T.free - 18, color: OLIVE, line: 7, length: 200 },
    { kind: "cord", id: "paiseC", from: { body: "brand", at: 250 }, body: "paise", in: T.paise - 14, color: OLIVE, line: 7, length: 200 },
  ],
  texts: [
    { say: "pakda…", x: 262, y: 385, size: 128, in: T.pakda, out: 176, with: "dom" },
    { say: "pakda…", x: 812, y: 385, size: 128, in: T.pakda2, out: 176, with: "dom" },
    { say: "gir gaya.", x: X1, y: -330, size: 230, in: T.gir + 2, out: 212, at: [T.gir + 2, 191] },
    { say: "SPAM", x: X1, y: PAN + 955, size: 300, in: 120, with: "pan", how: "cut" },
    { say: "haath mat lagao.", x: XM, y: E + 170, size: 118, in: T.haath, at: [T.haath, 510, T.lagao], out: 560, color: LILAC },
    { say: "ab", x: XR + 50, y: E - 600, size: 116, in: T.ab, out: 588, align: "l", color: OLIVE },
    { say: "dekho…", x: XR + 50, y: E - 480, size: 116, in: 539, out: 588, align: "l", color: OLIVE },
    { say: "mailinfra.co", x: XR, y: B + 1010, size: 130, in: 728, color: OLIVE },
  ],
  lens: [
    { at: 0, v: [540, 830, 1] },
    { at: 60, v: [540, 560, 0.86], len: 50 },
    { at: 92, v: [1500, 260, 0.68], len: 80, curve: "hand" },
    { at: 196, v: [1390, 1830, 0.56], len: 26, curve: "hand" },
    { at: 316, v: [X1, E - 380, 1], len: 34, curve: "hand" },
    { at: 448, v: [XM, E - 380, 1], len: 28 },
    { at: 528, v: [XR, E - 380, 1], len: 28, curve: "hand" },
    { at: 634, v: [XR, B + 400, 1], len: 32, curve: "hand" },
  ],
  grounds: [[OLIVE, 0], [LILAC, 333, 1]],
  bed: [
    { from: 0, to: 183, chord: ["C2", "G2", "Eb3"], db: -38, fade: 24, fall: 4 },
    { from: 215, to: 330, chord: ["Ab1", "Eb2", "C3"], db: -39, fade: 16 },
    { from: 330, to: 640, chord: ["Eb2", "Bb2", "G3"], db: -38, fade: 24 },
    { from: 630, to: 840, chord: ["Ab2", "Eb3", "G3", "C4"], db: -38, fade: 26 },
  ],
  notes: ["C2", "G2", "C3", "Eb3", "G3", "Bb3", "C4", "Eb4"],
  wishes: [{ body: "invoice", at: 330, in: [650, 1700, 1700, 2900] }],
  sounds: [],
  rest_from: 800,
};
