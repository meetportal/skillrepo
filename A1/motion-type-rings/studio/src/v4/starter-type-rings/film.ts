import { Film, lineUp, spin, steps } from "../kits/type-rings";

// Starter: an orchard shop. A pear is ripe for one day. Eighteen seconds, no voice; shows every part of the kit once.
export const T = { step: 34, spin: 124, wide: 212, close: 220, line: 274, spokes: 326, name: 436 };

export const film: Film = {
  id: "starter-type-rings", frames: 560,
  look: { ground: "#CFD673", ink: "#3B1B2C", quiet: "#A9B154", accent: "#F7F6E4", font: "brygada", wght: 700 },
  rings: [
    { name: "state", r: 620, size: 170, items: ["Not yet.", "Not yet.", "Not yet.", "Now.", "Too late."], quiet: "quiet", flat: true, show: [0, T.spokes] },
    { name: "wait", r: 420, size: 58, items: ["wait", "a little"], copies: 4, spread: "fill", sep: "·", part: 0, reads: false, show: [T.wide - 10, T.spokes] },
    { name: "verb", align: "out", r: 310, size: 130, items: ["Pick", "Smell", "Eat", "Slice", "Pack", "Share"], set: "spoke", quiet: "quiet", at: [-760, 0], show: [T.spokes, T.name], copies: 2 },
    { name: "what", r: 690, size: 130, items: ["it today.", "a plum.", "the box.", "one more."], set: "spoke", quiet: "quiet", at: [-760, 0], show: [T.spokes, T.name], copies: 5 },
    { name: "until", r: 464, size: 58, items: ["Open until they are gone."], spread: "run", read: "bottom", show: [T.name, 560] },
  ],
  ticks: [{ name: "marks", r: 580, n: 60, len: 16, w: 4, every: { n: 12, len: 40, w: 8 }, color: "quiet", show: [0, T.spokes] }],
  hands: [{ name: "hand", r0: 0, r1: 380, w: 10, dot: 26, color: "accent", trace: { r: 380, w: 10 }, show: [T.wide, T.spokes] }],
  covers: [{ name: "shutter", at: [-760, 0], r0: 0, r1: 1500, hole: [-60, 240], show: [T.spokes, T.name] }],
  bands: [{ name: "round", r: 380, w: 10, part: 0, color: "accent", show: [T.name, 560] }],
  turns: [
    { at: 0, ring: "state", by: -24, len: 1, curve: "cut" }, { at: 1, ring: "state", to: 0, len: 12 },
    ...steps("state", [1, 2], T.step + 4, 30),
    ...spin("state", { at: T.spin - 20, speed: 7, up: 10, hold: 22, brake: 34, to: "Now." }),
    { at: T.wide + 10, ring: "hand", to: 0, full: 1, len: 50, curve: "hand" },
    { at: T.line, ring: "state", to: "Too late.", len: 14 },
    { at: T.spokes, ring: "verb", by: -120, len: 1, curve: "cut" }, { at: T.spokes, ring: "what", by: 130, len: 1, curve: "cut" },
    ...lineUp({ verb: "Eat", what: "it today." }, T.spokes + 2, { len: 40, lag: 6 }),
    { at: T.name, ring: "until", by: -150, len: 1, curve: "cut" }, { at: T.name + 4, ring: "until", to: 0, len: 40, dir: 1, curve: "glide" },
  ],
  changes: [
    { at: T.close, ring: "wait", part: 1, len: 46, curve: "hand" },
    { at: T.name + 6, ring: "round", part: 1, len: 40, curve: "hand" },
    { at: T.spokes + 62, ring: "shutter", hole: [80, 100], len: 20 },
    { at: T.name + 46, ring: "until", open: 1, len: 30, curve: "hand" },
  ],
  views: [
    { at: 0, on: "state", to: [540, 620], zoom: 1 },
    { at: T.wide - 8, on: [0, 0], to: [540, 820], zoom: 0.62, len: 26 },
    { at: T.line - 8, on: "state", to: [540, 700], zoom: 1, len: 22 },
    { at: T.spokes, on: [0, 0], to: [540, 820], zoom: 1, len: 1, curve: "cut" },
  ],
  says: [
    { say: "The pear\ncalendar", x: 540, y: 1010, size: 74, in: 0, out: T.spin - 30, leave: "rise" },
    { say: "Orchard Lane", x: 540, y: 858, size: 104, in: T.name + 10, how: "rise" },
  ],
  rest_from: T.name + 44, grounds: [["#CFD673", 0]],
  bed: [{ from: 0, to: 560, chord: ["D2", "A2", "F#3"], db: -46, bright: 0.25, fade: 40 }],
  sounds: [
    { f: T.step + 10, s: "notch", note: "D5", db: -20 }, { f: T.step + 40, s: "notch", note: "D5", db: -20 },
    { f: T.spin - 20, s: "wheel", len: 66, rate: 20, end: 3, note: "A4", db: -24 }, { f: T.spin + 46, s: "lock", note: "A3", db: -15 },
    { f: T.close, s: "whirr", len: 46, note: "D3", db: -30 }, { f: T.close + 46, s: "lock", note: "F#4", db: -18 }, { f: T.line + 8, s: "thud", note: "D2", db: -14 },
    { f: T.spokes + 32, s: "notch", note: "A4", db: -20 }, { f: T.spokes + 38, s: "lock", note: "D4", db: -16 }, { f: T.name + 46, s: "glass", note: "D4", db: -18 },
  ],
};
