import { FC, Fragment, ReactNode, useId } from "react";
import { AbsoluteFill } from "remotion";
import { CURVES, chance, clamp, mix, soft } from "./ease";
import { Block, Film, Glyph, Say, Solved, alongAt, blockOf, byeOf, colorOf, gapsOf, groundAt, hear, hereAt, lineAt, lineOf, ready, scaleOf, whoOf, yAt } from "./film";
import { N } from "./forms";
import { spansAt } from "./columns";
import { stopOf } from "./type";

export * from "./ease";
export * from "./forms";
export * from "./film";
export { addFace, layout, startX, stopOf } from "./type";

const n1 = (v: number) => v.toFixed(2);
type XY = { x: number; y: number };
/** Smooth path through points that are close together. */
const trace = (p: XY[], start = "M") => p.map((q, i) => `${i ? "L" : start}${n1(q.x)} ${n1(q.y)}`).join("");

export const Scene: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => (
  <AbsoluteFill style={{ background: groundAt(film, f) }}><svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>{children ?? <Everything film={film} f={f} />}</svg></AbsoluteFill>
);
/** Fields, then lines, then words: the usual order. Put the parts yourself for another. */
export const Everything: FC<{ film: Film; f: number }> = ({ film, f }) => <>{Object.keys(film.lines).map((n) => <Field key={n} film={film} f={f} name={n} />)}{Object.keys(film.lines).map((n) => <VoiceLine key={n} film={film} f={f} name={n} />)}<Says film={film} f={f} /></>;

/** The flat field under a line (inside it, when it is a ring). While a line curls up, the field below sinks away and the form fills up from its bottom. */
export const Field: FC<{ film: Film; f: number; name: string }> = ({ film, f, name }) => {
  const l = lineAt(film, name, f); if (!l.field || l.fieldOp < 0.004) return null;
  const sunk = l.form.floor, a = l.pts[0]!, b = l.pts[N - 1]!, low = (1 - sunk) * 1500, ys = l.pts.map((p) => p.y), bot = Math.max(...ys), top = Math.min(...ys), full = soft(1 - sunk, 0.3, 0.7), id = `f${name}${f}`;
  return <g opacity={l.fieldOp} fill={l.field}>{sunk < 1 && full > 0 ? <><clipPath id={id}><rect x={-600} width={2300} y={n1(bot - (bot - top) * full)} height={2000} /></clipPath><path d={`${trace(l.pts)}Z`} clipPath={full < 1 ? `url(#${id})` : undefined} /></> : null}{sunk > 0.004 ? <path d={sunk < 1 ? `M-60 ${n1(bot - 2 + low)}H1140V2100H-60Z` : `${trace(l.pts)}L${n1(b.x)} 2100L${n1(a.x)} 2100Z`} /> : null}</g>;
};

/** Draws `air` above a line and `sea` in the field under it. */
const Shore: FC<{ film: Film; f: number; line: string; air: ReactNode; sea: ReactNode }> = ({ film, f, line, air, sea }) => {
  const id = useId().replace(/[^a-z0-9]/gi, ""), p = lineAt(film, line, f).pts, a = p[0]!, b = p[N - 1]!, side = (y: number) => `${trace(p)}L${n1(b.x)} ${y}L${n1(a.x)} ${y}Z`;
  return <><clipPath id={`${id}a`}><path d={side(-900)} /></clipPath><clipPath id={`${id}s`}><path d={side(2800)} /></clipPath><g clipPath={`url(#${id}a)`}>{air}</g><g clipPath={`url(#${id}s)`}>{sea}</g></>;
};

