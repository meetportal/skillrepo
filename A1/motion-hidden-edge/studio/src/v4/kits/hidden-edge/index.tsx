import { FC, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { Film, Word, blend, cameraAt, colourOf, css, cutsOf, halfOf, letterM, life, lookAt, seen, setOf, stateOf } from "./film";
export * from "./film";
export * from "./acts";
export { addFace, fit, setWord, tailOf, topOf, widthOf } from "./type";
export { CURVES, clamp, mix } from "./ease";

const One: FC<{ film: Film; w: Word; f: number }> = ({ film, w, f }) => {
  const st = stateOf(film, w.id, f), g = setOf(film, w), vis = g.glyphs.map((q) => seen(film, w, st, q, f));
  if (vis.every((v) => v <= 0)) return null;
  const body = g.glyphs.map((q, i) => { const l = st.letters[i]!, a = colourOf(film, l.ink, f); return vis[i]! > 0 ? <path key={i} d={q.d} fill={l.ink2 ? blend(a, colourOf(film, l.ink2[0], f), l.ink2[1]) : a} transform={css(letterM(film, w, st, i, f))} /> : null; });
  return vis.every((v) => v >= 1) ? <g>{body}</g> : cutsOf(film, w, f).reduce<ReactNode>((c, id) => <g clipPath={`url(#edge-${id})`}>{c}</g>, <>{body}</>) as never;
};
/** The film. Children lie above it, in screen pixels. `only`: ids of the words to draw. */
export const EdgeFilm: FC<{ film: Film; f: number; only?: string[]; children?: ReactNode }> = ({ film, f, only, children }) => (
  <AbsoluteFill style={{ background: lookAt(film, f).ground }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" shapeRendering="geometricPrecision">
      <defs>{film.edges.map((e) => <clipPath key={e.id} id={`edge-${e.id}`}><path d={"M" + halfOf(film, e.id, f).map((p) => p.map((v) => v.toFixed(2)).join(" ")).join("L") + "Z"} /></clipPath>)}</defs>
      <g transform={css(cameraAt(film, f))}>
        {film.words.filter((w) => !only || only.includes(w.id)).map((w) => { const [i, o] = life(film, w); return f < i || f >= o ? null : <One key={w.id} film={film} w={w} f={f} />; })}
      </g>
    </svg>
    {children}
  </AbsoluteFill>
);
