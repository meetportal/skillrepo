import { box, circle, Film, from, line, poly, Pt, uAt } from "../kits/lit-edge";

/** Frames of the voice (word starts taken from the waveform). */
const T = { late: 6, why: 38, nobody: 52, replying: 71, checks: 92, copy: 110, fineA: 130, list: 177, fineB: 188, domain: 232, quiet: 283, cold: 324, invoices: 357, pass: 395, same: 440, fresh: 482, domains: 503, warming: 526, slowly: 563, reply: 603, start: 636, at: 670, pay: 718, fineC: 781, end: 840 };
const Z = 0.36, FAR: [number, number, number] = [1000, 2019, Z];
/** A place of the far picture, in the world. */
const far = (x: number, y: number): Pt => [1000 + (x - 540) / Z, 2019 + (y - 960) / Z];

// The whole way of the light. From near it is a road with corners; from far it is a question mark.
const ROAD = poly([[0, 900], [0, 0], [2000, 0], [2000, 1700], [1000, 1700], [1000, 2700]], 230, false), u = (x: number, y: number) => uAt(ROAD, x, y);
const DOT: Pt = [1000, 3120], NEW = [700, 1000, 1300], LOW = 3400;
const HOLDER = from(box(860 / Z, 900 / Z, 110 / Z), 0.735), [HX, HY] = far(540, 760);
const CORNER = uAt(HOLDER, -430 / Z, 450 / Z);
const branch = (up: number) => poly([[0, 0], [0, -up], [86, -up]], 56, false);
const ROWS = [600, 400, 200];

