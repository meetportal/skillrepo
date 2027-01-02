import { FC, ReactNode, useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Film } from "./book";
import { paint } from "./paint";

export * from "./book";
export * from "./print";
export { colour } from "./paint";
export { chance, clamp, CURVES, fall, glide, hand, lin, mix, soft, tint } from "./ease";

/** Draws the whole film. Children lie above the book. SUPER: drawn at 1.5 times the size and scaled down, for clean thin edges. */
const SUPER = 1.5;
export const BookFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const ref = useRef<HTMLCanvasElement>(null), { width } = useVideoConfig(), k = (width / 1080) * SUPER;
  useLayoutEffect(() => { const ctx = ref.current!.getContext("2d")!; paint(ctx, film, f, k); }, [film, f, k]);
  return <AbsoluteFill><canvas ref={ref} width={1080 * k} height={1920 * k} style={{ width: "100%", height: "100%" }} />{children}</AbsoluteFill>;
};
