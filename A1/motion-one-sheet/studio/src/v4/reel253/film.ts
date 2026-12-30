import { Film, Fold, Hit, Mark, P2, Say, fit, slab } from "../kits/one-sheet";

/** Lala ji ka khaata. One slip, folded three times to an eighth of itself. Seen from behind it opens to its inside, the demand;
 *  from the front it opens to the page of the khaata: 1, 2, 4, 8 fields. How far it is open is how much is asked. One form for the whole film. */
const W = 800, H = 1200, CW = W / 2, RH = H / 4, C: P2 = [CW / 2, RH / 2];
export const T = {
  guest: 53, day: 99, ask: 140, mana: 189, shut: 217, spam: 238, list: 265, no1: 299, no: 322, who: 338, alag: 380,
  domain: 416, two: 463, s1: 480, s2: 495, four: 509, s3: 534, s4: 544, s5: 553, near: 562, reply: 608, far: 643,
  fold: 654, brand: 671, free: 709, pay: 752, mail: 765, shut2: 803, last: 824, end: 840,
};
const JAMUN = "#43163F", PAPER = "#FBF0E4", HALDI = "#E9A92E", RANI = "#C2185B";
const cell = (col: number, row: number): P2 => [col * CW + CW / 2, row * RH + RH / 2];
const FONT = "literata", WG = 660, st = { font: FONT, wght: WG };

const folds: Fold[] = [
  { name: "low", line: [[0, 2 * RH], [W, 2 * RH]], side: [CW, H], dir: "under" },
  { name: "mid", line: [[0, RH], [W, RH]], side: [CW, 1.5 * RH], dir: "under" },
  { name: "leaf", line: [[CW, 0], [CW, RH]], side: [W, RH / 2], dir: "under" },
];
/** Every fold lies quite flat before the next one, which crosses it, begins. */
const turn = (at: number, fold: string, to: 0 | 1, len: number) => ({ at, fold, to, len, flat: to === 0 || fold !== "leaf" });
const close = (at: number, l: [number, number, number]) => [turn(at, "low", 1, l[0]), turn(at + l[0], "mid", 1, l[1]), turn(at + l[0] + l[1], "leaf", 1, l[2])];
const CLOSED = { on: C, s: 2.1, y: 810 }, FULL = { on: [CW, H / 2] as P2, s: 0.92, y: 784 };

/** two lines on a cover: a great one and a quiet one, or two of one size, which sit a little higher */
const cover = (a: string, b: string, col: number, o: Partial<Say>): Say[] => {
  const big = fit(a, 332, 116, st), quiet = big > 100 ? 68 : b === "grahak?" ? 62 : 48, up = big > 100 ? 0 : 16;
  return [a, b].map((say, i) => {
    const x = col * CW + 34, y = (i ? 246 : 158) - up, size = i ? quiet : big;
    return o.rot === 180 ? { say, size, align: "l", ...o, x: (2 * col + 1) * CW - x, y: RH - y } : { say, size, align: "l", ...o, x, y };
  });
};
/** what lies on a panel that shows its front while the sheet is seen from behind, half folded: x and y as you see them there */
const behind = (say: string, x: number, y: number, size: number, o: Partial<Say>): Say => ({ say, x: W - x, y: 2 * 2 * RH - y, size, rot: 180, over: true, ...o });
const strip = (say: string, x: number, y: number, size: number, o: Partial<Say>): Say => ({ say, x: W - x, y: 2 * RH - y, size, rot: 180, over: true, ...o });
/** a row over the whole width of the sheet, on the inside */
const row = (say: string, n: number, o: Partial<Say>, max = 250): Say => { const size = fit(say, W - 88, max, st); return { say, x: 44, y: n * RH + RH / 2 + size * 0.3, size, align: "l", side: "back", over: true, ...o }; };

