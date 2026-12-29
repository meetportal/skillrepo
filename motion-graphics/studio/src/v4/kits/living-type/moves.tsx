import { FC, Fragment } from "react";
import { hand, lin, mix, soft } from "../gradient-flow/ease";
import { Stop, Word } from ".";
import { drop } from "./acts";
import { dotOf, Fitted, inkOf, Look, Row, setRow } from "./letters";

/** A row on the way from one fitted state to another, letter by letter: `t(i)` 0 is `a`, 1 is `b`. Same text in both; sizes, axes and tracking all travel, neighbours give way.
 *  For a word that fills the measure and turns itself down, or a wave of change that runs through a line. */
export const blendRow = (a: Fitted, b: Fitted, t: (i: number) => number): Row => {
  const text = a.row.text, la = a.look, lb = b.look;
  return setRow(text, { ...la, track: la.track }, (i, ch) => {
    const p = { ...la, ...a.per(i, ch) } as Look, q = { ...lb, ...b.per(i, ch) } as Look, k = t(i), v = (x: number | undefined, y: number | undefined, d: number) => mix(x ?? d, y ?? d, k);
    return { size: mix(p.size, q.size, k), wght: v(p.wght, q.wght, 400), wdth: v(p.wdth, q.wdth, 100), slnt: v(p.slnt, q.slnt, 0), track: v(p.track, q.track, 0) };
  });
};
/** The letters of `now` on the seats they have in `end`: weight may come up without anybody being pushed. Same text in both. */
export const seatRow = (now: Row, end: Row): Row => ({
  ...end,
  glyphs: now.glyphs.map((g, n) => { const e = end.glyphs[n]!, d = (e.x0 + e.x1 - g.x0 - g.x1) / 2; return { ...g, x: g.x + d, x0: g.x0 + d, x1: g.x1 + d }; }),
});
/** Falls from `dist` px above and touches down exactly on frame `hit`, `n` frames after it started. No bounce: a load. */
export const landAt = (f: number, hit: number, dist: number, n = 16) => drop(f, hit - n, dist, { g: (2 * dist) / (n * n), bounce: 0 });

export type StopSeat = { x: number; y: number; r: number };
/** One stop for the whole film: it leaves each sentence last and is first at the next. `seats` come from dotOf; `at` is the frame on which it sets off, `len` how long it goes, `arc` how high it hops.
 *  Hide the stop of the words with `dot={() => ({ o: 0 })}` or `hide`. `min` keeps it visible between small sentences. */
export const stopAt = (f: number, seats: { at: number; len?: number; arc?: number; seat: StopSeat }[], min = 0): StopSeat => {
  let s = seats[0]!.seat;
  for (const k of seats.slice(1)) {
    if (f < k.at) break;
    const len = k.len ?? 16, t = hand(f, k.at, k.at + len), u = lin(f, k.at, k.at + len);
    s = { x: mix(s.x, k.seat.x, t), y: mix(s.y, k.seat.y, t) - (k.arc ?? 0) * 4 * u * (1 - u), r: mix(s.r, k.seat.r, t) };
  }
  const more = Math.max(0, min - s.r);
  return { x: s.x + more, y: s.y - more, r: s.r + more };
};
export const TravellingStop: FC<{ f: number; seats: Parameters<typeof stopAt>[1]; min?: number; look: Look; fill: string }> = ({ f, seats, min, look, fill }) => {
  const s = stopAt(f, seats, min);
  return <Stop x={s.x} y={s.y} look={look} fill={fill} s={s.r / dotOf(setRow(".", look), 0, 0, 0).r} />;
};

/** Letters nobody needs any more lose their weight where they stand and are gone after `len` frames. Hide them in the word from `at` on. */
export const Thin: FC<{ f: number; at: number; row: Row; letters: number[]; x: number; y: number; fill: string; len?: number }> = ({ f, at, row, letters, x, y, fill, len = 8 }) => (
  <Fragment>
    {f >= at && f < at + len && row.glyphs.filter((g) => letters.includes(g.i)).map((g) => {
      const b = inkOf(row, g.i, x, y, "l"), look = { ...g.look, wght: mix(g.look.wght ?? 400, 1, soft(f, at, len)) }, w = setRow(g.ch, look);
      return <Word key={g.i} f={f} text={g.ch} row={w} {...look} x={b.cx - (w.x1 - w.x0) / 2} y={y} align="l" fill={fill} act={() => ({ o: 1 - lin(f, at + len - 3, at + len) })} set touch />;
    })}
  </Fragment>
);
