import { at, deal, Film, flip, Look, Move, push, slump, typed, useLook } from "../kits/plain-cards";

/** Do subah: what goes out at night comes back in the morning. */
const SKY = "#6EC1EC", WHITE = "#FFFDF8", BROWN = "#40200F", CORAL = "#FF6B4F";
const look: Look = useLook({ ground: SKY, card: WHITE, ink: BROWN, back: WHITE, font: "bricolage", w: 520, h: 728, r: 42, track: -0.02, shadow: "#1A120E", line: "#99623F" });
// frames, from the waveform
const T = { sunset: 36, night: 43, full: 57, main: 58, cold: 66, sent: 93, dawn: 104, failed: 121, more: 153, invoice: 164, empty: 216, slump: 254, sweep: 283, tidy: 300, alag: 324, mails: 352, go: 384, ask: 410, only: 440, out: 477, agli: 491, reply: 540, reply2: 571, call: 589, kal: 619, close: 647, open: 661, free: 704, pay: 747, gone: 797, dot: 806, end: 840 };
const EDGE = 5; // frames from the start of that turn to its edge
const X = 540, BIG = 1.7, HORIZON = 1490, S = 1.36, PILE = 890, SMALL = 0.58, STEP = 338, TWO = 0.9, END = 1.76;
const mails = ["e1", "e2", "e3", "e4", "e5", "e6", "e7"], pile = [...mails, "inv", "empty"], alag = ["a1", "a2", "a3"], drops = ["m1", "m2", "m3"];
/** the pile leans a little more with every card */
const lean = (i: number) => ({ x: X - 26 + i * 11 + (i % 2 ? 13 : -9), y: PILE + 8 - i * 7 + (i % 3) * 9, rot: [-3, 2, -1.5, 4, 1, 5, 3, 1.5, 6][i]!, s: S, lv: i + 1 });
const NAME = "Mailinfra.co", NS = 158, NY = 764, name = typed(NAME, "bricolage", NS, { track: look.track });
// the point of the name: the smallest drawing in it that stands on the base line
const dot = name.loops.map((l) => { const x = l.map((p) => p[0]), y = l.map((p) => p[1]); return { x: (Math.min(...x) + Math.max(...x)) / 2, y: (Math.min(...y) + Math.max(...y)) / 2, w: Math.max(...x) - Math.min(...x), h: Math.max(...y) - Math.min(...y) }; }).filter((q) => q.y > 0 && q.h < NS * 0.3 && Math.abs(q.w - q.h) < 6).sort((a, b) => b.x - a.x)[0]!;

