import { Film, fan, fit, frame, trade } from "../kits/clean-slice";

/** Starter: an orchard shop. Every part of the kit once, in 18 seconds. */
const A = -14, W = fit("whole", 880, "unbounded"), C = fit("sweet", 860, "unbounded"), t = trade({ at: 62, n: 2, ats: [62, 74], len: 12 });
export const film: Film = {
  id: "starter-clean-slice", frames: 540,
  look: { ground: "#F3E3C3", ink: "#4A1F2B", signal: "#1F6B4A", face: "unbounded", kerf: 6, angle: A },
  bodies: [
    // the blade runs through; the halves slide; half of one word on half of the next; click
    { id: "whole", word: "whole", y: 900, size: W, cuts: [{ at: 0.68 }], ...t.out, blade: { ink: "signal" }, moves: [{ at: 1, len: 8, do: "cut" }, { at: 14, len: 10, along: [34, -34] }, ...t.out.moves!] },
    { id: "halves", word: "half", y: 900, size: W, cuts: [{ at: 0.68 }], out: 150, in: t.in.in, start: t.in.start, moves: [...t.in.moves!, { at: 104, len: 12, apart: 190 }, { at: 138, len: 8, curve: "fall", along: [1500, -1500] }] },
    { id: "price", word: "the price", size: 72, ink: "signal", gap: ["halves", 0] },
    // four strips fan out, jam, are hit, click
    { id: "crisp", word: "crisp", y: 900, size: C, in: 142, out: 268, cuts: [{ at: 0.3 }, { at: 0.52 }, { at: 0.74 }], start: { along: [1300, -1300, 1300, -1300] },
      moves: [{ at: 142, len: 12, along: fan(4, 46) }, { at: 166, len: 16, curve: "jam", along: fan(4, 26) }, { at: 190, len: 9, do: "hit", part: 0, by: 16 }, { at: 204, len: 6, curve: "click", along: 0, recoil: 5 }, { at: 244, len: 16, do: "turn", to: "sweet", step: 2 }] },
    { id: "sweet", word: "sweet", y: 900, size: C, in: 244, out: 322, cuts: { like: "crisp" }, ink: "signal" },
    // cut between letters: parts become words of their own
    { id: "orchard", word: "orchard", y: 820, size: fit("orchard", 900, "unbounded"), in: 322, out: 410, cuts: [{ after: "or" }], moves: [{ at: 346, len: 14, dx: [0, 0], dy: [-170, 170] }, { at: 362, len: 12, part: 1, ink: "signal" }] },
    // the picture itself is cut and shows the next ground
    { id: "next", form: frame(), ink: "signal", in: 392, set: true },
    { id: "sheet", form: frame(), ink: "ground", in: 392, out: 424, cuts: [{ at: 0.45 }], moves: [{ at: 392, len: 8, do: "cut" }, { at: 402, len: 20, curve: "glide", apart: 2600 }], set: true },
    { id: "name", word: "Kernhaus", y: 860, size: fit("Kernhaus", 880, "unbounded"), ink: "ground", in: 404, cuts: [{ at: 0.58 }], start: { along: [21, -21] }, moves: [{ at: 404, len: 110, curve: "even", along: [14, -14], sound: false }, { at: 514, len: 6, curve: "click", along: 0, recoil: 4 }] },
    { id: "line", word: "apples, by the slice", y: 1060, size: 46, ink: "ground", in: 424 },
  ],
  rest_from: 426,
  bed: [{ from: 0, to: 540, chord: ["D3", "A3", "E4"], db: -37, fade: 30 }],
};
