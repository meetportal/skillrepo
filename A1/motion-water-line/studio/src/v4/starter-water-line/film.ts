import { Film } from "../kits/water-line";

/** "Lake open": a lake in the morning, 18 s, no voice. Shows the main parts once. */
export const film: Film = {
  id: "starter-water-line", frames: 540,
  look: { ground: "#EFE3CF", water: "#1F6F6B", ink: "#2B2320", wet: "#EFE3CF", accent: "#D9673A", line: 9, font: "fraunces", wght: 800, track: -0.025 },
  vessels: [
    { id: "cup", form: "glass", x: 540, y: 1180, w: 560, h: 640, taper: 50, r: 60, level: 0.12, spill: "lake", out: 232, acts: [{ at: -6, slosh: 40 }] },
    { id: "lake", form: "frame", level: 0, acts: [{ at: 150, level: 1.06, len: 76 }, { at: 262, level: 0.5, len: 60 }, { at: 262, swell: 9 }, { at: 470, swell: 0 }] },
  ],
  pours: [{ into: "cup", at: 26, len: 96, to: 1.35, w: 70 }],
  drops: [{ into: "lake", x: 250, at: 516, r: 16 }],
  words: [
    { say: "asleep", x: 540, y: 930, size: 170, out: 232, water: "cup" },                                            // stands in the cup, gets wet
    { say: "Awake.", x: 540, y: 1010, width: 900, color: "ground", in: 0, out: 330, water: "lake" },                  // colour of the ground: nobody sees it until it is wet
    { say: "Lake open", x: 540, y: 700, size: 190, in: 352, arrive: "drop", be: "ride", up: 0.94, water: "lake" },      // falls in and rides on the wave
    { say: "every morning", x: 540, y: 1180, size: 96, color: "ground", in: 384, water: "lake" },
  ],
  lens: [{ at: 0, v: [540, 820, 1] }],
  bed: [{ from: 0, to: 540, chord: ["D2", "A2", "F3"], db: -44, fade: 40 }],
  notes: ["D3", "A3", "D4", "F4"],
  rest_from: 400,
};