export const film: Film = {
  id: "326-english-lit-edge", frames: T.end,
  look: { ground: "#04060D", light: { head: "#FFF3DF", tail: "#FFAA45", ember: "#A8480F" }, font: "InstrumentSans-Medium.ttf", type: "#F7EFE2", width: 5 },
  lines: [
    { id: "road", path: ROAD, x: 0, y: 0,
      runs: [
        { keys: [{ at: -3, u: 0 }, { at: -3, len: 30, u: u(0, 420), curve: "soft" }, { at: 34, len: 52, u: u(0, 250), curve: "hand" }, { at: 88, len: 26, u: u(1900, 0), curve: "hand" }, { at: T.fineA, len: 48, u: u(2000, 1470), curve: "hand" }, { at: 198, len: 37, u: 1, curve: "fall" }], keep: 0.17, fade: 30, head: 44, out: 274 },
        // the answer comes back the whole way, then makes one calm round
        { keys: [{ at: 602, u: 1 }, { at: 602, len: 26, u: 0, curve: "hand" }], keep: 0.55, fade: 34, head: 60, out: 632 },
        { keys: [{ at: 646, u: 0 }, { at: 646, len: 112, u: CORNER - 0.055, curve: "hand" }, { at: T.fineC, len: 58, u: CORNER + 0.62, curve: "hand" }], keep: 0.3, fade: 46, head: 50 },
      ],
      level: [{ at: 0, v: 1 }, { at: 262, v: 1.5, len: 20 }, { at: 314, v: 0, len: 18 }, { at: 600, v: 1, len: 2 }, { at: 640, v: 0.75, len: 20 }, { at: T.fineC, v: 1.15, len: 18 }],
      becomes: [{ at: 614, len: 30, path: HOLDER, x: HX, y: HY, how: "bend" }],
      // the corner of the domain stays open to the end
      gaps: [{ u: CORNER, width: [{ at: 644, v: 0 }, { at: 646, v: 150 / Z, len: 12 }, { at: T.fineC - 3, v: 0, len: 7 }] }],
      flare: [{ at: T.fineC + 2, v: 0.5, len: 26 }] },
    // the light falls off the end: the point of the question mark
    { id: "drop", path: line(420, 90), x: 1000, y: 2910, at: 274, out: 300, runs: [{ keys: [{ at: 274, u: 0 }, { at: 274, len: 15, u: 1, curve: "fall" }], fade: 9, head: 40, out: 289 }] },
    { id: "dot", path: circle(4), x: DOT[0], y: DOT[1], width: 26, glow: 0.6, at: 288, out: 476, base: [{ at: 288, v: 1 }, { at: 300, v: 0.7, len: 24 }, { at: 330, v: 1, len: 10 }, { at: 462, v: 0, len: 7 }], flare: [{ at: 289, v: 0.8, len: 18 }, { at: T.cold - 6, v: 0.8 }, { at: T.invoices - 6, v: 0.8 }, { at: T.pass - 6, v: 0.8 }, { at: T.same, v: 1, len: 20 }] },
    ...ROWS.map((up, i) => ({ id: `branch${i}`, path: branch(up), x: DOT[0], y: DOT[1], at: 300, out: 486, runs: [{ keys: [{ at: [T.cold, T.invoices, T.pass][i]! - 6, u: 0 }, { at: [T.cold, T.invoices, T.pass][i]! - 6, len: 13, u: 1 }], keep: 0.28, fade: 30, out: [T.cold, T.invoices, T.pass][i]! + 16 }], level: [{ at: 0, v: 1 }, { at: 464 + i * 2, v: 0, len: 9 }] })),
    // three new ones, cold at first
    ...NEW.map((x, i) => ({ id: `new${i}`, path: circle(4), x, y: LOW, width: 26, glow: 0.6, at: 480, out: 606, base: [{ at: 480, v: 0 }, { at: T.domains - 16 + i * 7, v: 0.16, len: 8 }, { at: T.warming + i * 8, v: 1, len: 52, curve: "hand" as const }], level: [{ at: 480, v: 1 }, { at: 588, v: 0, len: 10 }] })),
    ...NEW.map((x, i) => ({ id: `rise${i}`, path: x === 1000 ? poly([[1000, LOW], [1000, 2700]], 0, false) : poly([[x, LOW], [x, 3060], [1000, 3060], [1000, 2700]], 150, false), x: 0, y: 0, at: 584, out: 612, runs: [{ keys: [{ at: 585, u: 0 }, { at: 585, len: 18, u: 1, curve: "fall" as const }], fade: 9, head: 50, out: 603 }] })),
  ],
  words: [
    { id: "late", text: "It’s late.", x: 110, y: 560, size: 190, align: "l", at: 0, out: 33, reach: 620, full: 15 },
    { id: "why", text: "Why is", x: 110, y: 365, size: 176, align: "l", at: T.why - 2, out: 90, lit: "on" },
    { id: "nobody", text: "nobody", x: 110, y: 545, size: 176, align: "l", at: T.nobody - 2, out: 91, lit: "on" },
    { id: "replying", text: "replying", x: 110, y: 725, size: 176, align: "l", at: T.replying - 2, out: 92, lit: "on" },
    { id: "copy", text: "copy", x: 1870, y: 420, size: 320, align: "r", at: 94, out: 150, reach: 560, full: 122 },
    { id: "fineA", text: "Fine.", x: 1870, y: 670, size: 104, align: "r", at: T.fineA - 1, out: 152, lit: "on", in: 4, spread: 2 },
    { id: "list", text: "list", x: 1190, y: 1440, size: 420, align: "l", at: 156, out: 206, reach: 640, full: 188 },
    { id: "fineB", text: "Fine.", x: 1200, y: 1600, size: 104, align: "l", at: T.fineB - 1, out: 208, lit: "on", in: 4, spread: 2 },
    { id: "domain", text: "domain", x: 915, y: 2700, size: 205, align: "r", at: 214, out: 262, reach: 760, full: 244, fadeOut: 14 },
    { id: "cold", text: "Cold email", x: DOT[0] + 112, y: DOT[1] - 600 + 37, size: 102, align: "l", at: T.cold - 2, out: 466, lit: "on" },
    { id: "invoices", text: "Invoices", x: DOT[0] + 112, y: DOT[1] - 400 + 37, size: 102, align: "l", at: T.invoices - 2, out: 468, lit: "on" },
    { id: "pass", text: "Password resets", x: DOT[0] + 112, y: DOT[1] - 200 + 37, size: 102, align: "l", at: T.pass - 2, out: 470, lit: "on" },
    { id: "one", text: "One domain", x: DOT[0] + 112, y: DOT[1] + 37, size: 102, align: "l", at: T.same - 2, out: 472, lit: "on", color: "#FFBE6E" },
    { id: "fresh", text: "New sending\ndomains", x: 1000, y: 2900, size: 150, at: T.fresh - 2, out: 522, lit: "on" },
    { id: "warming", text: "Warming up,", x: 1000, y: 2880, size: 130, at: T.warming - 2, out: 586, lit: "on" },
    { id: "slowly", text: "slowly", x: 1000, y: 3130, size: 300, at: T.warming + 12, out: 590, lit: "on", in: 34, spread: 26, warm: true },
    { id: "reply", text: "A reply.", x: 540, y: 600, size: 170, at: T.reply - 3, out: 634, lit: "on", fixed: true },
    { id: "start", text: "Start free at", x: 190, y: 470, size: 80, align: "l", at: T.start - 2, lit: "on", fixed: true },
    { id: "brand", text: "Mailinfra.co", x: 183, y: 632, size: 142, align: "l", at: T.at - 4, lit: "on", fixed: true },
    { id: "pay", text: "Only pay when it works.", x: 190, y: 752, size: 67, align: "l", at: T.pay - 2, lit: "on", fixed: true },
    { id: "domain2", text: "domain", x: 186, y: 1120, size: 112, align: "l", at: 742, lit: "on", in: 20, fixed: true, color: "#FFBE6E" },
    { id: "fineC", text: "Fine.", x: 892, y: 1120, size: 112, align: "r", at: T.fineC - 1, lit: "on", in: 4, spread: 2, fixed: true },
  ],
  camera: [
    { at: 0, v: [390, 450, 1] }, { at: 86, len: 26, v: [1590, 470, 1], curve: "hand" }, { at: 142, len: 32, v: [1640, 1410, 1], curve: "hand" }, { at: 202, len: 30, v: [680, 2640, 1], curve: "hand" },
    { at: 256, len: 28, v: FAR, curve: "hand" }, { at: 308, len: 18, v: [1410, 2900, 1], curve: "hand" }, { at: 474, len: 1, v: [1000, 3180, 1], curve: "cut" }, { at: 594, len: 24, v: FAR, curve: "hand" },
  ],
  rest_from: 748,
  bed: [
    { from: 0, to: 276, chord: ["D2", "A2", "F3"], db: -38, fade: 30, fall: 26 }, { from: 316, to: 462, chord: ["D2", "A2", "C3"], db: -38, fade: 20, fall: 5 }, { from: 486, to: T.end, chord: ["D2", "A2", "F#3"], db: -37, fade: 60 },
  ],
  sounds: [
    { f: 110, s: "tick", note: "D4", db: -29 }, { f: T.fineA, s: "pluck", note: "A4", db: -28 }, { f: 178, s: "tick", note: "D4", db: -29 }, { f: T.fineB, s: "pluck", note: "A4", db: -28 }, { f: 235, s: "dot", note: "D3", db: -23 },
    { f: 289, s: "glass", note: "D4", db: -23, room: 0.4 },
    { f: T.cold - 6, s: "tap", note: "D3", db: -28 }, { f: T.invoices - 6, s: "tap", note: "F3", db: -28 }, { f: T.pass - 6, s: "tap", note: "A3", db: -28 }, { f: 462, s: "deep", note: "D2", db: -22 },
    { f: 487, s: "tick", note: "D4", db: -31 }, { f: 494, s: "tick", note: "F#4", db: -31 }, { f: 501, s: "tick", note: "A4", db: -31 }, { f: 603, s: "glass", note: "A4", db: -26 }, { f: 643, s: "glass", note: "D4", db: -26 }, { f: T.at - 2, s: "pluck", note: "D4", db: -29 }, { f: T.fineC, s: "pluck", note: "A4", db: -26 },
  ],
};