/** the page of the khaata: every day a little, and one empty field */
const days: [number, number, number, number, number, number][] = [
  [T.s1, 0, 1, 3, -6, 2], [T.s2, 1, 1, -4, 6, -4], [T.s3, 0, 2, -5, 4, 0], [T.s4, 1, 2, 2, -8, 6], [T.s5, 0, 3, 4, 2, -4],
];
export const DAYS: Hit[] = days.map(([at, c, r, rot, dx, dy]) => ({ at, x: cell(c, r)[0] + dx, y: cell(c, r)[1] + dy, rot }));
const MX = 400;
export const MANA: Hit[] = [{ at: T.mana, x: W - MX, y: 3 * RH - 134, rot: -5, hold: 2 }];
const LAST = cell(1, 3);
export const SPAM: Hit[] = [{ at: T.no1, x: LAST[0] - 6, y: LAST[1], rot: -6, hold: 3 }];
export const REPLY: Hit[] = [{ at: T.reply, x: LAST[0], y: LAST[1], rot: -5, hold: 3 }];
export const MAIL: Hit[] = [{ at: T.mail, x: CW, y: 446, rot: 0, hold: 4 }];
const PAY = fit("jab kaam kare.", W - 104, 120, st);
/** hidden again and printed afresh */
const EARLY = 350, LATE = 690;

/** a panel on its way and its landing */
const paper = (at: number, len: number, note: string, db = -24, end = "crease") => [{ f: at + 1, s: "sheet", len: Math.max(7, len - 2), db: db - 2 }, { f: at + len - 2, s: end, note, db }];
const stamp = (at: number, note: string, db: number, hold: number) => [{ f: at, s: "stamp", note, db }, { f: at + hold, s: "ink", db: -30 }];

