import { FC } from "react";
import { registerRoot, useCurrentFrame } from "remotion";
import { single } from "../../single";
import { FACES, FaceName } from "./faces";
import { CastFilm, Film } from ".";

/** Every face of the kit at the same height of a small x: twelve to a picture, frame 0 and 1. */
const NAMES = Object.keys(FACES) as FaceName[];
const page = (k: number): Film => {
  const names = NAMES.slice(k * 12, k * 12 + 12);
  return { id: "gallery", frames: 9, grounds: [{ at: 0, colour: "#F4F1EA" }], rest_from: 0, cast: { label: { face: "familjen", colour: "#B4471F" }, ...Object.fromEntries(names.map((n) => [n, { face: n, colour: "#15171C" }])) },
    lines: names.flatMap((n, i) => [{ id: n + "a", role: "label", say: `${n}: ${FACES[n].kind}`.replace(/[[\]]/g, ""), at: -99, x: 70, align: "l" as const, y: 86 + i * 155, size: 16 }, { id: n, role: n, say: "Oh no, what?", at: -99, x: 70, align: "l" as const, y: 168 + i * 155, size: 44 }]) };
};
const Gallery: FC = () => { const f = useCurrentFrame(); return <CastFilm film={page(f)} f={0} />; };
registerRoot(single("TypeCastGallery", Gallery as never, Math.ceil(NAMES.length / 12)));
