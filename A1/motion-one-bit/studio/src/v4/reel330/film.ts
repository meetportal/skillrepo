import { type Body, type Film, fit } from "../kits/one-bit";

/** Now, a correction. One sun goes round one small world; what it shows is a question of where it stands. */
const INK = "#1E2B72", CREAM = "#F4EAD3", WARM = "#F2812E";
const T = { great: 43, nobody: 73, witness: 111, line: 152, actually: 184, quite: 200, out: 229, main: 268, lunch: 300, invoices: 340, missing: 364, dark: 384, correction: 424, turn: 440, cold: 475, own: 518, warm: 549, steady: 586, pace: 617, reply: 643, start: 687, name: 720, pay: 760, works: 801, end: 836 };

const email = { id: "email", kind: "letter" as const, w: 860, h: 620, d: 90, print: { say: "Great|email.", size: 150, lead: 1.25 }, back: { say: "Re:", size: 260 } };
const main: Body = { id: "main", kind: "box", w: 600, h: 560, d: 280, x: -160, z: 240, print: { say: "Main|domain", size: 104, lead: 1.3 } };
const own: Body[] = [0, 1, 2].map((n) => ({ id: `own${n}`, kind: "box", w: 270, h: 480, d: 220, x: -320 + n * 320, z: 200, print: { say: "Own", size: 76, y: 290 } }));

