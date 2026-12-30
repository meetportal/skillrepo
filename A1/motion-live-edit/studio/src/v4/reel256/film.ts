import type { Film } from "../kits/live-edit/model";

/** An apology is rewritten. One writer, and a friend who reads along. */
export const film: Film = {
  id: "256-english-live-edit", frames: 600, rest_from: 512,
  look: { ground: "#D8DFC8", ink: "#23301F", pale: "#A5B08F", font: "literata", size: 120, wght: 480, lead: 1.26 },
  cast: {
    me: { name: "me", color: "#B5410F", hand: "quick", note: "D4" },
    ada: { name: "Ada", color: "#2E5AAC", hand: "calm", note: "A4", edge: "l" },
  },
  text: [{ id: "a", say: "I was" }],
  edits: [
    { at: 3, by: "me", type: " busy.| Sorry.", line: "a" },
    { at: 78, by: "ada", note: "Busy?", on: "busy", out: 140 },
    { at: 122, by: "me", select: "busy" },
    { at: 146, by: "me", type: "late" },
    { at: 190, by: "ada", drag: "Sorry.", before: "I was", len: 24 },
    { at: 252, by: "me", open: "b", after: "a", type: "It happens." },
    { at: 314, by: "ada", strike: "It happens." },
    { at: 344, by: "me", cut: "It happens." },
    { at: 352, by: "me", type: "It won't happen| again.", line: "b" },
    { at: 448, by: "ada", keep: "Sorry.|again.", len: 34 },
  ],
  sounds: [{ f: 500, s: "glass", note: "D4", db: -30 }],
  bed: [{ from: 0, to: 600, chord: ["D2", "A2", "F3"], db: -38, fade: 24 }],
};
