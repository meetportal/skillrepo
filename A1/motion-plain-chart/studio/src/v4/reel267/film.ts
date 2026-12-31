import { hand } from "../kits/plain-chart/ease";
import { Bar, Film, Say, Turn } from "../kits/plain-chart/film";

/** Ek ek run. x is days, y is mails; every bar is as wide as every other. Frames of the voice from tools/voice_onsets.py. */
const T = { go: 44, fast: 72, rush: 158, poori: 92, aur: 166, catch: 197, fielder: 234, spam: 275, out: 320, teen: 361, har: 404, ek: 480, roz: 517, seedha: 559, reply: 611, brand: 642, free: 729, pay: 765, end: 840 };
const W = 0.75, V = 0.94, LID = 38, PX = 115, RUN = 370 / 2.6;                                          // width of a day, height of a run, where the filter waits, pixels per mail in the first shot
const y0 = (v: number, top: number) => v - (1260 - top) / PX;                         // view in which the value v stands at the pixel `top`
const LEVELS: [number, string][] = [[1, "thoda"], [6, "theek thaak"], [13, "kaafi"], [21, "bahut"], [30, "arre bhai!"]];
const MID = 21.5, passed = (v: number) => Math.round(v <= 6.5 ? T.fast - 1 : v < MID ? T.fast + ((T.rush - T.fast) * (v - 6.5)) / (MID - 6.5) : T.rush + ((T.catch - T.rush) * (v - MID)) / (LID - MID));
const DAYS = 18, ROW = 2.6, TOWER = 7.64, SUM = DAYS * 3;
const dayIn = (d: number, r: number) => (d === 0 ? [386, 373, 362][r]! : d === 1 ? [500, 490, 480][r]! : 502 + (d - 1) * 3 + (2 - r));
/** The tower rises straight: every run slides along its own line to the foot of it and lifts what is already there. E is how many are in. */
const E = (f: number) => SUM * hand(f, 556, 38), entry = (n: number) => { for (let f = 556; f < 594; f += 0.05) if (E(f) >= n) return f; return 594; };
const order = Array.from({ length: SUM }, (_, i) => ({ d: Math.floor(i / 3), r: i % 3 })).sort((a, b) => Math.abs(a.d - 5.64) - Math.abs(b.d - 5.64) || a.r - b.r);

const runs: Bar[] = Array.from({ length: DAYS }, (_, d) => [0, 1, 2].map((r): Bar => ({ name: `run${d}-${r}`, x: d ? 2 + d : 4 - r, v: V, w: W, base: d ? r * ROW : 0, color: "accent", in: dayIn(d, r), len: 9, ...((d === order[1]!.d && r === order[1]!.r) || (d === order[3]!.d && r === order[3]!.r) ? { tints: [["ink", d === order[1]!.d && r === order[1]!.r ? 786 : 803, 4]] as [string, number, number][] } : {}) }))).flat();
const stack: Turn[] = order.flatMap(({ d, r }, n): Turn[] => {
  const of = `run${d}-${r}`, t = entry(n), a = Math.ceil(t);
  return [{ at: Math.max(554, t - 10), of, to: { x: TOWER }, len: Math.max(5, Math.min(10, t - 554)), curve: "glide" }, { at: Math.max(555, a - 5), of, to: { base: Math.max(0, E(a) - 1 - n) }, len: 5, curve: "glide" }, ...Array.from({ length: Math.max(0, 594 - a) }, (_, k): Turn => ({ at: a + k, of, to: { base: Math.max(0, E(a + k + 1) - 1 - n) }, len: 1, curve: "even" }))];
});
const onBar = (say: string, size: number, gap: number, q: Partial<Say>): Say => ({ say, size, over: "mad", x: -320, gap, align: "l", ...q });

