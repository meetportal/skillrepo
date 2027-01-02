import type { Film, Word } from "../kits/close-type";

// frames of the voice
const V = { fine: 42, closer: 62, nobody: 98, closer2: 142, its: 178, spam: 195, closer3: 227, there: 263, after: 285, thats: 332, domain: 357, change: 385, thing: 418, a: 438, only: 466, now: 509, inbox: 553, further: 580, someone: 608, typing: 631, mail: 650, start: 693, co: 726, pay: 770, end: 840 };
const SWAP = 486;      // everything is seen from so near that nothing of it is seen
const NEW = 411;       // the one change

const names = ["sales", "hello", "team", "hi", "sam", "jo", "anna", "all"], MAIN = 4;
const rowY = (i: number) => 330 + i * 136;
const rows: Word[] = names.flatMap((n, i): Word[] => {
  const late = Math.abs(i - MAIN) * 2, set = i !== MAIN;
  return [
    { id: `who${i}`, text: `${n}@`, shot: "rows", x: 332, y: rowY(i), size: 62, align: "r", ink: "ground", set: true },
    { id: `dom${i}`, text: "yourcompany", shot: "rows", x: 340, y: rowY(i), size: 62, align: "l", ink: "accent", set, move: [{ at: NEW + late, len: 14, x: 107, ink: "ground" }] },
    { id: `try${i}`, text: "try", shot: "rows", x: 338, y: rowY(i), size: 62, align: "l", ink: "accent", set, from: 340, come: { at: NEW + 3 + late, len: 12, s: 0.001 } },
  ];
});

export const film: Film = {
  id: "310-english-close-type",
  frames: V.end,
  look: { ground: "#F3E8D0", ink: "#15295A", accent: "#FF6B1A", face: "serif" },
  words: [
    { id: "mail", text: "Mail", shot: "end", x: 73, y: 622, size: 304, align: "l", from: 640 },
    { id: "infra", text: "infra", shot: "end", x: 73, y: 950, size: 304, align: "l", from: 640 },
    { id: "co", text: ".co", pin: ["./dot", `dom${MAIN}`], size: 10130, inks: { ".": "ground" }, from: 640 },
    { id: "fine", text: "Fine.", x: 540, y: 960, wide: 900 },
    { id: "no", text: "No", shot: "reply", x: 200, y: 760, size: 215, align: "l", ink: "ground", until: SWAP },
    { id: "reply", text: "reply.", shot: "reply", x: 200, y: 1020, size: 215, align: "l", ink: "ground", until: SWAP },
    { id: "now", text: "Now", pin: ["N/mid", "no:N/mid"], size: 215, shot: "reply", ink: "ground", from: SWAP },
    { id: "typing", text: "typing", shot: "reply", x: 200, y: 1020, size: 215, align: "l", ink: "ground", from: SWAP },
    { id: "spam", text: "Spam.", shot: "spam", x: 540, y: 740, wide: 830, until: SWAP },
    { id: "inbox", text: "Inbox.", pin: ["x/mid", "spam:S/heavy"], shot: "spam", size: 290, from: SWAP },
    ...rows,
    { id: "onlyfor", text: "only for sending", shot: "only", x: 540, y: 1185, size: 72, ink: "ground", from: 400, come: { at: 446, len: 10, s: 0.001 } },
    { id: "free", text: "Start free.", shot: "end", x: 590, y: 1148, size: 66, align: "l", from: 640 },
    { id: "pay", text: "Only pay", shot: "end", x: 590, y: 1214, size: 44, align: "l", from: 640 },
    { id: "pay2", text: "when it works.", shot: "end", x: 590, y: 1278, size: 44, align: "l", from: 640 },
    { id: "fineAgain", text: "Fine.", shot: "end", x: 73, y: 1606, size: 304, align: "l", from: 700, set: true, come: { at: 808, len: 14, y: 620 } },
    ...[0, 1, 2].map((i): Word => ({ id: `dot${i}`, text: ".", shot: "reply", x: 250 + i * 120, y: 1250, size: 430, ink: "ground", set: true, from: SWAP, come: { at: 618 + i * 7, len: 9, s: 0.001 } })),
  ],
  shots: {
    far: { see: "fine", px: 920, on: [540, 860] },
    reply: { see: "fine:n/stem", px: 920, on: [575, 900] },
    spam: { see: "no:N/mid", px: 3300, on: [560, 860], turn: -52 },
    rows: { see: "spam:S/heavy", px: 1500, on: [540, 860] },
    at: { see: `who${MAIN}:@`, px: 1000, on: [520, 860] },
    dom: { see: `dom${MAIN}`, px: 900, on: [540, 860] },
    only: { see: [`who${MAIN}:@`, `dom${MAIN}:o`], px: 900, on: [540, 860] },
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
    { at: 430, len: 30, to: "only", how: "dive", drift: 1.05 },
    { at: 512, len: 36, to: "inbox", how: "pull", drift: 0.98 },
    { at: 576, len: 34, to: "typing", how: "pull", drift: 0.98 },
    { at: 630, len: 48, to: "end", how: "pull", drift: 1.02 },
  ],
  lanes: { ride: { of: `who${MAIN}:@`, from: [0.0, 0.3], to: [0.8, 0.9], mid: true } },
  specks: [{ see: `dom${MAIN}`, least: [[0, 20], [640, 20], [682, 54]], into: `dom${MAIN}` }],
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
    ...[0, 1, 2, 3, 4].map((i) => ({ f: NEW + 10 + i * 2, s: i ? "tick" : "click", note: "E4", db: i ? -30 : -21, pan: 0.15 * (i % 2 ? 1 : -1) })), { f: NEW + 12, s: "pluck", note: "A4", db: -22 },
    { f: 455, s: "pop", note: "A3", db: -24 },
    { f: 530, s: "air", len: 34, db: -25 }, { f: 546, s: "pluck", note: "B4", db: -22 }, { f: 546, s: "thud", note: "G1", db: -23 },
    { f: 592, s: "air", len: 32, db: -26 }, { f: 608, s: "pluck", note: "C#4", db: -25 },
    { f: 622, s: "tap", note: "A3", db: -22 }, { f: 629, s: "tap", note: "A3", db: -22 }, { f: 636, s: "tap", note: "D4", db: -21 },
    { f: 656, s: "air", len: 44, db: -23 }, { f: 677, s: "deep", note: "D1", db: -16 }, { f: 677, s: "glass", note: "D5", db: -22 },
    { f: 818, s: "stamp", note: "D2", db: -18 }, { f: 820, s: "pluck", note: "D4", db: -24 },
  ],
};