export const film: Film = {
  id: "289-hinglish-plain-cards", frames: T.end, look,
  cards: [
    // the sun is a round card; its other side is the answer
    { id: "sun", color: CORAL, w: 540, hh: 540, r: 270, x: X, y: 1060, z: -20, back: { word: "Kal\nsubah.", size: 138, color: CORAL, ink: BROWN } },

    { id: "day", word: "Subah.", size: 136, wy: -210, back: { word: "Kal raat", size: 116, color: BROWN, ink: WHITE }, x: X, y: HORIZON, s: BIG, z: 0 },
    { id: "main", word: "Main\ndomain", size: 112, wy: -190, back: { word: "Agli subah.", size: 91 }, s: S, y: 2600, z: 20 },
    ...mails.map((id, i) => ({ id, word: "Cold email", size: 84, wy: -284, back: { word: "Delivery\nfailed.", size: 112, color: BROWN, ink: WHITE }, x: X, y: 1250, s: S, z: 10 - i, from: T.main + 14, read: i === 0 })),
    { id: "inv", word: "Invoice\nmila hi\nnahi.", size: 116, wy: 50, color: BROWN, ink: WHITE, z: 40 },
    { id: "empty", z: 41 },
    ...drops.map((id, i) => ({ id, word: "Cold email", size: 94, wy: -284, x: X + (i - 1) * STEP, y: 880, s: SMALL, z: 50 + i, from: T.mails - 1, read: i === 1 })),
    { id: "a1", word: "Alag\ndomain", size: 128, wy: -20, z: 60 }, { id: "a3", word: "Alag\ndomain", size: 128, wy: -20, z: 61 }, { id: "a2", word: "Alag\ndomain", size: 128, wy: -20, z: 62 },
    { id: "again", word: "Cold\nemail", color: BROWN, ink: WHITE, size: 124, wy: -60, x: -400, y: 1165, s: 0.72, rot: -7, z: 70, read: false },
    { id: "bill", word: "Invoice", size: 124, wy: -60, x: 1500, y: 1165, s: 0.72, z: 71 },
    { id: "r1", word: "Haan.", size: 138, wy: 20, z: 80, until: T.open - 1 },
    { id: "r2", word: "Kab call\nkarein?", size: 112, wy: 20, turn: 180, z: 81, until: T.open - 1 },
    { id: "free", word: "Free mein\nstart karo.", size: 68, wy: -243, back: { word: "Paise tab,\njab kaam kare.", size: 68 }, x: X, y: 2700, s: END, z: 92 },

  ],
  moves: [
    // the first morning
    { card: "sun", at: -5, len: 38, to: { y: 826 }, curve: "glide" },
    { card: "sun", at: T.sunset, len: 9, to: { y: 2300 }, curve: "fall" },
    { card: "sun", at: T.full + 14, len: 0, to: { y: 2600 } },
    // the card turns over and is the night
    ...flip("day", { at: T.night, len: 14, lift: 0 }),
    { card: "day", at: T.full, len: 14, to: { y: 960, w: 800, hh: 1300, r: 0, wy: -352 }, curve: "glide" },
    { card: "main", at: T.main, len: 15, to: { x: X, y: 1250 }, curve: "slide", lift: 90, hit: "card" },
    { card: "e1", at: T.cold, len: 11, by: { y: -262 }, curve: "soft", hit: "slide", db: -24 },
    ...mails.map((card, i): Move => ({ card, at: T.sent + Math.round(i * 1.6), len: 11, to: { x: X + [0, -190, 210, -90, 120, -250, 40][i]!, y: -620, rot: [0, -9, 10, -4, 6, -13, 2][i]! }, curve: "leave", hit: i % 2 ? false : "slide", db: -25 })),
    { card: "day", at: T.dawn, len: 15, to: { y: -1300 }, curve: "hand" },
    { card: "main", at: T.dawn, len: 17, to: { y: PILE }, curve: "hand" },
    // everything comes back, turned over
    ...mails.map((card, i): Move => { const hit = i ? T.more + Math.round((i - 1) * 2.2) : T.failed + 2, len = i ? 11 : 12; return { card, at: hit - len, len, z: 30 + i, zAt: 0,  to: { ...lean(i), turn: 180 }, curve: "slide", lift: 90, flex: 20, hit: "card", db: i ? -19 : -15 }; }),
    ...mails.map((card): Move => ({ card, at: T.dawn + 1, len: 0, to: { wy: -165 } })),
    { card: "inv", at: T.invoice - 13, len: 0, to: { x: X + 120, y: -620, rot: 12, s: S } },
    { card: "inv", at: T.invoice - 11, len: 13, to: lean(7), curve: "slide", lift: 90, flex: 24, hit: "card", db: -14 },
    // the empty one, laid down softly
    { card: "empty", at: T.empty - 16, len: 0, to: { x: 300, y: -620, rot: -14, s: S } },
    { card: "empty", at: T.empty - 14, len: 24, to: lean(8), curve: "glide", lift: 60, hit: "tap", db: -26 },
    ...pile.map((card, i): Move => ({ card, at: T.slump - 14, len: 14, by: { rot: i * 0.35, x: i * 2.4 }, curve: "fall" })),
    ...slump(pile, { at: T.slump, dir: 1, far: 350, down: 520, turn: 40, len: 26 }),
    { card: "main", at: T.slump + 2, len: 8, to: { rot: -5, x: X - 14 }, curve: "soft" },
    ...pile.map((card, i): Move => ({ card, at: T.sweep + Math.round((8 - i) * 0.7), len: 12, by: { x: 900, y: 1500, rot: 20 }, curve: "leave", hit: i % 4 ? false : "slide", db: -25 })),
    { card: "main", at: T.tidy, len: 5, to: { rot: 0 }, curve: "soft", hit: "tap", db: -18 },
    { card: "main", at: T.tidy + 10, len: 18, to: { y: 2320 }, curve: "glide", hit: "slide", db: -25 },
    // one mail each, one after the other
    ...deal(["a1", "a3", "a2"], { at: T.alag, each: 0, from: [1600, 1000], spin: 14, to: () => ({ x: X, y: 860, s: 1.2, rot: 0, lv: 1 }) }).map((m) => (m.card !== "a2" && m.hit ? { ...m, hit: false as const } : m)),
    // one is three, with sky between them
    ...alag.map((card, i): Move => ({ card, at: T.alag + 23, len: 15, to: { x: X + (i - 1) * STEP, y: 880, s: SMALL }, curve: "soft", hit: i ? false : "slide", db: -18 })),
    ...drops.flatMap((card, i): Move[] => [
      { card, at: T.mails + [10, 4, 16][i]!, len: 10, by: { y: -124 }, curve: "soft", hit: "slide", db: -24 },
      { card, at: T.go + [6, 0, 12][i]!, len: 12, to: { y: -400 }, curve: "leave" }]),
    ...alag.map((card, i): Move => ({ card, at: T.ask - 14 + i, len: 11, to: { x: -500 - (2 - i) * STEP }, curve: "leave", hit: i ? false : "slide", db: -26 })),
    { card: "main", at: T.ask - 7, len: 16, to: { y: 960 }, curve: "glide", hit: "tap", db: -20 },
    // only one thing may lie on it
    { card: "again", at: T.only - 20, len: 16, to: { x: 322, lv: 1 }, curve: "slide", hit: "card", db: -22 },
    { card: "bill", at: T.only + 3, len: 15, to: { x: X, lv: 1 }, curve: "slide", hit: "tap", db: -24 },
    ...push("again", { by: "bill", at: T.only + 3, len: 15, dir: "left", db: -15 }),
    { card: "again", at: T.only + 18, len: 8, to: { x: -420 }, curve: "leave" },
    { card: "bill", at: T.out, len: 13, to: { y: -500 }, curve: "leave", hit: "slide", db: -23 },
    // the second morning
    { card: "main", at: T.agli, len: 15, to: { y: HORIZON, s: BIG, turn: 180 }, curve: "glide", hit: "snap", db: -18 },
    { card: "main", at: T.agli + 7, len: 0, to: { wy: -155 } },
    { card: "sun", at: T.agli + 11, len: 0, to: { y: 1300 } },
    { card: "sun", at: T.agli + 14, len: 24, to: { y: 770 }, curve: "soft" },
    // the sun stands alone over what comes back
    { card: "main", at: T.reply - 13, len: 18, to: { y: 3100 }, curve: "glide" },
    { card: "sun", at: T.reply - 13, len: 18, to: { y: 420 }, curve: "glide" },
    ...["r1", "r2"].flatMap((card, i): Move[] => { const hit = i ? T.reply2 : T.reply; return [
      { card, at: hit - 16, len: 0, to: { x: i ? 700 : 380, y: -500, rot: i ? 14 : -14, s: TWO } },
      { card, at: hit - 14, len: 16, to: { x: i ? 785 : 295, y: 780 + i * 20, rot: i ? 2 : -2.5, lv: 1 }, curve: "slide", lift: 90, flex: 22, hit: "card", db: -16 }]; }),
    ...flip("r2", { at: T.call - 3, len: 12 }),
    // it goes down, turns over and comes up again as a card
    { card: "sun", at: T.kal - 20, len: 15, to: { y: 1560 }, curve: "hand" },
    { card: "sun", at: T.kal - 9, len: 14, to: { turn: 180 }, curve: "glide", hit: "snap", db: -15 },
    { card: "sun", at: T.kal - 5, len: 0, to: { w: look.w, hh: look.h, r: look.r, s: TWO, wy: -122 } },
    { card: "sun", at: T.kal - 2, len: 11, z: "top", zAt: 0, to: { y: 1296, rot: -3, lv: 2 }, curve: "soft", hit: "card", db: -17 },
    // the pack parts
    { card: "sun", at: T.close, len: 14, to: { x: X, y: 960, s: END, rot: 0, lv: 1, wy: -50 }, curve: "glide", hit: "slide", db: -22 },
    ...["r1", "r2"].map((card, i): Move => ({ card, at: T.close + 2, len: 10, to: { x: i ? 700 : 380, y: 1000, rot: 0, s: TWO }, curve: "glide" })),

    // and turns back: there is only one sun
    { card: "sun", at: T.open, len: 18, to: { turn: 360, s: 0.74, y: 400 }, curve: "glide", hit: "snap", db: -17 },
    { card: "sun", at: T.open + EDGE, len: 0, to: { w: 540, hh: 540, r: 270 } },
    // one card, two sides: first the good news, then the better
    { card: "free", at: T.free - 15, len: 16, to: { y: 1571 }, curve: "slide", hit: "card", db: -16 },
    ...flip("free", { at: T.pay - 5, len: 13, lift: 0, db: -18 }),
    { card: "free", at: T.pay - 9, len: 8, to: { y: 1880 }, curve: "glide" },
    { card: "free", at: T.pay + 2, len: 9, to: { y: 1571 }, curve: "soft" },
    { card: "free", at: T.gone, len: 12, to: { y: 2800 }, curve: "leave", hit: "slide", db: -25 },
    // the sun is the point
    { card: "sun", at: T.dot, len: 17, to: { x: X + dot.x, y: NY + dot.y - dot.w * 0.04, s: (dot.w * 1.08) / 540 }, curve: "glide", hit: "pluck", db: -16 },
  ],
  texts: [
    { say: "Client:", on: "inv", x: -205, y: -272, size: 88, at: 0, align: "l" },
    { say: "Reply:", on: "empty", x: -205, y: -272, size: 88, at: 0, align: "l" },
    { say: "Reply:", on: "r1", x: -205, y: -272, size: 88, at: 0, align: "l", read: false },
    { say: "Reply:", on: "r2", back: true, x: -205, y: -272, size: 88, at: 0, align: "l", read: false },
    { say: "Reply:", on: "r2", x: -205, y: -272, size: 88, at: 0, align: "l", read: false },
    { say: NAME, x: X, y: NY, size: NS, at: T.close + 14, out: T.dot + 10, color: BROWN },
    // without its own point as soon as the sun covers it
    { say: "Mailinfra", x: X - name.w / 2, y: NY, size: NS, at: T.dot + 10, color: BROWN, align: "l", read: false },
    { say: "co", x: X + name.w / 2, y: NY, size: NS, at: T.dot + 10, color: BROWN, align: "r", read: false },
  ],
  camera: [{ at: T.gone + 4, len: 32, v: [540, 890, 1.09], curve: "glide" }],
  rest_from: T.free + 60,
  bed: [
    { from: 0, to: 120, chord: ["G2", "D3", "B3"], db: -38, fade: 20, fall: 10 },
    { from: 112, to: 252, chord: ["E2", "B2", "G3"], db: -36, fade: 20, fall: 5 },
    { from: 296, to: 490, chord: ["C3", "G3", "E4"], db: -39, fade: 30 },
    { from: 484, to: 626, chord: ["G2", "D3", "B3"], db: -37, fade: 24, fall: 6 },
    { from: 645, to: T.end, chord: ["G2", "D3", "B3", "G4"], db: -37, fade: 24, fall: 16 },
  ],
  notes: ["G4", "D4", "B3", "D4"],
  sounds: [
    { f: 1, s: "pluck", note: "G4", db: -27 }, { f: 9, s: "pluck", note: "B4", db: -28 }, { f: 17, s: "pluck", note: "D5", db: -29 },
    { f: T.agli + 15, s: "pluck", note: "G4", db: -27 }, { f: T.agli + 21, s: "pluck", note: "B4", db: -28 }, { f: T.agli + 27, s: "pluck", note: "D5", db: -28 },
    { f: T.slump + 20, s: "deep", note: "E2", db: -20 },
    { f: T.dot + 16, s: "glass", note: "D5", db: -24 }, { f: T.dot + 16, s: "glass", note: "G5", db: -28 },
  ],
};
void at;
