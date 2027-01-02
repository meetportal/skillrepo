export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const lin = (f: number, a: number, b: number) => clamp((f - a) / (b - a));

const decay = (k: number, n: number) => (f: number, at: number, len = n) => {
  const t = clamp((f - at) / len);
  return (1 - Math.pow(k, t * n)) / (1 - Math.pow(k, n));
};
/** Quick arrival, long landing: 0.71 of the distance is left after each frame. Words, pills, cards. */
export const soft = decay(0.71, 14);
/** The same curve over 22 frames. Camera, wipes, large cards. */
export const glide = decay(0.8, 22);
/** Speeds up and is gone. Exits, always shorter than the entry. */
export const leave = (f: number, at: number, len = 7) => Math.pow(lin(f, at, at + len), 3);
/** Starts and ends at rest. Hands, drags, camera moves with a start you should see. */
export const hand = (f: number, a: number, b: number) => {
  const t = lin(f, a, b);
  return t * t * t * (t * (6 * t - 15) + 10);
};
/** Speeds up and stops dead at the end: a shutter, a blind that falls. */
export const fall = (f: number, at: number, len = 10) => Math.pow(lin(f, at, at + len), 2);
/** Steady, repeatable chance. */
export const chance = (n: number, seed = 1) => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Something elastic that takes a load or is rid of it: past the place, back a little, still. */
export const sag = (f: number, at: number, len = 30) => { const t = clamp((f - at) / len); return t >= 1 ? 1 : 1 - Math.exp(-5.2 * t) * Math.cos(9.4 * t) * (1 - t * t); };
export type Curve = "hand" | "soft" | "glide" | "even" | "fall" | "sag" | "cut";
export const curve = (c: Curve, f: number, at: number, len: number) =>
  c === "cut" ? (f >= at ? 1 : 0) : f <= at ? 0 : c === "soft" ? soft(f, at, len) : c === "glide" ? glide(f, at, len) : c === "even" ? lin(f, at, at + len) : c === "fall" ? fall(f, at, len) : c === "sag" ? sag(f, at, len) : hand(f, at, at + len);
/** Values over keys that name only what changes. Moves may overlap: each one starts from where the last one is. */
export const keyed = <K extends { at: number; len?: number; curve?: Curve }>(f: number, keys: K[], len0 = 24): K => {
  const cur = { ...keys[0]! } as Record<string, unknown>;
  for (const k of keys.slice(1)) {
    if (f < k.at) break;
    const t = curve(k.curve ?? "hand", f, k.at, k.len ?? len0);
    for (const [n, v] of Object.entries(k)) {
      if (n === "at" || n === "len" || n === "curve") continue;
      const c = cur[n];
      cur[n] = typeof v === "number" && typeof c === "number" ? (n === "r" && c > 0 && v > 0 ? c * Math.pow(v / c, t) : mix(c, v, t)) : typeof v === "string" && typeof c === "string" && v[0] === "#" ? tint(c, v, t) : t > 0 ? v : c;
    }
  }
  return cur as K;
};
const chan = (h: string, i: number) => { const v = parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const hex2 = (v: number) => Math.round(255 * clamp(v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)).toString(16).padStart(2, "0");
/** A hex colour as linear light. */
export const linear = (h: string): [number, number, number] => [chan(h, 0), chan(h, 1), chan(h, 2)];
/** Between two colours, mixed as light. */
export const tint = (a: string, b: string, t: number) => { const p = linear(a), q = linear(b); return "#" + [0, 1, 2].map((i) => hex2(mix(p[i]!, q[i]!, clamp(t)))).join(""); };
