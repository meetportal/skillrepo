import { Film, Item, handOver, knock } from "../kits/two-halves/film";
import { fit, layout, startX, widthOf } from "../kits/two-halves/type";

// Do grahak. Word starts come from the waveform (tools/voice_onsets.py).
const T = {
  naya: -6, grahak: 17, pehle: 51, din: 62, poora: 87, udhaar: 106, mana: 140,
  domain: 194, again: 180, poori: 244, list: 251, spam: 274,
  who: 307, whoTwo: 326, turn: 336, alag: 370, domains: 386, roz: 418, thoda: 431, leta: 446, deta: 482, days: 500,
  reply: 618, gaya: 630, name: 669, free: 725, start: 739, paise: 765, jab: 797, kaam: 800, cross: 799,
};
const CREAM = "#F8EDD6", MAROON = "#561024", SAFFRON = "#F7A11A";
const face = { font: "funnel", wght: 800, track: -0.008 };
const A = 525, B = 1045, C = 540;                       // the seats never move in this film: y in the frame minus the seat
const L = 90, M = 900;
const a = (y: number) => y - A, b = (y: number) => y - B, x = (v: number) => v - C;
const LINE = fit("naya domain", M, 300, face), NO = Math.min(fit("mana.", M, 400, face), fit("spam.", M, 400, face)), NOY = 1135;
const noun = L + widthOf("naya grahak", { ...face, size: LINE }) - widthOf("grahak", { ...face, size: LINE });
const R = 400, SUN = [C, 785 + R] as const, LOW = 1780;  // the whole lot: one disc that hangs from the border, and where it lies when it is refused
const LOT = fit("udhaar.", 610, 300, face);
// trust: where the border stands between the letters
const TRUST = fit("bharosa", M, 400, face), TRUSTY = 890;
const gapOf = (say: string, size: number, left: number, n: number) => { const l = layout(say, { ...face, size }), g = l.glyphs; return Math.round(left + startX(l, 0, "l") + (g[n - 1]!.x1 + g[n]!.x0) / 2); };
const gap = (n: number) => gapOf("bharosa", TRUST, L, n);
const TRIPS = 430, TRIP = 17, back = (n: number) => TRIPS + n * TRIP + 15;   // three times there and back: every day
const STRIP = gap(1), ROOM = STRIP + 80, WIDE = L + M - ROOM;
const DAYS = [T.days, 510, 521, 532, 544];
// the name: the border stands between Mail and infra
const NAME = fit("Mailinfra", M, 400, face), NL = L, CUT = gapOf("Mailinfra", NAME, NL, 4), IN = CUT + 54, OFFER = Math.min(fit("start", CUT - 50 - NL, 200, face), fit("tab, jab", L + M - IN, 200, face), 122);
const COIN = 140, COINY = 1560, LEFT = CUT / 2, RIGHT = (CUT + 1080) / 2;
const hop = (at: number, to: number, top: number, y: number, len = 18) => [{ at, len, curve: "even" as const, x: to }, { at, len: len / 2, curve: "soft" as const, y: top }, { at: at + len / 2, len: len / 2, curve: "leave" as const, y }];
const lot = (first: string, second: string, at: number, two: number, end: number, drop: number): Item => ({ side: "a", kind: "word", say: `${first}\n${second}`, x: 0, y: a(1132), size: LOT, lead: 0.92, beats: [at, two], in: { at, from: "bottom", len: 9 }, show: [0, end], keys: [{ at: drop, len: 14, curve: "leave", y: a(1132) + LOW - SUN[1] }] });

