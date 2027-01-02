// The road it takes. One green stroke walks from letter to letter, is stopped in "filter" and looked at, and gets through.
import { bar, box, Film, fit, Form, Look, post, Pose, strokesOf } from "../kits/letter-relay";

const look: Look = { ground: "#FFFFFF", ink: "#14171A", accent: "#00A344", face: "round", weight: 0.15 };
const BIG = 1040, big = (c: string): Pose => ({ write: c, x: 540, y: 1230, size: BIG });
const you: Pose = { write: "you", x: 84, y: 470, size: 182, align: "l" }, them: Pose = { write: "them", x: 996, y: 1282, size: 182, align: "r" };
const filter: Pose = { write: "filter", x: 540, y: 905, size: fit("filter", 936, look) };
const who: Pose = { write: "who?", x: 540, y: 960, size: fit("who?", 900, look) };
const RS = fit("@getyours.co", 916, look), row = (w: string, y: number): Pose => ({ write: w, x: 84, y, size: RS, align: "l" });
const line: Pose = { draw: bar(250), x: 540, y: 1200, weight: 46 };
const name: Pose = { write: "Mailinfra", x: 540, y: 800, size: fit("Mailinfra", 930, look) };
const site: Pose = { write: "mailinfra.co", x: 540, y: 800, size: fit("mailinfra.co", 906, look) };
const lx = (() => { const b = box(strokesOf(look, { ...site, only: [3] })); return (b[0] + b[2]) / 2; })(), W = 30, ROAD = 2000, TOP = site.y! - site.size!, hang = lx + 44, side: [number, number][] = Array.from({ length: 12 }, (_, i) => [i < 3 ? -9 : 9, 0]), SUB = Math.min(fit("start free", 1000 - hang, look), fit("pay when", 1000 - hang, look));

/** An ink copy of the big letter goes to its small place in "you". */
const copy = (i: number, at: number): Form => ({ id: "you" + i, at, pose: big("you"[i]!), steps: [{ at, len: 13, curve: "glide", to: { ...you, only: [i], without: undefined } }], out: 112, read: false });
const walk = (at: number): Form["steps"] => [{ at, len: 10, curve: "glide", to: { lean: [6, 11, 0, -11, -7, -5], shift: [[-14, 0], [-22, 0], [0, 0], [14, 0], [8, 0], [0, 0]] } }];
const rows = ["@getyours.co", "@tryyours.co", "@goyours.co"], near = [610, 765, 920], ys = [940, 1095, 1250];

