import { beatSounds, Film, Orb, Pile } from "../kits/soft-orb/film";

const BROWN = "#3A1E17", MILK = "#FFEBD8";
/** frames; the voice stands on the beats: 38, 70, 102, then 390 + 32 n */
export const T = {
  healthy: 38, boring: 70, perfect: 102, invoice: 120, pile: [156, 177, 194, 207, 218, 227, 235, 242], dull: 244, arrived: 326,
  off: 372, up: 388, sent: 403, own: 410, land: [440, 449, 458], slowly: 484, alone: 510, again: 582, except: 632, re: [646, 655, 663], light: 676, free: 688, name: 731, pay: 763, last: 808, end: 840,
};
const COLORS: Orb["colors"] = ["#FFD88E", "#FF9F7A", "#D64D6E"], ASH = "#6B4B41";
const main: Orb = {
  name: "main", colors: COLORS, ash: ASH, foot: true, group: "drop", stick: 90, turn: 0.02,
  keys: [
    { at: 0, x: 770, y: 1010, r: 470, mood: "calm" },
    { at: T.healthy - 6, x: 300, y: 1230, r: 400, curve: "glide", len: 18 },
    { at: T.boring - 6, x: 540, y: 860, r: 490, curve: "glide", len: 18 },
    { at: T.perfect - 6, y: 1180, r: 300, curve: "glide", len: 18 },
    { at: T.pile[1]!, mood: "strained", dull: 0.1, len: 50 },
    { at: T.dull, mood: "out", power: 0.34, dull: 0.9, len: 30 },
    { at: 276, squash: 0.06, len: 84, curve: "even" },
    { at: T.off + 6, mood: "calm", power: 1.1, squash: 0, len: 26 },
    { at: T.own - 4, x: 180, y: 1450, r: 385, power: 1, curve: "hand", len: 30 },
    { at: T.alone, x: 540, y: 880, r: 270, len: 28 },
    { at: T.again - 7, y: 850, r: 520, len: 16, curve: "glide" },
    { at: T.except - 7, y: 760, r: 220, len: 18, curve: "glide" },
    { at: T.light, y: 860, r: 1150, len: 24 },
    { at: T.name - 20, y: 1720, r: 760, len: 15, curve: "soft" },
  ],
  pulse: [
    { from: 6, to: 150, every: 32, kind: "heart", amount: 0.045 },
    { from: 344, to: 350, every: 32, kind: "beat", amount: 0.035 },
    { from: 156, to: 240, every: [20, 13], kind: "beat", amount: 0.04, loose: 0.4 },
    { from: 390, to: 625, every: 32, kind: "heart", amount: 0.05 },
    { from: 742, to: 800, every: 32, kind: "heart", amount: 0.022 },
    { from: T.last, to: T.last + 24, every: 12, kind: "beat", amount: 0.022 },
  ],
  hops: T.re.map((at, i) => ({ at: at + 1, h: 40 + 22 * i, len: [7, 7, 11][i]! })),
};
const spots = [[300, 850], [590, 1020], [800, 1238]] as const;
const small = (n: number): Orb => ({
  name: `s${n}`, colors: COLORS, ash: ASH, group: "drop", stick: 90, turn: 0.25 * n + 0.1, in: T.own, out: T.alone + 26, foot: true,
  keys: [
    { at: 0, x: 540, y: 1180, r: 90, mood: "calm" },
    { at: T.own + n * 5, x: spots[n]![0], y: spots[n]![1], r: 104, power: 0.55, dull: 0.72, len: 30 },
    { at: T.slowly - 4 + n * 8, mood: "calm", power: 1.1, len: 18 },
    { at: T.alone - 6 + n * 3, y: -420, curve: "fall", len: 20 },
  ],
  pulse: [{ from: T.slowly + n * 8, to: 540, every: 32, kind: "heart", amount: 0.07 }],
});
const cold: Pile = { on: "main", say: ["invoice", ...T.pile.map(() => "cold email")], color: ["#FFD88E", ...T.pile.map(() => MILK)], at: [T.invoice, ...T.pile], size: 158, press: [0, ...T.pile.map(() => 0.088)], off: [T.sent, ...T.pile.map((_, i) => T.off + (T.pile.length - 1 - i) * 2)], hold: { at: 262, line: 0, others: 0.16, out: T.arrived, back: T.up, len: 14 }, mess: 0.9 };

