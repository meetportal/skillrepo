import { Film, Move, Word, chatter, duck, each, fallIn, fit, peek, rise, rollTo, row, setWord, slide, topOf } from "../kits/hidden-edge";

/** Quiet, please. The other mails of the firm are the crowd; they sit behind an edge of their own and watch one email try it twice. */
const FACE = "spartan", GREEN = "signal";
/** Word starts of the voice, in frames (tools/voice_onsets.py). */
const V = { quiet: 14, please: 24, lining: 54, email: 91, oh: 119, main: 174, domain: 191, crowd: 211, watch: 239, and: 265, spam: 289, invoices: 318, into: 346, after: 359, again: 404, properly: 438, different: 457, domain2: 467, warmed: 492, rush: 524, look: 569, roll: 591, inbox: 636, there: 670, reply: 692, start: 724, free: 740, name: 767 };

const T = fit("domain", 900, FACE), GAP = 26, L = 90, LINE = topOf("domain", T, FACE) + GAP;      // the tower: four lines of one size
const FLOOR = 1290, RIM = 850, MID = FLOOR - LINE;
const BIG = fit("inbox", 900, FACE), HOLE = setWord("inbox", FACE, BIG).glyphs[3]!, holeX = 540 + (HOLE.x0 + HOLE.x1) / 2, inboxY = RIM + 30 + topOf("inbox", BIG, FACE);
const D = setWord("domain", FACE, T, { align: "l" }).glyphs[1]!, oX = L + (D.x0 + D.x1) / 2;
const NAME = fit("Mailinfra.co", 900, FACE), PAY = fit("Only pay when it works.", 900, FACE);

/** They are lining up: every letter stops at a height of its own; on the last word they are one line. */
const uneven = (at: number, say: string): Move[] => [...[...say].map((_, i): Move => ({ at: at + 4 * i, len: 9, up: [0.86, 1.14, 0.93, 1.1, 0.84][i % 5]!, part: [i] })), ...[...say].map((_, i): Move => ({ at: V.email + 3 + 2 * i, len: 6, up: 1, part: [i], sound: i % 2 ? false : "stand" }))];

// ---------- the crowd
const CR = fit("invoices quotes", 980, FACE), crowd = each(row(["invoices", "quotes"], { id: "c", edge: "stand", size: CR, face: FACE, centre: true, stand: "base", set: true, start: { up: 0.8 } }), (i) => [
  ...chatter(i, 0, 12, { low: 0.62, high: 1 }), { at: 13 + i, len: 6, up: 0.2, curve: "land" }, { at: 30, len: 10, up: -0.05 },
  ...peek(70 + 22 * i, 0.6), { at: V.oh - 1, len: 5, up: 0.96, curve: "toss" }, { at: V.oh + 5 + 3 * i, len: 7, up: 0.24, curve: "soft" },                                          // they look; oh no
  { at: V.main + 3 * i, len: 9, up: 0.5 }, ...duck([V.crowd + 5, V.watch + 2][i]!, { len: 6 }),                                // they cannot watch
  ...peek(V.domain2 + 8 + 50 * i, 0.5), { at: V.look + [4, 28][i]!, len: 14, up: 0.66, curve: "glide", sound: false }, { at: V.inbox - 16, len: 9, up: 0.5, curve: "soft", sound: false },       // they follow the o
  { at: V.inbox + 3 + 2 * i, len: 6, up: 1.1, curve: "toss" }, { at: V.inbox + 9 + 2 * i, len: 6, up: 0.9, curve: "fall", sound: false }, ...chatter(i, V.inbox + 16, V.there - 6, { low: 0.7, high: 1 }),
  { at: V.there - 2, len: 8, up: 0.5 }, ...duck(V.start - 12 + 2 * i), ...peek(788 + 6 * i, 0.5, { sound: false }), ...(i === 0 ? duck(820) : []),
] as never);

// ---------- what fell into the spam comes out again when the film runs back
const goesIn = (id: string, say: string, at: number, falls: number, from: number, size: number, back: number): Word => ({
  id, say, edge: "rim", size, x: 540, stand: "base", start: { up: 1, x: from }, in: at, out: back + 16, set: id !== "inv",
  moves: [...slide(at, 0, { len: 15, curve: "land" }), { at: falls, len: 9, up: -0.1, curve: "fall" }, { at: back, len: 4, up: 1, curve: "toss" }, { at: back + 3, len: 7, x: from, curve: "fall", sound: false }],
});

