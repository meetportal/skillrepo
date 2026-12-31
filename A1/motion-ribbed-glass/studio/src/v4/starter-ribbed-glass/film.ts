import { Film, ribsToStems, Word } from "../kits/ribbed-glass/film";

/** A public bath opens: every part of the kit once, 18 seconds. Data only. */
export const T = { near: 14, off: 62, lens: 128, slide: 162, lie: 214, fall: 262, warm: 330, door: 386, now: 402, end: 456 };
const INK = "#1F2B57", PINK = "#F39C86", STRAW = "#FFE9A8", MILK = "#F5F1E6";
const base = { id: "starter-ribbed-glass", frames: 560, rest_from: 482, face: "bodoni", room: [{ at: 0, ground: "#BFD3E2", ink: INK }], panes: [], words: [], grounds: [["pale blue", 0]] as [string, number][], bed: [], sounds: [] };
const name: Word = { say: "Halls", in: T.end + 26, out: 560, x: 540, y: 800, size: 330, wght: 720, how: "fade", front: true };

export const film: Film = {
  ...base,
  forms: [
    { name: "sun", kind: "disc", keys: [{ at: 0, x: 330, y: 1240, r: 330, soft: 6, far: 150, color: PINK }, { at: 0, y: 1160, len: 60 }, { at: T.off, x: 860, y: 1500, len: 50 }, { at: T.lie, x: 300, y: 560, len: 40 }, { at: T.door - 6, x: 540, y: 800, r: 400, far: 60, len: 34 }, { at: T.end, y: 2500, len: 26, curve: "fall" }] },
    { name: "water", kind: "slab", keys: [{ at: 0, x: 540, y: 1980, w: 1500, h: 700, soft: 90, far: 90, color: MILK }, { at: T.end, color: STRAW, len: 30 }, { at: T.end + 40, y: 1900, len: 60 }] },
    ...ribsToStems(base, name, { at: T.end, color: MILK, to: INK, from: { x: 540, y: 960, w: 1080, h: 2000 }, out: 560 }),
  ],
  words: [
    { say: "Open?", in: 0, out: T.off + 34, x: 540, y: 780, size: 300, wght: 700, far: 150, how: "cut", keys: [{ at: T.near, far: 0, len: 26, curve: "glide" }] },
    { say: "Not yet.", in: T.off + 34, out: T.lie + 10, x: 480, y: 560, size: 200, wght: 640, far: 60 },
    { say: "Somebody is\nswimming early.", in: T.lens - 8, out: T.lie + 10, x: 480, y: 900, size: 78, wght: 520, lead: 1.35, how: "fade" },
    { say: "Monday", in: T.lie, out: T.fall + 40, x: 540, y: 800, size: 240, wght: 700, slip: [{ at: 0 }, { at: T.fall, to: 1500, step: 1, len: 20 }], go: "cut", tease: true, far: 26 },
    { say: "Sunday", in: T.fall + 16, out: T.warm + 60, x: 540, y: 800, size: 240, wght: 700, slip: [{ at: T.fall + 16, from: -1400, to: 0, step: 1, len: 22, curve: "glide" }], how: "cut", facet: [{ at: 0, a: -1, b: 1 }, { at: T.warm + 10, a: 1, len: 26, b: 1 }], go: "cut" },
    { say: "Warm", in: T.warm + 8, out: T.door + 6, x: 540, y: 800, size: 300, wght: 700, facet: [{ at: 0, a: -1, b: -1 }, { at: T.warm + 10, b: 1, len: 26 }], how: "cut" },
    { say: "Now.", in: T.now - 8, out: T.end + 6, x: 540, y: 800, size: 340, wght: 700, how: "fade" },
    name,
  ],
  panes: [
    { name: "door", hinge: "left", still: true, out: T.end, keys: [{ at: 0, x: 540, y: 960, w: 1140, h: 2000, rib: 72 }, { at: T.off, x: 1490, len: 34 }, { at: T.lie - 10, x: 540, len: 30 }, { at: T.door, open: 88, len: 46 }] },
  ],
  lenses: [{ name: "glass", in: T.lens - 8, out: T.lie + 6, keys: [{ at: 0, x: -260, y: 850, r: 170, mag: 1.7 }, { at: T.lens - 8, x: 360, y: 850, len: 24 }, { at: T.slide, x: 640, y: 954, len: 22 }, { at: T.lie - 14, x: 1400, len: 18, curve: "fall" }] }],
  bed: [{ from: 0, to: 560, chord: ["D2", "A2", "F#3"], db: -36, fade: 40 }],
  sounds: [{ f: T.near + 8, s: "glass", note: "A4", db: -26 }, { f: T.off + 12, s: "air", len: 30, db: -28 }, { f: T.lens + 8, s: "tick", db: -26 }, { f: T.slide + 14, s: "tick", note: "F#4", db: -26 }, { f: T.lie + 12, s: "air", len: 26, db: -28 }, { f: T.fall + 4, s: "drag", len: 30, db: -28 }, { f: T.fall + 44, s: "thud", note: "D3", db: -22 }, { f: T.warm + 12, s: "draw", note: "D4", to: "A4", len: 24, db: -30 }, { f: T.door + 8, s: "air", len: 34, db: -26 }, { f: T.end + 30, s: "pluck", note: "D5", db: -22 }],
};
