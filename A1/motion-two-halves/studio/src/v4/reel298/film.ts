import { Film, knock } from "../kits/two-halves/film";
import { fit, widthOf } from "../kits/two-halves/type";

// Same email, same minute. Word starts come from the waveform (tools/voice_onsets.py).
const T = {
  same: 4, email: 17, minute: 59, sameTwo: 47, lands: 106, spam: 124, and: 153, one: 168, reply: 209,
  nothing: 242, copy: 262, changed: 282, only: 296, where: 305, it: 313, sent: 318, from: 326,
  top: 355, your: 383, company: 389, domain: 400, bottom: 431, own: 460, sending: 478,
  so: 519, something: 532, goes: 542, wrong: 550, yours: 575, real: 582, never: 609, feels: 621, itTwo: 633,
  name: 657, sets: 685, start: 731, free: 745, pay: 756, co: 770, up: 698, lift: 794,
};
const INK = "#16222E", WHITE = "#FFFFFF";
const face = { font: "instrument", wght: 700, track: -0.035 };
const M = 900, L = -M / 2;   // the measure: nearly every line is set to it
const W = M, caption = fit("same minute", W, 200, face), second = (w: string) => -W / 2 + widthOf(`same ${w}`, { ...face, size: caption }) - widthOf(w, { ...face, size: caption });
const quietly = { ...face, track: -0.018 };   // small lines need more air
const SHEET = { size: 180, w: W, h: 230, align: "l" } as const, SEAT = -85;   // the email, always the same size
const FROM = fit("from.", M, 500, face), LINE = fit("company", M, 300, face), PAIR = fit("changed.", M, 300, face), REAL = fit("your real", M, 300, face), BORDER2 = 905;
// the name: large alone, then it makes room for its ending
const small = fit("Mailinfra.co", M, 300, face), large = fit("Mailinfra", M, 400, face) / small, nameW = widthOf("Mailinfra", { ...face, size: small });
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
      { at: T.your - 12, len: 28, curve: "hand", y: 1560 },
      { at: T.bottom - 5, len: 36, curve: "hand", y: 190 },
      { at: T.so - 8, len: 24, curve: "heavy", y: MID },
      { at: T.name - 16, len: 14, curve: "hand", lean: -12 },
      { at: T.name, len: 20, curve: "heavy", lean: 0 },   // the name sets the line straight
    ],
  },
  items: [
    // same email, same minute
    { side: "both", kind: "word", say: "same", align: "l", x: -W / 2, y: 180, size: caption, in: { at: T.same, from: "border", len: 14 }, a: { out: { at: T.lands - 14, len: 8 } }, b: { out: { at: T.lands - 14, len: 8, to: "edge" } } },
    { side: "both", kind: "word", say: "email", align: "l", x: second("email"), y: 180, size: caption, in: { at: T.email, from: "border" }, out: { at: T.minute - 8, len: 7 } },
    { side: "both", kind: "word", say: "minute", align: "l", x: second("minute"), y: 180, size: caption, in: { at: T.minute, from: "border" }, a: { out: { at: T.lands - 14, len: 8 } }, b: { out: { at: T.lands - 14, len: 8, to: "edge" } } },
    // the email itself; "spam." comes down on the upper one and drives it into the border
    {
      side: "both", kind: "sheet", say: "Hello.", ...SHEET, x: 0, y: 260,
      keys: [{ at: T.same, len: 16, y: SEAT }, { at: T.spam - 10, len: 9, curve: "leave", y: 420 }, { at: T.copy - 6, curve: "cut", x: -44 }, { at: T.copy - 5, len: 15, y: 260 }, { at: T.changed - 3, len: 7, curve: "snap", x: 0 }],
      show: [0, T.only + 3],
      b: { y: -260, keys: [{ at: T.same, len: 16, y: SEAT }, { at: T.copy - 5, len: 15, x: 44, y: -260 }, { at: T.changed - 3, len: 7, curve: "snap", x: 0 }] },
    },
    { side: "a", kind: "word", say: "spam.", align: "l", x: L, y: 105, size: fit("spam.", M, 400, face), in: { at: T.spam - 13, from: "edge", len: 12, curve: "leave" }, keys: [{ at: T.and - 2, len: 16, curve: "hand", y: 322 }], out: { at: T.nothing - 12, len: 8 } },
    { side: "b", kind: "sheet", say: "Oh, hello.", tone: INK, write: WHITE, size: 130, w: 680, h: 210, x: 110, y: 1000, keys: [{ at: T.one, len: 12, curve: "soft", y: 365 }, { at: T.reply - 9, len: 13, curve: "soft", y: 122 }, { at: T.nothing - 10, len: 10, curve: "leave", y: 1020 }], show: [T.one, T.nothing] },
    // nothing changed
    { side: "a", kind: "word", say: "nothing", align: "l", x: L, y: -62, size: PAIR, in: { at: T.nothing, from: "edge" }, out: { at: T.only + 2, len: 7, to: "edge" } },
    { side: "b", kind: "word", say: "changed.", last: T.changed + 2, align: "l", x: L, y: 195, size: PAIR, in: { at: T.changed - 7, from: "border", len: 10 }, out: { at: T.only + 2, len: 8, to: "edge" } },
    // the page that does not change while the ground under it does: the sheet and "domain." stand in both halves at the same place of the frame
    { side: "a", kind: "word", say: "only where it was sent", align: "l", x: L, y: 655 - A, track: quietly.track, size: fit("only where it was sent", M, 200, quietly), beats: [T.only + 6, T.where + 1, T.it, T.sent, T.sent + 2], in: { at: T.only, from: "border", len: 10 }, show: [0, T.your - 6] },
    { side: "across", kind: "word", say: "from.", align: "l", x: 90, y: base(FROM, BORDER2), size: FROM, in: { at: T.from - 2, from: "border", len: 11 }, show: [0, T.your - 6], out: { at: T.top - 5, len: 10, to: "border" } },
    { side: "both", kind: "sheet", say: "Hello.", ...SHEET, x: 0, y: MID - A, keys: [{ at: T.only + 2, len: 18, y: PAGE - A }], show: [T.only + 3, T.bottom + 31], b: { y: MID - B, keys: [{ at: T.only + 2, len: 18, y: PAGE - B }], show: [T.only + 3, T.so + 16] } },
    // what became of it, on the sheet: the third difference in the same place
    { side: "a", kind: "word", say: "spam.", align: "r", x: M / 2 - 52, y: PAGE + 40 - A, size: 112, in: { at: T.top + 2, from: "edge", len: 11 }, show: [0, T.bottom + 31] },
    { side: "b", kind: "sheet", say: "Oh, hello.", tone: INK, write: WHITE, size: 58, w: 312, h: 106, x: M / 2 - 52 - 156, y: PAGE - B, show: [T.bottom - 6, T.so + 16] },
    { side: "both", kind: "word", say: "your", align: "l", x: L, y: ROWS[0] - A, size: LINE, show: [T.your - 6, T.so - 8], b: { say: "its own", y: ROWS[0] - B, show: [T.bottom - 6, T.so + 16] } },
    { side: "both", kind: "word", say: "company", align: "l", x: L, y: ROWS[1] - A, size: LINE, show: [T.your - 6, T.so - 8], b: { say: "sending", y: ROWS[1] - B, show: [T.bottom - 6, T.so + 16], out: { at: T.so - 2, len: 12, to: "edge" } } },
    { side: "both", kind: "word", say: "domain.", align: "l", x: L, y: ROWS[2] - A, size: LINE, show: [T.your - 6, T.so - 8], b: { y: ROWS[2] - B, show: [T.bottom - 6, T.so + 16], out: { at: T.so - 4, len: 12, to: "edge" } } },
    // the one that falls and the one that does not notice
    { side: "b", kind: "word", say: "when something goes", align: "l", x: L, y: -110, track: quietly.track, size: fit("when something goes", M, 200, quietly), beats: [T.so + 9, T.something + 1, T.goes], in: { at: T.something, from: "border", len: 10 }, out: { at: T.never - 11, len: 12, to: "edge" } },
    { side: "b", kind: "word", say: "wrong", align: "l", x: L, y: 150, size: fit("wrong", M, 400, face), in: { at: T.wrong - 5, from: "top", len: 7 }, keys: [{ at: T.wrong + 19, len: 14, curve: "snap", rot: 11 }, { at: T.real + 13, len: 20, curve: "leave", y: 1500, rot: 34 }], show: [0, T.real + 34] },
    { side: "a", kind: "word", say: "your real", align: "l", x: L, y: MID - A - REAL * 0.96, size: REAL, beats: [T.yours - 2, T.real - 2], in: { at: T.yours, from: "edge", len: 11 }, out: { at: T.name - 14, len: 9, to: "edge" } },
    { side: "a", kind: "word", say: "domain", align: "l", x: L, y: MID - A, size: REAL, in: { at: T.real + 9, from: "border", len: 11 }, out: { at: T.name - 14, len: 9 } },
    { side: "b", kind: "word", say: "never feels it.", align: "l", x: L, y: -75, size: fit("never feels it.", M, 200, face), beats: [T.never, T.feels, T.itTwo], in: { at: T.never, from: "border", len: 9 }, out: { at: T.name - 14, len: 9, to: "edge" } },
    // the name belongs to both
    { side: "across", kind: "word", say: "Mailinfra", align: "l", x: 90, y: base(small * large), size: small, s: large, in: { at: T.name - 2, from: "border", len: 13 }, keys: [{ at: T.start - 2, len: 14, s: 1, y: base(small) }, { at: T.lift, len: 30, curve: "hand", y: MID }] },
    { side: "across", kind: "word", say: ".co", align: "l", x: 90 + nameW + small * 0.02, y: base(small), size: small, keys: [{ at: T.lift, len: 30, curve: "hand", y: MID }], in: { at: T.co, from: "border", len: 10 } },
    { side: "b", kind: "sheet", say: "Hello.", ...SHEET, x: 0, y: -240, keys: [{ at: T.sets, len: 14, curve: "soft", y: -30 }, { at: T.start, len: 9, curve: "leave", y: 1020 }], show: [T.sets, T.start + 10] },
    { side: "b", kind: "sheet", say: "Oh, hello.", tone: INK, write: WHITE, size: 130, w: 680, h: 210, x: 110, y: 1000, keys: [{ at: T.up, len: 12, curve: "soft", y: 150 }, { at: T.start, len: 9, curve: "leave", y: 1160 }], show: [T.up, T.start + 10] },
    { side: "a", kind: "word", say: "Start free.", align: "l", x: L, y: 456 - A, size: fit("Start free.", M, 300, face), beats: [T.start, T.free], in: { at: T.start, from: "edge", len: 11 } },
    { side: "a", kind: "word", say: "Pay only when it works.", align: "l", x: L, y: 572 - A, size: fit("Pay only when it works.", M, 200, quietly), track: quietly.track, in: { at: T.pay - 3, from: "left", len: 14 } },
  ],
  rest_from: 764,
  bed: [{ from: 0, to: 236, chord: ["D3", "A3"], db: -38, fall: 10 }, { from: 286, to: 520, chord: ["D3", "A3", "E4"], db: -38, fade: 24 }, { from: 560, to: 648, chord: ["B2", "F#3"], db: -38, fade: 20 }, { from: 655, to: 840, chord: ["D3", "A3", "F#4"], db: -36, fade: 24 }],
  sounds: [
    { f: 0, s: "slide", len: 16, db: -30 }, { f: T.same + 1, s: "slide", len: 12, db: -28 }, { f: T.same + 12, s: "press", note: "D3", db: -24 }, { f: T.email + 3, s: "tap", note: "D4", db: -28 }, { f: T.minute + 3, s: "tap", note: "D4", db: -28 },
    { f: T.spam - 2, s: "thud", note: "D2", db: -14 }, { f: T.spam - 2, s: "press", note: "A2", db: -20 },
    { f: T.one + 3, s: "tap", note: "A3", db: -32 }, { f: T.reply - 6, s: "slide", len: 10, db: -28 }, { f: T.reply + 3, s: "pluck", note: "F#4", db: -20 }, { f: T.reply + 7, s: "pluck", note: "A4", db: -24 },
    { f: T.nothing - 4, s: "slide", len: 16, db: -28 }, { f: T.nothing + 11, s: "press", note: "D3", db: -24 }, { f: T.changed + 1, s: "click", db: -17 }, { f: T.changed + 1, s: "pluck", note: "D4", db: -20 },
    { f: T.only + 2, s: "slide", len: 14, db: -28 }, { f: T.from + 2, s: "press", note: "A2", db: -18 },
    { f: T.top - 5, s: "slide", len: 15, db: -26 }, { f: T.top + 9, s: "press", note: "A2", db: -24 }, { f: T.your - 12, s: "slide", len: 24, db: -23 }, { f: T.your + 13, s: "press", note: "D2", db: -20 },
    { f: T.bottom - 5, s: "slide", len: 34, db: -23 }, { f: T.bottom + 27, s: "press", note: "D2", db: -20 },
    { f: T.so - 8, s: "slide", len: 18, db: -26 }, { f: T.so + 9, s: "press", note: "D2", db: -20 }, { f: T.wrong, s: "press", note: "B2", db: -20 }, { f: T.wrong + 21, s: "rim", db: -18 }, { f: T.wrong + 27, s: "tick", note: "B3", db: -30 }, { f: T.real + 15, s: "air", len: 20, db: -26 }, { f: T.real + 34, s: "deep", note: "B1", db: -20 },
    { f: T.name - 16, s: "slide", len: 14, db: -30 }, { f: T.name + 12, s: "click", db: -20 }, { f: T.name + 3, s: "press", note: "D2", db: -18 }, { f: T.name + 5, s: "pluck", note: "D4", db: -22 }, { f: T.start + 4, s: "tap", note: "A3", db: -28 }, { f: T.pay, s: "slide", len: 9, db: -32 }, { f: T.co + 3, s: "click", db: -24 }, { f: T.sets, s: "slide", len: 12, db: -28 }, { f: T.sets + 9, s: "press", note: "D3", db: -24 }, { f: T.up + 7, s: "pluck", note: "F#4", db: -20 }, { f: T.up + 11, s: "pluck", note: "A4", db: -23 }, { f: T.start, s: "air", len: 12, db: -30 }, { f: T.lift, s: "slide", len: 24, db: -30 }, { f: T.lift + 25, s: "press", note: "D3", db: -20 }, { f: T.lift + 27, s: "pluck", note: "D4", db: -22 },
  ],
};
