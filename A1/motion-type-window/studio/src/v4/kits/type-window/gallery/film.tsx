import React from "react";
import type { Film, SceneSpec } from "../film";

// Every part that the starter does not show, one picture of 60 frames each. The line of data beside each cut is made to be copied.
const S = "#F2C46D", D = "#1F2A44", names = ["stripes", "blend", "thread", "shapes", "arch", "slice", "splits", "change places", "level of a world", "letters step, shut", "own, a sheet lifts", "a window becomes a dot"];
const at = (i: number) => i * 60;
const scene = (i: number, more: Omit<SceneSpec, "id" | "from" | "to" | "ground"> & { ground?: string }): SceneSpec => ({ id: `s${i}`, from: at(i), to: at(i + 1), ground: S, ...more, says: [{ say: names[i]!, x: 70, y: 420, size: 60, in: at(i) }, ...(more.says ?? [])] });

export const film: Film = {
  id: "gallery-type-window", frames: names.length * 60,
  look: { font: "rubik", ink: D },
  worlds: {
    stripes: { kind: "stripes", colors: ["#1F2A44", "#7A2E3B"], band: 160, angle: 30, speed: 3 },
    blend: { kind: "blend", colors: ["#7A2E3B", "#4A2A6B", "#1F2A44"], length: 1400, angle: 0, speed: 8 },
    road: { kind: "flat", colors: ["#1F2A44"], threads: [{ points: [[70, 700], [400, 560], [700, 980], [1010, 900]], width: 26, color: "#8FB8C9", draw: [at(2) + 8, at(2) + 40] }] },
    hill: { kind: "sky", colors: ["#1F2A44", "#2E4468"], from: 500, to: 1100, sun: { x: 540, y: 760, r: 130, color: "#7A2E3B" } },
    cold: { kind: "water", colors: ["#1F2A44", "#2E4468"], speed: 5, level: { world: "blend", keys: [{ at: at(8) + 10, y: 560, len: 40, curve: "hand" }] } },
    dots: { kind: "own", colors: ["#1F2A44", "#2E4468"], draw: (t) => <><rect width={1080} height={1920} fill="#1F2A44" />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={(i * 220 + t * 4) % 1320 - 120} cy={700 + (i % 3) * 520} r={90} fill="#2E4468" />)}</> },
  },
  scenes: [
    scene(0, { cuts: [{ id: "a", say: "LINES", x: 540, y: 960, w: 940, world: "stripes", in: at(0) - 20 }] }),
    scene(1, { cuts: [{ id: "a", say: "MOOD", x: 540, y: 960, w: 940, world: "blend", in: at(1), from: "left" }] }),
    scene(2, { cuts: [{ id: "a", say: "FROM", x: 540, y: 760, w: 940, world: "road", in: at(2), how: "cut" }, { id: "b", say: "TO", x: 1010, y: 1060, w: 500, align: "r", world: "road", in: at(2), how: "cut" }] }),
    scene(3, { cuts: [{ id: "a", shape: "arch", x: 230, y: 900, w: 280, h: 380, world: "hill", in: at(3) }, { id: "b", shape: "disc", x: 540, y: 900, w: 280, h: 280, world: "hill", in: at(3) + 4 }, { id: "c", shape: "play", x: 850, y: 900, w: 260, h: 280, world: "hill", in: at(3) + 8 }] }),
    scene(4, { cuts: [{ id: "a", say: "ROOM", x: 540, y: 1100, w: 640, world: "hill", in: at(4), how: "cut", open: [{ at: at(4) + 8, after: 1, by: 300, rise: 260, top: "arch", side: 16, len: 16 }, { at: at(4) + 44, after: 1, by: 0, rise: 0, len: 12 }] }] }),
    scene(5, { cuts: [{ id: "a", say: "OVER", x: 540, y: 960, w: 940, world: "blend", in: at(5), how: "cut", slice: [{ at: at(5) + 14, len: 14, line: [[0, 920], [1080, 780]], slip: 60, gap: 24 }] }] }),
    scene(6, { ground: "#8FB8C9", cuts: [{ id: "a", say: "BEHIND", x: 540, y: 960, w: 940, world: "#1F2A44", in: at(6), how: "cut" }] }),
    scene(7, { colors: [{ at: at(7) + 20, color: D, len: 12 }], cuts: [{ id: "a", say: "OTHER", x: 540, y: 960, w: 940, world: "#1F2A44", in: at(7), how: "cut", turns: [{ at: at(7) + 20, world: "#F2C46D", each: 0, len: 12 }] }] }),
    scene(8, { cuts: [{ id: "a", say: "WARM", x: 540, y: 960, w: 940, world: "cold", in: at(8), how: "cut" }] }),
    scene(9, { cuts: [{ id: "a", say: "STEPS", x: 540, y: 960, w: 940, world: "stripes", in: at(9), how: "cut", letters: [{ at: at(9) + 8, n: [2], dy: 120, len: 10 }, { at: at(9) + 30, n: [2], dy: 0, len: 10 }, { at: at(9) + 40, n: [4], show: 0, len: 10 }] }] }),
    scene(10, { ground: "dots", says: [], sheets: [{ id: "lid", color: S, box: [0, 0, 1080, 1920], keys: [{ at: at(10) + 16, y: -540, len: 24 }] }], cuts: [{ id: "a", say: "UNDER", x: 540, y: 1240, w: 940, world: "dots", on: "lid", in: at(10), how: "cut" }] }),
    scene(11, { cuts: [{ id: "a", shape: "arch", x: 540, y: 1000, w: 420, h: 440, world: "hill", in: at(11), how: "cut", keys: [{ at: at(11) + 18, y: 800, w: 60, h: 60, round: 1, len: 18 }] }] }),
  ],
  splits: [{ at: at(6), len: 16, from: "s5", to: "s6", line: [[0, 920], [1080, 780]], slip: 60 }],
  rest_from: names.length * 60 - 80, bed: [], sounds: [],
};
film.scenes[10]!.says![0]!.on = "lid";
