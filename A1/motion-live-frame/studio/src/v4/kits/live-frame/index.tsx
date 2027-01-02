import { FC, ReactNode } from "react";
import { copies, entered, Enter, Film, groundOf, isOn, left, livePanes, ownBox, outsideOf, parallax, paneState, seenIn, setOf, stateOf, Thing, toScreen, worldState } from "./film";
import { Box } from "./shapes";
import { contourBox, faceOf } from "./type";
export * from "./film"; export * from "./acts"; export * from "./shapes"; export * from "./ease"; export { fit, widthOf, setText, faceOf } from "./type";

const n2 = (v: number) => Math.round(v * 1000) / 1000;
// A thing comes out from behind its own edge: it is pushed by its own size and cut at the edge it comes from.
const Behind: FC<{ id: string; box: Box; way?: Enter; t: number; children: ReactNode }> = ({ id, box, way, t, children }) => {
  if (!way || way === "cut" || t === 0) return <>{children}</>;
  const p = 0.06 * (box[3] - box[1]), w = box[2] - box[0] + 2 * p, h = box[3] - box[1] + 2 * p, d = { rise: [0, h], drop: [0, -h], left: [-w, 0], right: [w, 0], cut: [0, 0] }[way];
  return <><clipPath id={id}><rect x={n2(box[0] - p)} y={n2(box[1] - p)} width={n2(w)} height={n2(h)} /></clipPath><g clipPath={`url(#${id})`}><g transform={`translate(${n2(d[0]! * t)} ${n2(d[1]! * t)})`}>{children}</g></g></>;
};
/** One thing at a frame, in its world. `ink` overrides its colour. */
export const One: FC<{ film: Film; t: Thing; f: number; list?: Thing[]; ink?: string; tag?: string; shift?: [number, number]; view?: [number, number, number, number] }> = ({ film, t, f, list, ink, tag = "", view, shift = [0, 0] }) => {
  const own = ownBox(film, t), gone = left(t, f);
  return <>{copies(t).map((c) => {
    const s = worldState(film, t, f - c.lag, list), x = s.x + c.dx * s.step * s.s + shift[0], y = s.y + c.dy * s.step * s.s + shift[1], k = s.s * c.s, R = Math.hypot(Math.max(-own[0], own[2]), Math.max(-own[1], own[3])) * k * Math.max(s.sx, s.sy);
    if (k === 0 || (view && (x + R < view[0] || x - R > view[2] || y + R < view[1] || y - R > view[3]))) return null;
    const col = ink ?? s.ink, id = `${tag}${t.id}${c.i}`.replace(/\W/g, "-");
    return <g key={c.i} transform={`translate(${n2(x)} ${n2(y)})${s.rot ? ` rotate(${n2(s.rot)})` : ""}${k !== 1 || s.sx !== 1 || s.sy !== 1 ? ` scale(${Math.round(k * s.sx * 1e5) / 1e5} ${Math.round(k * s.sy * 1e5) / 1e5})` : ""}`}>
      <Behind id={`${id}o`} box={own} way={t.leave} t={gone}>{t.say !== undefined ? <Say film={film} t={t} f={f - c.lag} ink={col} tag={id} /> : (() => { const e = entered(t, 0, f - c.lag); return e > 0 ? <Behind id={`${id}i`} box={own} way={t.enter} t={1 - e}>{t.draw!.fill ? <path d={t.draw!.fill} fill={col} fillRule={t.draw!.holes ? "evenodd" : "nonzero"} /> : null}{t.draw!.bar ? <path d={t.draw!.bar} fill="none" stroke={col} strokeWidth={t.draw!.thick} strokeLinecap="round" strokeLinejoin="round" /> : null}{t.draw!.inlay ? <path d={t.draw!.inlay} fill={t.ink2 ?? film.look.inside} /> : null}{t.draw!.line ? <path d={t.draw!.line} fill="none" stroke={t.ink2 ?? film.look.inside} strokeWidth={t.draw!.width} /> : null}</Behind> : null; })()}</Behind>
    </g>;
  })}</>;
};
const Say: FC<{ film: Film; t: Thing; f: number; ink: string; tag: string }> = ({ film, t, f, ink, tag }) => {
  const set = setOf(film, t), F = faceOf(t.face ?? film.look.face); let dots = 0;
  return <>{set.words.map((w, i) => {
    const e = entered(t, i, f), glyphs = w.glyphs.map((g, j) => { let p = F.path[g.c] ?? []; if ("ij.".includes(g.c) && t.nodot?.includes(dots++)) { const top = [...p].sort((a, b) => contourBox(a)[1] - contourBox(b)[1])[0]; p = p.filter((q) => q !== top); } return <path key={j} transform={`translate(${n2(g.x)} ${n2(g.y)}) scale(${n2(set.k * 1000) / 1000})`} d={p.join("")} />; });
    if (e === 0) return null;
    // the way out from behind the line is that of the whole line, so that an x and a b travel as far
    const line = set.lines.find((q) => w.box[1] >= q[1] - 0.01 && w.box[3] <= q[3] + 0.01) ?? set.box;
    return <g key={i} fill={ink}><Behind id={`${tag}w${i}`} box={[w.box[0], line[1], w.box[2], line[3]]} way={t.enter} t={1 - e}>{glyphs}</Behind></g>;
  })}</>;
};
/** The whole film at a frame. Children lie above everything, in screen pixels (svg). */
export const LiveFilm: FC<{ film: Film; f: number; children?: ReactNode }> = ({ film, f, children }) => {
  const words = film.outside ?? [], list = words as Thing[];
  const out = (over: boolean) => words.filter((t) => !!t.over === over && isOn(t, f)).map((t) => <One key={t.id} film={film} t={t} f={f} list={list} tag="o" />);
  return <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, background: outsideOf(film, f) }}>
    {out(false)}
    {livePanes(film, f).map((p) => {
      const s = paneState(film, p, f), [x, y, w, h] = s.box, [a, b, z] = toScreen(p, s); if (w < 0.3 || h < 0.3) return null;
      return <g key={p.id}><clipPath id={`pane-${p.id}`}><rect x={n2(x)} y={n2(y)} width={n2(w)} height={n2(h)} /></clipPath><g clipPath={`url(#pane-${p.id})`}>
        <rect x={x - 2} y={y - 2} width={w + 4} height={h + 4} fill={groundOf(film, p, f)} />
        <g transform={`translate(${n2(a)} ${n2(b)}) scale(${Math.round(z * 1e6) / 1e6})`}>{seenIn(film, p, f).map((t) => <One key={t.id} film={film} t={t} f={f} tag={`${p.id}-`} shift={parallax(film, p, t, f)} view={[(x - a) / z, (y - b) / z, (x + w - a) / z, (y + h - b) / z]} />)}</g>
        {words.filter((t) => t.inside && !t.over && isOn(t, f)).map((t) => <One key={t.id} film={film} t={t} f={f} list={list} ink={t.inside} tag={`${p.id}-o`} />)}
      </g></g>;
    })}
    {out(true)}{children}
  </svg>;
};
export { stateOf };
