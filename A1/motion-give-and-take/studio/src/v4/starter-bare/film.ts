import type { Film } from "../kits/give-and-take";

// The smallest film that runs: one row, one trade. Ten seconds.
export const film: Film = {
  id: "starter-bare", frames: 300,
  look: { ground: "#DDE0D6", ink: "#1D2B33", tones: { one: "#24505C", two: "#E39A3B" }, on: { one: "#FAF7EE", two: "#1D2B33" }, font: "gantari", wght: 800 },
  rows: [{
    id: "row", x: 540, y: 860, length: 1080,
    circles: [{ id: "a", tone: "one", share: 2 }, { id: "b", tone: "two" }, { id: "c", tone: "one" }],
    keys: [{ at: 0, len: 22, even: true }, { at: 60, len: 24, give: { b: 0.9 } }],
  }],
  words: [{ in: "row.b", say: "Word", at: 72 }],
  texts: [],
  rest_from: 90,
  bed: [{ from: 0, to: 300, chord: ["D2", "A2", "F#3"], db: -38, fade: 24 }],
  sounds: [{ f: 20, s: "tap", note: "A3", db: -24 }, { f: 82, s: "pluck", of: "row.b", db: -20 }],
};
