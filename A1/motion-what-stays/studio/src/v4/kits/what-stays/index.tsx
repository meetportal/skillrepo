import { FC, ReactNode, useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Film, Letter, scene } from "./film";

export * from "./film";
export * from "./hidden";
export { widthOf, fit } from "./type";
export type { FaceName } from "./type";
export * from "./ease";
export { FACES } from "./faces";

const W = 1080, H = 1920, paths = new Map<string, Path2D>();
const shape = (d: string) => { let p = paths.get(d); if (!p) paths.set(d, (p = new Path2D(d))); return p; };

/** One picture on one canvas: letters, bars over them, and the words that stand on the bars once more, cut exactly at the bar's edge. */
export const draw = (c: CanvasRenderingContext2D, film: Film, f: number) => {
  const s = scene(film, f), base = () => c.setTransform(1, 0, 0, 1, 0, 0);
  const put = (l: Letter) => { if (l.clip) { c.save(); base(); c.beginPath(); c.rect(l.clip[0], 0, l.clip[1] - l.clip[0], H); c.clip(); } c.setTransform(l.k, 0, 0, l.k, l.x, l.y); c.fill(shape(l.d)); if (l.clip) c.restore(); };
  base(); c.globalAlpha = 1; c.fillStyle = s.paper; c.fillRect(0, 0, W, H);
  c.fillStyle = s.ink; for (const l of s.letters) if (!l.above) put(l);
  const field = new Path2D(); for (const [x, y, w, h] of s.bars) field.rect(x, y, w, h);
  base(); c.fillStyle = s.bar; c.fill(field);
  const above = s.letters.filter((l) => l.above); c.fillStyle = s.ink; for (const l of above) put(l);
  if (above.length && s.bars.length) {
    // the part of these letters that lies on a bar: bar colour again under them, so that no dark rim is left, then the light letter
    c.save(); base(); c.clip(field); c.fillStyle = s.bar; for (const l of above) { c.setTransform(l.k, 0, 0, l.k, l.x, l.y); c.lineWidth = 2 / l.k; c.strokeStyle = s.bar; c.stroke(shape(l.d)); c.fill(shape(l.d)); }
    c.fillStyle = s.on; for (const l of above) { c.setTransform(l.k, 0, 0, l.k, l.x, l.y); c.fill(shape(l.d)); } c.restore();
  }
  base();
};
/** Draws the whole film. Children lie on top of it. */
export const StaysFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { draw(ref.current!.getContext("2d", { alpha: false })!, film, f); }, [film, f]);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ position: "absolute", width: W, height: H }} />{children}</AbsoluteFill>;
};
