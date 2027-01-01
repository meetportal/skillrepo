import { hand } from "../kits/plain-chart/ease";
import { Bar, Film, Turn, cut, units } from "../kits/plain-chart/film";

/** Slow is the strategy. One reputation, drawn from its first day to a reply; x is time, y is trust. Frames of the voice from tools/voice_onsets.py. */
const T = { rep: 48, never: 82, good: 136, one: 211, that: 288, spread: 341, across: 361, warm: 408, slow: 475, reply: 557, brand: 604, start: 679, pay: 763, end: 834 };
const FLOOR = -16;
const blast: Bar = { name: "blast", x: 9.8, v: 10, w: 5.1, color: "accent", in: 208, len: 52, curve: "hand" };
const LOW = { x: 17.44, base: FLOOR, w: 9.4, v: 51 / 9.4 };                              // where it comes down: wider and lower, the same amount
const W = 1.6, V = (10 * 5.1) / 5 / W, at = [0, 1, 2, 3, 4].map((i) => 12.39 + 0.35 + W / 2 + i * (W + 0.35));       // five pieces, same sum
const DAYS = [1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5];                                             // a little more each day
const LATE = [0, 3, 10, 13, 20];
const TOP = 1260 - (FLOOR + V + 16 + 86 / 96) * 96;                                       // the five tops in pixels, when they stand close
/** A day appears when the land has reached it: the first ten in the still picture, the others while time goes on. */
const dayIn = (i: number) => { if (i < 10) return 611 + i * 5; const x = 93.71 + i * 1.0176; for (let f = 652; f < 800; f++) if (90 + (x - 93.4 - 12.6 * hand(f, 652, 148)) * 90 < 935) return f; return 790; };
 
