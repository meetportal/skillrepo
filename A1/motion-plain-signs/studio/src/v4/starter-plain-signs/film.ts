import { fit, type Film } from "../kits/plain-signs";

const face = { font: "reddit", wght: 800, track: -0.01 };
/** A small hotel: the lift is out, breakfast is not. 18 s without a voice; every part of the kit is used once. */
export const film: Film = {
  id: "starter-plain-signs", frames: 540,
  look: { ground: "#BFE0D2", ink: "#1C2B3A", paper: "#FFFFFF", accent: "#F0653A", ...face },
  signs: [
    // one sign, one act, one change
    { id: "lift", sign: "lift", x: 540, y: 690, size: 820, at: -4, in: "grow", do: [
      { at: 14, act: "hop", only: ["up", "upfoot"], by: 2.5 }, { at: 26, act: "hop", only: ["down", "downfoot"], by: -2.5 },
      { at: 62, to: "wait", len: 12 }, { at: 104, to: "stairs", len: 14 }, { at: 134, act: "nod", by: 3 }], out: { at: 168, how: "left", len: 8 } },
    // on a plate that turns and slides
    { id: "plate", sign: "clock", plate: "round", x: 540, y: 700, size: 740, at: 170, in: "right", len: 14, do: [
      { at: 190, to: "clock:late", len: 18 }, { at: 226, to: "bed", how: "flip", len: 14 }, { at: 262, to: "cup", how: "slide", dir: "up", len: 14 }, { at: 292, act: "refuse" }], out: { at: 314, how: "left", len: 8 } },
    // many, one after another
    { id: "cups", sign: "cup:cold", x: 540, y: 690, size: 250, at: 318, in: "grow", wave: 3, grid: { cols: 3, rows: 3, dx: 300, dy: 300 }, do: [{ at: 344, to: "cup", wave: 3, len: 10 }], out: { at: 386, len: 8 } },
    // something lies in something and looks out
    { id: "case", sign: "folder", x: 540, y: 820, size: 760, at: 392, in: "rise", len: 12, do: [{ at: 440, to: "folder:open", len: 10 }, { at: 478, x: 300, y: 600, size: 300, len: 20 }] },
    { id: "page", sign: "page", x: 540, y: 840, size: 440, at: 404, inside: { of: "case", under: "front" }, with: "case", ink: "paper", do: [{ at: 448, y: 560, len: 14 }] },
  ],
  words: [
    { say: "Lift", x: 90, y: 1270, size: 200, at: 4, out: 60 },
    { say: "Not today", x: 90, y: 1270, size: 170, at: 66, out: { at: 104, how: "cut" } },
    { say: "Stairs", x: 90, y: 1270, size: 200, at: 108, in: "cut", out: 164 },
    { say: "Check in late", x: 540, y: 1260, size: 130, align: "c", at: 182, by: "word", out: 228 },
    { say: "Sleep late", x: 540, y: 1260, size: 150, align: "c", at: 234, out: 312, do: [{ at: 266, say: "Coffee till noon", size: 120, len: 12 }] },
    { say: "All day, then", x: 540, y: 1290, size: 130, align: "c", at: 344, out: 386 },
    { say: "Hotel Linden", x: 540, y: 1100, size: fit("Hotel Linden", 860, face), align: "c", at: 486, in: "up" },
    { say: "Keys at the bar", x: 540, y: 1220, size: 76, align: "c", at: 496, in: "up" },
  ],
  view: [{ at: 0, v: [540, 960, 1] }, { at: 500, v: [540, 940, 1.04], len: 40, curve: "even" }],
  grounds: [{ at: 318, color: "#F6D36B", how: "disc", from: [540, 760], len: 14 }, { at: 388, color: "ground", how: "up", len: 12 }],
  rest_from: 460,
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "E4"], db: -37, fade: 30 }],
  sounds: [{ f: 62, s: "tap", note: "D4" }, { f: 116, s: "stamp", note: "D3" }, { f: 233, s: "click" }, { f: 274, s: "pop", note: "A4" }, { f: 486, s: "pluck", note: "D4", db: -22 }],
};
