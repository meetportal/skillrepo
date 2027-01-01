import { Film, fit, lineUp, Mark, rows, rungs, signs, tongue, turns, widthOf } from "../kits/ink-line";

/** Word starts from the voice, in frames. */
const T = {
  s: -7, aanp: 4, eedhi: 14, turn: 46, cold: 50, email: 58, list: 110, day: 137, run: 153, fall: 189, bite: 234, back: 256, start: 273,
  whole: 294, where: 309, level: 332, post: 341, first: 374, alag: 418, second: 459, roz: 479, thoda: 499, again: 513, warm: 529,
  up: 545, reply: 587, build: 624, name: 671, free: 704, begin: 722, clear: 792, pay: 745, when: 763, slip: 802, lick: 813, end: 840,
};
const LOOK = { paper: "#D3C9E8", ink: "#1E0A33", dry: "#4A2477", second: "#D4400A", secondDry: "#C63A06", hand: "note", pen: "brush" } as const;
/** What is drawn dries paler than what is written, so that words stand in front of their ladder. */
const FORM = `${LOOK.ink}/#7C62AA`;

// one line from side to side: a list that is written, a snake that slides, the rungs of a ladder
const X = 110, W = 860, L = 2820;                    // L: height of the first row on the sheet
const STEP = 236, HEAD = 5;                           // rows that are the list; the rest is the snake
const LOOSE = [0, 106, 212, 318, 446, 640, 910, 1230, 1560, 1890, 2220], EVEN = LOOSE.map((_, i) => i * STEP);
const NOSE: [number, number] = [600, 2560];
const LIST = { count: HEAD, signs: [36, 36, 36, 36, 0] }, SNAKE = { from: HEAD, head: NOSE }, TOP = { count: HEAD }, LOW = { from: HEAD };
const lay = (o: typeof LIST | typeof SNAKE, p: typeof TOP | typeof LOW) => ({ at: T.level, len: 26, how: "glide" as const, draw: rungs(EVEN, W, p), x: X, y: L, waver: 0, weight: 38, match: lineUp(rows(LOOSE, W, o), rungs(EVEN, W, p), turns(LOOSE, W, p), turns(EVEN, W, p)) });
const rung = (i: number) => L + EVEN[i]! - 22;         // words stand on rung i

/** A word in the brush, a good deal heavier than plain writing. */
const say = (id: string, write: string, x: number, y: number, size: number, at: number, len: number, more: Partial<Mark> = {}): Mark => ({ id, write, x, y, size, at, len, weight: size * 0.128, dryBrush: 0.22, ...more }) as Mark;
/** Several words on one line with an open space between them, each from its own frame. */
const line = (id: string, words: [string, number, number][], x: number, y: number, size: number, more: Partial<Mark> = {}): Mark[] => {
  const gap = size * (words.length > 2 ? 0.4 : 0.52), w = words.map(([t]) => widthOf(t, "note", size)); let at = x - (w.reduce((a, b) => a + b, 0) + gap * (words.length - 1)) / 2;
  return words.map(([t, f, len], i) => { const m = say(`${id}${i}`, t, at, y, size, f, len, { align: "l", ...more }); at += w[i]! + gap; return m; });
};
const COLD = 340, cw = widthOf("C", "note", COLD), old = widthOf("old", "note", COLD), cx = 540 - (cw + old + 34) / 2;
const PX = 535 - widthOf("Poori list", "note", 215) / 2;
const EX = 540 + widthOf("email", "note", 340) / 2 - 4;
const SY = L - 130, SZ = 400, ask = 540 + widthOf("Seedhi", "note", SZ) / 2 - 40;
const APART = 1100, BX = 540 + APART, bx = (x: number) => x + APART;
const post = (id: string, x: number, from: number, to: number, at: number, len: number): Mark => ({ id, draw: `M ${x} ${from} L ${x} ${to}`, at, len, pen: "round", ink: FORM, weight: 58, dryBrush: 0.35, waver: 0.12, curve: "even" });
/** A ladder beside the first, at its own height: rungs, posts. */
const beside = (id: string, x: number, top: number, at: number, out: number): Mark[] => [
  { id: `${id}rungs`, draw: [...EVEN].reverse().map((y) => `M ${x} ${top + y} L ${x + W} ${top + y}`).join(" "), at, len: 14, pen: "round", ink: FORM, weight: 38, waver: 0, curve: "even", out },
  { ...post(`${id}left`, x, top + EVEN[10]! + 190, top - 24, at + 8, 6), out }, { ...post(`${id}right`, x + W, top + EVEN[10]! + 190, top - 24, at + 12, 6), out },
];
const SIDE = 1040, LOWA = L + 860, LOWB = L + 380;
const tld = (id: string, write: string, x: number, top: number, at: number): Mark => say(id, write, x, top - 34, 385, at, 9, { out: T.thoda + 4 });

