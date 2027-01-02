import { Film, sizeFor, widthOf } from "../kits/echo-type";

// 282, Now boarding. Everything through one gate; then a few short stacks, each leaving on time; the only crowd anybody wants is made of answers.
const SAND = "#EBDAB9", BLUE = "#14244F", ORANGE = "#D4440C";
const ROW = sizeFor("CAMPAIGN", 940), P = 1.2 * ROW, GATE = 452, UP = -1920;
const NAME = sizeFor("MAILINFRA.CO", 940), LEFT = 70, HOME = 1240;
const MAIL = sizeFor("COLD EMAIL", 940), ONE_Y = 280 + sizeFor("ONE", 940) / 2, DOM_Y = 280 + sizeFor("ONE", 940) + 44 + sizeFor("DOMAIN", 940) / 2, PRESSED = DOM_Y + sizeFor("DOMAIN", 940) / 2 + 30, BLOCK = [366, 880, 1394], UNDER = 152, SLOT = 1.2 * sizeFor("MAILINFRA", 940), FULL = sizeFor("MAILINFRA", 940), BOX = sizeFor("THEIR INBOX", 940), LAND = UP + 720;

export const film: Film = {
  id: "282-english-echo-type", frames: 836,
  look: { ground: SAND, ink: BLUE, accent: ORANGE, face: "block" },
  grounds: [{ at: 368, ground: BLUE, ink: SAND, accent: "#FF6A2B", from: PRESSED, len: 16 }, { at: 638, ground: SAND, ink: BLUE, accent: ORANGE, from: 620, len: 16 }],
  stacks: [
    // the crowd: every word pushes it one row further, until it is pressed flat against the one gate
    { id: "crowd", say: "CAMPAIGN", x: 540, y: GATE + 5.5 * P, size: ROW, rows: 26, step: 1.2, out: 262, read: [1, 2, 5], gate: { y: GATE, reach: 200, flat: 0.09 },
      keys: [{ at: 1, len: 10, y: GATE + 4.5 * P }, { at: 17, len: 10, y: GATE + 3.5 * P }, { at: 39, len: 16, y: GATE + 1.8 * P, curve: "glide" },
        { at: 64, len: 10, y: GATE + 0.9 * P }, { at: 90, len: 10, y: GATE + 0.5 * P, reach: 420 }, { at: 109, len: 12, reach: 800 }, { at: 133, len: 12, reach: 1100 }, { at: 170, len: 12, reach: 1700 }],
      change: [{ at: 42, say: "BOARDING", each: 1.5, len: 8 }, { at: 132, say: "DELAYED", each: 2, len: 8 }],
      odd: [{ row: 0, at: 0, ink: "accent" }, { row: { not: 0 }, at: 206, each: 1.6, len: 16, x: 1300, curve: "fall" }, { row: 0, at: 240, hide: true }] },
    { id: "domain", say: "ONE DOMAIN", x: 540, y: 366, width: 560, rows: 0, step: 1.2, at: 98, out: 332, keys: [{ at: 102, len: 10, rows: 1 }, { at: 326, len: 5, rows: 0, curve: "glide" }] },
    // the gate at its real size; what was under it is pushed down and flat
    { id: "one", say: "ONE", x: 540, y: ONE_Y, width: 940, rows: 0, at: 326, out: 388, keys: [{ at: 328, len: 9, rows: 1 }, { at: 376, len: 10, rows: 0, curve: "glide" }] },
    { id: "dom", say: "DOMAIN", x: 540, y: DOM_Y, width: 940, rows: 0, at: 326, out: 388, keys: [{ at: 331, len: 9, rows: 1 }, { at: 374, len: 10, rows: 0, curve: "glide" }] },
    // the one row that is us
    { id: "us", say: "SPAM.", x: 540, y: GATE, size: 210, rows: 1, at: 240, out: 604, ink: "accent",
      keys: [{ at: 240, len: 8, y: 1180, curve: "fall" }, { at: 274, len: 16, y: 960, curve: "glide" }, { at: 279, curve: "cut", size: MAIL },
        { at: 312, len: 16, y: GATE + 4, curve: "glide" }, { at: 328, len: 10, y: PRESSED },
        { at: 384, len: 16, y: BLOCK[0]! + UNDER, curve: "glide" }, { at: 485, len: 36, y: LAND, curve: "glide" }, { at: 533, curve: "cut", size: 196 }],
      odd: [{ row: 0, at: 239, len: 1, high: 0.1 }, { row: 0, at: 246, len: 7, high: 1 }, { row: 0, at: 316, len: 10, high: 0.15, curve: "glide" }, { row: 0, at: 384, len: 12, high: 1 }, { row: 0, at: 593, len: 9, high: 0.1, curve: "glide" }],
      change: [{ at: 274, say: "COLD EMAIL", len: 12 }, { at: 480, say: "BOARDING", len: 8 }, { at: 529, say: "LANDED.", len: 9 }] },
    // a few of them, actually: the whole picture is said again, twice
    ...BLOCK.map((y, i) => ({ id: `gate${i}`, say: i ? "ANOTHER DOMAIN" : "ITS OWN DOMAIN", x: 540, y, size: sizeFor("ANOTHER DOMAIN", 860), rows: 0, at: 390, out: 540, ...(i === 2 ? { read: false as const } : {}), keys: [{ at: [398, 434, 458][i]!, len: 9, rows: 1 }, { at: 477 + i * 5, len: 7, rows: 0, curve: "glide" as const }] })),
    ...[1, 2].map((i) => ({ id: `mail${i}`, say: "COLD EMAIL", x: 540, y: BLOCK[i]! + UNDER, size: MAIL, rows: 0, step: 1.2, at: 420, out: 540, read: false as const, keys: [{ at: [0, 438, 462][i]!, len: 10, rows: 1 }, { at: 484 + i * 6, len: 12, y: BLOCK[i]!, curve: "glide" as const }] })),
    // where it lands: on a full inbox, which gives a little; the answer pushes everything else down
    { id: "inbox", say: "THEIR INBOX", x: 540, y: LAND + 196, size: BOX, rows: 0, step: 1.2, at: 500, out: 624, keys: [{ at: 511, len: 12, rows: 9, curve: "glide" }, { at: 520, len: 4, y: LAND + 212 }, { at: 524, len: 12, y: LAND + 196, curve: "hand" }, { at: 603, len: 9, y: LAND + 80 + 400 }, { at: 613, len: 6, y: LAND + 1900, curve: "fall" }] },
    { id: "re", say: "RE:", x: 540, y: LAND + 90, width: 860, rows: 0, step: 1.2, at: 594, out: 656, keys: [{ at: 602, len: 8, rows: 1 }, { at: 614, len: 16, rows: 4, curve: "glide" }], odd: [{ row: 0, at: 594, ink: "accent" }] },
    // it runs the gates: the same crowd as in the beginning, but now it opens for the row, gate after gate, and shuts behind it
    { id: "name", say: "MAILINFRA", x: LEFT, y: HOME + 440, align: "l", size: FULL, rows: 0, step: 1.2, at: 640, keys: [{ at: 644, len: 12, rows: 9 }, { at: 698, len: 9, rows: 1, curve: "glide" }, { at: 706, len: 14, y: HOME + 606 }, { at: 744, len: 10, size: NAME, curve: "glide" }],
      odd: [{ row: [5, 6, 7, 8], at: 640, curve: "cut" as const, y: SLOT }, ...[4, 3, 2, 1, 0].flatMap((row, i) => [{ row, at: 658 + i * 9, len: 4, high: 0, curve: "glide" as const }, ...(row > 1 ? [{ row, at: 664 + i * 9, curve: "cut" as const, y: SLOT }] : []), ...(row !== 1 ? [{ row, at: (row ? 665 : 669) + i * 9, len: 6, high: 1 }] : [])])] },
    { id: "through", say: "COLD EMAIL", x: 540, y: HOME + 440 + 5 * SLOT, size: MAIL, rows: 0, at: 644, ink: "accent", read: false,
      keys: [{ at: 650, len: 6, rows: 1 }, ...[4, 3, 2, 1].map((g, i) => ({ at: 660 + i * 9, len: 7, y: HOME + 440 + g * SLOT, curve: "glide" as const })), { at: 696, len: 14, y: HOME - 400, curve: "fall" }] },
    // gone, on time. Then the answer
    { id: "answer", say: "RE:", x: 540, y: HOME + 858, width: 940, rows: 1, at: 803, ink: "accent", read: false, keys: [{ at: 804, len: 13, y: HOME + 1142 }], odd: [{ row: 0, at: 803, curve: "cut", high: 0.02 }, { row: 0, at: 804, len: 13, high: 1 }] },
    { id: "co", say: ".CO", x: LEFT + widthOf("MAILINFRA.CO", NAME) - widthOf(".CO", NAME), y: HOME + 606, align: "l", size: NAME, rows: 0, at: 740, keys: [{ at: 752, len: 8, rows: 1 }] },
    { id: "free", say: "START FREE", x: LEFT, y: HOME + 424, align: "l", width: 940, rows: 0, at: 706, keys: [{ at: 710, len: 10, rows: 1 }] },
    { id: "pay", say: "PAY ONLY WHEN IT WORKS.", x: LEFT, y: HOME + 738, align: "l", width: 940, rows: 0, at: 750, keys: [{ at: 757, len: 9, rows: 1 }] },
  ],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 169, v: [540, 1050, 1.24], len: 9, curve: "soft" }, { at: 200, v: [540, 960, 1], len: 14, curve: "glide" }, { at: 485, v: [540, UP + 960, 1], len: 36, curve: "glide" }, { at: 621, v: [540, HOME + 960, 1], len: 32, curve: "glide" }],
  rest_from: 761,
  bed: [{ from: 0, to: 250, chord: ["D3", "A3", "E4"], db: -37, fade: 24, fall: 8 }, { from: 372, to: 650, chord: ["D3", "A3", "F#4"], db: -37, fade: 24 }, { from: 630, to: 836, chord: ["G2", "D3", "B3"], db: -36, fade: 24, fall: 30 }],
  sounds: [
    { f: 1, s: "thud", note: "D2", db: -26 }, { f: 17, s: "thud", note: "D2", db: -25 }, { f: 42, s: "thud", note: "D2", db: -23 }, { f: 42, s: "tick", note: "A4", times: 8, each: 1.5, decay: 1.5, db: -30 },
    { f: 64, s: "thud", note: "D2", db: -23 }, { f: 90, s: "thud", note: "D2", db: -22 }, { f: 102, s: "rim", db: -26 }, { f: 109, s: "deep", note: "D2", db: -21 },
    { f: 132, s: "tick", note: "F4", times: 12, each: 2, decay: 1, db: -28 }, { f: 170, s: "deep", note: "C2", db: -20 }, { f: 206, s: "air", len: 34, db: -28 }, { f: 248, s: "land", note: "D2", db: -20 },
    { f: 274, s: "pluck", note: "D4", db: -26 }, { f: 327, s: "stamp", note: "D2", db: -19 }, { f: 332, s: "thud", note: "D2", db: -22 }, { f: 369, s: "air", len: 20, db: -30 }, { f: 386, s: "pluck", note: "A4", db: -25 }, { f: 398, s: "rim", db: -28 },
    { f: 434, s: "rim", db: -28 }, { f: 438, s: "tap", note: "D4", db: -27 }, { f: 458, s: "rim", db: -26 }, { f: 462, s: "tap", note: "D4", db: -26 }, { f: 477, s: "tick", note: "A4", times: 3, each: 5, decay: 1, db: -28 }, { f: 486, s: "pop", note: "D5", db: -26 },
    { f: 520, s: "land", note: "D2", db: -20 }, { f: 530, s: "pluck", note: "D5", db: -24 }, { f: 594, s: "tick", note: "D4", db: -32 }, { f: 604, s: "pluck", note: "D5", notes: ["D5", "F#5", "A5", "D6", "F#6"], times: 4, each: 5, decay: 1, db: -21 },
    { f: 648, s: "thud", note: "G2", db: -21 }, { f: 659, s: "tick", note: "G4", times: 5, each: 9, decay: 0, db: -25 }, { f: 666, s: "rim", times: 4, each: 9, decay: 0, db: -29 }, { f: 711, s: "pluck", note: "G4", db: -26 }, { f: 752, s: "rim", db: -26 }, { f: 758, s: "pluck", note: "B4", db: -28 },
    { f: 809, s: "pluck", note: "D5", db: -21 },
  ],
};