export const film: Film = {
  id: "324-english-soft-orb", frames: T.end, rest_from: T.pay, face: "gabarito", wght: 600,
  ground: [{ at: 0, color: BROWN, type: MILK }],
  orbs: [small(0), small(1), small(2), main],
  rings: [{ of: "main", at: 550, len: 70, reach: 760, width: 110, amount: 0.34 }, { of: "main", at: T.again, len: 70, reach: 760, width: 110, amount: 0.34 }],
  words: [
    { say: "your domain", in: -20, out: 36, x: 540, y: 1010, size: 150, onOrb: BROWN },
    { say: "Healthy.", in: T.healthy, out: T.boring - 2, x: 540, y: 520, size: 236, step: 0.3 },
    { say: "Boring.", in: T.boring, out: T.perfect - 2, x: 540, y: 860, size: 290, step: 0.3, onOrb: BROWN },
    { say: "Perfect.", in: T.perfect, out: 148, x: 540, y: 520, size: 246, step: 0.3 },
    { say: "its own\ndomains", in: [434, 441, 460], out: T.alone + 2, x: 90, y: 434, size: 172, align: "l" },
    { say: "Boring\nagain.", in: [T.again, 598], out: 626, x: 540, y: 850, size: 318, lead: 0.86, onOrb: BROWN, step: 0.3 },
    { say: "Except for\nthe replies.", in: [T.except, 642, 646, 654], out: T.light + 2, x: 540, y: 1150, size: 150 },
    { say: "Start\nfree", in: [T.free, 701], out: T.end, x: 540, y: 800, size: 400, lead: 0.84, onOrb: BROWN, moves: [{ at: T.name - 21, s: 0.72, dy: -292, len: 16, curve: "glide" }] },
    { say: "You don’t pay\nuntil it works.", in: T.pay, out: T.end, x: 540, y: 1178, size: 106, color: BROWN },
    { say: "Re:", in: T.last, out: T.end, x: 905, y: 780, size: 96, color: "#FFD88E", how: "land", ride: "main" },
  ],
  piles: [
    cold,
    ...[0, 1, 2].map((n): Pile => ({ on: `s${n}`, say: "cold email", at: [T.land[n]!], size: 78, press: 0.05, color: MILK, mess: 0, from: 260 })),
    { on: "main", say: "Re:", at: T.re, size: 112, press: 0, mess: 1.6, color: MILK, from: 500, off: T.light + 2 },
    { on: "main", say: "Mailinfra.co", at: [T.name], size: 168, press: 0.02, mess: 0, color: MILK, from: 20 },
  ],
  grounds: [["brown", 0], ["light", T.light + 14]],
  bed: [
    { from: 0, to: 238, chord: ["D2", "A2", "F#3"], db: -36, fade: 24, fall: 8 }, { from: 380, to: 530, chord: ["D2", "A2", "E3", "F#3"], db: -36, fade: 30, fall: 20 },
    { from: 676, to: T.end, chord: ["D2", "A2", "D3", "F#3", "A3"], db: -33, fade: 30 },
  ],
  sounds: [
    ...beatSounds(main, -20, "D2"), ...[0, 1, 2].flatMap((n) => beatSounds(small(n), -30, "A3")),
    { f: T.invoice, s: "tap", note: "A4", db: -24 },
    ...T.pile.map((f, i) => ({ f, s: "felt", note: ["A2", "B2", "D3", "E3", "F#3", "A3", "B3", "C4"][i]!, db: -18 + i * 0.4 })),
    { f: T.dull, s: "droop", note: "A3", len: 34, db: -23 }, { f: T.arrived, s: "tick", note: "D3", db: -28 },
    { f: T.off + 9, s: "air", len: 26, db: -25 }, { f: T.up, s: "bloom", note: "D3", len: 14, db: -22 }, { f: T.sent, s: "pop", note: "A4", db: -25 },
    { f: 418, s: "drop", note: "A3", db: -24 }, { f: 424, s: "drop", note: "D4", db: -24 }, { f: 430, s: "drop", note: "F#4", db: -24 },
    ...T.land.map((f, i) => ({ f, s: "felt", note: ["A3", "D4", "F#4"][i]!, db: -24 })), { f: T.alone + 6, s: "air", len: 24, db: -29 },
    ...T.re.map((f, i) => ({ f, s: "pluck", note: ["D5", "F#5", "A5"][i]!, db: -22 })), { f: T.light, s: "bloom", note: "A2", len: 26, db: -21 },
    { f: T.name, s: "felt", note: "D3", db: -18 }, { f: T.last, s: "pluck", note: "D5", db: -21 },
  ],
};
