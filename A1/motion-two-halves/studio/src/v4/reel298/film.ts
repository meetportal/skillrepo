import { Film, knock } from "../kits/two-halves/film";
import { fit, widthOf } from "../kits/two-halves/type";

// Same email, same minute. Word starts come from the waveform (tools/voice_onsets.py).
const T = {
  same: 4, email: 17, minute: 56, sameTwo: 44, lands: 99, spam: 117, and: 146, one: 161, reply: 202,
  nothing: 235, copy: 255, changed: 275, only: 289, where: 298, it: 306, sent: 311, from: 319,
  top: 348, your: 376, company: 382, domain: 393, bottom: 424, own: 453, sending: 471,
  so: 512, something: 525, goes: 535, wrong: 543, yours: 568, real: 575, never: 602, feels: 614, itTwo: 626,
  name: 650, sets: 678, start: 724, free: 738, pay: 749, co: 763, hello: 785,
};
const INK = "#16222E", WHITE = "#FFFFFF";
const face = { font: "instrument", wght: 700, track: -0.035, space: 0.045 };
const M = 900, L = -M / 2;   // the measure: nearly every line is set to it
const W = M, caption = fit("same minute.", W, 200, face), second = (w: string) => -W / 2 + widthOf(`same ${w}.`, { ...face, size: caption }) - widthOf(`${w}.`, { ...face, size: caption });
const quietly = { ...face, track: -0.018 };   // small lines need more air
const TAG = 65;   // from the tag to the edge of the sheet, as on the left of "Hello."
const SHEET = { size: 180, w: W, h: 230, align: "l" } as const, SEAT = -75;   // the email, always the same size
const FROM = fit("from.", M, 500, face), LINE = fit("company", M, 300, face), PAIR = fit("changed.", M, 300, face), REAL = fit("your real", M, 300, face), BORDER2 = 905;
const NAME = fit("Mailinfra", M, 400, face);
const MID = 785, base = (size: number, y = MID) => y + size * 0.35;   // half the height of a capital: the border runs through the middle
const A = MID - 260, B = MID + 260, ROWS = [742, 952, 1162] as const, PAGE = 405;   // seats, and the page that is the same in both halves, in the frame

