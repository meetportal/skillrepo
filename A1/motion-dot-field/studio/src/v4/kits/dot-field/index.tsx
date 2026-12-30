import type { CSSProperties, FC, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { Dot, dotsAt, Film, lensAt, Look, lookAt, Say } from "./core";
import { Type } from "./type";

export * from "./core";
export * from "./ease";
export { addFace, Type } from "./type";

export const ink = (look: Look, c?: string) => (c ? look[c] ?? c : look.dot);
const round = (x: number, y: number, r: number, back = false) => {
  const s = back ? 0 : 1, q = r.toFixed(2);
  return `M${(x - r).toFixed(2)} ${y.toFixed(2)}a${q} ${q} 0 1 ${s} ${(2 * r).toFixed(2)} 0a${q} ${q} 0 1 ${s} ${(-2 * r).toFixed(2)} 0z`;
};
/** Any list of dots, one path for each colour, so 3,000 dots cost three elements. Dots of the second colour lie on top. */
export const Dots: FC<{ dots: Dot[]; look: Look }> = ({ dots, look }) => {
  const low = new Map<string, string[]>(), top = new Map<string, string[]>();
  const put = (m: Map<string, string[]>, c: string, d: string) => { const l = m.get(c); if (l) l.push(d); else m.set(c, [d]); };
  for (const d of dots) {
    if (d.r < 0.25 || d.x < -d.r - 400 || d.x > 1480 + d.r || d.y < -d.r - 400 || d.y > 2320 + d.r) continue;
    const v = d.c2 ? d.v ?? 0 : 0, hole = d.h && d.h > 0.02 ? round(d.x, d.y, d.r * d.h, true) : "";
    if (v < 0.99) put(low, ink(look, d.c), round(d.x, d.y, d.r) + hole);
    if (v > 0.03) put(v >= 0.99 ? low : top, ink(look, d.c2), round(d.x, d.y, d.r * Math.sqrt(Math.min(1, v))) + (v >= 0.99 ? hole : ""));
  }
  return <>{[...low].map(([c, p]) => <path key={c} d={p.join("")} fill={c} />)}{[...top].map(([c, p]) => <path key={"t" + c} d={p.join("")} fill={c} />)}</>;
};
/** Ground and camera. Children are SVG in frame coordinates; `over` stays on the glass. */
export const Scene: FC<{ f: number; film: Film; children?: ReactNode; over?: ReactNode; style?: CSSProperties }> = ({ f, film, children, over, style }) => {
  const [x, y, z] = lensAt(film, f);
  return (
    <AbsoluteFill style={{ background: lookAt(film, f).ground, ...style }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920"><g transform={`translate(540 960) scale(${z}) translate(${-x} ${-y})`}>{children}</g>{over}</svg>
    </AbsoluteFill>
  );
};
export const Field: FC<{ f: number; film: Film }> = ({ f, film }) => <Dots dots={dotsAt(film, f)} look={lookAt(film, f)} />;
export const Line: FC<{ f: number; film: Film; say: Say }> = ({ f, film, say: s }) =>
  f >= s.out || f < (Array.isArray(s.in) ? s.in[0]! : s.in) ? null : (
    <Type f={f} text={s.say} x={s.x ?? 540} y={s.y} align={s.align ?? "c"} fill={ink(lookAt(film, f), s.color)} font={film.face} size={s.size} wght={s.wght ?? 600} track={s.track ?? -0.015}
      in={s.cut ? { at: 0, kind: "none" } : { at: s.in, kind: "word", rise: 0.22, step: 2 }} out={{ at: Math.min(s.out - 6, film.frames + 9), len: 6 }} />
  );
export const Says: FC<{ f: number; film: Film }> = ({ f, film }) => <>{(film.says ?? []).map((s, i) => <Line key={i} f={f} film={film} say={s} />)}</>;
/** The whole film: ground, camera, dots, type. */
export const Stage: FC<{ f: number; film: Film; children?: ReactNode; over?: ReactNode }> = ({ f, film, children, over }) => (
  <Scene f={f} film={film} over={<><Says f={f} film={film} />{over}</>}><Field f={f} film={film} />{children}</Scene>
);
