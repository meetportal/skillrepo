import type { Film } from "../kits/plain-list/film";

const BLUE = "#1B2C8F", PAPER = "#F9DABD";
/** a list of this size with its left edge at 100 and its header just under the top of the safe area */
const at = (size: number) => ({ size, x: 100 + size * 0.9, y: Math.round(278 + size * 1.694 * 0.7) });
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
    { id: "new", say: "New domains" }, { id: "one", say: "One at a time" }, { id: "few", say: "A few a day" }, { id: "day", say: "Every day" },
    { id: "free", say: "Start free" }, { id: "pay", say: "Pay only when it works", lines: ["Pay only", "when it works"] },
  ],
  events: [
    { at: -4, remark: "goal", to: "ring", snd: false },
    { at: -3, rename: "goal", say: "Get into the inbox.", lines: ["Get", "into the", "inbox."], len: 15, snd: { s: "key", note: "D3", db: -28 } },
    // plan A: the list fills the frame, so it gets smaller with every row
    { at: 33, place: "goal", y: -760, len: 16 },
    { at: 31, add: "head", to: "plan", from: "below", len: 18 },
    { at: 62, add: "every", to: "plan" },
    { at: 92, add: "door", to: "plan" }, { at: 92, place: "plan", ...at(150), len: 14, curve: "soft", snd: false },
    { at: 116, add: "once", to: "plan" }, { at: 116, place: "plan", ...at(138), len: 14, curve: "soft", snd: false },
    { at: 150, add: "main", to: "plan" }, { at: 150, place: "plan", ...at(120), len: 14, curve: "soft", snd: false },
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
    { at: 302, add: "new", before: "main", to: "plan" },
    { at: 316, unstrike: "main" },
    { at: 324, untick: "main" },
    { at: 372, add: "one", before: "main", to: "plan" },
    { at: 390, tick: "new" },
    { at: 404, add: "few", before: "main", to: "plan" },
    { at: 420, tick: "one" },
    { at: 436, add: "day", before: "main", to: "plan" },
    { at: 450, tick: "few" },
    { at: 462, tick: "day" },
    // the car
    { at: 474, place: "plan", y: -1100, len: 22 }, { at: 540, place: "plan", y: 2100, len: 1, curve: "cut", snd: false },
    { at: 474, move: "main", to: "car", len: 22 },
    { at: 506, aside: "main", say: "stays in the car", under: true, size: 0.62 },
    // in
    { at: 543, place: "goal", y: 640, len: 16 },
    { at: 543, place: "car", y: 1560, len: 18 },
    { at: 546, dim: "main" },
    { at: 562, tick: "goal", len: 10 },
    { at: 567, flood: BLUE, from: "goal", len: 20, ink: PAPER, dim: "#7F8BD0", accent: "#FFB267" },
    // the whole job
    { at: 583, place: "goal", y: -760, len: 14 },
    { at: 581, place: "plan", y: at(120).y, len: 18 },
    { at: 599, rename: "head", say: "Mailinfra", len: 12 },
    { at: 650, fold: ["new", "one", "few", "day"], into: "head", every: 2, len: 16 },
    { at: 660, place: "plan", y: 600, len: 20 },
    { at: 656, resize: "head", size: 166, len: 20 },
    { at: 668, add: "free", to: "plan", last: true },
    { at: 694, rename: "head", say: "Mailinfra|.co", len: 10 },
    { at: 716, tick: "free" },
    { at: 740, add: "pay", to: "plan", last: true },
    { at: 805, hush: "main" },
    { at: 812, aside: "main", say: "still in the car", under: true, size: 0.62, set: true },
  ],
  sounds: [],
  bed: [{ from: 0, to: 236, chord: ["D2", "A2", "F3"], db: -38 }, { from: 300, to: 540, chord: ["D2", "A2", "D3", "F3"], db: -38 }, { from: 562, to: 840, chord: ["D2", "A2", "D3", "F#3"], db: -36 }],
  scale: ["D4", "D4", "D4", "F4", "A4", "C5", "D5", "F#4", "A4"],
};
