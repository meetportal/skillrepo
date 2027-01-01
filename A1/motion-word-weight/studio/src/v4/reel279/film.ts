import { Film } from "../kits/word-weight";

/** Pakda, pakda, gir gaya. Frames are word starts of the voice, taken from the waveform. */
export const T = { domain: 12, poori: 48, list: 59, saath: 82, pakda: 111, pakda2: 146, gir: 181, spam: 223, invoice: 288, le: 308, alag: 343, sending: 355, domains: 366, har: 399, apni: 413, baari: 427, main: 454, haath: 490, lagao: 515, ab: 532, got: 572, reply: 595, name: 661, free: 704, start: 720, paise: 747, jab: 778, end: 840 };
const OLIVE = "#2E3216", LILAC = "#DCCFFA", VIOLET = "#A48EE0", DEEP = "#7458C8", TANGERINE = "#FF7F45", RUST = "#C93A0C", CREAM = "#FFF4DF";
/** first load: four words on one cord */
const W = 860, G0 = 1240, GAP = 92, X1 = 1150;
/** the pan and the ledge beside it */
const PAN = 1900, SHELF = 900;
/** the light half stands on the dark one */
const E = -800, UP = 334, D = 620, cols = [X1, X1 + 780, X1 + 1560], XM = X1 + 2460, XR = XM + 1260, B = E - 3300, EYE = E - 330;
const ups = [372, T.har, T.baari];
/** what hangs under the name, one below the other: baselines */
const FREE = B + 270, PAISE = B + 500, URL = B + 742, FAR = 1300;
const hang = (id: string, a: string, b: string, at: number, len: number): Film["supports"][number] => ({ kind: "cord", id, from: { body: a }, body: b, in: at, color: OLIVE, line: 7, slack: FAR, acts: [{ at, pay: -FAR, len }] });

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
    { id: "dom", say: "EK DOMAIN", solid: "box", width: W, x: 540, on: "poori", color: "accent", weight: 1.6, acts: [{ at: 232, weight: 9 }] },
    { id: "invoice", say: "INVOICE", solid: "box", width: 640, x: 2115, on: "shelf", color: "paper", weight: 0.4, grip: 0.12, acts: [{ at: 298, fly: { x: 1430, on: "dom", rot: -20 }, len: 15 }, { at: 326, hold: true }] },
    // a row on the ground: each is taken in its turn
    ...cols.flatMap((x, i): Film["bodies"] => [
      { id: `mail${i}`, say: "MAIL", solid: "box", width: D, x, on: "earth", in: UP, color: DEEP, weight: 0.3, set: i > 0 },
      { id: `own${i}`, say: `${["PEHLA", "DOOSRA", "TEESRA"][i]}\nDOMAIN`, solid: "box", width: D, gap: 30, x, on: `mail${i}`, in: UP, color: OLIVE, weight: 0.8, set: i > 0 },
    ]),
    // hands off
    { id: "main", say: "MAIN\nDOMAIN", solid: "box", width: W, x: XM, on: "earth", in: UP, color: RUST, weight: 3 },
    { id: "invoice2", say: "INVOICE", solid: "box", width: 640, x: XM, on: "main", in: UP, color: OLIVE },
    { id: "knot", disc: 26, x: XM, y: E - 1700, in: UP, color: OLIVE, layer: 2, sound: false },
    // goes down with MAIL, comes up with REPLY
    { id: "own", layer: 5, say: "PEHLA\nDOMAIN", solid: "box", width: D, gap: 30, x: XR, y: E - 1450, in: UP, color: OLIVE, weight: 0.8, set: true, acts: [{ at: 674, gone: true }] },
    { id: "mail", layer: 5, say: "MAIL", solid: "box", width: D, x: XR, y: E - 1180, in: UP, color: DEEP, weight: 0.3, set: true, acts: [{ at: 570, gone: true }] },
    { id: "reply", layer: 5, say: "REPLY", solid: "box", width: W, x: XR, y: E + 1440, color: RUST, in: 570, weight: 0.6, acts: [{ at: 674, gone: true }] },
    // the one who holds
    { id: "brand", layer: 6, say: "MAILINFRA", solid: "box", width: 900, x: XR, y: B, in: UP, color: OLIVE, weight: 6 },
    { id: "free", say: "FREE MEIN\nSTART KARO", solid: "box", width: 680, gap: 20, x: XR, y: FREE + 2700, in: 650, layer: 3, color: OLIVE, weight: 0.5 },
    { id: "paise", say: "PAISE TAB,\nJAB KAAM KARE", solid: "box", width: 680, gap: 20, x: XR, y: PAISE + FAR, in: 728, color: OLIVE, weight: 0.5 },
    { id: "url", say: "mailinfra.co", width: 900, solid: "box", x: XR, y: URL + FAR, in: 757, color: RUST, weight: 0.3 },
  ],
  supports: [
    { kind: "ledge", id: "start", x: 540, y: G0, w: 1300, h: 1000, color: "#434A20", acts: [{ at: 88, carry: { y: G0 + 1700 }, len: 34, curve: "hand" }, { at: 124, gone: true }] },
    { kind: "cord", id: "one", from: { above: -1500 }, body: "dom", line: 9, slack: 34, acts: [
      { at: 0, pay: -34 - 30, len: 10 }, { at: 12, pay: 30, len: 5 }, { at: 22, pay: -GAP, len: 17 }, { at: 46, pay: -GAP, len: 12 }, { at: 59, pay: -GAP, len: 16 }, { at: 78, pay: -470, len: 76 }, { at: 116, pay: 40, len: 5 }, { at: 152, pay: 56, len: 5 },
      { at: 90, carry: { x: X1 - 120 }, len: 82, curve: "hand" }, { at: T.gir + 1, cut: true }] },
    ...([["dom", "poori"], ["poori", "list"], ["list", "saath"]] as const).map(([a, b], i): Film["supports"][number] => ({ kind: "cord", id: `l${i}`, from: { body: a }, body: b, line: 9, slack: GAP, acts: [{ at: 216, cut: true }] })),
    { kind: "cord", id: "tow", from: { body: "dom", at: "r" }, body: "invoice", at: -300, line: 10, length: 1640, acts: [{ at: 254, pay: -300, len: 20 }, { at: 280, pay: -260, len: 32 }, { at: 298, cut: true }] },
    { kind: "ledge", id: "shelf", x: 2380, y: SHELF, w: 1180, h: 26 },
    { kind: "bowl", id: "pan", x: X1, y: PAN, w: 1420, h: 700, line: 20, in: 203, acts: [{ at: 246, carry: { y: PAN + 380 }, len: 64, curve: "hand" }] },
    // it breathes out when a load leaves it, and goes when it is no longer needed
    { kind: "ledge", id: "earth", x: 2355, y: E, w: 6430, h: 2450, color: OLIVE, in: UP - 1, acts: [...ups.map((at, i) => ({ at: at + 4, carry: { y: E - 20 * (i + 1) }, len: 9, curve: "soft" as const })), { at: 535, carry: { y: E + 1400 }, len: 16, curve: "fall" }, { at: 552, gone: true }] },
    ...cols.flatMap((_, i): Film["supports"] => [
      { kind: "cord", id: `c${i}`, from: { above: E - 2600 }, body: `own${i}`, in: UP, color: OLIVE, line: 7, acts: [{ at: ups[i]! - 6, pay: -14, len: 5 }, { at: ups[i]!, pay: -1500, len: 34 }] },
      { kind: "cord", id: `k${i}`, from: { body: `own${i}` }, body: `mail${i}`, in: UP, color: OLIVE, line: 7, slack: 70 },
    ]),
    { kind: "cord", id: "hand", from: { above: E - 3200 }, body: "knot", in: UP, color: OLIVE, line: 7, acts: [{ at: 448, pay: 1030, len: 30 }, { at: T.haath, pay: -90, len: 7 }, { at: 510, pay: -900, len: 24 }] },
    { kind: "cord", id: "pull", from: { above: B - 2600 }, body: "own", in: UP, color: OLIVE, line: 7, acts: [{ at: 523, pay: 2210, len: 47 }, { at: T.got - 2, pay: -1230, len: 32 }, { at: 604, pay: 26, len: 5 }, { at: 632, pay: -5200, len: 36 }, { at: 674, cut: true }] },
    { kind: "cord", id: "pm", from: { body: "own" }, body: "mail", in: UP, color: OLIVE, line: 7, acts: [{ at: 569, cut: true }] },
    { kind: "cord", id: "pr", from: { body: "own" }, body: "reply", in: 570, length: 80, color: OLIVE, line: 7 },
    ...[-320, 320].map((at, i): Film["supports"][number] => ({ kind: "cord", id: `top${i}`, from: { above: B - 1600 }, body: "brand", at, in: UP, color: OLIVE, line: 9, acts: [{ at: 712, pay: 14, len: 5 }, { at: 756, pay: 40, len: 6 }, { at: 801, pay: 34, len: 6 }, { at: 811, pay: -26, len: 10 }] })),
    { kind: "cord", id: "f", from: { body: "brand" }, body: "free", in: 650, color: OLIVE, line: 7, acts: [{ at: 666, pay: -2700, len: 50 }] },
    { kind: "cord", id: "p", from: { body: "free" }, body: "paise", in: 728, color: OLIVE, line: 7, length: PAISE - FREE - 160 + FAR, acts: [{ at: 728, pay: -FAR, len: 30 }] },
    hang("u", "paise", "url", 757, 26),
    { kind: "bowl", id: "pan2", x: XR, y: B + 1500, w: 620, h: 280, line: 18, color: OLIVE, in: 772, acts: [{ at: 773, carry: { y: B + 925 }, len: 18 }, { at: 813, carry: { y: B + 1560 }, len: 18, curve: "hand" }] },
  ],
  texts: [
    { say: "pakda…", x: 826, y: 372, size: 128, in: T.pakda, out: 139, with: "dom", how: "cut" },
    { say: "pakda…", x: 876, y: 372, size: 160, in: T.pakda2, out: 176, with: "dom", how: "cut" },
    { say: "gir gaya.", x: X1 + 230, y: -330, size: 250, in: T.gir + 2, out: 212, at: [T.gir + 2, 191], how: "cut" },
    { say: "SPAM", x: X1, y: PAN + 955, size: 300, in: 203, with: "pan", how: "cut" },
    { say: "haath mat lagao.", x: XM - 430, y: E + 150, size: 102, in: T.haath, at: [T.haath, 506, T.lagao], out: 552, color: LILAC, align: "l", how: "cut", with: "earth" },
    { say: "ab", x: XR - 34, y: EYE - 330, size: 106, in: 550, out: 571, align: "r", color: OLIVE, how: "cut" },
    { say: "dekho…", x: XR + 34, y: EYE - 330, size: 106, in: 550, out: 571, align: "l", color: OLIVE, how: "cut" },
    { say: "pakda!", x: XR - 38, y: EYE + 30, size: 236, in: T.got, out: 586, color: RUST, how: "cut" },
    { say: "SPAM", x: XR, y: B + 1500 + 420, size: 150, in: 772, with: "pan2", how: "cut", color: OLIVE, set: true },
  ],
  takes: 60,
  wishes: [{ body: "invoice", at: 326, in: [650, 1700, 1700, 2900], rot: 35 }],
  lens: [
    { at: 0, v: [540, 830, 1] },
    { at: 60, v: [540, 500, 0.86], len: 50 },
    { at: 112, v: [1500, 170, 0.52], len: 62, curve: "hand" },
    { at: 201, v: [1463, 1870, 0.49], len: 22, curve: "hand" },
    { at: 327, v: [X1, EYE, 1], len: 28, curve: "hand" },
    { at: 380, v: [cols[1]!, EYE, 1], len: 20 },
    { at: 408, v: [cols[2]!, EYE, 1], len: 20 },
    { at: 438, v: [XM, EYE, 1], len: 24 },
    { at: 534, v: [XR, EYE, 1], len: 24, curve: "hand" },
    { at: 634, v: [XR, B + 400, 1], len: 28, curve: "hand" },
  ],
  grounds: [[OLIVE, 0], [LILAC, 342, 1]],
  bed: [
    { from: 0, to: 183, chord: ["C2", "G2", "Eb3"], db: -38, fade: 24, fall: 4 },
    { from: 215, to: 330, chord: ["Ab1", "Eb2", "C3"], db: -39, fade: 16 },
    { from: 330, to: 640, chord: ["Eb2", "Bb2", "G3"], db: -38, fade: 24 },
    { from: 630, to: 840, chord: ["Ab2", "Eb3", "G3", "C4"], db: -38, fade: 26 },
  ],
  notes: ["C2", "G2", "C3", "Eb3", "G3", "Bb3", "C4", "Eb4"],
  sounds: [
    { f: 6, s: "snap", note: "C3", db: -27 }, { f: 17, s: "thud", note: "C3", db: -22 }, { f: 22, s: "stretch", note: "C3", to: "Eb3", len: 16, db: -36 },
    { f: 47, s: "tick", note: "C4", db: -27 }, { f: 59, s: "tick", note: "Eb4", db: -26 }, { f: 82, s: "tick", note: "G4", db: -25 },
    { f: 90, s: "drag", len: 30, db: -38 },
    { f: 119, s: "creak", note: "C3", len: 18, db: -29 }, { f: 121, s: "thud", note: "C3", db: -27 },
    { f: 155, s: "creak", note: "Eb3", len: 20, db: -27 }, { f: 157, s: "thud", note: "Eb3", db: -25 },
    { f: 182, s: "snap", note: "C4", db: -17 },
    { f: 248, s: "creak", note: "G2", len: 40, db: -28 },
    { f: 282, s: "slide", len: 14, db: -27 },
    { f: 315, s: "thud", note: "G3", db: -17 },
    { f: 327, s: "air", len: 24, db: -36 },
    { f: 371, s: "pluck", note: "Eb4", db: -23 }, { f: 399, s: "pluck", note: "G4", db: -23 }, { f: 427, s: "pluck", note: "Bb4", db: -23 },
    { f: 376, s: "tick", note: "Bb4", db: -29 }, { f: 403, s: "tick", note: "D4", db: -29 }, { f: 431, s: "tick", note: "F4", db: -29 },
    { f: 478, s: "tick", note: "C4", db: -30 }, { f: 490, s: "pluck", note: "C4", db: -30 },
    { f: 532, s: "drag", len: 34, db: -40 },
    { f: 571, s: "pluck", note: "Eb3", db: -20 }, { f: 572, s: "thud", note: "Eb3", db: -24 },
    { f: 606, s: "thud", note: "Bb2", db: -24 }, { f: 606, s: "pluck", note: "Bb3", db: -26 },
    { f: 638, s: "draw", note: "Eb3", to: "Ab3", len: 18, db: -33 }, { f: 714, s: "thud", note: "Ab2", db: -23 }, { f: 714, s: "pluck", note: "Ab3", db: -24 },
    { f: 757, s: "thud", note: "Ab2", db: -17 }, { f: 757, s: "creak", note: "Ab2", len: 12, db: -27 }, { f: 782, s: "pluck", note: "Eb4", db: -25 },
    { f: 790, s: "tick", note: "C4", db: -32 }, { f: 802, s: "creak", note: "Ab2", len: 9, db: -26 }, { f: 815, s: "draw", note: "Ab2", to: "Eb2", len: 16, db: -32 },
  ],
  rest_from: 783,
};
