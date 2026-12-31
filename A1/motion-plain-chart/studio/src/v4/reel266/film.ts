import { Bar, Film, Turn, cut, units } from "../kits/plain-chart/film";

/** Slow is the strategy. One reputation, drawn from its first day to a reply; x is time, y is trust. Frames of the voice from tools/voice_onsets.py. */
const T = { rep: 48, never: 82, good: 136, one: 211, that: 288, spread: 341, across: 361, warm: 408, slow: 475, reply: 557, brand: 604, start: 679, pay: 763, end: 834 };
const FLOOR = -16;
const blast: Bar = { name: "blast", x: 9.8, v: 10, w: 5.1, color: "accent", in: 208, len: 52, curve: "hand" };
const LOW = { x: 17.1, base: FLOOR, w: 8.6, v: 51 / 8.6 };                              // where it comes down: wider and lower, the same amount
const at = [0, 1, 2, 3, 4].map((i) => 13.2 + i * 1.95), W = 1.5, V = (10 * 5.1) / 5 / W;       // five pieces, same sum
const DAYS = [1, 1, 1, 2, 2, 3, 3, 4, 4, 5];                                             // a little more each day
const tops = [1.5, 2.6, 3.7, 4.8, 5.9];

export const film: Film = {
  id: "266-english-plain-chart", frames: T.end,
  look: { ground: "#D3D0EC", ink: "#123B33", quiet: "#A9A8D6", accent: "#FF7436", warm: "#FFDDB4", font: "newsreader", wght: 560 },
  plot: [90, 300, 900, 960],
  grounds: [["warm", T.warm, 150]],
  views: [
    { at: 0, x: [-11, -1], y: [0, 10] },
    { at: 98, x: [1.3, 11.3], len: 22 },
    { at: 192, x: [4.8, 14.8], len: 26 },
    { at: 266, x: [11.5, 21.5], len: 26, curve: "hand" },
    { at: 268, y: [-17.25, -7.25], len: 22, curve: "fall" },
    { at: 290, y: [-16 - 86 / 96, -6 - 86 / 96], len: 10, curve: "soft" },
    { at: 456, x: [10.5, 90], y: [-20.5, 16], len: 36, curve: "hand" },
    { at: 574, x: [90, 100], y: [8 - 250 / 96, 18 - 250 / 96], len: 32, curve: "hand" },
  ],
  axis: { x: { line: false }, y: { rules: true, side: "high", words: [[8, "inbox"], [1, "spam"], [-12, "blocked", [262, 332]], [-12, "blocked", [476, 584]]] }, in: 88, out: 574 },
  lines: [
    { name: "main", data: [[-14, 2 + 58 / 96], [2.6, 2 + 58 / 96], [3.6, 3.0], [5.0, 3.05], [6.0, 3.6], [7.4, 3.7], [12.35, 3.7, "straight"], [12.39, FLOOR, "straight"], [140, FLOOR, "straight"]], area: "ink", width: 0, color: "accent", head: 20,
      erase: [{ at: 74, to: 0.3, len: 22, curve: "hand" }], draw: [{ at: 0, to: -8.6, len: 0 }, { at: 0, to: 0.3, len: 46, curve: "glide" }, { at: 128, to: 2.5, len: 14, curve: "soft" }, { at: 140, to: 7.2, len: 56 }, { at: 200, to: 12.35, len: 60 }, { at: 266, to: 12.39, len: 22, curve: "fall" }, { at: 288, to: 140, len: 60, curve: "soft" }] },
    { name: "slow", data: [[12.45, -15.4], [22, -11.2], [40, -4.6], [56, 1.8], [72, 8], [90, 8], [99.92, 8], [100.42, 8.95], [104, 9]], area: "ink", width: 0, color: "accent", head: 20,
      draw: [{ at: 0, to: 23, len: 0 }, { at: 470, to: 72, len: 87, curve: "glide" }, { at: 574, to: 99.92, len: 32, curve: "hand" }, { at: 804, to: 100.42, len: 24, curve: "hand" }] },
  ],
  bars: [
    ...[3.1, 4.4, 5.6].map((x, i): Bar => ({ name: `good${i}`, x, v: 0.9, w: 0.5, color: "accent", in: [147, 160, 173][i], len: 12, out: 262 })),
    ...cut(blast, 5, 362, { ...LOW, way: "upright" }).map((b, i) => (i ? b : { ...b, show: [0, 362] as [number, number] })),
    ...at.map((x, i): Bar => ({ name: `trust${i}`, x, v: tops[i]!, w: W + 0.02, base: FLOOR, color: "ink", in: T.warm + i * 7, len: 46, curve: "hand", over: true, out: 474 })),
    ...units("day", DAYS, { x0: 90.31, step: 0.985, base: -0.2, size: [0.62, 56 / 96], gap: 32 / 96, at: 634, every: 17, rise: 3, color: "accent" }),
  ],
  turns: [
    { at: 326, of: "blast", to: LOW, len: 13, curve: "fall" },
    ...at.map((x, i): Turn => ({ at: 364, of: `blast-${i}`, to: { x, base: FLOOR, w: W, v: V }, len: 24, curve: "glide" })),
    ...at.map((x, i): Turn => ({ at: T.warm + i * 7, of: `blast-${i}`, to: { v: 0 }, len: 46, curve: "hand" })),
    { at: 0, of: "slow", to: { rule: [90, 1990, 1080, 1990] }, len: 0 }, { at: 448, of: "slow", to: { data: true }, len: 24, curve: "hand" },
  ],
  dots: [{ data: [[72, 8]], r: 46, in: T.reply, over: true, out: 578 }],
  says: [
    { say: "Every domain", x: 90, y: 560, size: 145, align: "l", out: 84 },
    { say: "has a", x: 90, y: 740, size: 145, align: "l", in: 33, out: 84 },
    { say: "reputation.", x: 90, y: 1010, size: 185, align: "l", in: 43, out: 84, flip: { by: "main", color: "ground" }, on: "ground" },
    { say: "You never see it.", x: 90, y: 820, size: 116, align: "l", words: [82, 91, 100, 108], out: 138 },
    { say: "a drawing, not a measurement", x: 90, y: 1236, size: 44, align: "l", in: 84, out: 131, note: true },
    { say: "Good mail,\nand it climbs\na little.", x: 90, y: 620, size: 104, align: "l", words: [136, 144, 166, 173, 176, 184, 187], last: 187, out: 210 },
    { say: "One\nbig\ncold\nblast", within: "blast", clip: true, x: 34, y: 150, size: 158, lead: 1.02, align: "l", last: 250, how: "cut", out: 288 },
    { say: "That.", at: [12.98, FLOOR], x: 0, y: 0, size: 306, align: "l", in: 262, how: "cut", out: 333, flip: { by: "main", color: "ground" } },
    { say: "Spread it across\nsending domains.", x: 216, y: 380, size: 98, align: "l", words: [341, 352, 361, 374, 388], last: 388, out: 410 },
    { say: "Let each one\nwarm up.", x: 216, y: 380, size: 98, align: "l", words: [408, 417, 426, 434, 442], last: 442, out: 460 },
    { say: "Slow", along: "slow", from: 23.5, gap: 24, size: 222, track: 0.13, in: 474, out: 578 },
    { say: "is the strategy.", x: 990, y: 1244, size: 92, align: "r", color: "warm", words: [488, 492, 498], out: 578 },
    { say: "Then a reply.", x: 90, y: 420, size: 128, align: "l", words: [542, 549, 557], last: 557, out: 578 },
    { say: "Mailinfra", x: 90, y: 1010, size: 202, align: "l", in: 603, flip: { by: "slow", color: "warm" } },
    { say: "manages it for you.", x: 90, y: 1130, size: 84, align: "l", color: "warm", words: [631, 644, 652, 659], last: 659, out: 680 },
    { say: "Start free at mailinfra.co", x: 90, y: 1130, size: 76, align: "l", color: "warm", words: [679, 694, 707, 713] },
    { say: "Only pay when it works.", x: 90, y: 1230, size: 76, align: "l", color: "warm", words: [757, 763, 768, 773, 777] },
  ],
  rest_from: 757,
  bed: [
    { from: 0, to: 262, chord: ["D2", "A2", "F3"], db: -38, fall: 10 }, { from: 312, to: 412, chord: ["Bb1", "F2", "D3"], db: -39 },
    { from: 400, to: 560, chord: ["G1", "D2", "Bb2"], db: -38, fade: 40 }, { from: 545, to: 834, chord: ["D2", "A2", "F#3"], db: -37, bright: 0.36 },
  ],
  sounds: [
    { f: 2, s: "tick", note: "D4", db: -28 }, { f: 47, s: "pluck", note: "A3", db: -22 }, { f: 76, s: "air", len: 20, db: -30 }, { f: 92, s: "tick", note: "A4", db: -30 },
    { f: 147, s: "tap", note: "D4", db: -22 }, { f: 160, s: "tap", note: "E4", db: -22 }, { f: 173, s: "tap", note: "F4", db: -22 }, { f: 140, s: "trace", line: "main", len: 58, low: "D2", high: "A4", db: -30 },
    { f: 208, s: "stretch", note: "D2", to: "D3", len: 52, db: -22 }, { f: 266, s: "trace", line: "main", len: 22, low: "D2", high: "A4", db: -16 }, { f: 288, s: "deep", note: "D2", db: -9 },
    { f: 324, s: "air", len: 14, db: -26 }, { f: 339, s: "deep", note: "Bb1", db: -11 }, { f: 362, s: "click", db: -18 }, ...[0, 1, 2, 3, 4].map((i) => ({ f: 380 + i * 2, s: "tap", note: ["D3", "F3", "G3", "A3", "D4"][i]!, db: -24 })),
    ...[0, 1, 2, 3, 4].map((i) => ({ f: T.warm + i * 7, s: "stretch", note: ["G2", "Bb2", "D3", "F3", "G3"][i]!, to: ["A2", "C3", "E3", "G3", "A3"][i]!, len: 60, db: -31 })),
    { f: 470, s: "trace", line: "slow", len: 87, low: "G2", high: "A4", db: -27 }, { f: 557, s: "glass", note: "A4", db: -15 }, { f: 563, s: "glass", note: "D5", db: -20 },
    { f: 590, s: "air", len: 30, db: -28 }, { f: 606, s: "pluck", note: "D3", db: -18 }, { f: 618, s: "tap", note: "A3", db: -22 }, ...DAYS.flatMap((n, i) => Array.from({ length: n }, (_, k) => ({ f: 634 + i * 17 + k * 3, s: "tap", note: ["D3", "F#3", "A3", "D4", "F#4"][k]!, db: -25 - k, pan: -0.4 + i * 0.09 }))), { f: 757, s: "pluck", note: "A3", db: -24 }, { f: 812, s: "trace", line: "slow", len: 18, low: "G2", high: "D5", db: -28 }, { f: 828, s: "pluck", note: "D5", db: -24 },
  ],
};
