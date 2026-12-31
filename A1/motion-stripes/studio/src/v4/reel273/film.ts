import { Film, P2, Say, Style, fit, inkWidth, layout, nearOn, railOf, widen } from "../kits/stripes";

// Five stripes turn out to be one belt. In the end they are lines of their own, and the belt is an m.
const font = "anybody", wght = 800, track = -0.02;
/** frames from the waveform of the cut voice */
const T = { mail: 35, factory: 49, one: 62, belt: 76, invoice: 88, climb: 102, cold: 133, into: 162, spam: 189, along: 222, gone: 256, woh: 281, innocent: 300, tha: 313, again: 340, factory2: 347, dobara: 371, design: 384, lines: 408, apni: 442, teen: 454, slow: 483, slow2: 501, warm: 511, main: 534, only: 556, invoices: 568, work: 600, brand: 636, name: 657, free: 699, pay: 738, when: 770, works: 787, end: 832 };
/** all lines of a block in one height and one width: only the width axis differs */
const set = (text: string, px: number, size: number) => ({ size, wdth: widen(text, px, { font, wght, track, size }).wdth });
const wide = (text: string, px: number, wdth = 100) => fit(text, px, { font, wght, wdth, track });
/** baseline of a line whose capitals stand in the middle of y */
const mid = (y: number, size: number, wdth = 100) => y + layout("H", { font, wght, wdth, track, size }).cap / 2;

// ---- the belt: rows every 384, one width of 250, joined at the sides
const W = 250, P = 384, ROW = [16, 400, 784, 1168, 1552, 1936] as const;
const snake = (l: number, r: number): P2[] => [[r + 600, 16], [l, 16], [l, 400], [r, 400], [r, 784], [l, 784], [l, 1168], [r, 1168], [r, 1552], [l, 1552], [l, 1936], [r + 600, 1936]];
const IN = snake(190, 890), OUT = snake(-420, 1500);
const rail = railOf({ id: "s", color: "", w: W, r: P / 2, pts: IN, keys: [] }), LEN = rail.length;
const at = (x: number, y: number) => nearOn(rail, [x, y]);
/** the load: a piece of belt in the ground's colour with one word on it */
const LOAD = 580, sit = (s: number) => ({ head: (s + LOAD / 2) / LEN, tail: (s - LOAD / 2) / LEN });
const A = at(540, 400), B = at(540, 1168), START = at(190, 208) - 900;
const carried = [{ at: T.invoice - 6, s: START }, { at: T.invoice - 6, s: A - 20, len: 20, curve: "brake" as const }, { at: T.invoice + 14, s: A + 20, len: 20, curve: "even" as const }, { at: T.climb + 5, s: B - 60, len: 34, curve: "hand" as const }, { at: T.climb + 39, s: B, len: 20, curve: "even" as const }];

const CW = 940, X = 70;
const row = (say: string, i: number, inn: number, out: number, more: Partial<Say> = {}): Say => { const size = more.size ?? wide(say, 820); return { say, x: 540, align: "c", y: mid(ROW[i]!, size, more.wdth), size, in: inn, out, ...more }; };
const COLD = 152, gapTo = LOAD / 2 + 70 + inkWidth("cold email", { font, wght, wdth: 100, track, size: COLD }) / 2;
const flood: Say[] = [-4, -3, -2, -1, 1, 2, 3].map((k): Say => { const ride = B + Math.sign(k) * gapTo + (k - Math.sign(k)) * 1010; return { say: "cold email", on: "cold", size: COLD, ride: ride - 120, in: T.climb, out: T.spam, keys: [{ at: T.climb, ride, len: 59, curve: "even" }, { at: T.into, ride: ride + 1500, len: 20, curve: "leave" }] }; });

// ---- lines of their own
const C = [[215, 330], [605, 330], [995, 330]] as const;
const S = [[80, 110], [230, 110], [380, 110]] as const;
const three = (id: string, color: string, from: number[], len: number[]) => C.map(([y, h], i) => ({ id: id + i, act: "lines", color, keys: [{ at: from[i]!, x: 0, y: y - 1, w: 0, h: h + 2 }, { at: from[i]!, w: 1080, len: len[i]!, curve: "even" as const }, { at: T.main - 1, y: S[i]![0] - 1, h: S[i]![1] + 2, len: 18 }] }));
const inRow = (say: string, on: string, i: number, inn: number, out: number, words?: number[]): Say => { const st = set(say, CW, 236); return { say, on, x: X, y: mid(C[i]![1] / 2, st.size, st.wdth), ...st, in: inn, out, words, how: "edge" }; };

