import { FC, useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { draw, Film, scene } from "./film";

export * from "./film";
export const CloseFilm: FC<{ film: Film; f: number }> = ({ film, f }) => {
  const sc = useMemo(() => scene(film), [film]), q = draw(sc, f);
  return (
    <AbsoluteFill style={{ backgroundColor: q.ground }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {q.paths.map((p, i) => <path key={i} d={p.d} fill={p.fill} opacity={p.o} />)}
      </svg>
    </AbsoluteFill>
  );
};
