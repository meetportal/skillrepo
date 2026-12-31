import { Bar, Film, Say, Turn } from "../kits/plain-chart/film";

/** Ek ek run. x is days, y is mails; every bar is as wide as every other. Frames of the voice from tools/voice_onsets.py. */
const T = { go: 44, poori: 92, aur: 166, catch: 197, fielder: 234, spam: 275, out: 320, teen: 361, har: 410, ek: 480, roz: 517, seedha: 559, reply: 611, brand: 642, free: 729, pay: 765, end: 840 };
const W = 0.75, V = 0.94, LID = 38, PX = 115, RUN = 370 / 3;                                          // width of a day, height of a run, where the filter waits, pixels per mail in the first shot
const y0 = (v: number, top: number) => v - (1260 - top) / PX;                         // view in which the value v stands at the pixel `top`
const LEVELS: [number, string][] = [[1, "thoda"], [6, "theek thaak"], [13, "kaafi"], [21, "bahut"], [30, "arre bhai!"]];
const passed = (v: number) => Math.round(T.go + (T.catch - T.go) * Math.pow((v - 2.5) / (LID - 2.5), 1 / 2.1));
const DAYS = 18, ROW = 3, TOWER = 13.03, SUM = DAYS * 3;
const dayIn = (d: number, r: number) => (d === 0 ? [386, 373, 362][r]! : d === 1 ? [500, 490, 480][r]! : 502 + (d - 1) * 3 + (2 - r));
const flies = (n: number) => Math.round(563 + n * 0.62);

const runs: Bar[] = Array.from({ length: DAYS }, (_, d) => [0, 1, 2].map((r): Bar => ({ name: `run${d}-${r}`, x: d ? 2 + d : 4 - r, v: V, w: W, base: d ? r * ROW : 0, color: "accent", in: dayIn(d, r), len: 9, ...(d === 17 && r === 1 ? { tints: [["ink", 796, 5]] as [string, number, number][] } : {}) }))).flat();
const stack: Turn[] = Array.from({ length: DAYS }, (_, d) => [0, 1, 2].map((r): Turn => ({ at: flies(d * 3 + r), of: `run${d}-${r}`, to: { x: TOWER, base: d * 3 + r }, len: 13, curve: "glide" }))).flat();
const onBar = (say: string, size: number, gap: number, q: Partial<Say>): Say => ({ say, size, over: "mad", x: -320, gap, align: "l", ...q });

