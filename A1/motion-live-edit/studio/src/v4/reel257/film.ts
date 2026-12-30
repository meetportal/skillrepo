import type { Film } from "../kits/live-edit/model";

/** Raat ke do baje. One person, one plan. What is taken back is the lesson. */
export const film: Film = {
  id: "257-hinglish-live-edit", frames: 840, rest_from: 745, voice: true,
  look: { ground: "#2A1812", ink: "#CFE4EC", pale: "#7E7470", font: "bricolage", size: 126, wght: 560, lead: 1.13, gap: 0.62, track: -0.022, dry: 36 },
  cast: {
    me: { name: "", color: "#FFB126", hand: "quick", flag: "never", note: "E4", db: -28 },
    world: { name: "", color: "#FF8C78", ghost: true, dry: Infinity, note: "C3" },
  },
  // the morning after two weeks: the same two colours, changed over
  hours: [{ at: 540, len: 38, ground: "#CFE4EC", ink: "#2A1812", pale: "#93A3A8", sel: "#FFB126", cast: { me: "#B24A08", world: "#B24A08" } },
    // and the light goes out: he sleeps, it goes on working
    { at: 764, len: 32, from: "t", ground: "#2A1812", ink: "#CFE4EC", pale: "#7E7470", cast: { me: "#FFB126", world: "#FFB126" } }],
  text: [{ id: "hour", say: "Raat ke\n", size: 84, wght: 600, lead: 1.02 }],
  edits: [
    { at: 0, by: "me", enter: true, line: "hour" },
    { at: 4, by: "me", type: "do baje.", line: "hour", words: [4, 14], pace: 2.2 },
    // the plan, with the voice
    { at: 44, by: "me", open: "plan", after: "hour", gap: 4.6 },
    { at: 76, by: "me", type: "Poori list ko\ncold email,\nmain domain se.", line: "plan", words: [78, 92, 106, 118, 127, 137, 143, 151], pace: 1.4 },
    // what comes back cannot be taken back
    { at: 172, open: "out", after: "plan", len: 1 },
    { at: 177, by: "world", put: "Bounce.", line: "out" },
    { at: 212, by: "world", put: "\nSpam.", line: "out" },
    { at: 224, by: "me", enter: true, line: "out" },
    { at: 233, by: "me", erase: "Bounce. Spam.", pace: 1.1 },
    { at: 256, by: "world", put: "Bounce.", line: "out" },
    { at: 257, by: "me", enter: true, line: "out" },
    { at: 263, by: "world", put: "\nSpam.", line: "out" },
    { at: 264, by: "me", enter: true, line: "out" },
    { at: 283, by: "world", put: "\nInvoice bhi.", line: "out" },
    { at: 284, by: "me", enter: true, line: "out" },
    { at: 324, by: "me", erase: "Invoice bhi.", pace: 0.9 },
    { at: 344, by: "world", put: "Invoice bhi.", line: "out" },
    { at: 345, by: "me", enter: true, line: "out" },
    // so the cause has to go
    { at: 386, by: "me", select: "main", len: 11 },
    { at: 411, by: "me", type: "alag", pace: 3 },
    { at: 446, cut: "Invoice bhi." },
    { at: 450, by: "me", select: "Poori list ko", len: 9 },
    { at: 461, by: "me", type: "Roz thode", words: [461, 473], pace: 1.7 },
    { at: 490, drop: "out" },
    // the sentence is begun by one and finished by the other
    { at: 508, by: "me", open: "later", after: "plan", type: "Do hafte baad,", words: [516, 528, 534], pace: 1.3 },
    { at: 581, by: "world", put: "\nreply aaya.", line: "later" },
    // a whole plan becomes one word
    { at: 630, by: "me", select: "#plan", len: 20 },
    { at: 658, by: "me", type: "Mailinfra.co", end: 684 },
    { at: 701, drop: "later", len: 14 },
    { at: 703, by: "me", open: "free", after: "plan", type: "Free mein start karo.", size: 66, wght: 520, gap: 0.8, end: 723 },
    { at: 725, by: "me", open: "pay", after: "free", type: "Paise tab, jab kaam kare.", size: 66, wght: 520, gap: 0.08, end: 745 },
    // the light goes out: he sleeps, it goes on working
    { at: 762, by: "me", leave: true },
    { at: 778, open: "again", after: "pay", size: 126, wght: 560, gap: 0.86, len: 1 },
    { at: 797, by: "world", put: "reply aaya.", line: "again" },
  ],
  view: [
    { at: 0, to: "#hour", when: 30, zoom: 2.7, y: 780 },
    { at: 40, to: "#plan", when: 165, zoom: 1, y: 540, len: 28 },
    { at: 354, to: "main", when: 384, zoom: 2.9, len: 28, y: 780 },
    { at: 422, to: "#plan", when: 445, zoom: 1, y: 540, len: 22 },
    { at: 552, to: "#later", when: 610, zoom: 1.1, y: 830, len: 28 },
    { at: 606, to: "#plan", when: 625, zoom: 1.1, y: 560, len: 20 },
    { at: 698, to: "#plan", when: 730, zoom: 1.28, len: 26, y: 560 },
    { at: 797, to: "#plan", when: 838, zoom: 1.31, len: 43, y: 560 },
  ],
  fx_db: 14,
  sounds: [
    { f: 177, s: "thud", note: "A2", db: -24 }, { f: 212, s: "thud", note: "E2", db: -24 },
    { f: 256, s: "thud", note: "A2", db: -26 }, { f: 263, s: "thud", note: "E2", db: -24 },
    { f: 283, s: "thud", note: "C3", db: -25 }, { f: 344, s: "thud", note: "C3", db: -23 },
    { f: 446, s: "pop", note: "C4", db: -30 }, { f: 490, s: "pop", note: "A3", db: -30 },
    { f: 559, s: "air", len: 42, db: -34 },
    { f: 581, s: "glass", note: "A4", db: -30 }, { f: 685, s: "glass", note: "E4", db: -33 },
    { f: 762, s: "click", db: -26 }, { f: 781, s: "air", len: 28, db: -36 },
    { f: 797, s: "glass", note: "A4", db: -28 }, { f: 798, s: "deep", note: "A1", db: -31 },
  ],
  bed: [
    { from: 0, to: 540, chord: ["A1", "E2", "C3"], db: -38, fade: 24 },
    { from: 540, to: 840, chord: ["A1", "E2", "C#3"], db: -36, fade: 30 },
  ],
};