export const film: Film = {
  id: "267-hinglish-plain-chart", frames: T.end,
  look: { ground: "#241A5E", ink: "#241A5E", quiet: "#8C83C9", accent: "#FF7768", shell: "#FFEBDD", deep: "#1A1148", earth: "#FFD5C6", lilac: "#CDC6F2", font: "sofia", wght: 800, track: -0.02 },
  plot: [90, 300, 900, 960],
  grounds: [["shell", T.out, 0]],
  views: [
    { at: 0, x: [-0.375, 0.68], y: [y0(2.5, 1112), y0(2.5, 1112) + 960 / PX] },
    { at: T.go, y: [y0(6.5, 760), y0(6.5, 760) + 960 / PX], len: T.fast - T.go, curve: "fall" },
    { at: T.fast, y: [y0(MID, 1010), y0(MID, 1010) + 960 / PX], len: T.rush - T.fast, curve: "even" },
    { at: T.rush, y: [y0(LID, 800), y0(LID, 800) + 960 / PX], len: T.catch - T.rush, curve: "even" },
    { at: T.catch, y: [y0(LID, 820), y0(LID, 820) + 960 / PX], len: 3, curve: "soft" },
    { at: T.catch + 3, y: [y0(LID, 800), y0(LID, 800) + 960 / PX], len: 9, curve: "hand" },
    { at: T.out, x: [-0.375, 3.225], y: [0, 3.84], curve: "cut" },
    { at: 350, x: [1.625, 5.225], y: [0.96, 4.8], len: 18 },
    { at: T.har, x: [1.625, 10.2], y: [40 / RUN, 1000 / RUN], len: 19 },
    { at: 498, x: [1.625, 20.3], len: 30 },
    { at: 553, y: [12.5, 60.5], len: 18 },
    { at: 568, x: [TOWER - 2.255, TOWER + 4.745], len: 26 },
    { at: T.reply, x: [TOWER - 0.3222 * 5.2, TOWER + 0.6778 * 5.2], y: [55 - 830 / 44, 55 - 830 / 44 + 960 / 44], len: 20 },
    { at: T.brand, x: [TOWER - 0.286, TOWER + 0.286], y: [55 - 390 / 160, 55 - 390 / 160 + 6], len: 28, curve: "hand" },
  ],
  axis: { color: "shell", size: 58, wght: 600, x: { line: false }, y: { rules: true, from: 752, side: "high", free: true, words: LEVELS }, out: 304 },
  lines: [
    { name: "night", data: [[-6, 0], [60, 0]], curve: "straight", width: 6, color: "quiet", area: "deep", erase: [{ at: T.out, to: 60, len: 0 }] },
    { name: "base", data: [[-6, 0], [60, 0]], curve: "straight", width: 6, color: "quiet", area: "earth", draw: [{ at: T.out, to: 60, len: 0 }], out: T.brand },
    { name: "mid", data: [[-6, ROW], [60, ROW]], curve: "straight", width: 6, color: "quiet", draw: [{ at: 0, to: -6, len: 0 }, { at: T.har, to: 0, len: 0 }, { at: T.har, to: 12, len: 12, curve: "glide" }, { at: 416, to: 60, len: 1 }], out: 552 },
    { name: "top", data: [[-6, ROW * 2], [60, ROW * 2]], curve: "straight", width: 6, color: "quiet", draw: [{ at: 0, to: -6, len: 0 }, { at: T.har, to: 0, len: 0 }, { at: T.har, to: 12, len: 12, curve: "glide" }, { at: 416, to: 60, len: 1 }], out: 552 },
  ],
  bars: [
    { name: "mad", x: 0, v: 1.7, w: W, color: "accent", show: [0, 372] },
    { name: "filter", x: 3, v: 2.2, base: LID, w: 2.4, color: "lilac", tints: [["shell", 311, 8]], over: true, show: [0, T.out] },
    ...runs,
    { name: "again", x: 30, v: 12.6, base: LID, w: 8, color: "lilac", over: true, show: [573, 640] },
    { name: "reply", x: TOWER, v: V, w: W, base: SUM + 9, color: "ink", over: true, show: [603, T.end] },
    { name: "free", x: TOWER, v: V, w: W, base: SUM + 1, color: "accent", in: T.free, len: 11 },
    { name: "pay", x: TOWER, v: V, w: W, base: SUM + 1, color: "accent", in: T.pay, len: 11 },
  ],
  turns: [
    { at: 0, of: "mad", to: { v: 2.5 }, len: 14, curve: "soft" },
    { at: T.go, of: "mad", to: { v: 6.5 }, len: T.fast - T.go, curve: "fall" },
    { at: T.fast, of: "mad", to: { v: MID }, len: T.rush - T.fast, curve: "even" },
    { at: T.rush, of: "mad", to: { v: LID }, len: T.catch - T.rush, curve: "even" },
    { at: 185, of: "filter", to: { x: 0.15 }, len: 11, curve: "soft" },
    { at: 309, of: "filter", to: { box: [0, 0, 1080, 1920] }, len: 11, curve: "fall" },
    { at: T.out - 1, of: "mad", to: { v: 0.07 }, len: 0 },
    ...[0, 1, 2].map((i): Turn => ({ at: T.har, of: `run0-${2 - i}`, to: { x: 2, base: (2 - i) * ROW }, len: 15, curve: "glide" })),
    ...stack,
    { at: 572, of: "again", to: { x: TOWER + 0.62 + 4 }, len: 12, curve: "soft" },
    { at: 591, of: "again", to: { x: 24 }, len: 16, curve: "hand" },
    { at: T.pay, of: "free", to: { base: SUM + 2 }, len: 11, curve: "soft" },
    { at: 603, of: "reply", to: { base: SUM }, len: 10, curve: "fall" },
  ],
  says: [
    { say: "Cold emails, andaaze se", x: 90, y: 336, size: 64, wght: 600, color: "shell", align: "l", note: true, out: 50 },
    { say: "pehla din", at: [-0.375, 0], y: 80, size: 60, wght: 600, color: "shell", align: "l", out: 60 },
    onBar("Pehli", 330, 320, { color: "shell", out: 42 }),
    onBar("ball,", 330, 76, { color: "shell", in: 16, out: 42 }),
    onBar("Sixer", 330, 178, { color: "shell", in: 45, out: 90 }),
    onBar("maarne chale!", 131, 26, { color: "shell", words: [57, 66], out: 90 }),
    onBar("Poori list,", 200, 150, { color: "shell", words: [92, 106], out: 162, flip: { by: "mad", color: "ink" } }),
    onBar("ek hi din mein.", 126, 24, { color: "shell", words: [125, 133, 137, 143], out: 162 }),
    onBar("Aur yeh...", 180, 62, { color: "shell", words: [166, 176], out: 189, last: 176 }),
    { say: "Catch!", within: "mad", x: 30, y: 258, size: 250, align: "l", in: 197, how: "cut", out: 232 },
    { say: "Fielder ka naam?", x: 90, y: 470, size: 150, color: "shell", align: "l", words: [234, 247, 251], out: 310 },
    { say: "Spam filter.", x: 90, y: 735, size: 214, align: "l", words: [275, 284], out: 311 },
    { say: "Out.", x: 316, y: 1240, size: 420, align: "l", in: 320, how: "cut", out: 354 },
    { say: "pehla din", at: [-0.375, 0], y: 80, size: 60, wght: 600, align: "l", in: 322, out: 354 },
    { say: "Teen naye\nopeners.", x: 90, y: 640, size: 250, lead: 0.96, align: "l", words: [362, 373, 386], out: 404, last: 386 },
    ...([["Har ek ka", 554, [410, 416, 428]], ["apna", 924, [432]], ["sending domain.", 1294, [440, 461]]] as [string, number, number[]][]).map(([say, y, words]): Say => ({ say, x: 212, y, size: 142, align: "l", words, last: 461, out: 479 })),
    ...([["Ek", 554, 480], ["ek", 924, 494], ["run.", 1294, 500]] as [string, number, number][]).map(([say, y, at], i): Say => ({ say, x: 300, y, size: 320, align: "l", in: at, last: 500, out: 511 + i })),
    { say: "Roz", x: 90, y: 760, size: 220, align: "l", in: 517, last: 527, out: 553 },
    { say: "thoda.", x: 90, y: 1130, size: 220, align: "l", in: 527, last: 527, out: 553 },
    { say: "Seedha\ninbox\nmein.", x: 480, y: 938, size: 188, lead: 0.96, align: "l", words: [559, 574, 589], out: 611, last: 589 },
    ...LEVELS.slice(4).map(([v, say], i): Say => ({ say, at: [TOWER - 0.52, v], y: 14, size: 52, wght: 600, align: "r", in: Math.round(entry(v)), how: "fade", out: T.reply, last: 590 + i })),
    { say: "Spam filter.", within: "again", x: 21, y: 172, size: 134, align: "l", set: true },
    { say: "Reply\naa gaya!", x: 480, y: 484, size: 188, lead: 0.96, align: "l", words: [611, 619, 624], out: 648, last: 624 },
    { say: "Mailinfra", x: 90, y: 852, size: 290, align: "l", in: 668, go: [{ at: T.free, y: 692, len: 11, curve: "soft" }, { at: T.pay, y: 532, len: 11, curve: "soft" }] },
    { say: "mailinfra.co", at: [TOWER - 0.286, SUM], y: -34, size: 132, color: "shell", align: "l", in: 690 },
    { say: "Free mein start karo", within: "free", x: 140, y: -37, size: 104, align: "l", in: T.free + 3 },
    { say: "Paise tab, jab kaam kare", at: [TOWER - 0.286, SUM + 1], y: -42, size: 104, align: "l", in: T.pay + 3 },
    { say: "aur ek reply", at: [TOWER - 0.286, SUM - 2], y: -42, size: 104, color: "shell", align: "l", in: 788, set: true },
    { say: "aur ek", at: [TOWER - 0.286, SUM - 4], y: -42, size: 104, color: "shell", align: "l", in: 805, set: true },
  ],
  rest_from: T.pay,
  bed: [
    { from: 0, to: 196, chord: ["E2", "B2", "G3"], db: -38, fall: 4 }, { from: 232, to: 312, chord: ["C2", "G2", "E3"], db: -40, fall: 8 },
    { from: 356, to: 566, chord: ["C2", "G2", "D3"], db: -38 }, { from: 552, to: 660, chord: ["D2", "A2", "F#3"], db: -38 }, { from: 640, to: 840, chord: ["G1", "D2", "B2"], db: -36, bright: 0.36 },
  ],
  sounds: [
    { f: 1, s: "tap", note: "E3", db: -22 }, { f: 16, s: "tap", note: "G3", db: -22 },
    { f: T.go, s: "stretch", note: "E2", to: "E4", len: T.catch - T.go, db: -24 }, ...LEVELS.slice(1).map(([v], i) => ({ f: passed(v), s: "tick", note: ["B3", "D4", "E4", "G4"][i]!, db: -24 })),
    { f: 189, s: "air", len: 12, db: -24 }, { f: T.catch, s: "stamp", note: "E2", db: -8 }, { f: T.catch, s: "rim", db: -17 },
    { f: 275, s: "thud", note: "C3", db: -20 }, { f: 309, s: "air", len: 14, db: -24 }, { f: 410, s: "tick", note: "D4", db: -28 }, { f: T.out, s: "deep", note: "C2", db: -10 },
    { f: 358, s: "air", len: 16, db: -30 }, ...[362, 373, 386].map((f, i) => ({ f, s: "tap", note: ["G3", "A3", "B3"][i]!, db: -17 })), ...[0, 1, 2].map((i) => ({ f: T.har + 12 + i * 2, s: "pluck", note: ["D4", "B3", "G3"][i]!, db: -22 })),
    ...[480, 490, 500].map((f, i) => ({ f, s: "tap", note: ["D4", "B3", "G3"][i]!, db: -17 })), ...Array.from({ length: DAYS - 2 }, (_, k) => ({ f: 505 + k * 3, s: "tap", note: ["G3", "B3", "D4", "B3"][k % 4]!, db: -21 - (k % 2) * 3, pan: -0.4 + k * 0.05 })),
    ...Array.from({ length: DAYS }, (_, d) => ({ f: Math.round(entry(d * 3 + 1)), s: "tap", note: ["D3", "E3", "F#3", "A3", "B3", "D4", "E4", "F#4", "A4", "B4", "D5"][Math.floor(d * 0.6)]!, db: -22 })),
    { f: 577, s: "air", len: 14, db: -26, pan: 0.5 }, { f: 584, s: "rim", db: -25, pan: 0.3 }, { f: 599, s: "air", len: 18, db: -30, pan: 0.6 }, { f: 613, s: "glass", note: "D5", db: -15 },
    { f: 656, s: "air", len: 28, db: -27 }, { f: 669, s: "thud", note: "G2", db: -17 }, { f: 690, s: "tap", note: "D4", db: -24 },
    { f: T.free, s: "pluck", note: "B3", db: -17 }, { f: T.pay, s: "pluck", note: "D4", db: -17 }, { f: 787, s: "glass", note: "D5", db: -20 }, { f: 804, s: "glass", note: "G5", db: -23 },
  ],
};
