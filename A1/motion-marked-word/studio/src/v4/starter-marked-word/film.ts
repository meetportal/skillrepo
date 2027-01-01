import { brake, Film, room, run, sum } from "../kits/marked-word";

/** Late, eighteen seconds: a word everybody uses for a fault, until one small word is put before it. Shows every part once. */
const T = { first: 0, run: 50, stop: 84, close: 138, gap: 176, day: 236, not: 250, alone: 310, end: 360, offer: 420, over: 540 };
const need = room("not", "late", "newsreader", 62);   // what the mark must be longer by
const each = brake(6, 4, 8);
export const film: Film = {
  id: "starter-marked-word", frames: T.over,
  look: { paper: "#F3EFE6", ink: "#1D2B3A", mark: "#FFC21A", face: "baskerville" },
  slot: { x: 540, y: 830, xh: 62 },
  pages: {
    school: { face: "baskerville", width: 1300, leading: 1.45, text: "Dear parents, the music lesson began without your daughter again. She came in with wet shoes and a smile, [late] by a quarter of an hour, and played the whole piece by heart. We did not know whether to write this note as a complaint or as a compliment, so please read it as both." },
    train: { blocks: [{ text: "Platform notice", face: "archivonarrow-bold", size: 1.5, leading: 1 }, { rule: 5, width: 1000, gap: 0.2 }, { text: "The evening train is [late]. The tea room stays open until it comes, and the lady behind the counter knows a good deal about waiting. Ask for the corner table.", face: "archivonarrow", width: 1000, leading: 1.25 }], paper: "#E9EBEA" },
    poem: { face: "spectral-italic", align: "c", leading: 1.5, width: 1200, text: "The swallows left on Sunday,\nthe apples left the tree,\nthe year is growing [late] now\nand so, my dear, are we.\nPut on another kettle,\nthere's nothing we must do\nbut watch the lamps come on again\nand count them, two by two.", paper: "#EFEFF2" },
    desk: { face: "plexmono", width: 1500, leading: 1.5, text: "Library desk. The book you borrowed is [late]. Nobody else has asked for it since spring. Keep it a little longer, but do tell us how it ends, because the last reader would not.", paper: "#F1EEDF" },
    letter: { face: "caveat", width: 1000, leading: 1.15, text: "My dear, this answer comes so [late] that you will have stopped looking for it. I wrote it nine times in my head, mostly on the bus, and every time it was better than this.", paper: "#F6F2EA" },
    piano: { face: "newsreader", width: 1180, leading: 1.45, text: "You are sixty, you have never touched a piano, and the teacher says it is [late] to begin. Then she opens the lid, moves the stool a little to the left, and waits." },
    piano2: { face: "newsreader", width: 1180, leading: 1.45, text: "You are sixty, you have never touched a piano, and the teacher says it is {not:not} [late] to begin. Then she opens the lid, moves the stool a little to the left, and waits." },
    end: { blocks: [{ text: "{not:not} [late]", face: "newsreader", align: "c", width: 600 }, { text: "{who:Evening piano lessons}", face: "newsreader-italic", size: 0.46, align: "c", width: 600, gap: 0.9 }, { text: "{tail:for people with a first time left}", face: "newsreader", size: 0.35, align: "c", width: 600, gap: 0.6 }] },
  },
  shots: [
    { at: T.first, page: "school", push: 0.02, marks: [{ on: "@", at: 4, len: 12 }] },
    ...run(T.run, ["train", "poem", "desk", "letter", "school", "train"], each),
    { at: T.run + sum(each), page: "poem", push: 0.015, clear: { at: T.close, len: 14, how: "in" } },
    { at: T.gap, page: "piano", build: { at: T.gap, len: 12, how: "out" }, marks: [{ on: "@", lead: [[T.day - 30, need * 0.3], [T.day - 15, need * 0.6], [T.day, need]] }], edit: { at: T.not, page: "piano2", arrive: T.not, step: 3, read: ["not"] }, clear: { at: T.alone, len: 12, how: "in", keep: ["not"] } },
    { at: T.end, page: "end", push: 0.03, carry: 18, marks: [{ on: "not+@" }, { on: "who", at: T.offer, len: 14 }], read: ["not", "tail"], build: { at: T.end + 14, len: 8, how: "lines", keep: ["not"] } },
  ],
  stage: [{ at: T.close, len: 24, v: [540, 860, 150] }, { at: T.gap - 4, len: 16, v: [540, 830, 62] }, { at: T.alone + 10, len: 24, v: ["end", 720, 104] }],
  rest_from: T.offer + 14,
  bed: [{ from: 0, to: 300, chord: ["D3", "A3", "F#4"], db: -44, fade: 30 }, { from: 280, to: 540, chord: ["G2", "D3", "B3"], db: -44, fade: 30 }],
  sounds: [{ f: T.not, s: "tap", note: "D4", db: -22 }, { f: T.offer + 14, s: "pluck", note: "D4", db: -24 }],
};
