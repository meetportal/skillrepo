import { Film, sizeFor, widthOf } from "../kits/echo-type";

// 282, Now boarding. Everything through one gate; then a few short stacks, each leaving on time; the only crowd anybody wants is made of answers.
const SAND = "#EBDAB9", BLUE = "#14244F", ORANGE = "#D4440C";
const ROW = sizeFor("BOARDING", 940), P = 1.2 * ROW, GATE = 452, UP = -1920;
const NAME = sizeFor("MAILINFRA.CO", 940), LEFT = 70, HOME = 1240;
const MAIL = sizeFor("EMAIL", 440), STEP = 1.26 * MAIL, TAG = 0.5 * MAIL + 84, FOOT = [{ x: 290, y: 900 }, { x: 790, y: 1216 }, { x: 290, y: 1640 }], head = (i: number) => FOOT[i]!.y - TAG - 2 * STEP;
const gone = (at: number) => [{ row: 2, at, len: 24, y: -4200, curve: "fall" as const }];

export const film: Film = {
  id: "282-english-echo-type", frames: 836,
  look: { ground: SAND, ink: BLUE, accent: ORANGE, face: "block" },
  grounds: [{ at: 368, ground: BLUE, ink: SAND, accent: "#FF6A2B", from: GATE, len: 16 }, { at: 638, ground: SAND, ink: BLUE, accent: ORANGE, from: 620, len: 16 }],
  stacks: [
    // the crowd: every word pushes it one row further, until it is pressed flat against the one gate
    { id: "crowd", say: "CAMPAIGN", x: 540, y: GATE + 5.5 * P, size: ROW, rows: 26, step: 1.2, out: 262, read: [1, 2, 5], gate: { y: GATE, reach: 200, flat: 0.02 },
      keys: [{ at: 1, len: 10, y: GATE + 4.5 * P }, { at: 17, len: 10, y: GATE + 3.5 * P }, { at: 39, len: 16, y: GATE + 1.8 * P, curve: "glide" },
        { at: 64, len: 10, y: GATE + 0.9 * P }, { at: 90, len: 10, y: GATE + 0.5 * P, reach: 420 }, { at: 109, len: 12, reach: 800 }, { at: 133, len: 12, reach: 1100 }, { at: 170, len: 12, reach: 1700 }],
      change: [{ at: 42, say: "BOARDING", each: 1.5, len: 8 }, { at: 132, say: "DELAYED", row: { not: 0 }, from: 1, each: 2, len: 8 }],
      odd: [{ row: 0, at: 0, ink: "accent" }, { row: { not: 0 }, at: 206, each: 1.6, len: 16, x: 1300, curve: "fall" }, { row: 0, at: 240, hide: true }] },
    { id: "domain", say: "ONE DOMAIN", x: 540, y: 366, width: 560, rows: 0, step: 1.2, at: 98, out: 384, keys: [{ at: 102, len: 10, rows: 1 }, { at: 348, len: 9, size: sizeFor("ONE DOMAIN", 940), y: 352, curve: "glide" }] },
    // the one row that is us
    { id: "us", say: "SPAM.", x: 540, y: GATE, size: 210, rows: 1, at: 240, out: 600, ink: "accent",
      keys: [{ at: 240, len: 8, y: 1180, curve: "fall" }, { at: 274, len: 18, y: 820, size: sizeFor("COLD EMAIL", 940), curve: "glide" }, { at: 334, len: 18, y: GATE, curve: "glide" }, { at: 396, len: 14, y: 620 },
        { at: 431, len: 15, x: FOOT[0]!.x, y: head(0), size: MAIL, curve: "glide" }, { at: 484, len: 38, x: 540, y: UP + 860, size: 186, curve: "glide" }],
      odd: [{ row: 0, at: 239, len: 1, high: 0.05 }, { row: 0, at: 246, len: 7, high: 1 }, { row: 0, at: 344, len: 8, high: 0.05, curve: "glide" }, { row: 0, at: 384, len: 12, high: 1 }, { row: 0, at: 570, len: 12, high: 0.05, curve: "glide" }],
      change: [{ at: 274, say: "COLD EMAIL", len: 12 }, { at: 431, say: "EMAIL", len: 10 }, { at: 529, say: "LANDED.", len: 9 }] },
    { id: "own", say: "ITS OWN DOMAIN", x: 540, y: 440, width: 760, rows: 0, at: 396, out: 540, keys: [{ at: 398, len: 9, rows: 1 }, { at: 430, len: 5, rows: 0, curve: "fall" }, { at: 435, len: 1, x: FOOT[0]!.x, y: FOOT[0]!.y, size: sizeFor("ITS OWN", 440), curve: "cut" }, { at: 437, len: 9, rows: 1 }], change: [{ at: 435, say: "ITS OWN", how: "cut" }] },
    { id: "more0", say: "ANOTHER", x: FOOT[1]!.x, y: FOOT[1]!.y, width: 440, rows: 0, at: 440, out: 540, keys: [{ at: 441, len: 9, rows: 1 }] },
    { id: "more1", say: "ANOTHER", read: false, x: FOOT[2]!.x, y: FOOT[2]!.y, width: 440, rows: 0, at: 440, out: 540, keys: [{ at: 459, len: 9, rows: 1 }] },
    // a few short stacks, each on its own foot; the head of each leaves, one after the other
    { id: "short0", say: "EMAIL", x: FOOT[0]!.x, y: FOOT[0]!.y - TAG, size: MAIL, rows: 0, step: 1.26, dir: "up", at: 430, out: 540, keys: [{ at: 440, len: 9, rows: 2 }] },
    { id: "short1", say: "EMAIL", x: FOOT[1]!.x, y: FOOT[1]!.y - TAG, size: MAIL, rows: 0, step: 1.26, dir: "up", at: 430, out: 540, keys: [{ at: 445, len: 12, rows: 3 }], odd: gone(468) },
    { id: "short2", say: "EMAIL", read: false, x: FOOT[2]!.x, y: FOOT[2]!.y - TAG, size: MAIL, rows: 0, step: 1.26, dir: "up", at: 430, out: 540, keys: [{ at: 463, len: 12, rows: 3 }] },
    { id: "inbox", say: "THEIR INBOX", x: 540, y: UP + 480, width: 560, rows: 0, at: 500, out: 650, keys: [{ at: 512, len: 10, rows: 1 }] },
    // the good crowd
    { id: "re", say: "RE:", x: 540, y: UP + 860, width: 860, rows: 0, step: 1.2, at: 600, out: 656, ink: "accent", keys: [{ at: 602, len: 8, rows: 1 }, { at: 615, len: 14, rows: 4, curve: "glide" }] },
    { id: "name", say: "MAILINFRA", x: LEFT, y: HOME + 620, align: "l", size: NAME, rows: 0, step: 1.2, at: 640, keys: [{ at: 646, len: 10, rows: 6 }, { at: 684, len: 16, rows: 1, curve: "glide" }] },
    { id: "co", say: ".CO", x: LEFT + widthOf("MAILINFRA.CO", NAME) - widthOf(".CO", NAME), y: HOME + 620, align: "l", size: NAME, rows: 0, at: 740, keys: [{ at: 752, len: 8, rows: 1 }] },
    { id: "free", say: "START FREE", x: LEFT, y: HOME + 440, align: "l", size: NAME, rows: 0, at: 706, keys: [{ at: 710, len: 10, rows: 1 }] },
    { id: "pay", say: "PAY ONLY WHEN IT WORKS.", x: LEFT, y: HOME + 770, align: "l", width: 940, rows: 0, at: 750, keys: [{ at: 757, len: 9, rows: 1 }] },
    { id: "answer", say: "RE:", x: LEFT, y: HOME + 1040, align: "l", size: 200, rows: 0, step: 1.25, at: 780, ink: "accent", keys: [{ at: 790, len: 7, rows: 1 }, { at: 804, len: 7, rows: 2 }, { at: 815, len: 7, rows: 3 }] },
  ],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 169, v: [540, 1050, 1.24], len: 9, curve: "soft" }, { at: 200, v: [540, 960, 1], len: 14, curve: "glide" }, { at: 486, v: [540, UP + 960, 1], len: 38, curve: "glide" }, { at: 621, v: [540, HOME + 960, 1], len: 32, curve: "glide" }],
  rest_from: 761,
  bed: [{ from: 0, to: 250, chord: ["D3", "A3", "E4"], db: -37, fade: 24, fall: 8 }, { from: 372, to: 650, chord: ["D3", "A3", "F#4"], db: -37, fade: 24 }, { from: 630, to: 836, chord: ["G2", "D3", "B3"], db: -36, fade: 24, fall: 30 }],
  sounds: [
    { f: 1, s: "thud", note: "D2", db: -26 }, { f: 17, s: "thud", note: "D2", db: -25 }, { f: 42, s: "thud", note: "D2", db: -23 }, { f: 42, s: "tick", note: "A4", times: 8, each: 1.5, decay: 1.5, db: -30 },
    { f: 64, s: "thud", note: "D2", db: -23 }, { f: 90, s: "thud", note: "D2", db: -22 }, { f: 102, s: "rim", db: -26 }, { f: 109, s: "deep", note: "D2", db: -21 },
    { f: 132, s: "tick", note: "F4", times: 12, each: 2, decay: 1, db: -28 }, { f: 170, s: "deep", note: "C2", db: -20 }, { f: 206, s: "air", len: 34, db: -28 }, { f: 248, s: "land", note: "D2", db: -20 },
    { f: 274, s: "pluck", note: "D4", db: -26 }, { f: 351, s: "stamp", note: "D2", db: -19 }, { f: 369, s: "air", len: 20, db: -30 }, { f: 386, s: "pluck", note: "A4", db: -25 }, { f: 398, s: "rim", db: -28 },
    { f: 434, s: "rim", db: -28 }, { f: 442, s: "rim", db: -28 }, { f: 459, s: "rim", db: -26 }, { f: 470, s: "pop", note: "A4", db: -27 }, { f: 486, s: "pop", note: "D5", db: -26 },
    { f: 522, s: "pluck", note: "D5", db: -23 }, { f: 571, s: "tick", note: "D4", db: -32 }, { f: 604, s: "pluck", note: "D5", notes: ["D5", "F#5", "A5", "D6", "F#6"], times: 5, each: 5, decay: 1, db: -22 },
    { f: 648, s: "thud", note: "G2", db: -21 }, { f: 684, s: "tick", note: "G4", times: 5, each: 2, decay: 1, db: -29 }, { f: 711, s: "pluck", note: "G4", db: -26 }, { f: 752, s: "rim", db: -26 }, { f: 758, s: "pluck", note: "B4", db: -28 },
    { f: 790, s: "pluck", note: "D5", db: -22 }, { f: 804, s: "pluck", note: "F#5", db: -24 }, { f: 815, s: "pluck", note: "G5", db: -25 },
  ],
};
