import { box, circle, Film, frame, from, letters, line, open } from "../kits/lit-edge";

const FONT = "Manrope-Medium.ttf";
export const film: Film = {
  id: "starter-lit-edge", frames: 540,
  look: { ground: "#070608", light: "rose", font: FONT, type: "#F6E9E6", width: 5 },
  lines: [
    // a door: the light goes up, over and down again. What it has passed stays as an ember.
    { id: "door", path: open(560, 980, 40, "bottom"), x: 540, y: 1010, out: 262,
      runs: [{ keys: [{ at: -8, u: 0 }, { at: -8, len: 64, u: 1, curve: "hand" }], keep: 0.16, fade: 40 }],
      level: [{ at: 0, v: 1 }, { at: 76, v: 0.5, len: 20 }, { at: 150, v: 1, len: 10 }],
      // the door closes up into the moon
      becomes: [{ at: 88, len: 30, path: from(circle(300), 0.5), x: 540, y: 820, how: "bend" }],
      // somebody touches it: light only there
      touch: [{ at: 178, u: 0.72, reach: 420, len: 46 }] },
    // two lights leave one point and meet
    { id: "step", path: line(900), x: 540, y: 1270, at: 200, out: 306,
      runs: [{ keys: [{ at: 204, u: 0 }, { at: 204, len: 40, u: 0.5, curve: "fall" }] }, { keys: [{ at: 204, u: 1 }, { at: 204, len: 40, u: 0.5, curve: "fall" }], light: "warm" }],
      flare: [{ at: 244, v: 1.4, len: 20 }], level: [{ at: 0, v: 1 }, { at: 284, v: 0, len: 20 }] },
    // a way with a gap: the light waits until it is closed
    { id: "box", path: box(760, 420, 70), x: 540, y: 860, at: 300, out: 420,
      runs: [{ keys: [{ at: 302, u: 0 }, { at: 302, len: 22, u: 0.22 }, { at: 346, len: 30, u: 1 }], keep: 0.3 }],
      gaps: [{ u: 0.26, width: [{ at: 0, v: 90 }, { at: 334, v: 0, len: 10 }] }], level: [{ at: 0, v: 1 }, { at: 402, v: 0, len: 16 }] },
    // letters drawn by their own edge, each with its own light; then the solid word takes over, so that it is no neon sign
    { id: "home", path: letters("Home", 330, FONT), x: 540, y: 960, width: 4, glow: 0.45, at: 410, level: [{ at: 410, v: 1 }, { at: 458, v: 0.25, len: 30 }],
      runs: [{ keys: [{ at: 412, u: 0 }, { at: 412, len: 50, u: 1, curve: "hand" }], each: true, keep: 0.34, fade: 50 }] },
    // the edge of the picture
    { id: "frame", path: frame(44, 110), x: 540, y: 960, at: 440, runs: [{ keys: [{ at: 440, u: 0 }, { at: 440, len: 100, u: 0.9, curve: "even" }], fade: 50 }] },
  ],
  words: [
    { id: "late", text: "It is\nlate.", x: 540, y: 960, size: 170, at: 0, out: 88, reach: 400 },
    { id: "out", text: "Someone\nis still out.", x: 540, y: 800, size: 76, at: 112, out: 190, lit: "on" },
    { id: "key", text: "A key.", x: 540, y: 1220, size: 120, at: 224, out: 292, reach: 340 },
    { id: "turns", text: "It turns.", x: 540, y: 890, size: 110, at: 322, out: 398, lit: "on" },
    { id: "home", text: "Home", x: 540, y: 960, size: 330, at: 456, lit: "on", in: 20, spread: 10 },
  ],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 150, v: [540, 940, 1.06], len: 50, curve: "hand" }, { at: 290, v: [540, 960, 1], len: 16 }],
  rest_from: 465,
  bed: [{ from: 0, to: 540, chord: ["A2", "E3", "C#4"], db: -37, fade: 30 }],
  sounds: [{ f: 56, s: "dot", note: "A3", db: -26 }, { f: 178, s: "tick", note: "E4", db: -28 }, { f: 244, s: "glass", note: "C#5", db: -24 }, { f: 324, s: "click", db: -26 }, { f: 462, s: "glass", note: "A4", db: -26 }],
};
