import type { Film } from "../kits/give-and-take";
import { fit } from "../kits/give-and-take/type";

// All in. Cobalt is the company domain and everything sent from it, mustard the separate domains, white an answer.
// Word starts from the waveform (tools/voice_onsets.py).
const T = { your: 9, and: 55, push: 65, all: 78, cold: 100, filter: 150, you: 193, lose: 202, even: 237, invoices: 248, heres: 295, small: 348, stacks: 362, separate: 392, sending: 402, domains: 418, a: 447, few: 452, emails: 458, a2: 469, day: 480, big: 506, never: 528, then: 586, reply: 625, mail: 672, deals: 693, start: 731, free: 745, co: 760 };
const small = ["a", "b", "c", "d", "e"];
/** One circle after the other on "deals you in". */
const DEAL = [680, 687, 694, 703, 711];
const face = { font: "urbanist", wght: 800, track: -0.025, space: 0.02 } as const;
export const film: Film = {
  id: "328-english-give-and-take", frames: 840,
  look: {
    ground: "#D5CFC3", ink: "#141B34",
    tones: { cobalt: "#1E43C8", mustard: "#E5A91F", white: "#FDFCF8" },
    on: { cobalt: "#FDFCF8", mustard: "#141B34", white: "#141B34", ground: "#141B34" },
    font: "urbanist", wght: 800, track: -0.025,
  },
  rows: [
    {
      id: "one", x: 540, y: 930, show: [0, 294],
      circles: [{ id: "void", tone: "ground", share: 0 }, { id: "cold", tone: "cobalt", share: 0.5 }, { id: "client", tone: "cobalt", share: 2.2 }, { id: "bill", tone: "cobalt", share: 1 }],
      keys: [
        { at: 0, len: 22, shares: { cold: 1, client: 0.9, bill: 1.28 } },
        { at: 48, len: 34, curve: "greedy", y: 850, give: { cold: 0.95 } },
        { at: 102, len: 36, curve: "try", give: { bill: 0.27 }, from: ["cold"] },
        { at: T.filter - 2, len: 20, y: 880, give: { void: 0.52 } },
        { at: T.you, len: 16, give: { void: 0.9, cold: 0.05, client: 0, bill: 0.05 } },
        { at: T.even - 7, len: 18, y: 1145, give: { void: 0.936, cold: 0, bill: 0.064 } },
        { at: 278, len: 9, curve: "leave", give: { void: 1 } },
      ],
    },
    {
      id: "two", x: 540, y: 1145, show: [294, 684],
      circles: [{ id: "void", tone: "ground", share: 1 }, { id: "a", tone: "mustard", share: 0 }, { id: "b", tone: "mustard", share: 0 }, { id: "w", tone: "white", share: 0 }, { id: "c", tone: "mustard", share: 0 }, { id: "big", tone: "cobalt", share: 0 }, { id: "d", tone: "mustard", share: 0 }, { id: "e", tone: "mustard", share: 0 }],
      keys: [
        { at: 294, len: 24, y: 850, give: { big: 1 } },
        { at: T.small - 4, len: 20, give: { big: 0.5, a: 0.1, b: 0.1, c: 0.1, d: 0.1, e: 0.1 } },
        { at: T.stacks - 6, len: 26, off: { big: -500 }, y: 920 },
        // the big one goes up, the small ones have the page
        { at: 432, len: 20, off: { big: -1030 }, y: 940 },
        { at: T.a - 4, len: 13, shares: { a: 1, b: 6, c: 1, d: 1, e: 1 } },
        { at: T.emails - 4, len: 13, shares: { a: 1, b: 1, c: 6, d: 1, e: 1 } },
        { at: T.a2 - 2, len: 14, shares: { a: 1, b: 1, c: 1, d: 6, e: 1 } },
        { at: 489, len: 18, shares: { a: 1, b: 2.6, c: 2.6, d: 2.6, e: 1 } },
        { at: 494, len: 28, y: 1190, off: { big: -560 }, give: { big: 0.611 } },
        { at: 570, len: 30, curve: "hand", off: { big: -1700 }, angle: 90, length: 1920, y: 960, even: small },
        { at: 592, len: 14, shares: { a: 1, b: 1, c: 1, d: 1, e: 1, w: 0.14 } },
        { at: T.reply - 5, len: 18, shares: { a: 1, b: 1, c: 1, d: 1, e: 1, w: 5 } },
      ],
    },
    { id: "home", x: 540, y: 2700, length: 1300, show: [684, 840], circles: [{ id: "big", tone: "cobalt" }], keys: [{ at: 712, len: 28, y: 1975 }, { at: 790, len: 42, curve: "try", y: 1850 }] },
    {
      id: "end", x: 540, y: 690, length: 940, show: [684, 840],
      circles: [...["a", "l", "m"].map((id) => ({ id, tone: "mustard", share: 0 })), { id: "gap", tone: "ground", share: 0 }, ...["i", "n"].map((id) => ({ id, tone: "mustard", share: 0 })), { id: "void", tone: "ground", share: 1 }],
      keys: [
        ...["a", "l", "m", "i", "n"].map((id, i) => ({ at: DEAL[i]!, len: 12, curve: "soft" as const, give: id === "i" ? { gap: 1 / 11, i: 2 / 11 } : { [id]: 2 / 11 }, from: ["void"] })),
      ],
    },
  ],
  words: [
    { in: "one.cold", say: "Cold\nemail", at: -20, out: 68, outLen: 6 },
    { in: "one.client", say: "Clients", at: -20 },
    { in: "one.bill", say: "Invoices", at: -20, out: 84, fill: 0.68 },
    { in: "one.bill", say: "Invoices?", at: 106, out: 131, set: true },
    { in: "one.cold", say: "All in.", at: T.all - 7, out: T.filter + 22 },
    { in: "one.void", say: "The\nfilter", at: T.filter + 1, out: T.you - 3, outLen: 6, min: 200 },
    { in: "one.void", say: "You\nlose.", at: T.you + 2, out: T.even - 9, outLen: 7 },
    { in: "two.big", say: "Company\ndomain", at: 300, out: 438 },
    { in: "two.big", say: "Sits this\none out.", at: T.never - 10, out: 571 },
    { in: "two.b", say: "A few", as: "emails", at: T.a - 1, out: 562 }, { in: "two.c", say: "emails", at: T.emails - 1, out: 564 }, { in: "two.d", say: "a day.", as: "emails", at: T.a2, out: 566 },
    { in: "two.w", say: "A reply.", at: T.reply + 1, out: 660, outLen: 7 },
  ],
  letters: ["A", "L", "L", "I", "N"].map((say, i) => ({ row: "end", say, circles: [["a", "l", "m", "i", "n"][i]!], at: DEAL[i]! + 3, len: 9, cap: 0.48 })),
  texts: [
    { say: "Your company domain", x: 540, y: 640, size: 96, align: "c", at: 0, beats: [-10, 17, 25], out: 62 },
    { say: "Even the\ninvoices", x: 1000, y: 989, size: 205, lead: 0.95, align: "r", at: 0, beats: [T.even, T.even + 6, T.invoices], out: 288 },
    { say: "Separate sending\ndomains", x: 74, y: 1172, size: 128, align: "l", lead: 0.94, at: 0, beats: [T.separate, T.sending, T.domains], out: 432 },
    { say: "Mailinfra", x: 540, y: 520, size: fit("Mailinfra", 940, 400, face), align: "c", at: T.mail, add: { say: ".co", at: T.co - 6, len: 18 } },
    { say: "Start free.", x: 74, y: 930, size: 92, at: 0, beats: [T.start, T.free] },
    { say: "Pay only when it works.", x: 74, y: 1035, size: 92, at: 758 },
  ],
  flood: [{ at: 666, len: 18, of: "two.w" }],
  rest_from: 764,
  scale: ["D", "F", "G", "A", "C"],
  bed: [
    { from: 0, to: 160, chord: ["D2", "A2", "F3"], db: -38, fade: 24, fall: 12 },
    { from: 300, to: 578, chord: ["F2", "C3", "A3"], db: -37, fade: 30, fall: 20 },
    { from: 630, to: 840, chord: ["D2", "A2", "F3", "C4"], db: -36, fade: 24, fall: 40 },
  ],
  sing: [{ of: "one.cold", at: 48, len: 34, db: -28 }, { of: "two.w", at: T.reply - 4, len: 18, db: -28 }],
  sounds: [
    { f: 14, s: "pluck", of: "one.client", db: -25 }, { f: 79, s: "deep", note: "D2", db: -17 },
    { f: 113, s: "pop", of: "one.bill", db: -25 }, { f: 134, s: "tap", note: "D3", db: -24 },
    { f: 158, s: "press", note: "A2", db: -20 }, { f: 197, s: "air", len: 14, db: -26 }, { f: 205, s: "thud", note: "D2", db: -18 },
    { f: 243, s: "tap", note: "A3", db: -26 }, { f: 286, s: "pop", note: "D5", db: -20 },
    { f: 304, s: "slide", len: 20, db: -26 }, { f: 312, s: "deep", note: "F2", db: -21 }, { f: 352, s: "pluck", note: "C4", db: -25 }, { f: 372, s: "slide", len: 18, db: -28 }, { f: 378, s: "press", note: "F2", db: -22 },
    { f: 440, s: "air", len: 14, db: -28 }, { f: 451, s: "pluck", note: "F4", db: -23 }, { f: 461, s: "pluck", note: "A4", db: -23 }, { f: 475, s: "pluck", note: "D5", db: -23 }, { f: 498, s: "slide", len: 20, db: -28 }, { f: 512, s: "press", note: "F2", db: -21 },
    { f: 531, s: "tap", note: "C3", db: -25 }, { f: 582, s: "air", len: 26, db: -26 }, { f: 598, s: "tick", note: "D4", db: -22 }, { f: 630, s: "deep", note: "D2", db: -18 },
    { f: 674, s: "air", len: 16, db: -25 }, ...["D4", "F4", "G4", "A4", "D5"].map((note, i) => ({ f: DEAL[i]! + 4, s: "pluck", note, db: -21 })),
    { f: 722, s: "press", note: "D2", db: -23 }, { f: T.co - 2, s: "slide", len: 12, db: -28 }, { f: T.co + 3, s: "pluck", note: "D4", db: -23 },
    { f: 794, s: "stretch", len: 14, note: "D2", to: "A2", db: -27 }, { f: 829, s: "thud", note: "D2", db: -22 },
  ],
};
