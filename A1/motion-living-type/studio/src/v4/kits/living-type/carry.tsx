import { FC, Fragment } from "react";
import { Word } from ".";
import { mix } from "../gradient-flow/ease";
import { Look, Per, fitRow, Fitted, Row, inkOf, FACES } from "./letters";

/** A row whose ink is always `width` wide and that has the height it is given: low means wide letters, high means narrow ones, the stem stays `stem` px.
 *  Press a word flat or let it stand up by changing `h` (height of b, d, h, l in px). `top` is where a load on it stands. */
export const standRow = (text: string, look: Omit<Look, "size">, width: number, h: number, stem?: number, per?: Per): Fitted & { size: number; h: number } => {
  const f = FACES[look.face ?? "roboto"]!, l = f.glyphs["l"]!;
  let tall = 0;
  // y values of the l at the first corner of the axes: its height does not depend on the axes
  l.p[0]!.forEach((v, i) => { if (i % 2) tall = Math.max(tall, v); });
  const size = (h * 1000) / tall;
  return { ...fitRow(text, { ...look, size } as Look, width, { stem, per }), size, h };
};

export type Traveller = { from: number; to: number; /** 0 to 1, own timing */ t: number; /** own timing for the way sideways and the redrawing, so that letters pass below or above each other */ tx?: number; /** height of the way in px, up is positive */ arc?: number; /** letters that differ flow into each other with t, or with m (0 to 1) if it is given; `into` names a letter that is in neither word */ into?: string; m?: number };
/** Letters two words have in common go from the one to the other, each redrawn on the way. `a` and `b` are rows that are set, with the place where they stand (left ink edge, baseline). */
export const Carry: FC<{ f: number; a: { row: Row; x: number; y: number }; b: { row: Row; x: number; y: number }; pairs: Traveller[]; fill: string; ink?: (to: number) => string | undefined; /** colour of the dot of an i or j on its way */ dot?: string }> = ({ f, a, b, pairs, fill, ink, dot }) => (
  <Fragment>
    {pairs.map((p) => {
      const A = a.row.glyphs.find((g) => g.i === p.from)!, B = b.row.glyphs.find((g) => g.i === p.to)!;
      const p0 = inkOf(a.row, p.from, a.x, a.y, "l"), p1 = inkOf(b.row, p.to, b.x, b.y, "l"), v = (q: keyof Look, d: number) => mix((A.look[q] as number) ?? d, (B.look[q] as number) ?? d, p.tx ?? p.t);
      const into = p.into ?? (A.ch === B.ch ? undefined : B.ch); // different letters flow into each other by themselves
      const look: Look = { face: A.look.face, size: v("size", 100), wght: v("wght", 400), wdth: v("wdth", 100), slnt: v("slnt", 0) };
      return <Word key={p.to} f={f} text={into && !p.into ? A.ch : B.ch} {...look} x={mix(p0.x0, p1.x0, p.tx ?? p.t)} y={mix(a.y, b.y, p.t) - (p.arc ?? 0) * 4 * p.t * (1 - p.t)} align="l" per={into ? () => ({ into, t: p.m ?? p.t }) : undefined} fill={ink?.(p.to) ?? fill} dot={dot ? () => ({ fill: dot }) : undefined} set touch />;
    })}
  </Fragment>
);
