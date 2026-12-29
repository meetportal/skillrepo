import { Film, hug, inkWidth, styleOf } from "../kits/one-control/film";

/* The send button that learns patience. A pulse of 16 frames; every contact stands on it or on its half. */
export const T = {
  press: 8, go: 16, sent: 40, read: 80, spam: 120, again: 152, refuse: [168, 176, 184], no: 192, open: 232, stops: [248, 264, 280], fold: 312,
  few: 328, drops: [336, 352, 368], enough: 390, tue: 424, tueGo: 440, wed: 456, wedGo: 472, thu: 488, thuGo: 504, sun: 520, sunNo: 552, land: 592,
  reply: 598, calm: 648, name: 696, free: 720, pay: 744, nudge: 784, end: 832,
};
const face = "figtree", M = { face };
export const Y = 820;
export const S = { all: 176, line: 98, no: 92, send: 150, day: 128, name: 138, free: 92, pay: 62 };
const W = (say: string, size: number, air: number) => hug(M, { say, size }, air);
const width = (say: string, size: number) => inkWidth(say, styleOf(M, { size }));
/** a space of the typeface at this size, from ink to ink */
export const SPACE = 0.27;
const pair = (a: string, b: string, size: number) => width(a, size) + SPACE * size + width(b, size);
const sent = pair("Sent to", "everyone.", S.line), read = pair("Read by", "no one.", S.line);
export const LEFT = 540 - sent / 2;
export const SENDW = pair("Send", "a few", S.send), PAD = 104;
const day = (k: number) => ({ w: W("Wednesday", S.day, 96) + 26 * k, h: 252 + 18 * k });
export const STACK = { w: 860, name: { y: 610, h: 270 }, free: { y: 860, h: 190 }, pay: { y: 1050, h: 150 } };
const MUTE = "#E3BC4B";

/* The drops. All: a wall. Few: one at a time. Each day a little more. */
export const WALL = Array.from({ length: 8 }, (_, i) => T.go + i * 2);
export const DAYS = [
  { at: T.tueGo, n: 3 }, { at: T.wedGo, n: 4 }, { at: T.thuGo, n: 5 },
];

