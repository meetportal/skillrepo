import { FC, ReactNode, useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Film } from "./film";
import { paint } from "./render";

export * from "./ease";
export * from "./film";
export { layout, startX, addFace } from "./type";

/** The whole picture: ground, rings, orbs, type. `children` is an svg layer above it, for the one thing only this film needs. */
export const OrbFilm: FC<{ f: number; film: Film; children?: ReactNode }> = ({ f, film, children }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { paint(film, f, ref.current!.getContext("2d", { alpha: false })!); }, [f, film]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: 1080, height: 1920 }} />
      {children ? <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg> : null}
    </AbsoluteFill>
  );
};