export const film: Film = {
  id: "316-english-hidden-edge", frames: 840,
  look: { ground: "#EADFC8", ink: "#1C1A17", signal: "#1F8A3B", face: FACE },
  edges: [
    { id: "floor", y: FLOOR, moves: [{ at: 246, len: 20, y: RIM }, { at: 449, len: 14, y: FLOOR }, { at: 556, len: 24, y: RIM }] },
    { id: "mid", y: MID }, { id: "rim", y: RIM }, { id: "under", y: RIM + 20, shows: "below" },
    { id: "stand", y: 1230, moves: [{ at: 14, len: 20, y: 1610 }] },
    { id: "q1", y: 800 }, { id: "q2", y: 1020 }, { id: "a1", y: 1130 },
    { id: "end", y: 1190 },
  ],
  words: [
    { id: "quiet", say: "Quiet,", edge: "q1", size: fit("Quiet,", 880, FACE), out: 60, moves: [...rise(11), ...duck(45)] },
    { id: "please", say: "please.", edge: "q2", x: 985, align: "r", size: 190, out: 60, moves: [...rise(22), ...duck(47)], last: V.please + 4 },

    // one under the other, each lifts what stands on it
    { id: "cold", say: "cold", edge: "floor", x: L, align: "l", size: T, in: 52, out: 568, on: ["email", GAP], moves: [...uneven(54, "cold"), ...fallIn(268, { len: 10 }), { at: 405, len: 8, up: 1, curve: "toss" }, ...duck(556)] },
    { id: "email", say: "email", edge: "floor", x: L, align: "l", size: T, in: 70, out: 568, on: [["main", GAP], ["dom", GAP], ["diff", GAP], ["warm", GAP], ["dom2", GAP]], moves: [...uneven(72, "email"), ...fallIn(272, { len: 10 }), { at: 406, len: 8, up: 1, curve: "toss" }, ...duck(556)] },
    { id: "main", say: "main", edge: "floor", x: L, align: "l", size: T, in: 160, out: 270, on: ["dom", GAP], moves: [...rise(171), ...duck(244, { len: 8 })] },
    { id: "dom", say: "domain", edge: "floor", x: L, align: "l", size: T, in: 180, out: 262, moves: [...rise(188), ...duck(236, { len: 8 })] },

    // in on top, out below
    { id: "spam", say: "spam", edge: "under", size: fit("spam", 800, FACE), in: 278, out: 420, moves: [{ at: 282, len: 9, up: 1 },
      // each mail that goes in makes it larger
      { at: 350, len: 10, s: 1.1 }, { at: 367, len: 10, s: 1.24 }, { at: 381, len: 4, s: 1.4 }, { at: 387, len: 5, s: 1.24 }, { at: 393, len: 5, s: 1.1 }, { at: 398, len: 5, s: 1 }, { at: 401, len: 7, up: -0.05, curve: "fall" }] },
    goesIn("inv", "invoices", 318, 342, 1000, 210, 398), goesIn("pay", "payslips", 343, 359, 1000, 210, 391), goesIn("quo", "quotes", 359, 373, 1000, 210, 384),
    { id: "again", say: "again, properly.", edge: "a1", size: fit("again, properly.", 860, FACE), in: 400, out: 456, moves: [...rise(404, { part: "again," }), ...rise(432, { part: [6, 7, 8, 9, 10, 11, 12, 13, 14] }), ...duck(444)], last: 436 },

    { id: "diff", say: "different", edge: "mid", x: L, align: "l", size: fit("different", 900, FACE), ink: GREEN, in: 450, out: 494, moves: [...rise(456), ...duck(486)] },
    { id: "dom2", say: "domain", edge: "floor", x: L, align: "l", size: T, ink: GREEN, in: 460, out: 556, moves: rise(465) },
    { id: "warm", say: "warm", edge: "mid", x: L, align: "l", size: T, ink: GREEN, in: 490, out: 568, moves: [{ at: 492, len: 8, up: 0.3 }, { at: 508, len: 8, up: 0.52 }, { at: 524, len: 8, up: 0.76 }, { at: 540, len: 8, up: 1 }, ...duck(556)] },

    // one letter stays and rolls
    { id: "inb", say: "inbox", edge: "under", size: BIG, in: 596, out: 730, tease: true, moves: [{ at: 0, len: 0, part: "o", up: -3 }, { at: 600, len: 11, part: "inb", up: 1 }, { at: 600, len: 11, part: "x", up: 1 }, { at: 637, len: 0, part: "o", up: 1, ink: GREEN }, { at: 716, len: 6, up: -0.05, curve: "soft" }] },
    { id: "ball", say: "o", edge: "floor", x: oX, size: T, ink: GREEN, start: { up: 1 }, in: 556, out: 638, loose: 626,
      moves: [{ at: 558, len: 22, s: BIG / T }, ...rollTo(570, "o", holeX - oX, { len: 54, curve: "glide" }), { at: 627, len: 9, lift: -(inboxY - RIM), curve: "fall", sound: "cup" }] },
    { id: "reply", say: "reply", edge: "rim", size: fit("reply", 860, FACE), ink: GREEN, in: 668, out: 726, moves: [...peek(671, 0.34), ...rise(690), ...duck(716)], last: V.reply + 6 },

    // the name is the last tower: every line lifts what stands on it
    { id: "by", say: "Equipment by", edge: "end", x: L, align: "l", size: 92, in: 720, on: ["name", 30], stand: "base", moves: rise(722) },
    { id: "name", say: "Mailinfra.co", edge: "end", x: L, align: "l", size: NAME, in: 728, on: ["free", 34], moves: [...rise(730), { at: 731, len: 0, part: [11], x: 400, up: 1, ink: GREEN }, ...rollTo(768, [11], 0, { len: 30, curve: "land" })] },
    { id: "free", say: "Start free.", edge: "end", x: L, align: "l", size: 150, in: 738, on: ["pay2", 34], moves: rise(741) },
    { id: "pay2", say: "Only pay when it works.", edge: "end", x: L, align: "l", size: PAY, in: 750, moves: rise(754) },
    ...crowd,
  ],
  rest_from: 764,
  bed: [
    { from: 0, to: 262, chord: ["D2", "A2", "D3", "F#3"], db: -38, fade: 20, fall: 30 }, { from: 300, to: 470, chord: ["B1", "F#2", "D3"], db: -38, fade: 30, fall: 20 },
    { from: 455, to: 600, chord: ["G2", "D3", "B3"], db: -38, fade: 30, fall: 26 }, { from: 636, to: 840, chord: ["D2", "A2", "D3", "F#3"], db: -36, fade: 10, fall: 40 },
  ],
};
