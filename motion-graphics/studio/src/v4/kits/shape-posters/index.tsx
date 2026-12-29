import { FC, ReactNode, useId } from "react";
import { layout, startX, Type } from "../gradient-flow/type";
import "./faces";
import type { Film, Words } from "./film";
import { extent, Form, pathOf, placeOf, U } from "./form";
import { change, Item, standing, State, stateAt } from "./solve";

export * from "./film";
export * from "./form";
export * from "./motion";
export * from "./solve";
export { layout, startX, Type } from "../gradient-flow/type";

const useSafeId = () => useId().replace(/[^a-zA-Z0-9]/g, "");
type Paint = (key: string) => string;
const painter = (palette: Record<string, string>, swap?: Record<string, string>): Paint => (key) => {
  const c = palette[swap?.[key] ?? key];
  if (!c) throw new Error(`no colour "${key}" in the palette`);
  return c;
};

/** One flat shape. A sweep lets a second colour cross it behind a straight edge. */
export const Draw: FC<{ form: Form; fill: string; sweep?: { fill: string; t: number; angle: number }; seam?: number }> = ({ form, fill, sweep, seam }) => {
  const id = useSafeId();
  if (form.w <= 0.002 || form.h <= 0.002) return null;
  const d = pathOf(form), place = placeOf(form);
  const path = (c: string) => <path d={d} transform={place} fill={c} fillRule="evenodd" stroke={seam ? c : undefined} strokeWidth={seam} />;
  if (!sweep || sweep.t <= 0) return path(fill);
  const e = extent(form), R = (Math.hypot(e.x1 - e.x0, e.y1 - e.y0) / 2) * U + 2, line = 2 * R * sweep.t - R;
  const turn = `translate(${form.x * U} ${form.y * U}) rotate(${sweep.angle})`;
  // two halves of the plane, a hair over each other, so that the old colour leaves no rim round the new one
  return (
    <>
      <clipPath id={`${id}o`}><rect x={line - 0.6} y={-R} width={R - line + 2} height={2 * R} transform={turn} /></clipPath>
      <clipPath id={`${id}n`}><rect x={-R} y={-R} width={line + R} height={2 * R} transform={turn} /></clipPath>
      <g clipPath={`url(#${id}o)`}>{path(fill)}</g>
      <g clipPath={`url(#${id}n)`}>{path(sweep.fill)}</g>
    </>
  );
};
/** Everything inside, seen only within the form. */
export const Within: FC<{ form: Form | Form[]; children: ReactNode }> = ({ form, children }) => {
  const id = useSafeId();
  return <><clipPath id={id}>{[form].flat().map((q, k) => <path key={k} d={pathOf(q)} transform={placeOf(q)} clipRule="evenodd" />)}</clipPath><g clipPath={`url(#${id})`}>{children}</g></>;
};

