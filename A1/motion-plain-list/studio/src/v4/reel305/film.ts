import type { Film } from "../kits/plain-list/film";

const SEA = "#B9DCE2", INK = "#0D2430", DIM = "#6C9CA8", CORAL = "#FF5A3C";
/** Roz ek tick. One ring is open from the first frame: the first day. The heaviest row falls into it, cannot be lifted, falls out of it and waits at the bottom.
 *  The ring gets small enough for a first step; every day is a little heavier, and the heaviest row is simply the next one. */
export const film: Film = {
  id: "305-hinglish-plain-list", frames: 840, rest_from: 784,
  look: { ground: SEA, ink: INK, dim: DIM, accent: CORAL, font: "golos", wght: 900, track: -0.02, pen: 0.085 },
  lists: [
    { id: "main", x: 326, y: 420, size: 232, lead: 1.22, rows: [] },
    { id: "day", x: 333, y: 1440, size: 236, rows: [] },
    { id: "floor", x: 326, y: 750, size: 232, rows: [] },
  ],
  rows: [
    { id: "head", say: "Gym ka pehla din", mark: "none", size: 108, indent: -1.081, wght: 620 },
    { id: "one", say: "", wght: 430 },
    { id: "gym", say: "Sabse bhaari", lines: ["Sabse", "bhaari"], mark: "none" }, { id: "heavy", say: "Poori list", lines: ["Poori", "list"], mark: "none" },
    { id: "two", say: "Zyada kal", size: 118, wght: 540 }, { id: "three", say: "Parso", size: 158, wght: 660 }, { id: "four", say: "Narso", size: 206, wght: 780 },
    { id: "works", say: "Kaam kare", size: 110, wght: 640 }, { id: "free", say: "Free mein start", size: 84, wght: 430 }, { id: "pay", say: "Paise", size: 146, wght: 800 },
  ],
  events: [
    // the first day at the gym
    { at: -12, add: "head", beats: [-12, -9, 0, 8], snd: false },
    { at: -12, grow: "head", x: 100, y: 690, size: 236, lines: ["Gym ka", "pehla", "din"], rest: "stay", len: 1, curve: "cut", snd: false },
    { at: -4, add: "one", to: "day", snd: false },
    { at: 38, back: "head", len: 14 }, { at: 38, move: "one", to: "main", last: true, len: 16, snd: false }, { at: 38, resize: "one", size: 232, len: 16 }, { at: 38, gap: "one", by: 0.43, len: 16, snd: false },
    { at: 50, add: "gym", to: "floor", from: "above", len: 15, curve: "fall", snd: false },
    { at: 65, jolt: ["head", "one"], by: 0.2, snd: false },
    { at: 77, heave: "gym", by: 7, len: 15, hold: 11, snd: false }, { at: 108, jolt: ["head", "one"], by: 0.12, snd: false },
    // the first day of an inbox: the first picture once more, one word is another
    { at: 127, drop: "gym", len: 15, snd: false },
    { at: 137, grow: "head", x: 100, y: 690, size: 236, lines: ["Gym ka", "pehla", "din"], rest: "stay", len: 15 }, { at: 137, move: "one", to: "day", len: 16, snd: false },
    { at: 152, rename: "head", say: "Inbox ka pehla din", lines: ["Inbox ka", "pehla", "din"], beats: [156], len: 11 },
    { at: 188, back: "head", len: 13 }, { at: 188, move: "one", to: "main", last: true, len: 16, snd: false }, { at: 188, resize: "one", size: 232, len: 14 }, { at: 188, gap: "one", by: 0.43, len: 14, snd: false },
    { at: 195, add: "heavy", to: "floor", from: "above", len: 14, curve: "fall", snd: false },
    { at: 209, jolt: ["head", "one"], by: 0.2, snd: false },
    { at: 236, refuse: "one" },
    // straight down, on one corner, then flat. The ring stays where it was: the first day is still to be done
    { at: 264, place: "floor", x: 94, y: 1460, size: 332, len: 17, curve: "fall", snd: false },
    { at: 264, rename: "heavy", say: "Spam", lines: ["Spam"], beats: [268], len: 9, snd: false },
    { at: 271, heave: "heavy", by: 7, len: 9, hold: 2, snd: false },
    { at: 281, jolt: ["head", "one"], by: 0.22, snd: false },
    // the ring gets small enough to be possible; the heavy row waits, and every tick gives it back some of its ink
    { at: 312, place: "main", y: 400, len: 18, snd: false }, { at: 312, rename: "head", say: "Warm-up", beats: [317], len: 11 }, { at: 314, resize: "head", size: 172, len: 14 },
    { at: 310, place: "floor", y: 2300, len: 13, curve: "leave", snd: { s: "drag", len: 10, db: -28 } }, { at: 325, place: "floor", x: 326, size: 232, len: 1, curve: "cut", snd: false }, { at: 326, rename: "heavy", say: "Poori list", lines: ["Poori", "list"], beats: [326, 326], len: 1, snd: false }, { at: 326, dim: "heavy", len: 1 }, { at: 330, remark: "heavy", to: "ring", snd: false },
    { at: 318, resize: "one", size: 88, len: 18 }, { at: 318, gap: "one", by: 0, len: 18, snd: { s: "land", note: "D4", db: -24 } },
    { at: 355, rename: "one", say: "Thoda aaj", beats: [356, 367], snd: { s: "key", note: "D3", db: -27 } },
    { at: 378, tick: "one" }, { at: 400, place: "floor", x: 326, y: 1345, size: 232, len: 26 },
    { at: 403, add: "two", last: true, to: "main", beats: [403, 415] },
    { at: 426, tick: "two" }, { at: 429, light: "heavy", share: 0.18, len: 10 },
    { at: 440, rename: "head", say: "Roz ek tick", beats: [445, 458, 468], len: 10 },
    { at: 451, add: "three", to: "main" }, { at: 468, tick: "three" }, { at: 471, light: "heavy", share: 0.4, len: 10 },
    { at: 479, add: "four", to: "main" }, { at: 493, tick: "four" }, { at: 496, light: "heavy", share: 0.55, len: 10 },
    { at: 500, rename: "head", say: "Kuch hafte baad", beats: [505, 511, 521], len: 11 }, { at: 501, resize: "head", size: 116, len: 14 }, { at: 501, place: "floor", y: 1311, len: 14, snd: false },
    { at: 547, light: "heavy", len: 7 }, { at: 550, place: "main", y: 156, len: 22 }, { at: 550, out: "head", side: "up", len: 12, snd: false }, { at: 548, dim: ["one", "two", "three", "four"] }, { at: 550, place: "floor", y: 1067, len: 22, snd: false },
    // straight up
    { at: 576, grow: "heavy", x: 92, y: 1010, size: 334, lines: ["Poori", "list"], over: true, len: 17 },
    { at: 576, flood: CORAL, from: "below", len: 18, ink: INK, dim: "#C23C22", accent: SEA },
    { at: 582, rename: "heavy", say: "Inbox", lines: ["Inbox"], beats: [586], len: 10, snd: false },
    { at: 597, tick: "heavy", len: 11, snd: { s: "pluck", note: "D4", db: -14 } },
    { at: 606, light: ["one", "two", "three", "four"], len: 2 }, { at: 606, untick: ["one", "two", "three", "four"], every: 0, len: 2, snd: false },
    // it runs by itself
    { at: 627, flood: SEA, from: "below", len: 18, ink: INK, dim: DIM, accent: CORAL, snd: false },
    { at: 626, remark: "heavy", to: "none", snd: false }, { at: 626, untick: "heavy", len: 6, snd: false },
    { at: 627, place: "floor", x: 96, y: 1262, size: 208, len: 1, curve: "cut", snd: false }, { at: 628, place: "main", y: 470, len: 17, snd: false },
    { at: 628, back: "heavy", len: 17 }, { at: 636, rename: "heavy", say: "Mailinfra", lines: ["Mailinfra"], beats: [641], len: 11, snd: false },
    { at: 664, tick: ["one", "two", "three", "four"], every: 8 },
    // pay last
    { at: 696, out: ["one", "two", "three", "four"], side: "up", every: 1, len: 12 }, { at: 709, place: "main", y: 650, len: 1, curve: "cut", snd: false },
    { at: 711, add: "free", to: "main", beats: [712, 721, 728] },
    { at: 731, tick: "free" },
    { at: 737, rename: "heavy", say: "Mailinfra|.co", lines: ["Mailinfra|.co"], len: 10 }, { at: 735, resize: "heavy", size: 156, len: 14 }, { at: 735, place: "floor", y: 1165, len: 14, snd: false },
    { at: 743, add: "pay", to: "main", last: true }, { at: 754, refuse: "pay", hold: 5 },
    { at: 775, add: "works", before: "pay", to: "main", beats: [781, 788] },
    { at: 813, tick: "works" },
  ],
  sounds: [
    { f: 1, s: "deep", note: "D2", db: -20 }, { f: 2, s: "tap", note: "A3", db: -26 }, { f: 10, s: "tap", note: "D3", db: -24 },
    { f: 65, s: "deep", note: "D2", db: -10 }, { f: 65, s: "stamp", note: "D2", db: -13 }, { f: 79, s: "stretch", note: "D3", to: "F3", len: 24, db: -27 }, { f: 108, s: "stamp", note: "D2", db: -12 }, { f: 108, s: "deep", note: "D2", db: -14 },
    { f: 209, s: "deep", note: "D2", db: -11 }, { f: 209, s: "stamp", note: "D2", db: -13 }, { f: 156, s: "tap", note: "D4", db: -22 }, { f: 281, s: "stamp", note: "D2", db: -14 }, { f: 287, s: "deep", note: "D2", db: -8 }, { f: 287, s: "stamp", note: "C2", db: -12 },
    { f: 592, s: "deep", note: "D2", db: -18 },
  ],
  bed: [{ from: 0, to: 256, chord: ["D2", "A2", "D3"], db: -38, fall: 8 }, { from: 334, to: 560, chord: ["D2", "A2", "F#3"], db: -38 }, { from: 580, to: 840, chord: ["D2", "A2", "D3", "F#3"], db: -36 }],
  scale: ["D4", "F#4", "A4", "D5", "D4", "F#4", "A4", "D5", "A4", "D5"],
};
