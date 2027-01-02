import { FC, ReactNode, useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Film, now } from "./film";

export * from "./film";
export * from "./type";
export * from "./ease";
export { FACES } from "./faces";

const W = 1080, H = 1920, paths = new Map<string, Path2D>();
const shape = (d: string) => { let p = paths.get(d); if (!p) paths.set(d, (p = new Path2D(d))); return p; };
type Job = (c: CanvasRenderingContext2D) => void;
let sheet: HTMLCanvasElement | undefined;

/** One picture, drawn on one canvas in one go: a page made of hundreds of elements sometimes loses a few of them in a browser. */
export const draw = (main: CanvasRenderingContext2D, film: Film, f: number) => {
  const s = now(film, f), [x, y] = s.v, z = s.zoom, look = film.look, marked = new Set(s.bands.flatMap((b) => b.on.split("+")));
  const levels = new Map<number, Job[]>(), put = (blur: number, job: Job) => { const k = Math.round((blur * z) / 0.6) * 0.6; levels.set(k, [...(levels.get(k) ?? []), job]); };
  const at = (c: CanvasRenderingContext2D, px: number, py: number, k: number) => c.setTransform(z * k, 0, 0, z * k, x + px * z, y + py * z);
  // letters are blurred by their own distance, so that a long line goes soft towards both ends
  for (const l of s.live) {
    const ink = l.p.name && marked.has(l.p.name) && look.onMark ? look.onMark : l.p.ink ?? s.ink, k = l.p.k * l.s;
    for (const g of l.p.glyphs.slice(0, l.shown)) {
      const gx = l.x + g.x * l.s; if (!g.d || Math.abs((gx + g.w / 2) * z + x - W / 2) > 620 + g.w * z || l.y * z + y < -260 || (l.y - l.p.asc) * z + y > 2000) continue;
      put(l.blur ? s.blurAt(gx + g.w / 2, l.y) : 0, (c) => { at(c, gx, l.y, k); c.globalAlpha = l.o; c.fillStyle = ink; c.fill(shape(g.d)); });
    }
  }
  for (const r of s.shapes) { const X = (r.x + r.dx) * s.push, Y = (r.y + r.dy) * s.push, w = r.w * s.push; put(r.blur, (c) => { at(c, X, Y, 1); c.globalAlpha = r.o; c.fillStyle = c.strokeStyle = r.ink ?? s.ink; c.beginPath(); if (r.ring) { c.lineWidth = 3; c.strokeRect(0, 0, w, r.h); } else { c.roundRect(0, 0, w, r.h, r.ring === false ? r.h / 2 : 0); c.fill(); } }); }
  main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; main.filter = "none"; main.fillStyle = s.paper; main.fillRect(0, 0, W, H);
  for (const b of s.bands) { at(main, 0, 0, 1); main.globalAlpha = 1; main.fillStyle = b.ink; main.fill(new Path2D(b.d)); }
  sheet ??= Object.assign(document.createElement("canvas"), { width: W + 120, height: H + 120 });
  const off = sheet.getContext("2d")!;
  for (const [k, jobs] of [...levels].filter(([q]) => q > 0).sort((a, b) => b[0] - a[0])) {
    off.setTransform(1, 0, 0, 1, 0, 0); off.clearRect(0, 0, W + 120, H + 120);
    const shift = { setTransform: (a: number, b: number, c: number, d: number, e: number, g: number) => off.setTransform(a, b, c, d, e + 60, g + 60) };
    const proxy = new Proxy(off, { get: (t, p) => (p === "setTransform" ? shift.setTransform : typeof t[p as "fill"] === "function" ? (t[p as "fill"] as () => void).bind(t) : t[p as "fill"]), set: (t, p, v) => { (t as unknown as Record<string, unknown>)[p as string] = v; return true; } });
    for (const j of jobs) j(proxy);
    main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; main.filter = `blur(${k.toFixed(1)}px)`; main.drawImage(sheet, -60, -60); main.filter = "none";
  }
  for (const j of levels.get(0) ?? []) j(main);
  main.globalAlpha = 1;
};

/** Draws the whole film. Children lie on top of it. */
export const MarkedFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { draw(ref.current!.getContext("2d", { alpha: false })!, film, f); }, [film, f]);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ position: "absolute", width: W, height: H }} />{children}</AbsoluteFill>;
};
