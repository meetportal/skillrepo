import { FC, ReactNode, useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { clamp } from "./ease";
import { boxOf, crispOf, H, held, inksAt, keyed, renderGrid, sceneAt, textOut, threshold, W } from "./engine";
import { setLine } from "./type";
import type { Film, Text } from "./types";

export * from "./types";
export * from "./helpers";
export { renderGrid, inksAt, sceneAt, held, boxOf } from "./engine";
export { fit, widthOf } from "./type";
export { clamp, mix, lin, CURVES } from "./ease";

const paths = new Map<string, Path2D>();
const path = (d: string) => { let p = paths.get(d); if (!p) { p = new Path2D(d); paths.set(d, p); } return p; };
const drawText = (c: CanvasRenderingContext2D, film: Film, t: Text, f: number) => {
  const out = textOut(film, t), len = t.len ?? 8, leave = 5;
  if (f < t.at || f >= out) return;
  const l = setLine(t.say, t.face ?? `${film.face ?? "chivo"}-text`, t.size, t.track), [x, , x1] = boxOf(t, film, f), { y } = keyed(t.move, { x: t.x, y: t.y }, f);
  const s = film.scenes[sceneAt(film, held(film, f))]!, [ink, ground] = inksAt(s, f), color = t.color === "ground" ? ground : !t.color || t.color === "ink" ? ink : t.color;
  const cell = Math.max(6, Math.min(12, Math.round(t.size / 9)));
  const own = document.createElement("canvas"); own.width = W; own.height = H;
  const o = own.getContext("2d")!;
  o.fillStyle = color;
  const gone = out <= film.frames ? clamp((f - (out - leave) + 1) / leave) : 0;
  const words = t.beats ? Math.max(...l.letters.map((q) => q.word)) + 1 : 1;
  for (let n = 0; n < words; n++) {
    const part = t.beats ? l.letters.filter((q) => q.word === n) : l.letters, at = t.beats ? t.beats[n] ?? t.at : t.at;
    const p = t.enter === "cut" ? (f >= at ? 1 : 0) : clamp((f - at + 1) / len);
    if (p <= 0 || !part.length) continue;
    o.save();
    const a = x - l.x0 + part[0]!.x - 20, b = n === words - 1 ? x1 + 20 : x - l.x0 + part[part.length - 1]!.x + t.size * 1.3;
    if (p < 1 || gone > 0) {
      o.beginPath();
      for (let j = Math.floor((y - t.size * 1.4) / cell); j < (y + t.size * 0.5) / cell; j++) for (let i = Math.floor(a / cell); i < b / cell; i++) {
        const q = t.enter === "wipe" ? clamp((p * 1.5 - (i * cell - a) / (b - a)) / 0.5) : p, th = threshold("blue", i, j);
        if (th < q && th >= gone) o.rect(i * cell, j * cell, cell, cell);
      }
      o.clip();
    }
    for (const g of part) { o.save(); o.translate(x - l.x0 + g.x, y); o.scale(l.k, -l.k); o.fill(path(g.d)); o.restore(); }
    o.restore();
  }
  c.drawImage(own, 0, 0);
};
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** Draws the whole film: points on whole pixels, crisp type above. Children lie over it. */
export const OneBitFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!.getContext("2d")!;
    c.imageSmoothingEnabled = false;
    const layers = renderGrid(film, f), hide = layers[layers.length - 1]!.hide;
    for (const l of layers) {
      const small = document.createElement("canvas"); small.width = l.w; small.height = l.h;
      const g = small.getContext("2d")!, im = g.createImageData(l.w, l.h), a = rgb(l.ink), b = rgb(l.ground);
      for (let k = 0; k < l.on.length; k++) { const v = l.on[k]!, q = v === 1 ? a : b; im.data[k * 4] = q[0]!; im.data[k * 4 + 1] = q[1]!; im.data[k * 4 + 2] = q[2]!; im.data[k * 4 + 3] = v === 2 ? 0 : 255; }
      g.putImageData(im, 0, 0);
      c.drawImage(small, 0, 0, W, H);
    }
    for (const q of crispOf(film, held(film, f))) {
      const l = setLine(q.say, q.face, q.size, q.track), cell = layers[layers.length - 1]!.cell;
      c.save();
      const any = hide?.some(Boolean);
      if (q.p < 1 || any) { const n = W / cell; c.beginPath(); for (let j = 0; j < H / cell; j++) for (let i = 0; i < W / cell; i++) if (threshold("ordered", i, j) < q.p && !(any && hide![j * n + i])) c.rect(i * cell, j * cell, cell, cell); c.clip(); }
      c.fillStyle = q.color;
      for (const g of l.letters) { c.save(); c.translate(q.x - l.x0 + g.x, q.y); c.scale(l.k, -l.k); c.fill(path(g.d)); c.restore(); }
      c.restore();
    }
    for (const t of film.texts ?? []) drawText(c, film, t, f);
  }, [film, f]);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ width: W, height: H }} />{children}</AbsoluteFill>;
};
