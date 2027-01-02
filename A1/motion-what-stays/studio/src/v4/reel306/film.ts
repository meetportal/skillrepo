import { Film } from "../kits/what-stays";

/** Starter: an invitation to dinner that says something else. Uses every part of the kit once. */
const PAPER = "#F3EBDD", INK = "#2B2A33", BAR = "#9A3D1E";
export const film: Film = {
  id: "306-english-what-stays", frames: 600,
  look: { paper: PAPER, ink: INK, bar: BAR, on: PAPER, face: "piazzolla" },
  texts: {
    page: { text: "Please do come to dinner. We will not be late, and there is always more bread than we can eat. Bring nobody you dislike, bring wine, or the dog, he knows us. Sit where you like, stay until the candles go. It is only soup.", x: 84, y: 300, width: 912, size: 90, leading: 1.18 },
    last: { text: "Seven o’clock.\nBring wine.", x: 84, y: 860, width: 912, size: 150, leading: 1.1, hidden: true },
  },
  reads: {
    fear: "please do not bring the dog",
    rule: "please do not bring#2 wine,",
    wish: "do come",
    end: "stay until the candles go",
  },
  acts: [
    { do: "cover", at: 48, but: "fear", step: 1.6, len: 6 },
    { do: "peek", at: 156, words: "wine,", hold: 8 },
    { do: "shift", at: 182, len: 16, from: "wine,", to: "the dog" },
    { do: "swap", at: 238, to: "wish", order: "edges", by: "run", step: 2, len: 7 },
    { do: "gather", at: 282, read: "wish", lines: ["do", "come"], x: 84, y: 780, size: 380, leading: 0.86 },
    { do: "join", at: 300, len: 28 },
    { do: "split", at: 372, len: 20 },
    { do: "home", at: 376, read: "wish", len: 18 },
    { do: "swap", at: 400, to: "end", by: "line", order: "read", step: 2, len: 10 },
    { do: "join", at: 470, len: 20, how: "up", over: true },
    { do: "ground", at: 492, paper: BAR, ink: PAPER, bar: INK, on: PAPER },
    { do: "pass", at: 494, text: "last", len: 14, lag: 6, step: 8 },
    { do: "cover", at: 572, in: "last", words: "wine.", len: 8 },
  ],
  view: [{ at: 0, v: [470, 520, 1.5] }, { at: 20, len: 30, v: [540, 960, 1] }],
  rest_from: 520, check: ["last"],
  bed: [{ from: 0, to: 600, chord: ["D2", "A2", "D3"], db: -38, fade: 24 }],
  sounds: [], bars: -27, scale: ["D3", "F3", "A3", "C4", "D4"],
};
