import { box, circle, Film, lengthOf, line, poly, Pt, uAt } from "../kits/lit-edge";

/** Frames of the voice (word starts taken from the waveform). */
const T = { late: 6, why: 38, nobody: 52, replying: 71, copy: 110, fineA: 130, list: 177, fineB: 188, domain: 232, quiet: 283, cold: 324, invoices: 357, pass: 395, same: 440, fresh: 482, domains: 503, warming: 526, slowly: 563, reply: 603, start: 636, at: 670, pay: 718, fineC: 781, end: 840 };
const Z = 0.36, FAR: [number, number, number] = [1000, 1900, Z];

// The whole way of the light. From near it is a road with corners; from far it is a question mark.
const W = 2000, H = 1700, R = 230, FOOT = 2590;
const HOOK: Pt[] = [[0, 900], [0, 0], [W, 0], [W, H]], ROAD = poly([...HOOK, [1000, H], [1000, FOOT]], R, false), u = (x: number, y: number) => uAt(ROAD, x, y);
// the same line, as long as before, with its last corner straightened: three sides of a frame and most of the fourth
const SWUNG = poly([...HOOK, [W - R - (lengthOf(ROAD) - lengthOf(poly([...HOOK, [W - R, H]], R, false))), H]], R, false);
const FRAME = box(W, H, R), LAP0 = uAt(FRAME, -W / 2, 900 - H / 2), GAP0 = uAt(FRAME, -W / 2 + R + 40, H / 2), TOP = uAt(FRAME, -W / 2, -H / 2 + R);

const DOT: Pt = [1000, 3010], branch = (up: number) => poly([[0, 0], [0, -up], [86, -up]], 56, false), ROWS = [600, 400, 200], NAMES = [T.cold, T.invoices, T.pass];
const STEMS = [670, 1000, 1330], LOW = 4700, TIP = 3440;