/** One voice: a line, a row of bars, or anything between, on any form. */
export const VoiceLine: FC<{ film: Film; f: number; name: string }> = (p) => {
  const u = p.film.lines[p.name]!.under;
  return u ? <Shore film={p.film} f={p.f} line={u.line} air={<OneLine {...p} />} sea={<OneLine {...p} tone={colorOf(p.film.look, u.color)} />} /> : <OneLine {...p} />;
};
const OneLine: FC<{ film: Film; f: number; name: string; tone?: string }> = ({ film, f, name, tone }) => {
  const at = lineAt(film, name, f), l = tone ? { ...at, color: tone } : at, def = film.lines[name]!; if (l.op < 0.004 || l.w < 0.05) return null;
  // a line that floods the frame is ground: it does not open for words
  const gaps = l.up + l.down > 1 ? [] : gapsOf(film, name, f), a = Math.max(0, Math.round(l.from * (N - 1))), b = Math.min(N - 1, Math.round(l.to * (N - 1)));
  if (b - a < 1) return null;
  const cut = (x: number, y: number) => gaps.some(([x0, x1, y0, y1]) => x > x0 && x < x1 && y > y0 && y < y1);
  if (l.bars > 0.004) {
    const pitch = def.pitch ?? 22, wide = def.bar ?? 10, count = Math.max(2, Math.round(l.length / pitch)), step = l.length / count, out: ReactNode[] = [];
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count; if (u < l.from || u > l.to) continue;
      const p = l.pts[Math.round(u * (N - 1))]!; if (cut(p.x, p.y)) continue;
      const w = mix(step + 0.8, wide, l.bars), tall = p.h * l.amp * 1.5 * (0.82 + 0.18 * chance(i, 3)) * l.bars, h = Math.max(mix(l.w, wide, l.bars), l.w * (1 - l.bars) + tall), ang = (Math.atan2(p.nx, -p.ny) * 180) / Math.PI;
      out.push(<rect key={i} x={n1(-w / 2)} y={n1(def.grow === "up" ? -h + l.w / 2 : def.grow === "down" ? -l.w / 2 : -h / 2)} width={n1(w)} height={n1(h)} rx={n1(Math.min(w, h) / 2 * l.bars)} transform={`translate(${n1(p.x)} ${n1(p.y)}) rotate(${n1(ang)})`} />);
    }
    return <g fill={l.color} opacity={l.op}>{out}</g>;
  }
  // pieces between the openings
  const runs: number[][] = [[]];
  for (let i = a; i <= b; i++) if (cut(l.pts[i]!.x, l.pts[i]!.y)) { if (runs[runs.length - 1]!.length) runs.push([]); } else runs[runs.length - 1]!.push(i);
  const edge = (i: number, other: number) => { const p = l.pts[i]!, q = l.pts[other]!; const g = gaps.find(([x0, x1, y0, y1]) => q.x > x0 && q.x < x1 && q.y > y0 && q.y < y1); if (!g || Math.abs(q.x - p.x) < 1e-3) return p; const x = q.x > p.x ? g[0] : g[1], t = clamp((x - p.x) / (q.x - p.x)); return { ...p, x, y: mix(p.y, q.y, t) }; };
  const pieces = runs.filter((r) => r.length).map((r) => { const pts: Solved["pts"] = r.map((i) => l.pts[i]!), i0 = r[0]!, i1 = r[r.length - 1]!; if (i0 > a) pts.unshift(edge(i0, i0 - 1)); if (i1 < b) pts.push(edge(i1, i1 + 1)); return pts; });
  const solid = l.swell > 0.05 || l.up > 0.05 || l.down > 0.05, whole = l.form.closed && a === 0 && b === N - 1 && pieces.length === 1 && !gaps.length;
  return <g opacity={l.op}>{pieces.map((p, k) => {
    if (!solid) return p.length < 2 ? null : <path key={k} d={trace(p) + (whole ? "Z" : "")} fill="none" stroke={l.color} strokeWidth={n1(l.w)} strokeLinecap="round" strokeLinejoin="round" />;
    const side = (s: 1 | -1) => p.map((q, i) => { const ends = whole ? 1 : Math.sqrt(clamp(Math.min(q.s - p[0]!.s, p[p.length - 1]!.s - q.s) / 60 + 0.02)), h = l.w / 2 + l.swell * q.h * ends + (s > 0 ? l.up : l.down) * (l.lens > 0 ? mix(1, Math.exp(-Math.pow((q.s - l.mouth * l.length) / 380, 2)), l.lens) : 1); return { x: q.x + s * q.nx * h, y: q.y + s * q.ny * h }; });
    return <g key={k}><path d={trace(side(1)) + trace(side(-1).reverse(), whole ? "M" : "L") + "Z"} fill={l.color} fillRule="evenodd" />{!whole && l.w > 3 && l.up < 1 && l.down < 1 ? <path d={trace([p[0]!, p[0]!]) + trace([p[p.length - 1]!, p[p.length - 1]!])} stroke={l.color} strokeWidth={n1(l.w)} strokeLinecap="round" /> : null}</g>;
  })}</g>;
};

