import { Film, Light, LightKey, PowerKey, Word } from "../kits/soft-light/film";

const face = "newsreader", INK = "#1B1B33";
/** Frames of the spoken words, from the waveform (tools/voice_onsets.py). */
export const T = {
  subah: 2, kal: 68, cold: 86, campaign: 95, company: 135, white: 150, aur: 188, reply: 204, nahi: 220, go: 246,
  apne: 294, alag: 306, domains: 322, shut: 346, roz: 364, open: 372, again: 474, yes: 542, aaya: 556, call: 581, set: 618, name: 651, free: 704, pay: 752, end: 840,
};

// ---- one sun, three windows above each other; every line of type has a window of its own
const Y = [560, 830, 1100], H = 246, L = 142, DIR = 10;
const win = (i: number, keys: LightKey[], power: PowerKey[]): Light => ({ name: `sun${i}`, kind: "window", bounce: 0.1, keys: [{ at: 0, x: 540, y: Y[i]!, w: 910, h: H, dir: DIR, soft: 5, far: 26, k: 6800, long: 1.6 }, ...keys], power });
const three = (say: string, at: number | number[], out: number, size: number, more: Partial<Word> = {}): Word[] =>
  say.split("/").map((s, i) => ({ say: s, in: Array.isArray(at) ? at[i]! : at, out, x: L, align: "l" as const, y: Y[i]!, size, wght: 300, as: "ink" as const, color: INK, how: "fade" as const, go: "fade" as const, ...more }));
/** A week: seven mornings, each lets in a little more. */
const DAYS = [0, 1, 2, 3, 4, 5, 6].map((n) => T.open + n * 13);
const week = DAYS.map((at, n): LightKey => ({ at, h: 14 + ((H - 14) * Math.pow((n + 1) / 7, 1.25)), k: 3700 + n * 60, len: 10, curve: "soft" }));

