import { FC, ReactNode, useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Film } from "./film";
import { draw } from "./render";

export * from "./ease"; export * from "./film"; export * from "./forms"; export * from "./render"; export * from "./type";

/** The whole film on one canvas; children lie above it. */
export const FocusFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { draw(ref.current!.getContext("2d", { willReadFrequently: true })!, film, f); });
  return <AbsoluteFill style={{ background: film.look.ground[0]![1] }}><canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />{children}</AbsoluteFill>;
};
