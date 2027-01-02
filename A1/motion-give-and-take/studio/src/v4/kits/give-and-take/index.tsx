import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Film, H, Text, W, allWords, blockOf, colour, covered, floodAt, groundAt, inkOn, rowShown, stateOf, textAt, toneOf, viewAt, wordAt } from "./film";

export * from "./ease";
export * from "./film";
export * from "./row";
export * from "./type";

const CPU = { willReadFrequently: true } as const;
const paths = new Map<string, Path2D>();
const path = (d: string) => { let p = paths.get(d); if (!p) { if (paths.size > 800) paths.clear(); paths.set(d, (p = new Path2D(d))); } return p; };
type Seen = { name: string; x: number; y: number; r: number; fill: string };

const disc = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };

const paint = (c: CanvasRenderingContext2D, film: Film, f: number) => {
  const ground = groundAt(film, f), flood = floodAt(film, f), v = viewAt(film, f), words = allWords(film);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = ground; c.fillRect(0, 0, W, H);
  c.setTransform(v.z, 0, 0, v.z, W / 2 - v.x * v.z, H / 2 - v.y * v.z);
  const text = (t: Text, seen: Seen[]) => {
    for (const p of textAt(film, t, f)) {
      const put = (fill: string) => { c.fillStyle = fill; for (const g of p.line.glyphs) { c.save(); c.translate(p.x + g.x, p.y + p.dy); c.fill(path(g.d)); c.restore(); } };
      c.save();
      if (p.clip) { c.beginPath(); c.rect(-4000, p.clip[0], (p.right ?? 5000) + 4001, p.clip[1] - p.clip[0]); c.clip(); }
      // outside the circles in its own ink, inside each circle in the ink of that circle
      const under = t.behind ? [] : seen.filter((s) => s.r > 1);
      c.save();
      for (const s of under) { c.beginPath(); c.rect(-9000, -9000, 20000, 20000); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.clip("evenodd"); }
      put(colour(film, t.tone ?? "ink", f));
      c.restore();
      for (const s of under) { c.save(); disc(c, s.x, s.y, s.r); c.clip(); put(inkOn(film, s.name, f)); c.restore(); }
      c.restore();
    }
  };
  const start = (t: Text) => (t.beats ? Math.min(...t.beats) : t.at);
  // what belongs to one side of a changing ground: 0 everything, 1 lies under the disc, 2 lies over it
  const layer = (side: 0 | 1 | 2) => {
    const on = (from: number, own = false) => !covered(film, from, f) && (side === 0 || !flood || (flood.key.back ? (from >= flood.key.at) === (side === 1) || (own && side === 2) : own ? side === 2 : (from < flood.key.at) === (side === 1)));
    const rows = film.rows.filter((r) => rowShown(film, r, f) && on(r.show?.[0] ?? 0)), texts = film.texts ?? [];
    for (const t of texts) if (t.behind && on(start(t))) text(t, []);
    const seen: Seen[] = [];
    for (const r of rows) {
      const s = stateOf(film, r.id, f);
      if (r.line) { const a = (s.angle * Math.PI) / 180; c.strokeStyle = colour(film, r.line.tone, f); c.lineWidth = r.line.width ?? 4; c.beginPath(); c.moveTo(s.x - 3000 * Math.cos(a), s.y - 3000 * Math.sin(a)); c.lineTo(s.x + 3000 * Math.cos(a), s.y + 3000 * Math.sin(a)); c.stroke(); }
      for (const p of s.spots) { if (p.r < 0.05) continue; const name = `${r.id}.${p.id}`, fill = toneOf(film, name, f); seen.push({ name, x: p.x, y: p.y, r: p.r, fill }); if (fill === ground && !r.line && !r.in) continue; c.fillStyle = fill; disc(c, p.x, p.y, p.r); c.fill(); }
    }
    for (const w of words) {
      const own = flood?.key.of === w.in, row = film.rows.find((r) => r.id === w.in.split(".")[0])!;
      if (!rowShown(film, row, f) && !own) continue;
      const grown = (film.flood ?? []).some((k) => !k.back && k.of === w.in && w.at < k.at && f >= k.at + (k.len ?? 16));   // its circle is the ground now: the word stays until its own out
      if (!grown && !on(own ? w.at : Math.max(w.at, row.show?.[0] ?? 0), own)) continue;
      const q = wordAt(film, w, f); if (!q) continue;
      const b = blockOf(film, w);
      c.save(); disc(c, q.spot.x, q.spot.y, grown ? 4000 : own && flood ? flood.r : q.spot.r); c.clip();
      c.fillStyle = w.tone ? colour(film, w.tone, f) : inkOn(film, w.in, f);
      c.translate(q.x, q.y); c.scale(q.k, q.k);
      for (const { line, x, y } of b.lines) for (const g of line.glyphs) { c.save(); c.translate(x + g.x, y); c.fill(path(g.d)); c.restore(); }
      c.restore();
    }
    for (const t of texts) if (!t.behind && on(start(t))) text(t, seen);
  };
  if (!flood) return layer(0);
  layer(1);
  c.fillStyle = flood.fill; disc(c, flood.x, flood.y, flood.r); c.fill();
  layer(2);
};

/** The whole picture, on one canvas: outlines only, so that a word that grows by a hundredth of a pixel does not tremble. */
export const Row: React.FC<{ film: Film; f: number }> = ({ film, f }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => paint(ref.current!.getContext("2d", CPU) as CanvasRenderingContext2D, film, f), [film, f]);
  return <AbsoluteFill style={{ background: groundAt(film, f) }}><canvas ref={ref} width={W} height={H} style={{ width: W, height: H }} /></AbsoluteFill>;
};
