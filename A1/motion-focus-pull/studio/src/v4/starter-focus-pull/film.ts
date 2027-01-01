import { disc, Film, path, rule } from "../kits/focus-pull";

/** Where are my keys? Eighteen seconds: the soft thing that hangs in front of the lens from the first frame is what everybody looks for. */
const T = { coat: 66, bag: 100, under: 134, every: 182, closed: 236, oh: 290, hand: 322, step: 396, last: 436, end: 540 };
/** A key, lying: round bow with a hole, shaft, two teeth. */
const key = path("M-7 -42A130 130 0 1 0 -7 42H150V98H210V42H270V120H330V-42ZM-190 0A56 56 0 1 0 -78 0A56 56 0 1 0 -190 0Z", [-260, -130, 330, 130]);

export const film: Film = {
  id: "starter-focus-pull",
  frames: T.end,
  look: { ground: [[0, "#F4EAD0", "#DDCAA0"]], light: [420, 560, 1500], ink: "#1E2C52", soft: "#5A648A", accent: "#D4541E", face: "hanken" },
  lens: { mm: 85, blades: 7, breath: 0.4 },
  poses: { home: {}, right: { x: 620, y: 40, z: 0.6 }, back: { x: 0, y: 0, z: -0.4 }, door: { x: 2600, y: 0, z: 2 } },
  things: [
    { id: "where", text: "Where are\nmy keys?", x: 540, y: 640, wide: 820, z: 2.4, lead: 1.02, out: 150, scatter: 14 },
    { id: "coat", text: "Coat.", x: 300, y: 1010, size: 150, z: 4, out: T.every - 4, scatter: 20 },
    { id: "bag", text: "Bag.", x: 760, y: 1160, size: 120, z: 7, out: T.every - 4, scatter: 20 },
    { id: "under", text: "Under the cat.", seen: "right", x: 540, y: 800, wide: 800, z: 3, in: T.under - 2, gather: 18, out: T.every + 8, scatter: 14 },
    // one word whose letters stand one behind the other: it lines up only from "back"
    { id: "every", text: "everywhere", seen: "back", x: 540, y: 800, wide: 880, z: [2, 9], in: T.every - 4, gather: 22, out: T.step + 20 },
    // the thing itself, always there, much too near
    { id: "key", form: key, x: 600, y: 1500, s: 1.5, z: 0.52, rot: -24, ink: "accent", set: true, out: T.step + 26, move: [{ at: T.oh - 6, len: 34, x: 540, y: 820, curve: "glide" }] },
    { id: "hand", text: "In your hand.", x: 540, y: 1230, size: 128, z: 0.52, in: T.hand - 12, gather: 14, out: T.step + 26, last: T.hand },
    { id: "open", text: "Lost & found", seen: "door", x: 540, y: 780, wide: 880, z: 3, in: T.step - 20 },
    { id: "line", form: rule(880, 8), seen: "door", x: 100, y: 850, z: 3, in: T.step - 20, ink: "accent", set: true },
    { id: "small", text: "It is usually nearer.", seen: "door", x: 540, y: 1010, size: 84, z: 9, in: T.step - 20, ink: "ink" },
    { id: "dot", form: disc(90), seen: "door", x: 860, y: 1480, z: 1.1, in: T.step - 20, ink: "accent", set: true, move: [{ at: T.end - 60, len: 52, y: 1420, curve: "even" }] },
  ],
  focus: [
    { at: 0, z: 1.2 }, { at: 1, on: "where", len: 22, curve: "pull" },
    { at: T.coat, on: "coat", len: 14 }, { at: T.bag, on: "bag", len: 14 }, { at: T.under, on: "under", len: 20 },
    { at: T.every - 6, z: 2, len: 16 }, { at: T.every + 12, z: 9, len: 30, curve: "hand" },
    { at: T.oh, on: "key", len: 30, curve: "hunt" },
    { at: T.step, on: "open", len: 30 },
    { at: T.last, on: "small", len: 20 },
  ],
  stop: [{ at: 0, f: 1.4 }, { at: T.closed - 14, f: 120, len: 14 }, { at: T.oh - 16, f: 1.4, len: 16 }, { at: T.last + 30, f: 2.8, len: 30 }],
  camera: [{ at: 0, pose: "home" }, { at: T.under - 8, pose: "right", len: 30 }, { at: T.every - 10, pose: "back", len: 26 }, { at: T.oh - 10, pose: "home", len: 30 }, { at: T.step - 6, pose: "door", len: 38 }],
  rest_from: T.last + 20,
  bed: [{ from: 0, to: T.closed + 4, chord: ["D3", "A3", "E4"], db: -42, fade: 30 }, { from: T.oh, to: T.end, chord: ["G2", "D3", "B3"], db: -42, fade: 40 }],
  sounds: [{ f: 20, s: "click", db: -26 }, { f: T.coat + 11, s: "click", db: -26 }, { f: T.bag + 11, s: "click", db: -26 }, { f: T.under + 16, s: "click", db: -26 }, { f: T.closed, s: "tick", note: "D4", db: -24 }, { f: T.oh + 28, s: "pluck", note: "G4", db: -20 }, { f: T.step + 26, s: "pluck", note: "D4", db: -24 }, { f: T.last + 16, s: "click", db: -26 }],
};
