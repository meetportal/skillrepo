import { bars, curve, draw, envelope, Film, houseForm, run, shot, slab, sun, text, tick } from "../kits/flip-book";

/** How to grow a tree, eighteen seconds, no voice: every part of the kit once. */
const book = { bound: "left" as const, w: 480, h: 640, blank: 6 };
/** A tree of plain lines, u 0 to 1. */
const tree = (u: number) => [draw(slab(300, 8), { x: 240, y: 520 }), draw(curve([0, 0], [4, -150 * u], [-4, -300 * u]), { x: 240, y: 520, weight: 6 + 12 * u }), ...[0.35, 0.55, 0.75].filter((v) => u > v).map((v, i) => draw(curve([0, 0], [(i % 2 ? -1 : 1) * 60 * (u - v) * 2, -40 * (u - v)], [(i % 2 ? -1 : 1) * 130 * (u - v) * 2, -130 * (u - v)]), { x: 240, y: 520 - 300 * u * (v + 0.1), weight: 8 }))];
export const film: Film = {
  id: "starter-flip-book", frames: 540,
  look: { ground: "#E9D9C4", cover: "#2F6B5B", paper: "#FFFBF2", ink: "#20302B", second: "#D9562F", pale: "#B9C4B4" },
  book,
  cover: { front: [text("Patience", { x: 240, y: 300, size: 78, ink: "paper" })], back: [draw(sun(44, 10), { x: 240, y: 320, ink: "paper" })] },
  leaves: [
    { front: [text("Plant it.", { x: 240, y: 330, size: 82 })] },
    { back: [text("Wait.", { x: 240, y: 330, size: 120 })], front: [draw(slab(300, 8), { x: 240, y: 520 })] },
    { front: [text("Now?", { x: 240, y: 330, size: 130, ink: "second" })], back: [text("No.", { x: 240, y: 330, size: 150 })] },
    { front: [draw(houseForm(180, 190), { x: 240, y: 520 })], back: [draw(bars([0.2, 0.5, 1]), { x: 110, y: 420, ink: "pale" })] },
    { front: [draw(envelope(220, 140), { x: 240, y: 320 })], back: [draw(tick(150), { x: 240, y: 320, ink: "second" })] },
    ...run(24, (u) => ({ front: tree(u) })),
    { front: tree(1), back: [text("There.", { x: 240, y: 330, size: 100 })] },
  ],
  turns: [
    { at: 6, how: "open" }, { at: 44, how: "turn" }, { at: 84, how: "peek", to: 0.3, hold: 14, then: "back" }, { at: 124, how: "turn" }, { at: 156, how: "stick", len: 40 },
    { at: 212, how: "pair" }, { at: 242, how: "turn" }, { at: 262, how: "back" }, { at: 282, how: "turn" }, { at: 300, how: "flick", n: 24, len: 76 }, { at: 388, how: "turn" }, { at: 450, how: "close", len: 36 },
  ],
  camera: [{ at: 0, v: shot({ book }, "right", 0.62), tilt: 16 }, { at: 6, v: shot({ book }, "spread"), len: 20 }, { at: 280, v: shot({ book }, "right", 0.9), tilt: 22, len: 24 }, { at: 384, v: shot({ book }, "spread"), tilt: 16, len: 20 }, { at: 462, v: shot({ book }, "left", 0.62), len: 28 }, { at: 490, v: shot({ book }, "left", 0.66), len: 50, curve: "even" }],
  rest_from: 455,
  bed: [{ from: 0, to: 540, chord: ["C3", "G3", "E4"], db: -40, fade: 30 }],
  sounds: [{ f: 400, s: "pluck", note: "C4", db: -24 }, { f: 486, s: "glass", note: "G4", db: -26 }],
};
