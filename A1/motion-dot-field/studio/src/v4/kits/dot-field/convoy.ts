/** Two parts for a grid that never moves: `convoy` lets blocks of dots drive along a track through it, `board` tells a film as a list of
 *  states of the grid, each taking over behind a front. Pure, like core.ts.
 *
 *  const train = convoy({ path: [[-300, 672], [996, 672], [996, 888], [-300, 888]], wide: 144, cars: [{ len: 216 }, { len: 216, c: "accent" }], head: (f) => 20 * f });
 *  const film = { start: board(grid({ cols: 45, rows: 80, gap: 24, dot: 3 }), [{ at: 0, state: (x, y, f) => ({ r: 3, ...train(x, y, f, 3, 10.8) }) }]), .. } */
import { clamp, Dot, Layout, lin, mix, mixDot, Say, Source } from "./core";
import { layout as setType, startX } from "./type";

/** len and gap in pixels, gap is the room behind the car. c: colour name of the look. push: pixels this car is ahead of its place on a frame (a jolt). on: 0 to 1, how much of it is there. */
export type Car = { len: number; gap?: number; c?: string; push?: (f: number) => number; on?: (f: number) => number };
/** path: the middle of the track, corners included (right angles). wide: across the track. head: how far the front of the first car has come, in pixels from the first point.
 *  Put edges between two columns of the grid (multiples of the gap) and the blocks are sharp when they rest; `soft` is the swell at the front while they drive. */
export type ConvoyProps = { path: [number, number][]; wide: number; cars: Car[]; head: (f: number) => number; soft?: number };
export type State = { r: number; c?: string; h?: number };
/** The nearest point of a track with right angled corners: how far along, how far beside, and how many pixels one step along it is here (in a bend more outside than inside). */
export const placeOn = (path: [number, number][], wide: number) => {
  const legs = path.slice(1).map((b, i) => { const a = path[i]!; return { a, ux: 0, uy: 0, len: Math.hypot(b[0] - a[0], b[1] - a[1]), from: 0, b }; });
  let sum = 0;
  for (const l of legs) { l.from = sum; sum += l.len; l.ux = (l.b[0] - l.a[0]) / l.len; l.uy = (l.b[1] - l.a[1]) / l.len; }
  return (x: number, y: number): readonly [number, number, number] => { // the nearest point of the track: how far along, how far beside
    for (let i = 1; i < legs.length; i++) { // in a corner the train turns round the inner edge, so a gap between two cars swings like a door
      const p = legs[i - 1]!, q = legs[i]!, u = (x - q.a[0]) * p.ux + (y - q.a[1]) * p.uy, v = (x - q.a[0]) * q.ux + (y - q.a[1]) * q.uy, h = wide / 2;
      if (Math.abs(p.ux * q.ux + p.uy * q.uy) < 0.01 && Math.abs(u) < h && Math.abs(v) < h) return [q.from - h + (wide * Math.atan2(u + h, h - v)) / (Math.PI / 2), 0, clamp((Math.hypot(u + h, h - v) * Math.PI) / 2 / wide, 0.5, 2.3)] as const;
    }
    let s = 0, d = Infinity;
    for (const l of legs) {
      const t = clamp((x - l.a[0]) * l.ux + (y - l.a[1]) * l.uy, 0, l.len), q = Math.max(Math.abs(x - l.a[0] - l.ux * t), Math.abs(y - l.a[1] - l.uy * t));
      if (q < d) { d = q; s = l.from + t; }
    }
    return [s, d, 1] as const;
  };
};
/** The track itself as a row of dots of radius `r`, from pixel `from` to pixel `to` along it (functions of the frame: it can be drawn or taken away). */
export const rail = ({ path, r, from = () => 0, to, one = 20 }: { path: [number, number][]; r: number; from?: (f: number) => number; to: (f: number) => number; one?: number }) => {
  const place = placeOn(path, one);
  return (x: number, y: number, f: number): State => { const [s, d] = place(x, y); return { r: d < one / 2 ? r * clamp(Math.min(s - from(f), to(f) - s) / 60) : 0 }; };
};
/** Answers for a point: the size there between min and max, and the colour. Nothing there gives min. */
export const convoy = ({ path, wide, cars, head, soft = 22 }: ConvoyProps) => {
  const place = placeOn(path, wide);
  return (x: number, y: number, f: number, min: number, max: number): State => {
    const [s, d, k] = place(x, y);
    if (d > wide / 2 + soft) return { r: min };
    let front = head(f), best = 0, c: string | undefined;
    for (const car of cars) {
      const e = front + (car.push?.(f) ?? 0), g = (car.gap ?? 24) / 2, v = clamp(0.5 + Math.min(wide / 2 - d, (e - s + g) * k - g, (s - e + car.len + g) * k - g) / soft) * (car.on?.(f) ?? 1);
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

/** The grid makes room for the smooth type: 1 where a word stands, 0 elsewhere. Each word opens its place just before it comes and gives it back after it has gone.
 *  Use: live(board(..), (d, _, f) => ({ ...d, r: d.r * (1 - room(d.x, d.y, f)) })). */
export const roomFor = (says: Say[], face: string, pad = 26): Source => {
  const boxes = says.flatMap((s) => {
    const l = setType(s.say, { font: face, size: s.size, wght: s.wght ?? 600, track: s.track ?? -0.015 }), x = startX(l, s.x ?? 540, s.align ?? "c"), words = s.say.split(" ");
    let from = 0;
    return words.map((w, k) => {
      const g = l.glyphs.filter((q) => q.i >= from && q.i < from + w.length); from += w.length + 1;
      const at = s.cut ? -99 : Array.isArray(s.in) ? s.in[Math.min(k, s.in.length - 1)]! : s.in + k * 2;
      return { x0: x + g[0]!.x0 - pad, x1: x + g[g.length - 1]!.x1 + pad, y0: s.y - s.size * 0.76 - 12, y1: s.y + s.size * 0.24 + 12, at, out: s.out };
    });
  });
  return (x, y, f) => boxes.reduce((v, b) => (v >= 1 || x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1 || f < b.at - 6 || f > b.out + 8 ? v : Math.max(v, lin(f, b.at - 6, b.at - 1) * (1 - lin(f, b.out + 1, b.out + 7)))), 0);
};