export const film: Film = {
  id: "330-english-one-bit", frames: T.end, step: 3, cell: 8, law: "ordered", face: "chivo",
  scenes: [
    { // the light comes round the letter: great. It goes: nobody sees it.
      at: 0, ink: INK, ground: CREAM, floor: 1290, tilt: 20,
      light: [{ at: 0, az: 148, el: 26 }, { at: 0, len: 50, az: -38, el: 34, curve: "hand" }, { at: 66, len: 18, power: 0, amb: 0, curve: "even" }],
      bodies: [{ ...email, turn: -14 }],
    },
    { // a modest word and the shadow it throws
      at: T.witness, ink: INK, ground: CREAM, floor: 1270, tilt: 34, enter: { how: "density", len: 12 }, soft: 0,
      light: [{ at: 0, az: -32, el: 62 }, { at: T.actually, len: 30, az: 0, el: 8, curve: "hand" }],
      bodies: [{ id: "good", kind: "word", say: "quite good.", size: fit("quite good.", 920, "chivo"), crisp: true }],
    },
    { // everything in the shade of one block
      at: T.out - 4, ink: INK, ground: CREAM, floor: 1030, tilt: 32, enter: { how: "wipe", len: 12, angle: 0 },
      light: [{ at: 0, az: -146, el: 62 }, { at: T.lunch + 15, len: T.missing - T.lunch + 3, az: -150, el: 24, curve: "even" }, { at: T.missing + 6, len: 14, power: 0, amb: 0, curve: "even" }],
      bodies: [main, { id: "sent", kind: "letter", w: 250, h: 170, d: 40, x: 60, z: 340, move: [{ at: T.out + 4, len: 30, x: 340, z: 150, curve: "glide" }] }],
    },
    { // the correction: the same wall, lit from the other side
      at: T.dark, ink: CREAM, ground: INK, points: "light", floor: 2080, tilt: 0, ground_light: false,
      lamp: [{ at: T.dark, x: -1500, y: 1200, z: -520, power: 0 }, { at: T.dark, len: 15, power: 1, curve: "even" }, { at: T.turn, len: 27, x: 1500, curve: "hand" }],
      bodies: [{ id: "wall", kind: "relief", a: "SPAM|SPAM|SPAM|SPAM|SPAM|SPAM|SPAM|SPAM|SPAM", b: "INBOX", w: 1080, h: 2400, set: true, size: fit("SPAM", 930, "chivo"), sizeB: fit("INBOX", 930, "chivo"), lead: 1.24 }],
    },
    { // its own
      at: T.cold - 3, ink: CREAM, ground: INK, points: "light", floor: 1180, tilt: 32, ground_light: 0, enter: { how: "density", len: 12 },
      lamp: [{ at: 0, x: -700, y: 420, z: -900, reach: 1900 }, { at: T.cold, len: 74, x: -100, curve: "even" }],
      bodies: own.map((b, n) => ({ ...b, y: -660, move: [{ at: T.own - 9 + n * 6, len: 12, y: 0, curve: "soft" }] })),
    },
    { // warm
      at: T.warm, ink: WARM, ground: INK, points: "light", floor: 1180, tilt: 32, ground_light: 0.9,
      lamp: [{ at: 0, x: -100, y: 420, z: -900, reach: 420 }, { at: T.warm, len: 34, reach: 1000, curve: "even" }],
      bodies: own,
    },
    { // then steady
      at: T.steady - 2, ink: INK, ground: WARM, floor: 1180, tilt: 32, enter: { how: "density", len: 9 },
      light: [{ at: 0, az: -42, el: 27 }, { at: T.steady, len: 60, az: -25, curve: "even" }],
      bodies: [...own, ...[0, 1, 2].map((n): Body => ({ id: `go${n}`, kind: "letter", w: 230, h: 150, d: 40, x: -315 + n * 315, z: -40, from: T.steady + n * 12, move: [{ at: T.steady + n * 12, len: 40, z: -760, curve: "even" }] }))],
    },
    { // the other side of the same letter
      at: T.reply - 13, ink: INK, ground: CREAM, floor: 1290, tilt: 20, enter: { how: "density", len: 9 },
      light: [{ at: 0, az: -38, el: 34 }, { at: T.reply, len: 50, az: -20, el: 40, curve: "even" }],
      bodies: [{ ...email, turn: -14, pivot: "middle", move: [{ at: T.reply + 3, len: 21, turn: 168, curve: "hand" }] }],
    },
    { // the name in the morning
      at: T.start - 3, ink: INK, ground: CREAM, floor: 1120, tilt: 36, soft: 0.1, enter: { how: "density", len: 12 },
      light: [{ at: 0, az: 128, el: 13 }, { at: T.start, len: T.end - T.start, az: 212, curve: "even" }],
      bodies: [{ id: "name", kind: "word", say: "mailinfra.co", size: fit("mailinfra.co", 930, "chivo"), crisp: true }],
      fields: [{ w: 16, h: 16, at: T.works - 15, keys: [{ at: 0, from: 1, to: 1, x: 968, y: -40 }, { at: T.works - 15, len: 15, y: 724, curve: "fall" }] }],
    },
  ],
  texts: [
    { say: "Nobody sees it.", x: 90, y: 860, size: 88, at: 82, out: T.witness + 1, color: "ground", enter: "points", len: 5 },
    { say: "Subject line:", x: 75, y: 420, size: 84, at: 134, out: 184 },
    { say: "Invoices", x: 1000, y: 1196, size: 100, align: "r", at: T.lunch, out: T.dark, set: true },
    { say: "domains.", x: 540, y: 1290, size: 110, align: "c", at: T.own + 9, out: T.warm + 2 },
    { say: "Warmed up.", x: 75, y: 470, size: 110, at: T.warm + 3, out: T.steady - 1 },
    { say: "Steady pace.", x: 75, y: 470, size: 100, at: T.steady + 6, out: T.reply - 12 },
    { say: "Start free", x: 75, y: 600, size: 128, at: T.start, enter: "wipe" },
    { say: "Pay only when it works", x: 75, y: 740, size: 55, at: T.pay - 1, enter: "wipe" },
  ],
  rest_from: T.pay,
  bed: [
    { from: 0, to: 78, chord: ["D2", "A2", "F#3"], db: -39, fade: 12 }, { from: T.witness, to: T.missing + 14, chord: ["B1", "F#2", "D3"], db: -39, fade: 24 },
    { from: T.turn + 14, to: T.reply - 6, chord: ["G2", "D3", "B3"], db: -38, fade: 24 }, { from: T.reply - 6, to: T.end, chord: ["D2", "A2", "F#3", "D4"], db: -37, fade: 24 },
  ],
  sounds: [
    { f: 66, s: "sift", len: 18, db: -28 }, { f: 81, s: "thud", note: "D2", db: -18 },
    { f: T.actually, s: "stretch", note: "D3", to: "A2", len: 30, db: -30 },
    { f: T.out + 4, s: "drag", len: 20, db: -30, pan: .3 }, { f: T.out + 32, s: "land", note: "B2", db: -23, pan: .4 },
    { f: T.missing + 18, s: "deep", note: "B1", db: -17 }, { f: T.dark + 9, s: "switch", db: -20 },
    { f: T.turn, s: "sift", len: 27, db: -24 }, { f: T.turn + 20, s: "deep", note: "G2", db: -16 }, { f: T.turn + 20, s: "pluck", note: "B3", db: -22 },
    ...[0, 1, 2].map((n) => ({ f: T.steady + n * 12, s: "pluck", note: ["G3", "B3", "D4"][n], db: -23, pan: -.4 + n * .4 })),
    { f: T.reply + 6, s: "sheet", len: 16, db: -27 }, { f: T.reply + 22, s: "land", note: "D3", db: -19 }, { f: T.reply + 22, s: "pluck", note: "D4", db: -21 },
    { f: T.name, s: "deep", note: "D2", db: -21 }, { f: T.works, s: "tap", note: "D4", db: -15 }, { f: T.works, s: "glass", note: "A4", db: -25 },
  ],
};
