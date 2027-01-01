import type { Film } from "../kits/plain-list/film";

/** Packing for a weekend. One joke: what matters most was never on the list. */
export const film: Film = {
  id: "starter-plain-list", frames: 560, rest_from: 470,
  look: { ground: "#CFE0C3", ink: "#14231A", dim: "#7F957C", accent: "#C2410C", font: "hanken", wght: 760 },
  lists: [{ id: "bag", x: 220, y: 480, size: 124, lead: 1.36, rows: ["head"] }],
  rows: [
    { id: "head", say: "Pack light", mark: "none", size: 150 },
    { id: "book", say: "One book" }, { id: "boots", say: "Boots" }, { id: "coat", say: "The big coat" }, { id: "sun", say: "Sunscreen" }, { id: "what", say: "" },
  ],
  events: [
    { at: 2, add: ["book", "boots", "coat"], every: 14 },
    { at: 58, tick: ["book", "boots"], every: 14 },
    { at: 90, refuse: "coat" },
    { at: 116, add: "sun", after: "boots" },
    { at: 146, move: "sun", after: "head" },
    { at: 176, tick: "sun" },
    { at: 196, strike: "coat" },
    { at: 216, drop: "coat" },
    { at: 250, rename: "book", say: "Three books" },
    { at: 290, hole: "what", last: true },
    { at: 300, only: "what" },
    { at: 342, rename: "what", say: "Ticket" },
    { at: 370, grow: "what", x: 300, y: 900, size: 240 },
    { at: 412, back: "what" },
    { at: 420, light: ["head", "sun", "book", "boots"] },
    { at: 436, move: "what", after: "head" },
    { at: 470, tick: "what" },
    { at: 474, flood: "#A8380A", from: "what", ink: "#F3F6E4", dim: "#F0B08F", accent: "#F3F6E4" },
    { at: 500, place: "bag", y: 510, len: 58 },
  ],
  sounds: [], bed: [{ from: 0, to: 330, chord: ["G2", "D3", "B3"], db: -38 }, { from: 400, to: 560, chord: ["G2", "D3", "G3", "B3"], db: -37 }],
  scale: ["D4", "G4", "B4", "D5"],
};
