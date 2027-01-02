// The starter: a swimming lesson in four words. Shows every part once: relay with copies, strokes in clever order, a stroke that is refused, a dot that rolls, strokes regrouped, a dot that is the ground, letters that lean.
import { arrivals, bow, dot, Film, relay } from "../kits/letter-relay";

const jump = relay({ id: "jump", word: "jump", x: 540, y: 960, size: 275, at: -5, beat: 15, len: 10, wait: { 0: 4, 2: 4 }, lean: 14, arc: 90, leave: { ink: "ink", until: 92 }, ink: "accent", enter: { how: "grow", len: 6 } });
export const film: Film = {
  id: "starter-letter-relay", frames: 540, rest_from: 440,
  look: { ground: "#FBE3D6", ink: "#3A1420", accent: "#C8371B", face: "round", weight: 0.14 },
  forms: [
    { ...jump, out: 92 },
    // the same word, now one form: its strokes are regrouped into the next one
    { id: "wait", at: 92, pose: { write: "jump", x: 540, y: 960, size: 275 }, steps: [
      { at: 96, len: 22, each: 1, to: { write: "wait", y: 900, size: 310 } },
      { at: 150, len: 10, to: { lean: [0, 0, 0, -10] } },                 // the t looks back
      { at: 172, len: 9, to: { lean: 0 } },
    ], exit: { at: 200, how: "middle", len: 9, each: 1 } },
    // a bowl, and a dot that rolls through it and becomes the other half of an o
    { id: "bowl", at: 200, pose: { draw: bow(360, 180), x: 540, y: 860, weight: 62 }, enter: { how: "middle", len: 12 }, out: 268 },
    { id: "ball", ink: "accent", at: 210, pose: { draw: dot(), x: 360, y: 240, weight: 70 }, enter: { how: "move", from: [0, -500], len: 8, curve: "fall" }, steps: [
      { at: 218, len: 26, ride: { on: "bowl", from: 0.02, to: 0.98, up: 64 }, curve: "hand" },
      { at: 246, len: 16, arc: 240, to: { draw: bow(360, -180), x: 540, y: 860, weight: 62 }, curve: "land" },
    ], out: 268 },
    { id: "swim", at: 268, pose: { draw: [...bow(360, 180), ...bow(360, -180)], x: 540, y: 860, weight: 62 }, steps: [
      { at: 280, len: 20, each: 1, to: { write: "swim", x: 540, y: 980, size: 288 } },
    ], exit: { at: 352, how: "grow", len: 10 } },
    // a stroke that does not get in, then does
    { id: "slow", ink: "#FBE3D6", at: 366, pose: { write: "slowly", x: 540, y: 980, size: 212, without: [1] }, enter: { how: "grow", len: 12, each: 4, order: [4, 2, 0, 3, 5, 1] } },
    { id: "late", ink: "#FBE3D6", at: 392, pose: { write: "slowly", x: 540, y: 1400, size: 212, only: [1] }, enter: { how: "grow", len: 6 }, steps: [
      { at: 400, len: 22, to: { y: 980 }, refuse: 0.55 },
      { at: 426, len: 14, to: { y: 980 }, curve: "land" },
      { at: 512, len: 16, to: { lean: [0, 9] }, curve: "hand" },
    ] },
  ],
  grounds: [{ at: 352, color: "#C8371B", x: 540, y: 860, len: 18 }],
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "F#4"], db: -37, fade: 30 }],
  sounds: [
    ...arrivals(jump).map((f, i) => ({ f, s: "tap", note: ["D4", "F#4", "A4", "D5"][i], db: -24 })),
    { f: 118, s: "pluck", note: "A4", db: -26 }, { f: 218, s: "tom", note: "D4", db: -24 }, { f: 262, s: "click", db: -24 }, { f: 300, s: "pluck", note: "D5", db: -26 },
    { f: 352, s: "deep", note: "D3", db: -20 }, { f: 410, s: "rim", db: -24 }, { f: 440, s: "glass", note: "D5", db: -24 },
  ],
};
