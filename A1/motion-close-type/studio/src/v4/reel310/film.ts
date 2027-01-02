import type { Film, Word } from "../kits/close-type";

// frames of the voice
const V = { fine: 42, closer: 62, nobody: 98, closer2: 142, its: 178, spam: 195, closer3: 227, there: 263, after: 285, thats: 332, domain: 357, change: 385, thing: 418, a: 438, only: 466, now: 509, inbox: 553, further: 580, someone: 608, typing: 631, mail: 650, start: 693, co: 726, pay: 770, end: 840 };
const SWAP = 436;      // the camera stands so near that one colour fills the picture: all words outside are changed
const NEW = 405, TRY = 418;      // the one change: the domain steps back, then the three letters
const OPEN = 446;

const names = ["sales", "hello", "team", "hi", "sam", "jo", "anna", "all"], MAIN = 4;
const rowY = (i: number) => 350 + i * 136;
// the other rows step aside for the one in the middle
const aside = (i: number) => (i === MAIN ? [] : [{ at: OPEN + Math.abs(i - MAIN), len: 22, y: i < MAIN ? -900 : 900 }]);
const ROW = { shot: "rows", size: 60, track: 0.008 } as const;
const rows: Word[] = names.flatMap((n, i): Word[] => {
  const until = i === MAIN ? undefined : 490, late = i === MAIN ? 0 : 6 + Math.abs(i - MAIN) * 2, set = i !== MAIN, y = rowY(i);
  return [
    { ...ROW, until, id: `who${i}`, text: `${n}@`, x: 346, y, align: "r", ink: "ground", set: true, move: aside(i) },
    { ...ROW, until, id: `dom${i}`, text: "yourcompany", x: 354, y, align: "l", ink: "accent", set, move: [{ at: NEW + late, len: 12, x: 105, ink: "ground" }, ...aside(i)] },
    { ...ROW, until, id: `try${i}`, text: "try", x: 352, y, align: "l", ink: "accent", from: 400, set, come: { at: TRY + late, len: 9, y: -90, s: 0.001 }, move: aside(i) },
  ];
});

