/** Curves from 0 to 1. `hit` speeds up into a contact, `soft` lands like a tile under a finger, `fall` leaves the picture. */
export const CURVES = {
  even: (u: number) => u,
  glide: (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2),
  soft: (u: number) => 1 - (1 - u) ** 3.4,
  hand: (u: number) => { const q = u ** 1.35; return q * q * q * (q * (6 * q - 15) + 10); },
  hit: (u: number) => 0.18 * u + 0.82 * u ** 2.6,
  fall: (u: number) => u ** 2.4,
  cut: (u: number) => (u >= 1 ? 1 : 0),
} as const;
export type Curve = keyof typeof CURVES;
export const ease = (c: Curve, u: number) => CURVES[c](u <= 0 ? 0 : u >= 1 ? 1 : u);
