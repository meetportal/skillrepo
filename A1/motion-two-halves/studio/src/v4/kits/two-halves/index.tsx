import { Fragment, useId } from "react";
import { AbsoluteFill } from "remotion";
import { Act, Film, actsOf, borderAt, halfPath, halvesIn, tonesAt } from "./film";

export * from "./ease";
export * from "./film";
export * from "./shapes";
export * from "./type";

const Shape: React.FC<{ act: Act; id: string }> = ({ act, id }) => {
  const shape = <path d={act.d} transform={`matrix(${act.m.join(" ")})`} fill={act.fill} />;
  return act.clip ? <><clipPath id={id}><path d={act.clip.d || "M0 0"} transform={`matrix(${act.clip.m.join(" ")})`} /></clipPath><g clipPath={`url(#${id})`}>{shape}</g></> : shape;
};
/** The whole picture. Half b lies over half a with one clean edge, cut as one layer (a mask, not a clip), so that a slanting or moving border never leaves a seam. */
export const Halves: React.FC<{ film: Film; f: number }> = ({ film, f }) => {
  const id = useId().replace(/\W/g, ""), l = borderAt(film, f), inside = halvesIn(l), tones = tonesAt(film, f), acts = actsOf(film, f), b = film.border;
  const draw = (half: Act["half"]) => acts.map((a, i) => (a.half === half ? <Fragment key={i}><Shape act={a} id={`${id}c${i}`} /></Fragment> : null));
  const ax = l.ny * 3000, ay = -l.nx * 3000;
  return (
    <AbsoluteFill style={{ background: tones.a.ground }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
        {inside.a ? draw("a") : null}
        {inside.b ? <><mask id={`${id}b`} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920} style={{ maskType: "alpha" }}><path d={halfPath(l)} fill="#fff" /></mask><g mask={`url(#${id}b)`}><rect x={-10} y={-10} width={1100} height={1940} fill={tones.b.ground} />{draw("b")}</g></> : null}
        {b.line ? <line x1={l.x - ax} y1={l.y - ay} x2={l.x + ax} y2={l.y + ay} stroke={b.tone ?? tones.a.ink} strokeWidth={b.line} /> : null}
        {draw("over")}
      </svg>
    </AbsoluteFill>
  );
};
