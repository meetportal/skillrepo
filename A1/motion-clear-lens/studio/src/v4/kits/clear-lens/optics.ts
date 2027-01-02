/** The glass: a rounded form, a flat middle that enlarges evenly, and a rim in which the picture is squeezed until it meets the page again. */
export type Glass = { w: number; h: number; /** corner radii tl tr br bl, 0 to 1 of half the short side */ r: number[]; m: number; flat: number; rim: number; turn: number; mirror: number };

/** How far the edge is from the middle in the direction x, y (a unit vector), for a body made smaller by `b` all round. */
const reach = (x: number, y: number, g: Glass, b: number) => {
  const a = Math.max(0.01, g.w / 2 - b), c = Math.max(0.01, g.h / 2 - b), i = y < 0 ? (x < 0 ? 0 : 1) : x < 0 ? 3 : 2;
  const r = Math.max(0, Math.min((g.r[i]! * Math.min(g.w, g.h)) / 2 - b, a, c)), ax = Math.abs(x), ay = Math.abs(y);
  const kx = ax > 1e-9 ? a / ax : Infinity, ky = ay > 1e-9 ? c / ay : Infinity;
  if (kx * ay <= c - r) return kx;
  if (ky * ax <= a - r) return ky;
  const px = a - r, py = c - r, dot = ax * px + ay * py;
  return dot + Math.sqrt(Math.max(0, dot * dot - (px * px + py * py - r * r)));
};
export const band = (g: Glass) => ((1 - g.flat) * Math.min(g.w, g.h)) / 2;
/** Edge of the lens in the direction of an angle. */
export const edgeAt = (g: Glass, angle: number, inset = 0) => { const x = Math.cos(angle), y = Math.sin(angle), k = reach(x, y, g, inset); return [x * k, y * k] as const; };

/** From a point of the page (px from the middle of the lens, at the page's own size on screen) to where it is seen. Null: not in the lens. `soft` lets points a little outside through, for outlines that cross the rim. */
export const bend = (sx: number, sy: number, g: Glass, soft = 1.5): [number, number] | null => {
  const ca = Math.cos((g.turn * Math.PI) / 180), sa = Math.sin((g.turn * Math.PI) / 180), mx = sx * g.mirror;
  const x = mx * ca - sy * sa, y = mx * sa + sy * ca, s = Math.hypot(x, y);
  if (s < 1e-6) return [0, 0];
  const ux = x / s, uy = y / s, B = reach(ux, uy, g, 0), I = reach(ux, uy, g, band(g));
  let p: number;
  if (s <= I / g.m) p = s * g.m;
  else {
    const lin = (B - I) / g.m, c = Math.max(0, g.rim * B + (1 - g.rim) * (B / g.m) - B / g.m), d = s - I / g.m;
    const t = c < 1e-6 ? d / lin : (-lin + Math.sqrt(lin * lin + 4 * c * d)) / (2 * c);
    if (t > soft) return null;
    p = I + (B - I) * t;
  }
  return [ux * p, uy * p];
};
/** Half width and half height of the page that can be seen in the lens at all. */
export const sees = (g: Glass) => { const k = Math.max(1 / g.m, g.rim + (1 - g.rim) / g.m) * 1.02, far = Math.hypot(g.w, g.h) / 2; return g.turn % 180 === 0 ? [(g.w / 2) * k, (g.h / 2) * k] : [far * k, far * k]; };
/** Is this point (as in `bend`) in the flat middle, where it is enlarged and sharp? */
export const inFlat = (sx: number, sy: number, g: Glass, slack = 1) => {
  const p = bend(sx, sy, g); if (!p) return false;
  const s = Math.hypot(p[0], p[1]); if (s < 1) return true;
  return s <= reach(p[0] / s, p[1] / s, g, band(g)) + slack;
};