export const film: Film = {
  id: "298-english-two-halves", frames: 840,
  look: { a: { ground: "#BCD7E5", ink: INK }, b: { ground: "#BE5A3A", ink: WHITE }, sheet: { paper: WHITE, ink: INK }, ...face },
  border: {
    y: MID, lean: -16,
    keys: [
      { at: -2, len: 20, curve: "soft", lean: 0 },
      ...knock(T.spam - 3, { from: MID, px: 22 }),
      { at: T.only + 2, len: 16, curve: "glide", y: BORDER2 },
      { at: T.top - 5, len: 18, curve: "glide", y: 580 },
      { at: T.your - 9, len: 26, curve: "hand", y: 1560 },
      { at: T.bottom - 5, len: 36, curve: "hand", y: 190 },
      { at: T.so - 8, len: 24, curve: "heavy", y: MID },
      { at: T.name - 16, len: 15, curve: "hand", lean: -12 },
      { at: T.name, len: 20, curve: "heavy", lean: 0 },   // the name sets the line straight
      { at: T.name + 32, len: 16, curve: "glide", y: 920 },   // and has it under its feet
      { at: T.start - 5, len: 15, curve: "glide", y: MID },
    ],
  },
  items: [
    // same email, same minute
    { side: "both", kind: "word", say: "same", align: "l", x: -W / 2, y: 190, size: caption, in: { at: T.same, from: "border", len: 14 }, a: { out: { at: T.lands - 14, len: 8 } }, b: { out: { at: T.lands - 14, len: 8, to: "edge" } } },
    { side: "both", kind: "word", say: "email.", align: "l", x: second("email"), y: 190, size: caption, in: { at: T.email, from: "left", len: 9 }, out: { at: T.minute - 3, to: "cut" } },
    { side: "both", kind: "word", say: "minute.", align: "l", x: second("minute"), y: 190, size: caption, in: { at: T.minute, from: "left", len: 9 }, a: { out: { at: T.lands - 14, len: 8 } }, b: { out: { at: T.lands - 14, len: 8, to: "edge" } } },
    { side: "b", kind: "word", say: "changed.", last: T.changed + 2, align: "l", x: L, y: 195, size: PAIR, in: { at: T.changed - 7, from: "border", len: 10 }, out: { at: T.only + 2, len: 8, to: "edge" } },
    // the email itself; "spam." comes down on the upper one and drives it into the border
    {
      side: "both", kind: "sheet", say: "Hello.", ...SHEET, x: 0, y: 260,
      keys: [{ at: T.same, len: 16, y: SEAT }, { at: T.spam - 10, len: 9, curve: "leave", y: 420 }, { at: T.copy + 1, curve: "cut", x: -44 }, { at: T.copy + 2, len: 12, y: 260 }, { at: T.changed - 3, len: 7, curve: "snap", x: 0 }],
      show: [0, T.only + 3],
      b: { y: -260, keys: [{ at: T.same, len: 16, y: SEAT }, { at: T.copy + 2, len: 12, x: 44, y: -260 }, { at: T.changed - 3, len: 7, curve: "snap", x: 0 }] },
    },
    { side: "a", kind: "word", say: "spam.", align: "l", x: L, y: 105, size: fit("spam.", M, 400, face), in: { at: T.spam - 13, from: "edge", len: 12, curve: "leave" }, out: { at: T.nothing - 12, len: 8 } },
    { side: "b", kind: "sheet", say: "Oh, hello.", tone: INK, write: WHITE, size: 130, w: 680, h: 210, x: 110, y: 1000, keys: [{ at: T.one, len: 12, curve: "soft", y: 365 }, { at: T.reply - 9, len: 13, curve: "soft", y: 145 }, { at: T.nothing - 10, len: 10, curve: "leave", y: 1020 }], show: [T.one, T.nothing] },
    // nothing changed
    { side: "a", kind: "word", say: "nothing", align: "l", x: L, y: -62, size: PAIR, in: { at: T.nothing, from: "edge" }, out: { at: T.only + 2, len: 7, to: "edge" } },
    // the page that does not change while the ground under it does: the sheet and "domain." stand in both halves at the same place of the frame
    { side: "a", kind: "word", say: "only where it was sent", align: "l", x: L, y: 655 - A, track: quietly.track, size: fit("only where it was sent", M, 200, quietly), in: { at: T.only + 7, from: "border", len: 13 }, show: [0, T.your - 6] },
    { side: "across", kind: "word", say: "from.", align: "l", x: 90, y: base(FROM, BORDER2), size: FROM, in: { at: T.from - 2, from: "border", len: 11 }, show: [0, T.your - 6], out: { at: T.top - 5, len: 10, to: "border" } },
    { side: "both", kind: "sheet", say: "Hello.", ...SHEET, x: 0, y: MID - A, keys: [{ at: T.only + 2, len: 18, y: PAGE - A }], show: [T.only + 3, T.bottom + 31], b: { y: MID - B, keys: [{ at: T.only + 2, len: 18, y: PAGE - B }], show: [T.only + 3, T.so + 16] } },
    // what became of it, on the sheet: the third difference in the same place
    { side: "both", kind: "sheet", say: "spam.", tone: "ground", write: INK, size: 50, w: 190, h: 92, x: M / 2 - TAG - 95, y: PAGE - A, in: { at: T.top + 9, from: "edge", len: 11 }, show: [0, T.bottom + 31], b: { say: "Oh, hello.", tone: INK, write: WHITE, w: 262, x: M / 2 - TAG - 131, y: PAGE - B, in: undefined, show: [T.bottom - 6, T.so + 16] } },
    { side: "both", kind: "word", say: "your", align: "l", x: L, y: ROWS[0] - A, size: LINE, show: [T.your - 6, T.so - 8], b: { say: "its own", y: ROWS[0] - B, show: [T.bottom - 6, T.so + 16] } },
    { side: "both", kind: "word", say: "company", align: "l", x: L, y: ROWS[1] - A, size: LINE, show: [T.your - 6, T.so - 8], b: { say: "sending", y: ROWS[1] - B, show: [T.bottom - 6, T.so + 16], out: { at: T.so - 2, len: 12, to: "edge" } } },
    { side: "both", kind: "word", say: "domain.", align: "l", x: L, y: ROWS[2] - A, size: LINE, show: [T.your - 6, T.so - 8], b: { y: ROWS[2] - B, show: [T.bottom - 6, T.so + 16], out: { at: T.so - 4, len: 12, to: "edge" } } },
    // the one that falls and the one that does not notice
    { side: "b", kind: "word", say: "when something goes", align: "l", x: L, y: -110, track: quietly.track, size: fit("when something goes", M, 200, quietly), in: { at: T.so + 9, from: "border", len: 11 }, out: { at: T.wrong + 17, len: 8 } },
    { id: "bad", side: "b", kind: "sheet", w: SHEET.w, h: SHEET.h, x: 0, y: 62, in: { at: T.wrong - 7, from: "edge", len: 12 }, keys: [{ at: T.wrong + 18, len: 8, curve: "snap", rot: 9, x: -6, y: 132 }, { at: T.wrong + 24, len: 18, curve: "leave", y: 1500, rot: 30 }], show: [0, T.wrong + 42] },
    { side: "b", kind: "word", with: "bad", say: "wrong,", align: "l", tone: INK, x: L + 65, y: 50, size: 190 },
    { side: "a", kind: "word", say: "your real domain", align: "l", x: L, y: 540 - A, size: fit("your real domain", M, 200, face), beats: [T.yours, T.real, T.real + 11], in: { at: T.yours, from: "edge", len: 11 }, out: { at: T.name - 14, len: 9, to: "edge" } },
    { side: "a", kind: "word", say: "never feels it.", align: "l", x: L, y: 703 - A, size: fit("never feels it.", M, 200, face), in: { at: T.never, from: "border", len: 11 }, out: { at: T.name - 14, len: 9 } },
    // the name belongs to both
    { side: "across", kind: "word", say: "Mailinfra", align: "l", x: 90, y: base(NAME), size: NAME, in: { at: T.name - 2, from: "border", len: 13 }, out: { at: T.start - 4, len: 8 } },
    { side: "b", kind: "word", say: "sets all of that up for you.", align: "l", x: L, y: 1010 - B, size: fit("sets all of that up for you.", M, 200, quietly), track: quietly.track, last: T.sets + 32, in: { at: T.sets - 2, from: "edge", len: 13 }, out: { at: T.start - 5, len: 9, to: "edge" } },
    // "that" is the sheet with its answer. It goes up to where the first one lay, and now the name stands on it
    { id: "last", side: "across", kind: "sheet", w: SHEET.w, h: SHEET.h, x: 540, y: 2100, keys: [{ at: T.sets + 5, len: 15, curve: "soft", y: 1170 }, { at: T.start - 4, len: 16, y: MID }], show: [T.sets + 5, 840] },
    { side: "across", kind: "word", with: "last", say: "Hello.", align: "l", tone: INK, x: L + 65, y: 63, size: SHEET.size, show: [0, T.start + 2], out: { at: T.start - 5, len: 7, to: "left" } },
    { side: "across", kind: "sheet", with: "last", say: "Oh, hello.", tone: INK, write: WHITE, size: 50, w: 262, h: 92, x: M / 2 - TAG - 131, y: 0, out: { at: T.start - 5, len: 7, to: "left" } },
    { side: "across", kind: "word", with: "last", say: "Mailinfra.co", align: "l", tone: INK, x: L + 65, y: 53, size: fit("Mailinfra.co", M - 130, 300, face), in: { at: T.start + 3, from: "left", len: 11 } },
    { side: "a", kind: "word", say: "start free.", align: "l", x: L, y: 436 - A, size: 150, in: { at: T.start, from: "edge", len: 13 } },
    { side: "a", kind: "word", say: "pay only when it works.", align: "l", x: L, y: 552 - A, size: fit("pay only when it works.", M, 200, quietly), track: quietly.track, in: { at: T.pay - 3, from: "left", len: 14 } },
    { side: "b", kind: "sheet", say: "Oh, hello.", tone: INK, write: WHITE, size: 130, w: 680, h: 210, x: 110, y: 1000, keys: [{ at: T.hello, len: 15, curve: "soft", y: 999 - B }, { at: T.hello + 15, len: 30, curve: "hand", y: 1005 - B }], show: [T.hello, 840] },
  ],
  rest_from: 757,
  bed: [{ from: 0, to: 229, chord: ["D3", "A3"], db: -38, fall: 10 }, { from: 279, to: 513, chord: ["D3", "A3", "E4"], db: -38, fade: 24 }, { from: 553, to: 641, chord: ["B2", "F#3"], db: -38, fade: 20 }, { from: 648, to: 840, chord: ["D3", "A3", "F#4"], db: -36, fade: 24 }],
  sounds: [
    { f: 0, s: "slide", len: 16, db: -30 }, { f: T.same + 1, s: "slide", len: 12, db: -28 }, { f: T.same + 12, s: "press", note: "D3", db: -24 }, { f: T.email + 3, s: "tap", note: "D4", db: -28 }, { f: T.minute + 3, s: "tap", note: "D4", db: -28 },
    { f: T.spam - 2, s: "thud", note: "D2", db: -14 }, { f: T.spam - 2, s: "press", note: "A2", db: -20 },
    { f: T.one + 3, s: "tap", note: "A3", db: -32 }, { f: T.reply - 6, s: "slide", len: 10, db: -28 }, { f: T.reply + 3, s: "pluck", note: "F#4", db: -20 }, { f: T.reply + 7, s: "pluck", note: "A4", db: -24 },
    { f: T.copy + 2, s: "slide", len: 11, db: -26 }, { f: T.copy + 12, s: "press", note: "D3", db: -24 }, { f: T.changed + 1, s: "click", db: -17 }, { f: T.changed + 1, s: "pluck", note: "D4", db: -20 },
    { f: T.only + 2, s: "slide", len: 14, db: -28 }, { f: T.from + 2, s: "press", note: "A2", db: -18 },
    { f: T.top - 5, s: "slide", len: 15, db: -26 }, { f: T.top + 18, s: "tap", note: "A3", db: -24 }, { f: T.your - 12, s: "slide", len: 24, db: -23 }, { f: T.your + 13, s: "press", note: "D2", db: -20 },
    { f: T.bottom - 5, s: "slide", len: 34, db: -23 }, { f: T.bottom + 27, s: "press", note: "D2", db: -20 },
    { f: T.so - 8, s: "slide", len: 18, db: -26 }, { f: T.so + 9, s: "press", note: "D2", db: -20 }, { f: T.wrong + 2, s: "press", note: "B2", db: -20 }, { f: T.wrong + 19, s: "rim", db: -18 }, { f: T.wrong + 26, s: "air", len: 20, db: -26 }, { f: T.wrong + 42, s: "deep", note: "B1", db: -20 },
    { f: T.name - 16, s: "slide", len: 14, db: -30 }, { f: T.name + 12, s: "click", db: -20 }, { f: T.name + 3, s: "press", note: "D2", db: -18 }, { f: T.name + 5, s: "pluck", note: "D4", db: -22 }, { f: T.start + 4, s: "tap", note: "A3", db: -28 }, { f: T.pay, s: "slide", len: 9, db: -32 }, { f: T.start + 8, s: "press", note: "D3", db: -22 }, { f: T.name + 32, s: "slide", len: 13, db: -28 }, { f: T.sets + 6, s: "tap", note: "D4", db: -28 }, { f: T.hello + 8, s: "pluck", note: "F#4", db: -19 }, { f: T.hello + 12, s: "pluck", note: "A4", db: -22 },
  ],
};
