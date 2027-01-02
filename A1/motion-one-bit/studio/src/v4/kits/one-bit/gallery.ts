import { createElement } from "react";
import { registerRoot, useCurrentFrame } from "remotion";
import { single } from "../../single";
import { Body, Film, Law, OneBitFilm, onSlope, Scene } from ".";

/** Every body (frame 0), every law (1), what the sun does (2) and how walls and words read (3, 4). node stills.mjs src/v4/kits/one-bit/gallery.ts OneBitGallery <dir> 0,1,2,3,4 */
const INK = "#1E2C6E", PAPER = "#F5EBD5", hill = { w: 260, h: 170 };
const at = (x: number, z: number, b: Record<string, unknown>) => ({ ...b, x: (b.x as number ?? 0) + x, z: (b.z as number ?? 0) + z }) as Body;
const label = (say: string, x: number, y: number, f: number) => ({ say, x, y, size: 30, at: f, out: f + 1, align: "c" as const, enter: "cut" as const, color: INK, clear: 10, set: true });
const grid: Record<string, unknown>[] = [
  { kind: "ball", r: 90 }, { kind: "dome", r: 110 }, { kind: "box", w: 180, h: 180, d: 180, turn: 30 },
  { kind: "letter", w: 230, turn: 20 }, { kind: "can", r: 70, h: 180 }, { kind: "cone", r: 90, h: 200 },
  { kind: "slope", ...hill, d: 150 }, { kind: "steps", n: 3, w: 250, h: 180, d: 150 }, { kind: "ring", r: 95, thick: 46, turn: 25 },
  { kind: "word", say: "word", size: 100, d: 60 }, { kind: "word", say: "lies", size: 110, d: 40, lies: true }, { kind: "profile", points: [[-110, 0], [-110, 170], [0, 90], [110, 170], [110, 0]], d: 90 },
];
const S = (n: number, s: Partial<Scene>): Scene => ({ at: n, ink: INK, ground: PAPER, floor: 1780, tilt: 40, light: [{ at: 0, az: -55, el: 38 }], ...s });
const laws: Law[] = ["ordered", "blue", "lines", "cluster", "diffuse"];
const film: Film = {
  id: "gallery", frames: 9, step: 1, rest_from: 0,
  scenes: [
    S(0, { bodies: grid.map((b, i) => ({ ...at(-340 + (i % 3) * 340, (3 - Math.floor(i / 3)) * 640, b), id: `b${i}` })) as Body[] }),
    ...laws.map((law, i) => S(1 + i, { law, floor: 1250, tilt: 24, bodies: [{ id: "a", kind: "ball", r: 260, x: -60 }, { id: "b", kind: "box", w: 200, h: 260, d: 200, x: 360, turn: -30 }] })),
    S(6, { tilt: 30, floor: 1600, light: [{ at: 0, az: 160, el: 22 }], bodies: [{ id: "hill", kind: "slope", w: 700, h: 360, d: 300, z: 1000 }, { id: "ball", kind: "ball", r: 70, z: 1000, ...onSlope({ w: 700, h: 360 }, 0.5, 70) }, { id: "w", kind: "word", say: "Sun", size: 300, d: 110 }] }),
    S(7, { ink: PAPER, ground: INK, points: "light", tilt: 0, floor: 1300, ground_light: false, lamp: [{ at: 0, x: 0, y: 300, z: -420 }], bodies: [{ id: "r", kind: "relief", a: "NIGHT", b: "LIGHT", w: 1080, h: 640, size: 230 }] }),
    S(8, { ink: PAPER, ground: INK, points: "light", tilt: 24, floor: 1300, lamp: [{ at: 0, x: -300, y: 560, z: -300, reach: 620 }], bodies: [{ id: "l", kind: "letter", w: 520, print: { say: "Re:" }, turn: -18 }] }),
  ],
  texts: [
    ...grid.map((b, i) => label(String(b.kind), 200 + (i % 3) * 340, 1780 - Math.round((3 - Math.floor(i / 3)) * 640 * Math.sin((40 * Math.PI) / 180)) + 90, 0)),
    ...laws.map((l, i) => label(l, 540, 480, 1 + i)),
  ],
};
registerRoot(single("OneBitGallery", (() => createElement(OneBitFilm, { film, f: useCurrentFrame() })) as never, film.frames));