export const film: Film = {
  id: "259-hinglish-soft-light", frames: T.end, rest_from: T.pay, face,
  room: [
    { at: 0, wall: "#C6B8A2", face: "#FFF8EA", ink: INK, dark: "#5F7196", ambient: 0.14, eye: 1.1 },
    { at: T.white, eye: 14, len: 24, curve: "fall" }, { at: T.aur - 13, eye: 1.25, ambient: 0.17, len: 18 },
    { at: T.go, ambient: 0.05, eye: 1.2, dark: "#3D4E86", len: 34 },
    { at: T.shut, ambient: 0.012, len: 16 }, { at: T.open + 40, ambient: 0.07, dark: "#5A5C80", len: 50 },
    { at: T.again - 6, ambient: 0.13, dark: "#7A6C74", eye: 1.45, len: 30 },
    { at: T.yes - 10, ambient: 0.05, eye: 1.3, len: 24 }, { at: T.name - 14, ambient: 0.1, eye: 1.4, len: 30 }, { at: T.free, ambient: 0.17, dark: "#80746F", len: 110 },
  ],
  lights: [
    ...[0, 1, 2].map((i): Light => ({
      ...win(i, [{ at: 0, tilt: 0.12, x: 470, curve: "cut" as const, len: 1 }, { at: 1, tilt: 0.52, x: 540, len: 46, curve: "glide" }, { at: T.company, tilt: 1, len: 7, curve: "soft" }], [{ at: 0, to: 0.75, how: "cut" }, { at: T.company, to: 1, how: "dimmer", len: 6 }, { at: T.aur - 14, to: 0, how: "dimmer", len: 14 }]),
      name: `blind${i}`, slats: 6,
    })),
    ...[0, 1, 2].map((i) => win(i, [
      ...(i === 1 ? [{ at: T.go, x: 1500, y: Y[1]! + 170, dir: DIR + 2, k: 3600, len: 44, curve: "fall" as const }, { at: 292, x: 540, y: Y[1]!, dir: DIR, len: 1, curve: "cut" as const }] : []),
      { at: 292, x: [170, 1000, 180][i]!, w: [620, 460, 910][i]!, h: 208, y: [560, 856, 1100][i]!, curve: "cut", k: 3700 }, { at: [T.apne, T.alag, T.domains][i]! - 3, x: [400, 780, 540][i]!, len: 26, curve: "glide" },
      { at: T.shut, h: 14, x: 540, y: Y[i]!, w: 910, len: 16 }, ...week, { at: T.again - 4, k: 2900, len: 30 },
      { at: i === 1 ? T.aaya + 30 : T.set, h: 14, len: 16 },
      { at: [T.name - 5, T.free - 4, T.pay - 4][i]!, h: H, len: 18, curve: "glide" },
      { at: T.name, dir: DIR + 2.5, len: 190, curve: "even" }, { at: T.name, k: 3150, len: 190 },
    ], [
      ...(i === 1 ? [{ at: T.aur - 12, to: 0.8, how: "dimmer" as const, len: 20 }, { at: T.go + 26, to: 0, how: "dimmer" as const, len: 18 }] : []),
      { at: [T.apne, T.alag, T.domains][i]! - 3, to: 1, how: "dimmer", len: 14 },
      ...(i === 0 ? [{ at: T.yes - 12, to: 0.62, how: "dimmer" as const, len: 20 }, { at: T.set + 6, to: 1, how: "dimmer" as const, len: 20 }] : []),
      ...(i === 2 ? [{ at: T.yes - 14, to: 0, how: "dimmer" as const, len: 14 }, { at: T.call - 3, to: 0.8, how: "dimmer" as const, len: 14 }] : []),
    ])),
  ],
  words: [
    ...three("Subah/ke saat/baje.", -20, T.kal, 236),
    ...three("Cold/campaign", [T.cold, T.campaign], T.aur - 14, 208),
    { ...three("//company domain se.", T.company - 3, T.aur - 14, 94)[2]! },
    { ...three("Reply", T.reply - 2, 286, 270)[0]!, out: T.go + 34 },
    { say: "nahi.", in: T.nahi - 4, out: T.go + 44, x: L - 8, align: "l", y: 836, size: 290, wght: 420, as: "shade", by: "sun1", lift: 26, how: "focus", go: "light", loose: true, moves: [{ at: T.go, dx: 960, dy: 170, len: 44, curve: "fall" }] },
    ...three("Apne/alag/domains.", [T.apne, T.alag, T.domains], T.shut + 14, 224).map((w, i) => ({ ...w, x: [L, 602, L][i]!, y: [560, 856, 1100][i]! })),
    ...three("Roz/thoda/thoda.", T.roz, T.again - 2, 230),
    ...three("Subah/ke saat/baje.", T.again, T.yes - 4, 236),
    { ...three("Reply", T.yes - 5, T.set + 6, 270)[0]! },
    { say: "aaya.", in: T.aaya - 4, out: T.set + 6, x: L - 8, align: "l", y: 818, size: 320, wght: 460, as: "cast", by: "sun1", how: "focus", go: "fade" },
    { ...three("//Kab call karein?", T.call, T.set + 6, 112)[2]! },
    { ...three("Mailinfra", T.name - 4, T.end, 214)[0]! },
    { ...three("/Free mein start karo\nmailinfra.co", T.free - 3, T.end, 86)[1]!, y: 806, lead: 1.12 },
    { ...three("//Paise tab, jab kaam kare.", T.pay - 3, T.end, 78)[2]! },
  ],
  grounds: [["wall", 0]],
  // One small figure, D A: it stays open on the first morning and is answered on the second
  bed: [
    { from: 0, to: T.white + 14, chord: ["D2", "A2", "C3"], db: -38, fade: 24, fall: 12 },
    { from: T.apne - 14, to: T.again, chord: ["Bb1", "F2", "D3"], db: -39, fade: 40, fall: 30 },
    { from: T.again - 8, to: T.end, chord: ["D2", "A2", "F#3"], db: -36, fade: 36, fall: 30 },
  ],
  sounds: [
    { f: 1, s: "pluck", note: "D4", db: -28 }, { f: 11, s: "pluck", note: "A4", db: -30 },
    { f: T.cold, s: "tick", note: "D4", db: -29 }, { f: T.campaign, s: "tick", note: "F4", db: -29 },
    { f: T.company, s: "click", db: -19 }, { f: T.company + 1, s: "air", len: 38, db: -26 }, { f: T.aur - 14, s: "thud", note: "D2", db: -20 },
    { f: T.nahi, s: "tap", note: "A2", db: -24 }, { f: T.go, s: "air", len: 36, db: -33 },
    { f: T.apne, s: "tap", note: "F3", db: -25, pan: -0.3 }, { f: T.alag, s: "tap", note: "A3", db: -25, pan: 0.4 }, { f: T.domains, s: "tap", note: "D4", db: -25 },
    { f: T.shut, s: "drag", len: 14, db: -31 },
    ...DAYS.map((f, n) => ({ f, s: "pluck", note: ["D3", "F3", "G3", "A3", "C4", "D4", "F4"][n]!, db: -30 + n * 0.5 })),
    { f: T.again, s: "pluck", note: "D4", db: -28 }, { f: T.again + 10, s: "pluck", note: "A4", db: -30 },
    { f: T.yes, s: "tap", note: "D4", db: -26 }, { f: T.aaya, s: "glass", note: "F#5", db: -27 }, { f: T.call, s: "tap", note: "A3", db: -27 },
    { f: T.set, s: "drag", len: 16, db: -31 },
    { f: T.name - 5, s: "tap", note: "D3", db: -24 }, { f: T.free - 4, s: "tap", note: "F#3", db: -25 }, { f: T.pay - 4, s: "tap", note: "A3", db: -25 }, { f: 812, s: "glass", note: "D5", db: -31 },
  ],
};
