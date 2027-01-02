import { arrow, box, circle, draw, envelope, Film, houseForm, letter, run, shot, slab, text } from "../kits/flip-book";

const book = { bound: "top" as const, w: 900, h: 640, blank: 12 };
export const film: Film = {
  id: "320-english-flip-book", frames: 300,
  look: { ground: "#BFD8E6", cover: "#F47B20", paper: "#FBF0DA", ink: "#1B1714", second: "#F47B20" },
  book, cover: { front: [text("A short\nstory.", { x: 450, y: 300, size: 190 })], inside: [text("Our hero.", { x: 450, y: 370, size: 150 })] },
  leaves: [
    { front: [draw(envelope(360, 230), { x: 450, y: 330, weight: 14 })], back: [text("Great\nsubject line.", { x: 450, y: 300, size: 120 })] },
    { front: [draw(letter(), { x: 450, y: 330, s: 2 })], back: [text("Kind words.", { x: 450, y: 370, size: 140 })] },
    ...run(20, (u) => ({ front: [draw(houseForm(), { x: 150, y: 540 }), draw(envelope(120, 80), { x: 200 + 600 * u, y: 480 - 300 * u }), draw(slab(900, 8), { x: 450, y: 544 })], back: [text("flies", { x: 450, y: 370, size: 150 })] })),
    { front: [text("The end.", { x: 450, y: 370, size: 190 })], back: [text("Of chapter one.", { x: 450, y: 370, size: 110 })] },
    { front: [draw(box(200), { x: 200, y: 300 }), draw(circle(90), { x: 450, y: 300 }), draw(arrow(), { x: 800, y: 300 })] },
  ],
  turns: [{ at: 10, how: "open" }, { at: 40, how: "turn" }, { at: 70, how: "turn" }, { at: 100, how: "flick", n: 20, len: 60 }, { at: 180, how: "peek" }, { at: 230, how: "turn" }, { at: 260, how: "close" }],
  camera: [{ at: 0, v: shot({ book }, "spread", 0.92), tilt: 18 }],
  rest_from: 200,
};
