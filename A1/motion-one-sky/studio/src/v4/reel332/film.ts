import { dotAt, Film, Form, sunThrough, Word } from "../kits/one-sky";

// Word starts from the waveform (tools/voice_onsets.py)
const T = { nine: 9, you: 51, big: 84, marked: 127, spam: 145, your: 183, also: 223, because: 271, real: 319, so: 357, run: 380, back: 414, cold: 446, own: 483, same: 526, reply: 563, reply2: 589, and: 619, paid: 653, start: 693, name: 726, only: 776 };
const N = 838;

const look: Film["look"] = { sky: "clear", horizon: 1240, lens: 2400, ground: "#B5A797", forms: "#94877B", font: "redhat", wght: 500, disc: 35 };
const nine: Word = { id: "nine", text: "Nıne", x: 540, y: 740, size: 430, at: -20, how: "cut", out: 52 };
const dot = dotAt({ look } as Film, nine);
const sun = sunThrough({ look }, dot.x, dot.y, 9, { rise: 6, set: 18, to: 16 });

const TOWER = { x: 700, y: 1350, w: 240, h: 520, d: 100 }, CUT = T.cold - 4;
const slab = (id: string, off: number, x: number, k: number): Form => ({
  id, kind: "block", ...TOWER, x: TOWER.x + off, w: 110, at: CUT, lights: k < 2 ? [{ x: 0.3, y: 0.2, w: 0.4, h: 0.34, on: [T.reply, T.reply2][k]! }] : [],
  moves: [{ at: CUT + 6, len: 30, h: 150, w: 130 }, { at: CUT + 26 + k * 3, len: 24, curve: "glide", x, y: 1330 }, { at: 676 + k * 4, len: 22, h: 0 }],
});

