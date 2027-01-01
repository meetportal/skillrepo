import type { Film } from "../kits/plain-list/film";

const BLUE = "#1B2C8F", PAPER = "#F9DABD";
/** a list of this size with its left edge at 100 and its header just under the top of the safe area */
const at = (size: number) => ({ size, x: 100 + size * 0.9, y: Math.round(278 + size * 1.694 * 0.7) });
const crowd = ["c1", "c2", "c3", "c4", "c5", "c6"];
/** Plan A. Plan B. The row that pushed to the front in the first plan is pushed to the very end by the second, and stays there. */
export const film: Film = {
  id: "304-english-plain-list", frames: 840, rest_from: 760,
  look: { ground: PAPER, ink: "#16120F", dim: "#B98F70", accent: BLUE, font: "instrument", wght: 680, track: -0.022 },
  lists: [
    { id: "goal", x: 290, y: 640, size: 208, rows: ["goal"] },
    { id: "plan", ...at(170), lead: 1.34, rows: [] },
    { id: "car", x: 208, y: 1180, size: 120, front: true, rows: [] },
  ],
  rows: [
    { id: "goal", say: "Get into the", lines: ["Get", "into the"], mark: "none" },
    { id: "head", say: "Plan A", mark: "none", size: 288, indent: -1 },
    { id: "every", say: "Everyone" }, { id: "door", say: "Front door" }, { id: "once", say: "At once" }, { id: "main", say: "Main domain" }, { id: "alarm", say: "Alarms" },
    { id: "new", say: "New domain" }, { id: "new2", say: "New domain" }, { id: "new3", say: "New domain" }, { id: "few", say: "A few a day" }, { id: "day", say: "Every day" },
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
    { at: 92, add: "door", to: "plan" }, { at: 92, place: "plan", ...at(150), len: 14, curve: "soft", snd: false },
    { at: 116, add: "once", to: "plan", snd: false },
    { at: 121, add: crowd, to: "plan", from: "cut", every: 0, snd: false },
    { at: 138, fold: crowd, into: "once", every: 0, len: 14 }, { at: 142, place: "plan", ...at(120), len: 16, curve: "glide", snd: false },
    { at: 150, add: "main", after: "once", to: "plan" },
    { at: 173, tint: "main", color: "accent" }, { at: 199, tint: "main", color: "ink" },
    { at: 176, move: "main", after: "head", len: 22 },
    { at: 203, tick: ["main", "every", "door", "once"], every: 0, len: 7 },
    { at: 210, add: "alarm", to: "plan", len: 10 },
    { at: 226, tick: "alarm" },
    { at: 238, strike: ["main", "every", "door", "once", "alarm"], every: 3, len: 7 },
    // plan B
    { at: 251, drop: ["alarm", "once", "door", "every"], every: 2, len: 15 },
    { at: 255, grow: "head", x: 100, y: 800, size: 420, lines: ["Plan", "A"], len: 16 },
    { at: 270, rename: "head", say: "Plan B", lines: ["Plan", "B"], len: 11 },
    { at: 271, tint: "head:1", color: "accent", len: 1, snd: false },
    { at: 292, back: "head", len: 16 },
    { at: 290, place: "plan", ...at(138), len: 18, snd: false },
    { at: 302, add: ["new", "new2", "new3"], before: "main", to: "plan", every: 12 },
    { at: 334, unstrike: "main" }, { at: 338, untick: "main", snd: false },
    { at: 360, tick: ["new", "new2", "new3"], every: 14 },
    { at: 397, fold: ["new2", "new3"], into: "new", every: 0, len: 12 }, { at: 397, place: "plan", ...at(120), len: 14, snd: false },
    { at: 399, rename: "new", say: "New domains", len: 10, snd: false },
    { at: 408, add: "few", before: "main", to: "plan" },
    { at: 428, tick: "few" },
    { at: 438, add: "day", before: "main", to: "plan" },
    { at: 456, tick: "day" },
    // the car
    { at: 474, place: "plan", y: -1100, len: 22 }, { at: 540, place: "plan", y: 2100, len: 1, curve: "cut", snd: false },
    { at: 474, move: "main", to: "car", len: 22 },
    { at: 506, aside: "main", say: "stays in the car", under: true, size: 0.62 },
    // in
    { at: 543, place: "goal", y: 640, len: 16 },
    { at: 543, place: "car", y: 1560, len: 18 },
    { at: 546, dim: "main" },
    { at: 560, tick: "goal", len: 9 },
    { at: 564, flood: BLUE, from: "goal", len: 18, ink: PAPER, dim: "#7F8BD0", accent: PAPER },
    // Plan B has a name: the same poster as before, word for word
    { at: 541, grow: "head", x: 100, y: 2500, size: 420, lines: ["Plan", "B"], rest: "stay", len: 1, curve: "cut", snd: false },
    { at: 574, place: "goal", y: -760, len: 15, snd: false },
    { at: 574, place: "car", y: 2150, len: 12, curve: "leave", snd: false },
    { at: 574, grow: "head", x: 100, y: 800, size: 420, lines: ["Plan", "B"], rest: "stay", len: 15 },
    { at: 593, rename: "head", say: "Mail|infra", lines: ["Mail", "infra"], len: 12, snd: { s: "deep", note: "D2", db: -18 } },
    { at: 616, back: "head", len: 18 },
    { at: 616, place: "plan", y: at(120).y, len: 20, snd: false },
    { at: 654, fold: ["new", "few", "day"], into: "head", every: 2, len: 14 },
    { at: 658, place: "plan", y: 640, len: 20, snd: false }, { at: 658, resize: "head", size: 166, len: 20 },
    { at: 664, add: "free", to: "plan", last: true },
    { at: 694, rename: "head", say: "Mail|infra|.co", len: 10 },
    { at: 714, tick: "free" },
    { at: 740, add: "pay", to: "plan", last: true }, { at: 738, place: "plan", y: 470, len: 18, snd: false },
    { at: 780, hush: "main" }, { at: 788, aside: "main", say: "still in the car", under: true, size: 0.62, set: true, snd: false },
    { at: 789, light: "main" },
    { at: 797, place: "car", y: 1190, len: 25 }, { at: 800, dim: ["free", "pay"], len: 10 },
  ],
  sounds: [{ f: 121, s: "deep", note: "D2", db: -17 }, { f: 121, s: "stamp", note: "D3", db: -20 }],
  bed: [{ from: 0, to: 236, chord: ["D2", "A2", "F3"], db: -38 }, { from: 300, to: 540, chord: ["D2", "A2", "D3", "F3"], db: -38 }, { from: 562, to: 840, chord: ["D2", "A2", "D3", "F#3"], db: -36 }],
  scale: ["D4", "D4", "D4", "F4", "A4", "C5", "D5", "F#4", "A4"],
};
