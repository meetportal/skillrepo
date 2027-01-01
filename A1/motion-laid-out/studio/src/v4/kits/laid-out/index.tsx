import { FC, ReactNode, useId } from "react";
import { AbsoluteFill } from "remotion";
import { clamp, tint } from "./ease";
import { Film, Look, Pose, Thing as ThingDef, colorOf, drawnOf, groundAt, homeOf, lensAt, poseOf } from "./film";
import { Drawing, Role, kindOf } from "./things";
export * from "./ease";
export * from "./film";
export * from "./lay";
export * from "./things";
export * from "./type";

type Colours = Record<Role, string>;
export const coloursOf = (film: Film, t: ThingDef, ground: string): Colours => {
  const k = film.look, body = colorOf(film, t.body, "paper"), mark = colorOf(film, t.mark, "a"), dark = colorOf(film, t.dark, k.dark ? "dark" : "ink"), paper = k.paper;
  const shade = tint(k.ink, k.ground, 0.4);
  return { body, lo: tint(body, shade, 0.2), hi: tint(body, "#ffffff", 0.3), mark, marklo: tint(mark, shade, 0.24), dark, paper, paperlo: tint(paper, shade, 0.2), ground };
};
const inkOf = (c: Colours, r: Role | `#${string}`) => (r.startsWith("#") ? r : c[r as Role]);
const Art: FC<{ d: Drawing; c: Colours }> = ({ d, c }) => (
  <>{d.sil ? <path d={d.sil} fill={c.body} fillRule="nonzero" /> : null}{d.parts.map((p, i) => <path key={i} d={p.d} fill={p.f ? inkOf(c, p.f) : "none"} fillRule="nonzero" stroke={p.s ? inkOf(c, p.s) : undefined} strokeWidth={p.sw} strokeLinecap={p.cap ?? "butt"} strokeLinejoin="round" opacity={p.o} />)}</>
);
const Flat: FC<{ d: Drawing; color: string }> = ({ d, color }) => <>{d.shadow ? <path d={d.shadow} fill={color} /> : null}{d.shadow2 ? <path d={d.shadow2} fill={color} /> : null}{d.sil ? <path d={d.sil} fill={color} fillRule="nonzero" /> : d.parts.filter((p) => p.s).map((p, i) => <path key={i} d={p.d} fill="none" stroke={color} strokeWidth={p.sw} strokeLinecap={p.cap ?? "butt"} />)}</>;

/** Direction and length of the one shadow of the family. */
export const shadowOf = (lift: number, s = 1): [number, number, number] => [5 * s + lift * 0.2, 8 * s + lift * 0.34, 1 - 0.55 * clamp(lift / 420)];

const Face: FC<{ film: Film; id: string; back: boolean; ground: string; flat?: string }> = ({ film, id, back, ground, flat }) => {
  const base = film.things[id]!, t: ThingDef = back && base.back ? { ...base, say: undefined, word: undefined, ...base.back } : base, d = drawnOf(film, id, back);
  const c = coloursOf(film, t, ground), lie = d.lies ? `translate(${d.w} 0) rotate(90)` : undefined;
  if (d.word) return <g fill={flat ?? colorOf(film, t.color, "ink")} transform={`translate(${d.word.x} ${d.word.y})`}>{d.word.line.glyphs.map((g) => <path key={g.i} d={g.d} transform={`translate(${g.x} 0)`} />)}</g>;
  if (flat) return <g transform={lie}><Flat d={d.drawing!} color={flat} /></g>;
  return <><g transform={lie}><Art d={d.drawing!} c={c} /></g>{d.lines.map((l, i) => <g key={i} fill={colorOf(film, l.color, "ink")} transform={`translate(${l.x} ${l.y})`}>{l.line.glyphs.map((g) => <path key={g.i} d={g.d} transform={`translate(${g.x} 0)`} />)}</g>)}</>;
};

