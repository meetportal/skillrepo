import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { bubble, burst, cut, curl, dot, Film, form, label, peel, PeelFilm, press, strip } from ".";

/** Every outline and every way to come off, on one sheet. Frame 40. */
const B = "#1F4FA8", W = "#FFFFFF", Y = "#F4C63D", X = [200, 540, 880], R = [200, 510, 820, 1130, 1440, 1740];
export const gallery: Film = {
  id: "gallery-peel-off", frames: 60, look: { ground: "#E9E4DA", ink: "#1B1B22", back: "#FBF7EF", font: "onest", track: -0.03 },
  stickers: [
    { id: "label", shape: label(290, 170, 30), color: B, ink: W, word: "label", size: 84, x: X[0], y: R[0] },
    { id: "dot", shape: dot(230), color: Y, word: "dot", size: 84, x: X[1], y: R[0] },
    { id: "burst", shape: burst(240, 16), color: B, ink: W, word: "burst", size: 72, x: X[2], y: R[0] },
    { id: "cut", shape: cut("cut", 150, 20), color: W, ink: B, x: X[0], y: R[1] },
    { id: "form", shape: form("arrow", 230, 16), color: Y, print: [{ form: "arrow", size: 230 }], x: X[1], y: R[1] },
    { id: "tape", shape: strip(300, 110), color: "#E7C878", clear: 0.45, takes: "tape", x: X[2], y: R[1] },
    { id: "tr", shape: label(290, 200, 30), color: B, ink: W, word: "tr", size: 100, x: X[0], y: R[2] },
    { id: "l", shape: label(290, 200, 30), color: B, ink: W, word: "l", size: 100, x: X[1], y: R[2] },
    { id: "b", shape: label(290, 260, 30), color: W, ink: B, word: "b", wy: -70, size: 100, x: X[2], y: R[2], back: { say: "back", size: 84, y: 8, stop: 0.47, from: "b" }, r: 20 },
    { id: "tear", shape: label(290, 200, 20), color: B, ink: W, word: "tear", size: 100, x: X[0], y: R[3], tear: { at: 0.55, rough: 22 } },
    { id: "press", shape: label(300, 200, 30), color: Y, word: "press", size: 90, x: X[1], y: R[3] },
    { id: "air", shape: label(300, 200, 30), color: B, ink: W, word: "bubble", size: 80, x: X[2], y: R[3] },
    { id: "half", shape: dot(250), color: Y, word: "half", size: 84, x: X[0], y: R[4] },
    { id: "patch", shape: label(290, 200, 30), color: B, x: X[1], y: R[4], patch: 0.5 },
    { id: "deg", shape: label(290, 200, 30), color: W, word: "20°", size: 90, x: X[2], y: R[4] },
  ],
  texts: [{ id: "tape", say: "tape", x: X[2]!, y: R[1]!, size: 90 }, { say: "patch", x: X[1]!, y: R[4]!, size: 80 }, { say: "stays", x: X[0]!, y: R[5]!, size: 60 }],
  moves: [...curl("label", { at: 0, to: 0.12 }), ...curl("dot", { at: 0, to: 0.2, from: "br" }), ...curl("burst", { at: 0, to: 0.3, from: "tl" }), ...curl("cut", { at: 0, to: 0.16 }), ...curl("form", { at: 0, to: 0.3, from: "r" }), ...peel("tape", { at: 0, to: 0.55, from: "r" }), ...curl("tr", { at: 0, to: 0.45 }), ...curl("l", { at: 0, from: "l", to: 0.35 }), ...peel("b", { at: 0, from: "b", to: 0.47 }), ...peel("tear", { at: 0, to: 1.35, len: 30 }), ...press("press", { at: 20, len: 40, curve: "even" }), ...bubble("air", { at: 0, x: 50, y: 20, r: 60 }), ...peel("half", { at: 0, to: 0.5, from: "tr" }), ...peel("patch", { at: 0, to: "off", len: 20 }), ...curl("deg", { at: 0, from: 20, to: 0.3 })],
  rest_from: 30,
};
export const Gallery: FC = () => <PeelFilm film={gallery} f={useCurrentFrame()} />;
