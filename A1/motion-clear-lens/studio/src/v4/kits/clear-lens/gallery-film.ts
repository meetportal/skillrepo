import type { Block, Film, Small } from ".";

const SMALL: Small[] = ["dot", "ring", "square", "open", "dash", "slash", "plus", "letter"];
const label = (id: string, text: string, x: number, y: number): Block => ({ id, rows: [text], x, y, size: 30, ink: "faint", set: true });
/** Every form of glass, every small thing, and what the picture in the glass can do. 0 to 120 all stand, 120 to 240 they act. */
export const film: Film = {
  id: "gallery-clear-lens", frames: 240,
  look: { paper: "#E3E1DA", ink: "#23231F", faint: "#77756C", accent: "#1F5FA8", glass: "#F5F8F9", face: "instrument", wght: 500, fringe: 0.3 },
  pages: {
    main: [
      { id: "t", fill: ["the quick tide", "nine old boats", "a rope too short", "salt on the glass", "no wind today"], x: -20, y: 90, w: 1120, h: 1060, size: 24, lead: 42, gap: 40, set: true },
      ...SMALL.map((form, i): Block => ({ id: form, grid: { cols: 6, rows: 4, step: 38, form, odd: [3, 1], oddForm: form === "dot" ? "ring" : "dot" }, x: 60 + (i % 4) * 260, y: 1290 + Math.floor(i / 4) * 300, size: 20 })),
      ...SMALL.map((form, i) => label("l" + form, form, 52 + (i % 4) * 260, 1256 + Math.floor(i / 4) * 300)),
      { id: "back", rows: ["the quick tide"], x: 620, y: 1180, size: 24, set: true },
    ],
    truth: [{ id: "u", rows: ["another", "page"], x: 810, y: 830, size: 32, lead: 44, align: "c", ink: "accent" }],
  },
  lenses: [
    { id: "round", at: 0, x: 270, y: 310, size: 420, strength: 3.4, moves: [{ at: 120, len: 90, strength: 7, how: "drift" }] },
    { id: "long", at: 0, x: 780, y: 200, size: [520, 200], form: "long", strength: 3.4, lift: 0, moves: [{ at: 130, len: 40, lift: 1 }, { at: 180, len: 24, lift: 0 }] },
    { id: "soft", at: 0, x: 780, y: 500, size: [440, 320], form: "soft", strength: 3.4, moves: [{ at: 120, len: 60, turn: 180 }] },
    { id: "drop", at: 0, x: 250, y: 830, size: 400, form: "drop", strength: 3.4, moves: [{ at: 120, len: 50, mirror: -1 }] },
    { id: "layer", at: 0, x: 810, y: 830, size: 300, strength: 3, moves: [{ at: 120, len: 30, layer: "truth" }] },
  ],
  rest_from: 210,
};
