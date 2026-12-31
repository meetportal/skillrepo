import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { bar, circle, envelope, Film, flourish, gate, house, InkFilm, ladder, loops, scribble, spiral, street, strike, tick, underline, wave } from ".";

const row = (y: number) => ({ y, align: "l" as const, x: 90 });
/** Every hand, pen and form on one sheet. */
export const gallery: Film = {
  id: "gallery", frames: 120, rest_from: 60, look: { paper: "#E3E6DA", ink: "#33170F", dry: "#7E4B32", second: "#C8452B", secondDry: "#DB7257", hand: "letter", pen: "point" },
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
  ],
};
export const InkLineGallery: FC = () => <InkFilm film={gallery} f={useCurrentFrame()} />;
