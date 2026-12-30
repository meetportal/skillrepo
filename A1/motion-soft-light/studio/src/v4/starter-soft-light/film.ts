import { dotOf, Film, Word } from "../kits/soft-light/film";

const face = "jost";
export const T = { read: 26, low: 66, dim: 112, out: 142, sun: 176, blind: 246, slit: 318, ecl: 384, back: 424, end: 470 };
const night: Word = { say: "Good nıght.", in: T.end, out: 570, x: 540, y: 800, size: 176, lift: 26, wght: 340 };
const dot = dotOf({ face }, night, 6);

/** A library that closes: every light of the kit once, 19 seconds. Data only. */
export const film: Film = {
  id: "starter-soft-light", frames: 570, rest_from: 500, face,
  room: [
    { at: 0, wall: "#6E6068", face: "#FFF6E6", ink: "#1D2226", dark: "#22304F", ambient: 0.05, eye: 1.7 },
    { at: T.sun, wall: "#B9B4A8", dark: "#5A6070", ambient: 0.12, eye: 1.3, len: 30 }, { at: T.slit, wall: "#54484F", dark: "#22304F", ambient: 0.05, eye: 1.7, len: 20 },
  ],
  lights: [
    { name: "lamp", kind: "disc", cord: true, out: T.sun, keys: [{ at: 0, x: 540, y: 480, z: 360, r: 46, k: 2700 }, { at: T.low, y: 640, z: 260, len: 34 }], power: [{ at: 0, to: 1, how: "cut" }, { at: T.dim, to: 0.35, how: "dimmer", len: 24 }, { at: T.out, to: 0 }], swing: { at: 0, dx: 130, period: 90, half: 120 } },
    { name: "sun", kind: "window", cols: 2, rows: 3, bar: 24, slats: 14, keys: [{ at: 0, x: 540, y: 860, w: 760, h: 860, dir: 24, soft: 8, far: 46, k: 4300, tilt: 1 }, { at: T.sun + 20, x: 580, dir: 30, len: 70, curve: "even" }, { at: T.blind, tilt: 0.45, len: 26 }], power: [{ at: T.sun, to: 1, how: "dimmer", len: 24 }, { at: T.slit - 6, to: 0, how: "dimmer", len: 20 }] },
    { name: "door", kind: "slit", keys: [{ at: 0, x: 540, y: 640, w: 700, r: 9, z: 150, k: 3000 }], power: [{ at: T.slit + 8, to: 1, how: "led", len: 5 }, { at: T.ecl - 8, to: 0, how: "led", len: 6 }] },
    { name: "moon", kind: "disc", keys: [{ at: 0, x: 540, y: 700, z: 420, r: 150, k: 6200, cover: -2.2 }, { at: T.ecl + 4, cover: -0.32, len: 34 }, { at: T.back, cover: 2.2, len: 34 }], power: [{ at: T.ecl, to: 1, how: "dimmer", len: 10 }, { at: T.end - 14, to: 0, how: "dimmer", len: 14 }] },
    { name: "dot", kind: "disc", cord: true, in: T.end - 2, keys: [{ at: 0, x: dot.x, y: dot.y, r: dot.r * 1.4, z: 520, k: 2600 }], power: [{ at: T.end, to: 1, len: 30 }], swing: { at: T.end + 8, dx: 14, period: 80, half: 60 } },
  ],
  words: [
    { say: "Still reading?", in: 0, out: T.low + 30, x: 540, y: 820, size: 140, lift: 26 },
    { say: "One more page.", in: T.low + 32, out: T.sun - 4, x: 540, y: 900, size: 128, lift: 22, how: "grow", go: "light" },
    { say: "Noon", in: T.sun, out: T.blind + 4, x: 540, y: 820, size: 260, wght: 380, as: "shade", by: "sun", lift: 30, go: "focus" },
    { say: "Later", in: T.blind + 8, out: T.slit, x: 540, y: 820, size: 230, as: "ink", how: "focus" },
    { say: "Closing.", in: T.slit + 6, out: T.ecl - 2, x: 540, y: 790, size: 200, lift: 20 },
    { say: "Lights off", in: T.ecl + 6, out: T.end - 6, x: 540, y: 1060, size: 120, lift: 18, how: "focus" },
    night,
  ],
  grounds: [["wall", 0]],
  bed: [{ from: 0, to: 570, chord: ["D2", "A2", "F#3"], db: -36, fade: 40 }],
  sounds: [{ f: 2, s: "tick", note: "D4", db: -28 }, { f: T.out, s: "click", db: -20 }, { f: T.sun, s: "air", len: 24, db: -30 }, { f: T.blind, s: "drag", len: 24, db: -30 }, { f: T.slit + 8, s: "tap", note: "D3", db: -22 }, { f: T.ecl - 8, s: "tick", db: -26 }, { f: T.ecl, s: "air", len: 30, db: -32 }, { f: T.end, s: "pluck", note: "A4", db: -24 }],
};
