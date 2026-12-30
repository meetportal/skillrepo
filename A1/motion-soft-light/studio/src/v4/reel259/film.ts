import { Film, Light, LightKey, PowerKey, Word } from "../kits/soft-light/film";

const face = "newsreader", INK = "#171726";
/** Frames of the spoken words, from the waveform (tools/voice_onsets.py). */
export const T = {
  subah: 2, kal: 68, cold: 86, campaign: 95, company: 135, domain: 149, white: 153, aur: 188, reply: 204, nahi: 220, go: 246,
  apne: 294, alag: 306, domains: 322, shut: 346, roz: 364, open: 366, again: 474, yes: 542, aaya: 556, call: 581, set: 618, name: 651, free: 704, pay: 752, said: 802, end: 840,
};

// ---- one sun, three windows above each other; every line of type has a window of its own and is only there while light falls on it
const Y = [560, 830, 1100], H = 246, L = 142, DIR = 10, SLIT = 9, P = [T.apne, T.alag, T.domains], END = [T.name, T.free, T.pay];
const win = (i: number, keys: LightKey[], power: PowerKey[]): Light => ({ name: `sun${i}`, kind: "window", bounce: 0.1, keys: [{ at: 0, x: 556, y: Y[i]!, w: 950, h: H, dir: DIR, soft: 5, far: 26, k: 6800, long: 1.6 }, ...[...keys].sort((a, b) => a.at - b.at)], power: [...power].sort((a, b) => a.at - b.at) });
const three = (say: string, by: "blind" | "sun", at: number | number[], out: number, size: number, more: Partial<Word> = {}): Word[] =>
  say.split("/").map((q, i) => ({ say: q, in: Array.isArray(at) ? at[i]! : at, out, x: L, align: "l" as const, y: Y[i]! - 8, size, wght: 310, as: "ink" as const, color: INK, how: "light" as const, within: `${by}${i}`, ...more }));
const line = (i: number, say: string, at: number, out: number, size: number, more: Partial<Word> = {}): Word => ({ ...three("//".slice(0, i) + say, "sun", at, out, size, more)[i]! });
/** The week: every window opens in small steps, one a day. The first one has said its word when the next begins. */
const DAYS = [T.open - 5, T.open + 36, T.open + 53].map((a, i) => [0, 1, 2, 3, 4].map((n) => a + n * (i ? 6 : 8)));
const week = (i: number) => DAYS[i]!.map((at, n): LightKey => ({ at, h: SLIT + (H - SLIT) * ((n + 1) / 5), k: 3700 + n * 80, len: 7, curve: "soft" }));
/** The two pictures of the answer are seen from nearer, both from the same place. */
const near = { x: 523, y: 912, zoom: 1.18 }, far = { x: 540, y: 960, zoom: 1 };

