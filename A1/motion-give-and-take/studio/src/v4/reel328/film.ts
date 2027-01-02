import type { Film } from "../kits/give-and-take";
import { fit } from "../kits/give-and-take/type";

// All in. Cobalt is the company domain and everything sent from it, mustard the separate domains, white an answer.
// Word starts from the waveform (tools/voice_onsets.py).
const T = { your: 9, and: 55, push: 65, all: 78, cold: 100, filter: 150, you: 193, lose: 202, even: 237, invoices: 248, heres: 295, small: 348, stacks: 362, separate: 392, sending: 402, domains: 418, a: 447, few: 452, emails: 458, a2: 469, day: 480, big: 506, never: 528, then: 586, reply: 625, mail: 672, deals: 693, start: 731, free: 745, co: 760 };
const small = ["a", "b", "c", "d", "e"];
const face = { font: "urbanist", wght: 800, track: -0.025, space: 0.02 } as const, PAY = "Start free. Pay only when it works.", pay = { ...face, wght: 700, track: -0.01 };
/** One small circle has more than the others. */
const turn = (who: string, more: number) => Object.fromEntries(small.map((id) => [id, id === who ? more : 1]));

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
      id: "one", x: 540, y: 785, show: [0, 294],
      circles: [{ id: "void", tone: "ground", share: 0 }, { id: "cold", tone: "cobalt", share: 0.5 }, { id: "client", tone: "cobalt", share: 2.2 }, { id: "bill", tone: "cobalt", share: 1 }],
      keys: [
        { at: 0, len: 24, shares: { cold: 1, client: 0.9, bill: 1.28 } },
        { at: T.push - 4, len: 24, curve: "greedy", give: { cold: 0.95 } },
        { at: 102, len: 36, curve: "try", give: { bill: 0.2 }, from: ["cold"] },
        { at: T.filter, len: 18, give: { void: 0.38 } },
        { at: T.you, len: 16, give: { void: 0.9, cold: 0.05, client: 0, bill: 0.05 } },
        { at: T.even - 6, len: 14, give: { void: 0.936, cold: 0, bill: 0.064 } },
        { at: 278, len: 9, curve: "leave", give: { void: 1 } },
      ],
    },
    {
      id: "two", x: 540, y: 785, show: [294, 684],
      circles: [{ id: "void", tone: "ground", share: 1 }, { id: "a", tone: "mustard", share: 0 }, { id: "b", tone: "mustard", share: 0 }, { id: "w", tone: "white", share: 0 }, { id: "c", tone: "mustard", share: 0 }, { id: "big", tone: "cobalt", share: 0 }, { id: "d", tone: "mustard", share: 0 }, { id: "e", tone: "mustard", share: 0 }],
      keys: [
        { at: 294, len: 24, give: { big: 1 } },
        { at: T.small - 4, len: 20, give: { big: 0.5, a: 0.1, b: 0.1, c: 0.1, d: 0.1, e: 0.1 } },
        { at: T.stacks - 6, len: 26, off: { big: -490 }, y: 910 },
        { at: T.a - 16, len: 20, off: { big: -625 }, y: 1045 },
        { at: T.a - 4, len: 11, shares: turn("a", 3) },
        { at: T.few - 3, len: 11, shares: turn("b", 3) },
        { at: T.emails - 3, len: 12, shares: turn("c", 3.2) },
        { at: T.a2 - 3, len: 12, shares: turn("d", 3) },
        { at: T.day - 3, len: 12, shares: turn("e", 3) },
        { at: T.day + 14, len: 22, even: small },
        { at: 570, len: 30, curve: "hand", off: { big: -1300 }, angle: 90, length: 1920, y: 960 },
        { at: 592, len: 14, shares: { a: 1, b: 1, c: 1, d: 1, e: 1, w: 0.14 } },
        { at: T.reply - 5, len: 18, shares: { a: 1, b: 1, c: 1, d: 1, e: 1, w: 5 } },
      ],
    },
    { id: "home", x: 540, y: 2700, length: 1300, show: [684, 840], circles: [{ id: "big", tone: "cobalt" }], keys: [{ at: 690, len: 30, y: 1985 }] },
    {
      id: "end", x: 540, y: 690, length: 940, show: [684, 840],
      circles: [{ id: "void", tone: "ground", share: 1 }, ...["a", "l", "m"].map((id) => ({ id, tone: "mustard", share: 0 })), { id: "gap", tone: "ground", share: 0 }, ...["i", "n"].map((id) => ({ id, tone: "mustard", share: 0 }))],
      keys: [
        { at: T.deals - 6, len: 24, shares: { a: 1, l: 1, m: 1, gap: 0.5, i: 1, n: 1, void: 0 } },
        ...["a", "l", "m", "i", "n"].map((id, i) => ({ at: 784 + i * 9, len: 20, curve: "try" as const, give: { [id]: 0.235 } })),
      ],
    },
  ],
  words: [
    { in: "one.cold", say: "Cold\nemail", at: -20, out: T.push + 6, outLen: 6 },
    { in: "one.client", say: "Clients", at: -20 },
    { in: "one.bill", say: "Invoices", at: -20, out: 90, fill: 0.68 },
    { in: "one.bill", say: "Invoices", at: 103, how: "cut", fill: 0.84, set: true },
    { in: "one.cold", say: "All in.", at: T.all, out: T.filter + 24 },
    { in: "one.void", say: "The\nfilter", at: T.filter + 2, out: T.you - 3, outLen: 6, min: 200 },
    { in: "one.void", say: "You\nlose.", at: T.you + 2, out: T.even - 8, outLen: 7 },
    { in: "two.big", say: "Company\ndomain", at: 300, out: T.never - 6 },
    { in: "two.big", say: "Sits this\none out.", at: T.never, out: 572 },
    ...["A", "few", "emails", "a", "day."].map((say, i) => ({ in: `two.${small[i]}`, say, as: "emails", fill: 0.84, at: [T.a, T.few, T.emails, T.a2, T.day][i]! - 2, out: 564 + i * 2, min: 120 })),
    { in: "two.w", say: "A reply.", at: T.reply + 1, out: 660, outLen: 7 },
  ],
  letters: [{ row: "end", say: "ALLIN", circles: ["a", "l", "m", "i", "n"], at: T.deals - 2, step: 4, cap: 0.46 }],
  texts: [
    { say: "Your company domain", x: 540, y: 500, size: 96, align: "c", at: 0, beats: [-10, 17, 25], out: 140 },
    { say: "Even the\ninvoices", x: 1000, y: 634, size: 196, lead: 0.95, align: "r", at: 0, beats: [T.even, T.even + 6, T.invoices], out: 288 },
    { say: "Separate sending\ndomains", x: 74, y: 1160, size: 126, align: "l", lead: 0.94, at: 0, beats: [T.separate, T.sending, T.domains], out: 434 },
    { say: "Mailinfra", x: 540, y: 520, size: fit("Mailinfra", 940, 400, face), align: "c", at: T.mail },
    { say: PAY, x: 540, y: 890, size: fit(PAY, 940, 400, pay), align: "c", ...pay, at: 0, beats: [T.start, T.free, 764, 764, 764, 764, 764] },
    { say: "mailinfra.co", x: 540, y: 1080, size: fit("mailinfra.co", 940, 400, face), align: "c", at: T.co - 3 },
  ],
  flood: [{ at: 666, len: 18, of: "two.w" }],
  rest_from: 764,
  scale: ["D", "F", "G", "A", "C"],
  bed: [
    { from: 0, to: 160, chord: ["D2", "A2", "F3"], db: -38, fade: 24, fall: 12 },
    { from: 300, to: 578, chord: ["F2", "C3", "A3"], db: -37, fade: 30, fall: 20 },
    { from: 630, to: 840, chord: ["D2", "A2", "F3", "C4"], db: -36, fade: 24, fall: 40 },
  ],
  sing: [{ of: "one.cold", at: T.push - 4, len: 24, db: -28 }, { of: "two.w", at: T.reply - 4, len: 18, db: -28 }],
  sounds: [
    { f: 16, s: "pluck", of: "one.client", db: -25 }, { f: 84, s: "deep", note: "D2", db: -17 },
    { f: 112, s: "pop", of: "one.bill", db: -25 }, { f: 134, s: "tap", note: "D3", db: -25 }, { f: 158, s: "press", note: "A2", db: -20 }, { f: 197, s: "air", len: 14, db: -26 }, { f: 206, s: "thud", note: "D2", db: -18 },
    { f: 238, s: "tap", note: "A3", db: -26 }, { f: 286, s: "pop", note: "D5", db: -20 },
    { f: 304, s: "slide", len: 20, db: -26 }, { f: 314, s: "deep", note: "F2", db: -21 }, { f: 352, s: "pluck", note: "C4", db: -25 }, { f: 372, s: "slide", len: 18, db: -28 }, { f: 380, s: "press", note: "F2", db: -22 },
    ...small.map((_, i) => ({ f: [T.a, T.few, T.emails, T.a2, T.day][i]! + 3, s: "pluck", note: ["F4", "G4", "A4", "C5", "D5"][i]!, db: -24 })), { f: 504, s: "tap", note: "C4", db: -28 },
    { f: 530, s: "thud", note: "F2", db: -24 }, { f: 582, s: "air", len: 26, db: -26 }, { f: 598, s: "tick", note: "D4", db: -22 }, { f: 632, s: "deep", note: "D2", db: -18 },
    { f: 674, s: "air", len: 16, db: -25 }, { f: 704, s: "press", note: "D2", db: -23 },
    ...["D4", "F4", "G4", "A4", "D5"].map((note, i) => ({ f: T.deals + i * 4, s: "pluck", note, db: -23 })),
    { f: T.co, s: "tap", note: "D3", db: -24 }, ...["D4", "F4", "G4", "A4", "D5"].map((note, i) => ({ f: 790 + i * 9, s: "pluck", note, db: -27 })),
  ],
};
