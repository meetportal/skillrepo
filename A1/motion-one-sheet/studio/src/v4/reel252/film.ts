import { Film, Fold, P2, Pose, blend, cut, drift, glide, letter, rect, shift, tearOff } from "../kits/one-sheet";

/** Please review this card. One sheet: a strip with the address (0 to 340) and five rows of 240 below the perforation. */
const W = 760, STRIP = 340, ROW = 240, H = STRIP + 5 * ROW, L = 59;
const C = W / 2;
const row = (n: number) => STRIP + ROW * n;
export const T = {
  offer: 36, open: 85, rows: 122, shut: 183, lid: 196, again: 236, near: 240, halves: 287, tear: 289, apart: 298, away: 343, recall: 362, warm: 400, few: 414, each: 452,
  over: 493, flat: 496, sides: 509, corners: 517, pocket: 521, flap: 531, post: 540, back: 551, turn: 602, start: 686, pay: 754, last: 806, end: 840,
};
/* the rows close like a map behind the first; `lid` is the strip laid over them as a cover */
const rows: Fold[] = [
  { name: "foot2", line: [[0, row(4)], [W, row(4)]], side: [W / 2, H], dir: "under" },
  { name: "foot", line: [[0, row(3)], [W, row(3)]], side: [W / 2, H], dir: "under", carry: ["foot2"] },
  { name: "back", line: [[0, row(2)], [W, row(2)]], side: [W / 2, H], dir: "over", carry: ["foot2", "foot"] },
  { name: "tuck", line: [[0, row(1)], [W, row(1)]], side: [W / 2, H], dir: "under", carry: ["foot2", "foot", "back"] },
];
const LET = { flap: ROW / (W * 0.8), over: 1 }, post = letter(W, 5 * ROW, LET);
const TOP = post[5]!.line[0][1] + STRIP, LOW = post[4]!.line[0][1] + STRIP;
/** the last row can be rolled up inside the pocket, and the closed letter folds once more, so that its front is one panel */
const posted: Fold[] = [
  ...shift(post.slice(0, 4), 0, STRIP), { name: "roll", line: [[0, row(4)], [W, row(4)]], side: [C, H], dir: "over" },
  ...shift(post.slice(4), 0, STRIP), { name: "half", line: [[0, row(2)], [W, row(2)]], side: [C, row(3)], dir: "over" },
];
const [strip, low] = cut(rect(W, H), { y: STRIP }, { holes: 28, r: 7 });
const mid: P2 = [C, (TOP + LOW) / 2];
const joined: Pose = { x: 540, y: 820, on: [C, 290], s: 1.2, rot: 0, lift: 0, tip: 0, turn: 0 };