/** One thing with its shadow at a pose. Wide things turn over their long edge, others like a page. Words have no shadow while they lie. */
export const Piece: FC<{ film: Film; id: string; pose: Pose; ground: string; shade: string; children?: ReactNode }> = ({ film, id, pose: p, ground, shade }) => {
  const uid = "p" + useId().replace(/[^a-z0-9]/gi, ""), t = film.things[id]!, [w, h] = homeOf(film, id), half = Math.cos(p.turn * Math.PI), back = half < 0, sx = Math.max(0.02, Math.abs(half));
  const s = p.s * (1 + p.lift * 0.00055), up = p.lift + (1 - sx) * Math.min(w, h) * 0.5, [dx, dy, o] = shadowOf(up, p.s), op = (film.look.shadow ?? 0.2) * o;
  // standing on its edge: only a strip of 9 px is seen, hinged on the left side, with a long shadow
  const stand = 1 - p.flat, fx = Math.max(9 / w, p.flat), hinge = `translate(${-w / 2} 0) scale(${fx} 1) translate(${w / 2} 0)`;
  const body = (flat?: string) => <g transform={`${stand > 0.001 ? hinge : ""} scale(${w > h * 1.05 ? `1 ${sx}` : `${sx} 1`}) translate(${-w / 2} ${-h / 2})`}><Face film={film} id={id} back={back} ground={ground} flat={flat} /></g>;
  const at = (x: number, y: number) => `translate(${x} ${y}) rotate(${p.rot}) scale(${s})`;
  const none = t.noShadow || (t.word !== undefined && up < 1), long = stand > 0.001 ? stand * w * 0.55 : 0;
  if (p.peel > 0.001) return <Peeled uid={uid} w={w} h={h} at={at} p={p} op={op} shade={shade} body={body} under={tint(film.look.paper, film.look.ink, 0.06)} sil={drawnOf(film, id).drawing!.sil} />;
  return (
    <g>
      {none ? null : <g opacity={op}>{long ? [0.25, 0.5, 0.75, 1].map((k) => <g key={k} transform={at(p.x + dx + long * k * 0.55, p.y + dy + long * k * 0.3)} opacity={0.5}>{body(shade)}</g>) : <g transform={at(p.x + dx, p.y + dy)}>{body(shade)}</g>}</g>}
      <g transform={at(p.x, p.y)}>{body()}{stand > 0.3 ? <rect x={-w / 2} y={-h / 2} width={9} height={h} fill={shade} opacity={0.25 * stand} /> : null}</g>
    </g>
  );
};
/** A sticker on its way off: the fold runs from the upper right corner to the lower left, what is behind it lies over the rest with its pale back up. */
const Peeled: FC<{ uid: string; w: number; h: number; at: (x: number, y: number) => string; p: Pose; op: number; shade: string; body: (flat?: string) => ReactNode; under: string; sil: string }> = ({ uid, w, h, at, p, op, shade, body, under, sil }) => {
  const a = (52 * Math.PI) / 180, n = [-Math.sin(a), Math.cos(a)] as const, c = [w / 2, -h / 2] as const, T = Math.abs(n[0] * w) + Math.abs(n[1] * h), t = p.peel * T * 1.02, B = w + h, px = c[0] + n[0] * t, py = c[1] + n[1] * t, u = [-n[1], n[0]] as const;
  const plane = (s: 1 | -1) => `M${px + u[0] * B * 2} ${py + u[1] * B * 2}L${px - u[0] * B * 2} ${py - u[1] * B * 2}L${px - u[0] * B * 2 + n[0] * s * B * 2} ${py - u[1] * B * 2 + n[1] * s * B * 2}L${px + u[0] * B * 2 + n[0] * s * B * 2} ${py + u[1] * B * 2 + n[1] * s * B * 2}Z`;
  // mirrored at the fold line; 0.86 because the paper rises in a round and is seen shorter
  const k = 0.86, nx = n[0], ny = n[1], m = [1 - (1 + k) * nx * nx, -(1 + k) * nx * ny, -(1 + k) * nx * ny, 1 - (1 + k) * ny * ny], q = (1 + k) * (px * nx + py * ny), refl = `matrix(${m[0]} ${m[1]} ${m[2]} ${m[3]} ${q * nx} ${q * ny})`, move = `translate(${-w / 2} ${-h / 2})`;
  return (
    <g>
      <clipPath id={uid + "a"}><path d={plane(1)} /></clipPath><clipPath id={uid + "b"}><path d={plane(-1)} /></clipPath>
      <g transform={at(p.x + 5, p.y + 8)} opacity={op}><g clipPath={`url(#${uid}a)`}>{body(shade)}</g></g>
      <g transform={at(p.x, p.y)}><g clipPath={`url(#${uid}a)`}>{body()}</g></g>
      <g transform={at(p.x + 8 + 16 * p.peel, p.y + 14 + 26 * p.peel)} opacity={op}><g transform={refl}><g clipPath={`url(#${uid}b)`}><path d={sil} transform={move} fill={shade} /></g></g></g>
      <g transform={at(p.x, p.y)}><g transform={refl}><g clipPath={`url(#${uid}b)`}><path d={sil} transform={move} fill={under} /></g></g></g>
    </g>
  );
};

export type Layer = { under?: string; over?: string; node: ReactNode };
/** The whole picture: ground, rooms, all things in their order. `layers` puts own drawings under or over one thing; `under` and `children` lie below and above everything, in world px. */
export const Table: FC<{ film: Film; f: number; under?: ReactNode; layers?: Layer[]; hide?: string[]; children?: ReactNode }> = ({ film, f, under, layers = [], hide = [], children }) => {
  const [x, y, z] = lensAt(film, f), ground = groundAt(film, f), names = Object.keys(film.things), z0 = (id: string) => film.things[id]!.z ?? names.indexOf(id);
  const all = names.filter((k) => !hide.includes(k)).map((id) => ({ id, p: poseOf(film, id, f) })).filter((v) => v.p.show).sort((a, b) => z0(a.id) + (a.p.lift > 30 ? 1000 : 0) - z0(b.id) - (b.p.lift > 30 ? 1000 : 0));
  const groundFor = (p: Pose) => film.rooms?.find((r) => p.x >= r.box[0] && p.x < r.box[0] + r.box[2] && p.y >= r.box[1] && p.y < r.box[1] + r.box[3])?.ground ?? ground;
  return (
    <AbsoluteFill style={{ backgroundColor: ground }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <g transform={`translate(540 820) scale(${z}) translate(${-x} ${-y})`}>
          {(film.rooms ?? []).map((r, i) => <rect key={i} x={r.box[0]} y={r.box[1]} width={r.box[2]} height={r.box[3]} fill={r.ground} />)}
          {under}
          {all.map(({ id, p }) => { const g = groundFor(p); return <g key={id}>{layers.filter((l) => l.under === id).map((l, i) => <g key={i}>{l.node}</g>)}<Piece film={film} id={id} pose={p} ground={g} shade={film.look.shade ?? tint(film.look.ink, "#000000", 0.2)} />{layers.filter((l) => l.over === id).map((l, i) => <g key={i}>{l.node}</g>)}</g>; })}
          {children}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
/** One drawing of the family alone, upper left at 0, 0, for own pictures: `<Drawn kind="cup" w={260} h={260} look={look} body="a" />` inside an svg. */
export const DrawnThing: FC<{ kind: string; w: number; h: number; look: Look; body?: string; mark?: string }> = ({ kind, w, h, look, body, mark }) => <Art d={kindOf(kind).draw(w, h)} c={coloursOf({ look } as Film, { body, mark }, look.ground)} />;