/** Frames in which a line of type appears and has to leave. */
export const whenOf = (film: Film, i: number, w: Words) => {
  const p = film.posters[i]!, first = Array.isArray(w.at) ? w.at[0]! : w.at ?? p.at + Math.max(0, change(film, i).total - 8);
  const last = Array.isArray(w.at) ? w.at[w.at.length - 1]! : first;
  return { first, last, out: w.out ?? film.posters[i + 1]?.at ?? film.frames };
};
/** Ink box of a line in px. */
export const inkOf = (film: Film, w: Words) => {
  const l = layout(w.text, { size: w.size, wght: w.wght ?? 600, wdth: w.wdth, track: w.track ?? (w.size > 200 ? -0.045 : -0.02), pairs: w.pairs, font: film.face });
  const left = startX(l, w.x * U, w.align ?? "l");
  return { x0: left + l.x0, x1: left + l.x1, y0: w.y * U + l.top, y1: w.y * U + l.bottom };
};
export const PosterType: FC<{ film: Film; f: number; i: number; w: Words; paint: Paint; state: State }> = ({ film, f, i, w, paint, state }) => {
  const { first, out } = whenOf(film, i, w);
  if (f < first || f >= out + 5) return null;
  // while a shape is still in pieces there is nothing to ride on
  const find = (id: string) => { const all = state.items.filter((q) => q.id === id || q.was === id); return all.length === 1 ? all[0]!.form : undefined; };
  let dx = 0, dy = 0;
  if (w.rides) {
    const home = standing(film.posters[i]!, Infinity).find((s) => s.shape.id === w.rides)?.shape, now = find(w.rides);
    if (home && now) { dx = (now.x - home.x) * U; dy = (now.y - home.y) * U; }
  }
  const type = (
    <g transform={dx || dy ? `translate(${dx} ${dy})` : undefined}>
      <Type f={f} text={w.text} x={w.x * U} y={w.y * U} size={w.size} wght={w.wght ?? 600} wdth={w.wdth} track={w.track ?? (w.size > 200 ? -0.045 : -0.02)} pairs={w.pairs}
        font={film.face} align={w.align ?? "l"} fill={paint(w.fill)}
        in={{ at: w.at ?? first, kind: w.in === "cut" ? "none" : w.in === "letter" ? "letter" : "word", step: w.in === "letter" ? 1.5 : 3, rise: w.size > 200 ? 0.14 : 0.3 }}
        out={out < film.frames ? { at: out, len: 5, kind: film.posters.some((q) => q.at === out && q.len === 0) ? "cut" : "fade" } : undefined} />
    </g>
  );
  const mask = w.mask ? state.items.filter((q) => q.id === w.mask || q.was === w.mask).map((q) => q.form) : [];
  return mask.length ? <Within form={mask}>{type}</Within> : type;
};

const Pieces: FC<{ items: Item[]; paint: Paint; skip?: string }> = ({ items, paint, skip }) => (
  <>{items.map((q) => (skip && q.id === skip ? null : <Draw key={q.key} form={q.form} fill={paint(q.fill)} seam={q.seam} sweep={q.sweep && { ...q.sweep, fill: paint(q.sweep.fill) }} />))}</>
);
/** Plays a film from its data: posters, the changes between them, acts, exchange, overlaps, type. `under` is drawn above the ground, `children` above the shapes and below the type, `over` on top. */
export const Posters: FC<{ film: Film; f: number; under?: ReactNode; over?: ReactNode; children?: ReactNode }> = ({ film, f, under, over, children }) => {
  const state = stateAt(film, f), paint = painter(film.palette);
  const words = (p: Paint) => film.posters.map((q, i) => (i > state.i ? null : (q.type ?? []).map((w, k) => i < state.i - 1 && (w.out ?? 0) + 5 <= f ? null : <PosterType key={`${i}.${k}`} film={film} f={f} i={i} w={w} paint={p} state={state} />)));
  const region = state.exchange && state.items.find((q) => q.id === state.exchange!.region);
  const above = region ? state.items.slice(state.items.indexOf(region) + 1) : [];
  const swap = region ? painter(film.palette, state.exchange!.swap) : paint;
  const before = state.settled ? undefined : film.posters[state.i - 1];
  const overlaps = [
    ...(state.poster.overlaps ?? []).map((o, n) => ({ o, k: "id" as const, key: `b${n}` })),
    ...(before?.overlaps ?? []).map((o, n) => ({ o, k: "was" as const, key: `a${n}` })),
  ];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <rect width={1080} height={1920} fill={paint(state.ground)} />
      {under}
      <Pieces items={state.items} paint={paint} />
      {overlaps.map(({ o, k, key }) => {
        const a = state.items.find((q) => q[k] === o.a), b = state.items.find((q) => q[k] === o.b);
        return a && b ? <Within key={key} form={a.form}><Draw form={b.form} fill={paint(o.fill)} /></Within> : null;
      })}
      {children}
      {words(paint)}
      {region && <Within form={region.form}><Draw form={region.form} fill={paint(region.fill)} /><Pieces items={above} paint={swap} />{words(swap)}</Within>}
      {over}
    </svg>
  );
};
