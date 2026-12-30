import type { Film } from "../kits/live-edit/model";

/** Raat ke do baje. One person, one plan. What is taken back is the lesson. */
export const film: Film = {
  id: "257-hinglish-live-edit", frames: 840, rest_from: 746, voice: true,
  look: { ground: "#2A1812", ink: "#CFE4EC", pale: "#64544E", font: "bricolage", size: 126, wght: 560, lead: 1.13, gap: 0.62, track: -0.022, dry: 36 },
  cast: {
    me: { name: "", color: "#FFB126", hand: "quick", flag: "never", note: "E4", db: -28 },
    world: { name: "", color: "#FF8C78", ghost: true, dry: Infinity, note: "C3" },
  },
  // the morning after two weeks: the same two colours, changed over
  hours: [{ at: 540, len: 38, ground: "#CFE4EC", ink: "#2A1812", pale: "#93A3A8", sel: "#FFB126", cast: { me: "#B24A08", world: "#B24A08" } },
    // and the light goes out: he sleeps, it goes on working
    { at: 764, len: 32, from: "t", ground: "#2A1812", ink: "#CFE4EC", pale: "#A89D98", cast: { me: "#FFB126", world: "#FFB126" } }],
  text: [{ id: "hour", say: "Raat ke\n", size: 84, wght: 600, lead: 1.02 }],
  edits: [
    { at: 0, by: "me", enter: true, line: "hour" },
    { at: 4, by: "me", type: "do baje.", line: "hour", words: [4, 14], pace: 2.2 },
    // the plan, with the voice
    { at: 44, by: "me", open: "plan", after: "hour", gap: 4.6 },
    { at: 62, by: "me", type: "Poori list ko\ncold email,\nmain domain se.", line: "plan", words: [62, 86, 104, 118, 127, 137, 143, 151], pace: 1.4 },
    // what comes back cannot be taken back
    { at: 172, open: "out", after: "plan", size: 180, wght: 600, lead: 1.02, gap: 0.42, len: 1 },
    { at: 177, by: "world", put: "Bounce.", line: "out" },
    { at: 212, by: "world", put: "\nSpam.", line: "out" },
    { at: 224, by: "me", enter: true, line: "out" },
    { at: 233, by: "me", erase: "Bounce. Spam.", pace: 1.1 },
    { at: 257, by: "me", leave: true },
    { at: 258, by: "world", put: "Bounce.", line: "out" },
    { at: 265, by: "world", put: "\nSpam.", line: "out" },
    { at: 283, by: "world", put: "\nInvoice bhi.", line: "out" },
    { at: 308, by: "me", enter: true, line: "out" },
    { at: 316, by: "me", erase: "Invoice bhi.", pace: 0.7 },
    { at: 332, by: "world", put: "Invoice bhi.", line: "out" },
    { at: 331, by: "me", leave: true },
    // so the cause has to go
    { at: 352, pale: "Poori list ko cold email,", len: 1 },
    { at: 352, pale: "#out", len: 1 },
    { at: 378, by: "me", select: "main", len: 11 },
    { at: 411, by: "me", type: "alag", pace: 3 },
    { at: 422, light: "Poori list ko cold email,", len: 1 },
    { at: 422, light: "#out", len: 1 },
    { at: 437, cut: "Invoice bhi." },
    { at: 453, by: "me", select: "Poori list ko", len: 7 },
    { at: 461, by: "me", type: "Roz thode", words: [461, 473], pace: 1.7 },
    { at: 490, drop: "out" },
    // the sentence is begun by one and finished by the other
    { at: 508, by: "me", open: "later", after: "plan", type: "Do hafte baad,", words: [516, 528, 534], pace: 1.3 },
    { at: 581, by: "world", put: "\nreply aaya.", line: "later" },
    // a whole plan becomes one word
    { at: 630, by: "me", select: "#plan", len: 20 },
    { at: 654, drop: "plan", len: 18, crisp: true },
    { at: 654, by: "me", open: "brand", before: "later", type: "Mailinfra.co", size: 180, wght: 640, track: -0.026, gap: 4.6, end: 677, len: 18 },
    { at: 704, drop: "later", len: 14, crisp: true },
    { at: 706, by: "me", open: "free", after: "brand", type: "Free mein start karo.", size: 84, wght: 520, gap: 0.62, end: 725 },
    { at: 726, by: "me", open: "pay", after: "free", type: "Paise tab, jab kaam kare.", size: 84, wght: 520, gap: 0.08, end: 746 },
    // the light goes out: he sleeps, it goes on working
    { at: 762, by: "me", leave: true },
    { at: 778, open: "again", after: "pay", size: 126, wght: 560, gap: 0.66, len: 1 },
    { at: 795, by: "world", put: "Reply aaya.", line: "again" },
    { at: 795, pale: "#free", len: 1 },
    { at: 795, pale: "#pay", len: 1 },
    { at: 812, by: "world", put: "\nReply aaya.", line: "again" },
  ],
  view: [
    { at: 0, to: "#hour", when: 30, zoom: 2.7, y: 780 },
    { at: 40, to: "#plan", when: 165, zoom: 1, y: 488, len: 28 },
    { at: 346, to: "main", when: 376, zoom: 2.9, len: 28, y: 780 },
    { at: 422, to: "#plan", when: 445, zoom: 1, y: 488, len: 22 },
    { at: 552, to: "#later", when: 610, zoom: 1.1, y: 830, len: 28 },
    { at: 606, to: "#plan", when: 625, zoom: 1, y: 560, len: 22 },
    { at: 652, to: "#brand", when: 686, zoom: 1, y: 600, len: 24 },
    { at: 797, to: "#brand", when: 838, zoom: 1.024, y: 600, len: 43 },
  ],
  fx_db: 14,
  sounds: [
    { f: 177, s: "thud", note: "A2", db: -24 }, { f: 212, s: "thud", note: "E2", db: -24 },
    { f: 258, s: "thud", note: "A2", db: -26 }, { f: 265, s: "thud", note: "E2", db: -24 },
    { f: 283, s: "thud", note: "C3", db: -25 }, { f: 332, s: "thud", note: "C3", db: -23 },
    { f: 437, s: "pop", note: "C4", db: -30 }, { f: 490, s: "pop", note: "A3", db: -30 },
    { f: 559, s: "air", len: 42, db: -34 },
    { f: 581, s: "glass", note: "A4", db: -30 }, { f: 678, s: "glass", note: "E4", db: -33 },
    { f: 762, s: "click", db: -26 }, { f: 781, s: "air", len: 28, db: -36 },
    { f: 795, s: "glass", note: "A4", db: -28 }, { f: 812, s: "glass", note: "C#5", db: -28 }, { f: 796, s: "deep", note: "A1", db: -31 },
  ],
  bed: [
    { from: 0, to: 540, chord: ["A1", "E2", "C3"], db: -38, fade: 24 },
    { from: 540, to: 840, chord: ["A1", "E2", "C#3"], db: -36, fade: 30 },
  ],
};
