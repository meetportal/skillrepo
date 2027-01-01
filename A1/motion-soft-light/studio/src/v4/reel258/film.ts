import { dotOf, Film, Light, Word } from "../kits/soft-light/film";

const face = "jost";
/** Frames of the spoken words, from the waveform (tools/voice_onsets.py). */
export const T = {
  wire: 64, up: 80, email: 90, billing: 136, support: 159, cold: 191, hold: 272, until: 307, off: 334,
  lights: 380, every: 409, own: 446, circuits: 493, each: 516, trips: 596, never: 640, brand: 702, wires: 733, pay: 776, end: 840,
};

// ---- the words that lamps belong to
const wire: Word = { say: "One wıre", in: 0, out: T.up + 6, x: 540, y: 700, size: 254, wght: 260, lift: 30, go: "grow" };
const row = (say: string, at: number, y: number, more: Partial<Word> = {}): Word => ({ say, in: at, out: T.off + 22, x: 92, align: "l", y, size: 156, wght: 300, lift: 22, level: "Billing", how: "grow", go: "light", ...more });
// the last load is the one that gets wires of its own: the same word rises to the middle and stays
const dead = { how: "fade" as const, go: "fade" as const, out: T.own - 4 };
const cold = row("Cold outreach", T.every - 6, 1154, { how: "fade", lift: 13, out: T.trips + 28, go: "grow", moves: [{ at: T.own - 14, dy: -344, len: 34 }] });
const brand: Word = { say: "Maılınfra", in: T.brand + 1, out: T.end, x: 540, y: 740, size: 218, wght: 290, lift: 26, how: "grow" };
const d0 = dotOf({ face }, wire, 5), m1 = dotOf({ face }, brand, 2), m2 = dotOf({ face }, brand, 4);

// ---- five lamps, each on its own wire; two of them end as the dots of the name
const X = [150, 345, 540, 735, 930], Y = [600, 562, 590, 554, 596], LIT = [T.each, T.each + 11, T.each + 22, T.each + 33, T.each + 44];
const own: Light[] = X.map((x, i) => {
  const to = i === 1 ? m1 : i === 3 ? m2 : null;
  return {
    name: `own${i}`, kind: "disc", cord: true, in: T.own, gain: 0.95,
    keys: [
      { at: 0, x, y: -120, z: 165, r: 25, k: 2750 },
      { at: T.own + i * 5, y: Y[i]!, len: 30, curve: "glide" },
      // the row makes room: what happens next happens somewhere else
      { at: T.trips + 22, y: Y[i]! - 250, len: 26 },
      ...(to ? [{ at: T.brand - 2 + (i === 3 ? 4 : 0), x: to.x, y: to.y, r: to.r * 1.5, z: 380, len: 26 }] : [{ at: T.brand - 6 + i, y: -140, len: 16, curve: "fall" as const }]),
    ],
    power: [{ at: LIT[i]!, to: 1, len: 30 }, ...(i === 2 ? [{ at: T.trips, to: 0, how: "trip" as const }] : []), { at: T.trips + 22, to: i === 2 ? 0 : 0.6, how: "dimmer" as const, len: 24 }, ...(to ? [{ at: T.brand, to: 0.68, how: "dimmer" as const, len: 24 }] : [{ at: T.brand - 10, to: 0, how: "dimmer" as const, len: 10 }])],
    swing: to ? { at: T.brand + 10 + i * 3, dx: 24, period: i === 1 ? 88 : 100, half: 90 } : { at: T.own + 20 + i * 5, dx: 9, period: 70, half: 26 },
  };
});

