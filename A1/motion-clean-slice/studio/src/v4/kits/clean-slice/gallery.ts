import { registerRoot } from "remotion";
import { createElement } from "react";
import { useCurrentFrame } from "remotion";
import { single } from "../../single";
import { Body, Film, SliceFilm, bar, disc, fan, fit, frame, pill, poly, rect, ring, row, slab, strips, trade, zigzag } from ".";

/** Every part that the starter does not show, one picture each 40 frames. Stills at 20 + 40 n. */
const size = (w: string) => fit(w, 860);
const show = (n: number, ...b: Body[]): Body[] => b.map((q) => ({ in: n * 40, out: n * 40 + 40, set: true, ...q, moves: q.moves?.map((m) => ({ ...m, at: n * 40 + m.at })) }));
const t = trade({ at: 200, n: 2, ats: [200, 226] });
export const film: Film = {
  id: "gallery-clean-slice", frames: 600, look: { ground: "#E9E2D2", ink: "#22303A", signal: "#D2472E", angle: -12 }, rest_from: 480, auto: false,
  bodies: [
    ...show(0, { id: "steep", word: "MILK", size: size("MILK"), cuts: [{ angle: 90, at: 0.36 }, { angle: 90, at: 0.7 }], moves: [{ at: 4, along: [-120, 60, -40] }] }),
    ...show(1, { id: "steepgap", word: "open", size: size("open"), cuts: [{ angle: 78 }], moves: [{ at: 4, apart: 170 }] }, { id: "in1", word: "not yet", size: 72, run: true, gap: ["steepgap", 0], ink: "signal" }),
    ...show(2, { id: "cells", word: "four", size: size("four"), cuts: [{ at: 0.6 }, { angle: 90, at: 0.5 }], moves: [{ at: 2, apart: 90 }, { at: 2, apart: 90, of: 1 }, { at: 8, part: 3, rot: 9, dy: 60, ink: "signal" }] }),
    ...show(3, { id: "louvre", word: "blind", size: size("blind"), cuts: strips(5, 0, 1), moves: [{ at: 2, apart: [60, 50, 40, 30] }] }),
    ...show(4, { id: "zig", word: "break", size: size("break"), cuts: strips(4, 0.1, 1.05), moves: [{ at: 2, along: zigzag(4, 46) }] }),
    { id: "ta", word: "north", size: size("north"), ...t.out, in: 200, set: true, cuts: [{}] }, { id: "tb", word: "south", size: size("north"), ...t.in, out: 240, set: true, cuts: [{}] },
    ...show(6, { id: "loaf", form: disc(380), ink: "signal", cuts: strips(4, 0, 1), moves: [{ at: 2, along: fan(4, 70), apart: 30 }] }),
    ...show(7, { id: "pill", form: pill(820, 240), y: 560, cuts: [{ angle: 70 }], moves: [{ at: 2, apart: 80 }] }, { id: "ring", form: ring(210, 80), y: 960, x: 320, cuts: [{}], moves: [{ at: 2, along: [50, -50] }] }, { id: "poly", form: poly([0, 0], [400, 0], [200, 380]), y: 960, x: 760, cuts: [{}], moves: [{ at: 2, apart: 60 }], ink: "signal" }, { id: "row", form: row(rect(90, 220), 6, 50), y: 1400, cuts: [{ at: 0.5 }], moves: [{ at: 2, along: [40, -40] }] }),
    ...show(8, { id: "slab", form: bar(1400, 420), y: 900, ink: "signal", cuts: [{ at: 0.5 }], moves: [{ at: 2, apart: 150, along: [-80, 80] }] }, { id: "on", word: "bread", size: size("bread"), y: 1020, follow: "slab", inks: ["ground", "ink"] }, { id: "ride", word: "rides on it", size: 60, y: 1180, with: ["slab", 1] }),
    ...show(9, { id: "win", form: frame(), ink: "ink", cuts: [{ at: 0.5 }], moves: [{ at: 2, apart: 300 }] }, { id: "inside", word: "only here", x: 540, y: 560, size: 170, ink: "signal", with: ["win", 0], inside: true }, { id: "lvl", word: "level line", size: 90, gap: ["win", 0], level: true }),
    ...show(10, { id: "turnA", word: "raw", size: size("done"), cuts: [{ at: 0.35 }, { at: 0.7 }], moves: [{ at: 4, len: 16, do: "turn", to: "turnB", step: 5 }] }, { id: "turnB", word: "done", size: size("done"), ink: "signal", cuts: { like: "turnA" } }),
    ...show(11, { id: "jam", word: "stuck", size: size("stuck"), cuts: [{}], start: { along: [220, -220] }, moves: [{ at: 0, len: 18, curve: "jam", along: [50, -50] }, { at: 18, len: 20, do: "strain", by: 4 }], blade: { ink: "signal" } }),
    ...show(12, { id: "blade", word: "swift", size: size("swift"), cuts: [{}], blade: { ink: "signal", over: 120, w: 10 }, moves: [{ at: 14, len: 10, do: "cut", back: true }] }),
    ...show(13, { id: "cam", word: "two lines\nof type", size: 150, tints: { f: "signal" }, cuts: [{ at: 0.5 }], moves: [{ at: 2, along: [30, -30] }] }),
    ...show(14, { id: "drop", form: slab(1300), cuts: [{ angle: -70, at: 0.55 }], start: { along: -2000 }, moves: [{ at: 0, len: 16, curve: "fall", along: [0, -120], lands: "thud" }] }, { id: "far", word: "so far", size: 190, y: 800, ink: "ground", follow: "drop" }),
  ],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 524, len: 12, v: [540, 960, 1.15, -12] }, { at: 560, len: 0, curve: "cut", v: [540, 960, 1] }],
};
registerRoot(single("CleanSliceGallery", (() => createElement(SliceFilm, { film, f: useCurrentFrame() })) as never, film.frames));