const Letters: FC<{ b: Block; at?: (g: Glyph) => string | null }> = ({ b, at }) => <g fill={b.color}>{b.glyphs.map((g, i) => { const t = at ? at(g) : `translate(${n1(g.gx)} ${n1(g.gy)})`; return t === null ? null : <path key={i} d={g.d} transform={`${t} scale(${scaleOf(b).toFixed(5)})`} />; })}</g>;

/** The voice's bars settle into the letters: every upright strip of the word starts as a piece of the line and stretches to the ink it covers. */
const Bars: FC<{ film: Film; f: number; s: Say; b: Block }> = ({ film, f, s, b }) => {
  const l = lineAt(film, lineOf(film, s), f), k = scaleOf(b), [x0, , x1] = b.box, leaving = f >= s.out - byeOf(s);
  const heardNow = hear(film.voice, whoOf(film, lineOf(film, s)), "loud", f), count = Math.max(8, Math.round((x1 - x0) / clamp(b.size / 17, 7, 13))), step = (x1 - x0) / count, out: ReactNode[] = [];
  const order = (x: number) => clamp((x - x0) / (x1 - x0));
  if (b.glyphs.every((g) => hereAt(s, f, g.word, leaving ? 0 : order(g.gx) * 5) > 0.9985)) return <Letters b={b} />;
  const rows = [...new Set(b.glyphs.map((g) => g.gy))];
  rows.forEach((gy, row) => {
    const mine = b.glyphs.filter((g) => g.gy === gy);
    for (let i = 0; i < count; i++) {
      const x = x0 + (i + 0.5) * step, g = mine.find((q) => x >= q.gx + (q.x0 - q.x) * k && x <= q.gx + (q.x1 - q.x) * k) ?? null;
      const close = g ?? mine.reduce((m, q) => (Math.abs(q.gx + (q.adv * k) / 2 - x) < Math.abs(m.gx + (m.adv * k) / 2 - x) ? q : m)), spread = s.starts ? 3 * chance(i, 5) : order(x) * 5, q = hereAt(s, f, close.word, leaving ? 0 : spread);
      if (rows.length > 1 && q <= 0 && row) continue;
      const mid = yAt(l, x), wake = Math.sin(Math.PI * clamp(q)) * (leaving ? 0 : 1), thick = l.w + heardNow * b.size * 0.5 * wake * (0.4 + 0.6 * chance(i, 9)), spans = g ? spansAt(g, (x - g.gx) / k) : [], total = spans.reduce((v, [a, c]) => v + c - a, 0) * k;
      const w = q <= 0 ? step + 0.6 : mix(step * 0.6, step + 0.6, clamp((q - 0.86) / 0.14)) , fat = q <= 0 ? w : mix(step + 0.6, w, clamp(q / 0.2));
      if (!spans.length) { const h = thick * (1 - clamp(q * 1.6)); if (h > 0.3 && !(row > 0)) out.push(<rect key={`${row}-${i}`} x={n1(x - fat / 2)} y={n1(mid - h / 2)} width={n1(fat)} height={n1(h)} />); continue; }
      let y = mid - thick / 2;
      spans.forEach(([a, c], j) => { const h0 = (thick * (c - a) * k) / total, top = mix(y, gy + a * k, q), bot = mix(y + h0, gy + c * k, q); y += h0; if (bot - top > 0.2) out.push(<rect key={`${row}-${i}-${j}`} x={n1(x - fat / 2)} y={n1(top)} width={n1(fat)} height={n1(bot - top)} rx={n1((fat / 2) * clamp((step * 1.02 - fat) / (step * 0.4)))} />); });
    }
  });
  // the true outline comes through as the strips close, so that nothing jumps when they are whole
  const done = clamp((hereAt(s, f, 0, leaving ? 0 : 5) - 0.97) / 0.0285);
  return <><g fill={b.color} opacity={1}>{out}</g>{done > 0 && !s.starts ? <g opacity={done}><Letters b={b} /></g> : null}</>;
};

