import { arc, box, circle, Film, flip, frame, Line, from, join, letters, line, open, part, Path, pill, poly, question, shift, spiral, stairs, svg, way } from ".";

const FONT = "Manrope-Medium.ttf";
const FORMS: [string, Path][] = [
  ["line", line(200)], ["circle", circle(85)], ["box", box(200, 140, 40)], ["pill", pill(210, 100)], ["arc", arc(95, -120, 120)], ["open", open(190, 150, 40, "left")],
  ["poly", poly([[0, -90], [100, 80], [-100, 80]], 30)], ["way", way([[-100, 50], [-40, -60], [30, 60], [100, -40]])], ["stairs", stairs(210, 150, 4, 16)], ["spiral", spiral(95, 2.5, 12)], ["question", question(190)], ["svg", svg("M-90 -50 H90 V60 H-90 Z M-90 -50 L0 20 L90 -50")],
  ["letters", letters("Ag", 190, FONT)], ["part", part(circle(85), 0.1, 0.7)], ["from", from(box(190, 150, 40), 0.5)], ["flip", flip(box(190, 150, 40))], ["join", join(line(160), shift(line(160), 0, 50), shift(line(160), 0, -50))], ["shift", shift(box(140, 140, 30), 0, 0, 1, 45)],
];
const at = (i: number) => ({ x: 290 + (i % 2) * 500, y: 250 + Math.floor(i / 2) * 400, at: 90 });
const DEVICES: Line[] = [
  { id: "gap", path: box(300, 200, 50), runs: [{ keys: [{ at: 92, u: 0 }, { at: 92, len: 20, u: 0.33 }, { at: 140, len: 30, u: 1 }], keep: 0.3 }], gaps: [{ u: 0.4, width: [{ at: 90, v: 80 }, { at: 130, v: 0, len: 8 }] }] },
  { id: "touch", path: circle(120), base: [{ at: 90, v: 0.06 }], touch: [{ at: 104, u: 0.1, reach: 160, len: 40 }, { at: 140, u: 0.6, reach: 160, len: 40 }] },
  { id: "two meet", path: line(340), runs: [{ keys: [{ at: 92, u: 0 }, { at: 92, len: 34, u: 0.5, curve: "fall" }] }, { keys: [{ at: 92, u: 1 }, { at: 92, len: 34, u: 0.5, curve: "fall" }], light: "warm" }], flare: [{ at: 126, v: 1.5, len: 20 }] },
  { id: "side out, cover", path: circle(110), base: [{ at: 90, v: 0.8 }], side: "out", cover: true },
  { id: "side in", path: box(300, 200, 50), base: [{ at: 90, v: 0.6 }], side: "in" },
  { id: "bend", path: line(360), base: [{ at: 90, v: 0.4 }], becomes: [{ at: 100, len: 60, path: from(circle(105), 0.5), how: "bend", curve: "hand" }] },
  { id: "glide", path: box(300, 200, 50), base: [{ at: 90, v: 0.4 }], becomes: [{ at: 100, len: 60, path: poly([[0, -110], [130, 100], [-130, 100]], 40), how: "glide", curve: "hand" }] },
  { id: "each", path: join(shift(circle(50), -120, 0), circle(50), shift(circle(50), 120, 0)), runs: [{ keys: [{ at: 92, u: 0 }, { at: 92, len: 80, u: 2, curve: "even" }], each: true }] },
].map((l, i) => ({ ...l, ...at(i) }) as Line);
/** Frames 90 to 179: what can happen to a line. Frames 0 to 89: every form with its name. Frame 30: the light has passed a third, 0 is the top or the left end; 70: nearly round. */
export const film: Film = {
  id: "gallery-lit-edge", frames: 180, look: { ground: "#05070A", light: "cool", font: FONT, type: "#E6EDF5", width: 4, glow: 0.7 },
  lines: [...FORMS.map(([id, path], i): Line => ({ id, path, out: 90, x: 210 + (i % 3) * 330, y: 200 + Math.floor(i / 3) * 300 + (id === "letters" ? 60 : 0), runs: [{ keys: [{ at: 0, u: 0 }, { at: 0, len: 90, u: 1, curve: "even" }], keep: 0.3, fade: 40 }] })), ...DEVICES, { id: "frame", path: frame(20, 80), at: 90, runs: [{ keys: [{ at: 90, u: 0 }, { at: 90, len: 90, u: 1, curve: "even" }] }] }],
  words: [...FORMS.map(([id], i) => ({ out: 90, fadeOut: 1, id: `name-${id}`, text: id, x: 210 + (i % 3) * 330, y: 345 + Math.floor(i / 3) * 300, size: 34, lit: "on" as const, at: 0, set: true })), ...DEVICES.map((l, i) => ({ id: `says-${l.id}`, text: l.id, x: at(i).x, y: at(i).y + 190, size: 40, lit: "on" as const, at: 90, set: true })), { id: "warm", text: "warm", x: 540, y: 1840, size: 90, lit: "on", warm: true, at: 100, in: 50, spread: 20, set: true }],
  rest_from: 0,
};