export const film: Film = {
  id: "250-english-one-control", frames: T.end, rest_from: T.pay + 13, face,
  look: { ground: "#F2CF63", body: "#33172F", ink: "#FFF6DF", live: "#C9B2FF", on: "#33172F" },
  forms: [
    { at: 0, x: 540, y: Y, w: 960, h: 372, r: "full" },
    { at: T.sent, w: sent + 160, h: 236, len: 18 },
    { at: T.read + 7, w: read + 160, len: 18 },
    { at: T.spam, w: W("All in spam.", S.line, 80), h: 212, fill: MUTE, len: 18 },
    { at: T.again, w: 960, h: 372, fill: "body", len: 16 },
    // it draws back from the finger, a little more each time
    { at: T.refuse[0], w: 880, h: 336, len: 8 },
    { at: T.refuse[1], w: 800, h: 300, len: 8 },
    { at: T.refuse[2], w: 720, h: 264, len: 8 },
    { at: T.no, w: W("No.", S.no, 66), h: 176, len: 16 },
    { at: T.open, w: SENDW + 2 * PAD, h: 640, r: 150, len: 20 },
    { at: T.fold, h: 300, r: "full", len: 18 },
    { at: T.enough, w: W("Enough for today.", S.line, 84), h: 220, len: 18 },
    { at: T.tue, ...day(0), len: 16 },
    { at: T.wed, ...day(1), len: 16 },
    { at: T.thu, ...day(2), len: 16 },
    { at: T.sun, w: W("Sunday.", S.day, 96), h: 252, fill: MUTE, len: 20 },
    { at: T.reply, w: W("Someone replied.", S.line, 88), h: 244, fill: "live", len: 18 },
    { at: T.calm, w: W("Patience, built in.", S.line, 84), h: 228, fill: "body", len: 20 },
    { at: T.name, y: STACK.name.y, w: STACK.w, h: STACK.name.h, r: "full", len: 20 },
  ],
  more: {
    free: [
      { at: 0, x: 540, y: STACK.name.y + 30, w: STACK.w - 60, h: 170, r: 95 },
      { at: T.free, y: STACK.free.y, w: STACK.w, h: STACK.free.h, len: 20 },
      { at: T.free + 10, fill: "live", len: 12 },
    ],
    pay: [
      { at: 0, x: 540, y: STACK.free.y + 14, w: STACK.w - 60, h: 140, r: 75, fill: "live" },
      { at: T.pay, y: STACK.pay.y, w: STACK.w, h: STACK.pay.h, len: 20 },
      { at: T.pay + 10, fill: "body", len: 12 },
    ],
  },
  says: [
    { say: "Send all", in: 0, out: T.sent + 3, size: S.all, how: "cut" },
    { say: "Sent to everyone.", in: T.sent + 5, out: T.read + 4, size: S.line, own: true },
    { say: "Read by no one.", in: T.read + 8, out: T.spam + 2, size: S.line, own: true },
    { say: "All in spam.", in: T.spam + 5, out: T.again + 2, size: S.line, color: "on" },
    { say: "Send all", in: T.again + 5, out: T.no + 2, size: S.all },
    { say: "No.", in: T.no + 5, out: T.open + 2, size: S.no },
    { say: "Send a few", in: T.stops[2]! + 18, out: T.enough + 2, size: S.send, own: true },
    { say: "Enough for today.", in: T.enough + 5, out: T.tue + 2, size: S.line },
    { say: "Tuesday", in: T.tue + 5, out: T.wed + 5, size: S.day, own: true },
    { say: "Wednesday", in: T.wed + 9, out: T.thu + 5, size: S.day, own: true },
    { say: "Thursday", in: T.thu + 9, out: T.sun + 5, size: S.day, own: true },
    { say: "Sunday.", in: T.sun + 16, out: T.reply + 2, size: S.day, own: true, color: "on" },
    { say: "Someone replied.", in: T.reply + 5, out: T.calm + 2, size: S.line, color: "on" },
    { say: "Patience, built in.", in: T.calm + 5, out: T.name + 2, size: S.line },
    { say: "Mailinfra.co", in: T.name + 7, out: T.end, size: S.name },
    { say: "Start free", in: T.free + 13, out: T.end, size: S.free, color: "on", within: "free" },
    { say: "Pay only when it works.", in: T.pay + 13, out: T.end, size: S.pay, within: "pay" },
  ],
  presses: [
    { at: T.press, hold: T.go - T.press, depth: 0.05 },
    ...T.refuse.map((at) => ({ at, hold: 0, depth: 0.022 })),
    { at: T.few, hold: 3, depth: 0.045 },
    { at: T.tueGo, depth: 0.04 }, { at: T.wedGo, depth: 0.04 }, { at: T.thuGo, depth: 0.04 },
    { at: T.sunNo, hold: 0, depth: 0.022 },
    { at: T.land, hold: 1, depth: 0.035 },
  ],
  lens: [{ at: 0, v: [540, 960, 1] }],
  grounds: [["butter", 0]],
  bed: [
    { from: 0, to: 126, chord: ["G2", "D3", "A3"], db: -37, bright: 0.24, fade: 10, fall: 24 },
    { from: 112, to: T.no, chord: ["E2", "B2", "G3"], db: -37, bright: 0.2, fade: 20, fall: 5 },
    { from: T.open, to: T.few + 8, chord: ["C2", "G2", "E3"], db: -37, bright: 0.24, fade: 30, fall: 30 },
    { from: T.few - 10, to: T.tue + 10, chord: ["G2", "D3", "B3"], db: -36, bright: 0.26, fade: 26, fall: 30 },
    { from: T.tue - 6, to: T.thu + 6, chord: ["E2", "B2", "G3"], db: -36, bright: 0.26, fade: 20, fall: 20 },
    { from: T.thu - 8, to: T.sun + 18, chord: ["C2", "G2", "D3"], db: -36, bright: 0.28, fade: 20, fall: 22 },
    { from: T.land - 2, to: T.name + 8, chord: ["D2", "A2", "F#3"], db: -36, bright: 0.28, fade: 24, fall: 30 },
    { from: T.name - 8, to: T.end, chord: ["G2", "D3", "B3"], db: -36, bright: 0.28, fade: 24, fall: 40 },
  ],
  sounds: [
    // all of it at once: one press, a run too fast to hear, a gust
    { f: T.press, s: "click", db: -18 }, { f: T.press, s: "thud", note: "G2", db: -20 }, { f: T.go, s: "tap", note: "D4", db: -22 },
    ...WALL.map((f, i) => ({ f, s: "tap", note: ["G3", "A3", "B3", "D4", "E4", "G4", "A4", "B4"][i % 8]!, db: -23 - (i % 2), pan: i % 2 ? 0.3 : -0.3 })),
    { f: T.go + 13, s: "air", len: 26, db: -23 },
    { f: T.sent + 8, s: "tap", note: "D4", db: -25 },
    { f: T.read + 8, s: "tick", note: "D4", db: -25 }, { f: T.read + 12, s: "tap", note: "B3", db: -23 },
    { f: T.spam + 8, s: "deep", note: "E2", db: -21 },
    { f: T.again + 8, s: "tap", note: "D4", db: -25 },
    ...T.refuse.map((f) => ({ f, s: "rim", db: -21 })),
    { f: T.no + 8, s: "thud", note: "E2", db: -18, room: 0.05 },
    // the wheel, slower and lower with every value
    { f: T.open + 8, s: "tap", note: "G3", db: -25 },
    { f: T.stops[0]! + 6, s: "click", db: -22 }, { f: T.stops[0]! + 6, s: "pluck", note: "B4", db: -30 },
    { f: T.stops[1]! + 6, s: "click", db: -22 }, { f: T.stops[1]! + 6, s: "pluck", note: "A4", db: -29 },
    { f: T.stops[2]! + 9, s: "click", db: -21 }, { f: T.stops[2]! + 9, s: "pluck", note: "G4", db: -26 },
    { f: T.fold + 8, s: "tap", note: "G3", db: -26 },
    // the motif: three notes, one breath each
    { f: T.few, s: "click", db: -21 }, { f: T.few, s: "thud", note: "G2", db: -23 },
    ...T.drops.map((f, i) => ({ f, s: "pluck", note: ["G4", "B4", "D5"][i]!, db: -20, room: 0.3, pan: (i - 1) * 0.35 })),
    { f: T.enough + 8, s: "tap", note: "G3", db: -25 },
    // each day the motif gets a note longer
    ...[T.tue, T.wed, T.thu].map((f) => ({ f: f + 6, s: "tick", note: "G3", db: -25 })),
    ...DAYS.flatMap(({ at, n }) => [
      { f: at, s: "click", db: -22 }, { f: at, s: "thud", note: "G2", db: -22 },
      ...Array.from({ length: n }, (_, i) => ({ f: at + 4 + i * 4, s: "pluck", note: ["G4", "B4", "D5", "E5", "G5"][i]!, db: -22, room: 0.24, pan: (i - (n - 1) / 2) * 0.2 })),
    ]),
    { f: T.sun + 5, s: "tick", note: "D4", db: -26 }, { f: T.sun + 9, s: "tick", note: "B3", db: -26 }, { f: T.sun + 15, s: "tick", note: "G3", db: -25 },
    { f: T.sunNo, s: "rim", db: -22 },
    // the answer: the motif comes home
    { f: T.land, s: "tap", note: "D4", db: -19 }, { f: T.land, s: "glass", note: "D5", db: -19, room: 0.4 }, { f: T.reply + 4, s: "glass", note: "G5", db: -23, room: 0.4 },
    { f: T.calm + 8, s: "tap", note: "D4", db: -26 },
    { f: T.name + 8, s: "tap", note: "G3", db: -23 }, { f: T.name + 8, s: "pluck", note: "G4", db: -23, room: 0.3 },
    { f: T.free + 8, s: "pluck", note: "B4", db: -23, room: 0.3 }, { f: T.pay + 8, s: "pluck", note: "D5", db: -23, room: 0.3 },
    { f: T.nudge, s: "click", db: -24 }, { f: T.nudge + 2, s: "glass", note: "G5", db: -26, room: 0.4 },
  ],
};
