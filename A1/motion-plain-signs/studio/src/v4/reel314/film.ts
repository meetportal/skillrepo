import { addSign, all, block, capOf, type Film, fit, type Pt, shift, sign, type Style, wedge, widthOf } from "../kits/plain-signs";

const face: Style = { font: "atkinson", wght: 800, track: -0.02 };
const Y = "#FFC700";
// own signs of this film, all on the family's gap
addSign("spam", { ...sign("folder"), plate: block(-14, 13, 14, 17.4) });
addSign("way", { shaft: block(-14, -7, 1, 7), head: wedge(14, 0, "right", 11, 11.5) });
addSign("way:up", { shaft: block(-5, -0.5, 5, 13), head: wedge(0, -13, "up", 12, 11) });
addSign("way:down", { shaft: block(-5, -13, 5, 0.5), head: wedge(0, 13, "down", 12, 11) });
const four = (i: number, top: number) => block(-14 + i * (14.5 / 3 + 1.5), top, -14 + i * (14.5 / 3 + 1.5) + 14.5 / 3, 7.6), three = (i: number, top: number, bottom = 7.6) => block(-14 + i * (25 / 3 + 1.5), top, -14 + i * (25 / 3 + 1.5) + 25 / 3, bottom);
const down = wedge(0, 20.1, "down", 14, 11), bar = block(-14, -19.6, 14, -13.6);
addSign("big", { a: block(-14, -12.1, 14, 7.6), head: down });
addSign("big:cut", { a: four(0, -12.1), b: four(1, -12.1), c: four(2, -12.1), head: down });
addSign("big:low", { a: four(0, 4), b: four(1, 4), c: four(2, 4), head: down });
addSign("big:steps", { a: four(0, 3), b: four(1, -0.8), c: four(2, -4.6), head: down });
addSign("big:limit", { bar, a: four(0, 3), b: four(1, -0.8), c: four(2, -4.6), head: down });
addSign("big:full", { bar, a: four(0, -12.1), b: four(1, -12.1), c: four(2, -12.1), head: down });
addSign("big:in", { bar, a: three(0, -12.1), b: three(1, -12.1), c: three(2, -12.1), head: down });
addSign("big:out", { bar: block(-14, -7.1, 14, -1.1), a: three(0, 0.4, 20.1), b: three(1, 0.4, 20.1), c: three(2, 0.4, 20.1), head: wedge(0, -19.6, "up", 14, 11) });
const small = all(sign("folder"), (q) => ({ ...q, p: q.p.map(([x, y, r]): Pt => [x * 0.336, y * 0.328, r ? r * 0.33 : 0]) }));
addSign("main", { a: block(-4.5, -12.1, 4.5, 7.6) });
addSign("bar", { bar });
addSign("left", { back: shift(small.back!, -9.3, 0), front: shift(small.front!, -9.3, 0), plate: block(-3.1, -1.45, 14, 3.75) });
addSign("address", { shaft: block(-14, -3, 7.4, 3), head: wedge(14, 0, "right", 4.6, 5.1) });

// the name: the mark is the first letter, on the cap height of the rest
const NAME = (() => { const k = 920, w = widthOf("ailinfra", 1, face), c = capOf(face), size = k / (1.3 * c + 0.11 * c + w), cap = c * size; return { size, cap, mark: (cap / 20) * 32, markX: 80 + 0.65 * cap, x: 80 + 1.41 * cap }; })();
const C = 2700, D = 5400, UP = -1920;   // places in the world: the folder again, the inside, the outside above it