export const film: Film = {
  id: "310-english-close-type",
  frames: V.end,
  look: { ground: "#F3E8D0", ink: "#15295A", accent: "#FF6B1A", face: "serif" },
  words: [
    { id: "mail", text: "Mail", shot: "end", x: 73, y: 612, size: 304, align: "l", from: 640 },
    { id: "infra", text: "infra", shot: "end", x: 73, y: 950, size: 304, align: "l", from: 640 },
    { id: "co", text: ".co", pin: ["./dot", `dom${MAIN}`], size: 10130, inks: { ".": "ground" }, from: 640 },
    { id: "fine", text: "Fine.", x: 540, y: 960, wide: 900 },
    { id: "no", text: "No", shot: "reply", x: 200, y: 765, size: 202, align: "l", ink: "ground", until: SWAP },
    { id: "reply", text: "reply.", shot: "reply", x: 200, y: 1010, size: 202, align: "l", ink: "ground", until: SWAP },
    { id: "now", text: "Now", pin: ["N/mid", "no:N/mid"], size: 202, shot: "reply", ink: "ground", from: SWAP },
    { id: "typing", text: "typing", shot: "reply", x: 200, y: 1010, size: 202, align: "l", ink: "ground", from: SWAP },
    { id: "spam", text: "Spam.", shot: "spam", x: 540, y: 740, wide: 830, until: SWAP },
    { id: "inbox", text: "Inbox.", pin: ["x/mid", "spam:S/heavy"], shot: "spam", size: 290, from: SWAP },
    ...rows,
    { id: "onlyfor", text: "only for sending", shot: "whole", x: 79, y: 1105, wide: 922, align: "l", ink: "ground", from: 430, come: { at: 458, len: 14, y: 60, s: 0.001 } },
    { id: "free", text: "Start free.", shot: "end", x: 556, y: 1146, size: 48, align: "l", from: 640 },
    { id: "pay", text: "Only pay", shot: "end", x: 556, y: 1212, size: 48, align: "l", from: 640 },
    { id: "pay2", text: "when it works.", shot: "end", x: 556, y: 1278, size: 48, align: "l", from: 640 },
    { id: "fineAgain", text: "Fine.", shot: "end", x: 73, y: 1690, size: 304, align: "l", from: 797, set: true, come: { at: 797, len: 14, y: 620 } },
    ...[0, 1, 2].map((i): Word => ({ id: `dot${i}`, text: ".", shot: "reply", x: 250 + i * 120, y: 1250, size: 430, ink: "ground", set: true, from: SWAP, come: { at: 610 + i * 7, len: 8, s: 0.001 } })),
  ],
  shots: {
    far: { see: "fine", px: 920, on: [540, 860] },
    reply: { see: "fine:n/stem", px: 870, on: [555, 900] },
    spam: { see: "no:N/mid", px: 3300, on: [560, 860], turn: -52.05 },
    rows: { see: "spam:S/heavy", px: 1500, on: [540, 860] },
    at: { see: `who${MAIN}:@`, px: 920, on: [530, 860] },
    dom: { see: `dom${MAIN}`, px: 900, on: [540, 860] },
    joint: { see: [`who${MAIN}:@`, `dom${MAIN}:o`], px: 850, on: [480, 860] },
    whole: { of: "rows", at: [539, 894], zoom: 1.075, on: [540, 850] },
    inbox: { see: "inbox", px: 860, on: [540, 860] },
    typing: { see: "typing", px: 700, on: [520, 960] },
    end: { see: "co:./dot", px: 54, on: [98, 1252] },
  },
  camera: [
    { at: 0, to: "far", drift: 1.08 },
    { at: 56, len: 38, to: "reply", how: "dive", drift: 1.05 },
    { at: 136, len: 42, to: "spam", how: "dive", drift: 1.05 },
    { at: 219, len: 44, to: "at", how: "dive", drift: 1.04 },
    { at: 271, len: 68, to: "dom", how: "follow", along: "ride", lean: 0.5, hold: 400, ease: 0.42 },
    { at: 346, len: 22, to: "rows", how: "pull", drift: 1.01 },
    { at: 376, len: 28, to: "joint", how: "dive" },
    { at: OPEN, len: 26, to: "whole", how: "pull", drift: 1.02 },
    { at: 512, len: 36, to: "inbox", how: "pull", drift: 0.98 },
    { at: 576, len: 34, to: "typing", how: "pull", drift: 0.98 },
    { at: 635, len: 47, to: "end", how: "pull", drift: 1.02 },
  ],
  lanes: { ride: { of: `who${MAIN}:@`, from: [0.0, 0.3], to: [0.8, 0.9], mid: true } },
  specks: [{ see: `dom${MAIN}`, least: [[0, 17], [640, 17], [682, 54]], into: `dom${MAIN}` }],
  rest_from: 690,
  // one chord a height: the deeper, the lower and the darker; the way back climbs out again
  bed: [
    { from: 0, to: 92, chord: ["D3", "A3", "F#4"], db: -36, fade: 20 },
    { from: 72, to: 178, chord: ["B2", "F#3", "D4"], db: -36, fade: 20 },
    { from: 158, to: 262, chord: ["G2", "D3", "B3"], db: -36, fade: 20 },
    { from: 242, to: 412, chord: ["E2", "B2", "G3"], db: -36, fade: 20, fall: 6 },
    { from: 420, to: 548, chord: ["A2", "E3", "C#4"], db: -36, fade: 20 },
    { from: 528, to: 612, chord: ["G2", "D3", "B3"], db: -36, fade: 20 },
    { from: 592, to: 672, chord: ["A2", "E3", "G3"], db: -36, fade: 20 },
    { from: 664, to: V.end, chord: ["D2", "A2", "F#3", "D4"], db: -34, fade: 16 },
  ],
  sounds: [
    { f: 1, s: "tick", note: "D5", db: -27 },
    { f: 76, s: "air", len: 34, db: -25 }, { f: 92, s: "pluck", note: "F#4", db: -23 }, { f: 92, s: "thud", note: "B1", db: -22 },
    { f: 158, s: "air", len: 38, db: -25 }, { f: 176, s: "pluck", note: "D4", db: -23 }, { f: 176, s: "thud", note: "G1", db: -21 },
    { f: 242, s: "air", len: 40, db: -24 }, { f: 261, s: "pluck", note: "B3", db: -22 }, { f: 261, s: "deep", note: "E1", db: -18 },
    { f: 278, s: "draw", note: "E3", to: "G3", len: 52, db: -27 }, { f: 324, s: "glass", note: "G4", db: -23 },
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ f: 348 + i * 2, s: "tick", note: "B3", db: -32 + i * 0.5, pan: -0.3 })),
    { f: NEW + 6, s: "click", note: "E4", db: -24 }, { f: TRY + 5, s: "pluck", note: "A4", db: -20 }, { f: TRY + 5, s: "tap", note: "A2", db: -21 },
    { f: 465, s: "pop", note: "A3", db: -24 },
    { f: 530, s: "air", len: 34, db: -25 }, { f: 546, s: "pluck", note: "B4", db: -22 }, { f: 546, s: "thud", note: "G1", db: -23 },
    { f: 592, s: "air", len: 32, db: -26 }, { f: 608, s: "pluck", note: "C#4", db: -25 },
    { f: 614, s: "tap", note: "A3", db: -22 }, { f: 621, s: "tap", note: "A3", db: -22 }, { f: 628, s: "tap", note: "D4", db: -21 },
    { f: 656, s: "air", len: 44, db: -23 }, { f: 677, s: "deep", note: "D1", db: -16 }, { f: 677, s: "glass", note: "D5", db: -22 },
    { f: 807, s: "stamp", note: "D2", db: -18 }, { f: 809, s: "pluck", note: "D4", db: -24 },
  ],
};
