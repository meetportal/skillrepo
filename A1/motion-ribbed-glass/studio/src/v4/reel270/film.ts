import { Film, Form, ribsToStems, stopOf, Word } from "../kits/ribbed-glass/film";

/** Frames of the voice. */
export const T = { past: 57, sent: 94, every: 110, one: 136, down: 168, came: 188, present: 227, alone: 259, spam: 289, now: 327, future: 358, hm: 384, see: 408, fresh: 444, just: 480, cold: 494, warm: 529, slow: 550, main: 579, safe: 623, oh: 652, some: 677, back: 701, start: 724, free: 738, end: 834 };
const MINT = "#D3E1D8", PINE = "#123C37", APRICOT = "#FF9A56", COLD = "#8DB3B0", MILK = "#FBF6EA";
const base: Film = { id: "270-english-ribbed-glass", frames: T.end, rest_from: 759, face: "familjen", room: [{ at: 0, ground: MINT, ink: PINE }], panes: [], words: [], grounds: [["mint", 0], ["pine", 212], ["mint", 336]], bed: [], sounds: [] };

const spam: Word = { say: "Spam", in: T.spam - 8, out: T.now + 3, x: 500, y: 800, size: 350, wght: 700, color: MILK, far: 0 };
const dot = stopOf(base, spam);
const brand: Word = { say: "Mailinfra", in: T.start + 38, out: T.end, x: 540, y: 700, size: 212, wght: 700, how: "fade" };
const spots = [250, 540, 830];
const news: Form[] = spots.map((x, i) => ({ name: `new ${i}`, kind: "disc", in: T.now, out: T.start, keys: [
  { at: 0, x, y: 1180, r: 132, far: 150, soft: 60, a: 0, color: COLD },
  { at: T.hm + 6 + i * 5, a: 1, len: 26 }, { at: T.fresh + 2 + i * 5, far: 34, soft: 3, len: 22, curve: "glide" },
  { at: T.just - 8 + i * 2, x: 220, y: 500 + i * 310, r: 124, len: 22 }, { at: T.warm - 10 + i * 2, x: [215, 540, 865][i], y: 640, r: 150, len: 22 },
  { at: T.warm + 8 + i * 12, color: APRICOT, len: 18 },
  { at: T.main - 12 + i * 2, x: 862, y: 500 + i * 320, len: 30 }, { at: T.oh - 16 + i * 2, x: 1500, len: 18, curve: "fall" }] }) as Form);