/** The last climb: one even bend from the plateau to the highest level. */
const climb = Array.from({ length: 61 }, (_, i): [number, number] => { const u = i / 60; return [102.6 + 13.4 * u, 8 + 6.25 * (1 - Math.pow(1 - Math.pow(u, 1.6), 2.8))]; });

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
    { at: 466, x: [10.5, 90], y: [-20.5, 16], len: 34, curve: "hand" },
    { at: 557, y: [-20.15, 16.35], len: 3, curve: "soft" }, { at: 560, y: [-20.5, 16], len: 10, curve: "hand" },
    { at: 574, x: [93.4, 103.4], y: [8 - 250 / 96, 18 - 250 / 96], len: 32, curve: "hand" },
    { at: 652, x: [106, 116], len: 148, curve: "hand" },
    { at: 788, x: [106.4, 116.4], len: 60, curve: "even" },
  ],
  axis: { x: { line: false }, y: { rules: true, side: "high", words: [[8, "inbox", [88, 546]], [1, "spam", [88, 548]], [-12, "blocked", [262, 332]], [-12, "blocked", [496, 548]]] }, in: 88, out: 574 },
  lines: [
    { name: "main", data: [[-14, 2 + 58 / 96], [2.6, 2 + 58 / 96], [3.6, 3.0], [5.0, 3.05], [6.0, 3.6], [7.4, 3.7], [12.35, 3.7, "straight"], [12.39, FLOOR, "straight"], [140, FLOOR, "straight"]], area: "ink", width: 0, color: "accent", head: 20, headOn: [[0, 236], [268, 900]],
      erase: [{ at: 74, to: 0.3, len: 22, curve: "hand" }], draw: [{ at: 0, to: -8.6, len: 0 }, { at: 0, to: 0.3, len: 46, curve: "glide" }, { at: 128, to: 2.5, len: 14, curve: "soft" }, { at: 140, to: 7.2, len: 56 }, { at: 200, to: 12.35, len: 60 }, { at: 266, to: 12.39, len: 22, curve: "fall" }, { at: 288, to: 140, len: 60, curve: "soft" }] },
    { name: "slow", data: [[6, -15.96], [12.3, -15.96], [64, 8, "straight"], [96, 8, "straight"], ...climb, [118, 14.26]], area: "ink", width: 0, color: "accent", head: 20, headOn: [[478, 560], [700, 900]],
      draw: [{ at: 0, to: 23, len: 0 }, { at: 470, to: 64, len: 76, curve: "glide" }, { at: 548, to: 93, len: 9, curve: "soft" }, { at: 576, to: 105.9, len: 30, curve: "hand" }, { at: 652, to: 116, len: 148, curve: "hand" }, { at: 788, to: 116.4, len: 60, curve: "even" }] },
  ],
  bars: [
    ...[3.1, 4.4, 5.6].map((x, i): Bar => ({ name: `good${i}`, x, v: 0.9, w: 0.5, color: "accent", in: [147, 160, 173][i], len: 12, out: 300 })),
    ...cut(blast, 5, 362, { ...LOW, way: "upright" }).map((b, i) => ({ ...b, show: (i ? [362, 463] : [0, 362]) as [number, number] })),
    ...at.map((x, i): Bar => ({ name: `trust${i}`, x, v: V, w: W + 0.02, base: FLOOR, color: "ink", in: T.warm + LATE[i]!, len: 33, curve: "hand", over: true, show: [0, 468] })),
    { name: "reply", x: 64 + 13.8, v: 5.8, base: 31, w: 27.6, color: "accent", show: [534, 611], over: true },
    ...DAYS.flatMap((n, i) => units(`day${i}-`, [n], { x0: 93.71 + i * 1.0176, base: -0.2, size: [0.62, 56 / 96], gap: 32 / 96, at: dayIn(i), rise: 3, color: "accent", len: i ? 9 : 0 })).map((b) => (b.name === "day20-0-4" ? { ...b, show: [0, 797] as [number, number], over: true } : b)),
  ],
  turns: [
    { at: 545, of: "reply", to: { base: 8 }, len: 12, curve: "fall" },
    { at: 575, of: "reply", to: { box: [90, 1741, 56, 56] }, len: 24, curve: "hand" },            // the reply becomes the first of the small mails
    { at: 780, of: "day20-0-4", to: { box: [960, 380, 60, 60] }, len: 16, curve: "hand" },          // and one of them the last step
    { at: 326, of: "blast", to: LOW, len: 15, curve: "fall" },
    ...at.map((x, i): Turn => ({ at: 364, of: `blast-${i}`, to: { x, base: FLOOR, w: W, v: V }, len: 24, curve: "glide" })),
    ...at.map((x, i): Turn => ({ at: 456, of: `trust${i}`, to: { w: 2.45, base: FLOOR - 0.4, v: V + 0.4 }, len: 11, curve: "hand" })),
    { at: 0, of: "slow", to: { rule: [90, 1990, 1080, 1990] }, len: 0 }, { at: 468, of: "slow", to: { rule: [0, TOP, 1125, TOP] }, len: 0 }, { at: 469, of: "slow", to: { data: true }, len: 30, curve: "hand" },
  ],
  dots: [{ data: [[116, 14.25]], r: 38, in: 796, over: true, go: [{ at: 788, x: 116.4, len: 60, curve: "even" }, { at: 806, r: 34, len: 24, curve: "hand" }] }],
  says: [
    { say: "Every domain", x: 90, y: 560, size: 145, align: "l", out: 84 },
    { say: "has a", x: 90, y: 740, size: 145, align: "l", in: 33, out: 84 },
    { say: "reputation.", x: 90, y: 1010, size: 185, align: "l", in: 43, out: 84, flip: { by: "main", color: "ground", skip: 6 }, on: "ground" },
    { say: "You never see it.", x: 90, y: 820, size: 116, align: "l", words: [82, 91, 100, 108], out: 138 },
    { say: "a drawing, not a measurement", x: 990, y: 1286, size: 44, align: "r", in: 84, out: 160, note: true, flip: { by: "main", color: "ground" } },
    { say: "Good mail,\nand it climbs\na little.", x: 90, y: 620, size: 104, align: "l", words: [136, 144, 166, 173, 176, 184, 187], last: 187, out: 210 },
    { say: "One\nbig\ncold\nblast", within: "blast", clip: true, x: 34, y: 150, size: 158, lead: 1.02, align: "l", last: 250, how: "cut", out: 288 },
    { say: "That.", at: [12.98, FLOOR], x: 0, y: 0, size: 306, align: "l", in: 262, how: "cut", out: 334, flip: { by: "main", color: "ground", skip: 9 } },
    { say: "Spread it", within: "blast", y: 318, size: 178, words: [341, 352], last: 352, out: 363 },
    { say: "across\nsending domains.", x: 202, y: 380, size: 98, align: "l", words: [361, 374, 388], last: 388, out: 410 },
    { say: "Let each one\nwarm up.", x: 202, y: 380, size: 98, align: "l", words: [408, 417, 426, 434, 442], last: 442, out: 464 },
    { say: "Slow", along: "slow", from: 24, gap: 18, size: 214, track: 0.03, in: 486, out: 541 },
    { say: "is the strategy.", x: 990, y: 1244, size: 92, align: "r", color: "warm", words: [490, 494, 499], out: 541 },
    { say: "Then a", x: 90, y: 463, size: 150, align: "l", words: [542, 549], last: 557, out: 575 },
    { say: "reply.", within: "reply", y: 105, size: 116, in: 540, how: "cut", last: 557, out: 575 },
    { say: "Mailinfra", x: 90, y: 1010, size: 202, align: "l", in: 603, flip: { by: "slow", color: "warm", skip: 5 } },
    { say: "manages it for you.", x: 90, y: 1130, size: 84, align: "l", color: "warm", words: [631, 644, 652, 659], last: 659, out: 680 },
    { say: "Start free at mailinfra.co", x: 90, y: 1130, size: 75, align: "l", color: "warm", words: [679, 694, 707, 713] },
    { say: "Only pay when it works.", x: 90, y: 1220, size: 62, align: "l", color: "warm", words: [760, 772, 784, 791, 795], last: 796 },
    { say: "answered", x: 90, y: 383, size: 46, wght: 500, track: -0.008, align: "l", in: 734 },
  ],
  marks: [{ kind: "rule", from: [90, 410], to: [990, 410], width: 2.4, behind: true, in: 726, len: 30, color: "#8A8F73" }],
  rest_from: 759,
  bed: [
    { from: 0, to: 262, chord: ["D2", "A2", "F3"], db: -38, fall: 10 }, { from: 312, to: 412, chord: ["Bb1", "F2", "D3"], db: -39 },
    { from: 400, to: 560, chord: ["G1", "D2", "Bb2"], db: -38, fade: 40 }, { from: 545, to: 834, chord: ["D2", "A2", "F#3"], db: -37, bright: 0.36 },
  ],
  sounds: [
    { f: 2, s: "tick", note: "D4", db: -28 }, { f: 47, s: "pluck", note: "A3", db: -22 }, { f: 76, s: "air", len: 20, db: -30 }, { f: 92, s: "tick", note: "A4", db: -30 },
    { f: 147, s: "tap", note: "D4", db: -22 }, { f: 160, s: "tap", note: "E4", db: -22 }, { f: 173, s: "tap", note: "F4", db: -22 }, { f: 140, s: "trace", line: "main", len: 58, low: "D2", high: "A4", db: -30 },
    { f: 208, s: "stretch", note: "D2", to: "D3", len: 52, db: -22 }, { f: 266, s: "trace", line: "main", len: 22, low: "D2", high: "A4", db: -16 }, { f: 288, s: "deep", note: "D2", db: -9 },
    { f: 328, s: "air", len: 14, db: -26 }, { f: 341, s: "deep", note: "Bb1", db: -11 }, { f: 362, s: "click", db: -18 }, ...[0, 1, 2, 3, 4].map((i) => ({ f: 380 + i * 2, s: "tap", note: ["D3", "F3", "G3", "A3", "D4"][i]!, db: -24 })),
    ...[0, 1, 2, 3, 4].map((i) => ({ f: T.warm + LATE[i]!, s: "stretch", note: ["G2", "Bb2", "D3", "F3", "G3"][i]!, to: ["A2", "C3", "E3", "G3", "A3"][i]!, len: 32, db: -30 })),
    { f: 456, s: "thud", note: "D3", db: -24 }, { f: 468, s: "stretch", note: "G2", to: "D3", len: 34, db: -26 }, { f: 480, s: "trace", line: "slow", len: 76, low: "G2", high: "A4", db: -27 }, { f: 550, s: "air", len: 14, db: -28 }, { f: 557, s: "deep", note: "A1", db: -13 }, { f: 557, s: "glass", note: "A4", db: -15 }, { f: 563, s: "glass", note: "D5", db: -20 },
    { f: 578, s: "air", len: 24, db: -28 }, { f: 599, s: "tap", note: "D3", db: -20 }, { f: 606, s: "pluck", note: "D3", db: -18 }, { f: 618, s: "tap", note: "A3", db: -22 }, ...DAYS.flatMap((n, i) => Array.from({ length: n }, (_, k) => ({ f: dayIn(i) + k * 3, s: "tap", note: ["D3", "F#3", "A3", "D4", "F#4"][k]!, db: -25 - k, pan: i < 10 ? -0.4 + i * 0.08 : 0.4 }))), { f: 757, s: "pluck", note: "A3", db: -24 }, { f: 690, s: "trace", line: "slow", len: 108, low: "D2", high: "D5", db: -29 }, { f: 780, s: "stretch", note: "A3", to: "D5", len: 16, db: -28 }, { f: 796, s: "glass", note: "D5", db: -20 }, { f: 802, s: "glass", note: "A5", db: -26 },
  ],
};
