import { Film, knock } from "../kits/two-halves/film";
import { fit, widthOf } from "../kits/two-halves/type";

// Same email, same minute. Word starts come from the waveform (tools/voice_onsets.py).
const T = {
  same: 4, email: 17, minute: 59, sameTwo: 47, lands: 106, spam: 124, and: 153, one: 168, reply: 209,
  nothing: 242, copy: 262, changed: 282, only: 296, where: 305, it: 313, sent: 318, from: 326,
  top: 355, your: 383, company: 389, domain: 400, bottom: 431, own: 460, sending: 478,
  so: 519, something: 532, goes: 542, wrong: 550, yours: 575, real: 582, never: 609, feels: 621, itTwo: 633,
  name: 657, sets: 685, start: 731, free: 745, pay: 756, co: 770, sink: 800, hello: 812,
};
const INK = "#16222E", WHITE = "#FFFFFF";
const face = { font: "instrument", wght: 700, track: -0.035 };
const W = 720;
const caption = fit("same minute", W, 200, face), email = widthOf("same ", { ...face, size: caption }) + caption * 0.24;
const BIG = 1.28;   // the sheet when it lies on the border
const FROM = fit("from.", 880, 500, face), LINE = fit("company", 922, 300, face);
// the name: large alone, then it makes room for its ending
const small = fit("Mailinfra.co", 900, 300, face), large = fit("Mailinfra", 900, 400, face) / small, nameW = widthOf("Mailinfra", { ...face, size: small });
const MID = 785, base = (size: number) => MID + size * 0.35;   // half the height of a capital: the border runs through the middle

