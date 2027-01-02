import { Film, Move, Push, Word, chatter, duck, each, fallIn, fit, peek, rise, rollTo, row, setWord, slide, topOf } from "../kits/hidden-edge";

/** Quiet, please. The other mails of the firm are the crowd; they sit behind an edge of their own and watch one email try it twice. */
const FACE = "spartan", GREEN = "signal";
/** Word starts of the voice, in frames (tools/voice_onsets.py). */
const V = { quiet: 14, please: 24, lining: 54, email: 91, oh: 119, main: 174, domain: 191, crowd: 211, watch: 239, and: 265, spam: 289, invoices: 318, into: 346, after: 359, again: 404, properly: 438, different: 457, domain2: 467, warmed: 492, rush: 524, look: 569, roll: 591, inbox: 636, there: 670, reply: 692, start: 724, free: 740, name: 767 };

const T = fit("domain", 900, FACE), GAP = 42, L = 90, LINE = topOf("domain", T, FACE) + GAP;      // the tower: four lines of one size
const lead = (id: string, say: string): Push => [id, LINE - topOf(say, T, FACE)];
const FLOOR = 1290, RIM = 850, MID = FLOOR - LINE;
const BIG = fit("inbox", 900, FACE), HOLE = setWord("inbox", FACE, BIG).glyphs[3]!, holeX = 540 + (HOLE.x0 + HOLE.x1) / 2, inboxY = RIM + 26 + topOf("inbox", BIG, FACE);
const D = setWord("domain", FACE, T, { align: "l" }).glyphs[1]!, oX = L + (D.x0 + D.x1) / 2;
const NAME = fit("Mailinfra.co", 900, FACE), PAY = fit("Only pay when it works.", 900, FACE);

/** They are lining up: every letter stops at a height of its own; on the last word they are one line. */
const uneven = (at: number, say: string): Move[] => [...[...say].map((_, i): Move => ({ at: at + 4 * i, len: 9, up: [0.86, 1.14, 0.93, 1.1, 0.84][i % 5]!, part: [i] })), ...[...say].map((_, i): Move => ({ at: V.email + 3 + 2 * i, len: 6, up: 1, part: [i], sound: i % 2 ? false : "stand" }))];

// ---------- the crowd: seven rows, every row behind an edge of its own; the two at the foot stay and watch
const ROWS: [number, number, string[]][] = [[330, -300, ["receipts", "orders", "hiring"]], [560, -110, ["offers", "invoices"]], [790, -60, ["contracts", "orders"]], [1020, -330, ["receipts", "invoices", "offers"]], [1250, -120, ["hiring", "contracts"]], [1480, -250, ["offers", "invoices", "hiring"]], [1710, -90, ["receipts", "orders"]]];
const CR = 196, nth = (r: number, i: number) => (r - 5) * 2 + i * 5;
const crowd = ROWS.flatMap(([, x, says], r) => each(row(says, { id: `c${r}`, edge: `r${r}`, size: CR, face: FACE, x, gap: 58, set: true, start: { up: 0.9 } }), (i) => r < 5
  ? [...chatter(i + 2 * r, 0, 10, { low: 0.55, high: 1.06 }), ...duck(9 + (4 - r) % 3 + i, { len: 4, sound: i === 1 ? undefined : false })]
  : [
    ...chatter(i + 2 * r, 0, 11, { low: 0.55, high: 1.06 }), { at: 12 + i, len: 6, up: 0.24, curve: "land", sound: false },
    { at: 62 + nth(r, i), len: 9, up: 0.58, sound: i ? false : undefined },                                                                                       // they look
    { at: V.oh - 1, len: 5, up: 1, curve: "toss", sound: false }, { at: V.oh + 5 + 2 * i, len: 7, up: 0.24, curve: "soft", sound: i === 1 ? undefined : false },       // oh no
    { at: V.main - 2 + nth(r, i), len: 9, up: 0.52, sound: false }, ...duck(V.crowd + [14, 2, 27, 20, 33, 8][(r - 5) * 3 + i]!, { len: 6 }),                          // one after the other they cannot watch
    ...peek(V.domain2 + 10 + 2 * nth(r, i), 0.5, { sound: i ? false : undefined }),
    { at: 578 + 9 * i + 2 * r, len: 12, up: 0.72, curve: "glide", sound: false }, { at: V.inbox - 20, len: 9, up: 0.45, curve: "soft", sound: false },                 // up when the o comes by; nobody breathes
    { at: V.inbox + 2 + nth(r, i) / 2, len: 6, up: 1.16, curve: "toss", sound: i === 1 ? undefined : false }, { at: V.inbox + 9 + nth(r, i) / 2, len: 5, up: 0.9, curve: "fall", sound: false }, ...chatter(i + 2 * r, V.inbox + 18, V.there - 4, { low: 0.66, high: 1.06 }),
    { at: V.there - 2, len: 8, up: 0.52, sound: false }, ...duck(V.start - 16 + i, { sound: i ? false : undefined }), ...peek(796 + nth(r, i), 0.52, { sound: false }), ...duck(818 + i, { sound: i ? false : undefined }),
  ] as Move[]));