export const film: Film = {
  id: "314-english-plain-signs", frames: 840,
  look: { ground: Y, ink: "#12110D", paper: "#FFFFFF", ...face },
  signs: [
    { id: "folder", sign: "spam", x: 540, y: 760, size: 1000, out: { at: 90, how: "cut" } },
    { id: "m1", sign: "letter", x: 540, y: 190, size: 620, ink: "paper", inside: { of: "folder", under: "front" }, do: [
      { at: 3, y: 745, len: 13, curve: "fall" }, { at: 16, y: 716, len: 8, curve: "soft" }, { at: 36, act: "peek", dir: "up", by: 5, len: 20 }, { at: 58, y: 330, len: 9, curve: "hand" }], out: { at: 67, how: "cut" } },
    { id: "m2", sign: "letter", x: 540, y: 330, size: 620, ink: "paper", at: 67, over: true, do: [
      { at: 67, x: 1300, y: 614, size: 320, len: 17 }, { at: 124, x: 1570, len: 18, curve: "hand" }, { at: 140, x: C, y: 330, size: 620, len: 16 }], out: { at: 156, how: "cut" } },
    { id: "way", sign: "way", x: 1620, y: 940, size: 1020, out: { at: 165, how: "cut" } },
    { id: "again", sign: "spam", x: C, y: 760, size: 1000, at: 130, out: { at: 292, how: "cut" } },
    { id: "m3", sign: "letter", x: C, y: 330, size: 620, ink: "paper", at: 156, inside: { of: "again", under: "front" }, do: [{ at: 156, y: 745, len: 7, curve: "fall" }, { at: 163, y: 716, len: 8, curve: "soft" }, { at: 214, y: 840, len: 8 }] },
    { id: "all", sign: "way:up", x: C, y: UP + 1185, size: 232, at: 174, in: "grow", len: 8, wave: 2, first: "middle", grid: { cols: 4, rows: 5, dx: 246, dy: 270 }, do: [{ at: 196, to: "way:down", len: 11, wave: 1, first: "up" }], out: { at: 228, how: "cut" } },
    { id: "bill", sign: "page:bill", x: C + 40, y: 960, size: 640, ink: "paper", at: 214, inside: { of: "again", under: "front" }, do: [{ at: 222, y: 600, len: 10 }, { at: 244, act: "push", dir: "up", by: 2.4, len: 18 }, { at: 260, y: 640, len: 8, curve: "fall" }] },
    // inside the folder
    { id: "big", sign: "big", x: D, y: 820, size: 800, at: 288, in: "grow", ink: Y, do: [
      { at: 316, to: "big:cut", len: 10 }, { at: 364, to: "big:low", len: 9 }, { at: 381, to: "big:steps", len: 26, curve: "hand" }, { at: 434, act: "jolt", only: ["head"], by: 0.8 }, { at: 436, to: "big:limit", how: "cut", snd: false },
      { at: 444, to: "big:full", len: 10, curve: "fall" }, { at: 462, act: "bump", only: ["a", "b", "c"], dir: "up", by: 1.4, len: 10 }, { at: 474, act: "bump", only: ["a", "b", "c"], dir: "up", by: 1.4, len: 10 },
      { at: 532, to: "big:in", len: 10 }, { at: 547, to: "big:out", len: 14, curve: "hand" }, { at: 585, y: -1500, len: 15, curve: "leave" }], out: { at: 606, how: "cut" } },
    { id: "limit", sign: "bar", x: D, y: 820, size: 800, at: 424, in: "drop", len: 10, ink: Y, out: { at: 436, how: "cut" } },
    { id: "main", sign: "main", x: D + 237.5, y: 820, size: 800, at: 316, ink: "paper", do: [{ at: 527, x: D + 540, len: 12 }, { at: 588, x: D + 760, len: 8, curve: "leave" }], out: { at: 598, how: "cut" } },
    { id: "me", sign: "letter", x: D, y: 1580, size: 300, at: 288, in: "grow", ink: "paper", over: true, do: [
      { at: 484, act: "peek", dir: "down", by: 2, len: 14 }, { at: 570, act: "hop", by: 6 }, { at: 590, y: UP + 1010, size: 760, len: 15, curve: "hand" }, { at: 598, ink: "ink", len: 1 },
      { at: 626, x: D - 232, size: 440, len: 14 }, { at: 652, act: "hop", by: 4 }, { at: 660, x: D, y: UP + 800, size: 1000, len: 13 }, { at: 664, to: "mark", len: 12 },
      { at: 686, x: D - 540 + NAME.markX, y: UP + 460 - NAME.cap / 2, size: NAME.mark, len: 16 }] },
    { id: "reply", sign: "letter", x: D + 232, y: UP + 1010, size: 440, at: 638, in: "right", len: 10, ink: "paper", out: { at: 662, how: "right", len: 7 } },
    { id: "address", sign: "address", x: D, y: UP + 665, size: 1074, at: 706, in: "left", len: 12 },
    { id: "last", sign: "left", x: D, y: UP + 1145, size: 1074, at: 770, in: "rise", len: 14 },
  ],
  words: [
    { say: "Spam", x: 0, y: 7.9, size: fit("Spam", 23, face), align: "c", at: 0, in: "cut", on: "folder", out: { at: 90, how: "cut" } },
    { say: "Vacant", x: 0, y: 16.5, size: 4, align: "c", at: 0, in: "cut", on: "folder", do: [{ at: 19, say: "Occupied", from: "left", len: 9 }], out: { at: 90, how: "cut" } },
    { say: "Way out", x: 1152, y: 445, size: fit("Way out", 900, face), at: 78, out: { at: 156, how: "cut" } },
    { say: "One", x: -12.6, y: -0.9, size: fit("domain", 12.4, face), at: 106, on: "way", out: { at: 160, how: "cut" } },
    { say: "domain", x: -12.6, y: 4.2, size: fit("domain", 12.4, face), at: 113, on: "way", out: { at: 160, how: "cut" } },
    { say: "Spam", x: 0, y: 7.9, size: fit("Spam", 23, face), align: "c", at: 130, in: "cut", on: "again", out: { at: 292, how: "cut" } },
    { say: "Vacant", x: 0, y: 16.5, size: 4, align: "c", at: 130, in: "cut", on: "again", set: true, do: [{ at: 162, say: "Occupied", from: "left", len: 8 }, { at: 242, say: "Very occupied", size: 3.7, from: "left", len: 9 }], out: { at: 292, how: "cut" } },
    { say: "All in one day", x: C, y: UP + 440, size: fit("All in one day", 900, face), align: "c", at: 177, beats: [177, 184, 189, 197], out: { at: 226, how: "cut" } },
    { say: "Invoices", x: C - 590, y: 198, size: fit("Invoices", 1180, face), at: 224, out: { at: 268, len: 5 } },
    { say: "Way", x: -12, y: -3.2, size: 9.6, at: 288, in: "cut", on: "big", ink: "ink", out: { at: 311, len: 5 } },
    { say: "out", x: -12, y: 4.9, size: 9.6, at: 288, in: "cut", on: "big", ink: "ink", out: { at: 311, len: 5 } },
    { say: "Separate domains", x: D - 470, y: 445, size: fit("Separate domains", 940, face), at: 299, beats: [299, 317], ink: Y, out: 362 },
    { say: "Slow", x: D - 350, y: 470, size: 190, at: 381, ink: Y, out: 420 },
    { say: "warm-up", x: D - 350, y: 610, size: fit("warm-up", 440, face), at: 391, ink: Y, out: 420 },
    { say: "Daily limit", x: 0, y: -15, size: 5, align: "c", at: 424, in: "cut", on: "limit", ink: "ink", set: true, out: { at: 436, how: "cut" } },
    { say: "Daily limit", x: 0, y: -15, size: 5, align: "c", at: 436, in: "cut", on: "big", ink: "ink", out: { at: 541, len: 5 } },
    { say: "Way out", x: 0, y: -2.5, size: 5, align: "c", at: 561, on: "big", ink: "ink", len: 7, out: { at: 595, how: "cut" } },
    ...["Main", "domain"].map((say, i) => ({ say, x: D + 237.5 - 14 + i * 104, y: 990, size: 130, rot: -90, at: 494 + i * 8, ink: "ink", do: [{ at: 527, x: D + 540 - 14 + i * 104, len: 12 }], out: { at: 586, how: "cut" as const } })),
    { say: "Out", x: D, y: UP + 655, size: fit("Out", 900, face), align: "c", at: 598, len: 8, out: 624 },
    { say: "A reply", x: D, y: UP + 700, size: fit("A reply", 900, face), align: "c", at: 640, out: 662 },
    { say: "ailinfra", x: D - 540 + NAME.x, y: UP + 460, size: NAME.size, at: 696, in: "right", len: 12 },
    { say: "mailinfra.co", x: -12.6, y: 1.35, size: fit("mailinfra.co", 18.6, face), at: 706, in: "cut", on: "address" },
    { say: "Start free", x: D - 470, y: UP + 930, size: 150, at: 700, do: [{ at: 760, say: "Only pay when it works", size: fit("Only pay when it works", 940, face), len: 12 }] },
    { say: "Spam", x: -9.3, y: 2.55, size: fit("Spam", 7.4, face), align: "c", at: 770, in: "cut", on: "last", set: true },
    { say: "Occupied", x: 5.45, y: 2.4, size: fit("Occupied", 14.2, face), align: "c", at: 770, in: "cut", on: "last", set: true, do: [{ at: 810, say: "Vacant", from: "right", len: 10 }] },
  ],
  view: [
    { at: 0, v: [540, 960, 1] }, { at: 64, v: [1620, 960, 1], len: 22 }, { at: 138, v: [C, 960, 1], len: 20 },
    { at: 170, v: [C, UP + 960, 1], len: 14 }, { at: 212, v: [C, 880, 0.75], len: 15 }, { at: 268, v: [C, 706, 12], len: 20, curve: "fall" },
    { at: 288, v: [D, 960, 1], curve: "cut", len: 0 }, { at: 590, v: [D, UP + 960, 1], len: 15 },
  ],
  grounds: [{ at: 288, color: "ink" }, { at: 590, color: "ground", how: "down", len: 15 }],
  rest_from: 762,
  bed: [
    { from: 0, to: 272, chord: ["D2", "A2", "D3"], db: -38, fade: 24 },
    { from: 284, to: 544, chord: ["D2", "F2", "A2"], db: -37, fade: 20, fall: 5 },
    { from: 586, to: 840, chord: ["D3", "A3", "F#4"], db: -37, fade: 14 },
  ],
  sounds: [
    { f: 16, s: "land", note: "D3", db: -18 }, { f: 27, s: "click", db: -16 }, { f: 163, s: "land", note: "D3", db: -22 }, { f: 170, s: "click", db: -21 },
    { f: 288, s: "deep", note: "D2", db: -22 }, { f: 318, s: "click", db: -22 }, { f: 434, s: "stamp", note: "D3", db: -20 }, { f: 561, s: "stamp", note: "D3", db: -14 }, { f: 561, s: "click", db: -14 }, { f: 568, s: "pluck", note: "A4", db: -24 },
    { f: 818, s: "click", db: -17 }, { f: 820, s: "pluck", note: "D4", db: -22 },
  ],
};
