/** Two parts for a grid that never moves: `convoy` lets blocks of dots drive along a track through it, `board` tells a film as a list of
 *  states of the grid, each taking over behind a front. Pure, like core.ts.
 *
 *  const train = convoy({ path: [[-300, 672], [996, 672], [996, 888], [-300, 888]], wide: 144, cars: [{ len: 216 }, { len: 216, c: "accent" }], head: (f) => 20 * f });
 *  const film = { start: board(grid({ cols: 45, rows: 80, gap: 24, dot: 3 }), [{ at: 0, state: (x, y, f) => ({ r: 3, ...train(x, y, f, 3, 10.8) }) }]), .. } */
import { clamp, Dot, Layout, mix, mixDot, Source } from "./core";

/** len and gap in pixels, gap is the room behind the car. c: colour name of the look. push: pixels this car is ahead of its place on a frame (a jolt). on: 0 to 1, how much of it is there. */
export type Car = { len: number; gap?: number; c?: string; push?: (f: number) => number; on?: (f: number) => number };
/** path: the middle of the track, corners included (right angles). wide: across the track. head: how far the front of the first car has come, in pixels from the first point.
 *  Put edges between two columns of the grid (multiples of the gap) and the blocks are sharp when they rest; `soft` is the swell at the front while they drive. */
export type ConvoyProps = { path: [number, number][]; wide: number; cars: Car[]; head: (f: number) => number; soft?: number };
export type State = { r: number; c?: string; h?: number };
/** Answers for a point: the size there between min and max, and the colour. Nothing there gives min. */
export const convoy = ({ path, wide, cars, head, soft = 22 }: ConvoyProps) => {
  const legs = path.slice(1).map((b, i) => { const a = path[i]!; return { a, ux: 0, uy: 0, len: Math.hypot(b[0] - a[0], b[1] - a[1]), from: 0, b }; });
  let sum = 0;
  for (const l of legs) { l.from = sum; sum += l.len; l.ux = (l.b[0] - l.a[0]) / l.len; l.uy = (l.b[1] - l.a[1]) / l.len; }
  const place = (x: number, y: number) => { // the nearest point of the track: how far along, how far beside
    for (let i = 1; i < legs.length; i++) { // in a corner the train turns round the inner edge, so a gap between two cars swings like a door
      const p = legs[i - 1]!, q = legs[i]!, u = (x - q.a[0]) * p.ux + (y - q.a[1]) * p.uy, v = (x - q.a[0]) * q.ux + (y - q.a[1]) * q.uy, h = wide / 2;
      if (Math.abs(p.ux * q.ux + p.uy * q.uy) < 0.01 && Math.abs(u) < h && Math.abs(v) < h) return [q.from - h + (wide * Math.atan2(u + h, h - v)) / (Math.PI / 2), 0] as const;
    }
    let s = 0, d = Infinity;
    for (const l of legs) {
      const t = clamp((x - l.a[0]) * l.ux + (y - l.a[1]) * l.uy, 0, l.len), q = Math.max(Math.abs(x - l.a[0] - l.ux * t), Math.abs(y - l.a[1] - l.uy * t));
      if (q < d) { d = q; s = l.from + t; }
    }
    return [s, d] as const;
  };
  return (x: number, y: number, f: number, min: number, max: number): State => {
    const [s, d] = place(x, y);
    if (d > wide / 2 + soft) return { r: min };
    let front = head(f), best = 0, c: string | undefined;
    for (const car of cars) {
      const e = front + (car.push?.(f) ?? 0), v = clamp(0.5 + Math.min(wide / 2 - d, e - s, s - e + car.len) / soft) * (car.on?.(f) ?? 1);
      if (v > best) { best = v; c = car.c; }
      front -= car.len + (car.gap ?? 24);
    }
    return best > 0 ? { r: mix(min, max, best), c } : { r: min };
  };
};
/** The state that is largest at a point wins: several trains, a word, a wave on one grid. */
export const over = (...s: State[]): State => s.reduce((a, b) => (b.r > a.r ? b : a));

/** One state of the whole grid. It takes over behind `by`, a source that goes from 0 to 1 and stays there (sweep, a growing lightSource); without it, at once. */
export type Scene = { at: number; by?: Source; state: (x: number, y: number, f: number) => State };
export const board = (l: Layout, scenes: Scene[]): Layout => ({
  ...l, at: (i, f) => {
    const d = l.at(i, f), look = (s: Scene): Dot => ({ x: d.x, y: d.y, ...s.state(d.x, d.y, f) });
    let k = scenes.length - 1;
    const more: [Scene, number][] = [];
    for (; k > 0; k--) { const s = scenes[k]!; if (f < s.at) continue; const t = s.by ? clamp(s.by(d.x, d.y, f)) : 1; if (t >= 1) break; if (t > 0) more.push([s, t]); }
    return more.reverse().reduce((a, [s, t]) => mixDot(a, look(s), t), look(scenes[k]!));
  },
});
