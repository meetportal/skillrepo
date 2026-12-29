import { clamp, glide, hand, lin, soft } from "../gradient-flow/ease";
export { clamp, glide, hand, lin, mix, soft } from "../gradient-flow/ease";

export type EaseName = "swing" | "soft" | "glide" | "hand" | "fall" | "in" | "linear";
/** Leaves at once, is at its fastest after a quarter of the way, lands long and soft. The travel curve of the posters. */
export const swing = (f: number, at: number, len: number) => {
  const t = clamp((f - at) / Math.max(1, len));
  return 1 - Math.pow(1 - Math.pow(t, 1.55), 3.4);
};
/** Gravity: contact exactly at at + len. */
export const fall = (f: number, at: number, len: number) => { const t = clamp((f - at) / Math.max(1, len)); return t * t; };
export const run = (name: EaseName | undefined, f: number, at: number, len: number): number =>
  name === "soft" ? soft(f, at, len) : name === "glide" ? glide(f, at, len) : name === "hand" ? hand(f, at, at + len)
  : name === "fall" ? fall(f, at, len) : name === "in" ? Math.pow(lin(f, at, at + len), 3) : name === "linear" ? lin(f, at, at + len) : swing(f, at, len);
