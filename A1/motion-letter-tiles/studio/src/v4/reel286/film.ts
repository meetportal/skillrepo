import { Film } from "../kits/letter-tiles";

/** Same words, different address. HELLO THERE is sent, shortened, dressed up, sent again; what answers is the address: HELLO? NOT HERE. One tile walks round, HERE is THERE, and it is the first message again. */
const T = {
  send: 64, back: 126, shorter: 141, warmer: 163, better: 198, again: 229,
  words: 262, here: 318, never: 418, own: 460, walk: 473, place: 484, same: 550, docks: 590,
  go: 618, hey: 647, mark: 668, name: 714, offer: 757, hi: 778, end: 840,
};
/** Left edge of the other place. */
const X = -9;
const HELLO = ["H", "E", "L", "L2", "O"];
export const film: Film = {
  id: "286-english-letter-tiles",
  frames: T.end,
  look: { ground: "#D3A09A", tile: "#FBF3E4", ink: "#5B1220", accent: "#5B1220", accentInk: "#FBF3E4", text: "#5B1220", face: "hanken", step: 188, looks: { reply: { tile: "#F2BCAE", ink: "#5B1220" } } },
  set: "HELLO THERE ! ? NO HEY",
  paint: { H3: "reply", E4: "reply", Y: "reply" },
  events: [
    { at: -12, spell: "HELLO/THERE", id: "message", place: [0, 1], from: "below", gap: 2, len: 16 },
    { at: T.send, out: "message", to: "above", gap: 0, len: 13 },
    { at: T.back, spell: "HELLO/THERE", id: "message", place: [0, 1], from: "above", gap: 0, len: 12, curve: "hit" },
    { at: T.shorter, lie: ["T", "H2", "E2", "R", "E3"], spots: [[-0.1, 5.25, -11], [1.15, 5.85, 7], [2.35, 5.15, -5], [3.45, 5.75, 12], [4.75, 5.1, -8]], len: 14, gap: 1, order: "right", way: "hop" },
    { at: T.shorter + 12, move: HELLO, by: [0, 1], len: 8, curve: "hit" },
    { at: T.warmer, spell: "HELLO!", id: "warm", place: [0, 2], from: "right", curve: "hit", len: 10 },
    { at: T.better - 4, lie: "!", spots: [[3.95, 6.7, 15]], len: 13, way: "hop" },
    { at: T.better + 2, spell: "HELLO?", id: "ask", place: [0, 2], from: "right", curve: "hit", len: 10 },
    { at: T.again, out: "ask", to: "above", gap: 0, len: 13 },
    { at: T.words, spell: "HELLO?", id: "ask", place: [0, 2], from: "above", gap: 0, len: 12, curve: "hit" },
    // the address comes out of the waste and lifts the question
    { at: T.here - 4, move: "ask", by: [0, -1], len: 11 },
    { at: T.here, spell: "HERE", id: "here", place: [1, 2], use: ["H2", "E2", "R", "E3"], gap: 5, len: 13, way: "hop" },
    { at: T.here + 17, lie: "T", spots: [[4.98, 2.5, 14]], len: 15, way: "hop" },
    { at: T.never - 18, move: "ask", by: [0, -1], len: 11 },
    { at: T.never - 10, move: "T", to: [3, 1], rot: 0, len: 16, way: "hop" },
    { at: T.never, spell: "NOT", id: "not", place: [1, 1], from: "left", gap: 4, len: 13, way: "slide", use: ["N", "O2", "T"] },
    // the signature: one tile walks out of it to another place, the message follows, and HERE runs up against it
    { at: T.own - 4, move: ["N", "O2"], by: [-30, 0], len: 17, gap: 2, curve: "fall", quiet: true },
    { at: T.own + 4, turn: "T", into: "T", look: "accent", len: 12 },
    { at: T.walk, move: "T", to: [2, 1], len: 8, way: "slide" },
    { at: T.place, move: "T", to: [X, 2], len: 30, way: "slide", curve: "glide" },
    { at: T.same - 4, move: HELLO, to: [X, 1], len: 24, curve: "glide" },
    { at: T.docks - 20, move: ["H2", "E2", "R", "E3"], to: [X + 1, 2], len: 20, curve: "hit" },
    { at: T.go, out: HELLO, to: "above", gap: 0, len: 12 },
    { at: T.hey - 8, spell: "HELLO", id: "quote", place: [X, 1], from: "above", use: HELLO, gap: 0, len: 12, curve: "hit" },
    { at: T.hey - 1, spell: "HEY", id: "reply", place: [X + 1, -0.3], from: "above", use: ["H3", "E4", "Y"], gap: 0, len: 12, curve: "soft" },
    { at: T.mark, move: "!", path: [[X + 8, -0.3], [X + 4, -0.3]], rot: 0, len: 22, curve: "hit" },
    { at: T.mark + 1, turn: "!", into: "!", look: "reply", len: 12, quiet: true },
    { at: T.name - 9, move: ["H3", "E4", "Y", "!"], by: [-1, 0.3], len: 9, curve: "soft" },
    // the block turns over and is the name
    { at: T.name, turn: ["H3", "E4", "Y", "!"], into: "MAIL", look: "tile", id: "mail", gap: 2, len: 13 },
    { at: T.name + 5, turn: HELLO, into: "INFRA", id: "infra", gap: 2, len: 13 },
    { at: T.name + 8, turn: ["T", "H2", "E2", "R", "E3"], into: ".CO__", id: "co", gap: 2, len: 13, order: ["E3", "R", "T", "H2", "E2"] },
    // two tiles too many: the next message, shorter
    { at: T.name + 24, move: "E3", path: [[X + 7, 2], [X + 7, 4.6], [X, 4.6]], len: 30, curve: "glide" },
    { at: T.name + 27, move: "R", path: [[X + 7, 2], [X + 7, 4.6], [X + 1, 4.6]], len: 30, curve: "glide" },
    { at: T.hi, turn: ["E3", "R"], into: "HI", id: "hi", gap: 4, len: 13, set: true },
    { at: T.end - 20, out: "hi", to: "right", gap: 0, len: 15 },
  ],
  fields: [{ color: "#A3525A", cols: [-60, -2.4] }],
  lines: [
    { at: 16, out: T.shorter - 6, text: "from our main domain", place: [0, 3], size: 60 },
    { at: T.here + 30, text: "from our main domain", place: [0, 3], size: 60 },
    { at: T.place + 23, out: T.hey - 12, text: "its own domain,", place: [X, 3], size: 60, ink: "#FBF3E4" },
    { at: T.place + 34, out: T.hey - 12, text: "just for cold email", place: [X, 3.55], size: 60, ink: "#FBF3E4" },
    { at: T.hey + 24, out: T.name - 2, text: "this is great timing.", place: [X, 3], size: 60, ink: "#F2BCAE", last: 691 },
    { at: T.offer - 26, text: "Start free.", place: [X, 3], size: 61, how: "rise", ink: "#FBF3E4" },
    { at: T.offer, text: "Pay only when it works.", place: [X, 3.55], size: 61, how: "rise", ink: "#FBF3E4" },
  ],
  camera: [
    { at: 0, on: [2, 1.5], zoom: 1, y: 800 },
    { at: T.shorter - 1, on: [2.5, 1.6], zoom: 0.83, y: 800, len: 22 },
    { at: T.again + 8, on: [2.5, 3.1], zoom: 0.66, y: 850, len: 74, curve: "hand" },
    { at: T.here - 6, on: [2.5, 1.6], zoom: 0.83, y: 800, len: 30 },
    { at: T.place, on: [X + 1.5, 2.5], zoom: 1.25, y: 820, len: 30 },
    { at: T.same, on: [X + 2, 1.5], zoom: 1, y: 800, len: 24 },
    { at: T.name + 30, on: [X + 2, 1.5], zoom: 1, y: 705, len: 24 },
  ],
  reads: ["HELLO THERE", "HELLO!", "HELLO?", "HELLO? HERE", "HELLO? NOT HERE", "HELLO T", "HELLO THERE", "HEY! HELLO THERE", "MAIL INFRA .CO"],
  rest_from: T.offer + 8,
  key: ["D4", "F4", "A4", "C5", "D5"],
  bed: [{ from: 0, to: T.send + 8, chord: ["D3", "A3", "F4"], db: -40, fade: 24, fall: 6 }, { from: T.back, to: T.again + 6, chord: ["D3", "A3", "F4"], db: -40, fade: 20, fall: 6 }, { from: T.words, to: T.place + 20, chord: ["Bb2", "F3", "D4"], db: -40, fade: 24, fall: 8 }, { from: T.place + 14, to: T.end, chord: ["F2", "C3", "A3", "G4"], db: -38, fade: 40 }],
  sounds: [{ f: T.docks, s: "deep", note: "F2", db: -20 }, { f: T.docks + 1, s: "pluck", note: "F4", db: -26 }, { f: T.hi + 16, s: "pluck", note: "C5", db: -27 }],
};
