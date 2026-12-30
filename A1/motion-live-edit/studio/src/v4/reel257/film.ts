import type { Film } from "../kits/live-edit/model";

/** Raat ke do baje. One person, one plan. What is taken back is the lesson. */
export const film: Film = {
  id: "257-hinglish-live-edit", frames: 840, rest_from: 765, voice: true,
  look: { ground: "#2A1812", ink: "#CFE4EC", pale: "#7E7470", font: "bricolage", size: 126, wght: 560, lead: 1.13, gap: 0.62, track: -0.022, dry: 36 },
  cast: {
    me: { name: "", color: "#FFB126", hand: "quick", flag: "never", note: "E4", db: -28 },
    world: { name: "", color: "#FF8C78", ghost: true, note: "C3" },
  },
  // the morning after two weeks: the same two colours, changed over
  hours: [{ at: 562, len: 40, ground: "#CFE4EC", ink: "#2A1812", pale: "#93A3A8", sel: "#FFB126", cast: { me: "#B24A08", world: "#B24A08" } },
    // and the light goes out: he sleeps, it goes on working
    { at: 802, len: 28, from: "t", ground: "#2A1812", ink: "#CFE4EC", pale: "#7E7470", cast: { me: "#FFB126", world: "#FF8C78" } }],
  text: [{ id: "hour", say: "Raat ke\n", size: 84, wght: 600, lead: 1.02 }],
  edits: [
    { at: 0, by: "me", enter: true, line: "hour" },
    { at: 4, by: "me", type: "do baje.", line: "hour", words: [4, 14], pace: 2.2 },
    // the plan, with the voice
    { at: 48, by: "me", open: "plan", after: "hour", gap: 4.6 },
    { at: 98, by: "me", type: "Poori list ko\ncold email,\nmain domain se.", line: "plan", words: [98, 110, 121, 129, 138, 146, 151, 158], pace: 1.35 },
    // what comes back cannot be taken back
    { at: 176, open: "out", after: "plan", len: 6 },
    { at: 187, by: "world", put: "Bounce.", line: "out" },
    { at: 188, by: "me", enter: true, line: "out" },
    { at: 222, by: "world", put: "\nSpam.", line: "out" },
    { at: 223, by: "me", enter: true, line: "out" },
    { at: 243, by: "me", erase: "Bounce. Spam.", pace: 1.1 },
    { at: 266, by: "world", put: "Bounce.", line: "out" },
    { at: 267, by: "me", enter: true, line: "out" },
    { at: 273, by: "world", put: "\nSpam.", line: "out" },
    { at: 274, by: "me", enter: true, line: "out" },
    { at: 293, by: "world", put: "\nInvoice bhi.", line: "out" },
    { at: 294, by: "me", enter: true, line: "out" },
    { at: 334, by: "me", erase: "Invoice bhi.", pace: 0.9 },
    { at: 354, by: "world", put: "Invoice bhi.", line: "out" },
    { at: 355, by: "me", enter: true, line: "out" },
    // so the cause has to go
    { at: 394, by: "me", select: "main", len: 12 },
    { at: 421, by: "me", type: "alag", pace: 3 },
    { at: 440, cut: "Invoice bhi." },
    { at: 456, by: "me", select: "Poori list ko", len: 11 },
    { at: 470, by: "me", type: "Roz thode", words: [470, 483], pace: 2 },
    { at: 506, drop: "out" },
    // the sentence is begun by one and finished by the other
    { at: 530, by: "me", open: "later", after: "plan", type: "Do hafte baad,", words: [538, 550, 556], pace: 1.4 },
    { at: 603, by: "world", put: "\nreply aaya.", line: "later" },
    { at: 604, by: "me", enter: true, line: "later" },
    // a whole plan becomes one word
    { at: 655, by: "me", select: "#plan", len: 20 },
    { at: 681, by: "me", type: "Mailinfra.co", end: 708 },
    { at: 681, drop: "later" },
    { at: 725, by: "me", open: "free", after: "plan", type: "Free mein start karo.", size: 60, wght: 520, gap: 0.7, end: 746 },
    { at: 748, by: "me", open: "pay", after: "free", type: "Paise tab, jab kaam kare.", size: 60, wght: 520, gap: 0.08, end: 766 },
    { at: 798, by: "me", leave: true },
  ],
  view: [
    { at: 0, to: "#hour", when: 30, zoom: 2.7, y: 780 },
    { at: 46, to: "#plan", when: 175, zoom: 1, y: 760, len: 30 },
    { at: 172, to: "#out", when: 320, zoom: 1.5, y: 790, len: 24 },
    { at: 366, to: "main", when: 384, zoom: 2.1, len: 26, y: 760 },
    { at: 436, to: "Poori list ko", when: 455, zoom: 1.4, y: 620, len: 24 },
    { at: 494, to: "#plan", when: 505, zoom: 1, y: 640, len: 26 },
    { at: 572, to: "#later", when: 630, zoom: 1.26, y: 860, len: 30 },
    { at: 632, to: "#plan", when: 650, zoom: 1, y: 760, len: 24 },
    { at: 684, to: "#plan", when: 720, zoom: 1.4, len: 26, y: 700 },
  ],
  fx_db: 14,
  sounds: [
    { f: 187, s: "thud", note: "A2", db: -24 }, { f: 222, s: "thud", note: "E2", db: -24 },
    { f: 266, s: "thud", note: "A2", db: -26 }, { f: 273, s: "thud", note: "E2", db: -24 },
    { f: 293, s: "thud", note: "C3", db: -25 }, { f: 354, s: "thud", note: "C3", db: -23 },
    { f: 582, s: "air", len: 44, db: -34 },
    { f: 798, s: "click", db: -26 }, { f: 816, s: "air", len: 30, db: -36 }, { f: 830, s: "deep", note: "A1", db: -30 },
    { f: 603, s: "glass", note: "A4", db: -30 }, { f: 709, s: "glass", note: "E4", db: -33 },
  ],
  bed: [
    { from: 0, to: 562, chord: ["A1", "E2", "C3"], db: -38, fade: 24 },
    { from: 562, to: 840, chord: ["A1", "E2", "C#3"], db: -36, fade: 30 },
  ],
};
