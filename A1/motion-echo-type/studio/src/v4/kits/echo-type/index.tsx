import { FC, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { pathOf } from "./faces";
import { blocksOf, coats, colour, Film, Look, Row, rowsOf, Stack, viewOf } from "./film";

export * from "./ease"; export * from "./faces"; export * from "./film";

const Word: FC<{ r: Row; look: Look; id: string }> = ({ r, look, id }) => {
  const c = colour(look, r.ink, r.fade), at = `translate(${r.x.toFixed(2)} ${r.y.toFixed(2)})${r.rot ? ` rotate(${r.rot.toFixed(3)})` : ""}`;
  // solid rows are scaled, lines and rims are drawn at their true width whatever the row is squeezed to
  const shape = r.outline || r.edge ? <path transform={`translate(${(-r.o.w * r.h) / 2} ${(r.h * r.sy) / 2})`} d={pathOf(r.o, r.h, r.h * r.sy)} fill={r.outline ? "none" : c} stroke={r.outline ? c : look.ground} strokeWidth={r.outline ? Math.min(r.outline, r.h * r.sy * 0.16) : r.edge * 2} strokeLinejoin="round" paintOrder="stroke" />
    : <path transform={`translate(${((-r.o.w * r.h) / 2).toFixed(2)} ${((r.h * r.sy) / 2).toFixed(2)}) scale(${r.h.toFixed(3)} ${(r.h * r.sy).toFixed(3)})`} d={r.o.d} fill={c} />;
  if (!r.clip) return <g transform={at}>{shape}</g>;
  return <g clipPath={`url(#${id})`}><clipPath id={id}><rect x={r.clip[0]} y={r.clip[1]} width={r.clip[2]} height={r.clip[3]} /></clipPath><g transform={at}>{shape}</g></g>;
};
/** All stacks, or some of them, on a transparent ground. */
export const Echo: FC<{ film: Film; f: number; look?: Look; only?: string[]; without?: string[]; name?: string }> = ({ film, f, look = coats(film, f).on, only, without, name = "e" }) => {
  const list = film.stacks.filter((s) => (!only || only.includes(s.id)) && !without?.includes(s.id));
  const fields = only ? [] : blocksOf(film, f);
  const place = (id: string) => (film.blocks ?? []).findIndex((b) => b.id === id);
  const draw = (s: Stack) => {
    const [cx, cy, z] = viewOf(film, s, f), seen = rowsOf(film, s, f).filter((r) => { const x0 = 540 + (r.box[0] - cx) * z, x1 = 540 + (r.box[2] - cx) * z, y0 = 960 + (r.box[1] - cy) * z, y1 = 960 + (r.box[3] - cy) * z; return x1 > -20 && x0 < 1100 && y1 > -20 && y0 < 1940; });
    return <g key={s.id} transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{seen.map((r, i) => <Word key={i} r={r} look={look} id={`${name}${s.id}${i}`} />)}</g>;
  };
  return <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{list.filter((s) => s.behind === true).map(draw)}
    {fields.map((b, n) => <g key={b.id}>{list.filter((s) => typeof s.behind === "string" && place(s.behind) <= place(b.id) && !(n && place(s.behind) <= place(fields[n - 1]!.id))).map(draw)}<rect x={b.x0} y={b.y0} width={b.x1 - b.x0} height={b.y1 - b.y0} fill={colour(look, b.ink)} /></g>)}
    {list.filter((s) => typeof s.behind === "string" && !fields.some((b) => place(b.id) >= place(s.behind as string))).map(draw)}
    {list.filter((s) => !s.behind).map(draw)}</svg>;
};
export const EchoFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const { on, over } = coats(film, f);
  return <AbsoluteFill style={{ background: on.ground }}><Echo film={film} f={f} look={on} />
    {over && <AbsoluteFill style={{ background: over.look.ground, clipPath: `inset(${over.y0}px 0 ${1920 - over.y1}px 0)` }}><Echo film={film} f={f} look={over.look} name="o" /></AbsoluteFill>}
    {children}</AbsoluteFill>;
};
