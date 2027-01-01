import { FC, ReactNode, useLayoutEffect, useRef } from "react";
import { AbsoluteFill, getRemotionEnvironment } from "remotion";
import { Film } from "./film";
import { paint } from "./render";

export * from "./ease";
export * from "./film";
export { layout, startX, addFace } from "./type";

/** The whole picture: ground, forms, words, glass. `children` is an svg layer above it, for the rare thing the glass cannot say. */
export const Glass: FC<{ f: number; film: Film; children?: ReactNode }> = ({ f, film, children }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  // At half size or less every second pixel is enough: a draft takes a quarter of the time.
  const step = typeof window !== "undefined" && getRemotionEnvironment().isRendering && window.devicePixelRatio <= 0.5 ? 2 : 1;
  useLayoutEffect(() => { paint(film, f, ref.current!.getContext("2d", { alpha: false })!, step); }, [f, film, step]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080 / step} height={1920 / step} style={{ width: 1080, height: 1920 }} />
      {children ? <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg> : null}
    </AbsoluteFill>
  );
};