export const film: Film = {
  id: "299-hinglish-two-halves", frames: 840,
  look: { a: { ground: CREAM, ink: MAROON }, b: { ground: MAROON, ink: CREAM }, ...face },
  border: {
    x: C, y: 785, angle: 0,
    keys: [
      ...knock(T.grahak, { from: 785, px: -20 }), ...knock(T.din, { from: 785, px: -14 }),
      { at: T.poora - 8, len: 20, curve: "glide", y: 1990 },          // he takes the lot
      { at: T.mana - 8, len: 11, curve: "leave", y: 785 },            // mana.
      { at: T.poori - 20, len: 18, curve: "glide", y: 1990 },          // once more, the same
      { at: T.spam - 9, len: 15, curve: "leave", y: -70 },            // and now he is out of the picture
      { at: T.turn - 2, len: 1, curve: "cut", x: STRIP },
      { at: T.turn, len: 30, curve: "hand", angle: 90, carry: 0 },    // the other one opens a narrow door
      ...DAYS.map((at, i) => ({ at, len: 8, curve: "soft" as const, x: gap(i + 2) })),
      { at: 556, len: 15, curve: "hand", x: 1110 },
      { at: 600, len: 1, curve: "cut", x: C, y: 1990 }, { at: 600, len: 1, curve: "cut", angle: 0, carry: 0 },
      { at: 601, len: 15, curve: "soft", y: 785 },
      { at: T.name - 9, len: 26, curve: "hand", x: CUT, angle: 90, carry: 0 },
    ],
  },
  items: [
    // the whole lot
    {
      id: "lot", side: "across", kind: "disc", x: C, y: 1560, r: R, tone: SAFFRON, set: true,
      keys: [
        { at: -4, len: 21, curve: "glide", y: SUN[1] }, ...knock(T.grahak, { from: SUN[1], px: -20 }), { at: 38, len: 14, curve: "hand", y: SUN[1] + 70 }, { at: 53, len: 9, curve: "leave", y: SUN[1] }, ...knock(T.din, { from: SUN[1], px: -14 }),
        { at: T.mana - 9, len: 14, curve: "leave", y: LOW }, { at: T.again, len: 20, curve: "glide", y: SUN[1] }, { at: T.spam - 10, len: 14, curve: "leave", y: LOW },
        { at: T.turn - 2, len: 30, curve: "hand", y: 2120 }, ...[2030, 1940, 1850].flatMap((y, n) => [{ at: TRIPS + n * TRIP, len: 6, curve: "soft" as const, y: y + 90 + 45 }, { at: back(n), len: 8, curve: "soft" as const, y }]), ...DAYS.map((at, n) => ({ at, len: 8, curve: "soft" as const, y: 1815 - n * 35 })),
        { at: 556, len: 20, curve: "hand", y: 1450 },                 // now it is his
        { at: 599, len: 21, curve: "glide", x: L + M - 110, r: 110 }, { at: 599, len: 17, curve: "glide", y: 625 }, { at: 616, len: 7, curve: "leave", y: 785 - 110 },
        { at: T.name - 9, len: 26, curve: "hand", x: LEFT, y: COINY, r: COIN },
        ...hop(T.cross, RIGHT, COINY - 70, COINY, 22),
      ],
    },
    // one customer
    { side: "a", kind: "word", say: "naya", align: "l", x: x(L), y: a(480), size: LINE, in: { at: T.naya, from: "border" }, show: [0, T.spam + 8] },
    { side: "a", kind: "word", say: "grahak", align: "l", x: x(noun), y: a(480), size: LINE, in: { at: T.grahak - 3, from: "border" }, out: { at: T.domain - 11, len: 8, to: "top" } },
    { side: "a", kind: "word", say: "domain", align: "l", x: x(noun), y: a(480), size: LINE, in: { at: T.domain - 3, from: "bottom", len: 9 }, show: [0, T.spam + 8] },
    { side: "a", kind: "word", say: "pehle hi din", align: "l", x: x(L), y: a(655), size: LINE, beats: [T.pehle - 2, 60, 63], in: { at: T.pehle, from: "border" }, show: [0, T.spam + 8] },
    lot("poora", "udhaar.", T.poora, T.udhaar, T.mana + 4, T.mana - 9),
    lot("poori", "list.", T.poori - 5, T.list - 3, T.spam + 6, T.spam - 10),
    { side: "b", kind: "word", say: "mana.", align: "l", x: x(L), y: b(NOY), size: NO, show: [T.mana - 9, 200], out: { at: T.again - 7, len: 8, to: "left" } },
    { side: "b", kind: "word", say: "spam.", align: "l", x: x(L), y: b(NOY), size: NO, show: [T.spam - 9, 330], out: { at: T.who - 9, len: 9, to: "left" } },
    // the other one
    { side: "b", kind: "word", say: "samajhdaar\ngrahak?", align: "l", x: x(L), y: b(690), size: fit("samajhdaar", M, 300, face), lead: 1.05, keys: [{ at: T.turn + 9, len: 21, curve: "hand", x: x(ROOM), s: WIDE / M }], beats: [T.who - 2, T.whoTwo - 2], in: { at: T.who, from: "bottom", len: 10 }, out: { at: T.domains - 12, len: 8, to: "top" } },
    { side: "a", kind: "word", say: "alag domains", x: x(STRIP / 2 + 58), y: a(775), rot: -90, size: fit("alag domains", 960, 200, face), beats: [T.alag - 2, T.domains - 2], in: { at: T.alag, from: "left", len: 12 }, out: { at: 473, len: 9, to: "left" } },
    { side: "b", kind: "word", say: "roz\nthoda", align: "l", x: x(ROOM), y: b(640), size: fit("thoda", WIDE, 400, face), lead: 0.9, beats: [T.roz - 2, T.thoda - 2], in: { at: T.roz, from: "bottom", len: 10 }, out: { at: 472, len: 8, to: "top" } },
    handOver({ kind: "disc", r: 80, tone: SAFFRON, set: true, show: [TRIPS, 482] }, { from: [600, 1840], to: [600, 1840], at: TRIPS, len: 1, keys: [0, 1, 2].flatMap((n) => [...hop(TRIPS + n * TRIP, STRIP / 2, 1370 + n * 50, 1440 + n * 90, 8), ...hop(TRIPS + n * TRIP + 10, 600, 1380 + n * 20, 1840 - n * 90, 7)]) }),
    // trust
    { side: "b", kind: "word", say: "mana.", align: "r", x: x(L + M), y: b(TRUSTY), size: TRUST, set: true, in: { at: 482, from: "bottom", len: 7 }, show: [0, 575] },
    { side: "a", kind: "word", say: "bharosa", align: "l", x: x(L), y: a(TRUSTY), size: TRUST, last: 560, in: { at: T.days - 4, from: "bottom", len: 8 }, out: { at: 590, len: 9, to: "left" } },
    // the answer, where the first one was
    { side: "b", kind: "word", say: "haan.", align: "l", x: x(L), y: b(NOY + 15), size: fit("haan.", M, 500, face), in: { at: 630, from: "left", len: 7 }, show: [0, 690], out: { at: T.name - 12, len: 9, to: "left" } },
    { side: "a", kind: "word", say: "reply aa gaya", align: "l", x: x(L), y: a(440), size: fit("reply aa gaya", M, 300, face), beats: [T.reply - 3, 617, 620], in: { at: T.reply, from: "bottom", len: 8 }, out: { at: T.name - 15, len: 8, to: "top" } },
    // the name
    { side: "across", kind: "word", say: "Mailinfra", align: "l", x: NL, y: 525, size: NAME, in: { at: 683, from: "border", len: 12 } },
    { side: "b", kind: "word", say: ".co", align: "r", x: x(L + M), y: b(525 + NAME * 0.84), size: NAME, in: { at: 704, from: "border", len: 11 } },
    { side: "a", kind: "word", say: "free\nmein\nstart\nkaro.", align: "l", x: x(NL), y: a(928), size: OFFER, lead: 1, beats: [T.free, 733, T.start, 746], in: { at: T.free, from: "bottom", len: 9 } },
    { side: "b", kind: "word", say: "paise\ntab, jab\nkaam\nkare.", align: "l", x: x(IN), y: b(928), size: OFFER, lead: 1, beats: [T.paise - 5, T.paise - 3, T.paise - 1, T.paise - 1, T.paise], in: { at: T.paise, from: "bottom", len: 9 } },
  ],
  rest_from: 765,
  bed: [{ from: 0, to: 132, chord: ["C3", "G3"], db: -38, fade: 20, fall: 6 }, { from: 184, to: 266, chord: ["C3", "G3"], db: -38, fade: 16, fall: 6 }, { from: 336, to: 580, chord: ["A2", "E3", "C4"], db: -38, fade: 40 }, { from: 612, to: 840, chord: ["C3", "G3", "E4"], db: -36, fade: 20 }],
  sounds: [
    { f: T.grahak, s: "press", note: "C3", db: -18 }, { f: T.din, s: "press", note: "C3", db: -22 }, { f: T.grahak + 2, s: "tap", note: "C4", db: -28 }, { f: T.pehle + 2, s: "tap", note: "G3", db: -30 },
    { f: T.poora - 8, s: "slide", len: 18, db: -24 }, { f: T.udhaar + 2, s: "press", note: "C3", db: -22 },
    { f: T.mana + 2, s: "thud", note: "C2", db: -12 }, { f: T.mana + 4, s: "press", note: "G2", db: -20 },
    { f: T.domain + 4, s: "tap", note: "C4", db: -26 }, { f: T.again, s: "drag", len: 20, db: -30 }, { f: T.poori - 20, s: "slide", len: 16, db: -24 }, { f: T.list + 2, s: "press", note: "C3", db: -22 },
    { f: T.spam + 5, s: "thud", note: "C2", db: -10 }, { f: T.spam + 5, s: "deep", note: "G1", db: -18 },
    { f: T.turn + 4, s: "slide", len: 24, db: -28 }, { f: T.turn + 28, s: "click", db: -24 }, { f: T.alag + 2, s: "tap", note: "A3", db: -30 }, { f: T.roz + 2, s: "tap", note: "E3", db: -30 }, { f: T.thoda + 2, s: "tap", note: "E3", db: -30 },
    ...[0, 1, 2].flatMap((n) => [{ f: TRIPS + n * TRIP + 8, s: "pluck", note: "A4", db: -23 }, { f: back(n) + 2, s: "pluck", note: ["C4", "D4", "E4"][n]!, db: -22 }]),
    ...DAYS.map((f, i) => ({ f: f + 5, s: "key", note: ["A3", "C4", "D4", "E4", "G4"][i]!, db: -20 })),
    { f: 556, s: "slide", len: 14, db: -26 }, { f: 571, s: "pluck", note: "A4", db: -17 }, { f: 573, s: "press", note: "A2", db: -20 },
    { f: 601, s: "slide", len: 14, db: -26 }, { f: 615, s: "press", note: "C3", db: -18 }, { f: 623, s: "pluck", note: "C5", db: -18 }, { f: 632, s: "pluck", note: "E5", db: -24 },
    { f: T.name - 9, s: "slide", len: 22, db: -28 }, { f: T.name + 16, s: "press", note: "C3", db: -22 }, { f: 694, s: "click", db: -22 }, { f: 694, s: "pluck", note: "G4", db: -22 }, { f: 714, s: "tap", note: "C4", db: -26 },
    { f: T.free + 2, s: "tap", note: "G3", db: -30 }, { f: T.paise + 2, s: "tap", note: "C4", db: -30 }, { f: T.cross + 22, s: "pluck", note: "C5", db: -16 }, { f: T.cross + 22, s: "press", note: "C3", db: -20 }, { f: T.cross + 24, s: "pluck", note: "G4", db: -24 },
  ],
};