export const film: Film = {
  id: "259-hinglish-soft-light", frames: T.end, rest_from: T.pay, face,
  lens: [{ at: 0, ...far }, { at: T.aur - 15, ...near, curve: "cut" }, { at: T.go + 44, ...far, curve: "cut" }, { at: T.yes - 3, ...near, zoom: 1.13, curve: "cut" }, { at: T.yes - 2, zoom: 1.18, len: 90, curve: "glide" }, { at: T.set + 2, ...far, len: 26 }, { at: T.said - 4, x: 565, y: 690, zoom: 1.06, len: 23 }],
  room: [
    { at: 0, wall: "#C6B8A2", face: "#FFF8EA", ink: INK, dark: "#5F7196", ambient: 0.14, eye: 1.1 },
    { at: T.white, eye: 17, len: 18, curve: "fall" }, { at: T.aur - 14, eye: 1.55, ambient: 0.095, len: 18 },
    { at: T.go, ambient: 0.05, eye: 1.2, dark: "#3D4E86", len: 34 },
    { at: T.shut, ambient: 0.02, len: 16 }, { at: T.open + 40, ambient: 0.07, dark: "#5A5C80", len: 50 },
    { at: T.again - 6, ambient: 0.13, dark: "#7A6C74", eye: 1.45, len: 30 },
    { at: T.yes - 10, ambient: 0.05, eye: 1.3, len: 24 }, { at: T.name - 14, ambient: 0.1, eye: 1.4, len: 30 }, { at: T.free, ambient: 0.17, dark: "#96705A", len: 110 }, { at: T.said, eye: 1.62, len: 26 },
  ],
  lights: [
    ...[0, 1, 2].map((i): Light => ({
      ...win(i, [
        { at: 0, tilt: 0.4, x: 480, curve: "cut", len: 1 }, { at: 1, tilt: 0.6, x: 556, len: 44, curve: "glide" },
        { at: T.kal - 8, tilt: 0, len: 9 }, { at: [T.cold - 3, T.company - 2, T.domain - 2][i]!, tilt: 1, len: 9, curve: "soft" },
      ], [{ at: 0, to: 0.8, how: "cut" }, { at: T.company, to: 1, how: "dimmer", len: 6 }, { at: T.aur - 14, to: 0, how: "dimmer", len: 12 }]),
      name: `blind${i}`, slats: 6,
    })),
    ...[0, 1, 2].map((i) => win(i, [
      ...(i === 1 ? [{ at: 1, y: 877, h: 266, curve: "cut" as const }, { at: T.go, x: 1516, y: 877 + 170, dir: DIR + 2, k: 3600, len: 44, curve: "fall" as const }] : []),
      { at: 289, dir: DIR, x: [170, 1000, 180][i]!, w: [600, 480, 910][i]!, h: [214, 208, 246][i]!, y: [560, 856, 1108][i]!, curve: "cut", k: 3700 }, { at: P[i]! - 4, x: [390, 786, 546][i]!, len: 24, curve: "glide" },
      { at: T.shut, h: SLIT, x: 556, y: Y[i]!, w: 950, len: 14 }, ...week(i),
      // the second morning: everything closes for a moment and opens in gold
      { at: T.again - 13, h: SLIT, len: 9 }, { at: T.again - 4, k: 2900, curve: "cut" }, { at: T.again - 3, h: H, len: 14, curve: "glide" },
      { at: T.yes - 11, h: SLIT, len: 9 }, ...(i === 2 ? [{ at: T.yes + 6, y: Y[2]! + 46, curve: "cut" as const }, { at: T.set, y: Y[2]!, len: 14 }] : []), ...(i === 1 ? [] : [{ at: (i ? T.call : T.yes) - 3, h: H, len: 13, curve: "glide" as const }, { at: T.set, h: SLIT, len: 14 }]),
      ...(i === 0 ? [{ at: T.set + 14, w: 740, x: 451, curve: "cut" as const }] : []), { at: END[i]! - 5, h: H, len: 18, curve: "glide" }, ...(i === 0 ? [{ at: T.free - 5, w: 950, x: 556, len: 18 }] : []),
      // said; only the name stays in the light
      ...(i ? [{ at: T.said + (2 - i) * 4, h: SLIT, len: 13 }] : [{ at: T.said + 2, h: 430, y: Y[0]! - 6, len: 20 }]),
      { at: T.name, dir: DIR + 2.5, len: 190, curve: "even" }, { at: T.name, k: 2980, len: 190 },
    ], [
      ...(i ? [{ at: T.said + 12, to: 0, how: "dimmer" as const, len: 10 }] : []),
      ...(i === 1 ? [{ at: T.aur - 12, to: 0.9, how: "dimmer" as const, len: 16 }, { at: T.go + 26, to: 0, how: "dimmer" as const, len: 16 }] : []),
      { at: P[i]! - 4, to: 1, how: "dimmer", len: 11 },
      ...(i === 1 ? [] : [{ at: T.yes - 3, to: i ? 0 : 0.66, how: "dimmer" as const, len: i ? 6 : 16 }, ...(i ? [{ at: T.call - 4, to: 0.66, how: "dimmer" as const, len: 8 }] : []), { at: T.set + 6, to: 1, how: "dimmer" as const, len: 20 }]),
    ])),
  ],
  words: [
    ...three("Subah/ke saat/baje.", "blind", -20, T.kal + 2, 236, { wght: 350 }),
    { ...three("Cold campaign", "blind", T.cold - 4, T.aur - 15, 126)[0]! },
    ...three("/Company/domain se.", "blind", T.kal + 4, T.aur - 15, 180).slice(1),
    line(0, "Reply", T.aur - 10, T.go + 34, 270, { within: undefined, color: "#2D3148", how: "fade", go: "fade" }),
    { say: "nahi.", in: T.nahi - 5, out: T.go + 44, x: L - 8, align: "l", y: 872, size: 290, wght: 460, as: "shade", by: "sun1", lift: 15, how: "focus", go: "light", loose: true, moves: [{ at: T.go, dx: 960, dy: 170, len: 44, curve: "fall" }] },
    ...three("Apne/alag/domains.", "sun", 290, T.shut + 14, 214).map((w, i) => ({ ...w, x: [L, 602, L][i]!, y: [556, 856, 1094][i]!, in: P[i]! - 4 })),
    ...three("Warm-up./Roz thoda/thoda.", "sun", T.shut + 15, T.again - 4, 186),
    ...three("Subah/ke saat/baje.", "sun", T.again - 3, T.yes - 3, 236, { wght: 350 }),
    line(0, "Reply", T.yes - 2, T.set + 14, 270),
    { say: "aaya.", in: T.aaya - 9, out: T.set + 8, x: L + 2, align: "l", y: 854, size: 320, wght: 460, as: "cast", by: "sun1", how: "focus", go: "fade" },
    line(2, "Kab call karein?", T.call - 3, T.set + 14, 112, { wght: 340, y: Y[2]! + 38 }),
    line(0, "Mailinfra.co", T.name - 5, T.end, 164, { wght: 350, hide: [9, 10, 11] }),
    line(0, "Mailinfra.co", T.free - 4, T.end, 164, { wght: 350, hide: [0, 1, 2, 3, 4, 5, 6, 7, 8], how: "fade", last: T.free }),
    line(1, "Free mein start karo.", T.free - 5, T.said + 18, 78, { wght: 350 }),
    line(2, "Paise tab, jab kaam kare.", T.pay - 5, T.said + 14, 78, { wght: 350 }),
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
    { f: T.shut, s: "drag", len: 14, db: -31 }, { f: T.kal - 8, s: "drag", len: 9, db: -31 }, { f: T.domain, s: "click", db: -22 }, { f: T.again - 13, s: "drag", len: 9, db: -33 },
    ...[...new Set(DAYS.flat())].sort((a, b) => a - b).map((f, n) => ({ f, s: "pluck", note: ["D3", "F3", "G3", "A3", "C4", "F3", "G3", "A3", "C4", "D4", "F4", "G4"][n]!, db: -31 + (n % 5) * 0.4 })),
    { f: T.again, s: "pluck", note: "D4", db: -28 }, { f: T.again + 10, s: "pluck", note: "A4", db: -30 },
    { f: T.yes, s: "tap", note: "D4", db: -26 }, { f: T.aaya, s: "glass", note: "F#5", db: -27 }, { f: T.call, s: "tap", note: "A3", db: -27 },
    { f: T.set, s: "drag", len: 16, db: -31 },
    { f: T.name - 5, s: "tap", note: "D3", db: -24 }, { f: T.free - 4, s: "tap", note: "F#3", db: -25 }, { f: T.pay - 4, s: "tap", note: "A3", db: -25 }, { f: T.said, s: "drag", len: 13, db: -33 }, { f: T.said + 6, s: "glass", note: "D5", db: -29 },
  ],
};