export const film: Film = {
  ...base,
  forms: [
    { name: "first", kind: "disc", out: T.sent, keys: [{ at: 0, x: 760, y: 1180, r: 430, soft: 5, far: 150, color: APRICOT }, { at: 0, x: 640, y: 1040, len: 56 }, { at: T.past - 4, x: 640, y: 1130, r: 400, far: 40, len: 38 }] },
    { name: "one", kind: "disc", in: T.sent, out: T.present, keys: [{ at: 0, x: 640, y: 1130, r: 400, soft: 3, far: 40, color: APRICOT }, { at: T.one - 10, x: 540, y: 840, r: 420, far: 0, len: 22 }], slip: [{ at: 0 }, { at: T.down + 4, to: 1700, step: 1.5, len: 24 }] },
    { name: "night", kind: "bar", keys: [{ at: 0, x: 540, y: -1300, w: 1500, h: 2300, soft: 160, far: 60, color: PINE }, { at: T.came + 4, y: 960, len: 36 }, { at: T.now + 4, y: 3300, len: 34 }], out: T.hm },
    { name: "you", kind: "disc", in: T.present - 6, out: T.hm + 40, keys: [{ at: 0, x: 540, y: 1500, r: 20, soft: 3, far: 60, a: 0, color: APRICOT }, { at: T.present, a: 1, len: 14 }, { at: T.alone + 6, x: dot.x, y: dot.y, r: dot.r, far: 0, len: 24 }, { at: T.now + 4, x: 700, y: 900, r: 460, soft: 380, far: 200, len: 60 }, { at: T.hm + 4, a: 0, len: 34 }] },
    ...news,
    { name: "main", kind: "disc", in: T.main - 14, out: T.oh + 8, keys: [{ at: 0, x: -420, y: 800, r: 300, soft: 2, far: 0, color: PINE }, { at: T.main - 14, x: 330, len: 30 }, { at: T.oh - 14, x: -420, len: 18, curve: "fall" }] },
    { name: "reply", kind: "disc", in: T.oh - 6, out: T.start, keys: [{ at: 0, x: 540, y: 1500, r: 300, soft: 60, far: 190, a: 0, color: APRICOT }, { at: T.oh - 6, a: 1, len: 16 }, { at: T.oh, y: 840, r: 450, soft: 2, far: 60, len: 46 }] },
    { name: "rise", kind: "disc", in: T.start + 14, keys: [{ at: 0, x: 540, y: 2900, r: 900, soft: 2, far: 60, color: APRICOT }, { at: T.start + 14, y: 2330, len: 40 }, { at: T.start + 54, y: 2280, len: 60 }] },
    ...ribsToStems(base, brand, { at: T.start, color: APRICOT, to: PINE, disc: { x: 540, y: 840, r: 450 }, gap: 0, len: 20, step: 1.2, front: false, out: T.end }),
  ],
  words: [
    { say: "cold\nemail", in: 0, out: T.past + 4, x: 540, y: 740, size: 400, wght: 700, lead: 0.82, far: 130, how: "cut", keys: [{ at: 2, far: 0, len: 30, curve: "glide" }] },
    { say: "The\npast.", in: T.past - 1, out: T.every - 4, x: -460, y: -450, size: 210, align: "l", lead: 0.86, wght: 700, on: "glass", how: "fade", go: "fade" },
    { say: "everything", in: T.every - 6, out: T.one + 3, x: 540, y: 560, size: 200, wght: 700, far: 0, keys: [{ at: T.one - 8, y: 800, s: 0.5, len: 13, curve: "fall" }], last: T.every + 8 },
    { say: "one\ndomain", in: T.one - 4, out: T.present, x: 540, y: 830, size: 200, wght: 700, lead: 0.88, far: 0, slip: [{ at: 0 }, { at: T.down + 4, to: 1700, step: 1.5, len: 24 }], go: "cut" },
    { say: "The\npresent.", in: T.present - 1, out: T.alone + 14, x: -460, y: 140, size: 200, align: "l", lead: 0.86, wght: 700, on: "glass", color: MILK, how: "fade", go: "fade" },
    spam,
    { say: "The\nfuture.", in: T.future - 10, out: T.see - 4, x: -460, y: -300, size: 210, align: "l", lead: 0.86, wght: 700, on: "glass", how: "fade", go: "fade" },
    { say: "new\ndomains", in: T.fresh - 8, out: T.just - 4, x: 540, y: 690, size: 230, wght: 700, lead: 0.86, far: 0 },
    { say: "just\nfor cold\nemail", in: T.just, out: T.warm - 2, x: 400, y: 810, size: 170, wght: 700, lead: 310 / 170, align: "l", far: 0 },
    { say: "slowly", in: T.warm - 2, out: T.main - 4, x: 540, y: 1080, size: 330, wght: 700, far: 90, keys: [{ at: T.warm, far: 0, len: 28, curve: "even" }] },
    { say: "main\ndomain", in: T.main + 6, out: T.safe - 3, x: 330, y: 790, size: 134, wght: 700, lead: 0.9, color: MILK, how: "fade", go: "cut" },
    { say: "safe.", in: T.safe - 3, out: T.oh - 4, x: 330, y: 790, size: 200, wght: 700, color: MILK, how: "cut", go: "fade" },
    { say: "Re:", in: T.oh, out: T.start + 3, x: 540, y: 840, size: 440, wght: 700, far: 150, keys: [{ at: T.oh + 2, far: 44, len: 40 }], go: "fade" },
    brand,
    { say: "Start free at\nmailinfra.co", in: T.start + 26, out: T.end, x: 540, y: 1000, size: 86, wght: 560, lead: 1.2, how: "fade" },
    { say: "Only pay when it works.", in: 762, out: T.end, x: 540, y: 1220, size: 62, wght: 480, how: "fade" },
  ],
  panes: [
    { name: "glass", still: true, hinge: "left", out: T.start + 2, keys: [{ at: 0, x: 540, y: 960, w: 1130, h: 2010, rib: 72 }, { at: T.main - 16, x: 1222, len: 32 }, { at: T.oh - 18, x: 540, len: 30 }, { at: T.oh + 12, open: 88, power: 0.4, len: 52 }] },
    { name: "last", still: true, in: 764, keys: [{ at: 0, x: -200, y: 960, w: 216, h: 2010, rib: 72 }, { at: 770, x: 1240, len: 72 }] },
  ],
  lenses: [{ name: "lens", edge: PINE, in: T.hm + 6, out: T.warm - 4, keys: [{ at: 0, x: -240, y: 1180, r: 200, mag: 1.3 }, { at: T.hm + 6, x: 300, y: 1060, len: 26 }, { at: T.see + 6, x: 780, y: 1250, len: 24 }, { at: T.fresh - 6, x: 540, y: 1180, len: 22 }, { at: T.just - 10, x: 220, y: 500, r: 170, len: 20 }, { at: T.just + 13, y: 1120, len: 24 }, { at: T.warm - 11, x: -260, len: 13, curve: "fall" }] }],
  bed: [{ from: 0, to: 190, chord: ["D2", "A2", "F#3"], db: -36, fade: 24, fall: 16 }, { from: 215, to: 345, chord: ["B1", "F#2", "D3"], db: -37, fade: 24 }, { from: 335, to: 640, chord: ["G2", "D3", "B3"], db: -36, fade: 30, fall: 24 }, { from: 674, to: T.end, chord: ["D2", "A2", "F#3"], db: -35, fade: 24 }],
  sounds: [
    { f: 22, s: "glass", note: "A4", db: -27 }, { f: T.past + 1, s: "tick", note: "D4", db: -28 }, { f: T.one - 2, s: "thud", note: "D3", db: -24 },
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ f: T.down + 6 + i * 3, s: "tick", note: ["A4", "F#4", "E4", "D4", "B3", "A3", "F#3"][i], db: -27, pan: -0.6 + i * 0.2 })), { f: T.down + 42, s: "deep", note: "D2", db: -20 },
    { f: T.present, s: "tick", note: "B3", db: -28 }, { f: T.spam - 3, s: "tap", note: "F#4", db: -24 },
    { f: T.future - 8, s: "tick", note: "G4", db: -28 }, { f: T.hm + 16, s: "draw", note: "D4", to: "G4", len: 22, db: -31 }, { f: T.see + 18, s: "draw", note: "G4", to: "E4", len: 20, db: -31 }, { f: T.fresh, s: "glass", note: "G4", db: -25 }, { f: T.just + 2, s: "tick", note: "D4", db: -28 },
    ...[0, 1, 2].map((i) => ({ f: T.warm + 16 + i * 12, s: "pluck", note: ["G4", "B4", "D5"][i], db: -26, pan: -0.4 + i * 0.4 })),
    { f: T.main + 2, s: "drag", len: 22, db: -30 }, { f: T.safe - 3, s: "tap", note: "G3", db: -22 }, { f: T.oh + 38, s: "air", len: 44, db: -27 }, { f: T.back - 2, s: "glass", note: "A4", db: -21 },
    { f: T.start + 2, s: "drag", len: 20, db: -30 }, { f: T.start + 38, s: "pluck", note: "D4", db: -22 }, { f: 764, s: "tick", note: "A4", db: -28 }, { f: 806, s: "air", len: 50, db: -33 },
  ] as Film["sounds"],
};
