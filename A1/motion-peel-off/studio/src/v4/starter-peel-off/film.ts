import { bubble, burst, cut, curl, Film, label, peel, press, rip, sheet, slap, snap, straighten } from "../kits/peel-off";

/** A flat to let, eighteen seconds: three cheerful labels, what is under or behind them, and then the whole wall comes off. */
const SKY = "#CDE3F0", BRICK = "#DE4F2A", INK = "#2A1A14", CREAM = "#FFF8EA";
/** every frame of the film in one place */
const T = { cosy: 24, near: 74, tease: 112, road: 138, quiet: 196, back: 222, wall: 304, come: 338, see: 360, straight: 388, air: 408, end: 540 };
export const film: Film = {
  id: "starter-peel-off", frames: T.end,
  look: { ground: CREAM, ink: INK, back: "#EFE6D6", font: "rubik", track: -0.03 },
  stickers: [
    // under the wall: the second ground
    { id: "come", shape: label(700, 250, 44), color: CREAM, word: "Come and", size: 126, x: 460, y: 640 },
    { id: "see", shape: cut("see it.", 300, 34), color: BRICK, ink: CREAM, x: 560, y: 930, rot: -5 },
    // the wall, and what sticks on it
    { id: "wall", shape: sheet(), color: SKY },
    { id: "cosy", shape: burst(820, 20), color: BRICK, word: "Cosy", size: 290, ink: CREAM, x: 540, y: 800, on: "wall", at: 0, patch: 0.3, patchOut: T.near },
    { id: "park", shape: label(800, 290, 50), color: BRICK, word: "park", size: 250, ink: CREAM, x: 510, y: 985, rot: -2, on: "wall" },
    { id: "quiet", shape: label(880, 940, 60), color: CREAM, word: "Quiet", size: 300, wy: -285, x: 540, y: 850, on: "wall", back: { say: "on Sundays", size: 138, y: -10, stop: 0.42, from: "b", ink: BRICK } },
  ],
  texts: [
    { say: "Small.", x: 540, y: 800, size: 170, out: T.near, on: "wall" },
    { say: "Near the", x: 130, y: 720, size: 150, align: "l", at: T.near, out: T.quiet + 9, on: "wall" },
    { say: "motorway", x: 130, y: 985, size: 172, align: "l", at: T.near + 14, out: T.quiet + 9, on: "wall" },
  ],
  moves: [
    ...curl("cosy", { at: -6, to: 0.13, len: 12 }), ...rip("cosy", { at: T.cosy, slow: 10, grip: 0.3 }),
    ...press("park", { at: T.near, from: "l" }),
    ...curl("park", { at: T.tease, from: "tr", to: 0.3 }), ...snap("park", { at: T.tease + 14 }), ...rip("park", { at: T.road, from: "tr", slow: 8 }),
    ...slap("quiet", { at: T.quiet, rot: 0 }), ...peel("quiet", { at: T.back, from: "b", to: 0.42, len: 18 }),
    ...snap("quiet", { at: T.wall - 12 }),
    ...rip("wall", { at: T.wall, from: "br", slow: 20, grip: 0.16, len: 18 }),
    ...press("come", { at: T.come, from: "l" }), ...press("see", { at: T.see, from: "l", fly: 9, len: 16 }), ...straighten("see", { at: T.straight }),
    ...bubble("see", { at: T.air, x: -190, y: 30, r: 90, push: T.air + 14, to: [420, 20], len: 16 }), ...curl("see", { at: 508, from: "tr", to: 0.1, len: 8 }), ...snap("see", { at: 522 }),
  ],
  grounds: [{ at: T.quiet, color: "#F2B632" }],
  rest_from: T.see + 25,
  bed: [{ from: 0, to: T.wall, chord: ["D3", "A3", "F#4"], db: -50, fade: 24 }, { from: T.come, to: T.end, chord: ["G2", "D3", "B3"], db: -50, fade: 24 }],
};
