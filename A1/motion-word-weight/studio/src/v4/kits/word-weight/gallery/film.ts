import { Film } from "..";

/** Every part once, side by side, each 1200 px apart: letters, break, bin, throw, mobile, slow motion, ledge that gives way, level that rises, layers. */
const at = (n: number) => 540 + n * 1200;
export const film: Film = {
  id: "gallery-word-weight",
  frames: 720,
  gravity: 6,
  look: { ground: "#D8E0D2", ink: "#26332B", support: "#26332B", accent: "#B4431F", paper: "#F6F3E7", font: "rubik", wght: 900 },
  bodies: [
    // 0: letters fall one after the other and stand; f 0 to 80
    { id: "rain", say: "RAIN", size: 330, x: at(0), on: "l0", letters: { each: 5 }, drop: { land: 20, from: 900 }, acts: [{ at: 70, rest: { x: at(0), on: "l0" } }] },
    // 1: a word breaks into its letters; f 90 to 180
    { id: "fragile", say: "FRAGILE", set: true, size: 210, x: at(1), on: "l1", drop: { land: 110, from: 1000 }, acts: [{ at: 111, break: true }] },
    // 2: a bin with a lid takes three words; f 180 to 270
    { id: "old", say: "OLD", size: 100, x: at(2) - 400, y: 1320, color: "accent", acts: [{ at: 205, fly: { x: at(2) - 60, y: 1190, turns: 1 }, len: 34 }] },
    { id: "bad", say: "BAD", size: 100, x: at(2) + 400, y: 1320, acts: [{ at: 215, fly: { x: at(2) + 60, y: 1080, turns: -1 }, len: 34 }] },
    { id: "last", say: "NEW", size: 100, x: at(2), y: 816, color: "accent", drop: { land: 268, from: 700 } },
    // 3: a mobile, one word hangs from another; f 270 to 360
    { id: "big", say: "BIG", size: 260, x: at(3), y: 640, acts: [{ at: 292, push: [9, 0] }] },
    { id: "small", say: "small", size: 150, x: at(3), y: 1000, color: "accent" },
    // 4: slow motion in the middle of a fall, thrown by an unseen hand; f 360 to 450
    { id: "later", say: "LATER", set: true, size: 240, x: at(4) - 260, y: 700, acts: [{ at: 370, carry: { x: at(4) - 100, y: 600, rot: 6 }, len: 16, curve: "fall" }] },
    // 5: the ledge gives way; f 450 to 540
    { id: "sure", say: "SURE?", size: 260, x: at(5), on: "l5" },
    // 6: the level rises, light floats, heavy stays; f 540 to 630
    { id: "light", say: "light", size: 220, x: at(6) - 200, on: "f", weight: 0.4, color: "accent" },
    { id: "heavy", say: "HEAVY", size: 170, x: at(6) + 230, on: "f", weight: 3 },
    // 7: gets heavy where it lies, a stop rolls away, two layers pass each other; f 630 to 720
    { id: "word", say: "WORD", set: true, size: 210, x: at(7) - 215, on: "b7", acts: [{ at: 660, weight: 5, color: "accent" }] },
    { id: "stop", disc: 60, x: at(7) + 300, on: "b7", weight: 3 },
    { id: "ghost", block: [90, 90], r: 12, x: at(7) + 340, y: 900, color: "paper", layer: 2, drop: { land: 690, from: 700 } },
  ],
  supports: [
    { kind: "ledge", id: "l0", x: at(0), y: 1000, w: 1000, h: 24 },
    { kind: "ledge", id: "l1", x: at(1), y: 1000, w: 1000, h: 24, leg: 2400 },
    { kind: "bin", id: "bin", x: at(2), y: 860, w: 460, h: 460, line: 20, lid: true, front: "paper", taper: 40, acts: [{ at: 192, lid: 105, len: 7 }, { at: 256, lid: 0, len: 7 }] },
    { kind: "floor", id: "f", y: 1320, color: "paper" },
    { kind: "cord", id: "c1", from: { above: -200 }, body: "big" },
    { kind: "cord", id: "c2", from: { body: "big" }, body: "small" },
    { kind: "ledge", id: "l5", x: at(5), y: 900, w: 900, h: 24, acts: [{ at: 480, free: true, spin: 0.4 }] },
    { kind: "pool", id: "sea", x: at(6), y: 1330, w: 1100, color: "accent", under: "paper", acts: [{ at: 548, level: 900, len: 60 }] },
    { kind: "beam", id: "b7", x: at(7), y: 900, w: 900, h: 26, foot: { kind: "dot", h: 90 }, limit: 16 },
  ],
  texts: [{ say: "hangs on", x: at(3), y: 1250, size: 60, in: 280, out: 350 }, { say: "goes", x: at(2), y: 1120, size: 110, in: 0 }, { say: "moves along", x: at(5), y: 640, size: 60, in: 452, with: "sure" }],
  tempo: [[0, 1], [384, 1], [390, 0.15], [420, 0.15], [426, 1]],
  lens: [0, 1, 2, 3, 4, 5, 6, 7].map((n) => ({ at: n * 90, v: [at(n), 820, 1] as [number, number, number], len: n ? 12 : undefined })),
  grounds: [["ground", 0], ["paper", 360], ["ground", 450]],
  bed: [], sounds: [{ f: 192, s: "click", db: -24 }], rest_from: 600,
};
