import { Film, Fold, Hit, P2, Say, fit, slab } from "../kits/one-sheet";

/** Lala ji ka khaata. One slip, folded three times to an eighth of itself. Seen from one side it opens to its inside, the demand;
 *  from the other it opens to the page of the khaata. How far it is open is how much is asked. One form for the whole film. */
const W = 800, H = 1200, CW = W / 2, RH = H / 4, C: P2 = [CW / 2, RH / 2];
export const T = {
  knock: 57, day: 101, ask: 131, ask2: 140, mana: 190, shut: 213, spam: 236, list: 276, no: 318, think: 356, alag: 380, alag2: 416,
  small: 446, one: 466, s1: 484, two: 498, s2: 520, s3: 529, four: 535, s4: 552, s5: 559, s6: 566, near: 572, reply: 609, far: 632,
  fold: 650, brand: 667, open: 706, mail: 764, last: 816, end: 840,
};
const JAMUN = "#43163F", PAPER = "#FBF0E4", HALDI = "#E9A92E", RANI = "#C2185B";
const cell = (col: number, row: number): P2 => [col * CW + CW / 2, row * RH + RH / 2];
const FONT = "literata", WG = 660, st = { font: FONT, wght: WG };

const folds: Fold[] = [
  { name: "low", line: [[0, 2 * RH], [W, 2 * RH]], side: [CW, H], dir: "under" },
  { name: "mid", line: [[0, RH], [W, RH]], side: [CW, 1.5 * RH], dir: "under" },
  { name: "leaf", line: [[CW, 0], [CW, RH]], side: [W, RH / 2], dir: "under" },
];
/** The three folds one after the other; `l` are their lengths. */
const open = (at: number, l: [number, number, number], gap = 0) => [
  { at, fold: "leaf", to: 0, len: l[0], flat: true }, { at: at + l[0] + gap, fold: "mid", to: 0, len: l[1], flat: true }, { at: at + l[0] + l[1] + 2 * gap, fold: "low", to: 0, len: l[2] },
];
const close = (at: number, l: [number, number, number]) => [
  { at, fold: "low", to: 1, len: l[0], flat: true }, { at: at + l[0], fold: "mid", to: 1, len: l[1], flat: true }, { at: at + l[0] + l[1], fold: "leaf", to: 1, len: l[2] },
];
const CLOSED = { on: C, s: 2.1, y: 810 }, FULL = { on: [CW, H / 2] as P2, s: 0.92, y: 784 };

/** two lines on a cover: the second one always stands in the same place */
const cover = (a: string, b: string, col: number, o: Partial<Say>): Say[] => [a, b].map((say, i) => {
  const x = col * CW + 34, y = i ? 246 : 158, size = i ? 68 : fit(a, 332, 116, st);
  return o.rot === 180 ? { say, size, align: "l", ...o, x: (2 * col + 1) * CW - x, y: RH - y } : { say, size, align: "l", ...o, x, y };
});
/** a row over the whole width of the sheet, on the inside */
const row = (say: string, n: number, o: Partial<Say>, max = 250): Say => { const size = fit(say, W - 88, max, st); return { say, x: 44, y: n * RH + RH / 2 + size * 0.3, size, align: "l", side: "back", over: true, ...o }; };

/** the page of the khaata: six times a little, and one empty field */
const days: [number, number, number, number, number, number][] = [
  [T.s1, 1, 0, -4, 4, 6], [T.s2, 0, 1, 3, -6, -4], [T.s3, 1, 1, -2, 6, 4], [T.s4, 0, 2, -5, 4, 0], [T.s5, 1, 2, 2, -8, 6], [T.s6, 0, 3, 4, 2, -4],
];
export const DAYS: Hit[] = days.map(([at, c, r, rot, dx, dy]) => ({ at, x: cell(c, r)[0] + dx, y: cell(c, r)[1] + dy, rot }));
export const MANA: Hit[] = [{ at: T.mana, x: W - (cell(1, 3)[0] - 8), y: cell(1, 3)[1], rot: 6, hold: 5 }];
export const REPLY: Hit[] = [{ at: T.reply, x: cell(1, 3)[0], y: cell(1, 3)[1], rot: -5, hold: 5 }];
export const MAIL: Hit[] = [{ at: T.mail, x: CW, y: 3 * RH + RH / 2 - 6, rot: 0, hold: 5 }];

/** a panel on its way and its landing */
const paper = (at: number, len: number, note: string, db = -24, end = "crease") => [{ f: at + 1, s: "sheet", len: Math.max(7, len - 2), db: db - 2 }, { f: at + len - 2, s: end, note, db }];
const stamp = (at: number, note: string, db: number, hold: number) => [{ f: at, s: "stamp", note, db }, { f: at + hold, s: "ink", db: -30 }];
const PAY = fit("mein start karo.", W - 88, 120, st);

