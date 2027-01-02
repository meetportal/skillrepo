import { CSSProperties, FC, ReactNode, useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { leave as leaving, soft } from "./ease";
import { blockAt, FH, FieldAt, fieldAt, Film, Form, formPath, FW, groundAt, inkOf, Look, Say, setSay, track } from "./film";
import { blur, coverage, looseLine, Mask, Masks } from "./raster";

export * from "./ease"; export * from "./film"; export * from "./raster"; export { addFace, inkWidth, layout, startX, stems, dots } from "./type"; export type { Line, Style } from "./type";

const masks = new Map<string, Mask>();
/** A form as shares of every pixel. Forms that rest are made once. */
const maskOf = (look: Look, q: Form): Mask => {
  const { x, y, rot = 0, soft: s = 0 } = q, key = JSON.stringify([q.word, q.size, q.align, q.font ?? look.font, q.wght ?? look.wght, q.track ?? look.track, q.disc, q.rect, q.round, q.path, q.s, x, y, rot, s]);
  const hit = masks.get(key); if (hit) return hit;
  const c = document.createElement("canvas"); c.width = FW; c.height = FH;
  const g = c.getContext("2d", { willReadFrequently: true })!; g.translate(x, y); g.rotate((rot * Math.PI) / 180); g.scale(q.s ?? 1, q.s ?? 1); g.fill(new Path2D(formPath(look, q).d));
  const px = g.getImageData(0, 0, FW, FH).data, a = new Float32Array(FW * FH); let y0 = FH, y1 = 0;
  for (let i = 0; i < a.length; i++) if (px[i * 4 + 3]) a[i] = px[i * 4 + 3]! / 255;
  if (s) blur(a, s);
  for (let r = 0; r < FH; r++) for (let k = r * FW, e = k + FW; k < e; k++) if (a[k]! > 0.002) { if (r < y0) y0 = r; y1 = r + 1; break; }
  const m = { a, x0: 0, x1: FW, y0, y1 };
  if (masks.size > 24) masks.delete(masks.keys().next().value!);
  masks.set(key, m); return m;
};
const masksOf = (look: Look, q: FieldAt): Masks => ({
  relief: q.relief.filter((r) => Math.abs(r.weight) > 1e-5).map((r) => ({ ...maskOf(look, r), weight: r.weight })), swell: q.swell.filter((r) => Math.abs(r.weight) > 1e-4).map((r) => ({ ...maskOf(look, r), weight: r.weight, to: r.to })),
  inside: q.inside && maskOf(look, q.inside), outside: q.outside && maskOf(look, q.outside),
});
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number];

/** All fields of a film, or some of them, on a transparent ground. The first in the list lies on top. */
export const Fields: FC<{ film: Film; f: number; only?: string[]; without?: string[]; style?: CSSProperties }> = ({ film, f, only, without, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  for (const id of [...(only ?? []), ...(without ?? [])]) if (!film.fields.some((q) => q.id === id)) throw new Error(`no field called "${id}"; there are ${film.fields.map((q) => q.id).join(" ")}`);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!, img = g.createImageData(FW, FH), px = img.data, n = FW * FH, free = new Float32Array(n).fill(1), sum = new Float32Array(n * 3), c = new Float32Array(n);
    // from the top down: every layer fills what the ones above have left open
    const lay = (ink: string) => { const [r, gr, b] = rgb(inkOf(film, ink)); for (let i = 0; i < n; i++) { const e = c[i]! * free[i]!; if (e > 0) { sum[i * 3] = sum[i * 3]! + r * e; sum[i * 3 + 1] = sum[i * 3 + 1]! + gr * e; sum[i * 3 + 2] = sum[i * 3 + 2]! + b * e; free[i] = free[i]! - e; } } };
    const all = film.fields.filter((q) => (!only || only.includes(q.id)) && !without?.includes(q.id)).map((q) => fieldAt(film, q, f)).filter((q) => q !== undefined);
    for (const q of all) for (const l of q.loose) { looseLine(q, l, c); lay(l.ink ?? q.ink); }
    for (const q of all) { coverage(q, masksOf(film.look, q), c); lay(q.ink); }
    for (let i = 0; i < n; i++) { const a = 1 - free[i]!; if (a > 0.0005) { px[i * 4] = sum[i * 3]! / a + 0.5; px[i * 4 + 1] = sum[i * 3 + 1]! / a + 0.5; px[i * 4 + 2] = sum[i * 3 + 2]! / a + 0.5; px[i * 4 + 3] = a * 255 + 0.5; } }
    g.putImageData(img, 0, 0);
  });
  return <canvas ref={ref} width={FW} height={FH} style={{ position: "absolute", inset: 0, width: FW, height: FH, ...style }} />;
};

