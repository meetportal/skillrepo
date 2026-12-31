import type { Film } from "../kits/long-page";

// One page about tea. It uses every part of the kit once; throw out what your film does not need.
export const film: Film = {
  id: "starter-long-page",
  frames: 600,
  look: { paper: "#E3E9DF", ink: "#3B1F2B", pale: "#B9BDB2", accent: "#A8481F", font: "garamond" },
  page: { w: 1400, margin: 120, cols: 12, gutter: 24, row: 12 },
  blocks: [
    { id: "top", kind: "folio", row: 10, left: "Notes from a kitchen", right: "Tea", size: 26 },
    { id: "line", kind: "rule", gap: 2, weight: 3 },
    { id: "head", kind: "head", gap: 6, fit: "each", lead: 4, text: "Put the\nkettle on^*^" },
    { id: "body", kind: "para", col: 1, span: 7, gap: 10, size: 40, drop: 3, dropTone: "accent", hyphens: ["ket-tle", "wa-ter", "pa-tience", "for-got-ten"], text: "There are people who will tell you that tea is about the leaf. Others say it is the pot, or the water, or the cup your aunt left you. They have all burnt their tongue.\n\nTea is about waiting. You boil, you pour, and then for a while there is nothing at all to do. Most of us forget this part." },
    { id: "side", kind: "margin", beside: "body/waiting", col: 9, span: 4, size: 30, text: "Not the same as looking at your phone." },
    { id: "pull", kind: "quote", col: 2, span: 10, gap: 12, size: 120, text: "“Leave it alone.”", by: "Every good cook, about everything" },
    { id: "word", kind: "entry", gap: 14, word: "steep", fit: true, sound: "/stiːp/", cls: "verb", senses: ["to make tea in a hurry", "to do nothing, on purpose"], text: 62 },
    { id: "ways", kind: "list", gap: 14, size: 230, text: 54, numTone: "accent", rules: true, items: [{ n: "One", text: "Boil it." }, { n: "Two", text: "Pour it." }, { n: "Then", text: "Leave the room." }] },
    { id: "post", kind: "letter", col: 3, span: 8, gap: 16, size: 48, dear: "Dear kettle,", text: "I am sorry I shouted.", close: "Yours,", sign: "M4 30 C14 2 22 2 20 22 C19 34 12 36 14 28 C18 14 34 12 34 20 C34 28 26 30 28 22 C32 12 44 14 42 24 C41 30 48 28 54 18 C60 10 62 26 56 32 C70 22 82 20 96 22", signBox: [100, 40] },
    { id: "foot", kind: "band", around: ["note"], pad: 30, bleed: true, tone: "ink" },
    { id: "note", kind: "note", gap: 60, col: 2, span: 8, tone: "paper", size: 26, text: "Then turn it off." },
  ],
  shots: [
    { at: 0, on: "head", w: 900, y: 700, read: "head" },
    { at: 66, len: 26, on: "body/Tea is about waiting", left: 90, w: 860, y: 640, read: "body/Tea is about waiting" },
    { at: 128, len: 18, on: "side", w: 760, y: 760, read: "side" },
    { at: 190, len: 20, on: "pull", w: 860, y: 760, read: "pull/Leave it alone" },
    { at: 250, len: 24, on: ["word.word", "word.b"], w: 880, y: 760, read: "word.word" },
    { at: 372, len: 40, curve: "run", on: ["ways.n1", "ways.t3"], h: 760, y: 780, read: ["ways.t3"] },
    { at: 440, len: 18, on: "post", w: 760, y: 740, read: "post.text" },
    { at: 494, len: 30, curve: "drop", dip: 0.4, on: "note", w: 860, y: 760, read: "note/Then turn it off" },
  ],
  acts: [
    { at: 4, do: "set", on: "head", how: "lines", each: 5 },
    { at: 92, do: "rule", on: "body/waiting" },
    { at: 142, do: "set", on: "side", how: "words", each: 3 },
    { at: 284, do: "strike", on: "word.a/in a hurry" },
    { at: 306, do: "reset", on: "word.a", text: "to make tea with patience", len: 20 },
    { at: 330, do: "off", on: "body/waiting", what: "rule" },
    { at: 462, do: "draw", on: "post.sign", len: 28 },
    { at: 492, do: "follow", on: "head/*", to: "note/*", len: 34, x: 300, y: 700 },
  ],
  rest_from: 525,
  bed: [{ from: 0, to: 600, chord: ["D2", "A2", "F#3"], db: -46 }],
  sounds: [
    { f: 4, s: "crease", note: "D4", db: -20 }, { f: 9, s: "crease", note: "F#4", db: -20 }, { f: 66, s: "air", len: 26, db: -24 }, { f: 92, s: "drag", len: 10, db: -24 },
    { f: 142, s: "tick", note: "A4", db: -24 }, { f: 284, s: "drag", len: 10, db: -22 }, { f: 306, s: "crease", note: "A3", db: -20 }, { f: 525, s: "thud", note: "D3", db: -14 },
  ],
};