export const film: Film = {
  id: "312-english-letter-relay", frames: 832, rest_from: 757, look,
  forms: [
    copy(0, 5), copy(1, 17), copy(2, 31),
    { id: "you", at: 44, pose: you, out: 128 },
    { id: "them", at: 40, pose: them, enter: { how: "grow", len: 9, each: 1 }, out: 128 },
    { id: "filter-l", at: 62, pose: { ...filter, only: [0, 1] }, enter: { how: "move", from: [-620, 0], len: 13 }, out: 84, read: false },
    { id: "filter-r", at: 62, pose: { ...filter, only: [3, 4, 5] }, enter: { how: "move", from: [760, 0], len: 13 }, out: 84, read: false },
    { id: "filter", at: 84, pose: { ...filter, without: [2] }, steps: [
      ...walk(118)!, { at: 164, len: 7, to: { lean: [11, 18, 0, -18, -12, -8], shift: [[-34, 0], [-52, 0], [0, 0], [58, 0], [40, 0], [16, 0]] } }, { at: 176, len: 16, curve: "land", to: { ...who, lean: 0, shift: [], without: [3] } },
    ], exit: { at: 222, how: "middle", len: 8, each: 1 } },

    { id: "way", ink: "accent", at: 0, pose: big("y"), steps: [
      { at: 5, len: 9, lean: 10, curve: "land", to: big("o") },
      { at: 17, len: 9, lean: 10, curve: "land", to: big("u") },
      { at: 31, len: 16, lean: 12, curve: "land", to: { ...filter, only: [2] } },
      { at: 86, len: 20, to: { y: 1125 }, refuse: 0.8 },
      { at: 176, len: 16, curve: "land", to: { ...who, only: [3] } },
      { at: 225, len: 14, curve: "land", to: { write: "?", x: 540, y: 1330, size: 800, only: undefined } },
      { at: 256, len: 18, curve: "land", to: { write: "@", x: 540, y: 1330, size: 800 } },
      { at: 305, len: 18, curve: "land", to: { ...row(rows[0]!, near[0]!), only: [0] } },
      { at: 358, len: 18, to: { ...row(rows[0]!, ys[0]!), only: [0] } },
      { at: 396, len: 12, curve: "glide", to: line },
      { at: 410, len: 11, curve: "land", to: { write: "hi", x: 540, y: 1270, size: 170, only: undefined } },
      { at: 433, len: 11, curve: "land", to: { write: "hi", x: 540, y: 1270, size: 400 } },
      { at: 455, len: 13, curve: "land", to: { write: "hi", x: 540, y: 1270, size: 860 } },
      { at: 498, len: 16, curve: "land", to: { write: "hi", x: 996, y: 470, size: 182, align: "r" } },
      { at: 539, len: 14, curve: "glide", lean: -10, to: { ...filter, only: [2] } },
      { at: 575, len: 12, curve: "glide", to: { write: "hi", x: 84, y: 1282, size: 182, align: "l", only: undefined } },
      { at: 620, len: 16, curve: "land", to: { ...name, only: [3] } },
      { at: 656, len: 12, to: { ...site, only: [3] } },
      { at: 672, len: 20, curve: "hand", to: { draw: post(ROAD - TOP), x: lx, y: ROAD, weight: W } },
      { at: 776, len: 14, curve: "land", to: { ...site, only: [3], weight: undefined } },
    ] },
    ...[1, 2].map((i): Form => ({ id: "row" + i, ink: "accent", at: 305, pose: { write: "@", x: 540, y: 1330, size: 800 }, read: false, out: 408, steps: [
      { at: 305, len: 18, curve: "land", to: { ...row(rows[i]!, near[i]!), only: [0] } }, { at: 358 - i * 3, len: 18, to: { ...row(rows[i]!, ys[i]!), only: [0] } }, { at: 396, len: 12, curve: "glide", to: line }] })),
    ...[0, 1, 2].map((i): Form => ({ id: "domain" + i, ink: "accent", at: 319 + i * 4, pose: { ...row(rows[i]!, near[i]!), without: [0] }, enter: { how: "grow", len: 7, each: 1 }, steps: [{ at: 358 - i * 3, len: 18, to: { ...row(rows[i]!, ys[i]!), without: [0] } }], exit: { at: 392, how: "middle", len: 7 } })),
    { id: "yours", at: 311, pose: row("@yours.co", 455), enter: { how: "grow", len: 8, each: 2 }, exit: { at: 392, how: "middle", len: 7 } },

    { id: "you-again", at: 498, pose: you, enter: { how: "grow", len: 9, each: 2 }, exit: { at: 612, how: "middle", len: 7 } },
    { id: "filter-again", at: 512, pose: { ...filter, without: [2] }, enter: { how: "middle", len: 9, each: 1 }, steps: [
      { at: 534, len: 10, to: { lean: [-7, -15, 0, 15, 8, 6], shift: [[-26, 0], [-26, 0], [0, 0], [26, 0], [26, 0], [26, 0]] } },
      { at: 554, len: 8, to: { lean: [6, 11, 0, -11, -7, -5], shift: [[-14, 0], [-22, 0], [0, 0], [14, 0], [8, 0], [0, 0]] } },
      { at: 573, len: 8, to: { lean: 0, shift: [] } },
      { at: 618, len: 20, curve: "land", to: { ...name, without: [3] } },
      { at: 656, len: 12, match: "letters", to: { ...site, without: [3] } },
      { at: 672, len: 12, to: { shift: side } },
      { at: 776, len: 12, to: { shift: [] } },
      // all of them have a look at it, as in the beginning, and stand up again
      { at: 795, len: 9, to: { lean: [6, 8, 11, 0, -11, -9, -7, -6, -5, 0, -4, -3], shift: [[-6, 0], [-7, 0], [-10, 0], [0, 0], [10, 0], [8, 0], [6, 0], [5, 0], [4, 0], [3, 0], [2, 0], [1, 0]] } },
      { at: 814, len: 9, to: { lean: 0, shift: [] } },
    ] },
    { id: "them-again", at: 524, pose: them, enter: { how: "grow", len: 9, each: 1 }, steps: [{ at: 580, len: 12, curve: "land", to: { write: "hi", x: 996, y: 1282, size: 182, align: "r" } }], exit: { at: 622, how: "middle", len: 7 } },

    { id: "free", at: 680, pose: { write: "start free", x: hang, y: 985, size: SUB, align: "l" }, enter: { how: "grow", len: 8, each: 1 } },
    { id: "pay", at: 736, pose: { write: "pay when", x: hang, y: 1115, size: SUB, align: "l" }, enter: { how: "grow", len: 8, each: 1 } },
    { id: "works", at: 741, pose: { write: "it works", x: hang, y: 1245, size: SUB, align: "l" }, enter: { how: "grow", len: 8, each: 1 } },
  ],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 114, len: 26, v: [box(strokesOf(look, { ...filter, only: [2] }))[0] + 20, 800, 1.75] }, { at: 176, len: 14, v: [540, 960, 1], curve: "glide" }],
  bed: [{ from: 0, to: 172, chord: ["D3", "A3", "D4"], db: -37, fade: 24, fall: 8 }, { from: 228, to: 500, chord: ["G2", "D3", "B3"], db: -37, fade: 40 }, { from: 470, to: 832, chord: ["D3", "A3", "F#4"], db: -36, fade: 40 }],
  sounds: [
    { f: 12, s: "tap", note: "D4", db: -23 }, { f: 24, s: "tap", note: "F#4", db: -23 }, { f: 44, s: "tap", note: "A4", db: -23 }, { f: 50, s: "tick", note: "D4", db: -32 },
    { f: 73, s: "thud", note: "D3", db: -17 }, { f: 93, s: "rim", db: -25 }, { f: 105, s: "tap", note: "A3", db: -27 },
    { f: 118, s: "stretch", note: "D3", to: "F3", len: 14, db: -27 }, { f: 164, s: "stretch", note: "F3", to: "G#3", len: 8, db: -25 },
    { f: 188, s: "pluck", note: "D4", db: -22 }, { f: 192, s: "pop", note: "G#4", db: -23 }, { f: 234, s: "pop", note: "D4", db: -26 },
    { f: 256, s: "draw", note: "G3", to: "D4", len: 18, db: -25 }, { f: 271, s: "thud", note: "G2", db: -20 },
    { f: 319, s: "tap", note: "G3", db: -25 }, { f: 322, s: "tick", note: "G4", db: -27 }, { f: 326, s: "tick", note: "B4", db: -27 }, { f: 330, s: "tick", note: "D5", db: -27 },
    { f: 364, s: "air", len: 14, db: -28 }, { f: 370, s: "click", db: -27 }, { f: 373, s: "click", db: -26 }, { f: 376, s: "click", db: -25 }, { f: 405, s: "thud", note: "G3", db: -26 },
    { f: 419, s: "tom", note: "D3", db: -25 }, { f: 442, s: "tom", note: "G3", db: -22 }, { f: 464, s: "glass", note: "A4", db: -22 }, { f: 469, s: "glass", note: "D5", db: -22 },
    { f: 510, s: "tap", note: "D5", db: -27 }, { f: 541, s: "tap", note: "A3", db: -27 }, { f: 551, s: "tap", note: "D4", db: -23 }, { f: 555, s: "stretch", note: "D3", to: "F3", len: 7, db: -30 },
    { f: 580, s: "air", len: 12, db: -27 }, { f: 587, s: "glass", note: "A4", db: -23 }, { f: 591, s: "glass", note: "D5", db: -23 }, { f: 597, s: "pluck", note: "A3", db: -21 }, { f: 602, s: "pluck", note: "D4", db: -21 },
    { f: 634, s: "deep", note: "D3", db: -20 }, { f: 636, s: "glass", note: "F#4", db: -26 }, { f: 666, s: "tick", note: "D4", db: -28 }, { f: 672, s: "draw", note: "A3", to: "D3", len: 20, db: -27 },
    { f: 744, s: "tap", note: "A3", db: -27 }, { f: 776, s: "draw", note: "D3", to: "A3", len: 12, db: -28 }, { f: 788, s: "tap", note: "D4", db: -25 }, { f: 795, s: "stretch", note: "D3", to: "F3", len: 9, db: -30 }, { f: 814, s: "glass", note: "A4", db: -26 }, { f: 820, s: "glass", note: "D5", db: -26 },
  ],
};
