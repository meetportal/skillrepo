import { clicksOf, Stop } from "../kits/one-control";
import { Edit, Film, keysOf } from "../kits/one-control/film";

/** Frames, all taken from the waveform of the voice. */
export const T = {
  send: 40, shrink: 43, open1: 53, err1: 60, ok1: 107, close1: 110, open2: 141, err2: 149, ok2: 188, close2: 191, open3: 217, err3: 225,
  finger: 250, ruko: 260, mat: 297, drain: 322, press: 357, details: 360, one: 411, lift: 460, leave: 474, wheel: 508, main: 559, flush: 604, reply: 650, okay: 696, brand: 704, offer: 754, last: 821, end: 838,
};
export const EDITS: Edit[] = [{ at: 3, type: " email", pace: 2.6 }];
export const STOPS: Stop[] = [{ at: 511, to: 1, len: 15 }, { at: 523, to: 2, len: 20 }];
export const DOMAINS = ["yourbrand.co", "tryyourbrand.co", "getyourbrand.co", "yourbrandteam.co"];
const btn = "btn";

export const film: Film = {
  id: "251-hinglish-one-control", frames: T.end, rest_from: T.offer + 9, face: "schibsted",
  look: { ground: "#2A3580", body: "#F1F0EA", ink: "#161B45", live: "#D6F24A", on: "#161B45" },
  // the body: field, dialog, card
  forms: [
    { at: 0, x: 540, y: 820, w: 900, h: 240 },
    { at: T.shrink, w: 240, len: 13 },
    { at: T.open1, w: 880, h: 680, y: 840, r: 116 },
    { at: T.close1, w: 768, h: 244, y: 890, r: "full" },
    { at: T.open2, w: 880, h: 760, y: 800, r: 116 },
    { at: T.close2, w: 768, h: 244, y: 890, r: "full" },
    { at: T.open3, w: 880, h: 900, y: 730, r: 116 },
    { at: T.details, w: 924, h: 720, y: 750, r: 104, len: 20 },
    { at: T.one, h: 560, y: 825, r: 104, len: 18 },
    { at: T.leave, h: 320, y: 960, len: 18 },
    { at: T.main, w: 900, h: 360, y: 810, len: 20 },
    { at: T.reply, w: 620, h: 150, y: 460, r: "full", curve: "cut" },
    { at: T.reply + 1, w: 880, h: 820, y: 740, r: 116, len: 20 },
    { at: T.brand, h: 648, y: 754, len: 18 },
    { at: T.offer, h: 736, y: 798, len: 18 },
  ],
  more: {
    // the live button: one thing that wanders through the whole film
    btn: [
      { at: 0, x: 866, y: 820, w: 172, h: 172, fill: "live" },
      { at: T.shrink, x: 540, len: 13 },
      { at: T.open1, y: 890, w: 720, h: 196 },
      { at: T.drain, y: 1085, w: 400, h: 124, len: 16 },
      { at: T.details, x: 290, y: 505, w: 344, h: 124, len: 20 },
      { at: T.one, x: 734, y: 825, w: 460, h: 128, len: 18 },
      { at: T.lift, x: 304, y: 675, w: 372, h: 124, len: 14 },
      { at: T.leave, x: 540, y: 520, w: 924, h: 220, len: 18 },
      { at: T.wheel, y: 512, h: 460, r: 104, len: 14 },
      { at: T.main, y: 460, w: 620, h: 150, r: "full", len: 20 },
      { at: T.reply, y: 972, w: 720, h: 196, len: 20 },
      { at: T.brand, y: 900, w: 760, len: 18 },
    ],
  },
  says: [
    { say: "Cold email", in: 0, out: T.shrink + 2, last: 20, size: 108, side: "l", dx: 92, own: true },
    { say: "Error", in: T.err1, out: T.close1 + 2, size: 180, edge: "b", dy: -528 },
    { say: "OK", in: T.open1 + 5, out: T.mat, size: 92, within: btn },
    { say: "Error", in: T.err2, out: T.close2 + 2, size: 246, edge: "b", dy: -560 },
    { say: "Error", in: T.err3, out: T.ruko, size: 320, edge: "b", dy: -636 },
    { say: "Ruko.", in: T.ruko, out: T.details + 2, size: 236, edge: "b", dy: -612 },
    { say: "OK mat dabao.", in: T.mat, out: T.details + 2, last: 314, size: 92, edge: "b", dy: -290, own: true },
    { say: "Details", in: T.err1 + 8, out: T.close1 + 2, size: 56, edge: "b", dy: -95, dx: -28, own: true },
    { say: "Invoice", in: T.details + 18, out: T.main + 2, size: 62, side: "l", dx: 74, own: true },
    { say: "yourbrand.co", in: T.details + 12, out: T.main, size: 62, side: "r", dx: -73, own: true },
    { say: "Cold email", in: T.leave + 8, out: T.wheel + 2, last: 488, size: 116, within: btn, own: true },
    { say: "getyourbrand.co", in: 534, out: T.main + 4, size: 94, within: btn, own: true },
    { say: "Main domain", in: T.main + 7, out: T.flush + 1, last: 583, size: 60, dy: -84, own: true },
    { say: "yourbrand.co", in: T.main + 9, out: T.reply, last: 583, size: 118, dy: 36, own: true },
    { say: "Haath mat lagao.", in: T.flush + 1, out: T.reply, last: 630, size: 68, dy: -84, own: true },
    { say: "Reply\naaya hai.", in: [658, 672, 682], out: T.brand + 2, size: 180, lead: 0.98, edge: "t", dy: 276 },
    { say: "OK", in: T.reply + 9, out: T.brand + 2, size: 92, within: btn },
    { say: "Mailinfra.co", in: T.brand + 5, out: T.end, size: 140, edge: "t", dy: 188 },
    { say: "Free mein start karo.", in: 713, out: T.end, last: 740, size: 66, within: btn },
    { say: "Paise tab, jab kaam kare.", in: T.offer + 3, out: T.end, size: 56, edge: "b", dy: -84, color: "quiet" },
  ],
  lens: [{ at: 0, v: [540, 960, 1] }, { at: 276, v: [540, 930, 1.42], len: 24 }, { at: T.details, v: [540, 960, 1], len: 22 }],
  presses: [
    { at: T.send, on: btn, depth: 0.08 }, { at: T.ok1, on: btn, depth: 0.05 }, { at: T.ok2, on: btn, depth: 0.05 },
    { at: T.finger, hold: T.mat - T.finger, on: btn, depth: 0.05 }, { at: T.press, on: btn, depth: 0.06 }, { at: T.okay, on: btn, depth: 0.05 }, { at: T.last, on: btn, depth: 0.04 },
  ],
  grounds: [["ink", 0]],
  bed: [
    { from: 0, to: T.finger + 2, chord: ["D2", "A2", "F3"], db: -37, fade: 20, fall: 6 },
    { from: T.press, to: T.reply + 6, chord: ["Bb2", "F3", "D3"], db: -37, fade: 24, fall: 20 },
    { from: T.reply, to: T.end, chord: ["D2", "A2", "F#3", "D4"], db: -35, fade: 20, fall: 24 },
  ],
  sounds: [
    ...keysOf(EDITS).map((k, i) => ({ f: k.f, s: "key", db: -27 - (i % 3) })),
    { f: T.send, s: "tap", note: "D4", db: -20 },
    // the error: two low notes that fall, every round a little fuller
    { f: T.err1, s: "tom", note: "A3", db: -22 }, { f: T.err1 + 4, s: "tom", note: "F3", db: -22 },
    { f: T.ok1, s: "tap", note: "D4", db: -20 },
    { f: T.err2, s: "tom", note: "A3", db: -20 }, { f: T.err2 + 4, s: "tom", note: "F3", db: -20 },
    { f: T.ok2, s: "tap", note: "D4", db: -20 },
    { f: T.err3, s: "tom", note: "A2", db: -18 }, { f: T.err3 + 4, s: "tom", note: "F2", db: -17 },
    { f: T.finger, s: "tap", note: "D4", db: -20 },
    { f: T.mat + 1, s: "click", db: -24 },
    { f: T.drain + 8, s: "air", len: 14, db: -31 },
    { f: T.press, s: "tap", note: "F4", db: -20 },
    { f: T.details + 12, s: "tick", note: "D4", db: -28 }, { f: T.details + 18, s: "tick", note: "F4", db: -28 }, { f: T.details + 24, s: "tick", note: "A4", db: -28 },
    { f: T.one + 9, s: "thud", note: "D2", db: -20 },
    { f: T.lift + 6, s: "tick", note: "D4", db: -28 }, { f: T.leave + 2, s: "pop", note: "A4", db: -23 },
    ...clicksOf(STOPS).map((f, i) => ({ f, s: "click", db: -23 - i })),
    { f: T.main + 9, s: "tap", note: "A3", db: -25 },
    { f: T.flush + 8, s: "thud", note: "A2", db: -20 },
    { f: T.reply + 8, s: "glass", note: "F#4", db: -23 }, { f: T.reply + 14, s: "glass", note: "A4", db: -22 },
    { f: T.okay, s: "tap", note: "D4", db: -18 }, { f: T.brand + 6, s: "glass", note: "D5", db: -24 },
    { f: T.offer + 4, s: "tick", note: "A4", db: -28 },
    { f: T.last, s: "tap", note: "D4", db: -21 }, { f: T.last + 5, s: "glass", note: "D5", db: -25 },
  ],
};
