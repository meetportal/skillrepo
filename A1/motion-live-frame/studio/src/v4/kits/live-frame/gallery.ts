// Every form, ratio, entrance, split and push once, for a look and for copying. SCALE=0.6 node stills.mjs src/v4/kits/live-frame/gallery.ts LiveFrameGallery /tmp/g 0,40,75
import { createElement } from "react";
import { registerRoot, useCurrentFrame } from "remotion";
import { single } from "../../single";
import { corners, crack, disc, dotOf, Film, half, hill, letter, LiveFilm, part, ratio, Rect, rect, ring, slit, steps, stroke, Thing } from ".";

const A = "#1F2A33", B = "#EFE6D2", C = "#4F8F86", D = "#E3A33B";
const forms: [string, Thing["draw"]][] = [["disc", disc(90)], ["ring", ring(90, 34)], ["rect", rect(170, 120)], ["half", half(95)], ["letter", letter(190, 126)], ["open", letter(170, 110, { open: true })], ["hill", hill(260, 130, 0.5)], ["steps", steps(4, 190, 150)], ["stroke", stroke([[[-90, 60], [0, -60], [90, 60]], [[-45, 0], [45, 0]]], 26)], ["corners", corners([[-90, 60], [0, -90], [90, 60]])]];
const label = (id: string, say: string, x: number, y: number, at: number, out: number): Thing => ({ id, say, size: 32, x, y, ink: B, at, out, align: "l" });
const BOX: [string, Rect][] = [["scope", ratio("scope", { w: 420, cx: 290, cy: 180 })], ["wide", ratio("wide", { w: 420, cx: 290, cy: 440 })], ["academy", ratio("academy", { w: 420, cx: 290, cy: 760 })], ["square", ratio("square", { w: 420, cx: 290, cy: 1190 })], ["portrait", ratio("portrait", { h: 420, cx: 750, cy: 290 })], ["door", ratio("door", { h: 700, cx: 720, cy: 940 })], ["slit", slit(1600, 10, 900)], ["crack", crack(980, 12, 590, 700)]];
const TEXT: Thing = { id: "dots", say: "iris", size: 190, x: 540, y: 1700, world: "dots", nodot: [1] };
const P: Rect = [90, 1180, 900, 300];
const film: Film = {
  id: "gallery", frames: 90, rest_from: 0, look: { outside: A, inside: C, ink: B, face: "urbanist-black" },
  things: [
    ...forms.map(([n, d], i): Thing => ({ id: n, draw: d, x: 200 + (i % 3) * 340, y: 330 + Math.floor(i / 3) * 330, ink: i % 2 ? D : B, ink2: C, world: "forms" })),
    { id: "crowd", draw: letter(90, 60), x: 540, y: 1780, ink: B, ink2: C, many: { nx: 9, ny: 5, dx: 110, dy: 78, grow: 0.86, brick: true }, world: "forms" },
    { id: "sun", draw: disc(330), x: 540, y: 900, ink: D, world: "ratios" }, { id: "ground", draw: rect(3000, 1400), x: 540, y: 1700, ink: B, world: "ratios" },
    TEXT, { id: "ball", draw: disc(10), x: 0, y: 0, ink: D, world: "dots" },
    { id: "big", draw: ring(330, 110), x: 540, y: 560, ink: D, world: "split" }, { id: "in", say: "pushed", size: 120, x: 540, y: 1372, ink: B, world: "push" },
  ],
  panes: [
    { id: "forms", at: 0, out: 30, box: ratio("full"), view: [540, 960, 1], world: "forms" },
    ...BOX.map(([n, box]) => ({ id: n, at: 30, out: 60, box, view: [540, 960, 1] as [number, number, number], hold: "world" as const, world: "ratios" })),
    ...[0, 1, 2].map((i) => ({ id: `row${i}`, at: 60, box: part([90, 200, 900, 720], i, 3, "rows", 40), view: [540, 960, 1] as [number, number, number], hold: "world" as const, world: "split" })),
    { id: "push", at: 60, box: P, view: [540, 1330, 1], world: "push", push: [{ at: 66, side: "right", by: 70, back: 0 }] },
    { id: "dots", at: 60, box: [90, 1540, 900, 240], view: [540, 1630, 1], world: "dots" },
  ],
  outside: [
    ...BOX.map(([n, b]) => label(`l-${n}`, n, b[0], b[1] + b[3] + 46, 30, 60)),
    label("s1", "one world, three panes: part()", 90, 170, 60, 90), label("s2", "push: an edge gives way", 90, 1150, 60, 90), label("s3", "dotOf(): the dot of an i is a thing", 90, 1840, 60, 90),
    { id: "both", say: "half in", size: 120, x: 540, y: 985, at: 60, ink: B, inside: A },
  ],
};
const dot = dotOf(film, "dots", 1), ball = film.things.find((t) => t.id === "ball")!;
Object.assign(ball, { x: dot.x, y: dot.y, draw: disc(dot.r) });
registerRoot(single("LiveFrameGallery", (() => createElement(LiveFilm, { film, f: useCurrentFrame() })) as never, film.frames));
