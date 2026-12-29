/** One stiff line as an actor: it stands, leans, lies, bows, points, reads and tips. Pure, for score.ts. */
import { ease, onPath, P, Path, polyline, steps } from "./core";

type Num = number | ((f: number) => number);
const get = (v: Num | undefined, f: number, d = 0) => (v === undefined ? d : typeof v === "function" ? v(f) : v);
export type Rod = {
  /** the foot, or whatever point `pin` names */
  x: Num; y: Num;
  /** direction from foot to head in degrees: -90 stands, 0 lies with the head on the right */
  a: Num;
  len: Num;
  /** degrees by which the upper part bends over, positive to the right of a standing line. The length never changes. 90 is a deep bow */
  bow?: Num;
  /** where the bend sits, two parts of the length */
  waist?: [number, number];
  /** 0 holds the foot, 0.5 the middle, 1 the head */
  pin?: number;
};
/** A path that is one rod; hand it to `wire`. */
export const rod = (o: Rod) => (f: number): Path => {
  const x = get(o.x, f), y = get(o.y, f), a = get(o.a, f), len = Math.max(0.5, get(o.len, f)), bow = get(o.bow, f), [w0, w1] = o.waist ?? [0.22, 0.86], n = 160;
  const pts: [number, number][] = [[0, 0]];
  for (let i = 0; i < n; i++) {
    const t = Math.min(1, Math.max(0, ((i + 0.5) / n - w0) / (w1 - w0))), h = ((a + bow * t * t * (3 - 2 * t)) * Math.PI) / 180, p = pts[i]!;
    pts.push([p[0] + (len / n) * Math.cos(h), p[1] + (len / n) * Math.sin(h)]);
  }
  const q = pts[Math.round((o.pin ?? 0) * n)]!;
  return polyline(pts.map(([u, v]) => [u - q[0] + x, v - q[1] + y] as const));
};
/** Bends over and comes up again: [first frame, down, rest, up, degrees]. For `bow`. */
export const bows = (...list: [at: number, down: number, rest: number, up: number, deg: number][]) =>
  steps(0, list.flatMap(([at, down, rest, up, deg]) => [[at, down, deg, "hand"], [at + down + rest, up, 0, "hand"]] as [number, number, number, "hand"][]));
/** Direction in degrees from one point to another: a rod that points at something. */
export const aim = (from: P, to: P) => (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;

/** A line that lies across the frame and tips: `tilt` in degrees by frame, round (x, y). `on(u, r)` is the centre of a dot of radius r that lies u pixels to the right of the middle. */
export const seesaw = (o: { x: number; y: number; tilt: (f: number) => number; w?: number }) => {
  const at = (f: number, u: number, r: number): P => { const a = (o.tilt(f) * Math.PI) / 180, h = -(r + (o.w ?? 8) / 2); return { x: o.x + u * Math.cos(a) - h * Math.sin(a), y: o.y + u * Math.sin(a) + h * Math.cos(a) }; };
  return { on: at };
};
/** Thrown from one place to another with even gravity: starts with a slight lift, lands at speed, then `bounce` px once. `hit` is the contact frame. */
export const toss = (o: { at: number; len: number; from: P; to: P; lift?: number; bounce?: number; after?: number }) => {
  const k = o.lift ?? 0.2, n = o.after ?? 8, fn = (f: number): P => {
    const t = Math.min(1, Math.max(0, (f - o.at) / o.len)), u = Math.min(1, Math.max(0, (f - o.at - o.len) / n));
    return { x: o.from.x + (o.to.x - o.from.x) * t, y: o.from.y + (o.to.y - o.from.y) * ((1 + k) * t * t - k * t) - (o.bounce ?? 0) * 4 * u * (1 - u) };
  };
  return Object.assign(fn, { hit: o.at + o.len });
};
export { ease, onPath };