/** a load on the main line, its text on one height with the word before it */
const TS = 158, SX = X + inkWidth("Sirf", { font, wght, wdth: 72, track, size: TS }) + 50;
const tile = (say: string, y: number, x0: number, inn: number, go: number): Say => { const w = X + CW - x0, x = x0 + w / 2, st = set(say, w - 90, TS); return { say, act: "lines", x, y: mid(y, TS, st.wdth), ...st, plate: { color: "blush", w, h: 188 }, how: "cut", in: inn, out: go + 14, keys: [{ at: inn, x: -w / 2 - 40 }, { at: inn, x, len: 13, curve: "soft" }, { at: go, x: 1700, len: 14, curve: "leave" }] }; };

// ---- the m
const mw = 200, my = 1070, ma: P2[] = [[170, 2060], [170, my], [540, my], [540, 2060]], mb: P2[] = [[540, 2060], [540, my], [910, my], [910, 2060]];
const arch = railOf({ id: "m", color: "", w: mw, r: 185, pts: ma, keys: [] }), top = nearOn(arch, [355, my]);
const NAME = 214, name0 = set("Mailinfra", CW, NAME).wdth, name1 = widen("Mailinfra.co", CW, { font, wght, track, size: NAME }).wdth, small = { wght: 700, wdth: 78 };
const CO = X + layout("Mailinfra", { font, wght, track, size: NAME, wdth: name1 }).width;
const fitS = (t: string) => fit(t, CW, { font, track, ...small }), BEK = wide("bekasoor tha.", CW, 60);

