import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Act, Film, actsOf, borderAt, halfPath, halvesIn, tonesAt } from "./film";

export * from "./ease";
export * from "./film";
export * from "./shapes";
export * from "./type";

const W = 1080, H = 1920, CPU = { willReadFrequently: true } as const;
const paths = new Map<string, Path2D>();
const path = (d: string) => { let p = paths.get(d); if (!p) { if (paths.size > 800) paths.clear(); paths.set(d, (p = new Path2D(d))); } return p; };
let spare: CanvasRenderingContext2D | null = null;
const layer = () => (spare ??= (() => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c.getContext("2d", CPU) as CanvasRenderingContext2D; })());

const draw = (c: CanvasRenderingContext2D, acts: Act[], half: Act["half"]) => {
  for (const a of acts) {
    if (a.half !== half) continue;
    c.save();
    if (a.clip) { c.setTransform(...a.clip.m); c.clip(path(a.clip.d)); }
    c.setTransform(...a.m);
    c.fillStyle = a.fill;
    c.fill(path(a.d));
    c.restore();
  }
};
/** The whole picture, on one canvas: a browser that draws in tiles can lose one, a canvas cannot. Half b is finished on a layer of its own, cut once and laid over a, so that a slanting or moving border never leaves a seam. */
export const Halves: React.FC<{ film: Film; f: number }> = ({ film, f }) => {
  const ref = useRef<HTMLCanvasElement>(null), ground = tonesAt(film, f).a.ground;
  useLayoutEffect(() => {
    const c = ref.current!.getContext("2d", CPU) as CanvasRenderingContext2D, l = borderAt(film, f), inside = halvesIn(l), tones = tonesAt(film, f), acts = actsOf(film, f), line = film.border.line;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = tones.a.ground;
    c.fillRect(0, 0, W, H);
    if (inside.a) draw(c, acts, "a");
    if (inside.b) {
      const b = layer();
      b.setTransform(1, 0, 0, 1, 0, 0);
      b.globalCompositeOperation = "source-over";
      b.fillStyle = tones.b.ground;
      b.fillRect(0, 0, W, H);
      draw(b, acts, "b");
      b.globalCompositeOperation = "destination-in";
      b.fill(new Path2D(halfPath(l)));
      c.drawImage(b.canvas, 0, 0);
    }
    if (line) { c.strokeStyle = film.border.tone ?? tones.a.ink; c.lineWidth = line; c.beginPath(); c.moveTo(l.x - l.ny * 3000, l.y + l.nx * 3000); c.lineTo(l.x + l.ny * 3000, l.y - l.nx * 3000); c.stroke(); }
    draw(c, acts, "over");
  }, [film, f]);
  return <AbsoluteFill style={{ background: ground }}><canvas ref={ref} width={W} height={H} style={{ width: W, height: H }} /></AbsoluteFill>;
};
