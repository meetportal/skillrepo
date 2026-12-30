import { Film, letter, letterBox, pleat } from "../kits/one-sheet";

/** A library card, sixteen seconds: a pleat takes two lines away, the sheet becomes a letter and is stamped. */
const W = 820, H = 1320;
const T = { open: 34, tuck: 132, flat: 236, sides: 266, corners: 280, pocket: 294, flap: 312, turn: 336, stamp: 364, end: 540 };
const box = letterBox(W, H), all = ["sideL", "sideR", "cornerL", "cornerR", "pocket", "flap"];
export const film: Film = {
  id: "253-hinglish-one-sheet",
  frames: T.end,
  look: { ground: "#C98A5E", paper: "#F5EFE0", back: "#2E5E50", ink: "#23352F", onBack: "#F5EFE0", font: "aleo", wght: 640 },
  sheet: { w: W, h: H },
  forms: { note: pleat(W, 300, 860), post: letter(W, H) },
  acts: [{ at: 0, form: "note" }, { at: 264, form: "post" }],
  moves: [
    { at: 0, fold: ["tuck", "back"], to: 1, curve: "cut" },
    { at: T.open, fold: ["tuck", "back"], to: 0, len: 22 },
    { at: T.tuck, fold: ["tuck", "back"], to: 1, len: 22 },
    { at: T.flat, fold: ["tuck", "back"], to: 0, len: 16 },
    { at: T.sides, fold: ["sideL", "sideR"], to: 1, len: 13 },
    { at: T.corners, fold: ["cornerL", "cornerR"], to: 1, len: 12 },
    { at: T.pocket, fold: "pocket", to: 1, len: 15 },
    { at: T.flap, fold: "flap", to: 1, len: 13 },
  ],
  poses: [
    { at: 0, x: 540, y: 800, on: [W / 2, 380], lift: 90, rot: -2 },
    { at: 0, lift: 0, rot: 0, len: 12, curve: "soft" },
    { at: T.open, on: [W / 2, H / 2], s: 0.8, len: 26 },
    { at: T.tuck, on: [W / 2, 380], s: 1, len: 26 },
    { at: T.flat, on: [W / 2, H / 2], s: 0.8, len: 22 },
    { at: T.sides, on: box.on, y: 820, len: 50 },
    { at: T.turn, turn: 180, s: 1.24, len: 22 },
  ],
  says: [
    { say: "Take", x: W / 2, y: 215, size: 200 },
    { say: "all of", x: W / 2, y: 500, size: 170 },
    { say: "them,", x: W / 2, y: 775, size: 170 },
    { say: "one", x: W / 2, y: 1035, size: 200 },
    { say: "at a time.", x: W / 2, y: 1210, size: 126 },
    // written on the letter as it lies there, seen from its other side
    { say: "Due back.", x: W / 2, y: box.on[1] + 40, size: 118, side: "back", how: "stamp", in: T.stamp, wght: 800, rot: -5 },
  ],
  rest_from: T.turn + 22,
  grounds: [["#C98A5E", 0]],
  bed: [{ from: 0, to: 250, chord: ["D2", "A2", "E3"], db: -36, fade: 30 }, { from: 230, to: 540, chord: ["G2", "D3", "B3"], db: -36, fade: 30 }],
  sounds: [
    { f: 4, s: "land", db: -22 },
    { f: T.open + 1, s: "sheet", len: 14, db: -24 }, { f: T.open + 19, s: "crease", db: -28 },
    { f: T.tuck + 1, s: "sheet", len: 14, db: -22 }, { f: T.tuck + 18, s: "crease", db: -20 },
    { f: T.flat + 1, s: "sheet", len: 12, db: -26 },
    { f: T.sides + 10, s: "crease", db: -24 }, { f: T.corners + 9, s: "crease", note: "E4", db: -24 }, { f: T.pocket + 12, s: "crease", note: "G4", db: -22 }, { f: T.flap + 10, s: "pat", note: "G3", db: -18 },
    { f: T.turn + 2, s: "sheet", len: 16, db: -24 }, { f: T.turn + 18, s: "land", db: -24 },
    { f: T.stamp, s: "stamp", note: "G2", db: -14 }, { f: T.stamp + 7, s: "ink", db: -30 },
  ],
};
export const STAMP = T.stamp;
