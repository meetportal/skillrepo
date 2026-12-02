import { Easing } from "remotion";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const spring = (frames: number, hz: number, damping: number) => {
  if (frames <= 0) return 0;
  const t = frames / 30;
  const w = 2 * Math.PI * hz;
  const z = Math.min(damping, 0.999);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
};

export const heavy = (frames: number) => spring(frames, 1.05, 0.62);
export const pop = (frames: number) => spring(frames, 2.3, 0.42);
export const snap = (frames: number) => spring(frames, 3.2, 0.55);

export const expoOut = Easing.bezier(0.16, 1, 0.3, 1);
export const expoIn = Easing.bezier(0.7, 0, 0.84, 0);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);

export const ramp = (f: number, a: number, b: number, ease: (t: number) => number = expoOut) => ease(clamp((f - a) / Math.max(1, b - a)));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const drift = (f: number, seed: number, amp = 1) =>
  amp * (Math.sin(f * 0.031 + seed * 1.7) * 0.6 + Math.sin(f * 0.017 + seed * 4.1) * 0.4);

export const hexMix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p: number, s: number) => (p >> s) & 255;
  const c = (s: number) => Math.round(mix(ch(pa, s), ch(pb, s), clamp(t)));
  return `#${((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, "0")}`;
};
