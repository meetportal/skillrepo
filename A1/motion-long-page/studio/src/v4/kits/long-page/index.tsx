import type { ReactNode } from "react";
import { clamp, soft } from "./ease";
import { camera, forms, lines, poses, travellers, type Film, type WordPose } from "./film";
import { signs } from "./type";
export * from "./ease";
export * from "./film";
export * from "./page";
export { addFace, faceOf } from "./type";

const wordNode = (p: WordPose, key: string) => {
  const w = p.word, tf = `translate(${p.x.toFixed(3)} ${p.y.toFixed(3)}) scale(${(w.upside ? -p.k : p.k).toFixed(5)})`;
  if (p.letters) {
    let n = 0;
    return (
      <g key={key} transform={tf} fill={p.color} opacity={p.alpha}>
        {w.pieces.flatMap((q, i) => signs(q.text, q.style).signs.map((s, j) => { const g = p.letters!.t - n++ * p.letters!.each; if (g < 0) return null; const e = soft(g / 7); return <path key={`${i}-${j}`} d={s.d} transform={`translate(${(q.dx + s.x + (1 - e) * w.size * 0.5).toFixed(3)} ${q.dy.toFixed(3)})`} opacity={clamp((g + 1) / 2)} />; }))}
      </g>
    );
  }
  const inside = w.pieces.map((q, i) => <g key={i} transform={`translate(${q.dx.toFixed(3)} ${q.dy.toFixed(3)})`}>{signs(q.text, q.style).signs.map((s, j) => <path key={j} d={s.d} transform={`translate(${s.x.toFixed(3)} 0)`} />)}</g>);
  if (p.rise !== undefined && p.rise !== 1) {
    const up = -w.size * 0.95, h = w.size * 1.24;
    return <g key={key} transform={tf} fill={p.color} opacity={p.alpha}><svg x={w.x0 - w.size} y={up} width={w.x1 - w.x0 + 2 * w.size} height={h} viewBox={`${w.x0 - w.size} ${up} ${w.x1 - w.x0 + 2 * w.size} ${h}`} overflow="hidden"><g transform={`translate(0 ${((1 - p.rise) * h).toFixed(3)})`}>{inside}</g></svg></g>;
  }
  return <g key={key} transform={tf} fill={p.color} opacity={p.alpha}>{inside}</g>;
};

