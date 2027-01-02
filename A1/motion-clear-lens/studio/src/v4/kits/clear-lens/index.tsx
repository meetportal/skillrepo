import { useLayoutEffect, useRef, type FC, type ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { clamp, lin, mix, tint } from "./ease";
import { cameraAt, lensesAt, pagesOf, papersAt, places, rowAt, within, wordBox, type Film, type Lens, type Piece, type Row, type Word } from "./film";
import { band, bend, edgeAt, sees } from "./optics";
import type { Form } from "./type";
export * from "./film";
export { addFace, fit, layout } from "./type";

type Ctx = CanvasRenderingContext2D;
const plates = new Map<string, Path2D>();
/** The plain outline of a form, kept for all frames. */
const plate = (p: Form, step: number) => {
  const k = Math.max(-4, Math.floor(Math.log2(step))), key = p.key + "|" + k, hit = plates.get(key); if (hit) return hit;
  const d = new Path2D();
  for (const r of p.rings(2 ** k)) { d.moveTo(r[0]!, r[1]!); for (let i = 2; i < r.length; i += 2) d.lineTo(r[i]!, r[i + 1]!); d.closePath(); }
  plates.set(key, d); return d;
};
const bar = (x0: number, x1: number, y: number, h: number): Form => { const n = Math.max(2, Math.ceil((x1 - x0) / 3)), a: number[] = []; for (let i = 0; i <= n; i++) a.push(mix(x0, x1, i / n), y); for (let i = n; i >= 0; i--) a.push(mix(x0, x1, i / n), y + h); const ring = Float64Array.from(a); return { key: `bar${x0}|${x1}|${y}|${h}`, x0, x1, y0: y, y1: y + h, rings: () => [ring] }; };

/** Colour and lines of every word at a frame, in the lens or on the page. */
const looks = (film: Film, page: string, f: number, where: "lens" | "page", paper: string) => {
  const name = (c: string) => (film.look as unknown as Record<string, string>)[c] ?? c, over = new Map<Word, { ink: string; t: number }[]>(), bars = new Map<Row, { form: Form; ink: string }[]>();
  for (const w of film.words ?? []) {
    if ((w.page ?? "main") !== page || (w.only && w.only !== where)) continue;
    const t = w.at === undefined ? 1 : lin(f, w.at, w.at + (w.len ?? 8)), gone = w.out === undefined ? 0 : lin(f, w.out, w.out + (w.len ?? 8)), v = t * (1 - gone); if (v <= 0) continue;
    for (const p of w.all ? places(film, w.on, page) : [wordBox(film, w.on, page, f)]) {
      if (w.line) { const a = "x0" in p && w.all ? p.x0 : Math.min(...p.words.map((q) => q.x0)), b = w.all ? p.x1 : Math.max(...p.words.map((q) => q.x1)), s = p.row.size; bars.set(p.row, [...(bars.get(p.row) ?? []), { form: bar(a, a + (b - a) * v, w.line === "under" ? s * 0.16 : -p.row.xh * 0.62, s * 0.075), ink: name(w.ink ?? "accent") }]); }
      else for (const q of p.words) over.set(q, [...(over.get(q) ?? []), { ink: name(w.ink ?? "accent"), t: v }]);
    }
  }
  return {
    bars: (r: Row) => bars.get(r) ?? [],
    ink: (r: Row, w: Word, p: Piece) => {
      let c = name(r.block.ink ?? "ink"); const body = within(w, p), own = body ? over.get(w) : undefined;
      for (const o of own ?? []) c = tint(c, o.ink, o.t);
      for (const d of r.block.dim ?? []) { if (d.only && d.only !== where) continue; if (d.but && body && places(film, d.but, page).some((q) => q.words.includes(w))) continue; c = tint(c, paper, clamp(d.to) * lin(f, d.at, d.at + (d.len ?? 10))); }
      return c;
    },
  };
};

const drawPage = (c: Ctx, film: Film, page: string, f: number, paper: string) => {
  const cam = cameraAt(film, f), look = looks(film, page, f, "page", paper), hx = 540 / cam.z, hy = 960 / cam.z;
  for (const r of pagesOf(film)[page] ?? []) {
    const at = rowAt(r, f); if (!at.on || Math.abs(at.y - cam.y) > hy + r.size * 1.5) continue;
    const put = (x: number, form: Form, ink: string) => { c.setTransform(cam.z, 0, 0, cam.z, 540 + (at.x + x - cam.x) * cam.z, 960 + (at.y - cam.y) * cam.z); c.fillStyle = ink; c.fill(plate(form, 1.5 / cam.z)); };
    for (const w of r.words) {
      if (at.x + w.x1 < cam.x - hx || at.x + w.x0 > cam.x + hx) continue;
      for (const p of w.pieces) put(p.px, p, look.ink(r, w, p));
    }
    for (const b of look.bars(r)) put(0, b.form, b.ink);
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
};

const outline = (l: Lens, grow = 0) => {
  const p = new Path2D(), g = { ...l, w: Math.max(1, l.w + grow * 2), h: Math.max(1, l.h + grow * 2) }, a = g.w / 2, b = g.h / 2, [q, s, t, u] = g.r.map((v) => (v * Math.min(g.w, g.h)) / 2) as [number, number, number, number];
  p.moveTo(-a + q, -b); p.lineTo(a - s, -b); p.arcTo(a, -b, a, -b + s, s); p.lineTo(a, b - t); p.arcTo(a, b, a - t, b, t); p.lineTo(-a + u, b); p.arcTo(-a, b, -a, b - u, u); p.lineTo(-a, -b + q); p.arcTo(-a, -b, -a + q, -b, q); p.closePath();
  return p;
};
/** A page through the glass: every point of every outline goes its own way. */
const drawThrough = (c: Ctx, film: Film, l: Lens, page: string, f: number, paper: string) => {
  const cam = cameraAt(film, f), z = cam.z, look = looks(film, page, f, "lens", paper), fringe = film.look.fringe ?? 0;
  const [vx, vy] = sees(l).map((v) => v! / z) as [number, number];
  const draw = (form: Form, ox: number, oy: number, ink: string) => {
    if (ox + form.x1 < l.px - vx || ox + form.x0 > l.px + vx || oy + form.y1 < l.py - vy || oy + form.y0 > l.py + vy) return;
    const rings = form.rings(3.2 / (z * l.m));
    const pass = (rim: number, style: string) => {
      const g = { ...l, rim }; let any = false; c.beginPath();
      for (const r of rings) {
        let on = false;
        for (let i = 0; i < r.length; i += 2) { const p = bend((ox + r[i]! - l.px) * z, (oy + r[i + 1]! - l.py) * z, g, 1.25); if (!p) continue; if (on) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); on = true; any = true; }
        if (on) c.closePath();
      }
      if (any) { c.fillStyle = style; c.fill(); }
    };
    if (!fringe) return pass(l.rim, ink);
    // light of three colours bends a little differently: three layers that multiply to the ink where they meet
    const I = [1, 3, 5].map((i) => parseInt(ink.slice(i, i + 2), 16)), P = [1, 3, 5].map((i) => parseInt(paper.slice(i, i + 2), 16));
    c.globalCompositeOperation = "multiply";
    [0, 1, 2].forEach((k) => { const v = [255, 255, 255]; v[k] = Math.round(255 * Math.min(1, I[k]! / Math.max(1, P[k]!))); pass(l.rim * (1 + (k - 1) * 0.1 * fringe), `rgb(${v})`); });
    c.globalCompositeOperation = "source-over";
  };
  for (const r of pagesOf(film)[page] ?? []) {
    const at = rowAt(r, f); if (!at.on || Math.abs(at.y - l.py) > vy + r.size * 1.5) continue;
    for (const w of r.words) { if (at.x + w.x1 < l.px - vx || at.x + w.x0 > l.px + vx) continue; for (const p of w.pieces) draw(p, at.x + p.px, at.y, look.ink(r, w, p)); }
    for (const q of look.bars(r)) draw(q.form, at.x, at.y, q.ink);
  }
};

const drawLens = (c: Ctx, film: Film, l: Lens, f: number, glass: string) => {
  const body = outline(l), rim = film.look.rim ?? "#3C5468", shadow = film.look.shadow ?? "#1E2A38", b = band(l), big = Math.max(l.w, l.h) > 2600 ? 0 : l.shade;
  c.save(); c.translate(l.sx, l.sy);
  // shadow: only beside the glass, short when it lies, long when it is held up
  if (big > 0) {
    c.save(); const all = new Path2D(); all.rect(-3000, -3000, 6000, 6000); all.addPath(body); c.clip(all, "evenodd");
    for (const [d, blur, a] of [[5 + 30 * l.lift, 14 + 46 * l.lift, 0.2 - 0.05 * l.lift], [2, 5, 0.16]] as const) { c.save(); c.filter = `blur(${blur}px)`; c.globalAlpha = a * big; c.fillStyle = shadow; c.translate(d * 0.55, d); c.fill(outline(l, -1)); c.restore(); }
    c.restore();
  }
  c.save(); c.clip(body); c.fillStyle = glass; c.fillRect(-l.w, -l.h, 2 * l.w, 2 * l.h);
  drawThrough(c, film, l, l.layer, f, glass);
  if (l.next && l.next.t > 0) { c.save(); c.clip(outline({ ...l, w: l.w * l.next.t, h: l.h * l.next.t })); c.fillStyle = glass; c.fillRect(-l.w, -l.h, 2 * l.w, 2 * l.h); drawThrough(c, film, l, l.next.layer, f, glass); c.restore(); }
  if (big > 0) {
    // the body of the glass: it darkens a little towards the lower rim and takes light from the upper left
    const gr = (a: string, d: string) => { const q = c.createLinearGradient(-l.w * 0.36, -l.h * 0.5, l.w * 0.36, l.h * 0.5); q.addColorStop(0, a); q.addColorStop(0.5, a.slice(0, 7) + "00"); q.addColorStop(0.5, d.slice(0, 7) + "00"); q.addColorStop(1, d); return q; };
    const wide = Math.min(44, b * 0.55);
    c.globalAlpha = big; c.filter = `blur(${wide * 0.42}px)`; c.lineWidth = wide; c.strokeStyle = gr("#FFFFFFD0", rim + "70"); c.stroke(body); c.filter = "none";
    c.lineWidth = 5; c.strokeStyle = rim + "66"; c.stroke(body);
    c.lineWidth = 2; c.strokeStyle = gr("#FFFFFFF0", "#FFFFFF80"); c.stroke(outline(l, -3.5));
  }
  c.restore(); c.restore();
};

const paint = (c: Ctx, film: Film, f: number, only?: "page" | "lens") => {
  const cam = cameraAt(film, f), { paper, glass } = papersAt(film, f);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1080, 1920);
  if (only !== "lens") { c.fillStyle = paper; c.fillRect(0, 0, 1080, 1920); drawPage(c, film, cam.page, f, paper); }
  if (only !== "page") for (const l of lensesAt(film, f)) drawLens(c, film, l, f, glass);
};
type Props = { film: Film; f: number; children?: ReactNode };
const Sheet: FC<Props & { only?: "page" | "lens" }> = ({ film, f, only, children }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current?.getContext("2d"); if (!c) throw new Error("no canvas"); paint(c, film, f, only); }, [film, f, only]);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: 1080, height: 1920 }} />{children}</AbsoluteFill>;
};
/** The whole film. Children lie above it. */
export const LensFilm: FC<Props> = (p) => <Sheet {...p} />;
/** Only the page, or only the lenses on clear ground: to lay something between them. */
export const LensPage: FC<Props> = (p) => <Sheet {...p} only="page" />;
export const Lenses: FC<Props> = (p) => <Sheet {...p} only="lens" />;
export { edgeAt };