// the ladder that Mailinfra puts up: the pen goes from side to side to the top, sets the posts, and its last one runs on into the M
const GAP = 194, TOPR = L + 40, lad = (i: number) => TOPR + i * GAP, FOOT = lad(7) + 150, SNAKE_AT = 5;
const UP = [6, 4, 3, 2, 1, 0];
const NAME = fit("Mailinfra.co", 872, "note"), NX = bx(X) + 4, NY = TOPR - 76;

export const film: Film = {
  id: "263-hinglish-ink-line",
  frames: T.end,
  look: LOOK,
  marks: [
    // one S for both words
    { id: "s", write: "S", align: "l", x: 88, y: 1290, size: 880, weight: 112, dryBrush: 0.6, at: T.s, len: 19, set: true, becomes: [{ at: T.turn, len: 13, how: "glide", write: "C", align: "l", x: cx, y: 830, size: COLD, weight: COLD * 0.128 }], out: T.whole },
    say("aanp", "aanp", 530, 700, fit("aanp", 478, "note"), T.aanp, 12, { align: "l", back: { at: T.turn - 4, len: 7 } }),
    say("eedhi", "eedhi", 578, 1268, fit("eedhi", 424, "note"), T.eedhi, 12, { track: 2, align: "l", back: { at: T.turn - 4, len: 7 } }),
    say("old", "old", cx + cw + 34, 830, COLD, T.cold + 4, 11, { align: "l", out: T.whole }),
    say("email", "email", 540, 1236, COLD, T.email + 2, 17, { out: T.whole }),
    // the line goes on, down to the list
    { id: "on", draw: [{ x: EX - 2, y: 1206, dir: -58 }, { x: EX + 30, y: 1184, dir: 10 }, { x: EX + 58, y: 1262, dir: 95 }, { x: EX - 60, y: 1470, dir: 142 }, { x: 540, y: 1600, dir: 172 }, { x: 190, y: 1830, dir: 100 }, { x: 420, y: 2040, dir: 60 }, { x: PX + 6, y: L - 440 - 222, dir: 165 }], pen: "round", weight: 27, dryBrush: 0.4, waver: 0, at: 84, len: T.list - 84, curve: "even", out: T.whole - 6 },
    // the list, all in one day
    say("poori", "Poori list", 535, L - 440, 215, T.list, 24, { out: T.whole - 6 }),
    say("day", "ek din mein", 535, L - 160, 165, T.day, 17, { out: T.whole - 6 }),
    { id: "rows", draw: rows(LOOSE, W, LIST), x: X, y: L, waver: 0, at: T.run, len: 33, pen: "round", ink: FORM, weight: 11, swell: 1.7, dryBrush: 0, curve: "even", becomes: [lay(LIST, TOP)] },
    { id: "snake", from: "rows", draw: rows(LOOSE, W, SNAKE), x: X, y: L, waver: 0, at: T.fall, len: T.bite - T.fall, pen: "round", ink: FORM, weight: 18.6, swell: 5.4, dryBrush: 0.6, curve: "fall", becomes: [lay(SNAKE, LOW)] },
    // the two pieces of the line join at the side: no waist there
    { id: "joint", draw: [[0, 0], [0, 8]], x: X + W, y: L + (LOOSE[4]! + LOOSE[5]!) / 2 - 4, at: T.fall, len: 1, pen: "round", ink: FORM, weight: 17, waver: 0, out: T.level + 4 },
    { id: "bite", draw: tongue(210), x: X + NOSE[0] - 30, y: L + NOSE[1] + 4, rot: 180, pen: "round", ink: "second", weight: 21, at: T.bite, len: 6, back: { at: T.whole + 14, len: 5 } },
    say("wapas", "Wapas", 500, L + NOSE[1] + 420, 270, T.back, 16, { out: T.level - 2 }),
    say("start", "shuru.", 535, L + NOSE[1] + 840, 318, T.start, 13, { out: T.level - 2 }),
    say("seedhi", "Seedhi", 480, SY, SZ, T.where, 16, { back: { at: T.first, len: 10 } }),
    { id: "ask", draw: [{ x: 0, y: -320, dir: -70 }, { x: 71, y: -400, dir: 0 }, { x: 142, y: -309, dir: 90 }, { x: 73, y: -189, dir: 110 }, { x: 65, y: -113 }], x: ask, y: SY, at: T.where + 17, len: 6, weight: 42, back: { at: T.post + 23, len: 6 } },
    { id: "dot", draw: [[0, 0], [6, 2]], x: ask + 62, y: SY - 12, at: T.where + 24, len: 2, weight: 50, pen: "round", waver: 0, out: T.first + 1 },
    // two strokes more, and the snake is a ladder
    post("left", X, L + EVEN[10]! + 190, L - 24, T.post, 11), post("right", X + W, L + EVEN[10]! + 190, L - 24, T.post + 11, 11),
    // apart from each other: every address its own ladder, at its own height
    ...beside("a", X - SIDE, LOWA, 384, T.again), ...beside("b", X + SIDE, LOWB, 394, T.again),
    tld("com", ".com", 540 - SIDE, LOWA, 402), tld("in", ".in", 540, L, 409), tld("co", ".co", 540 + SIDE, LOWB, 416),
    ...line("alag", [["alag", T.alag, 12], ["domains", T.alag + 13, 17]], 540, L - 620, 418, { out: T.warm }),
    // the same signs as in the list, but one, then two, then four
    ...[1, 2, 4].map((n, i): Mark => ({ id: `few${n}`, draw: signs(n, 80, 200), x: 540, y: rung(6 - i) - 4, at: [T.roz, T.thoda, T.again][i]!, len: [9, 11, 15][i]!, pen: "round", weight: 21, waver: 0 })),
    say("warm", "warm-up", 540, rung(2), 176, T.warm, 17),
    say("reply", "Reply!", 540, L - 252, fit("Reply!", 900, "note"), T.reply, 19, { ink: "second" }),
    { id: "built", draw: UP.map((i, k) => `${k ? "L" : "M"} ${bx(k % 2 ? X + W : X)} ${lad(i)} L ${bx(k % 2 ? X : X + W)} ${lad(i)}`).join(" "), x: 0, y: 0, at: T.build, len: 26, pen: "round", ink: FORM, weight: 38, waver: 0, curve: "even" },
    { id: "last", draw: `M ${bx(X)} ${lad(SNAKE_AT)} L ${bx(X + W)} ${lad(SNAKE_AT)}`, waver: 0, x: 0, y: 0, at: T.build + 5, len: 5, pen: "round", ink: FORM, weight: 38, curve: "even", becomes: [{ at: T.slip, len: 12, how: "glide", curve: "soft", waver: 0, weight: 21, swell: 3, x: bx(0), y: lad(SNAKE_AT), draw: [[160, 0], [285, -52], [420, 40], [560, -56], [690, 34], [785, -30]] }] },
    post("rpost", bx(X + W), FOOT, TOPR - 24, T.build + 26, 8), post("lpost", bx(X), FOOT, NY - 6, T.build + 35, 11),
    say("name", "Mailinfra.co", NX, NY, NAME, T.name, 28, { align: "l", weight: 25 }),
    ...line("free", [["Free", T.free, 8], ["mein", T.free + 9, 8]], BX, lad(3) - 22, 128, { back: { at: T.clear, len: 8 } }), ...line("begin", [["start", T.begin, 8], ["karo.", T.begin + 9, 8]], BX, lad(4) - 22, 128, { back: { at: T.clear, len: 8 } }),
    ...line("pay", [["Paise", T.pay, 8], ["tab,", T.pay + 11, 6]], BX, lad(1) - 22, 112), ...line("when", [["jab", T.when, 6], ["kaam", T.when + 7, 7], ["kare.", T.when + 15, 8]], BX, lad(2) - 22, 101),
    // one rung was a snake all the time
    { id: "lick", draw: tongue(118), x: bx(800), y: lad(SNAKE_AT) - 36, rot: -18, pen: "round", ink: "second", weight: 17, at: T.lick, len: 4, back: { at: T.lick + 14, len: 4 } },
  ],
  camera: [
    { at: 0, v: [540, 960, 1] }, { at: 98, v: [540, L - 120, 1], len: 26, curve: "hand" }, { at: T.fall + 2, v: [540, L + 2140, 1], len: T.bite - T.fall, curve: "hand" },
    { at: T.back - 6, v: [540, L + NOSE[1] + 520, 1], len: 22, curve: "hand" }, { at: T.whole, v: [540, L + 778, 0.52], len: 26, curve: "hand" }, { at: T.first, v: [540, L + 880, 0.325], len: 30, curve: "hand" },
    { at: T.second, v: [540, rung(6) + 40, 1.15], len: 28, curve: "hand" }, { at: T.thoda - 2, v: [540, rung(5) + 40, 1.15], len: 14 }, { at: T.warm - 5, v: [540, rung(3) - 20, 1.15], len: 14 }, { at: T.up, v: [540, rung(0) + 60, 1], len: 34, curve: "hand" },
    { at: T.build - 4, v: [BX, TOPR + 464, 1], len: 26, curve: "hand" },
  ],
  rest_from: 800,
  scratch: -24,
  // D minor on the way down, D major from the ladder on
  bed: [
    { from: 0, to: 196, chord: ["D3", "A3", "F4"], db: -37, fade: 24 }, { from: 184, to: 236, chord: ["Bb2", "E3", "Bb3"], db: -37, fade: 14, fall: 4 },
    { from: 262, to: 334, chord: ["G2", "D3", "Bb3"], db: -39, fade: 20, fall: 6 },
    { from: 360, to: 470, chord: ["D3", "A3", "F#4"], db: -37, fade: 22 }, { from: 450, to: 552, chord: ["G2", "D3", "B3"], db: -37, fade: 22 }, { from: 536, to: 634, chord: ["A2", "E3", "C#4"], db: -37, fade: 20 },
    { from: 620, to: 840, chord: ["D3", "A3", "F#4"], db: -36, fade: 24, fall: 34 },
  ],
  sounds: [
    { f: 12, s: "dot", note: "D4", db: -24 }, { f: T.turn, s: "swish", len: 13, db: -27 }, { f: T.turn + 15, s: "pluck", note: "A3", db: -26 }, { f: T.email + 19, s: "dot", note: "D4", db: -27 },
    { f: 98, s: "air", len: 24, db: -35 },
    ...[160, 167, 174, 181].map((f, i) => ({ f, s: "tick", note: ["D4", "F4", "A4", "D5"][i]!, db: -28 + i, pan: i % 2 ? -0.4 : 0.4 })),
    { f: T.fall, s: "swish", len: T.bite - T.fall, db: -17 }, { f: T.bite, s: "deep", note: "D2", db: -13 }, { f: T.bite + 1, s: "crease", note: "D5", db: -17, pan: -0.2 }, { f: T.bite + 5, s: "tick", note: "F5", db: -20, pan: -0.3 },
    { f: T.start + 13, s: "stamp", note: "D2", db: -18 },
    { f: T.whole, s: "air", len: 26, db: -33 }, { f: T.where + 25, s: "tap", note: "A3", db: -23 },
    // the turn: every bend snaps level, then two posts
    { f: T.level + 2, s: "stretch", len: 14, db: -22 }, { f: T.level + 14, s: "pluck", note: "D3", db: -20 }, { f: T.level + 18, s: "pluck", note: "A3", db: -20 }, { f: T.post + 11, s: "thud", note: "D3", db: -13, pan: -0.3 }, { f: T.post + 22, s: "thud", note: "A2", db: -12, pan: 0.3 }, { f: T.post + 28, s: "tap", note: "D4", db: -20 },
    ...[384, 394].flatMap((f, i) => [...[2, 5, 8, 11].map((q, k) => ({ f: f + q, s: "tick", note: ["D4", "F#4", "A4", "D5"][k]!, db: -29, pan: i ? 0.4 : -0.4 })), { f: f + 18, s: "thud", note: i ? "A2" : "D3", db: -19, pan: i ? 0.4 : -0.4 }]),
    { f: 411, s: "dot", note: "D4", db: -26, pan: -0.4 }, { f: 418, s: "dot", note: "F#4", db: -26 }, { f: 425, s: "dot", note: "A4", db: -26, pan: 0.4 },
    { f: T.alag + 28, s: "pluck", note: "F#4", db: -23 }, { f: T.second, s: "air", len: 32, db: -32 },
    { f: T.roz + 9, s: "pluck", note: "D4", db: -23 }, { f: T.thoda + 11, s: "pluck", note: "G4", db: -23 }, { f: T.again + 15, s: "pluck", note: "A4", db: -22 }, { f: T.warm + 16, s: "pluck", note: "B4", db: -22 },
    { f: T.up, s: "air", len: 34, db: -31 }, { f: T.up + 32, s: "pluck", note: "D5", db: -20 }, { f: T.reply, s: "deep", note: "D2", db: -19 }, { f: T.reply + 19, s: "glass", note: "F#5", db: -20 },
    { f: T.build - 4, s: "air", len: 24, db: -33 }, ...[4, 8, 12, 17, 21, 26].map((q, i) => ({ f: T.build + q, s: "pluck", note: ["D3", "F#3", "A3", "D4", "F#4", "A4"][i]!, db: -25 })),
    { f: T.build + 34, s: "thud", note: "A2", db: -17, pan: 0.4 }, { f: T.build + 46, s: "thud", note: "D3", db: -17, pan: -0.4 },
    { f: T.name + 28, s: "dot", note: "D4", db: -23 }, { f: T.begin + 17, s: "tick", note: "A4", db: -26 }, { f: T.when + 23, s: "dot", note: "D4", db: -23 },
    { f: T.clear, s: "swish", len: 8, db: -28 }, { f: T.slip, s: "swish", len: 12, db: -20 }, { f: T.lick, s: "crease", note: "D5", db: -17, pan: 0.3 }, { f: T.lick + 4, s: "tick", note: "F#5", db: -20, pan: 0.3 }, { f: T.lick + 15, s: "tick", note: "D5", db: -24, pan: 0.3 },
  ],
};
