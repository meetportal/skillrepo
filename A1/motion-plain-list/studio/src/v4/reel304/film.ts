import type { Film } from "../kits/plain-list/film";

const BLUE = "#1B2C8F", BLACK = "#16120F", PAPER = "#F9DABD";
/** a list of this size with its left edge at 100 and its header just under the top of the safe area */
const at = (size: number) => ({ size, x: 100 + size * 0.9, y: Math.round(278 + size * 1.694 * 0.7) });
const crowd = ["c1", "c2", "c3", "c4", "c5", "c6"];
/** Plan A. Plan B. The row that pushed to the front in the first plan is pushed to the very end by the second, and stays there. */
export const film: Film = {
  id: "304-english-plain-list", frames: 840, rest_from: 760,
  look: { ground: PAPER, ink: "#16120F", dim: "#B98F70", accent: BLUE, font: "instrument", wght: 680, track: -0.022 },
  lists: [
    { id: "goal", x: 290, y: 640, size: 208, rows: ["goal"] },
    { id: "plan", ...at(150), lead: 1.34, rows: [] },
    { id: "wait", x: 208, y: 1130, size: 120, rows: [] },
    { id: "car", x: 208, y: 1180, size: 120, front: true, rows: [] },
  ],
  rows: [
    { id: "goal", say: "Get into the", lines: ["Get", "into the"], mark: "none" },
    { id: "head", say: "Plan A", mark: "none", size: 254, indent: -1 },
    { id: "every", say: "Everyone" }, { id: "door", say: "Front door" }, { id: "once", say: "At once" }, { id: "main", say: "Main domain" }, { id: "alarm", say: "Alarms" },
    { id: "new", say: "New domain" }, { id: "new2", say: "New domain" }, { id: "new3", say: "New domain" }, { id: "few", say: "A few a day" }, { id: "day", say: "Every day" }, { id: "day2", say: "Every day", set: true }, { id: "day3", say: "Every day", set: true },
    ...crowd.map((id) => ({ id, say: "Everyone", set: true })),
    { id: "free", say: "Start free" }, { id: "pay", say: "Pay only when it works", lines: ["Pay only", "when it works"] },
  ],
  events: [
    { at: -7, remark: "goal", to: "ring", snd: false },
    { at: -6, rename: "goal", say: "Get into the inbox.", lines: ["Get", "into the", "inbox."], len: 15, snd: { s: "key", note: "D3", db: -28 } },
    // plan A: the list fills the frame, so it gets smaller with every row
    { at: 35, place: "goal", y: -760, len: 16 },
    { at: 33, add: "head", to: "plan", from: "below", len: 18 },
    { at: 62, add: "every", to: "plan" },
    { at: 92, add: "door", to: "plan" },
    { at: 116, add: "once", to: "plan", snd: false },
    { at: 121, add: crowd, to: "plan", from: "cut", every: 0, snd: false },
    { at: 137, drop: crowd, every: 1, len: 13, snd: false }, { at: 140, place: "plan", ...at(120), len: 16, snd: false },
    { at: 150, add: "main", after: "once", to: "plan" },
    { at: 176, move: "main", after: "head", len: 22, swing: 0.6 },
    { at: 202, tick: ["main", "every", "door", "once"], every: 0, len: 7, color: "ink" },
    // the alarm: one cut to black, one cut back, and it is a point of the plan like any other
    { at: 211, add: "alarm", to: "plan", from: "cut", snd: false },
    { at: 211, grow: "alarm", x: 84, y: 900, size: 282, bare: true, len: 1, curve: "cut", snd: false },
    { at: 211, flood: BLACK, ink: PAPER, dim: "#7A6A5C", accent: PAPER, snd: { s: "stamp", note: "D2", db: -12 } },
    { at: 231, back: "alarm", len: 1, curve: "cut", snd: false },
    { at: 231, flood: PAPER, ink: BLACK, dim: "#B98F70", accent: BLUE, snd: false },
    { at: 241, tick: "alarm", color: "ink" },
    { at: 254, strike: ["main", "every", "door", "once", "alarm"], every: 2, len: 6, color: "ink" },
    // plan B
    { at: 264, drop: ["alarm", "once", "door", "every"], every: 2, len: 14 },
    { at: 264, grow: "head", x: 100, y: 800, size: 420, lines: ["Plan", "A"], len: 15 },
    { at: 278, rename: "head", say: "Plan B", lines: ["Plan", "B"], len: 11 },
    { at: 279, tint: "head:1", color: "accent", len: 1, snd: false },
    { at: 298, back: "head", len: 16 },
    // three wait below, and go in one at a time; each puts the main domain one place back
    { at: 307, add: ["new", "new2", "new3"], to: "wait", every: 5, snd: { s: "key", note: "D3", db: -24 } },
    { at: 334, unstrike: "main" }, { at: 338, untick: "main", snd: false },
    { at: 357, move: "new", to: "plan", before: "main", len: 15 }, { at: 370, tick: "new" },
    { at: 374, move: "new2", to: "plan", before: "main", len: 15 }, { at: 387, tick: "new2" },
    { at: 391, move: "new3", to: "plan", before: "main", len: 15 }, { at: 404, tick: "new3" },
    { at: 413, fold: ["new2", "new3"], into: "new", every: 0, len: 11, snd: false },
    { at: 414, rename: "new", say: "New domains", len: 10 },
    { at: 419, add: "few", before: "main", to: "plan" },
    { at: 436, tick: "few" },
    // every day: an even beat, and each day pushes the main domain one place further down
    { at: 444, add: ["day", "day2", "day3"], before: "main", to: "plan", every: 11, len: 10 },
    { at: 452, tick: ["day", "day2", "day3"], every: 11, len: 7 },
    // the car
    { at: 482, place: "plan", y: -1400, len: 20 }, { at: 540, place: "plan", y: 2834, len: 1, curve: "cut", snd: false },
    { at: 482, move: "main", to: "car", len: 20 },
    { at: 511, aside: "main", say: "stays in the car", under: true, size: 0.62 },
    { at: 541, fold: ["day2", "day3"], into: "day", every: 0, len: 1, curve: "cut", snd: false },
    { at: 541, grow: "head", x: 100, y: 2420, size: 420, lines: ["Plan", "B"], rest: "stay", len: 1, curve: "cut", snd: false },
    // in
    { at: 543, place: "goal", y: 640, len: 16 },
    { at: 543, place: "car", y: 1560, len: 18 }, { at: 546, dim: "main" },
    { at: 560, tick: "goal", len: 9 },
    { at: 564, flood: BLUE, from: "goal", len: 18, ink: PAPER, dim: "#7F8BD0", accent: PAPER },
    { at: 574, place: "goal", y: -760, len: 13, curve: "leave", snd: false },
    { at: 557, place: "car", y: 2150, len: 12, curve: "leave", snd: false },
    // the whole plan comes in with its header as a poster, and the brand pushes out its name as B pushed out A
    { at: 577, grow: "head", x: 100, y: 570, size: 420, lines: ["Plan", "B"], rest: "stay", len: 15 }, { at: 577, place: "plan", y: 984, len: 15, snd: false },
    { at: 595, rename: "head", say: "Mail|infra", lines: ["Mail", "infra"], len: 11, snd: { s: "deep", note: "D2", db: -16 } },
    { at: 624, place: "plan", y: at(120).y, len: 20, curve: "hand", snd: false }, { at: 624, back: "head", len: 16, curve: "glide" },
    { at: 650, fold: ["new", "few", "day"], into: "head", every: 2, len: 14 },
    { at: 655, place: "plan", ...at(150), y: 660, len: 20, snd: false }, { at: 655, resize: "head", size: 171, len: 20 },
    { at: 668, add: "free", to: "plan", last: true },
    { at: 696, rename: "head", say: "Mail|infra|.co", len: 10 },
    { at: 716, tick: "free" },
    { at: 739, place: "plan", ...at(120), y: 470, len: 18, snd: false }, { at: 739, resize: "head", size: 171, len: 18 },
    { at: 741, add: "pay", to: "plan", last: true },
    { at: 780, hush: "main" }, { at: 788, aside: "main", say: "still in the car", under: true, size: 0.62, set: true, snd: false },
    { at: 789, light: "main" },
    { at: 796, place: "car", y: 1200, len: 25 },
  ],
  sounds: [{ f: 121, s: "deep", note: "D2", db: -17 }, { f: 121, s: "stamp", note: "D3", db: -20 }],
  bed: [{ from: 0, to: 178, chord: ["D2", "A2", "F3"], db: -38, fall: 8 }, { from: 306, to: 540, chord: ["D2", "A2", "D3", "F3"], db: -38 }, { from: 562, to: 840, chord: ["D2", "A2", "D3", "F#3"], db: -36 }],
  scale: ["D3", "D3", "D4", "F4", "A4", "F4", "D4", "F4", "A4", "D5", "F#4", "A4"],
};