/** Transform of a letter that rides: its height and half its slope come from the line under it, until `calm` has passed. */
const rideAt = (film: Film, s: Say, f: number, b: Block) => {
  const l = lineAt(film, lineOf(film, s), f), k = scaleOf(b), c = s.calm ? 1 - soft(f, s.calm[0], s.calm[1]) : 1, off = s.off ?? 26;
  const h = (x: number) => { let v = 0, base = 0, w = 0; for (const p of l.pts) { const q = Math.exp(-Math.pow((p.bx - x) / (b.size * 0.85), 2)); v += (p.y - p.by) * q; base += p.by * q; w += q; } return w < 1e-9 ? null : { v: v / w, base: base / w }; };
  return (g: Glyph) => { const mid = g.gx + (g.adv * k) / 2, a = h(mid - 14), z = h(mid + 14), m = h(mid); if (!a || !z || !m) return null; const turn = Math.atan2(z.v - a.v, 28) * c * 0.6, y = mix(g.gy, m.base - off - l.w / 2 + (g.gy - b.y), c) + m.v * c; return `translate(${n1(mid)} ${n1(y)}) rotate(${n1((turn * 180) / Math.PI)}) translate(${n1((-g.adv * k) / 2)} 0)`; };
};

/** One text. */
export const Words: FC<{ film: Film; f: number; s: Say }> = ({ film, f, s }) => s.under ? <Shore film={film} f={f} line={s.under.line} air={<OneText film={film} f={f} s={s} />} sea={<OneText film={film} f={f} s={s} tone={colorOf(film.look, s.under.color)} />} /> : <OneText film={film} f={f} s={s} />;
const OneText: FC<{ film: Film; f: number; s: Say; tone?: string }> = ({ film, f, s, tone }) => {
  const id = useId().replace(/[^a-z0-9]/gi, ""); if (f < s.in || f >= s.out) return null;
  const block = blockOf(film, s, f), b = tone ? { ...block, color: tone } : block, how = s.how ?? "cut", k = scaleOf(b);
  if (s.bye === "down" && f >= s.out - byeOf(s) && how !== "along") {
    const t = 1 - hereAt({ ...s, starts: undefined, in: -999 }, f), rows = [...new Set(b.glyphs.map((g) => g.gy))];
    return <>{rows.map((y, i) => <g key={i}><clipPath id={`${id}${i}`}><rect x={-100} y={n1(y - b.size)} width={1300} height={n1(b.size * 1.24)} /></clipPath><g clipPath={`url(#${id}${i})`}><g transform={`translate(0 ${n1(t * b.size * 1.25)})`}><Letters b={b} at={(g) => (g.gy === y ? `translate(${n1(g.gx)} ${n1(g.gy)})` : null)} /></g></g></g>)}</>;
  }
  // every word that is not made of the line goes back into it the same way: down into it from above, up into it from below
  if (byeOf(s) && f >= s.out - byeOf(s) && (how === "spoken" || how === "ride" || how === "rise")) {
    const l = lineAt(film, lineOf(film, s), f), mid = yAt(l, (b.box[0] + b.box[2]) / 2), above = (b.box[1] + b.box[3]) / 2 < mid, t = 1 - hereAt({ ...s, starts: undefined, in: -999 }, f), near = l.pts.filter((p) => p.x > b.box[0] && p.x < b.box[2]).map((p) => p.y), go = above ? Math.max(mid, ...near) - b.box[1] + 40 : Math.min(mid, ...near) - b.box[3] - 40, end = above ? -400 : 2400;
    const ride = rideAt(film, s, f, b);
    return <><clipPath id={id}><path d={`${trace(l.pts)}L${n1(l.pts[N - 1]!.x)} ${end}L${n1(l.pts[0]!.x)} ${end}Z`} /></clipPath><g clipPath={`url(#${id})`}><g transform={`translate(0 ${n1(go * t)})`}><Letters b={b} at={how === "ride" ? ride : undefined} /></g></g></>;
  }
  const lift = (g: Glyph) => { if (!s.hop) return 0; const l = lineAt(film, lineOf(film, s), f), x0 = g.gx + (g.x0 - g.x) * k, x1 = g.gx + (g.x1 - g.x) * k; let v = 0; for (const p of l.pts) if (p.bx > x0 && p.bx < x1) v = Math.min(v, p.ny * p.rip); return v * s.hop; };
  if (how === "bars") return <Bars film={film} f={f} s={s} b={b} />;
  if (how === "cut") return <Letters b={b} at={(g) => (hereAt(s, f, g.word) > 0 ? `translate(${n1(g.gx)} ${n1(g.gy + lift(g))})` : null)} />;
  if (how === "spoken") return <>{b.glyphs.map((g, i) => { const q = hereAt(s, f, g.word); return q <= 0 ? null : <path key={i} d={g.d} fill={b.color} opacity={clamp(q * 2)} transform={`translate(${n1(g.gx)} ${n1(g.gy + (1 - q) * b.size * 0.16 + lift(g))}) scale(${k.toFixed(5)})`} />; })}</>;
  if (how === "inline") {
    const g = gapsOf(film, lineOf(film, s), f)[0], t = hereAt(s, f), mid = (b.box[0] + b.box[2]) / 2, w = ((b.box[2] - b.box[0]) / 2 + 2) * t;
    if (!g && !s.keep && t < 0.004) return null;
    return <><clipPath id={id}><rect x={n1(mid - w)} y={b.box[1] - 50} width={n1(2 * w)} height={b.box[3] - b.box[1] + 100} /></clipPath><g clipPath={`url(#${id})`}><Letters b={b} /></g></>;
  }
  const l = lineAt(film, lineOf(film, s), f);
  if (how === "rise") {
    const rows = [...new Set(b.glyphs.map((g) => g.gy))], order = b.glyphs.map((g) => rows.indexOf(g.gy) * 2 + (g.gx - b.box[0]) / Math.max(200, b.box[2] - b.box[0]) * 4);
    return <><clipPath id={id}><path d={`${trace(l.pts)}L${n1(l.pts[N - 1]!.x)} -400L${n1(l.pts[0]!.x)} -400Z`} /></clipPath><g clipPath={`url(#${id})`} fill={b.color}>{b.glyphs.map((g, i) => { const q = hereAt(s, f, g.word, s.starts ? 0 : order[i]), deep = l.pts[N >> 1]!.by - b.box[1] + 30; return q <= 0 ? null : <path key={i} d={g.d} transform={`translate(${n1(g.gx)} ${n1(g.gy + (1 - q) * deep + lift(g))}) scale(${k.toFixed(5)})`} />; })}</g></>;
  }
  if (how === "ride") return <g fill={b.color}>{b.glyphs.map((g, i) => { const q = hereAt(s, f, g.word), t = q > 0 ? rideAt(film, s, f, b)(g) : null; return t && <path key={i} d={g.d} opacity={clamp(q * 2)} transform={`${t} scale(${k.toFixed(5)})`} />; })}</g>;
  // along: the baseline is the line itself
  const on = alongAt(film, s, f, b);
  return <g fill={b.color}>{b.glyphs.map((g, i) => { const q = hereAt(s, f, g.word), p = on[i]; return q <= 0 || !p ? null : <path key={i} d={g.d} opacity={clamp(q * 2)} transform={`translate(${n1(p.x)} ${n1(p.y)}) rotate(${n1((p.a * 180) / Math.PI)}) translate(${n1((-g.adv * k) / 2)} 0) scale(${k.toFixed(5)})`} />; })}</g>;
};

