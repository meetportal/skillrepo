import { Easing } from "remotion";

export type V3 = [number, number, number];
export type Ease = (t: number) => number;

export const IN_OUT: Ease = Easing.bezier(0.65, 0, 0.35, 1);
export const EMPH: Ease = Easing.bezier(0.05, 0.7, 0.1, 1);
export const ACCEL: Ease = Easing.bezier(0.3, 0, 1, 1);
export const STD: Ease = Easing.bezier(0.2, 0, 0, 1);
export const OUT: Ease = EMPH;
export const IN: Ease = ACCEL;
export const LINEAR: Ease = (t) => t;

export type Key<T> = { f: number; v: T; ease?: Ease };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const segment = <T>(frame: number, keys: Key<T>[]): { a: Key<T>; b: Key<T>; t: number } => {
  const first = keys[0];
  const last = keys[keys.length - 1];
  if (!first || !last) throw new Error("track needs keys");
  if (frame <= first.f) return { a: first, b: first, t: 0 };
  if (frame >= last.f) return { a: last, b: last, t: 0 };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (a && b && frame >= a.f && frame <= b.f) {
      const raw = (frame - a.f) / Math.max(1, b.f - a.f);
      return { a, b, t: (b.ease ?? IN_OUT)(raw) };
    }
  }
  return { a: last, b: last, t: 0 };
};

export const track = (frame: number, keys: Key<number>[]) => {
  const { a, b, t } = segment(frame, keys);
  return lerp(a.v, b.v, t);
};

export const track3 = (frame: number, keys: Key<V3>[]): V3 => {
  const { a, b, t } = segment(frame, keys);
  return [lerp(a.v[0], b.v[0], t), lerp(a.v[1], b.v[1], t), lerp(a.v[2], b.v[2], t)];
};

export const arc3 = (from: V3, to: V3, lift: number, t: number): V3 => [
  lerp(from[0], to[0], t),
  lerp(from[1], to[1], t) + Math.sin(Math.PI * t) * lift,
  lerp(from[2], to[2], t),
];

export const win = (frame: number, from: number, to: number, ease: Ease = OUT) =>
  ease(Math.min(1, Math.max(0, (frame - from) / Math.max(1, to - from))));