export const film: Film = {
  id: "332-english-one-sky", frames: N, look, sun,
  time: [
    { at: 0, h: 8.2 }, { at: 0, len: 20, h: 9, curve: "glide" }, { at: 20, len: 90, h: 9.3, curve: "even" },
    { at: 104, len: 56, h: 13 }, { at: 160, len: 104, h: 16.8, curve: "even" }, { at: 262, len: 40, h: 19 }, { at: 302, len: 60, h: 19.8, curve: "even" },
    { at: 400, len: 1, h: 9, curve: "cut" }, { at: 438, len: 86, h: 9.3, curve: "even" },
    { at: 522, len: 50, h: 15 }, { at: 570, len: 50, h: 16.7, curve: "even" }, { at: 616, len: 36, h: 18.9 }, { at: 652, len: 24, h: 19.1, curve: "even" }, { at: 672, len: 40, h: 30.25, curve: "calm" }, { at: 712, len: 130, h: 31.05, curve: "even" },
  ],
  forms: [
    { id: "invoice", kind: "block", x: 220, y: 1440, w: 250, h: 180, d: 150, tone: "#E8DDCB", print: { text: "invoice", size: 60, wght: 600, y: 0.36 }, keep: [{ at: T.paid, len: 12, v: 1 }], moves: [{ at: 676, len: 24, h: 0 }] },
    { id: "campaign", kind: "block", ...TOWER, h: 0, out: CUT, print: { text: "campaign", size: 50, wght: 600, y: 0.08, at: T.big - 4, out: CUT - 10 }, moves: [{ at: T.you + 14, len: 22, h: TOWER.h, curve: "glide" }] },
    slab("one", -65, 500, 0), slab("two", 0, 710, 1), slab("three", 65, 920, 2),
  ],
  words: [
    nine,
    { id: "morning", text: "in the morning.", x: 540, y: 890, size: 110, at: 18, beats: [18, 20, 23], out: 54 },
    { id: "send", text: "You hit\nsend.", x: 80, y: 620, size: 190, align: "l", at: T.you - 1, beats: [T.you - 1, T.you + 8, T.you + 14], out: 112 },
    { id: "spam", text: "Marked as", x: 80, y: 480, size: 130, align: "l", at: T.marked - 2, out: 176 },
    { id: "spam2", text: "spam.", x: 76, y: 770, size: 330, align: "l", at: T.spam - 2, out: 176 },
    { id: "yours", text: "Your invoice.", x: 80, y: 560, size: 140, align: "l", at: T.your - 2, out: 262 },
    { id: "also", text: "Also in spam.", x: 80, y: 710, size: 140, align: "l", at: T.also - 3, out: 264 },
    { id: "domain", text: "All from your\nreal domain.", x: 540, y: 600, size: 150, at: 284, out: 362 },
    { id: "again", text: "Run that\nday again.", x: 540, y: 560, size: 200, at: T.run - 2, out: 430 },
    { ...nine, id: "nine2", at: 426, how: "haze", out: 458 },
    { id: "own", text: "Cold email gets\nits own domains.", x: 540, y: 660, size: 130, at: 456, out: 524 },
    { id: "same", text: "Same\nmorning.", x: 540, y: 620, size: 190, at: T.same - 2, out: 560 },
    { id: "reply", text: "Reply.", x: 80, y: 600, size: 190, align: "l", at: T.reply - 2, out: 630 },
    { id: "reply2", text: "Reply.", x: 420, y: 800, size: 190, align: "l", at: T.reply2 - 2, out: 630 },
    { id: "paid", text: "Paid.", x: 540, y: 760, size: 380, at: T.paid - 2, out: 690 },
    { id: "start", text: "Start free.", x: 540, y: 620, size: 210, at: 696 },
    { id: "only", text: "Pay only when it works.", x: 540, y: 760, size: 84, at: T.only - 13 },
    { id: "name", text: "Mailinfra.co", x: 540, y: 1306, size: 160, wght: 600, at: T.name - 12, stand: true, how: "rise", len: 26 },
  ],
  panes: [{ at: 362, len: 28, n: 9, hours: [5.3, 6.1, 7, 9, 12, 16, 17.8, 18.5, 19.4], step: 1, close: 410, shut: 22 }],
  rest_from: 763,
  air: -40,
  bed: [
    { from: 0, to: 236, chord: ["D2", "A2", "F#3", "E4"], db: -36, fade: 20, fall: 20 },
    { from: 222, to: 366, chord: ["B1", "F#2", "D3"], db: -36, fade: 24, fall: 10 },
    { from: 436, to: 640, chord: ["D2", "A2", "F#3", "E4"], db: -36, fade: 20, fall: 30 },
    { from: 630, to: 700, chord: ["G2", "D3", "B3"], db: -36, fade: 20, fall: 20 },
    { from: 690, to: N, chord: ["D2", "A2", "D3", "F#3", "A3"], db: -35, fade: 24, fall: 12 },
  ],
  sounds: [
    { f: 18, s: "bell", note: "D5", db: -20 },                                                  // the sun is the dot
    { f: 65, s: "stretch", note: "D2", to: "A2", len: 18, db: -24 }, { f: 82, s: "thud", note: "D2", db: -19 },
    { f: T.spam, s: "knock", note: "A2", db: -24 },
    { f: 200, s: "brush", len: 34, db: -25 }, { f: T.also, s: "deep", note: "B1", db: -21 },     // the shadow has arrived
    { f: 276, s: "bell", note: "B3", db: -28 },
    ...["A5", "F#5", "E5", "D5", "B4", "A4", "F#4", "E4", "D4"].map((note, i) => ({ f: 372 + i * 3, s: "pluck", note, db: -25, pan: -0.6 + i * 0.15 })),
    { f: 424, s: "air", len: 30, db: -26 }, { f: 436, s: "bell", note: "D5", db: -19 },          // and it is nine again
    ...["D3", "F#3", "A3"].map((note, i) => ({ f: 470 + i * 3, s: "knock", note, db: -22, pan: -0.3 + i * 0.3 })),
    { f: T.reply, s: "glass", note: "F#4", db: -22 }, { f: T.reply2, s: "glass", note: "A4", db: -22 }, { f: T.paid, s: "glass", note: "D5", db: -18 }, { f: T.paid, s: "deep", note: "D2", db: -24 },
    { f: 714, s: "stretch", note: "D3", to: "A3", len: 22, db: -28 }, { f: 728, s: "bell", note: "D5", db: -22 }, { f: 764, s: "pluck", note: "A4", db: -27 }, { f: 820, s: "bell", note: "A4", db: -27 },
  ],
};
