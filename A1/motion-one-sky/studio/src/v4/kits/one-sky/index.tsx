import { FC, ReactNode, useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Film } from "./film";
import { paint } from "./render";

export * from "./ease";
export * from "./sky";
export * from "./film";
export { layout, startX, addFace } from "./type";

/** The whole picture for a film file. `children` is an svg layer above it. */
export const OneSky: FC<{ film: Film; f?: number; children?: ReactNode }> = ({ film, f, children }) => {
  const now = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), at = f ?? now;
  useLayoutEffect(() => { paint(film, at, ref.current!.getContext("2d", { alpha: false })!); }, [at, film]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{ width: 1080, height: 1920 }} />
      {children ? <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg> : null}
    </AbsoluteFill>
  );
};