export const film: Film = {
  id: "267-hinglish-plain-chart", frames: T.end,
  look: { ground: "#241A5E", ink: "#241A5E", quiet: "#8C83C9", accent: "#FF7768", shell: "#FFEBDD", deep: "#1A1148", earth: "#FFD5C6", font: "sofia", wght: 800, track: -0.02 },
  plot: [90, 300, 900, 960],
  grounds: [["shell", T.out, 0]],
  views: [
    { at: 0, x: [-0.375, 0.68], y: [y0(2.5, 1112), y0(2.5, 1112) + 960 / PX] },
    { at: T.go, y: [y0(LID, 800), y0(LID, 800) + 960 / PX], len: T.catch - T.go, curve: "fall" },
    { at: T.catch, y: [y0(LID, 820), y0(LID, 820) + 960 / PX], len: 3, curve: "soft" },
    { at: T.catch + 3, y: [y0(LID, 800), y0(LID, 800) + 960 / PX], len: 9, curve: "hand" },
    { at: T.out, x: [-0.375, 3.225], y: [0, 3.84], curve: "cut" },
    { at: 350, x: [1.625, 5.225], y: [0.96, 4.8], len: 18 },
    { at: T.har, x: [1.625, 10.2], y: [40 / RUN, 1000 / RUN], len: 34 },
    { at: 498, x: [1.625, 20.3], len: 30 },
    { at: 554, y: [12.5, 60.5], len: 24 },
    { at: 568, x: [TOWER - 4.9, TOWER + 2.1], len: 26 },
    { at: T.brand, x: [TOWER - 0.286, TOWER + 0.286], y: [55 - 390 / 160, 55 - 390 / 160 + 6], len: 28, curve: "hand" },
  ],
  axis: { color: "shell", x: { line: false }, y: { rules: true, from: 760, side: "high", free: true, words: LEVELS }, out: 304 },
  lines: [
    { name: "night", data: [[-6, 0], [60, 0]], curve: "straight", width: 6, color: "quiet", area: "deep", erase: [{ at: T.out, to: 60, len: 0 }] },
    { name: "base", data: [[-6, 0], [60, 0]], curve: "straight", width: 6, color: "quiet", area: "earth", draw: [{ at: T.out, to: 60, len: 0 }], out: T.brand },
    { name: "mid", data: [[1, ROW], [60, ROW]], curve: "straight", width: 6, color: "quiet", draw: [{ at: 0, to: 1, len: 0 }, { at: 421, to: 11, len: 18, curve: "glide" }, { at: 439, to: 60, len: 1 }], out: 552 },
    { name: "top", data: [[1, ROW * 2], [60, ROW * 2]], curve: "straight", width: 6, color: "quiet", draw: [{ at: 0, to: 1, len: 0 }, { at: 412, to: 11, len: 20, curve: "glide" }, { at: 432, to: 60, len: 1 }], out: 552 },
  ],
  bars: [
    { name: "mad", x: 0, v: 1.7, w: W, color: "accent" },
    { name: "filter", x: 3, v: 2.2, base: LID, w: 2.4, color: "shell", over: true, show: [0, T.out] },
    ...runs,
    { name: "again", x: 32, v: 4.4, base: LID, w: 12, color: "ink", over: true, show: [570, 650] },
    { name: "reply", x: TOWER, v: V, w: W, base: SUM + 7, color: "ink", over: true, show: [612, T.end] },
    { name: "free", x: TOWER, v: V, w: W, base: SUM + 1, color: "accent", in: T.free, len: 11 },
    { name: "pay", x: TOWER, v: V, w: W, base: SUM + 2, color: "accent", in: T.pay, len: 11 },
  ],
  turns: [
    { at: 0, of: "mad", to: { v: 2.5 }, len: 14, curve: "soft" },
    { at: T.go, of: "mad", to: { v: LID }, len: T.catch - T.go, curve: "fall" },
    { at: 185, of: "filter", to: { x: 0.15 }, len: 11, curve: "soft" },
    { at: 309, of: "filter", to: { box: [0, 0, 1080, 1920] }, len: 11, curve: "fall" },
    { at: T.out - 1, of: "mad", to: { v: 0.07 }, len: 0 },
    ...[0, 1, 2].map((i): Turn => ({ at: T.har + i * 9, of: `run0-${2 - i}`, to: { x: 2, base: (2 - i) * ROW }, len: 20, curve: "glide" })),
    ...stack,
    { at: 582, of: "again", to: { x: TOWER + 6.55 }, len: 12, curve: "soft" },
    { at: 607, of: "again", to: { x: 32 }, len: 24, curve: "hand" },
    { at: 612, of: "reply", to: { base: SUM }, len: 11, curve: "fall" },
  ],
  says: [
    { say: "Cold emails, andaaze se", x: 90, y: 336, size: 54, wght: 600, color: "shell", align: "l", note: true, out: 78 },
    { say: "pehla din", at: [-0.375, 0], y: 74, size: 50, wght: 600, color: "shell", align: "l", out: 60 },
    onBar("Pehli", 330, 306, { color: "shell", out: 42 }),
    onBar("ball,", 330, 62, { color: "shell", in: 16, out: 42 }),
    onBar("Sixer", 330, 178, { color: "shell", in: 45, out: 90 }),
    onBar("maarne chale!", 138, 26, { color: "shell", words: [57, 66], out: 90 }),
    onBar("Poori list,", 200, 150, { color: "shell", words: [92, 106], out: 162, flip: { by: "mad", color: "ink" } }),
    onBar("ek hi din mein.", 126, 24, { color: "shell", words: [125, 133, 137, 143], out: 162 }),
    onBar("Aur yeh...", 180, 46, { color: "shell", words: [166, 176], out: 189, last: 176 }),
    { say: "Catch!", within: "mad", x: 30, y: 258, size: 250, align: "l", in: 197, how: "cut", out: 232 },
    { say: "Fielder ka naam?", x: 90, y: 470, size: 150, color: "shell", align: "l", words: [234, 247, 251], out: 310 },
    { say: "Spam filter.", x: 90, y: 735, size: 214, align: "l", words: [275, 284], out: 311 },
    { say: "Out.", x: 316, y: 1240, size: 420, align: "l", in: 319, how: "cut", out: 354 },
    { say: "pehla din", at: [-0.375, 0], y: 74, size: 50, wght: 600, align: "l", in: 322, out: 354 },
    { say: "Teen naye\nopeners.", x: 90, y: 640, size: 250, lead: 0.96, align: "l", words: [362, 373, 386], out: 410, last: 386 },
    ...([["Har ek ka", 554, [410, 416, 428]], ["apna", 924, [432]], ["sending domain.", 1294, [440, 461]]] as [string, number, number[]][]).map(([say, y, words]): Say => ({ say, x: 212, y, size: 142, align: "l", words, last: 461, out: 479 })),
    ...([["Ek", 554, 480], ["ek", 924, 494], ["run.", 1294, 500]] as [string, number, number][]).map(([say, y, at], i): Say => ({ say, x: 300, y, size: 320, align: "l", in: at, last: 500, out: 511 + i })),
    { say: "Roz", x: 90, y: 768, size: 240, align: "l", in: 517, last: 527, out: 556 },
    { say: "thoda.", x: 90, y: 1138, size: 240, align: "l", in: 527, last: 527, out: 556 },
    { say: "Seedha\ninbox\nmein.", x: 90, y: 640, size: 192, lead: 0.96, align: "l", words: [559, 574, 589], out: 611, last: 589 },
    ...LEVELS.map(([v, say], i): Say => ({ say, at: [TOWER + 2.1, v], y: 14, size: 46, wght: 600, align: "r", in: 594 + i * 3, how: "fade", out: T.brand })),
    { say: "Spam filter", within: "again", x: 24, y: 62, size: 54, color: "shell", align: "l", set: true },
    { say: "Reply\naa gaya!", x: 90, y: 560, size: 192, lead: 0.96, align: "l", words: [611, 619, 624], out: 648, last: 624 },
    { say: "Mailinfra", x: 80, y: 852, size: 290, align: "l", in: 668, go: [{ at: T.free, y: 692, len: 11, curve: "soft" }, { at: T.pay, y: 532, len: 11, curve: "soft" }] },
    { say: "mailinfra.co", at: [TOWER - 0.286, SUM], y: -42, size: 104, color: "shell", align: "l", in: 690 },
    { say: "Free mein start karo", at: [TOWER - 0.286, SUM + 1], y: -42, size: 104, align: "l", in: T.free + 3 },
    { say: "Paise tab, jab kaam kare", at: [TOWER - 0.286, SUM + 2], y: -42, size: 104, align: "l", in: T.pay + 3 },
    { say: "aur ek reply", at: [TOWER - 0.286, SUM - 2], y: -42, size: 104, color: "shell", align: "l", in: 799 },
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
    { f: 275, s: "thud", note: "C3", db: -20 }, { f: 309, s: "air", len: 14, db: -24 }, { f: 410, s: "tick", note: "D4", db: -28 }, { f: 612, s: "tick", note: "A4", db: -30 }, { f: T.out, s: "deep", note: "C2", db: -10 },
    { f: 358, s: "air", len: 16, db: -30 }, ...[362, 373, 386].map((f, i) => ({ f, s: "tap", note: ["G3", "A3", "B3"][i]!, db: -17 })), ...[0, 1, 2].map((i) => ({ f: T.har + 11 + i * 9, s: "pluck", note: ["D4", "B3", "G3"][i]!, db: -22 })),
    ...[480, 490, 500].map((f, i) => ({ f, s: "tap", note: ["D4", "B3", "G3"][i]!, db: -17 })), ...Array.from({ length: DAYS - 2 }, (_, k) => ({ f: 505 + k * 3, s: "tap", note: ["G3", "B3", "D4", "B3"][k % 4]!, db: -21 - (k % 2) * 3, pan: -0.4 + k * 0.05 })),
    ...Array.from({ length: DAYS }, (_, d) => ({ f: flies(d * 3 + 1) + 7, s: "tap", note: ["D3", "E3", "F#3", "A3", "B3", "D4", "E4", "F#4", "A4", "B4", "D5"][Math.floor(d * 0.6)]!, db: -22 })),
    { f: 587, s: "air", len: 14, db: -27, pan: 0.5 }, { f: 593, s: "rim", db: -27, pan: 0.4 }, { f: 626, s: "air", len: 22, db: -31, pan: 0.6 }, { f: 623, s: "glass", note: "D5", db: -15 },
    { f: 656, s: "air", len: 28, db: -27 }, { f: 669, s: "thud", note: "G2", db: -17 }, { f: 690, s: "tap", note: "D4", db: -24 },
    { f: T.free, s: "pluck", note: "B3", db: -17 }, { f: T.pay, s: "pluck", note: "D4", db: -17 }, { f: 797, s: "glass", note: "D5", db: -20 },
  ],
};
