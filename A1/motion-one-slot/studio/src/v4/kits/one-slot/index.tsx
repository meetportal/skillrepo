import { FC, ReactNode, useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { faceOf } from "./type";
import { Film, Live, pictureAt } from "./film";

export * from "./film";
export * from "./type";
export * from "./ease";
export { FACES } from "./faces";

const W = 1080, H = 1920, paths = new Map<string, Path2D>();
const shape = (d: string) => { let p = paths.get(d); if (!p) paths.set(d, (p = new Path2D(d))); return p; };

/** One frame, drawn on one canvas in one go, from true outlines. */
export const draw = (c: CanvasRenderingContext2D, film: Film, f: number) => {
  const p = pictureAt(film, f), plain = () => c.setTransform(1, 0, 0, 1, 0, 0); plain(); c.fillStyle = p.ground; c.fillRect(0, 0, W, H);
  const sentence = (l: Live) => {
    const face = film.sentences.find((s) => s.id === l.id)!.face ?? film.look.face, U = faceOf(face).upm;
    for (const b of l.plates) { c.fillStyle = b.ink; c.fillRect(b.x, b.y, b.w, b.h); }
    for (const g of l.inks) {
      c.save(); if (g.clip) { c.beginPath(); c.rect(g.clip[0], g.clip[1], g.clip[2] - g.clip[0], g.clip[3] - g.clip[1]); c.clip(); }
      const k = g.size / U, sy = g.sy ?? 1, mid = -faceOf(face).cap * 0.5 * k; c.setTransform(k, 0, 0, k * sy, g.x, g.y + mid * (1 - sy)); c.fillStyle = g.ink; c.fill(shape(g.g.d)); c.restore();
    }
  };
  p.under.forEach(sentence);
  for (const w of p.floods) {
    c.fillStyle = w.ink;
    if (w.rect) { const [a, b, x, y] = w.rect; c.fillRect(a, b, x - a, y - b); }
    else { const s = w.stop!, U = faceOf(film.look.face).upm, k = (s.size / U) * w.k!, g = s.g.box, off = s.g.x; c.setTransform(k, 0, 0, k, s.x - ((g[0] + g[2]) / 2 - off) * s.size * w.k!, s.y - ((g[1] + g[3]) / 2) * s.size * w.k!); c.fill(shape(s.g.d)); plain(); }
  }
  p.over.forEach(sentence);
};

/** Draws the whole film. Children lie on top of it. */
export const SlotFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { draw(ref.current!.getContext("2d", { alpha: false })!, film, f); }, [film, f]);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ position: "absolute", width: W, height: H }} />{children}</AbsoluteFill>;
};
