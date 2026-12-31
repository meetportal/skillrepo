import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { arrow, bar, calm, circle, cross, envelope, Film, flourish, gate, house, InkFilm, ladder, lineUp, loops, openLetter, road, rows, rungs, scribble, signs, spiral, street, strike, tick, tongue, turns, underline, wave } from ".";

const YS = [0, 120, 240, 360, 480], EVEN = [40, 140, 240, 340, 440], X = 2000;
const row = (y: number) => ({ y, align: "l" as const, x: 90 });
/** Every hand, pen and form on one sheet; from frame 120 a second sheet with everything that turns into something else. */
export const gallery: Film = {
  id: "gallery", frames: 240, rest_from: 60, look: { paper: "#E3E6DA", ink: "#33170F", dry: "#7E4B32", second: "#C8452B", secondDry: "#DB7257", hand: "letter", pen: "point" },
  marks: [
    { id: "a", write: "letter, point", ...row(220), size: 170, at: 0, len: 40 },
    { id: "b", write: "note, brush", ...row(450), size: 170, hand: "note", pen: "brush", at: 0, len: 40 },
    { id: "c", write: "caps round", ...row(630), size: 110, hand: "caps", pen: "round", at: 0, len: 40 },
    { id: "d", write: "edged nib", ...row(840), size: 170, pen: "broad", at: 0, len: 40 },
    { id: "e", draw: envelope(200, 130), x: 190, y: 980, at: 4, len: 40 }, { id: "g", draw: gate(110, 160), x: 420, y: 1050, at: 4, len: 40 }, { id: "n", draw: bar(110, 160), x: 420, y: 1050, ink: "second", at: 44, len: 10 },
    { id: "h", draw: house(110, 150), x: 540, y: 1050, at: 4, len: 40 }, { id: "l", draw: ladder(90, 180, 5), x: 850, y: 1060, at: 4, len: 40 }, { id: "ci", draw: circle(60), x: 970, y: 985, at: 4, len: 40 },
    { id: "s", draw: scribble(240, 170, 26), x: 200, y: 1220, at: 4, len: 40 }, { id: "sp", draw: spiral(80, 3), x: 460, y: 1220, at: 4, len: 40 }, { id: "lo", draw: loops(5, 380, 100), x: 590, y: 1270, at: 4, len: 40 },
    { id: "w", draw: wave(420, 60, 4), x: 90, y: 1400, at: 4, len: 40, pen: "brush", weight: 34 }, { id: "t", draw: tick(110), x: 600, y: 1390, at: 4, len: 30, ink: "second" }, { id: "k", draw: strike(260, true), x: 740, y: 1390, at: 4, len: 30 },
    { id: "st", draw: street([[90, 120], [120, 170], [80, 110], [130, 150]]), x: 90, y: 1620, at: 4, len: 50 },
    { id: "f", draw: flourish(820), x: 100, y: 1730, at: 10, len: 50 }, { id: "u", draw: underline(700), x: 150, y: 1880, at: 10, len: 60, pen: "brush", weight: 26 },
    { id: "way", draw: rows(YS, 420), x: X + 90, y: 160, at: 122, len: 30, waver: 0, pen: "round", dryBrush: 0.5, weight: 12, swell: 3, becomes: [{ at: 170, len: 26, draw: rungs(EVEN, 420), waver: 0, x: X + 90, y: 160, weight: 16, match: lineUp(rows(YS, 420), rungs(EVEN, 420), turns(YS, 420), turns(EVEN, 420)) }] },
    { id: "list", draw: rows(YS.slice(0, 3), 420, { signs: [36, 36, 36] }), x: X + 580, y: 180, at: 122, len: 40, weight: 8 }, { id: "quickly", draw: rows(YS.slice(0, 2), 420, { writing: [16, 16] }), x: X + 580, y: 560, at: 122, len: 40, weight: 6 },
    { id: "thread", write: "slow", x: X + 300, y: 960, size: 200, at: 122, len: 24, becomes: [{ at: 170, len: 32, how: "thread", write: "calm", x: X + 300, y: 960, size: 200 }] },
    { id: "pull", write: "loose", x: X + 780, y: 960, size: 200, at: 122, len: 24, becomes: [{ at: 170, len: 40, how: "pull", draw: road([[0, 0], [130, -60], [260, 20], [400, -40]]), x: X + 580, y: 930 }] },
    { id: "fold", draw: openLetter(220, 150), x: X + 220, y: 1220, at: 122, len: 24, becomes: [{ at: 176, len: 13, draw: envelope(220, 150), x: X + 220, y: 1220 }] }, { id: "under", draw: circle(80), x: X + 520, y: 1210, at: 122, len: 20 }, { id: "over", draw: envelope(170, 110), x: X + 580, y: 1250, at: 146, len: 14, cover: true },
    { id: "x", draw: cross(110, 110), x: X + 760, y: 1220, at: 122, len: 12, ink: "second" }, { id: "arrow", draw: arrow(150), x: X + 850, y: 1220, at: 134, len: 12 },
    { id: "hill", draw: road([[0, 0], [250, -90], [520, 30], [880, -40]]), x: X + 90, y: 1480, at: 122, len: 30 }, { id: "rider", draw: envelope(90, 60), at: 122, len: 10, weight: 7, cover: true, ride: { on: "hill", at: 150, len: 80, from: 0.05, to: 0.9, up: 40, tilt: 1 } },
    { id: "calm", draw: calm(560, 130, 5), x: X + 90, y: 1680, at: 122, len: 36 }, { id: "tongue", draw: tongue(150), x: X + 720, y: 1680, at: 150, len: 8, ink: "second" }, { id: "ats", draw: signs(3, 40, 110), x: X + 90, y: 1860, at: 122, len: 30, weight: 8 },
    { id: "gone", write: "taken back", x: X + 700, y: 1870, size: 110, at: 122, len: 30, back: { at: 200, len: 60 } },
  ],
  camera: [{ at: 0, v: [540, 960, 1] }, { at: 120, v: [X + 540, 960, 1], len: 1, curve: "cut" }],
};
export const InkLineGallery: FC = () => <InkFilm film={gallery} f={useCurrentFrame()} />;