export const film: Film = {
  id: "258-english-soft-light", frames: T.end, rest_from: 764, face,
  room: [
    { at: 0, wall: "#6B3527", face: "#FFF0DA", dark: "#3A4A70", ambient: 0.035, eye: 1.9 },
    { at: T.off, ambient: 0.007, len: 16 },
    // the eye gets used to the dark
    { at: T.lights - 8, ambient: 0.085, eye: 2.4, len: 24 },
    { at: T.each, ambient: 0.06, eye: 1.9, len: 40 },
  ],
  lights: [
    {
      name: "one", kind: "disc", cord: true, out: T.own - 4,
      keys: [
        { at: 0, x: d0.x, y: d0.y, z: 400, r: d0.r * 1.5, k: 2850 },
        { at: T.up, x: 860, y: 450, r: 42, z: 400, len: 28 },
        // every new load pulls at the cord
        // every load pulls the lamp down a step; its light reaches the next word
        { at: T.billing - 5, y: 625, len: 32, curve: "sag" }, { at: T.support - 5, y: 790, len: 32, curve: "sag" }, { at: T.cold - 5, y: 975, len: 38, curve: "sag" },
        // it holds, and gives; it gives again
        { at: T.hold + 6, y: 992, len: 26, curve: "sag" }, { at: T.until, y: 1012, len: 26, curve: "sag" },
        // unseen, in the black, the cord springs back
        { at: T.off + 22, y: 440, len: 16 },
        { at: T.lights + 40, y: -160, len: 22, curve: "fall" },
      ],
      power: [
        { at: 0, to: 1, how: "cut" }, { at: T.billing, to: 0.84, how: "dimmer", len: 9 }, { at: T.support, to: 0.66, how: "dimmer", len: 9 }, { at: T.cold, to: 0.42, how: "dimmer", len: 11 },
        { at: T.until - 16, to: 0.42, how: "flicker" }, { at: T.until, to: 0.26, how: "led", len: 4 }, { at: T.until + 5, to: 0.4, how: "led", len: 5 }, { at: T.off, to: 0, len: 22 },
      ],
      swing: [{ at: 0, dx: 150, period: 64, half: 24 }, { at: T.billing, dx: 26, period: 66, half: 40 }, { at: T.support, dx: 34, period: 66, half: 40 }, { at: T.cold, dx: 60, period: 72, half: 26 }],
    },
    ...own,
    {
      // the first lamp again: Billing has kept its own wire
      name: "house", kind: "disc", cord: true, in: T.trips + 14,
      keys: [{ at: 0, x: 860, y: -200, z: 420, r: 42, k: 2850 }, { at: T.trips + 18, y: 826, len: 30, curve: "glide" }, { at: T.brand - 8, y: -160, len: 18, curve: "fall" }],
      power: [{ at: 0, to: 0.85, how: "cut" }, { at: T.brand - 8, to: 0, how: "dimmer", len: 14 }],
      swing: { at: T.trips + 34, dx: 14, period: 80, half: 30 },
    },
  ],
  words: [
    wire,
    { say: "for everything.", in: 0, out: T.up + 6, x: 540, y: 960, size: 122, wght: 300, lift: 22, go: "grow" },
    { say: "Your email.", in: T.email - 7, out: T.off + 22, x: 92, align: "l", y: 622, size: 120, wght: 300, lift: 26, how: "grow", go: "light" },
    row("Billing", T.billing, 806), row("Support", T.support, 980), row("Cold outreach", T.cold, 1154),
    row("Billing", T.every - 8, 806, dead), row("Support", T.every - 7, 980, dead),
    { say: "Lights out.", in: T.lights - 2, out: T.own - 8, x: 92, align: "l", y: 604, size: 166, wght: 290, lift: 26, how: "fade", go: "fade" },
    cold,
    { say: "on its own wires.", in: T.circuits - 6, out: T.trips - 10, x: 540, y: 1010, size: 103.5, lift: 11, how: "grow", go: "grow" },
    { say: "One trips.", in: T.trips - 10, out: T.trips + 28, x: 540, y: 1010, size: 103.5, lift: 11, how: "grow", go: "grow" },
    // Billing stands where it stood in the list, and is lit
    row("Billing", T.trips + 27, 806, { out: T.brand + 2, go: "grow" }), row("never noticed.", T.never + 18, 980, { out: T.brand + 2, go: "grow" }),
    brand,
    { say: "Start free at mailinfra.co", in: T.wires + 6, out: T.end, x: 540, y: 990, size: 72, wght: 330, lift: 14, how: "grow" },
    { say: "Only pay when it works.", in: T.pay - 12, out: T.end, x: 540, y: 1100, size: 72, wght: 330, lift: 14, how: "grow" },
  ],
  grounds: [["brick", 0]],
  bed: [
    { from: 0, to: T.off + 6, chord: ["A1", "E2", "C3"], db: -37, fade: 24, fall: 10 },
    { from: T.lights + 30, to: T.brand + 10, chord: ["F1", "C2", "A2"], db: -40, fade: 50, fall: 40 },
    { from: T.brand - 10, to: T.end, chord: ["C2", "G2", "E3"], db: -36, fade: 30 },
  ],
  sounds: [
    { f: 1, s: "tick", note: "A3", db: -30 }, { f: T.up, s: "air", len: 26, db: -33 },
    { f: T.billing, s: "tap", note: "A3", db: -23 }, { f: T.support, s: "tap", note: "G3", db: -23 }, { f: T.cold, s: "thud", note: "E2", db: -21 },
    { f: T.until - 16, s: "tick", note: "E4", db: -25 }, { f: T.until - 9, s: "tick", note: "E4", db: -22 },
    { f: T.until, s: "tick", note: "D4", db: -21 }, { f: T.until + 5, s: "tick", note: "E4", db: -25 },
    { f: T.off, s: "click", db: -18 }, { f: T.off + 1, s: "deep", note: "A1", db: -20 },
    ...LIT.map((f, i) => ({ f, s: "pluck", note: ["C4", "E4", "G4", "A4", "C5"][i]!, db: -28, pan: (i - 2) * 0.3 })),
    { f: T.trips, s: "click", db: -19 }, { f: T.trips + 36, s: "tap", note: "C3", db: -23 }, { f: T.brand, s: "air", len: 26, db: -33 }, { f: T.brand + 24, s: "tap", note: "C4", db: -24 }, { f: T.brand + 28, s: "tap", note: "G4", db: -25 },
    { f: T.pay - 12, s: "tick", note: "C4", db: -29 },
  ],
};
