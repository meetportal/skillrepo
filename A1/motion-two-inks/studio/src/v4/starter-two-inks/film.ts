import type { Film } from "../kits/two-inks";

/** A museum that opens late, eighteen seconds. Day and night are two plates; the word exists only where they meet. Uses most parts once. */
const T = { night: 66, meet: 132, hours: 214, cover: 300, name: 372, end: 540 };
export const film: Film = {
  id: "starter-two-inks",
  frames: T.end,
  look: { paper: "#F4F0E4", a: "#8A6BE6", b: "#5E9A2B", both: "#2A2F3C", font: "bitter", wght: 800 },
  plates: { b: [{ at: 0, x: 0 }, { at: T.name + 8, x: 9, y: -6, len: 1, curve: "cut" }, { at: T.name + 26, x: 0, y: 0, len: 6, curve: "snap" }] },
  items: [
    { id: "day", ink: "b", kind: "disc", x: 200, y: 560, r: 330, show: [0, T.cover + 24], keys: [{ at: 0, x: 370, len: 26, curve: "soft" }, { at: T.night, y: 490, len: 24 }, { at: T.meet, x: 540, y: 690, r: 400, len: 30 }, { at: T.hours, y: 200, len: 26 }] },
    { ink: "b", kind: "word", say: "day", cut: true, on: "day", y: 66, size: 230, show: [0, T.meet + 14] },
    { id: "night", ink: "a", kind: "box", x: 1500, y: 1160, w: 720, h: 640, show: [T.night, T.cover + 24], keys: [{ at: T.night, x: 640, len: 24 }, { at: T.meet, x: 540, y: 1070, w: 1080, h: 760, len: 30 }, { at: T.hours, y: 1240, h: 1360, len: 26 }] },
    { ink: "a", kind: "word", say: "night", cut: true, on: "night", y: 66, size: 230, show: [T.night, T.meet + 10] },
    // the holes go through both plates, and only where the plates meet
    { ink: "both", kind: "word", say: "dusk", cut: true, within: "day", x: 540, y: 930, size: 250, wipe: { at: T.meet + 18, len: 16 }, show: [T.meet + 18, T.hours + 6] },
    { ink: "a", kind: "word", say: "We open when\nthe light goes.", cut: true, x: 540, y: 920, size: 124, lead: 1.1, wipe: { at: T.hours + 16, len: 18 }, show: [T.hours + 16, T.cover + 8] },
    // the ink runs out and the sheet is free again
    { id: "pull", ink: "a", kind: "box", x: 540, y: 960, w: 1080, h: 1920, show: [T.cover + 24, T.name + 30], dry: { from: "bottom", reach: 0, rough: 0.35, at: T.cover + 24, len: 44 } },
    { ink: "both", kind: "word", say: "The Late\nMuseum", x: 540, y: 800, size: 212, show: [T.name + 8, T.end], wipe: { at: T.name + 8, len: 14 } },
    { ink: "both", kind: "word", say: "open at dusk", x: 540, y: 1130, size: 72, show: [T.name + 40, T.end], wipe: { at: T.name + 40, len: 12 } },
    { ink: "b", kind: "disc", x: 540, y: 1560, r: 0, show: [T.name + 60, T.end], keys: [{ at: T.name + 60, r: 90, len: 14, curve: "soft" }, { at: T.end - 34, y: 1540, len: 26, curve: "hand" }] },
    { ink: "a", kind: "box", x: 540, y: 2100, w: 1080, h: 360, show: [T.name + 60, T.end], keys: [{ at: T.name + 66, y: 1740, len: 24 }] },
  ],
  rest_from: T.name + 74,
  bed: [{ from: 0, to: 250, chord: ["G2", "D3", "B3"], db: -46 }, { from: 220, to: 540, chord: ["C2", "G2", "E3"], db: -46 }],
  sounds: [
    { f: 1, s: "air", len: 20, db: -28 }, { f: 14, s: "press", note: "G2", db: -18 }, { f: T.night + 4, s: "slide", len: 18, db: -26 }, { f: T.night + 18, s: "press", note: "D2", db: -18 },
    { f: T.meet + 3, s: "slide", len: 22, db: -24 }, { f: T.meet + 18, s: "peel", len: 14, db: -22 }, { f: T.meet + 24, s: "pluck", note: "B4", db: -18 }, { f: T.hours + 4, s: "slide", len: 22, db: -26 },
    { f: T.cover + 24, s: "peel", len: 40, db: -22 }, { f: T.name + 8, s: "press", note: "C2", db: -16 }, { f: T.name + 27, s: "pin", note: "G4", db: -16 }, { f: T.name + 29, s: "pluck", note: "G4", db: -18 }, { f: T.name + 40, s: "press", note: "G2", db: -22 }, { f: T.name + 78, s: "press", note: "C2", db: -20 }, { f: T.name + 80, s: "pluck", note: "C5", db: -20 },
  ],
};