export const film: Film = {
  id: "298-english-two-halves", frames: 840,
  look: { a: { ground: "#BCD7E5", ink: INK }, b: { ground: "#BE5A3A", ink: WHITE }, sheet: { paper: WHITE, ink: INK }, ...face },
  border: {
    y: MID, lean: -16,
    keys: [
      { at: -2, len: 20, curve: "soft", lean: 0 },
      ...knock(T.lands + 9, { from: MID, px: 16 }),
      { at: T.top - 6, len: 24, curve: "heavy", y: 1560 },
      { at: T.bottom - 6, len: 24, curve: "glide", y: 190 },
      { at: T.so - 8, len: 24, curve: "heavy", y: MID },
      { at: T.sink, len: 26, curve: "hand", y: Math.round(base(small)) },
    ],
  },
  quiet: [{ at: T.and - 2, a: 0.6 }, { at: T.nothing - 8, a: 0 }],
  items: [
    // same email, same minute
    { side: "both", kind: "word", say: "same", align: "l", x: -W / 2, y: 200, size: caption, in: { at: T.same, from: "border", len: 14 }, a: { out: { at: T.lands - 16, len: 8 } }, b: { out: { at: T.and - 4, len: 8, to: "edge" } } },
    { side: "both", kind: "word", say: "email", align: "l", x: -W / 2 + email, y: 200, size: caption, in: { at: T.email, from: "border" }, out: { at: T.minute - 8, len: 7 } },
    { side: "both", kind: "word", say: "minute", align: "l", x: -W / 2 + email, y: 200, size: caption, in: { at: T.minute, from: "border" }, a: { out: { at: T.lands - 16, len: 8 } }, b: { out: { at: T.and - 4, len: 8, to: "edge" } } },
    // the email itself
    {
      side: "both", kind: "sheet", say: "Hello.", size: 180, w: W, h: 300, x: 0, y: 260, s: BIG,
      keys: [{ at: T.same, len: 16, y: -70, s: 1 }, { at: T.lands, len: 10, curve: "leave", y: 480 }, { at: T.nothing - 8, len: 1, x: -58, s: BIG, curve: "cut" }, { at: T.nothing - 4, len: 18, y: 260 }, { at: T.changed - 2, len: 7, curve: "snap", x: 0 }, { at: T.only + 6, len: 9, curve: "leave", y: 520 }],
      show: [0, T.only + 15],
      b: { y: -260, keys: [{ at: T.same, len: 16, y: -70, s: 1 }, { at: T.reply - 8, len: 12, x: -90 }, { at: T.nothing - 4, len: 18, x: 58, y: -260, s: BIG }, { at: T.changed - 2, len: 7, curve: "snap", x: 0 }, { at: T.only + 6, len: 9, curve: "leave", y: -520 }] },
    },
    { side: "a", kind: "word", say: "spam.", x: 0, y: 105, size: fit("spam.", 880, 400, face), in: { at: T.spam, from: "border", len: 10 }, out: { at: T.nothing - 12, len: 8 } },
    { side: "b", kind: "sheet", say: "Oh, hello.", tone: INK, write: WHITE, size: 130, w: 680, h: 220, x: 110, y: 925, keys: [{ at: T.one, len: 12, curve: "soft", y: 815 }, { at: T.reply - 9, len: 13, curve: "soft", y: 138 }, { at: T.nothing - 10, len: 10, curve: "leave", y: 990 }], show: [T.one, T.nothing] },
    // nothing changed
    { side: "a", kind: "word", say: "nothing", x: 0, y: -75, size: 200, in: { at: T.nothing, from: "edge" }, out: { at: T.only + 6, len: 8, to: "edge" } },
    { side: "b", kind: "word", last: T.changed + 2, say: "changed.", x: 0, y: 200, size: 200, in: { at: T.changed - 7, from: "border", len: 10 }, out: { at: T.only + 6, len: 8, to: "edge" } },
    { side: "a", kind: "word", say: "only where\nit was sent", x: 0, y: -115, size: 128, beats: [T.where + 3, T.where + 3, T.it + 1, T.sent, T.sent + 2], in: { at: T.where, from: "edge", len: 10 }, out: { at: T.top - 8, len: 8, to: "edge" } },
    { side: "across", kind: "word", say: "from.", x: 540, y: base(FROM), size: FROM, in: { at: T.from - 2, from: "border", len: 11 }, out: { at: T.top - 8, len: 8 } },
    // two domains, the same page
    { side: "both", kind: "word", say: "the top one?", align: "l", x: -462, y: -130, size: 96, beats: [T.top, T.top + 5, T.top + 10], in: { at: T.top, from: "left", len: 9 }, show: [0, T.so], b: { say: "the bottom one?", y: -650, beats: [T.bottom, T.bottom + 5, T.bottom + 12] } },
    { side: "both", kind: "word", say: "your", align: "l", x: -462, y: 90, size: LINE, in: { at: T.your, from: "left", len: 10 }, show: [0, T.so], b: { say: "its own", y: -430, in: { at: T.own, from: "left", len: 10 } } },
    { side: "both", kind: "word", say: "company", align: "l", x: -462, y: 310, size: LINE, in: { at: T.company, from: "left", len: 11 }, show: [0, T.so], b: { say: "sending", y: -210, in: { at: T.sending, from: "left", len: 10 } } },
    { side: "a", kind: "word", say: "domain.", align: "l", x: -462, y: 530, size: LINE, in: { at: T.domain, from: "left", len: 10 }, show: [0, T.so] },
    { side: "b", kind: "word", say: "domain.", align: "l", x: -462, y: 10, size: LINE, show: [T.top + 25, T.so + 20] },
    // the one that falls and the one that does not notice
    { side: "b", kind: "word", say: "something\ngoes", align: "l", x: -462, y: -80, size: 130, lead: 1, beats: [T.something, T.goes], in: { at: T.something, from: "border", len: 10 }, out: { at: T.never - 6, len: 12, to: "edge" } },
    { side: "b", kind: "word", say: "wrong", align: "l", x: -462, y: 275, size: 300, in: { at: T.wrong, from: "border", len: 9 }, keys: [{ at: T.wrong + 11, len: 16, curve: "snap", rot: 13 }, { at: T.real + 2, len: 20, curve: "leave", y: 1500, rot: 34 }], show: [0, T.real + 24] },
    { side: "a", kind: "word", say: "your real", align: "l", x: -462, y: -142, size: 120, beats: [T.yours, T.real], in: { at: T.yours, from: "left", len: 9 }, out: { at: T.name - 10, len: 8, to: "edge" } },
    { side: "a", kind: "word", say: "domain", align: "l", x: -462, y: 62, size: 248, in: { at: T.real + 13, from: "left", len: 10 }, out: { at: T.name - 9, len: 8, to: "edge" } },
    { side: "a", kind: "word", say: "never feels it.", align: "l", x: -462, y: 255, size: 146, beats: [T.never, T.feels, T.itTwo], in: { at: T.never, from: "border", len: 9 }, out: { at: T.name - 8, len: 8 } },
    // the name belongs to both
    { side: "across", kind: "word", say: "Mailinfra", align: "l", x: 90, y: base(small * large), size: small, s: large, in: { at: T.name - 2, from: "border", len: 13 }, keys: [{ at: T.co - 10, len: 14, s: 1, y: base(small) }] },
    { side: "across", kind: "word", say: ".co", align: "l", x: 90 + nameW + small * 0.02, y: base(small), size: small, in: { at: T.co, from: "border", len: 10 } },
    { side: "b", kind: "word", say: "sets all of that up", x: 0, y: 20, size: 104, beats: [T.sets, T.sets + 5, T.sets + 15, T.sets + 17, T.sets + 25], in: { at: T.sets, from: "border", len: 10 }, out: { at: T.start - 2, len: 8 } },
    { side: "a", kind: "word", say: "Start free", x: 0, y: -20, size: 178, beats: [T.start, T.free], in: { at: T.start, from: "border", len: 12 } },
    { side: "b", kind: "word", say: "Pay only\nwhen it works.", x: 0, y: 60, size: 124, lead: 1.05, in: { at: T.pay, from: "border", len: 13 } },
    { side: "b", kind: "sheet", say: "Oh, hello.", tone: INK, write: WHITE, size: 130, w: 680, h: 220, x: 0, y: 1000, keys: [{ at: T.hello, len: 16, curve: "soft", y: 620 }], show: [T.hello, 840], set: true },
  ],
  rest_from: 765,
  bed: [{ from: 0, to: 236, chord: ["D3", "A3"], db: -38, fall: 10 }, { from: 286, to: 520, chord: ["D3", "A3", "E4"], db: -38, fade: 24 }, { from: 560, to: 648, chord: ["B2", "F#3"], db: -38, fade: 20 }, { from: 655, to: 840, chord: ["D3", "A3", "F#4"], db: -36, fade: 24 }],
  sounds: [
    { f: 0, s: "slide", len: 16, db: -30 }, { f: T.same + 1, s: "slide", len: 12, db: -28 }, { f: T.same + 12, s: "press", note: "D3", db: -24 }, { f: T.email + 3, s: "tap", note: "D4", db: -28 }, { f: T.minute + 3, s: "tap", note: "D4", db: -28 },
    { f: T.lands + 9, s: "thud", note: "D2", db: -16 }, { f: T.spam + 3, s: "press", note: "A2", db: -20 },
    { f: T.one + 3, s: "tap", note: "A3", db: -32 }, { f: T.reply - 6, s: "slide", len: 10, db: -28 }, { f: T.reply + 3, s: "pluck", note: "F#4", db: -20 }, { f: T.reply + 7, s: "pluck", note: "A4", db: -24 },
    { f: T.nothing - 4, s: "slide", len: 10, db: -30 }, { f: T.copy + 1, s: "slide", len: 12, db: -28 }, { f: T.copy + 13, s: "press", note: "D3", db: -22 }, { f: T.changed + 4, s: "click", db: -17 }, { f: T.changed + 4, s: "pluck", note: "D4", db: -20 },
    { f: T.only, s: "slide", len: 8, db: -30 }, { f: T.from + 2, s: "press", note: "A2", db: -18 },
    { f: T.top - 6, s: "slide", len: 20, db: -26 }, { f: T.top + 10, s: "press", note: "D2", db: -20 }, { f: T.domain + 4, s: "tap", note: "D4", db: -28 },
    { f: T.bottom - 6, s: "slide", len: 20, db: -24 }, { f: T.bottom + 13, s: "press", note: "A2", db: -22 }, { f: T.sending + 4, s: "tap", note: "A4", db: -28 },
    { f: T.so - 8, s: "slide", len: 18, db: -26 }, { f: T.so + 9, s: "press", note: "D2", db: -20 }, { f: T.wrong + 4, s: "press", note: "B2", db: -20 }, { f: T.wrong + 14, s: "rim", db: -18 }, { f: T.wrong + 20, s: "tick", note: "B3", db: -30 }, { f: T.real + 4, s: "air", len: 20, db: -26 }, { f: T.real + 27, s: "deep", note: "B1", db: -20 },
    { f: T.name + 3, s: "press", note: "D2", db: -18 }, { f: T.name + 5, s: "pluck", note: "D4", db: -22 }, { f: T.start + 3, s: "tap", note: "A3", db: -28 }, { f: T.pay + 4, s: "press", note: "D3", db: -24 }, { f: T.co + 3, s: "click", db: -24 }, { f: T.sink, s: "slide", len: 22, db: -30 }, { f: T.hello + 8, s: "pluck", note: "F#4", db: -20 }, { f: T.hello + 12, s: "pluck", note: "A4", db: -23 },
  ],
};