export const film: Film = {
  id: "326-english-lit-edge", frames: T.end,
  look: { ground: "#04060D", light: { head: "#FFF3DF", tail: "#FFAA45", ember: "#A8480F" }, font: "InstrumentSans-Medium.ttf", type: "#F7EFE2", width: 5 },
  lines: [
    { id: "road", path: ROAD, x: 0, y: 0,
      runs: [
        { keys: [{ at: -3, u: 0 }, { at: -3, len: 30, u: u(0, 420), curve: "soft" }, { at: 34, len: 52, u: u(0, 250), curve: "hand" }, { at: 88, len: 26, u: u(1900, 0), curve: "hand" }, { at: T.fineA, len: 48, u: u(W, 1470), curve: "hand" }, { at: 198, len: 37, u: 1, curve: "fall" }], keep: 0.17, fade: 30, head: 44, out: 274 },
        // the answer comes back through the whole question
        { keys: [{ at: 600, u: 1 }, { at: 600, len: 24, u: 0, curve: "hand" }], keep: 0.5, fade: 34, head: 60, out: 626, level: [{ at: 600, v: 1 }, { at: 640, v: 0.5, len: 30 }] },
      ],
      level: [{ at: 0, v: 1 }, { at: 262, v: 1.5, len: 20 }, { at: 314, v: 0, len: 18 }, { at: 598, v: 1, len: 2 }, { at: T.fineC, v: 1.3, len: 18 }],
      flare: [{ at: T.fineA, v: 0.5, len: 16 }, { at: T.fineB, v: 0.5, len: 16 }],
      glow: 0.8, becomes: [{ at: 613, len: 24, path: SWUNG, how: "bend", hold: "start", curve: "hand" }] },
    // the light falls off the end: the point of the question mark
    { id: "drop", path: line(DOT[1] - FOOT, 90), x: 1000, y: (DOT[1] + FOOT) / 2, at: 274, out: 300, runs: [{ keys: [{ at: 274, u: 0 }, { at: 274, len: 15, u: 1, curve: "fall" }], fade: 9, head: 40, out: 289 }] },
    { id: "dot", path: circle(4), x: DOT[0], y: DOT[1], width: 26, glow: 0.6, at: 288, out: 476, base: [{ at: 288, v: 1 }, { at: 300, v: 0.7, len: 24 }, { at: 330, v: 1, len: 10 }, { at: 460, v: 0, len: 6 }], flare: [{ at: 289, v: 0.8, len: 18 }, ...NAMES.map((n) => ({ at: n - 6, v: 0.8 })), { at: T.same, v: 1.2, len: 20 }] },
    ...ROWS.map((up, i) => ({ id: `branch${i}`, path: branch(up), x: DOT[0], y: DOT[1], at: 300, out: 486, runs: [{ keys: [{ at: NAMES[i]! - 6, u: 0 }, { at: NAMES[i]! - 6, len: 13, u: 1 }], keep: 0.28, fade: 30, out: NAMES[i]! + 16 }], level: [{ at: 0, v: 1 }, { at: 462 + (2 - i) * 2, v: 0, len: 9 }] })),
    // three of its own, tall, cold at first; the light climbs them slowly
    ...STEMS.map((x, i) => ({ id: `stem${i}`, path: poly([[x, LOW], [x, 3080], ...(i === 1 ? [] : [[1000, 3080] as Pt]), [1000, FOOT]], 200, false), x: 0, y: 0, width: 6, at: 486, out: 622,
      runs: [{ keys: [{ at: 488 + i * 5, u: [x - 0, LOW - 300] as Pt }, { at: 488 + i * 5, len: 30, u: [x, TIP + [430, 330, 560][i]!] as Pt, curve: "soft" as const }, { at: T.warming, len: 54, u: [x, TIP] as Pt, curve: "hand" as const }, { at: 582, len: 20, u: 1, curve: "fall" as const }], keep: 0.34, fade: 40, head: 60, out: 602,
        level: [{ at: 486, v: 0.16 }, { at: T.warming, v: 1, len: 56, curve: "hand" as const }] }], level: [{ at: 0, v: 1 }, { at: 600, v: 0, len: 18 }] })),
    // the last side: everything but one corner
    { id: "side", path: line(570, 90), x: 0, y: 1185, glow: 0.8, at: 624, runs: [{ keys: [{ at: 624, u: 0 }, { at: 624, len: 14, u: 1 }], keep: 0.5, head: 60, out: 640, level: [{ at: 620, v: 1 }, { at: 640, v: 0.5, len: 30 }] }], level: [{ at: 0, v: 1 }, { at: T.fineC, v: 1.3, len: 18 }] },
    { id: "corner", path: poly([[R + 9, H], [0, H], [0, H - R]], R, false), x: 0, y: 0, glow: 0.8, at: T.fineC - 1, runs: [{ keys: [{ at: T.fineC - 1, u: 0 }, { at: T.fineC - 1, len: 7, u: 1, curve: "even" }], keep: 0.5, head: 60, out: T.fineC + 7, level: [{ at: 0, v: 1 }, { at: T.fineC + 6, v: 0.65, len: 24 }] }] },
    { id: "lap", path: FRAME, x: W / 2, y: H / 2, glow: 0.8, at: 646, runs: [{ keys: [{ at: 646, u: LAP0 }, { at: 646, len: 100, u: GAP0 + 1, curve: "hand" }, { at: T.fineC - 1, len: 44, u: TOP + 1, curve: "soft" }], fade: 40, head: 54 }] },
  ],
  words: [
    { id: "late", text: "It’s late.", x: 110, y: 560, size: 190, align: "l", at: 0, out: 33, reach: 620, full: 15 },
    { id: "why", text: "Why is", x: 110, y: 365, size: 176, align: "l", at: T.why - 2, out: 90, lit: "on" },
    { id: "nobody", text: "nobody", x: 110, y: 545, size: 176, align: "l", at: T.nobody - 2, out: 91, lit: "on" },
    { id: "replying", text: "replying", x: 110, y: 725, size: 176, align: "l", at: T.replying - 2, out: 92, lit: "on" },
    { id: "copy", text: "copy", x: 1160, y: 420, size: 320, align: "l", at: 94, out: 150, reach: 560, full: 122 },
    { id: "fineA", text: "Fine.", x: 1160, y: 620, size: 120, align: "l", at: T.fineA - 1, out: 152, lit: "on", in: 4, spread: 2 },
    { id: "list", text: "list", x: 1160, y: 1440, size: 420, align: "l", at: 156, out: 206, reach: 640, full: 184 },
    { id: "fineB", text: "Fine.", x: 1160, y: 1640, size: 120, align: "l", at: T.fineB - 1, out: 208, lit: "on", in: 4, spread: 2 },
    { id: "domain", text: "domain", x: 915, y: FOOT, size: 205, align: "r", at: 214, out: 262, reach: 760, full: 244, fadeOut: 14 },
    { id: "cold", text: "Cold email", x: DOT[0] + 112, y: DOT[1] - 600 + 37, size: 102, align: "l", at: T.cold - 2, out: 580, lit: "on", level: [{ at: 0, v: 1 }, { at: T.same - 2, v: 0.5, len: 10 }, { at: 484, v: 0.9, len: 10 }], move: [{ at: 472, len: 22, x: 592, y: 2728, curve: "hand" }] },
    ...(["Invoices", "Password resets"].map((text, i) => ({ id: text, text, x: DOT[0] + 112, y: DOT[1] - ROWS[i + 1]! + 37, size: 102, align: "l" as const, at: NAMES[i + 1]! - 2, out: 466 - i * 2, lit: "on" as const, level: [{ at: 0, v: 1 }, { at: T.same - 2, v: 0.5, len: 10 }] }))),
    { id: "one", text: "One domain", x: DOT[0] + 108, y: DOT[1] + 48, size: 138, align: "l", at: T.same - 4, out: 461, lit: "on", color: "#FFBE6E", fadeOut: 9 },
    { id: "fresh", text: "New sending\ndomains", x: 588, y: 2890, size: 146, align: "l", at: T.fresh + 2, out: 522, lit: "on" },
    { id: "warming", text: "Warming up,", x: 588, y: 2884, size: 146, align: "l", at: T.warming - 2, out: 580, lit: "on" },
    { id: "slowly", text: "slowly", x: 584, y: 3152, size: 290, align: "l", at: T.warming + 12, out: 582, lit: "on", in: 34, spread: 26, warm: true },
    { id: "reply", text: "A reply.", x: 540, y: 630, size: 172, at: T.reply - 2, out: 630, lit: "on", fixed: true },
    { id: "brand", text: "Mailinfra.co", x: 167, y: 552, size: 139, align: "l", at: 638, lit: "on", fixed: true },
    { id: "start", text: "Start free.", x: 170, y: 676, size: 72, align: "l", at: 652, lit: "on", fixed: true },
    { id: "pay", text: "Only pay when it works.", x: 170, y: 762, size: 68, align: "l", at: T.pay - 2, lit: "on", fixed: true },
    { id: "domain2", text: "domain", x: 168, y: 1026, size: 112, align: "l", at: 750, lit: "on", in: 20, fixed: true, color: "#FFBE6E" },
    { id: "fineC", text: "Fine.", x: 910, y: 1026, size: 112, align: "r", at: T.fineC - 1, lit: "on", in: 4, spread: 2, fixed: true },
  ],
  camera: [
    { at: 0, v: [390, 450, 1] }, { at: 86, len: 26, v: [1590, 470, 1], curve: "hand" }, { at: 142, len: 32, v: [1590, 1490, 1], curve: "hand" }, { at: 202, len: 30, v: [680, FOOT - 60, 1], curve: "hand" },
    { at: 256, len: 28, v: FAR, curve: "hand" }, { at: 308, len: 18, v: [1410, DOT[1] - 220, 1], curve: "hand" }, { at: 470, len: 26, v: [1000, 3280, 1], curve: "hand" }, { at: 584, len: 24, v: FAR, curve: "hand" }, { at: 624, len: 26, v: [W / 2, 1380, 0.43], curve: "hand" },
  ],
  rest_from: 748,
  bed: [
    { from: 0, to: 276, chord: ["D2", "A2", "F3"], db: -38, fade: 30, fall: 26 }, { from: 316, to: 460, chord: ["D2", "A2", "C3"], db: -38, fade: 20, fall: 5 }, { from: 486, to: T.end, chord: ["D2", "A2", "F#3"], db: -37, fade: 60 },
  ],
  sounds: [
    { f: T.fineA, s: "pluck", note: "A4", db: -28 }, { f: T.fineB, s: "pluck", note: "A4", db: -28 }, { f: 235, s: "dot", note: "D3", db: -23 },
    { f: 289, s: "glass", note: "D4", db: -23, room: 0.4 },
    { f: T.cold - 6, s: "tap", note: "D3", db: -28 }, { f: T.invoices - 6, s: "tap", note: "F3", db: -28 }, { f: T.pass - 6, s: "tap", note: "A3", db: -28 }, { f: 460, s: "deep", note: "D2", db: -22 },
    { f: 488, s: "tick", note: "D4", db: -31 }, { f: 493, s: "tick", note: "F#4", db: -31 }, { f: 498, s: "tick", note: "A4", db: -31 }, { f: 601, s: "glass", note: "A4", db: -26 }, { f: 636, s: "glass", note: "D4", db: -25 }, { f: T.fineC, s: "pluck", note: "A4", db: -26 }, { f: T.fineC + 6, s: "glass", note: "D5", db: -30 },
  ],
};