export const film: Film = {
  id: "253-hinglish-one-sheet",
  frames: T.end,
  look: { ground: HALDI, paper: PAPER, back: JAMUN, ink: JAMUN, onBack: PAPER, spot: RANI, font: FONT, wght: WG, tool: "#A9641C", toolDark: "#6E3C12" },
  sheet: { w: W, h: H },
  forms: { slip: folds },
  acts: [{ at: 0, form: "slip" }],
  moves: [
    { at: 0, fold: ["low", "mid"], to: 1, curve: "cut", flat: true }, { at: 0, fold: "leaf", to: 1, curve: "cut" },
    { at: T.day, fold: "leaf", to: 0, len: 14, flat: true },
    { at: T.ask, fold: "mid", to: 0, len: 9, flat: true }, { at: T.ask2, fold: "low", to: 0, len: 14 },
    ...close(T.shut, [11, 8, 8]),
    ...open(T.list, [8, 8, 11]),
    ...close(T.no, [6, 5, 5]),
    { at: T.think, fold: "leaf", to: 0.86, len: 8, flat: true }, { at: T.think + 10, fold: "leaf", to: 1, len: 7 },
    { at: T.one, fold: "leaf", to: 0, len: 13, flat: true }, { at: T.two, fold: "mid", to: 0, len: 15, flat: true }, { at: T.four, fold: "low", to: 0, len: 16 },
    ...close(T.fold, [9, 7, 7]),
    ...open(T.open, [8, 8, 13]),
  ],
  poses: [
    { at: 0, x: 540, ...CLOSED, turn: 180, lift: 300, rot: 7, tip: 8 },
    { at: 0, lift: 0, rot: 0, tip: 0, len: 13 },
    { at: T.day - 2, on: [CW, RH / 2], s: 1.12, len: 18 },
    { at: T.ask, ...FULL, len: 24 },
    { at: T.shut + 10, ...CLOSED, len: 20 },
    { at: T.spam, turn: 360, len: 17 },
    { at: T.list - 3, ...FULL, len: 15 },
    { at: T.no + 5, ...CLOSED, len: 15 },
    { at: T.alag, tip: 180, len: 17 },
    { at: T.alag2, tip: 360, len: 17 },
    { at: T.small, s: 0.92, y: 784, len: 20 },
    { at: T.one, on: [CW, RH / 2], len: 15 },
    { at: T.two, on: [CW, RH], len: 17 },
    { at: T.four, on: [CW, H / 2], len: 20 },
    { at: T.fold + 11, ...CLOSED, len: 17 },
    { at: T.brand, turn: 540, len: 18 },
    { at: T.open - 3, ...FULL, len: 15 },
  ],
  lens: [
    { at: 0, v: [540, 820, 1] },
    { at: T.mana - 16, v: [540, 1118, 1.4], len: 20 },
    { at: T.shut, v: [540, 820, 1], len: 24 },
    { at: T.near, v: [724, 1198, 2.35], len: 30, curve: "hand" },
    { at: T.far, v: [540, 820, 1], len: 20 },
  ],
  says: [
    ...cover("Lala ji", "ka khaata.", 1, { out: 270 }),
    { say: "Pehla din.", x: CW, y: 2 * RH - 198, size: 148, rot: 180, out: 200, over: true },
    row("Poora", 0, { out: 300 }), row("saamaan", 1, { out: 300 }), row("udhaar", 2, { out: 300 }), { ...row("do.", 3, { out: 300 }), size: 190, y: 3 * RH + 210 },
    { say: "Mana.", x: W - MANA[0]!.x, y: MANA[0]!.y + 29, size: 94, side: "back", how: "stamp", in: T.mana, out: 300, rot: -6, color: "ink", on: PAPER },
    ...cover("Spam filter", "ka khaata.", 0, { in: 60, out: T.alag2 - 14 }),
    { ...row("Poori", 1, { in: 240, out: 350 }), side: "front" }, { ...row("list.", 2, { in: 240, out: 350 }), side: "front" },
    ...cover("Alag", "khaata.", 1, { in: 340, out: 442, rot: 180 }),
    ...cover("Alag", "domain.", 0, { in: T.alag2 - 6 }),
    ...DAYS.map((d, i): Say => ({ say: "thoda", x: d.x, y: d.y + 24, size: 88, how: "stamp", in: d.at, rot: d.rot, ...(i ? {} : { out: 672 }) })),
    { say: "Reply.", x: REPLY[0]!.x, y: REPLY[0]!.y + 31, size: 98, how: "stamp", in: T.reply, rot: -5, color: "paper", on: RANI },
    ...cover("Mailinfra", "ka khaata.", 1, { in: 679 }),
    { ...row("Free", 0, { in: 320 }, 262), y: 236 },
    ...["mein start karo.", "Paise tab,", "jab kaam kare."].map((say, i): Say => ({ say, x: 44, y: [RH + 118, 2 * RH + 112, 2 * RH + 226][i]!, size: PAY, align: "l", side: "back", in: 320, over: true })),
    { say: "mailinfra.co", x: CW, y: MAIL[0]!.y + 34, size: 107, side: "back", how: "stamp", in: T.mail, color: "ink", on: PAPER, over: true },
  ],
  marks: [
    { kind: "path", d: slab(W - MANA[0]!.x, MANA[0]!.y, 352, 176, -6), side: "back", how: "stamp", in: T.mana, out: 300, wear: 0.4, color: "paper" },
    ...DAYS.map((d, i) => ({ kind: "path" as const, d: slab(d.x, d.y, 316, 160, d.rot, { line: 7, r: 20 }), how: "stamp" as const, in: d.at, ...(i ? {} : { out: 672 }) })),
    { kind: "path", d: slab(REPLY[0]!.x, REPLY[0]!.y, 340, 176, -5), how: "stamp", in: T.reply, wear: 0.4, color: "spot" },
    { kind: "path", d: slab(CW, MAIL[0]!.y, 712, 200), side: "back", how: "stamp", in: T.mail, wear: 0.3, color: "paper" },
  ],
  rest_from: T.mail,
  grounds: [[HALDI, 0]],
  bed: [
    { from: 0, to: 186, chord: ["D2", "A2", "E3"], db: -36, fade: 24, fall: 10 },
    { from: 232, to: 326, chord: ["B1", "F#2", "D3"], db: -36, fade: 20, fall: 8 },
    { from: 378, to: 596, chord: ["G2", "D3", "A3"], db: -36, fade: 30, fall: 20 },
    { from: 609, to: T.end, chord: ["D2", "A2", "F#3"], db: -35, fade: 8, fall: 24 },
  ],
  sounds: [
    { f: 10, s: "land", note: "D4", db: -20 },
    { f: T.knock + 5, s: "pat", note: "A3", db: -20 }, { f: T.knock + 15, s: "pat", note: "A3", db: -22 },
    ...paper(T.day, 14, "D4"), ...paper(T.ask, 9, "E4", -23), ...paper(T.ask2, 14, "A3", -18, "pat"),
    ...stamp(T.mana, "D2", -13, 5),
    ...paper(T.shut, 11, "A4", -26), ...paper(T.shut + 11, 8, "F#4", -26), ...paper(T.shut + 19, 8, "D4", -20, "pat"),
    { f: T.spam + 1, s: "sheet", len: 14, db: -25 }, { f: T.spam + 14, s: "land", note: "B3", db: -22 },
    ...paper(T.list, 8, "D4", -26), ...paper(T.list + 8, 8, "F#4", -25), ...paper(T.list + 16, 11, "B3", -22, "land"),
    { f: T.no + 6, s: "crease", note: "F#4", db: -28 }, { f: T.no + 1, s: "sheet", len: 12, db: -22 }, { f: T.no + 15, s: "pat", note: "B2", db: -12 },
    { f: T.think + 2, s: "sheet", len: 9, db: -29 }, { f: T.think + 16, s: "pat", note: "B3", db: -22 },
    { f: T.alag + 1, s: "sheet", len: 14, db: -24 }, { f: T.alag + 14, s: "land", note: "D4", db: -19 },
    { f: T.alag2 + 1, s: "sheet", len: 14, db: -24 }, { f: T.alag2 + 14, s: "land", note: "G4", db: -19 },
    ...paper(T.one, 13, "G4", -26), ...paper(T.two, 15, "A4", -26), ...paper(T.four, 16, "B4", -25),
    ...[["D3", "D4"], ["E3", "E4"], ["F#3", "F#4"], ["A3", "A4"], ["B3", "B4"], ["D4", "D5"]].flatMap(([low, high], i) => [...stamp(DAYS[i]!.at, low!, -19, 3), { f: DAYS[i]!.at, s: "pluck", note: high!, db: -33 }]),
    ...stamp(T.reply, "D3", -13, 5), { f: T.reply, s: "glass", note: "F#5", db: -26 }, { f: T.reply + 3, s: "glass", note: "A5", db: -29 },
    ...paper(T.fold, 9, "B4", -26), ...paper(T.fold + 9, 7, "A4", -26), ...paper(T.fold + 16, 7, "F#4", -24),
    { f: T.brand + 15, s: "pat", note: "D4", db: -17 },
    ...paper(T.open, 8, "D4", -26), ...paper(T.open + 8, 8, "F#4", -25), ...paper(T.open + 16, 13, "A3", -19, "pat"),
    ...stamp(T.mail, "D3", -14, 5), { f: T.mail, s: "glass", note: "D5", db: -29 },
    { f: T.last + 6, s: "pat", note: "D4", db: -22 }, { f: T.last + 6, s: "glass", note: "D5", db: -34 },
  ],
};
