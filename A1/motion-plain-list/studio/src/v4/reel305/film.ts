import type { Film } from "../kits/plain-list/film";

const SEA = "#B9DCE2", INK = "#0D2430", DIM = "#6C9CA8", CORAL = "#FF5A3C";
/** Roz ek tick. The heaviest row wants to be first, and falls. It waits at the bottom while the rows above it get a little heavier every day; then it is simply the next one. */
export const film: Film = {
  id: "305-hinglish-plain-list", frames: 840, rest_from: 776,
  look: { ground: SEA, ink: INK, dim: DIM, accent: CORAL, font: "golos", wght: 900, track: -0.02, pen: 0.085 },
  lists: [
    { id: "main", x: 309, y: 420, size: 232, lead: 1.22, rows: [] },
    { id: "floor", x: 84, y: 1285, size: 330, lead: 1.22, rows: [] },
  ],
  rows: [
    { id: "head", say: "Gym ka pehla din", mark: "none", size: 108, indent: -1, wght: 620 },
    { id: "heavy", say: "Sabse bhaari", lines: ["Sabse", "bhaari"] },
    { id: "one", say: "", size: 232, wght: 430 }, { id: "two", say: "Zyada kal", size: 118, wght: 540 }, { id: "three", say: "Parso", size: 152, wght: 660 }, { id: "four", say: "Narso", size: 196, wght: 780 },
    { id: "works", say: "Kaam kare", size: 140, wght: 640 }, { id: "pay", say: "Paise", size: 200, wght: 800 },
  ],
  events: [
    // the first day at the gym
    { at: -12, add: "head", beats: [-12, -9, 2, 12], snd: false },
    { at: -6, grow: "head", x: 100, y: 690, size: 245, lines: ["Gym ka", "pehla", "din"], len: 1, curve: "cut", snd: false },
    { at: 38, back: "head", len: 14 },
    { at: 50, add: "heavy", from: "above", len: 15, curve: "fall", snd: false }, { at: 50, gap: "heavy", by: 0.43, len: 1, curve: "cut", snd: false },
    { at: 65, jolt: "head", by: 0.3, snd: false },
    { at: 78, heave: "heavy", by: 5, len: 13, hold: 11, snd: false }, { at: 107, jolt: "head", by: 0.16, snd: false },
    // the first day of an inbox: the same list, two words are others
    { at: 154, rename: "head", say: "Inbox ka pehla din" },
    { at: 175, dim: "heavy" }, { at: 203, light: "heavy" },
    { at: 205, rename: "heavy", say: "Poori list", lines: ["Poori", "list"] },
    { at: 236, refuse: "heavy" },
    // straight down
    { at: 264, move: "heavy", to: "floor", len: 18, curve: "fall", snd: false },
    // only the ring stays where it was: that is the first day, still to be done, and it gets small enough to be possible
    { at: 264, remark: "heavy", to: "none", len: 1, snd: false }, { at: 264, add: "one", from: "cut", last: true, snd: false }, { at: 264, gap: "one", by: 0.43, len: 1, curve: "cut", snd: false },
    { at: 267, rename: "heavy", say: "Spam", lines: ["Spam"], beats: [271], len: 9, snd: false },
    { at: 282, jolt: "head", by: 0.5, snd: false },
    // it waits at the bottom while the days get heavier
    { at: 316, rename: "head", say: "Warm-up", len: 12 }, { at: 316, resize: "head", size: 172, len: 14 },
    { at: 312, place: "main", y: 400, len: 18, snd: false }, { at: 312, place: "floor", x: 309, y: 1317, size: 232, len: 20 }, { at: 314, rename: "heavy", say: "Poori list", lines: ["Poori", "list"], len: 14, snd: false }, { at: 318, dim: "heavy", len: 10 }, { at: 322, remark: "heavy", to: "ring" },
    { at: 318, resize: "one", size: 92, len: 18 }, { at: 318, gap: "one", by: 0, len: 18, snd: { s: "land", note: "D4", db: -24 } },
    { at: 355, rename: "one", say: "Thoda aaj", beats: [356, 367], snd: { s: "key", note: "D3", db: -27 } },
    { at: 378, tick: "one" },
    { at: 403, add: "two", last: true, beats: [403, 415] },
    { at: 426, tick: "two" },
    { at: 443, rename: "head", say: "Roz ek tick", beats: [443, 457, 467], len: 10 },
    { at: 451, add: "three" }, { at: 468, tick: "three" },
    { at: 479, add: "four" }, { at: 492, tick: "four" },
    { at: 503, rename: "head", say: "Kuch hafte baad", beats: [503, 510, 520], len: 11 }, { at: 503, resize: "head", size: 116, len: 14 }, { at: 503, place: "floor", y: 1283, len: 14, snd: false },
    { at: 546, light: "heavy", len: 7 }, { at: 544, place: "main", y: 185, len: 22 }, { at: 544, place: "floor", y: 1068, len: 22, snd: false },
    // straight up
    { at: 580, grow: "heavy", x: 84, y: 1010, size: 334, lines: ["Poori", "list"], over: true, len: 17 },
    { at: 580, flood: CORAL, from: "below", len: 18, ink: INK, dim: "#C23C22", accent: SEA },
    { at: 587, rename: "heavy", say: "Inbox", lines: ["Inbox"], beats: [590], len: 10, snd: false },
    { at: 604, tick: "heavy", len: 11, snd: { s: "pluck", note: "D4", db: -14 } },
    { at: 606, out: "head", len: 2, snd: false }, { at: 606, untick: ["one", "two", "three", "four"], every: 0, len: 2, snd: false }, { at: 612, place: "main", y: 400, len: 1, curve: "cut", snd: false },
    // it runs by itself
    { at: 620, flood: SEA, from: "below", len: 18, ink: INK, dim: DIM, accent: CORAL, snd: false },
    { at: 619, remark: "heavy", to: "none", snd: false }, { at: 619, untick: "heavy", len: 6, snd: false },
    { at: 620, place: "floor", x: 96, y: 1180, size: 208, len: 1, curve: "cut", snd: false },
    { at: 621, back: "heavy", len: 17 }, { at: 632, rename: "heavy", say: "Mailinfra", lines: ["Mailinfra"], len: 12, snd: false },
    { at: 664, tick: ["one", "two", "three", "four"], every: 11 },
    // pay last
    { at: 699, out: ["four", "three", "two"], every: 2, len: 10 },
    { at: 701, untick: "one", snd: false }, { at: 705, rename: "one", say: "Free mein start", beats: [708, 717, 724] }, { at: 701, resize: "one", size: 100, len: 14 }, { at: 705, place: "main", y: 560, len: 16, snd: false },
    { at: 731, tick: "one" },
    { at: 735, rename: "heavy", say: "Mailinfra|.co", lines: ["Mailinfra|.co"], len: 10 }, { at: 733, resize: "heavy", size: 156, len: 14 },
    { at: 747, add: "pay", to: "main", last: true },
    { at: 765, add: "works", before: "pay", to: "main" },
    { at: 812, tick: "works" },
  ],
  sounds: [
    { f: 1, s: "deep", note: "D2", db: -20 }, { f: 4, s: "tap", note: "A3", db: -26 }, { f: 14, s: "tap", note: "D3", db: -24 },
    { f: 65, s: "deep", note: "D2", db: -10 }, { f: 65, s: "stamp", note: "D2", db: -13 }, { f: 80, s: "stretch", note: "D3", to: "F3", len: 24, db: -27 }, { f: 107, s: "stamp", note: "D2", db: -14 },
    { f: 282, s: "deep", note: "D2", db: -8 }, { f: 282, s: "stamp", note: "C2", db: -12 },
    { f: 596, s: "deep", note: "D2", db: -18 },
  ],
  bed: [{ from: 0, to: 256, chord: ["D2", "A2", "D3"], db: -38, fall: 8 }, { from: 334, to: 560, chord: ["D2", "A2", "F#3"], db: -38 }, { from: 580, to: 840, chord: ["D2", "A2", "D3", "F#3"], db: -36 }],
  scale: ["D4", "F#4", "A4", "D5", "D4", "F#4", "A4", "D5", "A4", "D5"],
};
