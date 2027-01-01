import { Film } from "../kits/letter-tiles";

/** Same words, different address. HELLO THERE is sent, shortened, dressed up, sent again; what answers is the address: HELLO? NOT HERE. One tile walks round, HERE is THERE, and it is the first message again. */
const T = {
  send: 64, back: 126, shorter: 141, warmer: 163, better: 198, again: 229,
  words: 262, here: 318, never: 418, own: 500, walk: 512, same: 561, docks: 597, shut: 606,
  go: 618, hey: 647, mark: 666, name: 714, offer: 755, end: 840,
};
const HELLO = ["H", "E", "L", "L2", "O"];
export const film: Film = {
  id: "286-english-letter-tiles",
  frames: T.end,
  look: { ground: "#D3A09A", tile: "#FBF3E4", ink: "#5B1220", accent: "#5B1220", accentInk: "#FBF3E4", text: "#5B1220", face: "hanken", step: 188 },
  set: "HELLO THERE ! ? NO HEY",
  accent: ["H3", "E4", "Y"],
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
    { at: T.never - 18, move: "ask", by: [0, -1], len: 11 },
    { at: T.never - 10, move: "T", to: [3, 1], rot: 0, len: 16, way: "hop" },
    { at: T.never, spell: "NOT", id: "not", place: [1, 1], from: "left", gap: 4, len: 13, way: "slide", use: ["N", "O2", "T"] },
    // the signature: one tile walks round
    { at: T.own - 16, out: ["N", "O2"], to: "left", gap: 2 },
    { at: T.own - 6, turn: "T", into: "T", look: "accent", len: 12 },
    { at: T.walk, move: "T", to: [2, 1], len: 9, way: "slide" },
    { at: T.walk + 17, move: "T", to: [1, 1], len: 9, way: "slide" },
    { at: T.walk + 34, move: "T", to: [0, 1], len: 9, way: "slide" },
    { at: T.same, lie: "?", spots: [[0.6, 5.5, -9]], len: 16, way: "hop" },
    { at: T.docks - 15, move: "T", path: [[-0.35, 1], [-0.35, 2], [0, 2]], len: 15, curve: "hit" },
    { at: T.shut, move: HELLO, by: [0, 1], len: 8, curve: "hit" },
    { at: T.go, out: HELLO, to: "above", gap: 0, len: 12 },
    { at: T.hey, spell: "HEY/HELLO", id: "reply", place: [0, 0], from: "above", use: ["H3", "E4", "Y", ...HELLO], gap: 0, len: 13, curve: "hit" },
    { at: T.mark, move: "!", path: [[5, 4.6], [5, 0], [3, 0]], rot: 0, len: 24, curve: "hit" },
    { at: T.mark + 4, turn: "!", into: "!", look: "accent", len: 12, quiet: true },
    // the block turns over and is the name
    { at: T.name, turn: ["H3", "E4", "Y", "!"], into: "MAIL", look: "tile", id: "mail", gap: 2, len: 13 },
    { at: T.name + 5, turn: HELLO, into: "INFRA", id: "infra", gap: 2, len: 13 },
    { at: T.name + 8, turn: ["T", "H2", "E2", "R", "E3"], into: ".CO__", id: "co", gap: 2, len: 13, order: ["E3", "R", "T", "H2", "E2"] },
    { at: T.name + 38, out: ["E3", "R"], to: "right", gap: 3, len: 14 },
    { at: T.end - 32, turn: "?", into: ".", len: 14 },
  ],
  lines: [
    { at: 16, out: T.name - 6, text: "from our main domain", place: [0, 3], size: 60, becomes: [{ at: T.docks + 2, text: "from its own domain" }] },
    { at: T.offer - 24, text: "Start free.", place: [0, 3], size: 61, how: "rise" },
    { at: T.offer, text: "Pay only when it works.", place: [0, 3.55], size: 61, how: "rise" },
  ],
  camera: [
    { at: 0, on: [2, 1.5], zoom: 1, y: 800 },
    { at: T.shorter - 1, on: [2.5, 1.6], zoom: 0.83, y: 800, len: 22 },
    { at: T.again + 8, on: [2.5, 3.1], zoom: 0.66, y: 850, len: 46, curve: "hand" },
    { at: T.here - 6, on: [2.5, 1.6], zoom: 0.83, y: 800, len: 30 },
    { at: T.same + 4, on: [2, 1.5], zoom: 1, y: 800, len: 22 },
  ],
  reads: ["HELLO THERE", "HELLO!", "HELLO?", "HELLO? HERE", "HELLO? NOT HERE", "HELLO THERE", "HEY! HELLO THERE", "MAIL INFRA .CO"],
  rest_from: T.offer + 10,
  key: ["D4", "F4", "A4", "C5", "D5"],
  bed: [{ from: 0, to: T.send + 8, chord: ["D3", "A3", "F4"], db: -40, fade: 24, fall: 6 }, { from: T.back, to: T.again + 6, chord: ["D3", "A3", "F4"], db: -40, fade: 20, fall: 6 }, { from: T.words, to: T.docks - 14, chord: ["Bb2", "F3", "D4"], db: -40, fade: 24, fall: 8 }, { from: T.docks + 2, to: T.end, chord: ["F2", "C3", "A3", "G4"], db: -38, fade: 40 }],
};
