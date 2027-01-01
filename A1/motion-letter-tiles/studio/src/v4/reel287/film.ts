import { Film } from "../kits/letter-tiles";

/** OK mat dabao. The O of OK is the O of ERROR: every press puts it back. Somebody stops, turns the O over, and it says EK: everything hangs on one. In the end the same five tiles that said ERROR say REPLY. */
const T = {
  mail: -24, error: 46, ok: 74, press: 99, back: 122, ok2: 147, press2: 156, back2: 161, invoice: 174, ok3: 229,
  mat: 268, look: 312, ek: 330, one: 368, all: 380, apart: 441, alag: 454, slow: 493,
  go: 556, again: 561, reply: 592, name: 660, mailinfra: 677, free: 727, paise: 752, yes: 792, end: 840,
};
/** Four places of their own, a third of a tile between them. */
const COLS = [1.475, 2.825, 4.175, 5.525];
const ERROR = ["E", "R", "R2", "O", "R3"];
export const film: Film = {
  id: "287-hinglish-letter-tiles",
  frames: T.end,
  look: { ground: "#F0EDE4", tile: "#1D46C6", ink: "#FFFFFF", accent: "#F8C61C", accentInk: "#14235C", text: "#14235C", face: "gothic", step: 188 },
  set: "ERROR K MAIL AG .CO D OTP AL",
  accent: ["K"],
  events: [
    { at: T.mail, spell: "MAIL", id: "mail", place: [0, 0], from: "left", gap: 4, len: 14 },
    { at: 2, move: "mail", by: [0.5, 0], len: 44, curve: "hand", quiet: true },
    { at: T.error, spell: "ERROR", id: "error", place: [0, 0], from: "right", gap: 0, len: 11, way: "slide", curve: "hit" },
    { at: T.error + 2, lie: ["L", "I", "A", "M"], spots: [[3.5, 5.0, 9], [2.25, 5.65, -7], [1.15, 5.05, 12], [-0.05, 5.6, -10]], gap: 1, len: 15, way: "hop" },
    // the same O, down and up again
    { at: T.ok, spell: "K", id: "k", place: [4, 1], from: "right", len: 10, curve: "hit" },
    { at: T.ok + 4, move: "O", to: [3, 1], len: 8, way: "slide" },
    { at: T.press, press: ["O", "K"], until: T.press + 7 },
    { at: T.back, move: "O", to: [3, 0], len: 9, way: "slide", curve: "hit" },
    { at: T.ok2, move: "O", to: [3, 1], len: 7, way: "slide" },
    { at: T.press2, press: ["O", "K"], until: T.press2 + 4 },
    { at: T.back2, move: "O", to: [3, 0], len: 8, way: "slide", curve: "hit" },
    ...[T.press + 1, T.back + 9, T.press2 + 1, T.back2 + 9].flatMap((at) => ["M", "A", "I", "L"].map((t, i) => ({ at: at + i, knock: t, dir: (i % 2 ? "left" : "down") as "left" | "down", far: 0.07, quiet: true }))),
    // stopped half way
    { at: T.ok3, move: "O", to: [3, 0.5], len: 8, way: "slide", quiet: true },
    { at: T.mat - 8, out: ["E", "R", "R2"], to: "left", gap: 1, len: 13 },
    { at: T.mat - 8, out: "R3", to: "right", len: 13 },
    { at: T.mat - 2, move: "O", to: [3, 1], len: 9, way: "slide" },
    // what is underneath
    { at: T.look + 4, lift: "O", until: T.look + 12, high: 0.8, quiet: true },
    { at: T.ek, turn: "O", into: "E", len: 14 },
    { at: T.all, spell: "OTP", id: "r1", place: [2.5, 0], use: ["O3"], from: "above", gap: 2, len: 11, curve: "hit" },
    { at: T.all + 11, spell: "MAIL", id: "load", place: [2, -1], gap: 2, len: 15, way: "hop" },
    { at: T.all + 21, spell: "ORDER", id: "r3", place: [1.5, -2], use: ["O2", "R", "D", "E", "R2"], from: "above", gap: 2, len: 11, curve: "hit" },
    { at: T.all + 14, press: ["O", "K"], until: T.all + 18, deep: 0.3, quiet: true }, { at: T.all + 33, press: ["O", "K"], until: T.apart - 2, deep: 0.5, quiet: true },
    // each its own
    { at: T.apart, out: "r3", to: "above", gap: 0, len: 12 },
    { at: T.apart + 3, out: "r1", to: "left", gap: 0, len: 12 },
    { at: T.apart + 5, out: "M", to: "left", len: 12 }, { at: T.apart + 5, out: "I", to: "above", len: 12 },
    { at: T.apart + 4, lie: ["O", "K"], spots: [[2.75, 4.55, -9], [4.05, 4.95, 8]], gap: 1, len: 14, way: "hop" },
    ...["A", "L", "A2", "G"].map((t, i) => ({ at: T.alag + [0, 4, 8, 12][i]!, spell: t[0]!, id: `own${i}`, use: [t], place: [COLS[i]!, 1] as [number, number], from: "right" as const, len: 14, way: "slide" as const })),
    // MAIL again, one letter for each place, slowly
    ...["M", "A3", "I", "L2"].map((t, i) => ({ at: T.slow + i * 10, spell: t[0]!, id: `mail${i}`, use: [t], place: [COLS[i]!, 0] as [number, number], from: "above" as const, len: 15 })),
    ...COLS.map((_, i) => ({ at: T.go + (3 - i) * 2, out: [`own${i}`, `mail${i}`], to: "above" as const, gap: 0, len: 13 })),
    { at: T.go - 2, out: "O", to: "below", len: 6 }, { at: T.go + 4, turn: "O", into: "O", len: 1, quiet: true },
    // error again, and this time it is not
    { at: T.again, spell: "ERROR", id: "error", place: [0, 0], use: ERROR, from: "right", gap: 0, len: 11, way: "slide", curve: "hit" },
    { at: T.again + 9, move: "K", to: [4, 1], rot: 0, len: 13, way: "hop" },
    { at: T.reply - 3, swap: ["E", "R"], len: 13 },
    { at: T.reply + 8, turn: ["R2", "O", "R3"], into: "PLY", gap: 4, len: 12 },
    // the name: once more one swap, the rest turns over
    { at: T.name, swap: ["R", "O"], len: 13 },
    { at: T.reply + 10, move: "K", to: [4, 2], len: 12 },
    { at: T.free, move: "K", to: [3, 2], len: 11, way: "slide" },
    { at: T.name, turn: ["E", "R2"], into: "NF", gap: 3, len: 12 }, { at: T.name + 6, turn: "R3", into: "A", len: 12 }, { at: T.name + 11, turn: "O", into: "I", len: 12 },
    { at: T.mailinfra, spell: "MAIL", id: "name", place: [0, -1], from: "above", gap: 0, len: 12, curve: "hit" },
    { at: T.mailinfra + 16, spell: ".CO", id: "co", use: ["O2"], place: [0, 1], from: "left", gap: 3, len: 12 },
    // OK, at last, and nothing breaks
    { at: T.yes, move: "K", to: [2, 2], len: 14, way: "slide" },
    { at: T.yes + 11, turn: "O2", into: "O", look: "accent", len: 11, id: "yes" },
    { at: T.yes + 26, press: ["O2", "K"], until: T.yes + 34 },
  ],
  lines: [
    { at: -7, out: 44, text: "bheji.", place: [0, 1], size: 84 },
    { at: 62, out: 134, text: "Spam mein", place: [0, 0.86], size: 62 }, { at: 71, out: 134, text: "gayi.", place: [0, 1.36], size: 62 },
    { at: 136, out: 176, text: "Sender", place: [0, 0.86], size: 62 }, { at: 143, out: 176, text: "blocked.", place: [0, 1.36], size: 62 },
    { at: T.invoice + 3, out: 258, text: "Invoice bhi", place: [0, 0.86], size: 62 }, { at: T.invoice + 13, out: 258, text: "nahi gaya.", place: [0, 1.36], size: 62 },
    { at: 285, out: 322, text: "mat dabao.", place: [3, 1.85], size: 53 },
    { at: T.one, out: T.apart, text: "hi domain.", place: [3.5, 1.9], align: "c", size: 58 },
    { at: 459, out: 494, text: "Cold email ke liye", place: [COLS[0]!, 0.14], size: 72 },
    { at: 475, out: T.slow, text: "domains.", place: [COLS[0]!, 1.85], size: 72 },
    { at: T.slow + 8, out: T.go, text: "Warm-up, dheere dheere.", place: [COLS[0]!, 1.85], size: 60 },
    { at: T.reply + 29, out: T.name - 5, text: "aaya hai!", place: [0, 1], size: 84 },
    { at: T.free, text: "Free mein start karo.", place: [0, 3], size: 61, how: "rise" },
    { at: T.paise, text: "Paise tab, jab kaam kare.", place: [0, 3.6], size: 61, how: "rise" },
  ],
  camera: [
    { at: 0, on: [2, 0.5], zoom: 1, y: 760 },
    { at: T.mat - 4, on: [3.5, 1.4], zoom: 2.15, y: 840, len: 24 },
    { at: T.all - 6, on: [3.5, -0.2], zoom: 0.97, y: 850, len: 26 },
    { at: T.go + 2, on: [2, 0.5], zoom: 1, y: 900, len: 14 },
    { at: T.name + 4, on: [2, 1.2], zoom: 1, y: 780, len: 30 },
  ],
  reads: ["ERROR", "ERR R OK", "ERROR K", "OK", "EK", "ORDER MAIL OTP EK", "A L A G", "M A I L A L A G", "ERROR K", "REPLY K", "MAIL INFRA .CO K"],
  rest_from: T.paise + 12,
  key: ["E4", "G4", "B4", "D5", "E5"],
  bed: [{ from: 0, to: 240, chord: ["E2", "B2", "G3"], db: -40, fade: 20, fall: 4 }, { from: 268, to: T.apart, chord: ["C3", "G3", "E4"], db: -40, fade: 30, fall: 10 }, { from: T.alag, to: T.again + 10, chord: ["G2", "D3", "B3"], db: -40, fade: 30, fall: 5 }, { from: T.reply + 10, to: T.end, chord: ["G2", "D3", "B3", "E4"], db: -38, fade: 30 }],
  sounds: [{ f: T.all + 32, s: "deep", note: "E2", db: -20 }, { f: T.reply + 30, s: "pluck", note: "G4", db: -23 }, { f: T.yes + 34, s: "pluck", note: "E5", db: -25 }],
};
