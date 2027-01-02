import { type Body, type Film, fit } from "../kits/one-bit";

/** Now, a correction. One sun goes round one small world; what it shows is a question of where it stands. */
const INK = "#1E2B72", CREAM = "#F4EAD3", WARM = "#F2812E";
const T = { great: 43, nobody: 73, witness: 111, line: 152, actually: 184, quite: 200, out: 229, main: 268, lunch: 300, invoices: 340, sweep: 342, missing: 364, dark: 384, correction: 424, turn: 440, cold: 475, own: 518, warm: 549, steady: 586, pace: 617, grow: 624, cream: 639, reply: 643, fall: 678, start: 687, name: 720, pay: 760, works: 801, end: 836 };

const email = { id: "email", kind: "letter" as const, w: 860, h: 620, d: 90, print: { say: "Great|email.", size: 150, lead: 1.25 }, back: { say: "Re:", size: 260 } };
const main: Body = { id: "main", kind: "box", w: 720, h: 560, d: 280, x: -100, z: 240, print: { say: "Main|domain", size: 122, lead: 1.3 } };
const own = [0, 1, 2].map((n) => ({ id: `own${n}`, kind: "box" as const, w: 250, h: 430, d: 200, x: -330 + n * 330, z: 60 }));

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
      light: [{ at: 0, az: -70, el: 50 }, { at: T.witness, len: T.actually - T.witness, az: -48, curve: "even" }, { at: T.actually, len: 30, az: 0, el: 8, curve: "hand" }],
      bodies: [{ id: "good", kind: "word", say: "quite good.", size: fit("quite good.", 920, "chivo"), crisp: true }],
    },
    { // everything in the shade of one block
      at: T.out - 4, ink: INK, ground: CREAM, floor: 1030, tilt: 32, enter: { how: "wipe", len: 12, angle: 0 },
      light: [{ at: 0, az: -140, el: 64 }, { at: T.out, len: T.sweep - T.out, az: -150, curve: "even" }, { at: T.sweep, len: 27, az: -181, el: 21, curve: "hand" }, { at: T.missing + 8, len: 12, power: 0, amb: 0, curve: "even" }],
      bodies: [main, { id: "sent", kind: "letter", w: 190, h: 130, d: 36, x: 120, z: 340, move: [{ at: T.out + 4, len: 30, x: 372, z: 130, curve: "glide" }] }],
    },
    { // the correction: the same wall, lit from the other side
      at: T.dark, ink: CREAM, ground: INK, points: "light", floor: 2080, tilt: 0, ground_light: false,
      lamp: [{ at: T.dark, x: -1500, y: 1200, z: -520, power: 0 }, { at: T.dark, len: 15, power: 1, curve: "even" }, { at: T.turn, len: 27, x: 1500, curve: "hand" }],
      bodies: [{ id: "wall", kind: "relief", a: "SPAM|SPAM|SPAM|SPAM|SPAM|SPAM|SPAM|SPAM|SPAM", b: "INBOX", w: 1080, h: 2400, set: true, size: fit("SPAM", 930, "chivo"), sizeB: fit("INBOX", 930, "chivo"), lead: 1.24 }],
    },
    { // its own: three blocks, nothing falls on anything
      at: T.cold - 3, ink: CREAM, ground: INK, points: "light", floor: 1250, tilt: 28, ground_light: 0, enter: { how: "density", len: 9 },
      light: [{ at: 0, az: -35, el: 24 }, { at: T.cold, len: 74, az: -12, curve: "even" }],
      bodies: own.map((b, n) => ({ ...b, y: -620, move: [{ at: T.cold + 9 + n * 12, len: 12, y: 0, curve: "soft" as const }] })),
    },
    { // warm: it climbs
      at: T.warm, ink: WARM, ground: INK, points: "light", floor: 1250, tilt: 28, ground_light: 0,
      light: [{ at: 0, az: -12, el: 24 }],
      bodies: own.map((b, n) => ({ ...b, level: [{ at: 0, v: 0 }, { at: T.warm + n * 3, len: 30, v: 1 }] })),
    },
    { // then steady; the last letter comes up to us
      at: T.steady - 1, ink: INK, ground: WARM, floor: 1250, tilt: 28, enter: { how: "wipe", len: 9, angle: -90, soft: 0.3 },
      light: [{ at: 0, az: -42, el: 27 }, { at: T.steady, len: 50, az: -38, el: 34, curve: "even" }],
      bodies: [...own, ...[0, 2, 1].map((k, n): Body => ({ id: `go${n}`, kind: "letter", w: 240, h: 173, d: 25, x: -330 + k * 330, z: -50, from: T.steady + n * 9, move: [{ at: T.steady + n * 9, len: 20, z: -560, curve: "even" }, ...(k === 1 ? [{ at: T.grow, len: 15, x: 0, z: -84 - 420, s: 860 / 240, turn: -14, curve: "hand" as const }] : [{ at: T.grow, len: 15, z: -1100, curve: "fall" as const }])] }))],
    },
    { // the other side of the same letter; it falls over, and the name has stood behind it
      at: T.cream, ink: INK, ground: CREAM, floor: 1290, tilt: 24, soft: 0.1,
      light: [{ at: 0, az: -38, el: 34 }, { at: T.reply, len: 30, az: -24, curve: "even" }, { at: T.fall + 6, len: 24, az: 142, el: 9, curve: "hand" }, { at: T.fall + 30, len: 108, az: 205, curve: "glide" }],
      bodies: [
        { ...email, turn: -14, to: T.fall + 27, move: [{ at: T.reply + 3, len: 21, turn: 168, curve: "hand" }, { at: T.fall, len: 12, turn: 180, tip: -90, curve: "fall" }, { at: T.fall + 15, len: 12, y: -100, curve: "even" }] },
        { id: "name", kind: "word", say: "mailinfra.co", size: fit("mailinfra.co", 930, "chivo"), crisp: true, z: 300, from: T.fall },
      ],
      fields: [{ w: 16, h: 16, at: T.works - 15, keys: [{ at: 0, from: 1, to: 1, x: 952, y: -40 }, { at: T.works - 15, len: 15, y: 724, curve: "fall" }] }],
    },
  ],
  texts: [
    { say: "Nobody sees it.", x: 90, y: 860, size: 88, at: 82, out: T.witness + 1, color: "ground", enter: "points", len: 5 },
    { say: "Subject line:", x: 75, y: 420, size: 84, at: 134, out: 184 },
    { say: "Invoices", x: 95, y: 1290, size: 116, face: "chivo", at: T.lunch, out: T.dark, set: true },
    { say: "Own domains.", x: 75, y: 600, size: fit("Own domains.", 920, "chivo"), face: "chivo", at: T.own - 6, out: T.warm + 1 },
    { say: "Warmed up.", x: 75, y: 600, size: fit("Warmed up.", 920, "chivo"), face: "chivo", at: T.warm + 1, out: T.steady - 1 },
    { say: "Steady pace.", x: 75, y: 600, size: fit("Steady pace.", 920, "chivo"), face: "chivo", at: T.steady + 2, out: T.grow + 7 },
    { say: "Start free", x: 75, y: 600, size: 128, face: "chivo", at: T.start + 3, enter: "wipe" },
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
    ...[0, 1, 2].map((n) => ({ f: T.steady + n * 9, s: "pluck", note: ["G3", "B3", "D4"][n], db: -23, pan: -.4 + n * .4 })),
    { f: T.reply + 6, s: "sheet", len: 16, db: -27 }, { f: T.reply + 22, s: "land", note: "D3", db: -19 }, { f: T.reply + 22, s: "pluck", note: "D4", db: -21 },
    { f: T.fall + 12, s: "land", note: "D2", db: -14 }, { f: T.fall + 12, s: "deep", note: "D2", db: -18 }, { f: T.fall + 15, s: "sift", len: 15, db: -31 }, ...[0, 1, 2].map((n) => ({ f: T.cold + 15 + n * 12, s: "tom", note: ["G2", "B2", "D3"][n], db: -22, pan: -.4 + n * .4 })), { f: T.sweep, s: "sift", len: 24, db: -29 }, { f: T.cream, s: "sheet", len: 12, db: -27 }, { f: T.works, s: "tap", note: "D4", db: -15 }, { f: T.works, s: "glass", note: "A4", db: -25 },
  ],
};
