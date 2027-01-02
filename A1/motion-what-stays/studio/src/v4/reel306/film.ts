import { Film } from "../kits/what-stays";

/** Always read the label. One friendly text holds the warning, the cure and the name of who cures it. */
const MINT = "#DDEDE3", BROWN = "#3A2318", TEAL = "#0C5258", TOP = 250, L = 110;
export const film: Film = {
  id: "306-english-what-stays", frames: 840,
  look: { paper: MINT, ink: BROWN, bar: TEAL, on: "#E9F4EC", face: "caslon", hair: 0.055 },
  texts: {
    page: {
      text: "This email is kind in\ntone and frank. Good\nsubject, short copy.\nSent with love from\na team that knows your\nname. One main idea,\ntwo separate domains:\nheart and head. A joy to\nopen, the whole thing\nshorter than a shopping\nlist. Read it today, or\nslowly, a few lines a day.\nIt may even cause\na smile, and no spam.\nJust replies.",
      x: 78, y: TOP, width: 940, size: 97, leading: L / 97,
    },
    start: { text: "Start free at", x: 78, y: 590, width: 940, size: 100, hidden: true, fixed: true },
    pay: { text: "Pay only when it works.", x: 78, y: 980, width: 960, size: 100, leading: 1.14, hidden: true, fixed: true },
    joke: { text: "Nothing under here.", x: 78, y: 1100, width: 940, size: 100, leading: 1.14, hidden: true, fixed: true },
  },
  reads: {
    truth: "sent from your main domain(s) to the whole list today may cause spam.",
    warn: "may cause spam.",
    cure: "sent from your [main] separate domains a~few~lines~a~day.",
    good: "just replies.",
    name: "(e)mail in fra(nk). co(py)",
  },
  acts: [
    // the voice reads, the bars follow it
    { do: "cover", at: 54, but: "truth", len: 7, step: 1.5, pace: [["this", 54], ["sent", 124], ["from", 139], ["your", 155], ["main", 163], ["domain(s)", 171], ["to", 204], ["the", 222], ["whole", 229], ["list.", 238], ["today,", 262], ["may", 307], ["cause", 317], ["spam.", 329]] },
    { do: "gather", at: 348, read: "warn", lines: ["may cause", "spam."], x: 78, y: 640, size: [204, 408], leading: 0.9, len: 20, step: 2 },
    { do: "join", at: 348, len: 25, swallow: true },
    { do: "cover", at: 380, words: "to the whole list today", by: "run", step: 1, len: 3 },
    { do: "home", at: 400, read: "warn", len: 15, step: 0 },
    { do: "split", at: 401, len: 18 },
    { do: "cover", at: 415, read: "warn", by: "run", step: 2, len: 5 },
    // one bar moves over: that is the whole cure
    { do: "shift", at: 421, len: 18, from: "separate", to: "main" },
    { do: "open", at: 448, words: "(domain)s", len: 5 },
    { do: "open", at: 478, words: "a~few~lines", by: "run", len: 7 },
    { do: "open", at: 492, words: "a~day.", by: "run", len: 6 },
    // the page goes, the sentence stays, and one bar with it: main domain not included
    { do: "gather", at: 508, read: "cure", lines: ["sent from", "your main", "separate", "domains", "a few lines", "a day."], x: 78, y: 420, size: 178, leading: 0.94, len: 20, step: 0 },
    { do: "peek", at: 538, words: "main", len: 6, hold: 9, from: "r" },
    { do: "home", at: 582, read: "cure", len: 14, step: 0, curve: "leave" },
    { do: "cover", at: 598, read: "cure", by: "line", step: 0, len: 2 },
    { do: "open", at: 604, read: "good", by: "run", len: 7 },
    // the name was in the first three lines all the time
    { do: "cover", at: 640, read: "good", by: "run", len: 6 },
    { do: "pass", at: 652, text: "start", len: 12, lag: 5 },
    { do: "open", at: 660, read: "name", beats: [660, 665, 670, 675, 680], len: 5 },
    { do: "gather", at: 688, read: "name", lines: ["mail+in+fra.+co"], x: 78, y: 790, size: "fit", width: 918, len: 20, step: 1.5 },
    { do: "cover", at: 690, in: "pay", all: true, by: "line", len: 1 },
    { do: "cover", at: 690, in: "joke", all: true, by: "line", len: 1 },
    { do: "open", at: 740, in: "pay", all: true, by: "line", len: 17 },
    { do: "open", at: 804, in: "joke", all: true, by: "line", len: 18, hand: "hand" },
  ],
  view: [
    { at: 0, v: [309, 470, 2] },
    { at: 2, len: 66, v: [540, 960, 1] },
    { at: 196, len: 70, v: [540, 1345, 1], curve: "hand" },
    { at: 384, v: [540, 1160, 1], curve: "cut" },
    { at: 506, len: 20, v: [540, 3000, 1], curve: "hand" },
    { at: 560, v: [326.4, 2700, 1.86], curve: "cut" },
    { at: 582, len: 22, v: [326.4, 1844, 1.86] },
    { at: 636, len: 24, v: [540, 460, 1] },
    { at: 690, len: 24, v: [540, -1000, 1] },
  ],
  rest_from: 762, check: ["pay"],
  bed: [{ from: 0, to: 342, chord: ["D2", "A2", "F3"], db: -38, fade: 30, fall: 10 }, { from: 404, to: 840, chord: ["D2", "A2", "F#3"], db: -38, fade: 40 }],
  sounds: [
    { f: 354, s: "air", len: 20, db: -24 }, { f: 374, s: "deep", note: "D2", db: -13 },
    { f: 433, s: "stamp", note: "D3", db: -20 },
    { f: 708, s: "pluck", note: "D4", db: -22 }, { f: 712, s: "pluck", note: "A4", db: -26 },
  ],
  bars: -27, scale: ["D3", "F#3", "A3", "D4", "E4"],
};
