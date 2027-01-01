import { deal, fan, Film, flip, gather, grid, grow, Look, play, pull, square, stack, take, toss, useLook, wear } from "../kits/plain-cards";

/** The rare card stays home. */
const ORANGE = "#CF4E26", CREAM = "#F7EAD3", NAVY = "#16234B";
const look: Look = useLook({ ground: ORANGE, card: CREAM, ink: NAVY, font: "young", w: 520, h: 720, r: 42, track: -0.012, back: CREAM });
// frames, from the waveform
const T = { fan: -3, draw: 16, turnUp: 45, rarest: 69, play: 146, over: 197, over2: 219, burned: 267, turn: 283, off: 321, deck: 327, square: 363, open: 386, bad: 427, easy: 454, close: 481, rare: 503, binder: 540, draw2: 570, reply: 611, ground: 630, build: 655, name: 692, free: 727, pay: 752, peek: 787, home: 813, end: 840 };
const X = 540, Y = 800, BIG = 1.25, PILE = 940, FAN = 1330, P = 1.15;
const hand = ["h1", "h2", "main", "h3", "h4"], six = ["s1", "s2", "s3", "s4", "s5", "s6"], HOLD = { x: X, y: 1800, rot: 0, s: BIG };
const POCKET = 1440, WIDE = 2.12, HOME = 1142;
const LOW = 1500, END = 1.84;
const SEND = { word: "Sending\ndomain", size: 108, wy: -130, ink: CREAM }, HID = T.name + 16;
const places = grid(X, 930, { cols: 2, gap: 34, s: 0.74 });