export const film: Film = {
  id: "252-english-one-sheet",
  frames: T.end,
  look: { ground: "#2B6C72", paper: "#F7F0E1", back: "#F08C4E", ink: "#13333A", onBack: "#13333A", font: "besley", wght: 650 },
  show: [0, T.halves],
  sheet: { w: W, h: H },
  forms: { card: [...rows, { name: "lid", line: [[0, STRIP], [W, STRIP]], side: [C, 0], dir: "over", quiet: true }] },
  acts: [{ at: 0, form: "card" }],
  moves: [
    { at: 0, fold: ["foot2", "foot", "back", "tuck", "lid"], to: 1, curve: "cut" },
    { at: T.open, fold: "lid", to: 0, len: 20 },
    { at: T.rows, fold: ["back", "tuck"], to: 0, len: 20 },
    { at: T.shut, fold: ["back", "tuck"], to: 1, len: 15 },
    { at: T.lid, fold: "lid", to: 1, len: 17 },
    { at: T.again, fold: "lid", to: 0, len: 18 },
    { at: T.near + 26, fold: "lid", to: 0, len: 14, curve: "hand", flat: true },
  ],
  poses: [
    { at: 0, x: 540, y: 850, on: [C, 510], s: 1.22, lift: 230, rot: -6, turn: -10 },
    { at: 0, y: 820, lift: 0, rot: 0, turn: 0, len: 14 },
    { at: T.offer, turn: 26, tip: -8, lift: 170, len: 12 },
    { at: T.offer + 15, turn: 0, tip: 0, lift: 0, len: 15 },
    { at: T.open, on: [C, 290], s: 1.2, len: 22 },
    { at: T.rows, on: [C, 530], s: 0.96, len: 24 },
    { at: T.shut, on: [C, 510], s: 1.22, len: 26 },
    { at: T.again, ...joined, len: 22 },
  ],
  more: {
    strip: { show: [T.halves, T.away + 16], sheet: { w: W, h: H, outline: strip }, forms: { flat: [] }, acts: [{ at: 0, form: "flat" }], moves: [], poses: [
      { at: 0, ...joined },
      { at: T.apart, y: 700, x: 556, rot: 3.2, curve: "cut" },
      { at: T.away, y: -900, x: 640, rot: 9, lift: 200, len: 15, curve: "fall" },
    ], live: (f, rest) => (f < T.tear || f >= T.away ? {} : blend({ ...joined, ...tearOff(f, T.tear, joined, [W, STRIP], { hold: 99 }) }, { ...rest, x: 556, y: 700, rot: 3.2 }, glide(f, T.apart - 3, 21))) },
    low: { show: [T.halves, T.end], sheet: { w: W, h: H, outline: low }, forms: { rows, post: posted }, acts: [{ at: 0, form: "rows" }, { at: T.sides, form: "post" }],
      moves: [
        { at: 0, fold: ["foot2", "foot", "back", "tuck"], to: 1, curve: "cut" },
        { at: T.recall, fold: ["back", "tuck"], to: 0, len: 18 },
        { at: T.warm, fold: ["back", "tuck"], to: 1, len: 14 },
        { at: T.few, fold: "foot", to: 0.4, len: 11 }, { at: T.few + 13, fold: "foot", to: 0.24, len: 9, curve: "soft" }, { at: T.few + 24, fold: "foot", to: 0, len: 12 },
        { at: T.each, fold: "foot2", to: 0, len: 28, curve: "hand" },
        { at: T.flat, fold: ["back", "tuck"], to: 0, len: 13 },
        { at: T.sides, fold: ["sideL", "sideR"], to: 1, len: 8 },
        { at: T.corners, fold: ["cornerL", "cornerR"], to: 1, len: 8 },
        { at: T.pocket, fold: "pocket", to: 1, len: 10 },
        { at: T.flap, fold: "flap", to: 1, len: 9 },
        { at: T.turn + 7, fold: "roll", to: 1, curve: "cut", flat: true },
        { at: T.turn + 7, fold: "half", to: 1, len: 15 },
        { at: T.start, fold: "half", to: 0, len: 32, curve: "hand", flat: true },
        { at: T.pay, fold: "pocket", to: 0, len: 16 },
        { at: T.last, fold: "pocket", to: 1, len: 14 },
      ],
      poses: [
        { at: 0, ...joined },
        { at: T.apart, y: 890, len: 18 },
        { at: T.away, on: [C, 460], y: 820, s: 1.24, len: 22 },
        { at: T.recall, on: [C, 700], len: 22 },
        { at: T.warm, on: [C, 460], len: 18 },
        { at: T.few, on: [C, 580], len: 38, curve: "hand" },
        { at: T.each, on: [C, 700], len: 30, curve: "hand" },
        { at: T.over, turn: 180, len: 16 },
        { at: T.flat, on: [C, 940], s: 0.88, len: 14 },
        { at: T.sides, on: mid, s: 1.36, len: 30 },
        { at: T.post, y: -900, lift: 300, rot: 5, len: 13, curve: "fall" },
        { at: T.back - 3, y: 820, lift: 0, rot: 0, turn: 0, curve: "cut" },
        { at: T.turn, turn: 180, len: 20 },
        { at: T.turn + 5, on: [C, row(1.5)], s: 1.5, len: 24 },
        { at: 640, lift: 150, len: 9 },
        { at: 650, lift: 0, len: 11 },
        { at: T.start, on: [C, row(2)], s: 1.44, len: 34, curve: "hand" },
        { at: T.pay, on: [C, row(2.5)], s: 1.26, len: 22 },
        { at: T.last, on: [C, row(2)], s: 1.5, len: 22 },
      ],
      live: (f, rest) => (f < T.back - 3 || f > T.back + 27 ? {} : drift(f, T.back, 26, rest, 1500)),
    },
  },
  lens: [
    { at: 0, v: [540, 820, 1] },
    { at: T.lid + 10, v: [540, 832, 1.08], len: 24 },
    { at: T.near, v: [540, 866, 3.3], len: 26 },
    { at: T.tear + 1, v: [540, 820, 1], len: 20 },
  ],
  says: [
    { say: "In case of", x: L, y: 454, size: 118, align: "l", seen: ["lid"] },
    { say: "spam.", x: L, y: 603, size: 186, align: "l", seen: ["lid"] },
    ...[undefined, "strip"].flatMap((within) => [
      { say: "yourbrand.co", x: L, y: 200, size: 91, align: "l" as const, within },
      { say: "Brace.", x: C, y: 311, size: 40, within, wght: 700, in: T.lid + 17 },
    ]),
    ...[undefined, "low"].flatMap((within) => [
      { say: "Cold email", x: L, y: row(0) + 158, size: 118, align: "l" as const, within },
      { say: "the whole list", x: L, y: row(1) + 158, size: 92, align: "l" as const, within },
      { say: "in one day.", x: L, y: row(2) + 158, size: 118, align: "l" as const, within },
    ]),
    { say: "a few", x: L, y: row(3) + 158, size: 118, align: "l", within: "low" },
    { say: "each day.", x: L, y: row(4) + 158, size: 118, align: "l", within: "low" },
    { say: "Yes.", x: C, y: TOP + 148, size: 116, within: "low", seen: ["sideL", "sideR", "cornerL", "cornerR", "pocket", "flap"], in: T.back - 3 },
    { say: "Mailinfra", x: C, y: row(1) + 159, size: 102, side: "back", within: "low", in: T.back - 3 },
    { say: "Start free at", x: C, y: row(2) + 96, size: 50, side: "back", within: "low", in: T.turn + 24 },
    { say: "mailinfra.co", x: C, y: row(2) + 176, size: 80, side: "back", within: "low", in: T.turn + 24 },
    { say: "Only pay\nwhen it works.", x: C, y: row(3) + 108, size: 62, lead: 1.2, side: "back", within: "low", in: T.turn + 24 },
  ],
  marks: [{ kind: "holes", from: [0, STRIP], to: [W, STRIP], r: 7, gap: W / 28, color: "ground" }],
  rest_from: T.pay + 8,
  grounds: [["#2B6C72", 0]],
  bed: [
    { from: 0, to: 236, chord: ["D2", "A2", "F3"], db: -36, fade: 24, fall: 24 },
    { from: 300, to: 545, chord: ["Bb1", "F2", "D3"], db: -36, fade: 40, fall: 16 },
    { from: 560, to: T.end, chord: ["F2", "C3", "A3"], db: -35, fade: 24 },
  ],
  sounds: [
    { f: 9, s: "land", note: "D4", db: -20 }, { f: T.offer + 24, s: "land", db: -30 },
    { f: T.open + 1, s: "sheet", len: 12, db: -24 }, { f: T.open + 15, s: "crease", note: "D4", db: -24 },
    { f: T.rows + 1, s: "sheet", len: 14, db: -22 }, { f: T.rows + 16, s: "crease", note: "F4", db: -24 },
    { f: T.shut + 1, s: "sheet", len: 9, db: -22 }, { f: T.shut + 12, s: "crease", note: "A3", db: -22 }, { f: T.lid + 14, s: "pat", note: "D3", db: -14 },
    { f: T.again + 2, s: "sheet", len: 12, db: -28 },
    { f: T.tear, s: "tear", len: 9, db: -13 }, { f: T.apart, s: "crease", note: "D4", db: -26 }, { f: T.away + 7, s: "air", len: 14, db: -28 },
    { f: T.recall + 1, s: "sheet", len: 12, db: -24 }, { f: T.recall + 15, s: "crease", note: "F4", db: -26 },
    { f: T.warm + 1, s: "sheet", len: 10, db: -24 }, { f: T.warm + 11, s: "crease", note: "Bb3", db: -20 },
    { f: T.few + 1, s: "sheet", len: 9, db: -28 }, { f: T.few + 15, s: "sheet", len: 7, db: -27 }, { f: T.few + 25, s: "sheet", len: 8, db: -25 }, { f: T.few + 33, s: "crease", note: "D4", db: -18 }, { f: T.each + 3, s: "sheet", len: 22, db: -30 }, { f: T.each + 25, s: "crease", note: "F4", db: -18 },
    { f: T.over + 1, s: "sheet", len: 12, db: -24 }, { f: T.flat + 6, s: "sheet", len: 8, db: -26 },
    { f: T.sides + 7, s: "crease", note: "D4", db: -22 }, { f: T.corners + 7, s: "crease", note: "F4", db: -22 }, { f: T.pocket + 9, s: "crease", note: "A4", db: -22 }, { f: T.flap + 8, s: "pat", note: "D4", db: -16 },
    { f: T.post + 6, s: "air", len: 16, db: -22 }, { f: T.back + 14, s: "sheet", len: 24, db: -28 }, { f: T.back + 25, s: "pat", note: "F3", db: -15 }, { f: T.back + 26, s: "pluck", note: "F4", db: -26 },
    { f: T.turn + 1, s: "sheet", len: 14, db: -24 }, { f: T.turn + 15, s: "land", note: "F3", db: -18 },
    { f: 657, s: "pat", note: "A3", db: -20 },
    { f: T.start + 5, s: "sheet", len: 24, db: -27 }, { f: T.start + 28, s: "crease", note: "A4", db: -22 },
    { f: T.pay + 1, s: "sheet", len: 10, db: -24 }, { f: T.pay + 12, s: "crease", note: "C5", db: -22 },
    { f: T.last + 1, s: "sheet", len: 10, db: -26 }, { f: T.last + 13, s: "pat", note: "F3", db: -16 }, { f: T.last + 13, s: "pluck", note: "F4", db: -26 },
  ],
};
