import { Edit, Film, keysOf } from "../kits/one-control/film";

/** Frames, all taken from the waveform of the voice. */
export const T = {
  send: 40, shrink: 43, open1: 53, err1: 60, ok1: 107, close1: 110, open2: 141, err2: 149, ok2: 188, close2: 191, open3: 217, err3: 225,
  finger: 250, ruko: 260, mat: 297, drain: 322, press: 357, details: 360, one: 411, lift: 458, leave: 477, split: 509, main: 558, flush: 604, reply: 649, okay: 696, brand: 703, free: 709, offer: 754, last: 821, end: 838,
};
export const EDITS: Edit[] = [{ at: 3, type: " email", pace: 2.6 }];
export const DOMAINS = ["yourbrandhq.co", "getyourbrand.co", "yourbrandteam.co"] as const;
const btn = "btn";
/** The second place of the film, below the first: main domain, last dialog, end. */
export const BELOW = 900;

export const film: Film = {
  id: "251-hinglish-one-control", frames: T.end, rest_from: T.offer + 9, face: "schibsted",
  look: { ground: "#2A3580", body: "#F1F0EA", ink: "#161B45", live: "#D6F24A", on: "#161B45" },
  // the body: field, dialog, card
  forms: [
    { at: 0, x: 540, y: 820, w: 900, h: 240 },
    { at: T.shrink, w: 240, len: 13 },
    { at: T.open1, w: 880, h: 700, y: 850, r: 116 },
    { at: T.close1, w: 768, h: 244, y: 890, r: "full" },
    { at: T.open2, w: 880, h: 780, y: 810, r: 116 },
    { at: T.close2, w: 768, h: 244, y: 890, r: "full" },
    { at: T.open3, w: 880, h: 920, y: 740, r: 116 },
    { at: T.details, w: 924, h: 720, y: 750, r: 104, len: 20 },
    { at: T.one + 12, h: 560, y: 825, r: 104, len: 18 },
    { at: T.leave, h: 200, y: 860, r: 100, len: 18 },
    { at: T.split, y: 980, len: 16 },
    // it goes down on its own, the camera goes with it, the three stay where they are
    { at: T.main, w: 900, h: 420, y: BELOW + 820, r: 116, len: 24 },
    { at: T.flush, h: 660, lift: 0, len: 16 },
    // the last dialog comes down from the three
    { at: T.reply - 3, o: 0, len: 5, curve: "soft" },
    { at: T.reply, w: 820, h: 150, y: BELOW - 70, r: "full", lift: 1, o: 1, curve: "cut" },
    { at: T.reply + 1, w: 880, h: 820, y: BELOW + 740, r: 116, len: 20 },
    { at: T.brand, w: 924, h: 320, y: BELOW + 630, r: 160, len: 18 },
    { at: T.free, h: 510, y: BELOW + 725, r: 160, len: 16 },
    { at: T.offer, h: 610, y: BELOW + 775, r: 160, len: 18 },
  ],
  more: {
    // the live button: one thing that wanders through the whole film
    btn: [
      { at: 0, x: 866, y: 820, w: 172, h: 172, fill: "live" },
      { at: T.shrink, x: 540, len: 13 },
      { at: T.open1, y: 890, w: 720, h: 196 },
      { at: T.drain, y: 1085, w: 400, h: 124, len: 16 },
      { at: T.details, x: 268, y: 505, w: 308, h: 124, len: 20 },
      // it goes out under one word and comes up under the next, it never crosses a third
      { at: T.one, w: 200, h: 60, o: 0, len: 8, curve: "soft" },
      { at: T.one + 14, x: 734, y: 825, w: 330, h: 76, curve: "cut" },
      { at: T.one + 14, w: 460, h: 128, o: 1, len: 13 },
      { at: T.lift, w: 330, h: 76, o: 0, len: 7, curve: "soft" },
      { at: T.lift + 6, x: 304, y: 675, w: 240, h: 70, curve: "cut" },
      { at: T.lift + 6, w: 372, h: 124, o: 1, len: 12 },
      { at: T.leave, x: 540, y: 490, w: 924, h: 220, len: 18 },
      { at: T.split, y: 520, w: 820, h: 150, lift: 0.4, len: 14 },
      { at: T.reply, y: BELOW - 70, curve: "cut" },
      { at: T.reply + 1, y: BELOW + 972, w: 720, h: 196, lift: 1, len: 20 },
      { at: T.brand, y: BELOW + 630, w: 844, h: 240, len: 18 },
    ],
    // two more that come out from behind it
    up: [{ at: 0, x: 540, y: 520, w: 760, h: 140, fill: "live", lift: 0.4 }, { at: T.split + 3, y: 332, w: 820, h: 150, len: 16 }],
    low: [{ at: 0, x: 540, y: 520, w: 760, h: 140, fill: "live", lift: 0.4 }, { at: T.split + 12, y: 708, w: 820, h: 150, len: 16 }],
  },
  says: [
    { say: "Cold email", in: 0, out: T.shrink + 2, last: 20, size: 108, side: "l", dx: 92, own: true },
    { say: "Error", in: T.err1, out: T.close1 + 2, size: 180, edge: "b", dy: -548 },
    { say: "OK", in: T.open1 + 5, out: T.mat, size: 92, within: btn },
    { say: "Error", in: T.err2, out: T.close2 + 2, size: 246, edge: "b", dy: -580 },
    { say: "Error", in: T.err3, out: T.ruko, size: 320, edge: "b", dy: -656 },
    { say: "Ruko.", in: T.ruko, out: T.details + 2, size: 236, edge: "b", dy: -632 },
    { say: "OK mat dabao.", in: T.mat, out: T.details + 2, last: 314, size: 92, edge: "b", dy: -310, own: true },
    { say: "Details", in: T.err1 + 8, out: T.close1 + 2, size: 56, edge: "b", dy: -115, dx: -28, own: true },
    { say: "Invoice", in: T.details + 18, out: T.leave + 2, size: 62, side: "l", dx: 74, own: true },
    { say: "yourbrand.co", in: T.details + 12, out: T.split, size: 62, side: "r", dx: -73, own: true },
    { say: "Error", in: 437, out: T.lift, size: 44, dx: 194, dy: 128, own: true },
    { say: "Cold email", in: T.leave + 8, out: T.split + 2, last: 488, size: 116, within: btn, own: true },
    { say: DOMAINS[0], in: T.split + 8, out: T.main + 24, size: 74, loose: true, within: "up" },
    { say: DOMAINS[1], in: T.split + 5, out: T.reply - 1, size: 74, loose: true, within: btn },
    { say: DOMAINS[2], in: T.split + 17, out: T.main + 24, size: 74, loose: true, within: "low" },
    { say: "Main domain", in: T.main + 8, out: T.flush + 1, last: 583, size: 62, dy: -92, own: true },
    { say: "yourbrand.co", in: T.main + 9, out: T.flush + 1, last: 583, size: 124, dy: 40, own: true },
    { say: "Haath mat\nlagao.", in: T.flush + 6, out: T.reply, last: 630, size: 162, lead: 0.98, dy: 56, own: true },
    { say: "Reply\naaya hai.", in: [656, 672, 682], out: T.brand + 2, size: 172, dx: -5, lead: 0.98, edge: "t", dy: 276 },
    { say: "OK", in: T.reply + 9, out: T.brand + 2, size: 92, within: btn },
    { say: "Mailinfra.co", in: T.brand + 5, out: T.end + 20, size: 128, within: btn },
    { say: "Free mein start karo.", in: 716, out: T.end + 20, last: 740, size: 78, edge: "t", dy: 398 },
    { say: "Paise tab, jab kaam kare.", in: T.offer + 3, out: T.end + 20, size: 62, edge: "t", dy: 496 },
  ],
  lens: [
    { at: 0, v: [540, 960, 1] }, { at: 276, v: [540, 930, 1.34], len: 24 }, { at: T.details, v: [540, 960, 1], len: 22 },
    { at: T.one + 8, v: [734, 885, 2.12], len: 22 }, { at: T.lift + 3, v: [540, 960, 1], len: 22 }, { at: T.main, v: [540, BELOW + 947, 1.1], len: 24 }, { at: T.reply, v: [540, BELOW + 960, 1], len: 20 },
  ],
  presses: [
    { at: T.send, within: btn, depth: 0.08 }, { at: T.ok1, within: btn, depth: 0.05 }, { at: T.ok2, within: btn, depth: 0.05 },
    { at: T.finger, hold: T.mat - T.finger, within: btn, depth: 0.05 }, { at: T.press, within: btn, depth: 0.06 }, { at: T.okay, within: btn, depth: 0.05 }, { at: T.last, within: btn, depth: 0.04 },
  ],
  grounds: [["ink", 0]],
  fx_db: 9.5,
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
    { f: T.one + 19, s: "thud", note: "D2", db: -20 },
    { f: 437, s: "tom", note: "A2", db: -21 }, { f: 441, s: "tom", note: "F2", db: -20 },
    { f: T.lift + 10, s: "tick", note: "D4", db: -28 }, { f: T.leave + 2, s: "pop", note: "A4", db: -23 },
    { f: T.split + 5, s: "pop", note: "D5", db: -23 }, { f: T.split + 14, s: "pop", note: "F5", db: -23 },
    { f: T.main + 8, s: "air", len: 18, db: -30 },
    { f: T.flush + 6, s: "thud", note: "A2", db: -20 },
    { f: T.reply + 8, s: "glass", note: "F#4", db: -23 }, { f: T.reply + 14, s: "glass", note: "A4", db: -22 },
    { f: T.okay, s: "tap", note: "D4", db: -18 }, { f: T.free + 4, s: "tick", note: "D4", db: -28 }, { f: T.brand + 8, s: "glass", note: "D5", db: -24 },
    { f: T.offer + 4, s: "tick", note: "A4", db: -28 },
    { f: T.last, s: "tap", note: "D4", db: -21 }, { f: T.last + 5, s: "glass", note: "D5", db: -25 },
  ],
};
