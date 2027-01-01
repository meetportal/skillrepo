import { disc, Film, fit, half, hill, part, ratio, ring, slit, steps, crack } from "../kits/live-frame";

const SCOPE = ratio("scope", { cy: 760 }), DOOR = ratio("door", { h: 940, cy: 740 }), WIDE = ratio("square", { w: 900, cy: 760 }), END = ratio("square", { w: 860, cy: 700 });
const SKY = "#22406B", CREAM = "#F4EAD5", CORAL = "#F0765A", SAND = "#D9B36C";

/** Starter: a museum of plain things is open late. Each part of the kit is used once. 18 s. */
export const film: Film = {
  id: "starter-live-frame", frames: 540,
  look: { outside: "#C8D3C6", inside: SKY, ink: CREAM, face: "urbanist-black" },
  things: [
    // hall one: a row of plain things on a ground line, world x 0 to 4000, ground at y 1200
    { id: "floor", draw: { fill: "M-2000 1200L6000 1200L6000 3000L-2000 3000Z", box: [-2000, 1200, 6000, 3000] }, x: 0, y: 0, ink: "#16294A" },
    { id: "hill", draw: hill(1500, 420, 0.3), x: 300, y: 1200, ink: SAND },
    { id: "arch", draw: half(240), x: 1180, y: 1200, ink: CREAM },
    { id: "ring", draw: ring(560, 150), x: 2400, y: 640, ink: CORAL },
    { id: "ball", draw: disc(150), x: 3300, y: 1050, ink: CREAM, move: [{ at: 236, len: 16, x: 3700, rot: 180, curve: "fall" }, { at: 252, len: 20, x: 3560 }] },
    { id: "stairs", draw: steps(4, 700, 480), x: 4200, y: 1200, ink: SAND },
    // the last room
    { id: "late", say: "late", size: 400, x: 540, y: 4150, at: 330, enter: "rise", world: "night" },
    { id: "moon", draw: disc(120), x: 820, y: 4900, ink: CORAL, world: "night", move: [{ at: 372, len: 46, y: 3560, curve: "hand" }] },
    { id: "name", say: "Plain\nthings", size: 175, leading: 1.35, x: 540, y: 7910, world: "end" },
    { id: "shelf", draw: { fill: "M0 8345L1080 8345L1080 9000L0 9000Z", box: [0, 8345, 1080, 9000] }, x: 0, y: 0, ink: "#16294A", world: "end" },
    { id: "last", draw: disc(56), x: 60, y: 8289, ink: CORAL, world: "end", move: [{ at: 462, len: 74, x: 880, curve: "glide" }] },
  ],
  panes: [
    { id: "a", box: SCOPE, view: [420, 980, 0.75], camera: [{ at: 0, len: 78, pan: 420, curve: "creep" }, { at: 78, len: 34, v: [2150, 640, 0.75], curve: "hand" }], shape: [{ at: 78, len: 20, box: DOOR }] },
    // it has missed the ring by half and steps over the still world until it has it
    { id: "b", from: "a", at: 126, hold: "world", shape: [{ at: 132, len: 22, box: WIDE, curve: "glide" }] },
    { id: "b1", from: "b", piece: [0, 3, "columns"], at: 176, shape: [{ at: 176, len: 16, box: part(WIDE, 0, 3, "columns", 36) }], camera: [{ at: 208, len: 26, pan: 1150 }] },
    { id: "b2", from: "b", piece: [1, 3, "columns"], at: 176, shape: [{ at: 176, len: 16, box: part(WIDE, 1, 3, "columns", 36) }], camera: [{ at: 211, len: 26, pan: 1150 }] },
    { id: "b3", from: "b", piece: [2, 3, "columns"], at: 176, shape: [{ at: 176, len: 16, box: part(WIDE, 2, 3, "columns", 36) }], camera: [{ at: 214, len: 26, pan: 1150 }], push: [{ at: 251, side: "right", by: 54, back: 1 }] },
    { id: "c1", from: "b1", at: 290, shape: [{ at: 290, len: 10, box: crack(200, 0, 310, 900), curve: "fall" }], out: 300 },
    { id: "c2", from: "b2", at: 290, shape: [{ at: 292, len: 10, box: crack(540, 0, 310, 900), curve: "fall" }], out: 302 },
    { id: "c3", from: "b3", at: 290, shape: [{ at: 294, len: 10, box: crack(880, 0, 310, 900), curve: "fall" }], out: 304 },
    { id: "d", at: 312, box: slit(820, 0), view: [540, 3960, 1], world: "night", ground: "#16294A", shape: [{ at: 312, len: 8, box: slit(820, 10), curve: "soft" }, { at: 326, len: 22, box: ratio("full") }, { at: 424, len: 20, box: END }], camera: [{ at: 424, len: 20, v: [540, 3900, 0.8] }] },
    { id: "e", from: "d", at: 448, view: [540, 8030, 1], world: "end", ground: SKY },
  ],
  outside: [
    { id: "t1", say: "You have seen", size: 84, x: 540, y: 1100, at: 4, out: 76, enter: "rise", leave: "rise", beats: [4, 9, 14], ink: SKY },
    { id: "t2", say: "almost all of it", size: 66, x: 540, y: 1296, at: 112, out: 172, beats: [112, 118, 122, 126], enter: "rise", leave: "rise", ink: SKY },
    { id: "t3", say: "Open", size: fit("Open", 480, "urbanist-black"), x: 380, y: 1248, at: 218, out: 290, enter: "rise", ink: SKY, inside: CREAM, leave: "rise" },
    { id: "t4", say: "Open till midnight", size: 66, x: 540, y: 1240, at: 462, enter: "rise", ink: SKY },
  ],
  rest_from: 465,
  bed: [{ from: 0, to: 300, chord: ["D3", "A3", "F#4"], db: -36, fade: 30 }, { from: 316, to: 540, chord: ["G2", "D3", "B3"], db: -36, fade: 24 }],
  sounds: [
    { f: 78, s: "air", db: -30, len: 20 }, { f: 98, s: "knock", db: -24, note: "D3" }, { f: 176, s: "click", db: -24 }, { f: 251, s: "knock", db: -19, note: "A2" },
    { f: 300, s: "slam", db: -20, note: "D2" }, { f: 302, s: "slam", db: -22, note: "D2" }, { f: 304, s: "slam", db: -18, note: "D2" }, { f: 326, s: "hit", db: -18, note: "G1" }, { f: 418, s: "pluck", db: -24, note: "D5" }, { f: 444, s: "knock", db: -24, note: "G2" }, { f: 520, s: "pluck", db: -26, note: "B4" },
  ],
};
