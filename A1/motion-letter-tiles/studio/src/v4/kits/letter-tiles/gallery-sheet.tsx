import { FC } from "react";
import { useCurrentFrame } from "remotion";
import { FaceName, Film, Tile, TilesFilm } from ".";

/** Ways and turns: swap at 44, hop at 104, letters over arcs at 150 (a row of its own), turns over x and y at 196. The four faces stand below. */
export const gallery: Film = {
  id: "gallery-letter-tiles",
  frames: 280,
  look: { ground: "#C9B98F", tile: "#FFF9EA", ink: "#33260F", accent: "#2C5C52", accentInk: "#FFF9EA", face: "hanken", step: 170 },
  set: "STEAM LISTEN",
  accent: ["T"],
  events: [
    { at: -20, spell: "STEAM", place: [0, 0], from: "below" },
    { at: 44, swap: ["S", "M"], len: 20 },
    { at: 104, move: "T", to: [3, 1], way: "hop", len: 16 },
    { at: 104, move: "E", to: [1, 1], way: "under", len: 16 },
    { at: 126, out: ["S", "T", "E", "A", "M"], to: "left" },
    { at: 126, spell: "LISTEN", place: [-0.5, 0], from: "right" },
    { at: 152, spell: "SILENT", place: [-0.5, 0], way: "arc", gap: 0, len: 26 },
    { at: 196, turn: "SILENT", into: "TONE__", gap: 3, axis: "x" },
    { at: 236, turn: ["TONE__.1", "TONE__.2", "TONE__.3", "TONE__.4"], into: "NOTE", gap: 3, axis: "y", look: "accent" },
  ],
  camera: [{ at: 0, on: [2, 0], zoom: 0.9, y: 620 }],
  rest_from: 260,
};
const faces: FaceName[] = ["hanken", "gothic", "funnel", "parkin"];
export const LetterTilesGallery: FC = () => <TilesFilm film={gallery} f={useCurrentFrame()}>
  {faces.map((face, r) => [..."MAGIR?"].map((ch, c) => <Tile key={face + c} film={{ ...gallery, look: { ...gallery.look, face } }} ch={ch} x={190 + c * 140} y={1120 + r * 150} size={136} tile={gallery.look.tile} ink={gallery.look.ink} />))}
</TilesFilm>;