const SLATS = 7;
/** One solid text. `lines`: it comes out of lines that get thicker, and goes the same way. */
const One: FC<{ film: Film; q: Say; f: number; n: number }> = ({ film, q, f, n }) => {
  const set = useMemo(() => setSay(film, q), [film, q]), end = q.out ?? film.frames, how = q.how ?? "lines", go = q.leave ?? how, len = q.len ?? (how === "rise" ? 12 : 10), off = go === "cut" ? 0 : 7;
  if (f < q.in || f >= end) return null;
  const s = track(q.keys, "s", 1, f), x = track(q.keys, "x", q.x, f), y = track(q.keys, "y", q.y, f), ink = inkOf(film, q.ink ?? film.look.type);
  let count = -1;
  return <g transform={`translate(${x} ${y}) scale(${s}) translate(${-q.x} ${-q.y})`} fill={ink}>
    {set.map((l, i) => {
      const text = [...l.text]; let word = -1; const starts = text.map((ch, k) => { if (ch !== " " && (k === 0 || text[k - 1] === " ")) { count++; word = count; } return word; });
      const groups = [...new Set(starts.filter((_, k) => text[k] !== " "))];
      return groups.map((w) => {
        const at = q.words ? q.words[w] ?? q.in : q.in; if (f < at) return null;
        const a = how === "cut" ? 1 : soft(f + 1, at, len), b = go === "cut" ? 0 : leaving(f, end - off, off), top = l.y + l.line.top, high = l.line.bottom - l.line.top, step = high / SLATS, id = `s${n}-${i}-${w}`;
        const open = (how === "lines" ? a : 1) * (go === "lines" ? 1 - b : 1), dy = (how === "rise" ? (1 - a) * high * 1.08 : 0) - (go === "rise" ? b * high * 1.08 : 0);
        const d = l.line.glyphs.filter((g) => starts[g.i] === w).map((g) => <path key={g.i} d={g.d} transform={`translate(${l.x + g.x} ${l.y})`} />);
        return <g key={id}>{(open < 0.999 || Math.abs(dy) > 0.05) && <clipPath id={id}>{open < 0.999 ? Array.from({ length: SLATS }, (_, k) => <rect key={k} x={0} y={top + k * step + (step * (1 - open)) / 2} width={FW} height={Math.max(0, step * open)} />) : <rect x={-FW} y={top - 2} width={3 * FW} height={high + 4} />}</clipPath>}
          <g clipPath={open < 0.999 || Math.abs(dy) > 0.05 ? `url(#${id})` : undefined}><g transform={`translate(0 ${dy})`}>{d}</g></g></g>;
      });
    })}
  </g>;
};
export const Says: FC<{ film: Film; f: number; only?: string[] }> = ({ film, f, only }) => <svg viewBox={`0 0 ${FW} ${FH}`} width={FW} height={FH} style={{ position: "absolute", inset: 0 }}>{(film.says ?? []).map((q, i) => (!only || only.includes(q.say)) && <One key={i} n={i} film={film} q={q} f={f} />)}</svg>;
export const Blocks: FC<{ film: Film; f: number; over?: boolean }> = ({ film, f, over = false }) => <svg viewBox={`0 0 ${FW} ${FH}`} width={FW} height={FH} style={{ position: "absolute", inset: 0 }}>{(film.blocks ?? []).filter((b) => !!b.over === over).map((b) => { const v = blockAt(film, b, f); return v && <rect key={b.id} x={v.box[0]} y={v.box[1]} width={Math.max(0, v.box[2])} height={Math.max(0, v.box[3])} rx={v.round} fill={v.ink} />; })}</svg>;
/** The whole film: ground, blocks, lines, blocks that lie over them, words. */
export const LineFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => <AbsoluteFill style={{ background: groundAt(film, f) }}><Blocks film={film} f={f} /><Fields film={film} f={f} /><Blocks film={film} f={f} over /><Says film={film} f={f} />{children}</AbsoluteFill>;