export const film: Film = {
  id: "253-hinglish-one-sheet",
  frames: T.end,
  look: { ground: HALDI, paper: PAPER, back: JAMUN, ink: JAMUN, onBack: PAPER, spot: RANI, font: FONT, wght: WG, tool: "#A9641C", toolDark: "#6E3C12", crease: 0.35 },
  sheet: { w: W, h: H },
  forms: { slip: folds },
  acts: [{ at: 0, form: "slip" }],
  moves: [
    { at: 0, fold: ["low", "mid"], to: 1, curve: "cut", flat: true }, { at: 0, fold: "leaf", to: 1, curve: "cut" },
    turn(T.guest, "leaf", 0, 14), turn(T.day, "mid", 0, 14), turn(T.ask, "low", 0, 16),
    ...close(T.shut, [9, 6, 7]),
    turn(T.list, "leaf", 0, 8), turn(T.list + 8, "mid", 0, 8), turn(T.list + 16, "low", 0, 11),
    ...close(T.no, [5, 4, 5]),
    turn(T.domain, "leaf", 0, 14), turn(T.two, "mid", 0, 15), turn(T.four, "low", 0, 17),
    ...close(T.fold, [7, 5, 6]),
    turn(T.free, "leaf", 0, 14), turn(T.pay, "mid", 0, 12), turn(T.shut2, "mid", 1, 13),
  ],
  poses: [
    { at: 0, x: 540, ...CLOSED, turn: 180, lift: 300, rot: 7, tip: 8 },
    { at: 0, lift: 0, rot: 0, tip: 0, len: 13 },
    { at: T.guest - 2, on: [CW, RH / 2], s: 1.18, len: 18 },
    { at: T.day, on: [CW, RH], s: 1.14, len: 18 },
    { at: T.ask - 1, ...FULL, len: 20 },
    { at: T.shut + 16, ...CLOSED, len: 16 },
    { at: T.spam, turn: 360, len: 17 },
    { at: T.list - 3, ...FULL, len: 15 },
    { at: T.no + 9, ...CLOSED, len: 14 },
    { at: T.who, tip: 180, len: 17 },
    { at: T.alag, tip: 0, len: 17 },
    { at: T.domain - 3, on: [CW, RH / 2], s: 1.2, y: 790, len: 18 },
    { at: T.two, on: [CW, RH], len: 18 },
    { at: T.four, on: [CW, 826], s: 1.24, len: 22 },
    { at: T.far, ...FULL, len: 18 },
    { at: T.fold + 15, ...CLOSED, len: 18 },
    { at: T.brand, turn: 540, len: 17 },
    { at: T.free - 2, on: [CW, RH / 2], s: 1.18, y: 790, len: 18 },
    { at: T.pay, on: [CW, RH], len: 18 },
    { at: T.shut2 + 1, on: [CW, RH / 2], len: 18 },
  ],
  lens: [
    { at: 0, v: [540, 820, 1] },
    { at: T.near, v: [800, 1000, 1.95], len: 32, curve: "hand" },
    { at: T.far, v: [540, 820, 1], len: 18 },
  ],
  says: [
    ...cover("Lala ji", "ka khaata.", 1, { out: 252 }),
    strip("Naya grahak.", 44, 192, fit("Naya grahak.", W - 88, 150, st), { align: "l", out: 200 }),
    behind("Pehla", 44, 226, 262, { align: "l", out: 200 }), behind("din.", 44, 500, 262, { align: "l", out: 200 }),
    row("Poora", 0, {}), row("saamaan", 1, {}), row("udhaar", 2, {}), { ...row("do.", 3, {}), size: 186, y: 3 * RH + 208 },
    { say: "Mana.", x: MX, y: MANA[0]!.y + 62, size: 214, side: "back", how: "stamp", in: T.mana, rot: -5, color: "ink", on: HALDI, over: true },
    ...cover("Spam filter", "ka khaata.", 0, { in: 60, out: EARLY + 8 }),
    row("Poori", 1, { in: 240, out: EARLY, side: "front" }), row("email", 2, { in: 240, out: EARLY, side: "front" }), { ...row("list.", 3, { in: 240, out: EARLY, side: "front" }), size: 186, y: 3 * RH + 208 },
    { say: "Spam.", x: LAST[0] - 6, y: LAST[1] + 36, size: 118, how: "stamp", in: T.no1, out: EARLY, rot: -6, color: "paper", on: JAMUN },
    ...cover("Samajhdaar", "grahak?", 1, { in: T.no + 13, out: T.alag + 14, rot: 180 }),
    ...cover("Alag", "khaata.", 0, { in: T.alag - 4 }),
    ...cover("Alag", "domain.", 1, { in: T.alag + 21, out: 668 }),
    ...DAYS.map((d, i): Say => ({ say: i % 2 ? "thoda" : "roz", x: d.x, y: d.y + 24, size: i % 2 ? 88 : 96, how: "stamp", in: d.at, rot: d.rot, out: LATE })),
    { say: "Reply.", x: LAST[0], y: LAST[1] + 31, size: 98, how: "stamp", in: T.reply, out: LATE, rot: -5, color: "paper", on: RANI },
    ...cover("Mailinfra", "ka khaata.", 1, { in: 675 }),
    strip("Free mein", 44, 138, 118, { align: "l", in: LATE + 8, out: T.mail + 5 }), strip("start karo.", 44, 254, 118, { align: "l", in: LATE + 8, out: T.mail + 5 }),
    strip("mailinfra.co", CW, 190, fit("mailinfra.co", W - 88, 200, st), { in: T.mail + 12 }),
    behind("Paise tab,", 44, 142, PAY, { align: "l", in: LATE + 8 }), behind("jab kaam kare.", 44, 142 + PAY * 1.12, PAY, { align: "l", in: LATE + 8 }),
    behind("mailinfra.co", CW, MAIL[0]!.y + 34, 102, { how: "stamp", in: T.mail, color: "paper", on: JAMUN }),
  ],
  marks: [
    { kind: "path", d: slab(MX, MANA[0]!.y, 730, 284, -5), side: "back", how: "stamp", in: T.mana, wear: 0.15, color: "ground" },
    { kind: "path", d: slab(LAST[0] - 6, LAST[1], 380, 208, -6), how: "stamp", in: T.no1, out: EARLY, wear: 0.4 },
    ...DAYS.map((d): Mark => ({ kind: "path", d: slab(d.x, d.y, 316, 160, d.rot, { line: 7, r: 20 }), how: "stamp", in: d.at, out: LATE })),
    { kind: "path", d: slab(LAST[0], LAST[1], 340, 176, -5), how: "stamp", in: T.reply, out: LATE, wear: 0.4, color: "spot" },
    { kind: "path", d: slab(CW, 4 * RH - MAIL[0]!.y, 712, 196), how: "stamp", in: T.mail, wear: 0.25 },
  ],
  rest_from: T.mail,
  grounds: [[HALDI, 0]],
  bed: [
    { from: 0, to: 186, chord: ["D2", "A2", "E3"], db: -36, fade: 24, fall: 10 },
    { from: 232, to: 300, chord: ["B1", "F#2", "D3"], db: -36, fade: 20, fall: 6 },
    { from: 372, to: 594, chord: ["G2", "D3", "A3"], db: -36, fade: 30, fall: 20 },
    { from: 608, to: T.end, chord: ["D2", "A2", "F#3"], db: -35, fade: 8, fall: 24 },
  ],
  sounds: [
    { f: 10, s: "land", note: "D4", db: -20 },
    ...paper(T.guest, 14, "D4", -22), ...paper(T.day, 14, "E4", -21), ...paper(T.ask, 16, "A3", -17, "pat"),
    ...stamp(T.mana, "D2", -13, 2),
    ...paper(T.shut, 9, "A4", -26), ...paper(T.shut + 9, 6, "F#4", -26), ...paper(T.shut + 15, 7, "D4", -20, "pat"),
    { f: T.spam + 1, s: "sheet", len: 14, db: -25 }, { f: T.spam + 14, s: "land", note: "B3", db: -22 },
    ...paper(T.list, 8, "D4", -26), ...paper(T.list + 8, 8, "F#4", -25), ...paper(T.list + 16, 11, "B3", -22, "land"),
    ...stamp(T.no1, "B1", -13, 3),
    { f: T.no + 1, s: "sheet", len: 12, db: -23 }, { f: T.no + 7, s: "crease", note: "F#4", db: -28 }, { f: T.no + 12, s: "pat", note: "B2", db: -15 },
    { f: T.who + 1, s: "sheet", len: 14, db: -25 }, { f: T.who + 14, s: "land", note: "B3", db: -22 },
    { f: T.alag + 1, s: "sheet", len: 14, db: -24 }, { f: T.alag + 14, s: "land", note: "D4", db: -18 },
    ...paper(T.domain, 14, "G4", -22), ...paper(T.two, 15, "A4", -25), ...paper(T.four, 17, "B4", -25),
    ...[["D3", "D4"], ["E3", "E4"], ["F#3", "F#4"], ["A3", "A4"], ["B3", "B4"]].flatMap(([low, high], i) => [...stamp(DAYS[i]!.at, low!, -18, 3), { f: DAYS[i]!.at, s: "pluck", note: high!, db: -32 }]),
    ...stamp(T.reply, "D3", -13, 3), { f: T.reply, s: "glass", note: "F#5", db: -26 }, { f: T.reply + 3, s: "glass", note: "A5", db: -29 },
    ...paper(T.fold, 8, "B4", -26), ...paper(T.fold + 8, 6, "A4", -26), ...paper(T.fold + 14, 7, "F#4", -24),
    { f: T.brand + 1, s: "sheet", len: 14, db: -23 }, { f: T.brand + 14, s: "pat", note: "D4", db: -17 },
    ...paper(T.free, 14, "F#4", -22), ...paper(T.pay, 12, "A4", -22),
    ...stamp(T.mail, "D3", -14, 4), { f: T.mail, s: "glass", note: "D5", db: -29 },
    { f: T.shut2 + 1, s: "sheet", len: 11, db: -24 }, { f: T.shut2 + 11, s: "pat", note: "D3", db: -15 }, { f: T.shut2 + 11, s: "glass", note: "D5", db: -30 }, { f: T.shut2 + 13, s: "glass", note: "F#5", db: -33 },
  ],
};