/** The full stop of a text falls on a line. Leave the stop out of the say; give the ripple of the line at `at + len`. */
export const Stop: FC<{ film: Film; f: number; of: Say; at: number; len?: number }> = ({ film, f, of, at, len = 9 }) => {
  if (f < of.in || f >= at + len) return null;
  const p = stopOf(of.say, { size: of.size, font: of.font ?? film.look.font, wght: of.wght ?? film.look.wght ?? 650, track: of.track ?? film.look.track ?? (of.size > 110 ? -0.03 : -0.015) }, of.x, of.y, of.align ?? "c"), l = lineAt(film, lineOf(film, of), f), q = hereAt({ ...of, out: 1e6 }, f);
  return <circle cx={n1(p.x)} cy={n1(mix(p.y + (1 - q) * of.size * 0.16, yAt(l, p.x) - l.w / 2 - p.r * 0.4, CURVES.fall(f, at, len)))} r={n1(p.r)} fill={colorOf(film.look, of.color)} />;
};

export const Says: FC<{ film: Film; f: number; only?: (s: Say) => boolean }> = ({ film, f, only }) => <>{ready(film).says.filter((s) => !only || only(s)).map((s, i) => <Fragment key={i}><Words film={film} f={f} s={s} /></Fragment>)}</>;