/** The page through the camera. Children are drawn above it in screen pixels. `under` lies on the paper below the type, in page pixels. */
export const Page = ({ film, f, children, under, blur = 0.32 }: { film: Film; f: number; children?: ReactNode; under?: ReactNode; /** share of a frame the shutter is open on quick travels; 0 is off */ blur?: number }) => {
  const c = camera(film, f), a = camera(film, f - 0.5), b = camera(film, f + 0.5), ps = poses(film, f), ls = lines(film, f, ps);
  const vx = (b.cx - a.cx) * c.z, vy = (b.cy - a.cy) * c.z, bx = Math.abs(vx) > 36 ? (Math.abs(vx) - 36) * blur * 0.3 : 0, by = Math.abs(vy) > 36 ? (Math.abs(vy) - 36) * blur * 0.3 : 0;
  const hw = 540 / c.z + 40, hh = 960 / c.z + 40 + by * 3 / c.z;
  const seen = (x0: number, y0: number, x1: number, y1: number) => x1 > c.cx - hw && x0 < c.cx + hw && y1 > c.cy - hh && y0 < c.cy + hh;
  const view = `translate(540 960) scale(${c.z.toFixed(6)}) translate(${(-c.cx).toFixed(4)} ${(-c.cy).toFixed(4)})`;
  const rect = (l: { x: number; y: number; w: number; h: number; color: string; alpha?: number }, i: string) => (l.w > 0 && l.h > 0 ? <rect key={i} x={l.x} y={l.y} width={l.w} height={l.h} fill={l.color} opacity={l.alpha} /> : null);
  const all = forms(film, f), form = (q: (typeof all)[number], i: number) => {
  if (!seen(q.x, q.y, q.x + q.w, q.y + q.h) || q.drawn <= 0) return null;
  if (q.kind === "rule") return rect({ ...q, w: q.w * q.drawn }, `f${i}`);
  if (q.kind === "band") return rect({ ...q, y: q.up ? q.y + q.h * (1 - q.drawn) : q.y, h: q.h * q.drawn }, `f${i}`);
  if (q.kind === "dots") {
    const dots = q.runs!.flatMap((v) => Array.from({ length: Math.round((v.x1 - v.x0) / q.step!) + 1 }, (_, n) => [v.x0 + n * q.step!, v.y] as const));
    return <g key={`f${i}`} fill={q.color}>{dots.map(([x, y], n) => { const e = clamp(q.drawn * dots.length - n); return e > 0 && seen(x, y, x, y) ? <circle key={n} cx={x} cy={y} r={(q.line! / 2) * (0.5 + 0.5 * e)} /> : null; })}</g>;
  }
  return q.line ? <path key={`f${i}`} d={q.d} transform={`translate(${q.x} ${q.y}) scale(${q.s})`} fill="none" stroke={q.color} strokeWidth={q.line} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={q.drawn < 1 ? `${q.drawn} 2` : undefined} /> : <path key={`f${i}`} d={q.d} transform={`translate(${q.x} ${q.y}) scale(${q.s})`} fill={q.color} opacity={q.drawn} />;
  };
  const near = ps.filter((p) => seen(p.x + p.word.x0 * p.k - p.word.size * p.k - (p.word.upside ? p.word.adv * p.k : 0), p.y - p.word.size * p.k * 1.1, p.x + p.word.x1 * p.k + p.word.size * p.k, p.y + p.word.size * p.k * 0.5));
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, background: film.look.paper }}>
      {bx + by > 0.4 ? <filter id="run" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} edgeMode="duplicate" /></filter> : null}
      <g filter={bx + by > 0.4 ? "url(#run)" : undefined}>
        <rect width={1080} height={1920} fill={film.look.paper} />
        <g transform={view}>
          {all.map(form)}
          {under}
          {ls.filter((l) => l.kind === "field").map((l, i) => rect(l, `u${i}`))}
          {near.map((p, i) => wordNode(p, `${p.word.uid}|${i}`))}
          {ls.filter((l) => l.kind === "rule" || l.kind === "strike").map((l, i) => rect(l, `l${i}`))}
          {all.filter((q) => q.kind === "band" && q.turns && q.drawn > 0).map((q, i) => {
            const h = q.h * q.drawn, y = q.up ? q.y + q.h - h : q.y;
            return <g key={`t${i}`}><clipPath id={`turn${i}`}><rect x={q.x} y={y} width={q.w} height={h} /></clipPath><g clipPath={`url(#turn${i})`}>{all.map((v, j) => (v.kind === "band" ? null : form({ ...v, color: q.turns! }, j)))}{near.map((p, j) => wordNode({ ...p, color: q.turns! }, `${p.word.uid}|t${j}`))}</g></g>;
          })}
          {ls.filter((l) => l.kind === "box").map((l, i) => <rect key={`b${i}`} x={l.x} y={l.y} width={l.w} height={l.h} fill="none" opacity={l.alpha} stroke={l.color} strokeWidth={l.stroke} />)}
        </g>
      </g>
      {travellers(film, f).map((t, i) => { const q = t.word.pieces[0]!, g = signs(q.text, q.style).signs[0]!, k = t.size / (g.y1 - g.y0); return <path key={i} d={g.d} fill={t.color} transform={`translate(${t.x} ${t.y}) scale(${k}) translate(${-(g.x0 + g.x1) / 2} ${-(g.y0 + g.y1) / 2})`} />; })}
      {children}
    </svg>
  );
};
