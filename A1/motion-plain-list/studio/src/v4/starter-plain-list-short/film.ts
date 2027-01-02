import type { Film } from "../kits/plain-list/film";

/** Ten seconds, one change of order: a garden in March. What stands last is what it needs first. */
export const film: Film = {
  id: "starter-plain-list-short", frames: 300, rest_from: 196,
  look: { ground: "#F2E3B3", ink: "#2A2112", dim: "#A8976A", accent: "#1F6B3A", font: "madefor", wght: 720, track: -0.02 },
  lists: [{ id: "bed", x: 226, y: 440, size: 140, rows: ["head", "seeds", "tools"] }],
  rows: [
    { id: "head", say: "March", mark: "none", indent: -1, size: 236 },
    { id: "seeds", say: "Seeds" }, { id: "tools", say: "Tools" }, { id: "sun", say: "Sun" }, { id: "wait", say: "Patience" },
  ],
  events: [
    { at: 4, tick: ["seeds", "tools"], every: 12 },
    { at: 34, add: "sun" }, { at: 54, refuse: "sun" },
    { at: 84, add: "wait" },
    { at: 118, move: "wait", after: "head" },
    { at: 150, grow: "wait", x: 262, y: 900, size: 172 },
    { at: 184, tick: "wait", len: 12 },
    { at: 196, flood: "#1F6B3A", from: "wait", ink: "#F7F0D6", dim: "#9CC3A4", accent: "#F7F0D6", len: 20 },
    { at: 262, aside: "wait", say: "and a hat", under: true, size: 0.5, set: true, len: 24 },
  ],
  bed: [{ from: 0, to: 110, chord: ["C3", "G3", "E4"], db: -38 }, { from: 184, to: 300, chord: ["C3", "G3", "C4", "E4"], db: -37 }],
  scale: ["E4", "G4", "C5"],
};
