import { beatSounds, fill, Film, Orb, signOf, Word } from "../kits/soft-orb/film";

const face = "redhat", NAVY = "#15284A", MILK = "#FFF3D6", WINE = "#4A1020";
/** every frame of the film in one place */
export const T = { ask: 20, pile: [84, 100, 114, 126, 136, 145, 153], flat: 168, off: 196, sigh: 214, three: 262, day: 336, close: 428, end: 470 };
const COLORS: Orb["colors"] = ["#FFEFA6", "#FF8C42", "#CF2F55"];
const last: Word = { say: "Sleep well.", in: T.end, out: 570, x: 540, y: 800, size: 176, hide: [10] };
const stop = signOf({ face }, last);
const main: Orb = {
  name: "main", colors: COLORS, ash: "#5B5660", foot: true, group: "drop", stick: 90,
  keys: [
    { at: 0, x: 760, y: 980, r: 380, mood: "calm" },
    { at: 62, x: 540, y: 1180, r: 300, len: 22, curve: "glide" },
    { at: T.pile[1]!, mood: "strained", len: 50 },
    { at: T.flat, power: 0.5, dull: 0.6, flow: 0.03, len: 20 },
    { at: T.off, mood: "calm", len: 24 },
    { at: T.sigh + 20, y: 900, r: 250, mood: "asleep", len: 30 },
    { at: T.three, r: 170, mood: "calm", len: 24 },
    { at: T.day - 24, r: 250, len: 20 },
    { at: T.day, y: 860, r: fill(540, 860), len: 30 },
    { at: T.close, x: stop.x, y: stop.y, r: stop.r * 1.25, len: 30 },
  ],
  pulse: [
    { from: 2, to: 90, every: 30, kind: "heart", amount: 0.05 },
    { from: 90, to: 170, every: [22, 13], kind: "beat", amount: 0.05, loose: 0.4 },
    { from: T.sigh + 20, to: 420, every: 44, kind: "breath", amount: 0.06 },
    { from: T.end, to: 570, every: 30, kind: "heart", amount: 0.3 },
  ],
};
const small = (n: number): Orb => ({ name: `small${n}`, colors: COLORS, group: "drop", stick: 90, turn: 0.3 * n, in: T.three, out: T.day + 24, keys: [{ at: 0, x: 540, y: 900, r: 120 }, { at: T.three + 4 + n * 6, x: n ? 895 : 185, r: 96, len: 30 }, { at: T.day - 24, x: 540, r: 100, len: 20 }] });
const star: Orb = { name: "star", colors: ["#FFFFFF", "#FFEFA6", "#FFC06A"], in: 0, out: 74, keys: [{ at: 0, r: 30 }, { at: 62, r: 2, len: 12 }], orbit: { of: "main", a: 470, b: 120, period: 150, start: 150, tilt: -16 } };

/** Somebody cannot sleep: every part of the kit once, 19 seconds. Data only. */
export const film: Film = {
  id: "starter-soft-orb", frames: 570, rest_from: T.end, face,
  ground: [{ at: 0, color: NAVY, type: MILK }, { at: T.close, color: NAVY, type: MILK, how: "cut" }],
  orbs: [star, small(0), small(1), main],
  rings: [{ of: "main", at: 9, n: 2, every: 30, reach: 620 }, { of: "main", at: T.sigh + 30, n: 2, every: 44, len: 80, reach: 900, width: 130 }],
  words: [
    { say: "Still awake?", in: [4, T.ask], out: 66, x: 540, y: 560, size: 168, onOrb: NAVY },
    { say: "Breathe", in: T.sigh + 14, out: T.three - 2, x: 540, y: 460, size: 200, how: "out", go: "in" },
    { say: "slowly", in: T.three + 20, out: T.day - 6, x: 540, y: 560, size: 150, how: "rise", as: "lit" },
    { say: "good\nnight", in: T.day + 20, out: T.close + 2, x: 540, y: 800, size: 260, color: WINE, how: "focus" },
    { say: "round and round", in: T.three + 14, out: T.day - 6, size: 76, round: { of: "main", gap: 64, at: 180, under: true, spin: 6 } },
    last,
  ],
  piles: [{ on: "main", say: "one more thought", at: T.pile, size: 120, width: 820, press: 0.075, off: T.off }],
  grounds: [["night", 0], ["orb", T.day + 10], ["night", T.close + 20]],
  bed: [{ from: 0, to: 200, chord: ["D2", "A2", "F#3"], db: -36, fade: 30, fall: 10 }, { from: 210, to: 570, chord: ["D2", "A2", "E3", "F#3"], db: -35, fade: 40 }],
  sounds: [
    ...beatSounds(main), ...T.pile.map((f, i) => ({ f, s: "felt", note: ["D3", "E3", "F#3", "A3", "B3", "D4", "E4"][i]!, db: -22 + i * 0.5 })),
    { f: T.flat, s: "droop", note: "A3", len: 26, db: -26 }, { f: T.off, s: "air", len: 20, db: -28 }, { f: T.sigh + 14, s: "bloom", note: "D3", len: 20, db: -28 },
    { f: T.three + 12, s: "drop", note: "A4", db: -24 }, { f: T.three + 18, s: "drop", note: "D5", db: -24 }, { f: T.day, s: "bloom", note: "A3", len: 26, db: -25 }, { f: T.close + 27, s: "pluck", note: "D4", db: -23 },
  ],
};