export const film: Film = {
  id: "273-hinglish-stripes", frames: T.end,
  look: { font, wght, track, wdth: 100, gap: "plum", shade: 0.12, colors: { blush: "#F7D2CB", plum: "#2E1239", cobalt: "#2B45D4", tangerine: "#FF8B3E" }, on: { blush: "plum", plum: "blush", cobalt: "blush", tangerine: "plum" } },
  acts: [
    { name: "belt", axis: "h", bands: [{ id: "floor", color: "blush" }], keys: [{ at: 0, w: { floor: 1920 } }] },
    { name: "spam", axis: "h", bands: [{ id: "over", color: "cobalt" }, { id: "slot", color: "blush" }, { id: "under", color: "cobalt" }],
      keys: [
        { at: 0, w: { over: 1043, slot: W, under: 627 } },
        { at: T.gone, w: { over: 1168, under: 752 }, len: 13, curve: "glide" },
        { at: T.woh, w: { over: 900, slot: 430, under: 590 }, len: 16 },
        { at: T.again - 9, w: { slot: 1920 }, len: 15 },
      ] },
    { name: "again", axis: "h", bands: [{ id: "floor2", color: "blush" }], keys: [{ at: 0, w: { floor2: 1920 } }] },
    { name: "lines", axis: "h", bands: [{ id: "r0", color: "plum" }, { id: "g0", color: "blush" }, { id: "r1", color: "plum" }, { id: "g1", color: "blush" }, { id: "r2", color: "plum" }, { id: "g2", color: "blush" }, { id: "r3", color: "plum" }, { id: "g3", color: "blush" }, { id: "main", color: "plum" }, { id: "g4", color: "blush" }, { id: "r5", color: "plum" }],
      keys: [
        { at: 0, w: { r0: 141, g0: 134, r1: 250, g1: 134, r2: 250, g2: 134, r3: 250, g3: 134, main: 250, g4: 134, r5: 109 } },
        { at: T.lines - 6, w: { g0: 215, r1: 330, g1: 60, r2: 330, g2: 60, r3: 330, g3: 60, main: 350, g4: 185 }, len: 16 },
        { at: T.main - 1, w: { g0: 80, r1: 110, g1: 40, r2: 110, g2: 40, r3: 110, g3: 50, main: 1100, g4: 280 }, len: 18 },
      ] },
    { name: "name", axis: "h", bands: [{ id: "field", color: "tangerine" }], keys: [{ at: 0, w: { field: 1920 } }] },
  ],
  blinds: [{ at: T.into + 23, to: "spam", cut: true }, { at: T.again + 6, to: "again", cut: true }, { at: T.lines - 6, to: "lines", cut: true }, { at: T.brand + 1, to: "name", cut: true }],
  runs: [
    { id: "belt", act: "belt", color: "plum", w: W, r: P / 2, pts: OUT, shape: [{ at: T.one - 8, pts: IN, len: 22 }, { at: T.into, pts: OUT, len: 20 }], keys: [{ at: 0, head: 1 }, { at: T.into, w: P + 4, len: 18 }] },
    { id: "cold", act: "belt", color: "cobalt", w: W, r: P / 2, pts: IN, shape: [{ at: T.into, pts: OUT, len: 20 }], keys: [{ at: T.climb, head: 0 }, { at: T.climb, head: 1, len: 56, curve: "even" }, { at: T.into, w: P + 4, len: 18 }] },
    { id: "load", act: "belt", color: "blush", w: W - 56, r: P / 2, pts: IN, keys: [...carried.map(({ s, ...k }) => ({ ...k, ...sit(s) })), { at: T.into, head: 0, tail: 0 }] },
    { id: "load2", act: "belt", color: "blush", w: W - 56, r: P / 2, pts: IN, near: [540, 1168], shape: [{ at: T.into, pts: OUT, len: 20 }], keys: [{ at: T.into, head: LOAD / 2, tail: -LOAD / 2 }, { at: T.into + 8, head: 560, tail: -560, w: W, len: 14, curve: "glide" }] },
    { id: "belt2", act: "again", color: "plum", w: W, r: P / 2, pts: IN, shape: [{ at: T.design - 2, pts: OUT, len: 20 }], keys: [{ at: T.again + 6, head: 0.12 }, { at: T.again + 6, head: 1, len: 24, curve: "brake" }] },
    { id: "m2", act: "name", color: "plum", w: mw, r: 185, pts: mb, keys: [{ at: T.brand + 8, head: 0 }, { at: T.brand + 8, head: 1, len: 28, curve: "brake" }] },
    { id: "m1", act: "name", color: "plum", w: mw, r: 185, pts: ma, keys: [{ at: T.brand + 1, head: 0 }, { at: T.brand + 1, head: 1, len: 28, curve: "brake" }] },
  ],
  sheets: [
    ...three("c", "cobalt", [T.lines - 2, T.lines + 20, T.teen - 8], [16, 16, 16]),
    ...three("w", "tangerine", [T.slow - 10, T.slow2 - 13, T.warm - 13], [26, 26, 18]),
    { id: "warm", act: "lines", color: "tangerine", keys: [{ at: T.brand - 13, x: 0, y: 460, w: 1080, h: 120 }, { at: T.brand - 13, y: 0, h: 1920, len: 14 }] },
  ],
  says: [
    row("Yeh hai aapki", 1, 0, T.one, { ...set("Yeh hai aapki", 900, 208), keys: [{ at: 0, x: 440 }, { at: 0, x: 540, len: 22, curve: "soft" }, { at: T.one - 10, x: 1700, len: 12, curve: "leave" }], how: "cut" }),
    row("mail", 2, 0, T.one, { ...set("mail", 900, 208), how: "cut", keys: [{ at: 0, x: 1700 }, { at: T.mail - 6, x: 540, len: 13, curve: "soft" }, { at: T.one - 10, x: -900, len: 12, curve: "leave" }] }),
    row("factory.", 3, 0, T.one, { ...set("factory.", 900, 208), how: "cut", keys: [{ at: 0, x: -700 }, { at: T.factory - 11, x: 540, len: 12, curve: "soft" }, { at: T.one - 8, x: 1800, len: 12, curve: "leave" }] }),
    row("ek hi", 1, T.one, T.invoice + 2, { size: 190, keys: [{ at: T.invoice - 6, x: 1500, len: 9, curve: "leave" }] }),
    row("belt pe.", 3, T.belt - 1, T.climb + 6, { ...set("belt pe.", 640, 190), keys: [{ at: T.climb - 6, x: 1700, len: 12, curve: "leave" }] }),
    { say: "Invoice", on: "load", size: 126, ride: 0, in: T.invoice - 6, out: T.into, keys: carried.map(({ s, ...k }) => ({ ...k, ride: s })) },
    { say: "Invoice", on: "load2", size: 126, ride: 0, near: [540, 1168], in: T.into, out: T.spam },
    ...flood,
    { say: "Spam.", x: X, y: 770, wdth: 58, size: wide("Spam.", CW, 58), in: T.spam, out: T.again + 3, act: "spam", how: "rise" },
    { say: "Invoice", on: "slot", side: "mid", align: "c", x: 540, y: mid(0, 126), size: 126, in: T.into + 23, out: T.gone + 14, how: "edge" },
    { say: "Woh toh", on: "slot", side: "mid", x: X, align: "l", y: -32, wdth: 60, size: BEK, in: T.woh, out: T.again - 4, words: [T.woh, T.woh + 9], how: "rise", leave: "rise" },
    { say: "bekasoor tha.", on: "slot", side: "mid", x: X, align: "l", y: 148, wdth: 60, size: BEK, in: T.innocent, words: [T.innocent, T.tha], out: T.again - 4, how: "rise", leave: "rise" },
    row("factory ko", 1, T.again + 6, T.lines - 4, { on: "belt2", ...set("factory ko", 640, 170) }),
    row("dobara", 2, T.dobara, T.lines - 4, { on: "belt2", ...set("dobara", 640, 190) }),
    row("design karo.", 3, T.design, T.lines - 4, { on: "belt2", words: [T.design, T.design + 8], ...set("design karo.", 860, 190) }),
    inRow("Cold email", "c0", 0, T.lines - 2, T.main - 1), inRow("ki apni", "c1", 1, T.lines + 18, T.main - 1), inRow("teen lines.", "c2", 2, T.teen - 8, T.main - 1),
    inRow("Dheere", "w0", 0, T.slow - 10, T.main - 1), inRow("dheere", "w1", 1, T.slow2 - 13, T.main - 1), inRow("garam.", "w2", 2, T.warm - 13, T.main - 1),
    ...[0, 1, 2].flatMap((i) => [0, 1, 2].map((k): Say => ({ say: "cold email, apna domain", on: "w" + i, set: true, x: -700 + k * 1160 + i * 260, y: mid(55, 74), size: 74, wght: 700, in: T.main + 8, out: T.brand + 1, keys: [{ at: T.main + 8, x: -700 + k * 1160 + i * 260 + [330, 210, 120][i]!, len: 104, curve: "even" }] }))),
    { say: "Invoice", act: "lines", x: 740, y: mid(1560, 126), size: 126, plate: { color: "blush", w: LOAD, h: 230 }, set: true, how: "cut", in: T.apni, out: T.main + 10, keys: [{ at: T.apni, x: -400 }, { at: T.apni, x: 660, len: 30, curve: "brake" }, { at: T.apni + 30, x: 740, len: T.main - T.apni - 31, curve: "even" }, { at: T.main - 1, x: 1500, len: 12, curve: "leave" }] },
    { say: "Main line?", on: "main", x: X, y: 312, how: "rise", wdth: 54, track: 0, size: fit("Main line?", CW, { font, wght, wdth: 54, track: 0 }), in: T.main, words: [T.main, T.main + 8], out: T.brand },
    { say: "Sirf", act: "lines", x: X, y: mid(1030, TS, 72), size: TS, wdth: 72, in: T.only, out: T.brand },
    tile("invoices", 1030, SX, T.invoices - 5, T.brand - 20), tile("aur kaam ki mail", 1245, X, T.work - 14, T.brand - 17),
    { say: "Yeh factory", act: "name", x: X, y: 400, size: 128, ...small, in: T.brand + 1, out: T.free + 2 },
    { say: "Mailinfra", act: "name", x: X, y: 620, size: NAME, wdth: name0, in: T.name, keys: [{ at: T.free, y: 480, wdth: name1, len: 16 }] },
    { say: ".co", act: "name", x: CO, y: 480, size: NAME, wdth: name1, in: T.free + 9 },
    { say: "lagata hai.", act: "name", x: X, y: 780, size: 128, ...small, in: T.name + 21, words: [T.name + 21, T.name + 33], out: T.free + 2 },
    { say: "Free mein start karo.", act: "name", x: X, y: 640, size: fitS("Free mein start karo."), ...small, in: T.free + 3, words: [T.free + 3, T.free + 8, T.free + 17, T.free + 23] },
    { say: "Paise tab, jab kaam kare.", act: "name", x: X, y: 765, size: fitS("Paise tab, jab kaam kare."), ...small, in: T.pay, words: [T.pay, T.pay + 6, T.pay + 10, T.pay + 14, T.pay + 18] },
    { say: "Reply", act: "name", on: "m1", size: 128, plate: { color: "blush", w: 460, h: mw - 48 }, ride: -400, in: T.when - 4, keys: [{ at: T.when - 4, ride: top, len: 28, curve: "brake" }] },
  ],
  rest_from: T.pay + 19,
  bed: [
    { from: 0, to: 108, chord: ["E2", "B2", "G3"], db: -36 }, { from: 100, to: T.into + 16, chord: ["C2", "G2", "E3"], db: -35, fall: 8 },
    { from: T.again - 9, to: T.slow - 6, chord: ["A2", "E3", "C4"], db: -36 }, { from: T.slow - 10, to: T.brand, chord: ["D2", "A2", "F#3"], db: -35 }, { from: T.brand - 13, to: T.end, chord: ["G2", "D3", "B3"], db: -34 },
  ],
  sounds: [
    { f: 0, s: "run", note: "E3", len: 20, db: -27 }, { f: 8, s: "stop", note: "E3", db: -25 },
    { f: T.mail, s: "stop", note: "G3", db: -23, pan: 0.3 }, { f: T.factory - 3, s: "stop", note: "B3", db: -23, pan: -0.3 },
    { f: T.one - 8, s: "slide", note: "E3", len: 20, db: -20 }, { f: T.one + 9, s: "stop", note: "E3", db: -20 }, { f: T.belt, s: "tick", note: "B4", db: -28 },
    { f: T.invoice - 6, s: "run", note: "G3", len: 20, db: -26 }, { f: T.invoice + 8, s: "pluck", note: "D5", db: -22 },
    { f: T.climb, s: "run", note: "C3", len: 54, db: -21 }, ...[0, 1, 2, 3, 4].map((i) => ({ f: T.climb + 9 + i * 10, s: "thud", note: ["C3", "D3", "E3", "G3", "A3"][i]!, db: -23 + i, pan: i % 2 ? 0.35 : -0.35 })),
    { f: T.into, s: "slide", note: "C3", len: 20, db: -17 }, { f: T.into + 17, s: "thud", note: "C2", db: -14 },
    { f: T.spam + 1, s: "stop", note: "C3", db: -19 }, { f: T.gone, s: "slide", note: "A2", len: 12, db: -22 }, { f: T.gone + 9, s: "slat", note: "E3", db: -18 },
    { f: T.woh, s: "slide", note: "A3", len: 14, db: -26 }, { f: T.woh + 11, s: "stop", note: "A3", db: -26 }, { f: T.tha + 2, s: "pluck", note: "D5", db: -25 },
    { f: T.again - 9, s: "slide", note: "E3", len: 15, db: -21 }, { f: T.again + 6, s: "run", note: "E3", len: 24, db: -25 },
    { f: T.design - 2, s: "slide", note: "A3", len: 20, db: -20 }, { f: T.design + 14, s: "stop", note: "E3", db: -20 },
    ...[T.lines - 2, T.lines + 20, T.teen - 8].flatMap((f, i) => [{ f, s: "slide", note: ["A3", "C4", "E4"][i]!, len: 15, db: -25 }, { f: f + 14, s: "stop", note: ["A3", "C4", "E4"][i]!, db: -23 }]),
    { f: T.apni + 18, s: "pluck", note: "D5", db: -27 },
    { f: T.slow - 10, s: "stretch", note: "D3", to: "F#3", len: 26, db: -28 }, { f: T.slow2 - 13, s: "stretch", note: "F#3", to: "A3", len: 26, db: -28 }, { f: T.warm - 13, s: "stretch", note: "A3", to: "D4", len: 18, db: -27 }, { f: T.warm + 5, s: "glass", note: "D5", db: -27 },
    { f: T.main - 1, s: "slide", note: "D3", len: 18, db: -20 }, { f: T.main + 13, s: "stop", note: "D3", db: -19 },
    { f: T.invoices + 4, s: "stop", note: "A3", db: -22 }, { f: T.work - 3, s: "stop", note: "D4", db: -22 },
    { f: T.brand - 17, s: "run", note: "D4", len: 16, db: -26 }, { f: T.brand - 13, s: "slide", note: "G3", len: 15, db: -20 },
    { f: T.brand + 1, s: "run", note: "G3", len: 28, db: -24 }, { f: T.brand + 26, s: "stop", note: "G3", db: -21 }, { f: T.name + 6, s: "pluck", note: "B4", db: -25 },
    { f: T.free - 3, s: "slide", note: "D4", len: 14, db: -27 }, { f: T.free + 13, s: "tick", note: "D5", db: -27 },
    { f: T.when - 4, s: "run", note: "G3", len: 26, db: -25 }, { f: T.works + 6, s: "pluck", note: "D5", db: -20 }, { f: T.works + 13, s: "pluck", note: "G5", db: -21 },
  ],
};