export const film: Film = {
  id: "288-english-plain-cards", frames: T.end, look,
  cards: [
    ...["h1", "h2"].map((id) => ({ id, x: X, y: FAN, s: BIG })),
    { id: "main", word: "Main\ndomain", size: 116, wy: -130, color: NAVY, ink: CREAM, back: { color: NAVY, ink: CREAM }, backs: [{ at: 120, word: "Spam.", size: 142 }], x: X, y: FAN - 90, turn: 180, lv: 2, s: BIG },
    ...["h3", "h4"].map((id) => ({ id, x: X, y: FAN, lv: 3, s: BIG })),
    ...six.map((id) => ({ id, word: "Sending\ndomain", size: 108, wy: -130, ...(id === "s3" ? { back: { word: "Spam.", size: 124 } } : {}) })),
    { id: "s7", word: "Sending\ndomain", size: 108, wy: -130 },
    { id: "rare", word: "Main\ndomain", size: 116, wy: -130, color: NAVY, ink: CREAM, x: X, y: 1300, s: 1.5, z: -5, from: T.close + 15, until: T.ground + 20 },
    { id: "reply", word: "Reply.", size: 142, wy: -20, ink: ORANGE, turn: 180, x: X, y: 1300, s: BIG, z: -4, from: T.close + 15 },
    { id: "last", word: "Main\ndomain", size: 116, wy: -130, color: NAVY, ink: CREAM, faces: [{ at: HID, word: "Main domain", size: 64 }] },
    { id: "free", ...SEND, color: "#A93A16", faces: [{ at: HID, word: "Start free", size: 62 }] },
    { id: "pay", ...SEND, color: "#BE4620", faces: [{ at: HID, word: "Pay only when it works.", size: 40 }] },
    { id: "d3", ...SEND, color: "#A93A16", read: false }, { id: "d4", ...SEND, color: "#BE4620", read: false },
    { id: "name", word: "Mailinfra.co", size: 72, wy: -262, color: ORANGE, ink: CREAM },
  ],
  moves: [
    // one card out of a hand
    ...fan(hand, { at: T.fan, len: 22, curve: "glide", x: X, y: FAN, spread: 50, radius: 900 }),
    ...pull("main", { at: T.draw, side: 270, far: 930, len: 26, to: { x: X, y: Y, s: BIG, rot: 0, swing: 0, lv: 0 } }),
    ...["h1", "h2", "h3", "h4"].map((card, i) => ({ card, at: T.draw + 19 + i, len: 12, to: { y: 2500 }, curve: "leave" as const })),
    ...flip("main", { at: T.turnUp, len: 14 }),
    // held up, for everybody to see
    { card: "main", at: T.rarest, len: 40, to: { h: 860, rot: -3, y: Y + 170 }, curve: "hand" },
    // played, and played, and played
    ...play("main", { at: T.play, to: { x: X, y: Y, rot: 2 }, db: -15, up: 900 }), ...wear("main", { at: T.play, to: 0.24 }),
    ...take("main", { at: T.play + 6, to: HOLD }),
    ...play("main", { at: T.over, to: { x: X, y: Y, rot: -3 }, db: -14 }), ...wear("main", { at: T.over, to: 0.48 }),
    ...take("main", { at: T.over + 4, to: HOLD, len: 7 }),
    ...play("main", { at: T.over2, to: { x: X, y: Y, rot: 4 }, db: -13, len: 9 }), ...wear("main", { at: T.over2, to: 0.72 }),
    ...take("main", { at: T.over2 + 4, to: HOLD }),
    ...play("main", { at: T.burned, to: { x: X + 8, y: Y + 20, rot: -9 }, db: -12, len: 13, up: 800 }), ...wear("main", { at: T.burned, to: 1 }),
    ...flip("main", { at: T.turn, len: 18, axis: 90 }),
    { card: "main", at: T.turn + 6, len: 0, to: { wy: 40 } },
    ...toss("main", { at: T.off, x: -700, y: 1500, spin: -50, len: 15 }),
    // a deck of plain ones
    ...deal(six, { at: T.deck, each: 6, from: [900, 2500], to: (i, n, l) => ({ ...stack(X, PILE, { mess: 0.8, seed: 4 })(i, n, l), s: P }) }),
    ...square(six, { at: T.square, x: X, y: PILE }),
    ...gather([...six].reverse(), { at: T.open, each: 3, len: 17, to: places }),
    ...flip("s3", { at: T.bad, len: 13 }),
    ...toss("s3", { at: T.easy, x: 1700, y: 500, spin: 40, top: true }),
    ...deal("s7", { at: T.easy + 9, from: [1300, 2400], to: () => ({ ...places(3, 6, look) }) }),
    ...gather(["s1", "s2", "s7", "s4", "s5", "s6"], { at: T.close, each: 1, len: 16, to: (i) => ({ x: X, y: POCKET, rot: 0, s: WIDE, lv: i * 0.5 }) }),
    // the pile is a pocket now: the rare one looks out, is put back and stays
    { card: "rare", at: T.rare, len: 15, to: { y: 655 }, curve: "glide", hit: "slide", db: -23 },
    { card: "rare", at: T.binder, len: 9, to: { y: HOME }, curve: "fall", hit: "tap", db: -15 },
    // the other one is drawn as the first was
    ...pull("reply", { at: T.draw2, side: 270, far: 1120, len: 30, to: { x: X, y: 1040, s: 1.86, lv: 4 } }),
    ...flip("reply", { at: T.reply, len: 14, dir: -1 }),
    ...grow("reply", { at: T.ground, len: 18, word: { fs: 300, wy: -395 } }),
    // a deck is built, the rare one first and so at the very bottom; the name comes last
    ...deal(["last", "free", "pay", "d3", "d4", "name"], { at: T.build, each: 7, len: 15, from: [300, 3000], spin: 14, to: (i) => ({ x: X + [0, -9, 8, -6, 7, 0][i]!, y: LOW + [0, 4, -5, 6, -3, 0][i]!, rot: [0, -1.4, 1.2, -1, 1.5, 0][i]!, s: END, lv: 0 }) }),
    // the last one lands and all are straight, at once
    ...["last", "free", "pay", "d3", "d4"].map((card, i) => ({ card, at: T.name + 7, len: 5, to: { x: X, y: LOW, rot: 0 }, curve: "soft" as const, hit: i ? false as const : "tap", db: -14 })),
    { card: "last", at: HID, len: 0, to: { wy: -311 } },
    { card: "free", at: HID, len: 0, to: { wy: -288 } }, { card: "pay", at: HID, len: 0, to: { wy: -298 } },
    { card: "free", at: T.free, len: 15, to: { y: LOW - 440 }, hit: "slide", db: -22 },
    { card: "pay", at: T.pay, len: 13, to: { y: LOW - 200 }, hit: "slide", db: -22 },
    // once more, but it has understood
    { card: "last", at: T.pay + 20, len: 0, to: { y: LOW - 440 } },
    { card: "last", at: T.peek, len: 11, to: { y: LOW - 614 }, hit: "slide", db: -24 },
    { card: "last", at: T.home, len: 20, to: { y: LOW - 440 }, curve: "glide", hit: "slide", db: -27 },
  ],
  texts: [
    { say: "Cold\nemail.", x: X, y: Y, size: 186, at: T.play, out: T.over, color: CREAM },
    { say: "Again.", x: X, y: Y, size: 186, at: T.over, out: T.over2, color: CREAM, read: false },
    { say: "And\nagain.", x: X, y: Y, size: 186, at: T.over2, out: T.burned, color: CREAM },
  ],
  rest_from: T.pay + 11,
  // D minor at the front, D major from the deck on; nothing while the burned card turns
  bed: [
    { from: 0, to: 142, chord: ["D2", "A2", "D3", "F3"], db: -37, fade: 24, fall: 10 },
    { from: 142, to: 268, chord: ["D2", "A2", "C3", "F3"], db: -35, fade: 20, fall: 5, bright: 0.36 },
    { from: 330, to: 505, chord: ["G2", "D3", "B3"], db: -37, fade: 30 },
    { from: 490, to: 635, chord: ["A2", "E3", "C#4"], db: -37, fade: 24 },
    { from: 625, to: 840, chord: ["D2", "A2", "F#3", "D4"], db: -36, fade: 24, fall: 20 },
  ],
  notes: ["D4", "A3", "D4", "F4"],
  sounds: [
    { f: T.turn + 18, s: "deep", note: "D2", db: -22 },
    { f: T.rare + 6, s: "pluck", note: "E4", db: -30 }, { f: T.rare + 12, s: "pluck", note: "C#5", db: -30 },
    { f: T.reply + 12, s: "glass", note: "F#5", db: -28 }, { f: T.reply + 18, s: "glass", note: "A5", db: -30 },
    { f: T.peek + 5, s: "pluck", note: "F#4", db: -28 }, { f: T.home + 15, s: "pluck", note: "D4", db: -29 },
  ],
};
