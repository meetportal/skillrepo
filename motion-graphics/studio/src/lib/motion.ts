import { Easing, interpolate, spring } from "remotion";

export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const EASE_IN_OUT = Easing.bezier(0.83, 0, 0.17, 1);

export const SNAPPY = { damping: 14, stiffness: 220, mass: 0.6 };
export const SMOOTH = { damping: 200, stiffness: 120, mass: 1 };
export const BOUNCY = { damping: 9, stiffness: 180, mass: 0.7 };

export const spr = (frame: number, fps: number, at: number, config = SNAPPY, durationInFrames?: number) =>
  spring({ frame: frame - at, fps, config, durationInFrames });

export const ramp = (frame: number, from: number, to: number, ease = EASE_OUT) =>
  interpolate(frame, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const mix = (t: number, a: number, b: number) => a + (b - a) * t;

export const sec = (s: number, fps: number) => Math.round(s * fps);
