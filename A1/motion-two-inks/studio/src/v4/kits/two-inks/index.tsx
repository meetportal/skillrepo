import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Film, Plate, actsOf, rgbs } from "./film";

export * from "./ease";
export * from "./bars";
export * from "./film";
export * from "./type";

const W = 1080, H = 1920;
let plates: CanvasRenderingContext2D[] | null = null;
const plate = (i: number) => (plates ??= [0, 1].map(() => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c.getContext("2d", { willReadFrequently: true })!; }))[i]!;
const paths = new Map<string, Path2D>();
const path = (d: string) => { let p = paths.get(d); if (!p) { if (paths.size > 800) paths.clear(); paths.set(d, (p = new Path2D(d))); } return p; };

const pull = (film: Film, p: Plate, f: number, c: CanvasRenderingContext2D) => {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "source-over";
  c.clearRect(0, 0, W, H);
  for (const act of actsOf(film, p, f)) {
    c.save();
    for (const q of act.clips) {
      if (q.not) { const out = new Path2D(); out.rect(-20000, -20000, 40000, 40000); out.addPath(path(q.d)); c.setTransform(...q.m); c.clip(out, "evenodd"); }
      else { c.setTransform(...q.m); c.clip(path(q.d)); }
    }
    c.setTransform(...act.m);
    c.globalCompositeOperation = act.cut ? "destination-out" : "source-over";
    c.fillStyle = "#000";
    c.fill(path(act.d));
    c.restore();
  }
  return c.getImageData(0, 0, W, H).data;
};

/** The whole picture. Both plates are pulled as coverage and every pixel is mixed by the printer's equation from stock, ink a, ink b and the third colour. */
export const Print: React.FC<{ film: Film; f: number }> = ({ film, f }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!.getContext("2d", { willReadFrequently: true })!;
    const [P, A, B, C] = rgbs(film.look) as [number[], number[], number[], number[]];
    const a = pull(film, "a", f, plate(0)), b = pull(film, "b", f, plate(1)), img = c.createImageData(W, H), out = new Uint32Array(img.data.buffer);
    const solid = [P, A, B, C].map((q) => (255 << 24) | (q[2]! << 16) | (q[1]! << 8) | q[0]!);
    for (let i = 0, k = 3; i < out.length; i++, k += 4) {
      const u = a[k]!, v = b[k]!;
      if ((u === 0 || u === 255) && (v === 0 || v === 255)) { out[i] = solid[(u ? 1 : 0) + (v ? 2 : 0)]!; continue; }
      const x = u / 255, y = v / 255, p = (1 - x) * (1 - y), q = x * (1 - y), r = (1 - x) * y, s = x * y, m = (n: number) => Math.round(P[n]! * p + A[n]! * q + B[n]! * r + C[n]! * s);
      out[i] = (255 << 24) | (m(2) << 16) | (m(1) << 8) | m(0);
    }
    c.putImageData(img, 0, 0);
  }, [film, f]);
  return <AbsoluteFill style={{ background: film.look.paper }}><canvas ref={ref} width={W} height={H} style={{ width: W, height: H }} /></AbsoluteFill>;
};