// ---------- what fell into the spam comes out again when the film runs back
const goesIn = (id: string, say: string, at: number, falls: number, from: number, size: number, back: number): Word => ({
  id, say, edge: "rim", size, x: 540, start: { up: 1, x: from }, in: at, out: back + 16, set: true,
  moves: [...slide(at, 0, { len: 12, curve: "land" }), { at: falls, len: 9, up: -0.1, curve: "fall" }, { at: back, len: 4, up: 1, curve: "toss" }, { at: back + 3, len: 7, x: from, curve: "fall", sound: false }],
});

export const film: Film = {
  id: "316-english-hidden-edge", frames: 840,
  look: { ground: "#EADFC8", ink: "#1C1A17", signal: "#1F8A3B", face: FACE },
  edges: [
    { id: "floor", y: FLOOR, moves: [{ at: 246, len: 20, y: RIM }, { at: 451, len: 12, y: FLOOR }, { at: 556, len: 18, y: RIM }] },
    { id: "mid", y: MID }, { id: "rim", y: RIM }, { id: "under", y: RIM + 26, shows: "below" },
    ...ROWS.map(([y], r) => ({ id: `r${r}`, y })),
    { id: "q1", y: 800 }, { id: "q2", y: 1020 }, { id: "a1", y: 1160 },
    { id: "end", y: 1060 },
  ],
  words: [
    { id: "quiet", say: "Quiet,", edge: "q1", size: fit("Quiet,", 880, FACE), out: 60, moves: [...rise(13), ...duck(45)] },
    { id: "please", say: "please.", edge: "q2", x: 985, align: "r", size: 190, out: 60, moves: [...rise(22), ...duck(47)], last: V.please + 4 },

    // one under the other, each lifts what stands on it
    { id: "cold", say: "cold", edge: "floor", x: L, align: "l", size: T, in: 52, out: 568, on: lead("email", "email"), moves: [...uneven(54, "cold"), ...fallIn(284, { len: 12 }), { at: 407, len: 8, up: 1, curve: "toss" }, ...duck(556)] },
    { id: "email", say: "email", edge: "floor", x: L, align: "l", size: T, in: 70, out: 568, on: [lead("main", "main"), lead("dom", "domain"), ["diff", GAP], lead("warm", "warm"), lead("dom2", "domain")], moves: [...uneven(72, "email"), ...fallIn(284, { len: 8 }), { at: 408, len: 8, up: 1, curve: "toss" }, ...duck(556)] },
    { id: "main", say: "main", edge: "floor", x: L, align: "l", size: T, in: 160, out: 270, on: lead("dom", "domain"), moves: [...rise(171), ...duck(244, { len: 8 })] },
    { id: "dom", say: "domain", edge: "floor", x: L, align: "l", size: T, in: 180, out: 262, moves: [...rise(188), ...duck(236, { len: 8 })] },

    // in on top, out below
    { id: "spam", say: "spam", edge: "under", size: fit("spam", 920, FACE), set: true, in: 264, out: 420, moves: [{ at: 266, len: 9, up: 1 },
      // each mail that goes in makes it larger
      { at: 292, len: 5, s: 1.06 }, { at: 348, len: 5, s: 1.14 }, { at: 368, len: 5, s: 1.24 }, { at: 387, len: 4, s: 1.36 }, { at: 394, len: 3, s: 1.24 }, { at: 399, len: 3, s: 1.1 }, { at: 403, len: 7, up: -0.05, curve: "fall" }] },
    goesIn("inv", "invoices", 318, 340, 1000, 196, 402), goesIn("con", "contracts", 344, 360, 1000, 196, 397), goesIn("ord", "orders", 365, 379, 1000, 196, 392),
    { id: "again", say: "again,", edge: "a1", x: L, align: "l", size: fit("properly.", 900, FACE), in: 400, out: 438, moves: [...rise(408), ...duck(429)] },
    { id: "properly", say: "properly.", edge: "a1", x: L, align: "l", size: fit("properly.", 900, FACE), in: 430, out: 456, moves: [...rise(434), ...duck(449)], last: 440 },

    { id: "diff", say: "different", edge: "mid", x: L, align: "l", size: fit("different", 900, FACE), ink: GREEN, in: 450, out: 494, moves: [...rise(456), ...duck(486)] },
    { id: "dom2", say: "domain", edge: "floor", x: L, align: "l", size: T, ink: GREEN, in: 460, out: 556, moves: rise(465) },
    { id: "warm", say: "warm", edge: "mid", x: L, align: "l", size: T, ink: GREEN, in: 490, out: 568, moves: [{ at: 492, len: 8, up: 0.3 }, { at: 508, len: 8, up: 0.52 }, { at: 524, len: 8, up: 0.76 }, { at: 540, len: 8, up: 1 }, ...duck(556)] },

    // one letter stays and rolls
    { id: "inb", say: "inbox", edge: "under", size: BIG, in: 574, out: 730, tease: true, moves: [{ at: 0, len: 0, part: "o", up: -3 }, { at: 578, len: 11, part: "inb", up: 1 }, { at: 578, len: 11, part: "x", up: 1 }, { at: 637, len: 0, part: "o", up: 1, ink: GREEN }, { at: 712, len: 6, up: -0.05, curve: "soft" }] },
    { id: "ball", say: "o", edge: "floor", x: oX, size: T, ink: GREEN, start: { up: 1 }, in: 556, out: 638, loose: 626,
      moves: [{ at: 557, len: 18, s: BIG / T }, ...rollTo(558, "o", 160 - oX, { len: 20, roll: "free" }), ...rollTo(579, "o", holeX - oX + 44, { len: 36, curve: "glide", roll: "free" }), ...rollTo(615, "o", holeX - oX, { len: 10, curve: "soft", roll: "free", sound: false }),
        { at: 627, len: 9, lift: -(inboxY - RIM), spin: 180, curve: "fall", sound: "cup" }] },
    { id: "reply", say: "reply", edge: "rim", size: fit("reply", 860, FACE), ink: GREEN, in: 668, out: 726, moves: [...peek(671, 0.34), ...rise(690), ...duck(712)], last: V.reply + 6 },

    // the name is the last tower: every line lifts what stands on it
    { id: "name", say: "Mailinfra.co", edge: "end", x: L, align: "l", size: NAME, in: 718, on: ["free", 52], moves: [...rise(720), { at: 721, len: 0, part: [11], x: 400, up: 1, ink: GREEN }, ...rollTo(768, [11], 0, { len: 30, curve: "land" })] },
    { id: "free", say: "Start free.", edge: "end", x: L, align: "l", size: PAY, in: 738, on: ["pay2", 34], moves: rise(741) },
    { id: "pay2", say: "Only pay when it works.", edge: "end", x: L, align: "l", size: PAY, in: 750, moves: rise(754) },
    ...crowd,
  ],
  rest_from: 764,
  bed: [
    { from: 0, to: 262, chord: ["D2", "A2", "D3", "F#3"], db: -38, fade: 20, fall: 30 }, { from: 300, to: 470, chord: ["B1", "F#2", "D3"], db: -38, fade: 30, fall: 20 },
    { from: 455, to: 600, chord: ["G2", "D3", "B3"], db: -38, fade: 30, fall: 26 }, { from: 636, to: 840, chord: ["D2", "A2", "D3", "F#3"], db: -36, fade: 10, fall: 40 },
  ],
};
