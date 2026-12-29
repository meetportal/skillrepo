import { Film, hug } from "../kits/one-control/film";

const face = "figtree";
const W = (say: string, size: number, air: number) => hug({ face }, { say, size }, air);
export const T = { press: 34, ring: 40, tick: 68, sw: 92, flip: 112, slide: 138, wheel: 182, field: 246, send: 296, split: 304, wait: 340, say: 392, end: 420 };

/** One lamp, one control: every part of the kit once, 16 seconds. Data only; the picture is in index.tsx. */
export const film: Film = {
  id: "starter-one-control", frames: 480, rest_from: 432, face,
  look: { ground: "#E9DFC9", body: "#35202B", ink: "#F7EFE2", live: "#FFB02E", on: "#35202B" },
  forms: [
    { at: 0, x: 540, y: 820, w: W("Good night", 104, 96), h: 236, r: "full" },
    { at: T.ring, w: 236, len: 18 },
    { at: T.sw, w: 640, h: 236, len: 18 },
    { at: T.slide, w: 860, h: 236, len: 18 },
    { at: T.wheel, w: 720, h: 620, r: 108, len: 20 },
    { at: T.field, w: 860, h: 220, r: "full", len: 20 },
    { at: T.split, w: 600, len: 18 },
    { at: T.wait, w: 300, x: 540, len: 18 },
    { at: T.say, w: W("Sleep well.", 120, 104), h: 260, len: 18 },
  ],
  says: [
    { say: "Good night", in: 0, out: T.ring + 2, size: 104, how: "cut" },
    { say: "Lamp", in: T.sw + 5, out: T.slide + 2, size: 92, side: "l", dx: 84 },
    { say: "warm", in: T.wheel + 5, out: T.field + 2, size: 128, own: true },
    { say: "ten more pages", in: T.field + 5, out: T.split + 2, last: T.field + 42, size: 84, side: "l", dx: 76, own: true },
    { say: "Sleep well.", in: T.say + 5, out: 480, size: 120 },
  ],
  presses: [{ at: T.press }, { at: T.send, depth: 0.025 }],
  grounds: [["sand", 0]],
  bed: [{ from: 0, to: 480, chord: ["D2", "A2", "F#3"], db: -36, fade: 40 }],
  sounds: [
    { f: T.press, s: "tap", note: "D4", db: -20 }, { f: T.tick, s: "pluck", note: "A4", db: -22 }, { f: T.flip, s: "click", db: -22 },
    { f: T.send, s: "tap", note: "D4", db: -20 }, { f: T.say + 6, s: "glass", note: "D5", db: -26 },
  ],
};
