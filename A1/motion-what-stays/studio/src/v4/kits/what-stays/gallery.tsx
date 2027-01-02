import { FC } from "react";
import { registerRoot, useCurrentFrame } from "remotion";
import { single } from "../../single";
import { FACES, Film, StaysFilm } from ".";

/** Every face of the kit in one size, covered and open. Frame 0: the letters, frame 1: the same with bars. */
const names = Object.keys(FACES) as Film["look"]["face"][], step = Math.min(200, 1740 / names.length);
const film = (covered: boolean): Film => ({
  id: "gallery-what-stays", frames: 2, rest_from: 0, look: { paper: "#EFEAE0", ink: "#22262E", bar: "#37506B", face: names[0]! },
  texts: Object.fromEntries(names.map((n, i) => [n, { text: `${n} the quick and honest kitchen`, face: n, x: 60, y: 140 + i * step, width: 4000, size: 76, leading: 1.18 }])), acts: covered ? names.map((n) => ({ do: "cover" as const, at: -20, in: n, words: "the quick and", by: "run" as const })) : [],
});
const Faces: FC = () => { const f = useCurrentFrame(); return <StaysFilm film={film(f > 0)} f={f} />; };
registerRoot(single("WhatStaysFaces", Faces as never, 2));
